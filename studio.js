/* कैमरा स्टूडियो */
window.openStudio=(()=>{let host;return()=>{
if(host){host.hidden=false;return}
host=document.createElement('div');document.body.append(host);
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<style>.wrap{position:fixed;inset:0;z-index:999;overflow:auto;background:#0f1d1a;color:#e6f2ee;font:17px/1.5 system-ui}
main{max-width:460px;margin:auto;padding:calc(16px + env(safe-area-inset-top)) 16px 30px}
video,canvas{width:100%;max-height:55vh;background:#000;border-radius:14px}
button,input,select{font:inherit;width:100%;box-sizing:border-box;margin-top:10px;padding:13px;border-radius:10px;border:1px solid #0b7a62;background:#18302b;color:#e6f2ee}
button{background:#0b7a62;color:#fff;font-weight:700}button.rec{background:#c92a3a}button:disabled{opacity:.45}[hidden]{display:none!important}[hidden]{display:none!important}</style><div class="wrap"><main><button id="close">← Ultron पर वापस</button>
<h1>झलक वीडियो</h1>
<video id="v" playsinline muted></video>
<canvas id="c" width="720" height="1280" hidden></canvas>
<input id="title" placeholder="वीडियो का नाम (जैसे: आज का बाज़ार)">
<select id="music">
<option value="auto">गाना: ऐप खुद तय करे</option>
<option value="on">गाना: डालो</option>
<option value="off">गाना: मत डालो</option>
</select>
<button id="rec">रिकॉर्डिंग शुरू करें</button>
<button id="make" disabled>एडिट करके वीडियो बनाएँ</button>
<p id="msg" role="status">रिकॉर्डिंग कम से कम 10 सेकंड की करें।</p>
<video id="out" controls playsinline hidden></video>
<button id="share" hidden>अपलोड / शेयर करें</button>
<button id="save" hidden>फ़ोन में सेव करें</button>
<button id="ask" hidden>🎤 बोलकर बताओ</button></main></div>`;

const $=id=>root.getElementById(id),v=$('v'),c=$('c'),g=c.getContext('2d');
const say=t=>$('msg').textContent=t;
const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
let ac,stream,rec,samples=[],timer,raw,file,srcNode,dest;

$('rec').onclick=async()=>{
 if(rec&&rec.state==='recording'){rec.stop();return}
 try{
  ac=ac||new AudioContext();await ac.resume();
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280}},audio:true});
 }catch(e){say('कैमरा या माइक नहीं खुला। ब्राउज़र में अनुमति दें और पेज https लिंक से खोलें।');return}
 v.removeAttribute('src');v.srcObject=stream;v.muted=true;v.hidden=false;c.hidden=true;await v.play();
 const an=ac.createAnalyser(),mic=ac.createMediaStreamSource(stream);mic.connect(an);
 const wave=new Float32Array(an.fftSize),small=document.createElement('canvas');
 small.width=small.height=32;const sg=small.getContext('2d',{willReadFrequently:true});
 let prev,t0=performance.now(),parts=[];samples=[];
 rec=new MediaRecorder(stream,{mimeType:type});
 rec.ondataavailable=e=>parts.push(e.data);
 rec.onstop=()=>{
  clearInterval(timer);mic.disconnect();stream.getTracks().forEach(t=>t.stop());
  raw=new Blob(parts,{type});$('make').disabled=false;
  $('rec').textContent='दोबारा रिकॉर्ड करें';$('rec').className='';say('रिकॉर्डिंग हो गई। अब वीडियो बनाएँ।');
 };
 rec.start();
 $('rec').textContent='रिकॉर्डिंग रोकें';$('rec').className='rec';$('make').disabled=true;
 timer=setInterval(()=>{
  sg.drawImage(v,0,0,32,32);const d=sg.getImageData(0,0,32,32).data;
  let move=0;if(prev)for(let i=0;i<d.length;i+=4)move+=Math.abs(d[i+1]-prev[i+1]);
  prev=d;an.getFloatTimeDomainData(wave);
  const loud=Math.sqrt(wave.reduce((s,x)=>s+x*x,0)/wave.length),t=(performance.now()-t0)/1000;
  samples.push({t,move:move/1024,loud});
  say('रिकॉर्ड हो रहा है: '+Math.floor(t)+' सेकंड');
  if(t>300)rec.stop();
 },250);
};

function pickClips(dur){
 const list=[];
 for(let s=0;s<dur-1;s+=3){
  const x=samples.filter(p=>p.t>=s&&p.t<s+3);
  list.push({s,e:Math.min(s+3,dur),score:x.reduce((a,p)=>a+p.move+p.loud*100,0)/(x.length||1)});
 }
 return list.sort((a,b)=>b.score-a.score).slice(0,10).sort((a,b)=>a.s-b.s);
}
const once=(el,ev)=>new Promise(r=>el.addEventListener(ev,r,{once:true}));

// ऐप का अपना बनाया संगीत, इसलिए किसी और का गाना इस्तेमाल नहीं होता
function note(freq,len,vol){
 const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;
 o.type='triangle';o.frequency.value=freq;
 a.gain.setValueAtTime(vol,n);a.gain.exponentialRampToValueAtTime(.001,n+len);
 o.connect(a);a.connect(dest);a.connect(ac.destination);o.start(n);o.stop(n+len);
}

function draw(k,i,total){
 const W=c.width,H=c.height,z=i%2?1.18-.14*k:1.04+.14*k;
 const s=Math.max(W/v.videoWidth,H/v.videoHeight)*z,w=v.videoWidth*s,h=v.videoHeight*s;
 const slide=i&&k<.12?(1-k/.12)**2*W:0;
 const pan=(k-.5)*(w-W)*.6*(i%3-1);
 if(!slide){g.fillStyle='#000';g.fillRect(0,0,W,H)}
 g.filter='saturate(1.25) contrast(1.08)';
 g.drawImage(v,(W-w)/2+pan+slide,(H-h)/2,w,h);g.filter='none';
 const name=$('title').value.trim();
 if(name&&i===0){
  const p=Math.min(1,k*4);
  g.globalAlpha=p;g.font='bold 58px system-ui';g.textAlign='center';
  g.lineWidth=10;g.strokeStyle='#000';g.fillStyle='#fff';
  const y=H*.8+(1-p)*80;g.strokeText(name,W/2,y,W-60);g.fillText(name,W/2,y,W-60);g.globalAlpha=1;
 }
 g.fillStyle='#fff';g.fillRect(0,H-8,W*total,8);
}

$('make').onclick=async()=>{
 $('make').disabled=$('rec').disabled=true;$('out').hidden=$('share').hidden=$('save').hidden=true;
 try{
  await ac.resume();say('वीडियो बन रहा है, यह स्क्रीन खुली रखें…');
  v.srcObject=null;v.muted=false;v.src=URL.createObjectURL(raw);await once(v,'loadedmetadata');
  if(!isFinite(v.duration)){v.currentTime=1e7;await once(v,'seeked')}
  const dur=isFinite(v.duration)?v.duration:samples.at(-1).t;
  const clips=pickClips(dur);
  dest=ac.createMediaStreamDestination();
  srcNode=srcNode||ac.createMediaElementSource(v);
  srcNode.disconnect();
  const voice=ac.createGain();srcNode.connect(voice);voice.connect(dest);
  const avg=samples.reduce((a,p)=>a+p.loud,0)/(samples.length||1);
  const music=$('music').value==='on'||($('music').value==='auto'&&avg<.04);
  c.width=v.videoWidth>v.videoHeight?1280:720;c.height=c.width===1280?720:1280;
  c.hidden=false;v.hidden=true;
  const mix=new MediaStream([...c.captureStream(30).getTracks(),...dest.stream.getTracks()]);
  const out=new MediaRecorder(mix,{mimeType:type,videoBitsPerSecond:3e6}),parts=[];
  out.ondataavailable=e=>parts.push(e.data);
  const done=once(out,'stop');
  let beat=0,next=0;const tune=[262,330,392,330,294,349,440,349];
  for(let i=0;i<clips.length;i++){
   const clip=clips[i];v.currentTime=clip.s+.01;await once(v,'seeked');await v.play();
   if(out.state==='inactive')out.start();else out.resume();
   await new Promise(res=>{const step=()=>{
    const k=Math.min(1,(v.currentTime-clip.s)/(clip.e-clip.s));
    draw(k,i,(i+k)/clips.length);
    if(music&&ac.currentTime>next){note(tune[beat%8],.45,.12);if(beat%4===0)note(tune[beat%8]/2,.9,.15);beat++;next=ac.currentTime+.32}
    if(k>=1||v.ended)res();else requestAnimationFrame(step);
   };step()});
   v.pause();out.pause();
  }
  out.stop();await done;
  const ext=type.includes('mp4')?'mp4':'webm';
  file=new File(parts,'jhalak-'+Date.now()+'.'+ext,{type:type.split(';')[0]});
  $('out').src=URL.createObjectURL(file);
  c.hidden=true;$('out').hidden=$('save').hidden=false;
  $('share').hidden=$('ask').hidden=false;$('save').hidden=NATIVE;
  say('वीडियो बन गया। देखिए, पसंद आए तो अपलोड करें।');speak('वीडियो बन गया। देख लीजिए। अपलोड करना हो तो बोलिए, अपलोड करो।');
 }catch(e){say('वीडियो नहीं बन पाया: '+e.message+'। दोबारा कोशिश करें।')}
 $('make').disabled=$('rec').disabled=false;
};
async function share(){
 if(!file)return;
 try{
  if(!NATIVE){await navigator.share({files:[file]});return}
  say('शेयर मेन्यू खुल रहा है…');
  const F=P.Filesystem,path=file.name,step=786432;
  for(let i=0;i<file.size;i+=step){
   const data=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result.split(',').pop());f.readAsDataURL(file.slice(i,i+step))});
   await F[i?'appendFile':'writeFile']({path,data,directory:'CACHE'});
  }
  const{uri}=await F.getUri({path,directory:'CACHE'});
  await P.Share.share({title:$('title').value||'वीडियो',files:[uri]});
  say('YouTube चुनकर अपलोड पूरा करें।');
 }catch(e){say('शेयर नहीं हुआ: '+e.message)}
}
$('share').onclick=share;
$('save').onclick=()=>{const a=document.createElement('a');a.href=$('out').src;a.download=file.name;a.click()};
$('ask').onclick=async()=>{
 try{const t=await listenOnce();
  if(/मत|नहीं|nahi|don'?t/i.test(t))say('ठीक है, अपलोड नहीं किया।');
  else if(/अपलोड|upload|शेयर|share/i.test(t))await share();
  else say('"अपलोड करो" या "मत करो" बोलिए।');
 }catch(e){say('सुन नहीं पाया: '+e.message)}
};
$('close').onclick=()=>{if(rec&&rec.state==='recording')rec.stop();if($('make').disabled&&$('rec').disabled){say('वीडियो बन रहा है, थोड़ा रुकिए।');return}host.hidden=true};

}})();
