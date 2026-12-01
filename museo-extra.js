/* museo-extra.js — va caricato DOPO lo script principale di index.html.
   Aggiunge: personaggi girati nel verso giusto, finestre con neve, albero di Natale,
   proiettore con video e ombre dei personaggi. */
(function(){

/* ===== CONFIGURAZIONE ===== */
// Video del proiettore: metti i file in una cartella "video" accanto a index.html
// e scrivi qui i nomi esatti (maiuscole comprese). Se la lista è vuota compare uno schermo bianco.
const VIDEOS=[
  {name:"Video 1", file:"video/video1.mp4"}
];
/* ========================== */

const now=()=>performance.now()/1000;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

/* ---------- Luci per la stanza più grande ---------- */
[[-11,4.3,-8],[11,4.3,-8],[-11,4.3,8],[11,4.3,8]].forEach(p=>{
  const l=new THREE.PointLight(0xffe8c4,.4,18); l.position.set(...p); scene.add(l);
});

/* ---------- Albero di Natale al centro (al posto della panchina) ---------- */
scene.remove(bench);
const tree=new THREE.Group(); tree.position.set(0,.08,0); scene.add(tree);
const green=new THREE.MeshStandardMaterial({color:0x1f6b34,roughness:.9});
const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.24,.5,10),new THREE.MeshStandardMaterial({color:0x4a2f1b}));
trunk.position.y=.25; tree.add(trunk);
const cols=[0xff3b3b,0xffd24a,0x4aa8ff,0xff7bd0,0x7dff8a], blink=[];
[[.4,1.3,1.6],[1.2,1.05,1.4],[2,.8,1.2],[2.7,.55,1]].forEach(([b,r,h],ti)=>{   // base, raggio, altezza
  const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,20),green); c.position.y=b+h/2; tree.add(c);
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2+ti*.7, t=.2+((i*37+ti*11)%10)/10*.6, rr=r*(1-t)+.02, col=cols[(i+ti)%cols.length], lamp=i%2===0;
    const m=new THREE.Mesh(new THREE.SphereGeometry(lamp?.05:.09,10,8),
      lamp?new THREE.MeshBasicMaterial({color:col}):new THREE.MeshStandardMaterial({color:col,metalness:.6,roughness:.25}));
    m.position.set(Math.cos(a)*rr,b+t*h,Math.sin(a)*rr); tree.add(m);
    if(lamp){ m.userData.col=new THREE.Color(col); blink.push(m); }
  }
});
const star=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:0xffe27a}));
star.position.y=3.85; star.scale.y=1.4; tree.add(star);
[[1.5,.5,.45,0xb02a3a],[-1.5,.7,.5,0x2a6bb0],[.4,1.4,.4,0xd9a766],[-.5,-1.3,.5,0x3a9a5a]].forEach(([x,z,s,c],i)=>{
  const g=new THREE.Mesh(new THREE.BoxGeometry(s,s,s),new THREE.MeshStandardMaterial({color:c,roughness:.6}));
  g.position.set(x,s/2,z); g.rotation.y=i; tree.add(g);
});
const treeLight=new THREE.PointLight(0xffb36b,.7,9); treeLight.position.set(0,2.2,0); scene.add(treeLight);

