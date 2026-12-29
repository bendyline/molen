// Ruakuri Cave. Local metres, +X east and +Z south before heading.
import { rgb, tri, quad4, abox, fbox, facade, lathe, gableRoof, extrude } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "ruakuri_cave",
  "title": "Ruakuri Cave",
  "anchor": [
    175.07836584,
    -38.26815326
  ],
  "heading": 0,
  "description": "Offline interior study. The modern Ruakuri access spiral winds down an enclosed shaft past rows of warm, evenly spaced lamps.",
  "estimates": [
    "The cutaway is a local study, with inferred dimensions, lighting and unresolved forms. The geographic point denotes only the site, not a surveyed chamber position."
  ],
  "sources": [
    {
      "date": "2026-12-28",
      "creator": "Qualla contributors and Wikipedia contributors",
      "url": "https://qualla.com/ruakuri-cave/",
      "license": "CC BY-SA 4.0",
      "facts": "Ruakuri Cave story identification and geographic context."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Ruakuri_Cave%27s_spiral_ramp_cave_entrance.jpg",
      "creator": "Pseudopanax at English Wikipedia",
      "license": "Public domain",
      "facts": "The modern Ruakuri access spiral winds down an enclosed shaft past rows of warm, evenly spaced lamps."
    },
    {
      "date": "2026-12-28",
      "url": "https://www.openstreetmap.org/node/7743122549",
      "creator": "© OpenStreetMap contributors",
      "license": "ODbL 1.0 (https://www.openstreetmap.org/copyright)",
      "facts": "Mapped Ruakurī Cave point for local placement. Qualla world.pmtiles, Protomaps extract of 2026-10-21."
    },
    {
      "date": "2026-12-28",
      "url": "https://commons.wikimedia.org/wiki/File:Ramp_down_spiral_into_Ruakuri_Cave_with_door_open_at_the_bottom.jpg",
      "creator": "Pseudopanax at English Wikipedia",
      "license": "Public domain",
      "facts": "Warm-lit curving parapet, open centre and repeated dark handrails."
    }
  ],
  "symbolic": true,
  "reason": "Subsurface or sheltered subject. No verified exterior model. Offline-only interpretation of the documented interior, excluded from the world.",
  "camera": [
    -0.24,
    0.32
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

const [id,W,H,palette,straws,cones,size]=[4133,14,11,"59483d b98a61 553d2a",0,0,0];
const M=[13,27,57,117][d],turns=4,T=M*turns,clr=rgb('8d6c58');
const pt=(k,r,h)=>[r*Math.cos(k/M*2*Math.PI),.4+H*k/T+h,r*Math.sin(k/M*2*Math.PI)];
const strip=(a,b,c,q,s)=>{tri(out,'stone',a,b,c,s);tri(out,'stone',a,c,q,s)};
for(let i=0;i<T;i++){
 const a=i,b=i+1;
 strip(pt(a,4,0),pt(b,4,0),pt(b,6.4,0),pt(a,6.4,0),clr);
 strip(pt(a,6.4,-.17),pt(b,6.4,-.17),pt(b,4,-.17),pt(a,4,-.17),clr);
 strip(pt(a,6.4,0),pt(b,6.4,0),pt(b,6.4,-.17),pt(a,6.4,-.17),clr);
 strip(pt(a,4,-.17),pt(b,4,-.17),pt(b,4,.51),pt(a,4,.51),rgb('945333'));
 const has=k=>k>=0&&k<T&&Math.sin(k/M*2*Math.PI)<.26;
 if(has(i)){
 strip(pt(a,6.35,0),pt(a,6.71,0),pt(b,6.71,0),pt(b,6.35,0),clr);
 if(!has(i-1))strip(pt(a,6.35,0),pt(a,6.35,2.8),pt(a,6.71,2.8),pt(a,6.71,0),clr);
 if(!has(i+1))strip(pt(b,6.35,0),pt(b,6.71,0),pt(b,6.71,2.8),pt(b,6.35,2.8),clr);
 strip(pt(a,6.35,0),pt(b,6.35,0),pt(b,6.35,2.8),pt(a,6.35,2.8),rgb('614739'));
 strip(pt(a,6.71,0),pt(a,6.71,2.8),pt(b,6.71,2.8),pt(b,6.71,0),rgb('614739'));
 strip(pt(a,6.35,2.8),pt(b,6.35,2.8),pt(b,6.71,2.8),pt(a,6.71,2.8),clr);
 }
 strip(pt(a,4.11,.51),pt(b,4.11,.51),pt(b,4.11,0),pt(a,4.11,0),clr);
 strip(pt(a,4,.51),pt(b,4,.51),pt(b,4.11,.51),pt(a,4.11,.51),clr);
 if(d){
 strip(pt(b,4.06,1.04),pt(a,4.06,1.04),pt(a,4.06,1.14),pt(b,4.06,1.14),rgb('221e1c'));
 strip(pt(a,4,1.04),pt(b,4,1.04),pt(b,4,1.14),pt(a,4,1.14),rgb('221e1c'));
 if(i%Math.floor(M/16)===0){let [x,y,z]=pt(i,4,0);box(x,z,y,.06,.06,1.13,'2c211d')}
 }
 if(d>1){
 strip(pt(a,6.34,-.1),pt(b,6.34,-.1),pt(b,4,-.1),pt(a,4,-.1),rgb('775b3f'));
 for(let j=0;j<4;j++)strip(pt(a,4,.62+j*.11),pt(b,4,.62+j*.11),pt(b,4,.643+j*.11),pt(a,4,.643+j*.11),rgb('53382a'));
 if(i%Math.ceil(M/12)===0){let [x,y,z]=pt(i,3.91,.36);turn(x,z,[[y-.16,.08],[y-.09,.19],[y+.09,.19],[y+.14,.09]],d===2?6:18,'ffb259','trim')}
 }
}

 for(let [r,h]of [[6.4,-.17],[4.11,0]]){
 const v=h===0?.51:0;
 strip(pt(0,4,h),pt(0,4,v),pt(0,r,v),pt(0,r,h),clr);
 strip(pt(T,4,h),pt(T,r,h),pt(T,r,v),pt(T,4,v),clr);
 }
 turn(0,0,[[-.2,6.7],[0,6.7]],M,'765744','stone');

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
