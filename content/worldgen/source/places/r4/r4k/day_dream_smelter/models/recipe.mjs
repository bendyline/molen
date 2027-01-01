import { lathe, rgb, quad4, abox, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "day_dream_smelter",
  "title": "Day Dream Smelter",
  "anchor": [
    141.3476,
    -31.8145
  ],
  "heading": -64,
  "description": "The surviving Day Dream chimney, tapering from rubble stone to fired brick, with a broken rim, dark bore and the last paired walls of its rising flue.",
  "estimates": [
    "Anchor at the more precise article coordinate near the mapped mine. No stack footprint is resolved. Orient the short surviving flue segment approximately toward the mine attraction southeast of the stack.",
    "Assume a 14 m stack with 3.5 m basal diameter and a 0.55 m radial opening at the top. Rubble, chipped brick heights, coursing and retaining wall lengths are illustrative. The rubble foot intersects local hillside grade."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/day-dream-smelter-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "A stone-lined flue climbed to the hilltop stack with a masonry base and weathered brick upper half.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=57757959",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Day Dream Smelter.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/1756289152",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/29249/19441. Element revision not encoded in vector tiles. Daydream Mine about 107 m from Qualla location. No stack polygon.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/4374907065",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/29249/19441. Element revision not encoded in vector tiles. Mine attraction to the east and south of the article chimney point.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Day_Dream_Smelter",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Heritage site coordinate −31.8145, 141.3476. Round stack, deteriorating brick crown and flue side walls.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  },
  "brick": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.91,
    "metallic": 0
  },
  "ground": {
    "slot": "foundation",
    "graph": "gravel",
    "roughness": 0.98,
    "metallic": 0
  },
  "lining": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});

export function build(out,d){
 const stone=rgb('9b806a'),mortar=rgb('aa9079'),dark=rgb('48382e'),brick=rgb('ab7561'),scree=rgb('6f6258');
 const n=[13,20,36,64][d],p=(i,r,y)=>[r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n)];
 turn(out,'ground',0,.24,[[-1.12,4.2,4.94],[.13,3.71,4.65],[.86,1.79,1.96]],n,scree);
 // Sweep the full wall cross-section including the throat. Rim heights vary independently.
 const ring=i=>{
  const a=i*2*Math.PI/n,h=13.76+.33*Math.sin(a*4)+.16*Math.cos(9*a);
  return [[1.84,-.8],[1.66,1.13],[1.41,6.87],[1.33,6.96],[.96,h],[.55,h-.039],[.73,7],[1.1,-.8]].map(([r,y])=>p(i,r,y));
 };
 for(let i=0;i<n;i++){
  const A=ring(i),B=ring(i+1);
  for(let j=0;j<A.length;j++){
   const k=(j+1)%A.length,slot=j<3?'stone':j<5?'brick':'lining',color=j<3?stone:j<5?brick:dark;
   quad4(out,slot,A[j],A[k],B[k],B[j],color);
  }
 }
 turn(out,'lining',0,0,[[.61,1.21],[.81,1.18]],n,dark);
 for(const s of [-1,1]){
  const count=[4,9,16,24][d];
  for(let i=0;i<count;i++){
   const t=(i+.5)/count,h=2.06-t*1.29+.392*Math.cos(i*3+s),x=s*(1.03+.11*t),z=1.08+t*10.2;
   block(out,'stone',x,-1.05,z,.71,h+1.05,10.2/count+.008,i%2?stone:mortar);
   if(d>1)block(out,'stone',x,h-.09,z,.74,.188,10.1/count,.5*Math.sin(i)>.1?mortar:stone);
  }
 }
 if(d>0)for(const [y0,h,r0,r1,rows,num,slot] of [[1.15,5.68,1.66,1.41,[0,5,13,20][d],[0,11,19,25][d],'stone'],[6.97,6.35,1.33,.979,[0,6,21,48][d],[0,14,25,39][d],'brick']]){
  for(let j=0;j<rows;j++)for(let i=0;i<num;i++){
   const y=y0+h*j/rows,a=2*Math.PI*(i+.5*(j%2))/num,r=r0+(r1-r0)*(j+.5)/rows;
   const color=slot==='stone'?[stone,mortar,rgb('756454')][(j*3+i*7+j*i)%3]:[brick,rgb('ae674d'),rgb('9b4936'),rgb('b06041')][(i+j*i+j)%4];
   const radius=r+(slot==='stone'?.015:.009);
   const F=facade([radius*Math.cos(a),radius*Math.sin(a)],[Math.sin(a),-Math.cos(a)]);
   const u=Math.PI*r/num*.956;
   fbox(out,slot,F,-u,u,y,y+h/rows*.932,-.143,.021,color,{bottom:true});
  }
 }
 const pieces=[5,12,30,81][d];
 for(let i=0;i<pieces;i++){
  const a=i*2.4,r=2.29+(i*17%23)/8,z=r*Math.cos(a),x=r*Math.sin(a),w=.22+.18*Math.sin(i*.68);
  turn(out,'stone',x,z,[[-.21,w,w*1.26],[.29+w*.9,w*1.03,w],[.4+w,.41*w,.67*w]],d>1?7:5,i%2?stone:mortar);
 }
  function exteriorDetails(){
    if(d)for(let j=0;j<(d===1?17:52);j++){
      let a=j*2.4,r=2.17+.891*Math.sin(j*7),w=.74+.246*Math.sin(j)
      turn(out,'stone',r*Math.cos(a),r*Math.sin(a),[[-.58,w,w*.89],[.44,w*1.023,w],[1.439+.453*Math.sin(j*4),w*.517,w*.623]],7,j%2?mortar:stone)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