/* ---------- Finestre con la neve che scende ---------- */
function sceneryTex(){
  const c=document.createElement("canvas"); c.width=300; c.height=240; const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,0,240); g.addColorStop(0,"#0a1230"); g.addColorStop(.7,"#2b3f72"); g.addColorStop(1,"#5b72a8");
  x.fillStyle=g; x.fillRect(0,0,300,240);
  x.fillStyle="#fff"; for(let i=0;i<40;i++){ x.globalAlpha=.4+Math.random()*.6; x.fillRect(Math.random()*300,Math.random()*110,1.5,1.5); } x.globalAlpha=1;
  x.fillStyle="#f4f1d8"; x.beginPath(); x.arc(235,45,18,0,7); x.fill();
  x.fillStyle="#dfe8f7"; x.beginPath(); x.moveTo(0,170); x.quadraticCurveTo(80,120,170,160); x.quadraticCurveTo(240,190,300,140); x.lineTo(300,240); x.lineTo(0,240); x.fill();
  x.fillStyle="#f4f8ff"; x.beginPath(); x.moveTo(0,205); x.quadraticCurveTo(110,170,220,200); x.quadraticCurveTo(270,212,300,195); x.lineTo(300,240); x.lineTo(0,240); x.fill();
  x.fillStyle="#3b2a24"; x.fillRect(190,170,44,30);
  x.fillStyle="#e9eef7"; x.beginPath(); x.moveTo(184,172); x.lineTo(212,150); x.lineTo(240,172); x.fill();
  x.fillStyle="#ffcf6b"; x.fillRect(198,180,10,10); x.fillRect(216,180,10,10);
  [[40,205,46],[75,210,34],[135,198,52],[262,208,38]].forEach(([px,py,h])=>{
    x.fillStyle="#12301f"; x.beginPath(); x.moveTo(px,py-h); x.lineTo(px-h*.3,py); x.lineTo(px+h*.3,py); x.fill();
    x.fillStyle="#f4f8ff"; x.beginPath(); x.moveTo(px,py-h); x.lineTo(px-h*.1,py-h*.7); x.lineTo(px+h*.1,py-h*.7); x.fill();
  });
  return new THREE.CanvasTexture(c);
}
function snowTex(n,r0,r1){
  const c=document.createElement("canvas"); c.width=c.height=256; const x=c.getContext("2d"); x.fillStyle="#fff";
  for(let i=0;i<n;i++){
    const px=Math.random()*256, py=Math.random()*256, r=r0+Math.random()*(r1-r0); x.globalAlpha=.6+Math.random()*.4;
    for(const dx of [-256,0,256]) for(const dy of [-256,0,256]){ x.beginPath(); x.arc(px+dx,py+dy,r,0,7); x.fill(); }
  }
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t;
}
const sceneTex=sceneryTex();
const snow=[{tile:2.4,v:.55,n:16,r:[3,5]},{tile:1.6,v:.35,n:26,r:[2,3.5]},{tile:1,v:.2,n:34,r:[1.2,2.2]}].map((o,i)=>{
  const t=snowTex(o.n,o.r[0],o.r[1]); t.repeat.set(3/o.tile,2.4/o.tile);
  return {t,v:o.v,tile:o.tile,ph:i*2,mat:new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false})};
});
const frameMat=new THREE.MeshStandardMaterial({color:0xf3efe6,roughness:.6});
function addWindow(x,z,rotY){
  const g=new THREE.Group(); g.position.set(x,2.7,z); g.rotation.y=rotY; scene.add(g);
  const P=new THREE.PlaneGeometry(3,2.4);
  const back=new THREE.Mesh(P,new THREE.MeshBasicMaterial({map:sceneTex})); back.position.z=-.05; g.add(back);
  snow.forEach((L,i)=>{ const m=new THREE.Mesh(P,L.mat); m.position.z=-.04+i*.012; g.add(m); });
  const bar=(w,h,d,px,py,pz)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),frameMat); m.position.set(px,py,pz); g.add(m); };
  bar(3.3,.15,.16,0,1.275,.03); bar(3.3,.15,.16,0,-1.275,.03); bar(.15,2.7,.16,-1.575,0,.03); bar(.15,2.7,.16,1.575,0,.03);
  bar(.06,2.4,.08,0,0,.03); bar(3,.06,.08,0,0,.03); bar(3.6,.07,.34,0,-1.38,.2);
}
addWindow(-W/2+.07,-8,Math.PI/2); addWindow(-W/2+.07,8,Math.PI/2); addWindow(W/2-.07,8,-Math.PI/2);

/* ---------- Proiettore e schermo (parete destra) ---------- */
const SW=5.6, SH=3.15, SZ=-8, SY=2.6, PX=3, PY=4.45;
function board(bg,a,b){
  const c=document.createElement("canvas"); c.width=640; c.height=360; const x=c.getContext("2d");
  x.fillStyle=bg; x.fillRect(0,0,640,360); x.fillStyle="#333"; x.textAlign="center";
  x.font="34px Georgia,serif"; x.fillText(a,320,170); x.font="20px Georgia,serif"; x.fillText(b,320,215);
  return new THREE.CanvasTexture(c);
}
const offTex=board("#1c1c1e","",""), idleTex=board("#e9e6dc","Proiettore acceso","Metti i video nella cartella video/ e scrivili in VIDEOS");
const sg=new THREE.Group(); sg.position.set(W/2-.07,SY,SZ); sg.rotation.y=-Math.PI/2; scene.add(sg);
sg.add(new THREE.Mesh(new THREE.BoxGeometry(SW+.3,SH+.3,.1),new THREE.MeshStandardMaterial({color:0x151515,roughness:.7})));
const screenMat=new THREE.MeshBasicMaterial({map:idleTex});
const screen=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),screenMat); screen.position.z=.055; sg.add(screen);
// piano trasparente che mostra solo le ombre dei personaggi sopra il video
const catcher=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.ShadowMaterial({opacity:.7}));
catcher.position.z=.065; catcher.receiveShadow=true; sg.add(catcher);

