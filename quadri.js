/* quadri.js — foto nei quadri. Va caricato DOPO tutti gli altri script di index.html.
   Modifica solo la lista PHOTOS: ogni voce va nella cornice con lo stesso numero (la prima è il Quadro 1).
   Le foto stanno nella cartella "img". Le cornici senza foto restano con il segnaposto colorato. */
(function(){

const PHOTOS=[
  {file:"img/quadro1.jpg",  title:"Carnevale 2015",       text:"Carnevale 2015."},
  {file:"img/quadro2.jpg",  title:"I cannoli",            text:"Un compleanno a base di cannoli."},
  {file:"img/quadro3.jpg",  title:"Picnic nel bosco",     text:"Una giornata all'aperto tra i pini."},
  {file:"img/quadro4.jpg",  title:"Compleanno 2018",      text:"Undici candeline, anno 2018."},
  {file:"img/quadro5.jpg",  title:"La festa degli 8 anni",text:"Palloncini gialli e blu."},
  {file:"img/quadro6.jpg",  title:"Parco avventura",      text:"1 maggio 2015: caschi, funi e passerelle tra gli alberi."},
  {file:"img/quadro7.jpg",  title:"Selfie a cena",        text:"28 ottobre 2017."},
  {file:"img/quadro8.jpg",  title:"Corsa in spiaggia",    text:"25 novembre 2018."},
  {file:"img/quadro9.jpg",  title:"Un riposino",          text:"Una foto vecchissima, piccola ma preziosa."},
  {file:"img/quadro10.jpg", title:"Due curiosi",          text:"Una foto scattata al buio."}
];

// spazio massimo occupato dalla foto dentro la cornice (in metri)
const BOX_W=2.0, BOX_H=1.46, PLANE_W=1.86, PLANE_H=1.3;

PHOTOS.forEach((p,i)=>{ if(ART[i]){ ART[i].img=p.file; ART[i].title=p.title; ART[i].text=p.text; } });

clickables.forEach(m=>{
  const i=m.userData.idx;
  if(!(i>=0&&i<PHOTOS.length)||!m.geometry.parameters||m.geometry.parameters.width!==PLANE_W) return;   // solo la tela, non la targhetta
  new THREE.TextureLoader().load(PHOTOS[i].file,t=>{
    t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const a=t.image.width/t.image.height;           // la foto mantiene le sue proporzioni, senza stirarsi
    let w=BOX_W, h=BOX_W/a; if(h>BOX_H){ h=BOX_H; w=BOX_H*a; }
    m.material.map=t; m.material.needsUpdate=true; m.scale.set(w/PLANE_W,h/PLANE_H,1);
  },undefined,()=>setStatus(PHOTOS[i].file,"Non trovo "+PHOTOS[i].file));
});
})();
