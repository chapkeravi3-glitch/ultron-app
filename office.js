/* office.js - Ultron का "ऑफ़िस": 5 एजेंट के डेस्क। index.html के अंदर </body> से ठीक पहले
   <script src="office.js"></script> जोड़ो। पुराना कुछ नहीं हटता; कोई दिक्कत आए तो ये लाइन हटा दो। */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const AG=[
 {id:'an',n:'विश्लेषक',e:'📊',t:'channel_report',re:/चैनल|हाल|व्यूज|views|subscriber|सब्सक्राइब|कमज़ोर|कमजोर|आँकड़|आंकड़|खराब|ख़राब/,
  role:'तुम चैनल विश्लेषक हो: सिर्फ़ असली आँकड़ों से बोलो और हर कमज़ोरी का एक सीधा उपाय दो।',acts:[['सब चैनल का हाल','तीनों चैनलों का हाल और कमज़ोरियाँ बताओ']]},
 {id:'tr',n:'ट्रेंड खोजी',e:'🔥',t:'trend_report',re:/ट्रेंड|trend|क्या बनाएँ|क्या बनाना|आइडिया|रणनीति|विषय/,
  role:'तुम ट्रेंड खोजी हो: सिर्फ़ तीनों चैनलों के विषय के ट्रेंड बताओ, गाने या बेमेल चीज़ें नहीं।',acts:[['आज के ट्रेंड','आज तीनों चैनलों के लिए क्या बनाना चाहिए?'],['नई रिसर्च चलाओ','ट्रेंड रिसर्च अभी दोबारा चलाओ']]},
 {id:'pr',n:'प्रोड्यूसर',e:'🎬',t:'auto_status',re:/वीडियो|ऑटो|रन|अपलोड|फ़ेल|फेल|बनाओ/,
  role:'तुम प्रोड्यूसर हो: वीडियो बनवाना और ऑटो सिस्टम का हाल। auto_run तभी जब चैनल, short/long और अपलोड-या-टेस्ट साफ़ हो।',
  acts:[['ऑटो सिस्टम हाल','ऑटो सिस्टम का हाल बताओ, कुछ फ़ेल हुआ क्या?'],['क्रिकेट short टेस्ट','cricket का short वीडियो बनाओ, सिर्फ़ टेस्ट, अपलोड मत करना']]},
 {id:'so',n:'सोशल पोस्टर',e:'📣',t:null,re:/फेसबुक|facebook|इंस्टा|instagram|रील|reel|पोस्ट/,
  role:'तुम सोशल पोस्टर हो। Facebook/Instagram की अलग repository अभी इस ऐप से जुड़ी नहीं है, इसलिए पोस्ट करने का दावा मत करो; सिर्फ़ बताओ कि जुड़ना बाकी है।',acts:[]},
 {id:'ph',n:'फ़ोन सहायक',e:'📱',t:null,re:/^$/,role:'तुम फ़ोन सहायक हो: ऐप खोलना, गाना, काम, नोट्स, याददाश्त।',acts:[['मेरे काम','मेरे काम दिखाओ'],['गाना लगाओ','एक हिंदी गाना लगाओ']]}
];
const ST={};AG.forEach(a=>ST[a.id]={l:'g',m:a.id==='so'?'जुड़ना बाकी':'तैयार'});
let cur=null;

document.head.insertAdjacentHTML('beforeend',`<style>
#office{margin:12px 0}.oh{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font:13px Orbitron,sans-serif;letter-spacing:2px;color:#9cc4ff}
.oh button{margin-left:6px;padding:4px 9px;border-radius:10px;border:1px solid rgba(76,195,255,.4);background:rgba(76,195,255,.12);font-size:14px}
#desks{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.dk{position:relative;padding:8px 6px 6px;border-radius:14px;border:1px solid rgba(76,195,255,.3);background:rgba(14,24,44,.7);text-align:center;min-height:112px}
.dk.sel{border-color:var(--o);box-shadow:0 0 14px rgba(255,138,31,.5)}.dk .em{font-size:30px;line-height:1.1}.dk.w .em{animation:bob .6s infinite}
@keyframes bob{50%{transform:translateY(-4px)}}.dk .nm{font:11px Orbitron,sans-serif;letter-spacing:.5px;margin-top:2px}
.dk i{position:absolute;top:7px;right:8px;width:9px;height:9px;border-radius:50%;background:#33d17a;box-shadow:0 0 8px currentColor}.dk.w i{background:#ff8a1f}.dk.e i{background:#ff4d4d}
.dk .bb{margin-top:5px;font-size:13px;line-height:1.25;color:#b9d2ff;max-height:48px;overflow:hidden}.meet{display:flex;align-items:center;justify-content:center;flex-direction:column;border-color:var(--o);font-size:26px}
.meet span{font:11px Orbitron,sans-serif;margin-top:4px}#dp{margin-top:8px;padding:10px;border-radius:14px;border:1px solid var(--o);background:rgba(255,138,31,.08);font-size:15px}
#dp button{margin:6px 6px 0 0;padding:8px 10px;border-radius:10px;border:1px solid rgba(76,195,255,.5);background:rgba(76,195,255,.14);font-size:14px}</style>`);
const box=document.createElement('div');box.id='office';
box.innerHTML='<div class="oh"><span>👑 ULTRON · ऑफ़िस</span><span><button id="o_fast"></button><button id="o_key" title="सारी keys कॉपी">🔑</button></span></div><div id="desks"></div><div id="dp" hidden></div>';
$('#chips').before(box);

