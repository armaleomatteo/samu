/* galleria.js — sostituisce quadri.js: foto, cornici su misura e faretti. */
(function(){
"use strict";
// file, titolo, testo, larghezza e altezza in pixel, altezza massima in metri
const P=[
 ["quadro1","Carnevale 2015","Carnevale 2015.",480,640],
 ["quadro2","I cannoli","Un compleanno a base di cannoli.",1280,622],
 ["quadro3","Picnic nel bosco","Una giornata all'aperto tra i pini.",853,1280],
 ["quadro4","Compleanno 2018","Undici candeline, anno 2018.",853,1280],
 ["quadro5","La festa degli 8 anni","Palloncini gialli e blu.",1280,853],
 ["quadro6","Parco avventura","1 maggio 2015: caschi, funi e passerelle tra gli alberi.",1280,960],
 ["quadro7","Selfie a cena","28 ottobre 2017.",719,1280],
 ["quadro8","Corsa in spiaggia","25 novembre 2018.",1280,719],
 ["quadro9","Un riposino","Una foto vecchissima, piccola ma preziosa.",128,160,1.2],
 ["quadro10","Due curiosi","Una foto scattata al buio.",1280,960]
];
const frames=clickables.filter(m=>m.geometry.parameters&&m.geometry.parameters.width===1.86);

function fit(pic,w,h){
  const OW=w+.4, OH=h+.4;
  pic.parent.children.slice().forEach(o=>{
    const g=o.geometry.parameters;
    if(o===pic) o.scale.set(w/1.86,h/1.3,1);
    else if(o.geometry.type==="BoxGeometry"){
      // dal bordo esterno (2.7) alla tela interna (2.14): spessori sottili, aderenti alla foto
      const extra={"2.7":.4,"2.5":.28,"2.38":.18,"2.22":.08,"2.14":.02}[String(g.width)];
      if(extra!==undefined) o.scale.set((w+extra)/g.width,(h+extra)/g.height,1);
    }
    else if(o.geometry.type==="SphereGeometry"){ o.position.x=Math.sign(o.position.x)*(OW/2-.03); o.position.y=Math.sign(o.position.y)*(OH/2-.03); o.scale.set(.75,.75,.55); }
    else o.position.y=-OH/2-.27;
  });
}

// alone di luce sul muro: ovale caldo, più forte in alto
function poolTex(){
  const c=document.createElement("canvas"); c.width=c.height=256; const x=c.getContext("2d");
  x.translate(128,118); x.scale(1,1.1);
  const g=x.createRadialGradient(0,-30,5,0,0,112);
  g.addColorStop(0,"rgba(255,226,170,.85)"); g.addColorStop(.5,"rgba(255,208,140,.42)"); g.addColorStop(1,"rgba(255,190,110,0)");
  x.fillStyle=g; x.fillRect(-128,-128,256,256); return new THREE.CanvasTexture(c);
}
const pool=poolTex();
const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
const metal=new THREE.MeshStandardMaterial({color:0x17171a,metalness:.7,roughness:.35});
// luci vere solo su computer: sui telefoni bastano gli aloni
const real=!matchMedia("(pointer:coarse)").matches && renderer.capabilities.maxFragmentUniforms>=512;

// sala un po' più in penombra, così i faretti risaltano
scene.children.forEach(o=>{
  if(o.isHemisphereLight){ o.color.multiplyScalar(.6); o.groundColor.multiplyScalar(.6); }
  else if(o.isPointLight&&o.intensity===.5) o.intensity=.22;
});

frames.forEach(pic=>{
  const g=pic.parent;
  const halo=new THREE.Mesh(new THREE.PlaneGeometry(4.3,4.9),new THREE.MeshBasicMaterial(Object.assign({map:pool,opacity:.6},add)));
  halo.position.set(0,.1,-.045); g.add(halo);
  // faretto appeso al soffitto (il soffitto è 3.1 m sopra il centro del quadro)
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.3,8),metal); rod.position.set(0,2.95,1.3); g.add(rod);
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.05,16),metal); base.position.set(0,3.07,1.3); g.add(base);
  const head=new THREE.Group(); head.position.set(0,2.72,1.3); g.add(head);
  const body=new THREE.CylinderGeometry(.11,.15,.36,18); body.rotateX(-Math.PI/2); head.add(new THREE.Mesh(body,metal));
  const lens=new THREE.Mesh(new THREE.CircleGeometry(.1,18),new THREE.MeshBasicMaterial({color:0xfff1cf})); lens.position.z=.182; head.add(lens);
  g.updateMatrixWorld(true);
  const target=g.localToWorld(new THREE.Vector3(0,-.1,.1));
  head.lookAt(target);
  // fascio appena visibile
  const from=head.position.clone(), to=new THREE.Vector3(0,.3,.2), L=from.distanceTo(to);
  const cg=new THREE.CylinderGeometry(.1,.9,L,24,1,true); cg.translate(0,-L/2,0);
  const beam=new THREE.Mesh(cg,new THREE.MeshBasicMaterial(Object.assign({color:0xffd9a0,opacity:.035,side:THREE.DoubleSide},add)));
  beam.position.copy(from); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),to.sub(from).normalize()); g.add(beam);
  if(real){
    const s=new THREE.SpotLight(0xffdfae,1.1,7,.6,.7,1);
    s.position.copy(g.localToWorld(from.clone())); s.target.position.copy(target); scene.add(s,s.target);
  }
});

frames.forEach(pic=>{
  const i=pic.userData.idx, p=P[i]; if(!p) return;
  const file="img/"+p[0]+".jpg", a=p[3]/p[4];
  ART[i].img=file; ART[i].title=p[1]; ART[i].text=p[2];
  let w=2.6, h=w/a; const max=p[5]||2.3; if(h>max){ h=max; w=h*a; }
  fit(pic,w,h);   // la cornice ha subito la forma giusta
  new THREE.TextureLoader().load(file,t=>{
    const im=t.image, c=document.createElement("canvas"); c.width=im.width; c.height=im.height;
    const x=c.getContext("2d"); x.drawImage(im,0,0);
    // luce dall'alto anche sulla foto
    const g=x.createLinearGradient(0,0,0,c.height);
    g.addColorStop(0,"rgba(255,225,170,.08)"); g.addColorStop(.4,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(20,10,0,.22)");
    x.fillStyle=g; x.fillRect(0,0,c.width,c.height);
    const tx=new THREE.CanvasTexture(c); tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    pic.material.map=tx; pic.material.needsUpdate=true;
  },undefined,()=>setStatus(file,"Non trovo "+file));
});

setStatus("galleria","Nuova galleria caricata");
setTimeout(()=>setStatus("galleria",null),5000);
})();
