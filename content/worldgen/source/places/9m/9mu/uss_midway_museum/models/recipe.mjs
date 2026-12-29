import { quad4, tri, rgb, abox, lathe } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "uss_midway_museum",
  "title": "USS Midway Museum",
  "anchor": [
    -117.17522128,
    32.71376728
  ],
  "heading": 0,
  "footprint": [
    305,
    79
  ],
  "description": "USS Midway moored along Navy Pier, with an angled landing area, asymmetric deck lifts, island, radar mast and parked aircraft exhibits.",
  "estimates": [
    "Use the mapped carrier outline west of the story point. The bow faces west and the island sits to starboard on the north side. Waterline is the origin. Hull continues below the water surface.",
    "Deck outline simplified to cross sections along its length. Bridge levels, sensors, deck lights, runway lines and a representative complement of parked aircraft are generic, without markings or exact inventory."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/uss-midway-museum-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Decommissioned aircraft carrier preserved as a museum in San Diego Bay."
    },
    {
      "url": "https://en.wikipedia.org/?curid=9118451",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/25965018",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/5718/13229. Element revision not encoded in vector tiles. OSM building depicts the museum carrier. Extent from 348 m west to 41 m west of story point and 40 to 118 m south. Longitudinal axis is nearly east-west.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.navysite.de/cvn/cv41.htm",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Length about 304 m, hull beam about 37 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://documents.coastal.ca.gov/reports/2001/3/W19b-3-2001.pdf#page=98",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Flight deck approximately 52 feet above the water.",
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
    "graph": "metal_painted",
    "roughness": 0.73,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_stainless_beadblasted",
    "roughness": 0.75,
    "metallic": 0.42
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.93,
    "metallic": 0
  },
  "glazing": {
    "slot": "window",
    "graph": "window_grid",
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

// Small parked swept-wing display aircraft with folded fin.
function aircraft(out,d,x,z,heading,c){
 const a=Math.cos(heading),s=Math.sin(heading),p=(u,y,w)=>[x+u*a-w*s,16.34+y,z+u*s+w*a];
 const part=(slot,...args)=>section(out,slot,p,...args);
 part('stone',-5.8,5.8,.73,2.21,-.77,.77,c);
 for(const sign of [-1,1]){
  const points=[p(3,1.7,0),p(-2.5,1.56,sign*5.85),p(-3.21,1.56,sign*5.85),p(-2.7,1.7,0)];
  quad4(out,'stone',...points,c);quad4(out,'stone',...points.reverse(),c);
 }
 part('stone',-5.63,-3.95,1.94,4.27,-.144,.144,c);
 if(d>0){
  part('glazing',1.3,3.6,2.11,2.85,-.63,.63,rgb('38556a'));
  part('trim',-4.7,3.52,-.14,.85,-.28,.28,rgb('384148'));
  part('stone',-5.66,-4.17,1.31,1.56,-2.32,2.32,c);
 }
 if(d>1){
  for(const sign of [-1,1])part('trim',-2.01,-1.33,-.12,.94,sign*1.26-.16,sign*1.26+.16,rgb('222a31'));
  part('stone',5.76,7.26,1.18,1.85,-.35,.35,c);
 }
}
export function build(out,d){
 const grey=rgb('787b7c'),steel=rgb('717c83'),light=rgb('bfc4c3'),deck=rgb('475159'),glass=rgb('273941'),dark=rgb('30373a'),white=rgb('e6e6d8'),ochre=rgb('ebc25b');
 const b=(...a)=>block(out,...a);
 hull(out,[[-149,.41,14.77],[-140,6.11,14.68],[-119,12.37,14.56],[-84,16.91,14.54],[-41,18.26,14.55],[26,18.39,14.62],[87,17.88,14.51],[137,15.26,14.68],[148,12.37,14.63]],grey,steel,grey);
 // The deck is wider than the waterline hull. Piecewise edge offsets
 // preserve the bow catapult area and angled recovery lane at every LOD.
 const sections=[[-151,-16,10],[-70,-20,14],[-60,-36,24],[-37,-36,42],[-29,-25,42],[9,-28,34],[29,-36,31],[60,-35,25],[65,-27,30],[76,-27,35],[105,-22,36],[111,-22,19],[144,-30,13],[152,-11,11]];
 const ring=([x,a,b])=>[[x,14.4,b],[x,16.3,b],[x,16.3,a],[x,14.4,a]];
 for(let i=1;i<sections.length;i++){
  const A=ring(sections[i-1]),B=ring(sections[i]);
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   quad4(out,j===1?'roof':'stone',A[j],B[j],B[k],A[k],j===1?deck:steel);
  }
  if(i===1)quad4(out,'stone',...A,steel);
  if(i===sections.length-1)quad4(out,'stone',...B.reverse(),steel);
 }
 b('stone',5,16.26,-20,46,10.48,11.5,grey);
 b('stone',-7,25,-20,25,6.31,12.86,light);
 b('stone',10,24,-20,10.53,15.61,10.7,grey);
 b('trim',10,39.53,-20,10.8,1.5,11.12,dark);
 for(let j=0;j<3;j++){
  b('trim',-10-j,29+j*3.33,-20,24-j*3,.71,15.42,light);
  b('glazing',-10-j,29.64+j*3.33,-20,22-j*3,2.71,14.51,glass);
 }
 b('roof',-12,38.96,-20,19,.78,15.27,grey);
 b('trim',-8,39.68,-20,1.54,21.77,1.54,light);
 b('trim',-8,53.98,-20,2.61,1.28,17,grey);
 b('trim',-8,58.3,-20,.78,2.17,10.7,dark);
 for(const x of [-101,-71,71,129])b('trim',x,16.31,-7,24,.066,.5,white);
 for(const t of [-1,1])beam(out,'trim',[-89,16.34,7*t+6],[142,16.34,7*t+1],.49,white,.067);
 const planes=[[-45,-26,1.53],[40,-26,1.6],[77,24,-1.2],[95,24,-1.3],[-35,29,-1.9],[-14,29,-1.91],[62,-15,1.54],[81,-13,1.53],[101,-13,1.47],[121,-14,1.3],[-68,-10,.54],[-89,-9,.72],[-114,-9,.87]];
 for(const [i,[x,z,h]] of planes.entries())if(i<[5,11,13,13][d])aircraft(out,d,x,z,h,i%3?light:grey);
 if(d>0){
  for(const s of [-1,1]){
   beam(out,'trim',[-14,39.6,-20+5*s],[-8,54,-20],.62,grey);
   lathe(out,'trim',[-8,-20+7*s],[[55.04,1.41,1.41],[56.71,1.58,1.58],[58.26,.41,.41]],12,white,{capBottom:true});
   for(let j=0;j<8;j++)b('trim',-18+j*2.12,29.59,-20+7.31*s,.14,8.83,.19,light);
   for(let j=0;j<18;j++)b('trim',-116+j*13.5,16.32,-1+9*s,8.2,.058,.24,ochre);
  }
  for(let j=0;j<18;j++)b('base',-93+j*12,16.33,3.86-j*.24,6,.053,.43,white);
 }
 if(d>1){
  for(const s of [-1,1])for(let i=1;i<sections.length;i++){
   const [x,a,b]=sections[i-1],[u,v,w]=sections[i],z=s===1?b:a,t=s===1?w:v;
   beam(out,'trim',[x,17.46,z],[u,17.46,t],.13,grey);
   const n=Math.ceil((u-x)/(d===3?1.7:4.3));
   for(let j=0;j<n;j++)block(out,'trim',x+(u-x)*j/n,16.2,z+(t-z)*j/n,.13,1.25,.13,light);
  }
  for(let i=0;i<6;i++)b('trim',-8,45+i*2.31,-20,.33,.3,6.2,light);
  for(const x of [-38,40,88])b('base',x,16.31,-16,11,.048,7,steel);
 }
 if(d===3)for(let i=0;i<150;i++)for(const s of [-1,1])b('trim',i*1.71-126,16.32,6*s,.17,.05,.17,ochre);
  if(d){b('trim',148.18,9.44,0,.61,4.54,19.83,dark);b('trim',148.55,8.93,0,1.46,.62,22.14,grey);b('trim',149.32,6.65,2,.578,8.42,.778,ochre);if(d>=2)for(let j=0;j<16;j++)b('trim',149.71,6.89+j*.494,2,.29,.108,1.21,ochre)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
