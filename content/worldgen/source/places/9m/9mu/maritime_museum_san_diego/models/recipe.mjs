import { quad4, tri, rgb, abox, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "maritime_museum_san_diego",
  "title": "Maritime Museum of San Diego — Star of India",
  "anchor": [
    -117.17356648,
    32.72027069
  ],
  "heading": 90,
  "footprint": [
    67,
    12
  ],
  "description": "Star of India at the San Diego Maritime Museum berth, shown with furled yards, three masts, bowsprit, aft boom and a striped iron hull.",
  "estimates": [
    "Use the mapped Star of India as the museum landmark. Bow toward the tapered southern end of the mooring polygon. The ships alongside are excluded. The lower hull extends below sea level.",
    "Fit 64.6 m of deck to the outline. The bow and stern spars bring the silhouette to about 85 m. Rig proportions, ironwork paint, deckhouses, ropes and lifeboats are approximate."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/maritime-museum-of-san-diego-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "The maritime collection is anchored by a historic iron barque still sailing from the museum."
    },
    {
      "url": "https://en.wikipedia.org/?curid=3091095",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/170659470",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5718/13229. Element revision not encoded in vector tiles. Named 65 by 11 m hull aligned north-south from (-14,8) to (-14,73) m from story coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/1352466939",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5718/13229. Element revision not encoded in vector tiles. Maritime Museum of San Diego point at the north end of this ship.",
      "date": "2026-12-27"
    },
    {
      "url": "https://sdmaritime.org/visit/the-ships/star-of-india/",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Iron sailing ship, now barque rigged, beam 35 feet.",
      "date": "2026-12-27"
    },
    {
      "url": "https://sdmaritime.org/wp-content/uploads/2020/02/StarTrainingManual2018_08_1.2.pdf#page=9",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Deck length 212 feet, sparred length 278 feet, mainmast about 125 feet above deck.",
      "date": "2026-12-27"
    }
  ],
  "elevation": 0
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.86,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "wood_plain",
    "roughness": 0.73,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_log",
    "roughness": 0.75,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "metal_stainless",
    "roughness": 0.93,
    "metallic": 0
  },
  "glazing": {
    "slot": "window",
    "graph": "window_punched",
    "roughness": 0.26,
    "metallic": 0.21
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
// A strip following a local X axis, with counterclockwise outer faces.
function section(out,slot,p,a,b,lo,hi,z0,z1,c,ends=true) {
const v=(x,y,z)=>p(x,y,z),A=v(a,lo,z1),B=v(b,lo,z1),C=v(b,hi,z1),D=v(a,hi,z1),E=v(a,lo,z0),F=v(b,lo,z0),G=v(b,hi,z0),H=v(a,hi,z0);
for(const q of [[A,B,C,D],[F,E,H,G],[D,C,G,H],[E,F,B,A],...(ends?[[E,A,D,H],[B,F,G,C]]:[])])quad4(out,slot,...q,c);
}
// Closed spars and stays, using a local frame along each inclined line.
function beam(out,slot,A,B,t,c,height=t){
 const [x,y,z]=A,dx=B[0]-x,dy=B[1]-y,dz=B[2]-z,L=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz);
 const a=h?dx/h:1,b=h?dz/h:0;
 const p=(u,v,w)=>[x+u*dx/L-v*a*dy/L-w*b,y+u*dy/L+v*h/L,z+u*dz/L-v*b*dy/L+w*a];
 section(out,slot,p,0,L,-height/2,height/2,-t/2,t/2,c);
}
// Cross sections [longitudinal position, half-beam, sheer]. The
// underwater chine closes the hull below the nominal waterline.
function hull(out,stations,c,deck,band){
 const ring=([x,r,h])=>[[x,-2,-.63*r],[x,-2,.63*r],[x,.18,.89*r],[x,h*.64,r],[x,h*.87,r],[x,h,.97*r],[x,h,-.97*r],[x,h*.87,-r],[x,h*.64,-r],[x,.18,-.89*r]];
 for(let j=0;j<stations.length-1;j++){
  const a=ring(stations[j]),b=ring(stations[j+1]);
  for(let i=0;i<a.length;i++){
   const k=(i+1)%a.length;
   quad4(out,i===5?'roof':i===3||i===7?'trim':'stone',a[i],b[i],b[k],a[k],i===5?deck:i===3||i===7?band:c);
  }
 }
 for(const end of [0,1]){
  const p=ring(stations[end?stations.length-1:0]);
  if(end)p.reverse();
  for(let j=1;j<p.length-1;j++)tri(out,'stone',p[0],p[j],p[j+1],c);
 }
}

