/* Ultron 3D चेहरा (लड़की): three.js से बना, आवाज़ के साथ मुँह हिलता है */
window.Avatar3D=(()=>{
let on=false,started=false,api;
async function build(box,fail){
 let T;try{T=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js')}catch(e){fail();return}
 const W=240,r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(W,W);box.appendChild(r.domElement);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,50);cam.position.set(0,.05,5.3);
 sc.add(new T.HemisphereLight(0xfff0e6,0x334466,1.05));const dl=new T.DirectionalLight(0xffffff,1.1);dl.position.set(2,3,4);sc.add(dl);
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.65,...o}),skin=M(0xf0b996),hair=M(0x1c1013,{roughness:.4}),lipc=M(0xc2445a,{roughness:.4});
 const mesh=(g,m,p,s)=>{const o=new T.Mesh(g,m);o.position.set(...p);if(s)o.scale.set(...s);return o};
 const S=new T.SphereGeometry(1,40,32),head=new T.Group();sc.add(head);
 head.add(mesh(S,hair,[0,.12,-.22],[1.12,1.3,1.02]));            // पीछे के बाल
 head.add(mesh(new T.CylinderGeometry(.34,.4,.7,24),skin,[0,-1.2,0]));   // गर्दन
 head.add(mesh(S,skin,[0,0,0],[.9,1.1,.95]));                         // चेहरा
 head.add(mesh(S,hair,[0,.62,.05],[.97,.62,.98]));                    // माथे के ऊपर बाल
 head.add(mesh(S,hair,[-.7,.05,.1],[.3,1.0,.55]));head.add(mesh(S,hair,[.7,.05,.1],[.3,1.0,.55]));
 head.add(mesh(S,hair,[-.3,.55,.72],[.42,.22,.2]));head.add(mesh(S,hair,[.3,.55,.72],[.42,.22,.2]));   // लटें
 const eyes=[],lids=[];
 for(const x of [-.34,.34]){
  const e=new T.Group();e.position.set(x,.2,.78);
  e.add(mesh(S,M(0xffffff,{roughness:.3}),[0,0,0],[.17,.115,.08]));
  const ir=mesh(S,M(0x3a2214),[0,0,.05],[.075,.075,.03]);e.add(ir);e.add(mesh(S,M(0x000000),[0,0,.07],[.035,.035,.02]));
  const lid=mesh(S,skin,[0,.05,.06],[.19,.12,.08]);lid.scale.y=.01;e.add(lid);lids.push(lid);eyes.push(ir);
  head.add(e);head.add(mesh(S,hair,[x,.42,.8],[.2,.03,.05]));       // भौंह
 }
 head.add(mesh(S,M(0xe0a283),[0,-.02,.9],[.07,.12,.08]));             // नाक
 for(const x of [-.5,.5])head.add(mesh(S,M(0xe9787f,{transparent:true,opacity:.35}),[x,-.17,.74],[.15,.09,.05]));  // गाल
 for(const x of [-.9,.9])head.add(mesh(S,M(0xd4af37,{metalness:.8,roughness:.25}),[x,-.3,.08],[.05,.05,.05]));  // बालियाँ
 const mouth=new T.Group();mouth.position.set(0,-.4,.84);head.add(mouth);
 const inner=mesh(S,M(0x2a0710),[0,0,0],[.17,.02,.05]),up=mesh(S,lipc,[0,.02,.01],[.2,.04,.06]),lo=mesh(S,lipc,[0,-.02,.01],[.19,.045,.06]);
 mouth.add(inner,up,lo);
 api={update(sm,tt){
  const open=Math.min(1,sm*1.4),wv=Math.sin(tt*7)*.5+.5;
  inner.scale.y=.02+open*.13;inner.scale.x=.15+open*.03*wv;lo.position.y=-.02-open*.13;up.position.y=.02+open*.02;lo.scale.x=.19-open*.03*wv;
  head.rotation.y=Math.sin(tt*.6)*.16+sm*Math.sin(tt*3)*.05;head.rotation.x=Math.sin(tt*.8)*.05+sm*.04;head.rotation.z=Math.sin(tt*.5)*.03;
  const bl=(tt%4.2)<.14;lids.forEach(l=>l.scale.y=bl?.12:.01);
  eyes.forEach(i=>{i.position.x=Math.sin(tt*.7)*.04;i.position.y=Math.sin(tt*.9)*.02});
  r.render(sc,cam);}};
 on=true;api.update(0,0);
}
return{get on(){return on},start(box,fail){if(started)return;started=true;build(box,()=>{on=false;started=false;fail()})},update(s,t){if(api)api.update(s,t)}};
})();
