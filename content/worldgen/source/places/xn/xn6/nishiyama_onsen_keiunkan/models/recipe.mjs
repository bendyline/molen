// Nishiyama Onsen Keiunkan. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "nishiyama_onsen_keiunkan",
  "title": "Nishiyama Onsen Keiunkan",
  "anchor": [
    138.30609111,
    35.55465205
  ],
  "heading": 62.2415,
  "description": "The river-facing inn has warm peach walls and broad dark horizontal galleries. The left wing steps down around a tall, slatted sign enclosure, with brown screens and a glazed top gallery. Stepped shallow metal roofs cap the road-side range.",
  "estimates": [
    "Use three connected ranges inside the mapped outline, with four and five floor terraces, repeated room bays and 3.12 m between floors. Rear openings, gallery depths, roof pitch and sign strokes are approximate. The characters are suggested as pale metal relief."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/nishiyama-onsen-keiunkan/",
      "license": "CC BY-SA 4.0",
      "facts": "Nishiyama Onsen Keiunkan story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Wikipedia-Nisiyama-Onsen-705AD.jpg",
      "creator": "Boltor",
      "license": "CC BY-SA 4.0",
      "facts": "The river-facing inn has warm peach walls and broad dark horizontal galleries. The left wing steps down around a tall, slatted sign enclosure, with brown screens and a glazed top gallery. Stepped shallow metal roofs cap the road-side range."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/281559171",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Building centre, plan and long axis. 64.23 by 37.73 m envelope. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/60654625",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Riverbank position relative to the hotel and orientation of the main galleries. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/way/60651918",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Riverbank position relative to the hotel and orientation of the main galleries. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    }
  ],
  "footprint": [
    64.23,
    37.73
  ],
  "camera": [
    -0.25,
    0.39
  ]
};
export const surfaces = {
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.88,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.84,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_painted",
    "roughness": 0.72,
    "metallic": 0.15
  }
};