export function build(out,d){
 const black=rgb('292e32'),white=rgb('ede6d3'),wood=rgb('a06536'),deck=rgb('b79970'),brass=rgb('95703e'),dark=rgb('393a37');
 const b=(...a)=>block(out,...a),spar=(A,B,t,c)=>beam(out,'trim',A,B,t,c);
 const stations=[[-32.3,1.66,5.93],[-30,3.62,5.61],[-25,4.66,5.21],[-17,5.21,4.98],[-4,5.32,4.86],[9,5.24,4.95],[21,4.69,5.24],[27,3.31,5.51],[31,1.39,5.93],[32.3,.19,6.26]];
 hull(out,stations,black,deck,white);
 spar([25,5,0],[46.3,10,0],.41,wood);
 spar([-22,9,0],[-38.4,12.7,0],.29,wood);
 spar([-22,21,0],[-34.1,27.3,0],.32,wood);
 for(const [x,h,m] of [[-22,31,0],[-2,43,1],[17,39.5,1]]){
  spar([x,4.61,0],[x-.78,h,0],.48,wood);
  if(m)for(let j=0;j<5;j++){
   const y=h-4.1-j*4.86,w=4.11+j*1.59,u=x-.78*(y-4.61)/(h-4.61);
   spar([u,y,-w],[u,y,w],.3,wood);
   spar([u+.01,y+.11,-w+.49],[u+.01,y+.11,w-.49],.39,white);
   if(d>0)for(const s of [-1,1])spar([u-.08,y+3.83,0],[u,y,s*w],.057,dark);
  }
  const y=h*.56;
  b('base',x-.34,y,0,2.72,.26,3.68,black);
  for(const s of [-1,1]){
   spar([x-.46,y,0],[x-4,5.21,s*4.45],.104,dark);
   spar([x-.66,h-.52,0],[x-.28,y,s*1.73],.081,dark);
   if(d>0)for(let j=1;j<=4;j++)spar([x-.46,y,0],[x-4+j*1.46,5.21,s*4.45],.054,dark);
   if(d>1)for(let i=1;i<34;i++){
    const t=i/34,w=4.45*(1-t),v=5.21+(y-5.21)*t;
    spar([x-4+3.54*t,v,w*s],[x+1.84-2.3*t,v,w*s],.039,dark);
   }
  }
  if(d>0){
   for(let j=0;j<4;j++)b('base',x-.69,h-1.9-j*.43,0,.62,.14,.62,black);
   lathe(out,'base',[x-.79,0],[[h,.43,.43],[h+.41,.27,.27]],8,brass,{capBottom:true});
  }
  if(d>1)for(let j=0;j<12;j++)b('trim',x-.15-j*.037,8+j*1.61,0,.61,.14,.61,black);
 }
 for(const [x,y,X,Y] of [[-22.72,30.9,-2.68,36.1],[-2.75,43,16.28,39.43],[16.3,39.5,46.1,10],[16.3,34,41,8.9]])spar([x,y,0],[X,Y,0],.087,dark);
 b('stone',-15.7,4.8,0,8.2,2.08,5.72,white);
 b('roof',-15.7,6.82,0,8.56,.27,6.03,wood);
 b('stone',7.11,4.84,0,8.01,1.8,5.1,white);
 b('roof',7.11,6.58,0,8.33,.22,5.35,deck);
 if(d>0)for(const s of [-1,1]){
  for(let i=0;i<stations.length-1;i++){
   const [x,r,y]=stations[i],[X,R,Y]=stations[i+1];
   spar([x,y+.78,s*r*.956],[X,Y+.78,s*R*.956],.129,wood);
   if(d>1)for(let j=0;j<6;j++){
    const t=j/6,q=x+t*(X-x),v=y+t*(Y-y),w=s*.956*(r+t*(R-r));
    spar([q,v-.15,w],[q,v+.81,w],.092,white);
   }
  }
  for(let j=0;j<5;j++)for(const [x,z] of [[-18.61,2.87],[4.34,2.57]])b('glazing',x+j*1.46,5.59,z*s,.84,.67,.17,dark);
  for(const x of [-8,12])lathe(out,'base',[x,4*s],[[5.21,2.12,.59],[6.14,3.21,.88]],12,white,{capBottom:true});
 }
 if(d===3)for(let i=0;i<31;i++)b('roof',0,4.984,(i-15)*.23,29,.041,.049,wood);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
