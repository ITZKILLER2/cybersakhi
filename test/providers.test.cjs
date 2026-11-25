const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = ['detection.js','providers.js'].map(name=>
  fs.readFileSync(path.join(__dirname,'../dist',name),'utf8')).join('\n');

function scanner(fetch) {
  const scan = vm.runInNewContext(script+'\n(value,mode,options)=>scanContent(value,mode,assess(value,mode),options)',{URL,fetch});
  return (value,mode='message',options={dns:true,key:''})=>scan(value,mode,options);
}
function response(body) {return {ok:true,json:async()=>body};}
function modelReply(result) {
  return response({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(result)}]}}]});
}

test('DNS receives only public hostnames and omits URL secrets',async()=>{
  const names=[];
  const scan=scanner(async url=>{
    names.push(url.searchParams.get('name'));
    assert.equal(url.origin,'https://security.cloudflare-dns.com');
    assert.doesNotMatch(url.href,/secret|abc/);
    return response({Status:0,Answer:[{type:1,data:'0.0.0.0'}],Comment:['EDE(16): Censored']});
  });
  const result=await scan('https://example.org/secret?token=abc plus example.org and https://work.local/file');
  assert.deepEqual(names,['example.org']);
  assert.equal(result.level,'high');assert.equal(result.signals[0].source,'Cloudflare DNS');
});

test('DNS failure is inconclusive, unfiltered sinkholes are not attributed to Cloudflare',async()=>{
  for(const fetch of [async()=>{throw Error()},async()=>response({Status:0,Answer:[{type:1,data:'0.0.0.0'}]})]){
    const result=await scanner(fetch)('example.org','link');
    assert.equal(result.partial,true);assert.equal(result.signals.length,0);
  }
});

test('opted-out scans stay local and keep text evidence',async()=>{
  let calls=0;
  const result=await scanner(()=>{calls++;})('Send your OTP at example.org','message',{dns:false,key:''});
  assert.equal(calls,0);assert.equal(result.level,'high');
});

test('Gemini can add a finding with a verified quote; a fabricated quote fails closed',async()=>{
  const options={dns:false,key:'test-only'};
  const value='Pay the deposit to get an interview.';
  for (const quote of ['Pay the deposit','fabricated evidence']) {
    const result=await scanner(async(url,init)=>{
      assert.equal(init.headers['x-goog-api-key'],options.key);
      assert.equal(JSON.parse(init.body).contents[0].parts[0].text,value);
      return modelReply({level:'review',category:'payment',quote});
    })(value,'image',options);
    assert.equal(result.level,quote==='Pay the deposit'?'review':'neutral');
    assert.equal(result.partial,quote!=='Pay the deposit');
  }
});

test('a model no-match cannot override a local high-risk warning',async()=>{
  const result=await scanner(async()=>modelReply({level:'neutral',category:'none',quote:''}))('Send your OTP.','message',{dns:false,key:'test-only'});
  assert.equal(result.level,'high');
});
