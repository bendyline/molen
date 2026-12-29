// Udayagiri and Khandagiri Caves. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "udayagiri_and_khandagiri_caves",
  "title": "Udayagiri and Khandagiri Caves",
  "anchor": [
    85.78607661,
    20.26267424
  ],
  "heading": -21,
  "description": "Rani Gumpha courtyard. Buff stone relief panels with curved framing bands and clustered carved figures below a continuous weathered cornice.",
  "estimates": [
    "Irregular rock surface, distribution and depth of openings, extent and orientation interpreted from available references. Internal rooms omitted."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/udayagiri-and-khandagiri-caves/",
      "license": "CC BY-SA 4.0",
      "facts": "Udayagiri and Khandagiri Caves story identification and geographic context. Rani Gumpha is a two-level, three-sided excavation with seven main lower portals and nine upper columns."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Udaygiri_%26_Khandagiri_Caves,_Bhubaneswar_(19)_-_Oct_2010.jpg",
      "creator": "Steve Browne &amp; John Verkleir",
      "license": "CC BY 2.0",
      "facts": "Buff stone relief panels with curved framing bands and clustered carved figures below a continuous weathered cornice."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/12280831200",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped Rani Gumpha point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    }
  ],
  "camera": [
    0.34,
    0.43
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

const id=5853;
const stone='b68052',sand='cc975e',dark='513220';
box(0,0,-.21,32,23,.54,'a87547');
for(let side of [-1,0,1]){
 const w=side?14:30;
 const F=side?along(side*13.2,3.5,side*Math.PI/2):along(0,-6.7,0);
 f(F,0,.13,-4.3,w,6.92,4.4,'9e6b49','stone');
 for(let row=0;row<2;row++){
 const y=.4+row*3.22,span=w-1,n=side?3:7,p=span/n;
 f(F,0,y-.15,-.24,w,.26,2.66,'c19064','stone');
 for(let i=0;i<n;i++){
 const x=(i+.5-n*.5)*p;
 panel(F,x,y+.04,.125,p*.49,1.98,dark);
 if(d)for(let s of [-1,1])f(F,x+s*p*.268,y+.07,.1,.14,2.03,.15,sand,'stone');
 if(d>1){
 for(let j=0;j<(d===2?14:67);j++){
 const t=j/((d===2?14:67))*Math.PI;
 f(F,x+p*.345*Math.cos(t),y+1.86+.79*Math.sin(t),.13,.13,.12,.14,sand,'stone')
 }
 }
 }
 const count=side?4:row?9:8;
 for(let i=0;i<count;i++){
 let x=span*(i/(count-1)-.5);
 f(F,x,y,1.64,.49,2.68,.46,stone,'stone');
 if(d)for(let [v,w]of [[.02,.76],[.23,.64],[2.32,.65],[2.49,.95]])f(F,x,y+v,1.86-w/2,w,.18,w,'d09760','stone')
 }
 f(F,0,y+2.67,-.3,w,.42,2.9,'b37e51','stone');
 if(d>1)for(let i=0;i<Math.round(w*1.9);i++){
 const x=(i+.45)*w/Math.round(w*1.9)-w*.5;
 f(F,x,y+2.73,2.61,.26,.24,.08,'ce9359','stone')
 }
 }
}
if(d)for(let i=0;i<16;i++)box(10.23,7.6-i*.34,.29,1.65,.35,.19*(i+1),stone);
if(d>1)for(let i=0;i<(d===2?29:92);i++){
 let x=15*Math.sin(i*6.45),z=-9+Math.sin(i*2.31),r=.45+Math.sin(i)**2;
 turn(x,z,[[6,r],[7.42,r*.89],[7.96+.42*Math.cos(i),r*.4]],d*4,'9e764c','stone')
}
if(d>1){
 for(let side of [-1,1])for(let i=0;i<(d===2?22:68);i++){
 const x=side*15.7,z=3.6+6.4*Math.cos(i*5.6),r=.34+.68*Math.sin(i*4)**2;
 turn(x,z,[[5.84,r],[7.21,r],[7.5+.32*Math.sin(i),r*.73]],7,i%2?'af7c4b':'9e6d4f','stone')
 }
}

}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
