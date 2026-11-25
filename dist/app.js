'use strict';

const $ = selector => document.querySelector(selector);
const content = $('#content');
const paths = {
  shield: '<path d="m12 3 8 3v6c0 5-5 8-8 10-3-2-8-5-8-10V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  scan: '<path d="M3 8V4h5m8 0h5v4M3 16v4h5m8 0h5v-4M3 12h18"/>',
  aid: '<path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><rect x="2" y="7" width="20" height="14" rx="3"/><path d="M12 10v8m-4-4h8"/>',
  folder: '<path d="M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  file: '<path d="M14 2H5v20h14V7zM14 2v6h5M8 12h8m-8 4h6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  message: '<path d="M3 4h18v13H8l-5 4z"/><path d="M7 9h10M7 12h6"/>',
  link: '<path d="m10 14 4-4M8 16l-1 1a3.5 3.5 0 0 1-5-5l5-5a3.5 3.5 0 0 1 5 0m0 10a3.5 3.5 0 0 0 5 0l5-5a3.5 3.5 0 0 0-5-5l-1 1"/>',
  image: '<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m3 18 5-5 4 3 4-6 5 7"/>'
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
const pages = {
  overview: ['Overview','grid'], checker: ['Scam checker','scan'], guidance: ['Emergency guidance','aid'],
  vault: ['Evidence vault','folder'], report: ['Report builder','file']
};
const state = {mode:'message', message:'', link:'', transcript:'', screenshot:null, language:'en', steps:new Set(),
  evidence:[], report:{kind:'Payment fraud', time:'', notes:''}, assessment:null};
const guidance = {
  en: [
    ['Prepare a bank enquiry','Practise describing the disputed payment using a fictional amount and date.'],
    ['Prepare helpline notes','Write down the example transaction reference and a short account of what happened.'],
    ['Gather sample records','Add a sample receipt or screenshot to the evidence vault.'],
    ['Review your practice report','Check the details and download a copy for your demonstration.']
  ],
  hi: [
    ['बैंक के लिए विवरण तैयार करें','काल्पनिक राशि और तारीख का उपयोग करके संदिग्ध भुगतान का विवरण लिखने का अभ्यास करें।'],
    ['हेल्पलाइन के लिए नोट बनाएँ','उदाहरण के लेनदेन की संदर्भ संख्या और घटना का संक्षिप्त विवरण लिखें।'],
    ['नमूना रिकॉर्ड इकट्ठा करें','साक्ष्य सूची में एक नमूना रसीद या स्क्रीनशॉट जोड़ें।'],
    ['अभ्यास रिपोर्ट की जाँच करें','विवरण जाँचें और प्रदर्शन के लिए एक प्रति डाउनलोड करें।']
  ]
};
function title(name, glyph, tone='') {
  return '<div class="sectiontitle"><i class="iconbox '+tone+'">'+icon(glyph)+'</i><h2>'+name+'</h2></div>';
}
function heading(name, description) {
  return '<div class="pagehead"><h1>'+name+'</h1><p class="desc">'+description+'</p></div>';
}
function checker() {
  return '<section class="panel">'+title('Scam checker','scan')+'<p class="desc">Look for warning signs in a message, link or screenshot before you respond.</p><div class="tabs" aria-label="Content type">'+
    [['message','Message'],['link','Link'],['image','Screenshot']].map(([key,label])=>'<button class="tab" data-mode="'+key+'">'+icon(key)+label+'</button>').join('')+
    '</div><form id="check"><div id="field"></div><div class="actions"><button class="sample" type="button" id="sample">Try an example</button><button class="primary" id="analyze">'+icon('scan')+'Check content</button></div></form><div class="subnote">'+icon('lock')+'Checked on this device</div><div id="result" aria-live="polite"></div></section>';
}
function overview() {
  const quick = [
    ['guidance','Steps after a scam','amber'],['vault','Organise your originals','blue'],['report','Prepare an incident summary','violet']
  ];
  return '<section class="hero"><img src="shield.webp" alt=""><div><p class="eyebrow">SAFETY WORKSPACE</p><h1>Your digital<br><span>safety desk.</span></h1><p>Practise checking suspicious content and building a report with sample evidence.</p></div></section><div class="grid">'+checker()+
    '<section class="panel">'+title('Payment fraud walkthrough','aid','amber')+'<p class="desc">Use a fictional payment to try the response checklist.</p><ol class="guidelist"><li><span class="step">01</span><div><strong>Describe the payment</strong><small>Use an example amount, date and reference.</small></div></li><li><span class="step">02</span><div><strong>Prepare helpline notes</strong><small>Write a short account of the sample incident.</small></div></li><li><span class="step">03</span><div><strong>Gather sample evidence</strong><small>Choose a mock receipt or screenshot.</small></div></li></ol><a class="cardaction" href="#guidance">Open emergency guidance</a></section></div><div class="quickhead"><h2>Workspace tools</h2></div><div class="quickgrid">'+
    quick.map(([key,desc,tone])=>'<a class="toolcard" href="#'+key+'"><i class="iconbox '+tone+'">'+icon(pages[key][1])+'</i><div><h3>'+pages[key][0]+'</h3><small>'+desc+'</small></div></a>').join('')+'</div>';
}
function paintField() {
  document.querySelectorAll('[data-mode]').forEach(button=>{
    const selected = button.dataset.mode === state.mode;
    button.classList.toggle('selected',selected);
    button.setAttribute('aria-pressed',selected);
  });
  const imageMode = state.mode === 'image';
  const linkMode = state.mode === 'link';
  $('#field').innerHTML = (imageMode ? '<label class="drop">Choose a screenshot (PNG, JPEG or WebP)<input id="screenshot" type="file" accept="image/png,image/jpeg,image/webp"></label><p class="subnote" id="ocrstatus" role="status"></p>' : '') +
    '<label class="reportlabel" for="entry">'+(imageMode?'Review the extracted English text':linkMode?'Website address':'Message text')+'</label>'+
    (linkMode?'<input id="entry" type="text" inputmode="url" placeholder="Paste the suspicious link" required>':'<textarea id="entry" required placeholder="'+(imageMode?'Or enter the visible text yourself':'Paste the message you received')+'"></textarea>');
  const key = imageMode?'transcript':state.mode;
  $('#entry').value = state[key];
  $('#entry').oninput = e=>{state[key]=e.target.value; state.assessment=null; showAssessment();};
  $('#sample').hidden=imageMode;
  if(imageMode){
    $('#ocrstatus').textContent=state.screenshot ? state.screenshot.name : 'Text recognition runs on this device.';
    $('#screenshot').onchange=e=>readScreenshot(e.target.files[0]);
  }
  showAssessment();
}
let ocrJob = 0;
async function readScreenshot(file) {
  if(!file) return;
  const job = ++ocrJob;
  state.screenshot = file;
  state.transcript=''; state.assessment=null; paintField();
  const status=$('#ocrstatus');
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>10*1024*1024){status.textContent='Choose a PNG, JPEG or WebP image under 10 MB.';return;}
  status.textContent='Reading '+file.name+'…';
  let worker;
  try {
    worker=await Tesseract.createWorker('eng',1,{workerPath:'ocr/worker.min.js',corePath:'ocr/tesseract-core-lstm.wasm.js',langPath:'ocr',workerBlobURL:false});
    if(job!==ocrJob)return;
    const result=await worker.recognize(file);
    if(job!==ocrJob)return;
    if(!state.transcript)state.transcript=result.data.text.trim();
    if(status.isConnected){$('#entry').value=state.transcript;status.textContent=state.transcript?'Check the extracted words before analysis.':'No readable text found. Enter the words you can see.';}
  } catch {
    if(job===ocrJob && status.isConnected)status.textContent='Text recognition is unavailable. Enter the visible words to continue.';
  } finally { if(worker)await worker.terminate(); }
}
function assess(value,mode) {
  const flags=[];
  const rules=[
    [/\b(otp|one[- ]time (password|code)|upi pin|cvv|password)\b/i,'Mentions a private credential. Keep codes and PINs to yourself.'],
    [/\b(urgent(ly)?|immediately|within \d+|account (will be |is )?(blocked|suspended)|act now)\b/i,'Uses time pressure. Verify the request through the organisation’s official app or number.'],
    [/\b(lottery|claim your prize|guaranteed returns?|processing fee)\b/i,'Offers a reward or requests a fee. Confirm the offer independently.']
  ];
  if(mode!=='link')for(const [pattern,message] of rules)if(pattern.test(value))flags.push(message);
  const candidates=mode==='link'?[value]:value.match(/https?:\/\/[^\s<>()]+/gi)||[];
  for(const candidate of candidates){
    let url;
    try {
      url=new URL(/^[\w+-]+:/.test(candidate)?candidate:'https://'+candidate);
      if(!['http:','https:'].includes(url.protocol)||!url.hostname.includes('.'))throw new Error();
    } catch {if(mode==='link')throw new Error('Enter a complete web address, such as example.org.'); continue;}
    if(url.protocol==='http:')flags.push('The link uses an unencrypted HTTP connection.');
    if(url.username||url.password)flags.push('The address includes text before an @ sign, which can disguise its destination.');
    if(/^(bit\.ly|tinyurl\.com|t\.co|shorturl\.at)$/.test(url.hostname))flags.push('This shortened link hides its final destination.');
    if(/(^|\.)xn--|^\d+(\.\d+){3}$/.test(url.hostname))flags.push('The host uses encoded characters or a numeric address. Check it against the official website.');
  }
  return [...new Set(flags)];
}
function showAssessment(){
  const result=$('#result');
  result.replaceChildren();
  if(!state.assessment)return;
  const box=document.createElement('div');box.className='result';
  const label=document.createElement('h3');const flags=state.assessment.flags;
  label.textContent=flags.length?'Warning signs found':'No listed signs detected';
  const list=document.createElement('ul');
  for(const flag of flags){const li=document.createElement('li');li.textContent=flag;list.append(li);}
  const note=document.createElement('p');note.textContent='This pattern check cannot confirm whether the sender or website is genuine.';
  box.append(label,list,note);result.append(box);
}
function bindChecker(){
  document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
    if(button.dataset.mode===state.mode)return;
    ocrJob++;state.mode=button.dataset.mode;state.assessment=null;paintField();
  });
  $('#sample').onclick=()=>{
    const field=$('#entry');
    field.value=state.mode==='link'?'http://192.0.2.1/verify':'Urgent: your account will be blocked. Share your OTP immediately to keep it active.';
    field.dispatchEvent(new Event('input'));field.focus();
  };
  $('#check').onsubmit=e=>{
    e.preventDefault();const field=$('#entry');
    try{
      if(!field.value.trim())throw new Error('Enter some content to check.');
      state.assessment={flags:assess(field.value.trim(),state.mode)};showAssessment();
    }catch(error){$('#result').textContent=error.message;field.focus();}
  };
  paintField();
}
function showGuidance(){
  const hi=state.language==='hi';
  content.innerHTML=heading('Emergency guidance','Rehearse the steps for a fictional payment dispute. Ticking a box only marks your progress.')+
    '<section class="panel wide"><label for="lang">Guidance language</label> <select class="lang" id="lang"><option value="en">English</option><option value="hi">हिन्दी</option></select><div lang="'+state.language+'">'+
    guidance[state.language].map(([label,desc],i)=>'<label class="choice"><input data-step="'+i+'" type="checkbox" '+(state.steps.has(i)?'checked':'')+'><span><strong>'+label+'</strong><small>'+desc+'</small></span></label>').join('')+
    '<div class="toolrow"><a class="primary" href="#report">'+(hi?'अभ्यास रिपोर्ट तैयार करें':'Build practice report')+'</a></div></div></section>';
  $('#lang').value=state.language;
  $('#lang').onchange=e=>{state.language=e.target.value;showGuidance();$('#lang').focus();};
  document.querySelectorAll('[data-step]').forEach(box=>box.onchange=()=>{const n=Number(box.dataset.step);if(box.checked)state.steps.add(n);else state.steps.delete(n);});
}
function showVault(){
  content.innerHTML=heading('Evidence vault','Choose sample files to reference in your practice report.')+
    '<section class="panel wide">'+title('Incident evidence','folder','blue')+'<label class="drop">Add receipts, screenshots or messages<input type="file" multiple id="evidence"></label><p class="subnote">'+icon('lock')+'Files stay in this tab until you refresh or close it. Keep your originals.</p><div id="items"></div><a class="cardaction" href="#report">Prepare incident summary</a></section>';
  const items=$('#items');
  if(!state.evidence.length)items.innerHTML='<p class="empty">Your evidence list is empty.</p>';
  for(const file of state.evidence){
    const row=document.createElement('div');row.className='item';
    const name=document.createElement('span');name.textContent=file.name+' · '+Math.ceil(file.size/1024)+' KB';
    const remove=document.createElement('button');remove.className='minor';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+file.name);
    remove.onclick=()=>{state.evidence=state.evidence.filter(other=>other!==file);showVault();$('#evidence').focus();};
    row.append(name,remove);items.append(row);
  }
  $('#evidence').onchange=e=>{
    for(const file of e.target.files){
      if(!state.evidence.some(f=>f.name===file.name&&f.size===file.size&&f.lastModified===file.lastModified))state.evidence.push(file);
    }
    showVault();$('#evidence').focus();
  };
}
function reportText(){
  const {kind,time,notes}=state.report;
  return ['CyberSakshi · Practice incident summary',kind,time?'Incident time (local): '+time.replace('T',' '):'',notes.trim(),'Evidence checklist',...(
    state.evidence.length?state.evidence.map(f=>'• '+f.name):['No evidence listed.'])].filter(Boolean).join('\n\n');
}
function showReport(){
  content.innerHTML=heading('Report builder','Describe a fictional incident and download a practice report to your device.')+
    '<form id="draft" class="panel wide">'+title('Incident details','file','violet')+'<label class="reportlabel" for="kind">Incident type</label><select id="kind"><option>Payment fraud</option><option>Phishing</option><option>Identity theft</option><option>Other</option></select><label class="reportlabel" for="time">When did it happen? (optional)</label><input id="time" type="datetime-local"><label class="reportlabel" for="notes">What happened?</label><textarea required id="notes" placeholder="Describe the contact, payment and any action you took. Leave out PINs, passwords and OTPs."></textarea><p class="subnote">'+state.evidence.length+' evidence file(s) listed · Draft stays in this tab</p><div class="actions"><a href="#vault" class="source">Manage evidence</a><button class="primary">Review summary</button></div></form>';
  for(const key of ['kind','time','notes']){const field=$('#'+key);field.value=state.report[key];field.oninput=()=>{state.report[key]=field.value;field.setCustomValidity('');};}
  $('#draft').onsubmit=e=>{
    e.preventDefault();
    if(!state.report.notes.trim()){$('#notes').setCustomValidity('Describe the incident before continuing.');$('#notes').reportValidity();return;}
    $('#dialogbody').innerHTML='<h2 id="dialogtitle">Review your summary</h2><pre></pre><div class="toolrow"><button class="primary" id="download">Download summary</button></div><p class="subnote">This practice summary is for your own records.</p>';
    $('#dialogbody pre').textContent=reportText();$('#modal').setAttribute('aria-labelledby','dialogtitle');$('#modal').showModal();
    $('#download').onclick=()=>{
      const url=URL.createObjectURL(new Blob([reportText()],{type:'text/plain;charset=utf-8'}));
      const link=document.createElement('a');link.href=url;link.download='cybersakshi-practice-summary.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    };
  };
}
function menu(open){
  document.body.classList.toggle('menu',open);$('#menu').setAttribute('aria-expanded',String(open));
}
function render(){
  const key=location.hash.slice(1);const page=Object.hasOwn(pages,key)?key:'overview';
  ocrJob++;menu(false);if($('#modal').open)$('#modal').close();
  $('#location').textContent=pages[page][0];document.title=pages[page][0]+' · CyberSakshi';
  $('#nav').innerHTML=Object.entries(pages).map(([key,[label,glyph]])=>'<a href="#'+key+'" '+(page===key?'class="active" aria-current="page"':'')+'>'+icon(glyph)+label+'</a>').join('');
  if(page==='overview'||page==='checker'){
    content.innerHTML=page==='overview'?overview():heading('Scam checker','Check a suspicious message or website address.')+'<div class="wide">'+checker()+'</div>';bindChecker();
  }else if(page==='guidance')showGuidance();else if(page==='vault')showVault();else showReport();
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('#menu').setAttribute('aria-controls','sidebar');
$('#menu').onclick=()=>menu(!document.body.classList.contains('menu'));
document.addEventListener('click',e=>{if(document.body.classList.contains('menu') && !e.target.closest('#menu') && (!e.target.closest('aside')||e.target.closest('aside a')))menu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu')){menu(false);$('#menu').focus();}});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);content.focus({preventScroll:true});});
$('.skip').onclick=e=>{e.preventDefault();content.focus();};
render();