export function build(out,d){
const col=s=>Array.isArray(s)?s:rgb(s);
const box=(x,z,y,w,t,h,c,slot='stone')=>abox(out,slot,[x-w/2,y,z-t/2],[x+w/2,y+h,z+t/2],col(c));
const along=(x,z,a)=>facade([x,z],[Math.cos(a),Math.sin(a)]);
const f=(F,u,y,D,w,h,t,c,slot='trim')=>fbox(out,slot,F,u-w/2,u+w/2,y,y+h,D,D+t,col(c),{bottom:true});
const panel=(F,u,y,D,w,h,c,slot='trim')=>quad4(out,slot,F.P(u-w/2,y,D),F.P(u+w/2,y,D),F.P(u+w/2,y+h,D),F.P(u-w/2,y+h,D),col(c));
const turn=(x,z,layers,n,c,slot='roof')=>lathe(out,slot,[x,z],layers.map(([y,r,b=r])=>[y,r,b]),n,col(c),{capBottom:true});
const gable=(x,z,y,w,t,h,c,edge='c8bca8')=>gableRoof(out,'roof',[x-w/2,z],[x+w/2,z],t,y,y+h,col(c),{endSlot:'stone',endColor:col(edge)});

// Stepped hotel wings and stepped river galleries. Deep short returns rise
// behind the guest rooms on the road side of the building.
const ochre='d0ae82',screen='835a41',night='313035',plank='563630',pale='dfc69d',cap='898075';
function range(x,z,w,t,floors,n,wing){
 const H=3.12*floors,front=along(x-w/2,z+t/2,0);
 box(x,z,-3.4,w,t,H+3.4,ochre);
 box(x,z,-3.55,w+.23,t+.32,3.85,'76685a');
 gable(x,z,H+.12,w+.8,t+.75,1.42,cap,screen);
 if(d>0){
  box(x,z,H+1.51,w+1.95,.37,.22,'aca093','roof');
  for(let s of [-1,1])box(x,z+s*(t*.5+.8),H-.19,w+2,.31,.26,plank);
  if(d===3)for(let k=0;k<22;k++)for(let s of [-1,1]){
   const m=(k+.5)/22;
   box(x,z+s*m*(t*.5+.65),H+1.53-1.42*m,w+1.46,.08,.052,'a8a195','roof');
  }
 }
 for(let j=0;j<floors;j++){
  const y=.32+3.12*j;
  if(wing===2&&j===0)continue;
  panel(front,w/2,y+.25,.02,w-.27,2.09,j===0?screen:night);
  f(front,w/2,y-.19,.02,w+.38,.25,1.11,plank);
  if(d>0){
   f(front,w/2,y-.11,.13,w+.5,.19,1.15,cap,'roof');
   f(front,w/2,y+.84,.71,w,.095,.21,plank);
  }
  for(let i=0;i<n;i++){
   const pitch=w/n,u=pitch*(i+.5);
   const shade=wing===0&&j>0&&j<3&&i<3;
   if(d===0){panel(front,u,y+.33,.069,pitch-.22,1.57,shade?screen:(j===floors-1?'727e7c':'4a3c32'));continue}
   f(front,u-pitch/2+.14,y-.14,.03,.27,3.06,.87,pale);
   panel(front,u,y+.4,.078,pitch-.65,1.78,['485254','586362','434645','554c40'][(i+j)%4]);
   if(shade)f(front,u,y+.39,.96,pitch-.3,1.9,.09,screen);
   if(d<2)continue;
   for(let a of [-1,1]){
    f(front,u+a*(pitch*.5-.39),y+.27,.085,.118,2.14,.14,plank);
    f(front,u,y+1.26+a*.95,.085,pitch-.72,.1,.13,screen);
   }
   f(front,u,y+.27,.09,.093,2.05,.14,plank);
   f(front,u,y+.16,.64,pitch-.14,.067,.15,screen);
   if(!shade&&j>0){
    for(let a=1;a<=(d===3?13:2);a++)f(front,u+pitch*(a/(d===3?14:3)-.5),y+.17,.72,.051,.69,.061,plank);
   }
   if(d===3){
    for(let a=1;a<5;a++)panel(front,u+pitch*(a/5-.5),y+.41,.16,.049,1.74,screen);
    for(let v=1;v<6;v++)panel(front,u,y+.4+v*.284,.148,pitch-.81,.032,screen);
    if(shade)for(let b=0;b<21;b++)f(front,u,y+.43+b*.086,1.045,pitch-.32,.031,.029,b%3?'936b4c':'704931');
    f(front,u-pitch/2+.14,y+2.51,.89,.33,.17,.31,plank);
   }
  }
 }
 for(let side of [-1,1,0]){
  const rear=side===0,L=rear?w:t,F=rear?along(x+w/2,z-t/2,Math.PI):along(x+side*w/2,z+side*t/2,-side*Math.PI/2);
  for(let j=0;j<floors;j++){
   const y=.32+3.12*j;
   panel(F,L/2,y+.42,.018,L-1,1.66,night);
   if(d>0)f(F,L/2,y,.04,L,.19,.49,plank);
   if(d>=2)for(let k=0,N=Math.floor(L/3.42);k<N;k++){
    const bay=L/N,u=(k+.5)*bay;
    panel(F,u,y+.53,.028,bay-.67,1.36,'4b5756');
    f(F,u,y+2.13,.02,bay-.37,.13,.39,'8e7764');
    f(F,u-bay/2+.14,y,.01,.33,2.98,.18,pale);
    if(d===3){
     f(F,u,y+.42,.04,.087,1.58,.075,screen);
     f(F,u,y+1.38,.04,bay-.64,.075,.084,screen);
    }
   }
  }
 }
}
range(-14,1.49,36,16.65,4,6,0);
range(15.9,-8.25,17.7,21.1,5,3,1);
range(13.9,10.85,36.1,15.9,5,6,2);
// Dark vertical screen enclosing the tall sign bay at the riverfront.
const X=-14.3,Z=11.29;
box(X,Z,0,3.72,2.96,17.63,plank);
gable(X,Z,17.69,4.29,3.6,1.05,night,plank);
const sign=along(X,Z+1.48,0);
if(d>0){
 for(let i=0;i<=([0,33,39,111][d]);i++)f(sign,0,.15+i*17.25/([0,33,39,111][d]),0,3.65,.061,.115,screen);
 for(let s of [-1,1])f(sign,s*1.78,.1,.01,.14,17.47,.19,plank);
}
for(let k=0;k<3;k++){
 const y=7.5+4.02*k;
 panel(sign,0,y-.92,.17,2.26,1.84,'52352f');
 if(d>0){
  // Hand-placed stroke groups for the three suspended characters.
  const glyphs=[
   [[0,3,2,0],[2,0,4,2],[.8,3,3.5,3],[.9,3,1,9],[1,4.5,3.4,4.5],[1,6,3.4,6],[3.4,3,3.4,6],[.8,9,3.2,8],[2.6,7,4.3,9.5],[6.2,.2,7,1.4],[4.3,1.8,9.4,1.8],[4.3,1.8,4.3,3.5],[9.4,1.8,9.1,3.5],[5.3,3.4,5.3,9.6],[5.3,3.4,8.5,3.4],[8.5,3.4,8.5,5.2],[5.3,5.2,8.5,5.2],[5.3,7,9,7],[9,7,9,9.5],[5.3,9.5,9,9.5]],
   [[1,0,9,0],[.4,1.6,.4,4],[.4,1.6,9.6,1.6],[9.6,1.6,9.6,4],[5,.4,5,4.7],[1.6,2.7,3.7,2.7],[1.6,4,3.7,4],[6.2,2.7,8.3,2.7],[6.2,4,8.3,4],[1.6,5.4,8.4,5.4],[.2,6.9,9.8,6.9],[3.8,7,1.2,9.3],[1.2,9.3,8.1,8.8],[6.3,7.7,9.1,9.8]],
   [[4.7,0,5.5,.9],[1,1.4,9.6,1.4],[1,1.4,.3,8.7],[2,2.6,9.1,2.6],[2,2.6,2,4.3],[9,2.6,9,4.3],[2,4.3,9,4.3],[4,1.5,4,4.3],[6.5,1.5,6.5,4.3],[1.7,5.4,9.1,5.4],[2.8,6,2.1,7],[4.2,5.8,4.2,7.1],[4.2,7.1,6.1,7.1],[6.4,5.8,7.6,6.7],[4.1,7.4,2,8.4],[3.9,7.6,8,7.6],[8,7.6,2.1,9.8],[4.1,7.6,9.6,9.9]]
  ];
  for(const [x1,v1,x2,v2] of glyphs[k]){
    const u=(x1-5)*.167,v=y+(5-v1)*.16,b=(x2-5)*.167,e=y+(5-v2)*.16,L=Math.hypot(b-u,e-v);
    const X=(e-v)*.041/L,Y=(u-b)*.041/L;
    quad4(out,'trim',sign.P(u+X,v+Y,.245),sign.P(b+X,e+Y,.245),sign.P(b-X,e-Y,.245),sign.P(u-X,v-Y,.245),rgb('ede5d6'));
  }
 }else panel(sign,0,y-.47,.18,.97,.94,'ded5c1');
}if(d>=1){
 box(10,-4,16.94,9.5,4.4,1.22,'5a4a41');
 for(let i=0;i<3;i++)turn(6.5+2.7*i,-4,[[18,.094],[19.3+i*.58,.054]],8,'a39e8d');
 if(d===3){
  for(let j=0;j<4;j++)for(let i=0;i<23;i++){
   const x=-31.1+i*1.16;
   box(x,9.98,-2.7+j*.67,1.08,.19,.57,['786b57','62584c','867968'][(i+j)%3])
  }
 }
}



}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