const pj=new THREE.Group(); pj.position.set(PX,PY,SZ); scene.add(pj);
const pMat=new THREE.MeshStandardMaterial({color:0x2b2b30,roughness:.5});
pj.add(new THREE.Mesh(new THREE.BoxGeometry(.7,.25,.55),pMat));
const lensMat=new THREE.MeshBasicMaterial({color:0xfff2d6});
const lens=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.12,16),lensMat); lens.rotation.z=Math.PI/2; lens.position.x=.38; pj.add(lens);
const rod=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,H-PY,6),pMat); rod.position.y=(H-PY)/2; pj.add(rod);

const spot=new THREE.SpotLight(0xfff2d6,.8,0,.4,.25,1); spot.position.set(PX+.4,PY,SZ);
spot.target.position.set(W/2-.05,SY,SZ); scene.add(spot); scene.add(spot.target);
spot.castShadow=true; spot.shadow.mapSize.set(1024,1024); spot.shadow.camera.near=.5; spot.shadow.camera.far=30;
spot.shadow.bias=-.0005; spot.shadow.normalBias=.02;

const beamLen=Math.hypot(W/2-.05-(PX+.4),SY-PY);
const beamGeo=new THREE.ConeGeometry(3.3,beamLen,32,1,true); beamGeo.translate(0,-beamLen/2,0); beamGeo.rotateX(-Math.PI/2);
const beam=new THREE.Mesh(beamGeo,new THREE.MeshBasicMaterial({color:0xfff2d6,transparent:true,opacity:.05,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
beam.position.copy(spot.position); beam.lookAt(spot.target.position); scene.add(beam);

// Video + pulsanti
const vid=document.createElement("video"); vid.muted=true; vid.playsInline=true; vid.preload="auto"; vid.setAttribute("playsinline","");
const vtex=new THREE.VideoTexture(vid); vtex.minFilter=vtex.magFilter=THREE.LinearFilter; vtex.generateMipmaps=false;
const bar=document.getElementById("audiobar"); bar.style.flexWrap="wrap"; bar.style.justifyContent="flex-end"; bar.style.maxWidth="92vw";
function mk(txt){ const b=document.createElement("button"); b.className="box"; b.textContent=txt; bar.appendChild(b); return b; }
const pbtn=mk(""), nbtn=mk("⏭ video"); if(VIDEOS.length<2) nbtn.style.display="none";
let on=true, vi=0;
function show(t){ screenMat.map=t; screenMat.needsUpdate=true; }
function failVid(f){
  show(idleTex); setStatus("vid","Non riesco a riprodurre "+f+" (controlla cartella video/, nome e maiuscole)");
  setTimeout(()=>setStatus("vid",null),4500);
}
function apply(){
  spot.intensity=on?.8:0; beam.visible=on; catcher.visible=on; lensMat.color.set(on?0xfff2d6:0x333333);
  pbtn.textContent=on?"Proiettore: acceso":"Proiettore: spento"; vid.pause();
  if(!on){ show(offTex); return; }
  if(!VIDEOS.length){ show(idleTex); return; }
  const v=VIDEOS[vi%VIDEOS.length]; vid.src=v.file;
  vid.play().then(()=>{ show(vtex); pbtn.textContent="▶ "+v.name; }).catch(()=>failVid(v.file));
}
vid.onended=()=>{ vi=(vi+1)%VIDEOS.length; apply(); };
pbtn.onclick=()=>{ on=!on; apply(); };
nbtn.onclick=()=>{ vi=(vi+1)%VIDEOS.length; on=true; apply(); };
apply();

/* ---------- Animazioni + correzioni ai personaggi ---------- */
let tPrev=now(), fr=0;
function loop(){
  const t=now(), dt=Math.min(t-tPrev,.05); tPrev=t;
  snow.forEach(L=>{ L.t.offset.y+=dt*L.v/L.tile; L.t.offset.x=Math.sin(t*.6+L.ph)*.08; });
  blink.forEach((m,i)=>m.material.color.copy(m.userData.col).multiplyScalar(.45+.55*(.5+.5*Math.sin(t*3+i*1.9))));
  star.rotation.y+=dt;
  [playerCh,followerCh].forEach(ch=>{
    // i modelli .glb guardano verso +Z: li giro di 180° una volta sola, appena caricati
    const h=ch.inner.children[0];
    if(h&&h.isGroup&&!ch.parts&&ch.inner.children.length===1&&!h.userData.flip){ h.userData.flip=1; h.rotation.y+=Math.PI; }
  });
  if(++fr%20===0) [playerCh.root,followerCh.root].forEach(r=>r.traverse(o=>{ if(o.isMesh&&!o.castShadow) o.castShadow=true; }));
  requestAnimationFrame(loop);
}
loop();

// ricompila i materiali già creati, così vedono le ombre
scene.traverse(o=>{ if(o.material) [].concat(o.material).forEach(m=>m.needsUpdate=true); });
})();
