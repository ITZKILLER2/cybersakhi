'use strict';

const $ = selector => document.querySelector(selector);
const content = $('#content');
const paths = {
  sliders: '<path d="M4 7h5m5 0h6M4 17h9m5 0h2"/><circle cx="11" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5zM6 12v4c4 3 8 3 12 0v-4m4-3v7"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h4m-7 4h3m4-7v1m0 5v1"/>',
  flask: '<path d="M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10"/>',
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
const apiOptions = {dns:true,key:''};
let activeScan;

const caseLibrary = [
  {name:'Placement fee',type:'Message',glyph:'cap',tone:'orchid',mode:'message',value:'Congratulations on your campus placement! Pay the registration fee today to confirm your interview slot.'},
  {name:'UPI refund',type:'Message',glyph:'qr',tone:'peach',mode:'message',value:'Your hostel deposit refund is ready. Scan this QR code to receive your refund.'},
  {name:'Domain block test',type:'Link',glyph:'link',tone:'aqua',mode:'link',value:'https://malware.testcategory.com/'}
];
const checkerExamples = {
  message: [...caseLibrary.filter(c=>c.mode==='message').map(c=>[c.name,c.value]),
    ['Account warning','Your account will be blocked today. Send your OTP to keep it active.'],
    ['Safety reminder','Your sign-in code expires in ten minutes. Never share your OTP with anyone.']],
  link: [[caseLibrary[2].name,caseLibrary[2].value],['Disguised destination','https://support.example@refund.example/verify'],['Plain web address','https://example.org/help']]
};

function checker() {
  return `<section class="panel scan-panel">
    ${title('Scam checker','scan')}
    <p class="desc">Paste suspicious content to see the evidence behind a verdict.</p>
    <div class="tabs" aria-label="Content type">${[['message','Message'],['link','Link'],['image','Screenshot']].map(([key,label])=>
      '<button class="tab" data-mode="'+key+'">'+icon(key)+label+'</button>').join('')}</div>
    <form id="check"><div id="field"></div>
      <div class="actions"><select class="example-picker" id="sample" aria-label="Load an example"></select>
      <button class="primary" id="analyze">${icon('scan')}Run scan</button></div>
    </form><p class="subnote" id="scan-scope"></p><div id="result" aria-live="polite"></div>
  </section>`;
}
function overview() {
  return `<section class="hero"><div class="hero-art" aria-hidden="true"><img src="shield.webp" alt=""></div>
    <div class="hero-copy"><p class="eyebrow"><i></i> CYBER SAFETY WORKSPACE</p>
    <h1>Scam detection <em>lab.</em></h1><p>Investigate suspicious messages, links and screenshots before you act.</p></div></section>
    <div class="grid">${checker()}<section class="panel case-panel">
    <div class="case-header"><p class="kicker">DEMO MATERIAL</p><h2>Case library</h2>
    <p class="desc">Load a sample into the checker.</p></div><div class="case-list">${caseLibrary.map((c,i)=>
      '<button class="case" data-case="'+i+'"><i class="stamp '+c.tone+'">'+icon(c.glyph)+'</i><span><strong>'+c.name+'</strong><small>'+c.type+' sample</small></span><span class="load">Load</span></button>').join('')}</div>
    </section></div>`;
}

function showScope() {
  const note = $('#scan-scope');
  if (!note) return;
  const parts = [apiOptions.dns ? 'Public hostnames go to Cloudflare.' : 'Domain lookup is off.'];
  if (state.mode !== 'link') parts.push(apiOptions.key ? 'Submitted text goes to Gemini.' : 'Text stays in this tab.');
  note.textContent=parts.join(' ');
}
function cancelScan() {
  if (activeScan) activeScan.abort();
  activeScan=null;
  const button=$('#analyze');
  if(button) button.disabled=false;
}

function showSettings() {
  $('#dialogbody').innerHTML=`<h2 id="dialogtitle">API settings</h2>
    <form id="api-form"><label class="choice"><input id="dns" type="checkbox"><span><strong>Cloudflare domain check</strong><small>Send up to six public hostnames per scan to Cloudflare’s malware and phishing resolver.</small></span></label>
    <label for="api-key" class="reportlabel">Gemini API key <small>Optional</small></label>
    <input id="api-key" type="password" autocomplete="off" spellcheck="false" placeholder="Enter your own key">
    <p class="desc">Adding a key sends submitted messages and reviewed screenshot text to Google for analysis. Your key stays in this tab until refresh. Clear it to switch off text review.</p>
    <button class="primary">Save settings</button></form>`;
  $('#dns').checked=apiOptions.dns;
  $('#api-key').value=apiOptions.key;
  $('#modal').setAttribute('aria-labelledby','dialogtitle');$('#modal').showModal();
  $('#api-form').onsubmit=e=>{
    e.preventDefault();
    cancelScan();apiOptions.key=$('#api-key').value.trim();apiOptions.dns=$('#dns').checked;
    $('#modal').close();state.assessment=null;
    if($('#result')){showScope();showAssessment();}
  };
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
  $('#entry').oninput = e=>{cancelScan();state[key]=e.target.value; state.assessment=null; showAssessment();};
  const sample = $('#sample');
  sample.hidden = imageMode;
  sample.replaceChildren(new Option('Try an example…', ''));
  for (const [index, [name]] of (checkerExamples[state.mode] || []).entries()) {
    sample.add(new Option(name, String(index)));
  }
  if(imageMode){
    $('#ocrstatus').textContent=state.screenshot ? state.screenshot.name : 'Text recognition runs on this device.';
    $('#screenshot').onchange=e=>readScreenshot(e.target.files[0]);
  }
  showScope();showAssessment();
}
let ocrJob = 0;
async function readScreenshot(file) {
  if(!file) return;
  cancelScan();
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
const resultTitles = {
  high: 'High risk',
  review: 'Worth a closer look',
  neutral: 'No warning signs identified'
};

function resultElement(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function showAssessment() {
  const container = $('#result');
  container.replaceChildren();
  if (!state.assessment) return;
  const {level, signals, hosts, checks} = state.assessment;
  const section = document.createElement('section');
  section.className = 'assessment assessment-' + level;
  section.append(resultElement('p', 'SCAN RESULT', 'kicker'));
  section.append(resultElement('h3', level === 'neutral' && state.assessment.partial ? 'Inconclusive scan' : resultTitles[level]));
  if (hosts.length) section.append(resultElement('p', 'Destination host' + (hosts.length > 1 ? 's' : '') + ' · ' + hosts.join(', '), 'hosts'));
  const list = document.createElement('ul');
  for (const signal of signals) {
    const item = document.createElement('li');
    item.append(resultElement('small',signal.source,'attribution'),resultElement('strong', signal.title), resultElement('q', signal.evidence), resultElement('p', signal.advice));
    list.append(item);
  }
  if (signals.length) section.append(list);
  for (const check of checks) section.append(resultElement('p',check.source+' · '+check.status,'check-status'));
  section.append(resultElement('p','These checks cannot confirm the sender’s identity or rule out a scam.','limits'));
  container.append(section);
}
function bindChecker(){
  document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
    if(button.dataset.mode===state.mode)return;
    cancelScan();ocrJob++;state.mode=button.dataset.mode;state.assessment=null;paintField();
  });
  $('#sample').onchange = event => {
    const picker = event.target;
    if (!picker.value) return;
    const field = $('#entry');
    field.value = checkerExamples[state.mode][Number(picker.value)][1];
    picker.value = '';
    field.dispatchEvent(new Event('input'));
    field.focus();
  };
  $('#check').onsubmit=async e=>{
    e.preventDefault();
    cancelScan();
    const field=$('#entry'), value=field.value.trim();
    let local;
    try {
      if (!value) throw new Error('Enter some content to check.');
      if (value.length > 16000) throw new Error('Use up to 16,000 characters per scan.');
      local=assess(value,state.mode);
    } catch(error) { $('#result').textContent=error.message;field.focus();return; }
    const controller=new AbortController();
    activeScan=controller;
    const timer=setTimeout(()=>controller.abort(),18000);
    $('#analyze').disabled=true;$('#result').textContent='Scanning content…';
    try {
      const result=await scanContent(value,state.mode,local,apiOptions,controller.signal);
      if(activeScan!==controller)return;
      state.assessment=result;showAssessment();
    } finally {
      clearTimeout(timer);
      if(activeScan===controller){activeScan=null;$('#analyze').disabled=false;}
    }
  };
  document.querySelectorAll('[data-case]').forEach(button=>button.onclick=()=>{
    const item=caseLibrary[Number(button.dataset.case)];
    cancelScan();ocrJob++;state.mode=item.mode;state[item.mode]=item.value;
    state.assessment=null;paintField();$('#entry').focus();
  });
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
  cancelScan();ocrJob++;menu(false);if($('#modal').open)$('#modal').close();
  document.title=pages[page][0]+' · CyberSakshi';
  const navItems=[['overview','Scan lab'],['guidance','Guidance'],['vault','Evidence vault'],['report','Report builder']];
  $('#nav').innerHTML=navItems.map(([key,label])=>'<a href="#'+key+'" '+((page===key||(key==='overview' && page==='checker'))?'class="active" aria-current="page"':'')+'>'+label+'</a>').join('');
  if(page==='overview'||page==='checker'){
    content.innerHTML=page==='overview'?overview():heading('Scam checker','Check a suspicious message or website address.')+'<div class="wide">'+checker()+'</div>';bindChecker();
  }else if(page==='guidance')showGuidance();else if(page==='vault')showVault();else showReport();
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('#settings').onclick=showSettings;
$('.close').onclick=()=>$('#modal').close();
$('#modal').addEventListener('close',()=>{ if (!$('#modal').open) $('#dialogbody').replaceChildren(); });
$('#menu').setAttribute('aria-controls','nav');
$('#menu').onclick=()=>menu(!document.body.classList.contains('menu'));
document.addEventListener('click',e=>{if(document.body.classList.contains('menu') && !e.target.closest('#menu') && (!e.target.closest('#nav')||e.target.closest('#nav a')))menu(false);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu')){menu(false);$('#menu').focus();}});
window.addEventListener('hashchange',()=>{render();window.scrollTo(0,0);content.focus({preventScroll:true});});
$('.skip').onclick=e=>{e.preventDefault();content.focus();};
render();
