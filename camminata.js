/* camminata.js — camminata vera per Sans e Layton.
   Va caricato DOPO tutti gli altri script di index.html. I due .glb non hanno scheletro
   né animazioni, quindi qui le gambe, i piedi e le mani vengono mosse direttamente dal codice.
   Se qualcosa va storto, il gioco torna al vecchio saltellino (vedi console del browser). */
(function(){
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sm=(a,b,x)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };

// posizioni di tutti i vertici nello spazio del modello (prima del ridimensionamento)
function objPos(geo,A){
  const p=geo.attributes.position, o=new Float32Array(p.count*3), v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(A); o[i*3]=v.x; o[i*3+1]=v.y; o[i*3+2]=v.z; }
  return o;
}
function usedBounds(P,idx){
  const b={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};
  for(let k=0;k<idx.length;k++){ const i=idx[k]*3;
    b.x0=Math.min(b.x0,P[i]); b.x1=Math.max(b.x1,P[i]); b.y0=Math.min(b.y0,P[i+1]); b.y1=Math.max(b.y1,P[i+1]); b.z0=Math.min(b.z0,P[i+2]); b.z1=Math.max(b.z1,P[i+2]); }
  return b;
}
// divide la mesh in "isole" (es. scarpa destra e sinistra) unendo i vertici nella stessa posizione
function islands(geo){
  const p=geo.attributes.position, n=p.count, idx=geo.index.array, map=new Map(), rep=new Int32Array(n);
  for(let i=0;i<n;i++){ const k=Math.round(p.getX(i)*1e3)+","+Math.round(p.getY(i)*1e3)+","+Math.round(p.getZ(i)*1e3); if(!map.has(k)) map.set(k,i); rep[i]=map.get(k); }
  const par=Int32Array.from({length:n},(_,i)=>i);
  const find=a=>{ while(par[a]!==a){ par[a]=par[par[a]]; a=par[a]; } return a; };
  for(let i=0;i<idx.length;i+=3){ const a=find(rep[idx[i]]), b=find(rep[idx[i+1]]); par[b]=a; const c=find(rep[idx[i+2]]); par[c]=a; }
  const lab=new Int32Array(n); for(let i=0;i<n;i++) lab[i]=find(rep[i]); return lab;
}
// +1 / -1 a seconda che l'isola stia a destra o a sinistra del centro
function sideOf(lab,P){
  const s=new Map(), c=new Map();
  for(let i=0;i<lab.length;i++){ s.set(lab[i],(s.get(lab[i])||0)+P[i*3]); c.set(lab[i],(c.get(lab[i])||0)+1); }
  const m=[...s.keys()].map(k=>[k,s.get(k)/c.get(k)]), avg=m.reduce((a,b)=>a+b[1],0)/m.length, out=new Map();
  m.forEach(([k,x])=>out.set(k,x>=avg?1:-1)); return out;
}