const brief=t=>String(t).split('\n').map(x=>x.replace(/[#*]/g,'').trim()).filter(Boolean).slice(0,2).join(' · ').slice(0,95);
function draw(){
  $('#desks').innerHTML=AG.map(a=>`<div class="dk ${ST[a.id].l==='w'?'w':ST[a.id].l==='e'?'e':''} ${cur===a.id?'sel':''}" data-id="${a.id}"><i></i><div class="em">${a.e}</div><div class="nm">${a.n}</div><div class="bb">${ST[a.id].m}</div></div>`).join('')+'<div class="dk meet" id="o_meet">👥<span>मीटिंग बुलाओ</span></div>';
  document.querySelectorAll('.dk[data-id]').forEach(d=>d.onclick=()=>pick(d.dataset.id));$('#o_meet').onclick=meet;
  $('#o_fast').textContent=S.fast===false?'🐢 असली आवाज़':'⚡ तेज़ आवाज़'}
function set(id,l,m){ST[id]={l,m:brief(m)};draw()}
async function runTool(a){set(a.id,'w','देख रहा हूँ…');
  try{const r=await TOOLS[a.t].run({});set(a.id,'g',r);return r}catch(e){const m=String(e.message||e);set(a.id,'e',m);return 'गड़बड़: '+m}}
function pick(id){cur=cur===id?null:id;const a=AG.find(x=>x.id===cur),dp=$('#dp');draw();
  if(!a){dp.hidden=true;return}dp.hidden=false;
  dp.innerHTML='<b>'+a.e+' '+a.n+'</b> से सीधी बात: अब जो बोलो या लिखो वो इसी को जाएगा। (बाहर आने के लिए इसी डेस्क पर फिर टैप)<br>'+a.acts.map((x,i)=>'<button data-i="'+i+'">'+x[0]+'</button>').join('');
  dp.querySelectorAll('button').forEach(b=>b.onclick=()=>handle(a.acts[b.dataset.i][1]))}

/* --- Ultron बॉस: ज़रूरी एजेंटों से पहले असली रिपोर्ट मँगवाता है, फिर एक ही AI कॉल में जवाब */
const _ask=window.ask;
window.ask=async function(text){
  if(!cur&&/गाना|गाने|सुनाओ|बजाओ|खोल|open|काम\s*(जोड़|दिखाओ)/i.test(text)){
    try{const o=await offline(text);if(o){lastBrain='तुरंत (बिना AI)';chat.push({role:'user',text},{role:'assistant',text:o});set('ph','g',o);return o}}catch(e){}}
  const ags=cur?AG.filter(a=>a.id===cur):AG.filter(a=>a.re.test(text)&&a.id!=='ph');
  let ctx='';
  await Promise.all(ags.filter(a=>a.t).map(async a=>{ctx+='\n['+a.n+' की रिपोर्ट]\n'+String(await runTool(a)).slice(0,1800)}));
  const role=cur?AG.find(a=>a.id===cur).role:'';
  const r=await _ask((role?'['+role+'] ':'')+text+(ctx?'\n\n(एजेंटों से मिली असली रिपोर्ट, जवाब इसी से दो:'+ctx+')':''));
  if(chat.length>=2&&chat[chat.length-2].role==='user')chat[chat.length-2].text=text;
  if(cur)set(cur,'g',r);return r};

/* --- तेज़ आवाज़: लंबा जवाब आए तो फ़ोन की आवाज़ तुरंत शुरू, Gemini की आवाज़ का इंतज़ार नहीं */
const _sp=window.speak;
window.speak=async function(t){const c=clean(t);
  if(S.fast!==false&&c){pauseWake(true);setSt('SPEAKING');await deviceTTS(c);setSt('ONLINE');pauseWake(false);return}
  return _sp(t)};

/* --- मीटिंग: सब एजेंट एक साथ, बिना AI, तुरंत */
async function meet(){setSt('MEETING');await Promise.all(AG.filter(a=>a.t).map(runTool));
  const txt=AG.filter(a=>a.t).map(a=>a.n+': '+ST[a.id].m).join('. ');setReply('**मीटिंग**\n'+AG.map(a=>a.e+' '+a.n+': '+ST[a.id].m).join('\n'));addLog('🏢',txt);await speak(txt);setSt('ONLINE')}

$('#o_fast').onclick=()=>{S.fast=S.fast===false;saveS();draw()};
$('#o_key').onclick=async()=>{const t='GEMINI_API_KEYS='+[S.gemini_key,S.gemini_key2].filter(Boolean).join(',')+'\nGROQ_API_KEY='+(S.groq_key||'')+'\nOPENROUTER_API_KEY='+(S.or_key||'');
  try{await navigator.clipboard.writeText(t);setReply('सारी keys कॉपी हो गईं। इन्हें GitHub Secrets में चिपकाओ, और कहीं मत भेजना।')}catch(e){setReply('कॉपी नहीं हो पाया। ब्राउज़र ने रोका।')}};
/* --- गति: Gemini की "सोचने" वाली देरी बंद; Groq की key हो तो वही सबसे पहले (सबसे तेज़) */
const _gem=window.gem;
window.gem=async function(body,kid){const b2=JSON.parse(JSON.stringify(body));
  b2.generationConfig={...(b2.generationConfig||{}),thinkingConfig:{thinkingBudget:0}};
  try{return await _gem(b2,kid)}catch(e){if(/think/i.test(String(e.message)))return _gem(body,kid);throw e}};
const _br=window.brains;
window.brains=()=>{const a=_br();return[...a.filter(x=>x.id==='groq'),...a.filter(x=>x.id!=='groq')]};
draw()})();