function build(ch){
  const cfg=(ch===playerCh?CHARACTERS.player:CHARACTERS.follower), obj=ch.inner.children[0].children[0], meshes=[], items=[];
  obj.updateMatrixWorld(true);
  obj.traverse(o=>{ if(o.isMesh&&!o.isSkinnedMesh&&o.geometry&&o.geometry.index) meshes.push(o); });
  if(!meshes.length) return;
  const inv=new THREE.Matrix4().copy(obj.matrixWorld).invert();
  const info=meshes.map(m=>{ const A=new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld); return {m,A,P:objPos(m.geometry,A)}; });

  function add(o,sel,y0,z0,sw,lift){
    const P=o.P, n=P.length/3, vi=[], sd=[], ww=[];
    for(let i=0;i<n;i++){ const r=sel(i,P[i*3],P[i*3+1],P[i*3+2]); if(r&&r[1]>.001){ vi.push(i); sd.push(r[0]); ww.push(r[1]); } }
    if(!vi.length) return;
    const k=vi.length, bx=new Float32Array(k), by=new Float32Array(k), bz=new Float32Array(k);
    vi.forEach((v,q)=>{ bx[q]=P[v*3]; by[q]=P[v*3+1]; bz[q]=P[v*3+2]; });
    items.push({pos:o.m.geometry.attributes.position,vi:Int32Array.from(vi),sd:Float32Array.from(sd),w:Float32Array.from(ww),bx,by,bz,
      Ai:new THREE.Matrix4().copy(o.A).invert().elements,y0,z0,sw,lift});
  }
  const named=re=>info.find(o=>re.test(o.m.name));
  const shoes=named(/zapatos/i), pants=named(/pantalon/i), hands=named(/mano/i);

  if(shoes&&pants){
    /* Layton: scarpe e mani sono pezzi separati, i pantaloni un pezzo solo */
    const pb=usedBounds(pants.P,pants.m.geometry.index.array), cx=(pb.x0+pb.x1)/2, z0=(pb.z0+pb.z1)/2, hip=pb.y1, crotch=pb.y0+.45*(pb.y1-pb.y0);
    const ls=islands(shoes.m.geometry), ss=sideOf(ls,shoes.P);
    add(shoes,i=>[ss.get(ls[i])||1,1],hip,z0,.32,.06);
    add(pants,(i,x,y)=>[clamp((x-cx)/.25,-1,1),sm(hip,crotch,y)],hip,z0,.32,.06);
    if(hands){ const lh=islands(hands.m.geometry), hs=sideOf(lh,hands.P); add(hands,i=>[hs.get(lh[i])||1,1],hip*2,z0,-.14,0); }
  } else if(meshes.length===1){
    /* Sans: un solo pezzo. Prima tolgo il disco piatto sotto i piedi (faceva "volare" il personaggio) */
    const o=info[0], geo=o.m.geometry, idx=geo.index.array; let b=usedBounds(o.P,idx);
    const cut=b.y0+.075*(b.y1-b.y0), keep=[]; let r0=1e9, r1=-1e9, nrem=0;
    for(let t=0;t<idx.length;t+=3){
      const a=idx[t], c=idx[t+1], d=idx[t+2];
      if(Math.max(o.P[a*3+1],o.P[c*3+1],o.P[d*3+1])<cut){ nrem++; [a,c,d].forEach(v=>{ r0=Math.min(r0,o.P[v*3]); r1=Math.max(r1,o.P[v*3]); }); }
      else keep.push(a,c,d);
    }
    if(nrem&&(r1-r0)>.8*(b.x1-b.x0)){
      geo.setIndex(new THREE.BufferAttribute(new (keep.length>65535?Uint32Array:Uint16Array)(keep),1));
      const bb=new THREE.Box3(), v=new THREE.Vector3(), p=geo.attributes.position;
      for(let k=0;k<keep.length;k++){ v.fromBufferAttribute(p,keep[k]); bb.expandByPoint(v); }
      geo.boundingBox=bb; geo.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());
      fitModel(obj,cfg.height||1.7);           // rimisura l'altezza senza il disco: i piedi toccano il pavimento
      b=usedBounds(o.P,geo.index.array);
    }
    const H=b.y1-b.y0, cx=(b.x0+b.x1)/2, hip=b.y0+.31*H, crotch=b.y0+.17*H, z0=(b.z0+b.z1)/2;
    add(o,(i,x,y)=>{ const w=sm(hip,crotch,y); return w>0?[clamp((x-cx)/(.1*H),-1,1),w]:null; },hip+.02*H,z0,.3,.035*H);
  }
  if(items.length) ch.rig={items,amp:0,rest:false};
}

function update(it,S,amp){
  const a0=amp*it.sw*S, e=it.Ai, pos=it.pos, k=it.vi.length;
  for(let q=0;q<k;q++){
    const s=it.sd[q], w=it.w[q], a=a0*s*w, ca=Math.cos(a), sa=Math.sin(a), x=it.bx[q], dy=it.by[q]-it.y0, dz=it.bz[q]-it.z0;
    const y=it.y0+dy*ca+dz*sa+it.lift*amp*Math.max(0,s*S)*w, z=it.z0+dz*ca-dy*sa;
    pos.setXYZ(it.vi[q],e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]);
  }
  (pos.data||pos).needsUpdate=true;
}

const _anim=animChar;
animChar=function(ch,moving,dt){
  _anim(ch,moving,dt);
  if(!ch.rigTried&&!ch.mixer&&!ch.parts&&ch.inner.children.length===1&&ch.inner.children[0].isGroup&&ch.inner.children[0].children[0]){
    ch.rigTried=true; try{ build(ch); }catch(e){ console.warn("camminata.js:",e); }
  }
  const r=ch.rig; if(!r) return;
  r.amp+=((moving?1:0)-r.amp)*Math.min(1,dt*10);
  if(!moving&&r.amp<.002){ if(!r.rest){ r.items.forEach(it=>update(it,0,0)); r.rest=true; } ch.inner.rotation.set(0,0,0); return; }
  r.rest=false;
  const S=Math.sin(ch.t);
  r.items.forEach(it=>update(it,S,r.amp));
  ch.inner.rotation.z=S*.045*r.amp; ch.inner.rotation.x=.05*r.amp;   // dondolio e leggera inclinazione in avanti
};
})();
