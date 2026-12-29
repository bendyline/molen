import { abox, lathe, rgb, quad4 } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "musgrave_telegraph_station",
  "title": "Musgrave Telegraph Station",
  "anchor": [
    143.503556,
    -14.7810917
  ],
  "heading": -84.5,
  "footprint": [
    14.6,
    21.3
  ],
  "description": "Musgrave’s raised former office with wraparound louvres, a hipped corrugated roof, exposed timber stumps, rear steps, and a telegraph pole on the eastern frontage.",
  "estimates": [
    "Use the building immediately west of the Musgrave Roadhouse fuel marker. The article coordinates are around 2 km west of the mapped roadhouse. The long side runs about 5.5° south of east.",
    "Estimate heights, stumps, roof ridges and window divisions. Simplify the roofed-in U plan and clipped rear corner. The former office is the focus, excluding later neighboring service buildings. Seat stumps below ground."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/musgrave-telegraph-station-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "A surviving Cape York telegraph station converted into a roadhouse. Timber substructure and sheet metal roof.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=50699737",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Musgrave Telegraph Station.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/677769430",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/29446/17744. Element revision not encoded in vector tiles. 21 by 14 m principal building immediately west of fuel pumps. Relative to 143.5037, −14.78093, corners include (−26,10), (−5,12) and (−6,26) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/244322665",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/29446/17744. Element revision not encoded in vector tiles. Musgrave Roadhouse fuel point 7 m east and 23 m south in the same frame.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/1811189678",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/29446/17744. Element revision not encoded in vector tiles. Named Musgrave Roadhouse campsite point at the facility.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.musgraveroadhouse.com.au/location/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Telegraph station now a roadhouse near the junction of the peninsula roads.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Musgrave_Telegraph_Station",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Eastern upper verandah, open stumps, pole, hipped roof, three hooded rear windows and rear stair.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "wall": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "roof": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "post": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "base": {
    "slot": "foundation",
    "graph": "concrete_plain",
    "roughness": 0.94,
    "metallic": 0
  },
  "edge": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  }
};

function roof(out,x,y,z,w,l,rise,c,inset=0,ridgeX=true){
 const a=(w+.57)/2,b=(l+.57)/2;
 const ring=(x1,z1,h)=>[[-x1,-z1],[-x1,z1],[x1,z1],[x1,-z1]].map(([u,v])=>[x+u,y+h,z+v]);
 const B=ring(a,b,0),A=ring(a,b,.17),T=ring(ridgeX?a-inset:.078,ridgeX?.078:b-inset,rise);
 for(let j=0;j<4;j++){
  const k=(j+1)%4;
  quad4(out,'roof',B[j],B[k],A[k],A[j],c);
  quad4(out,'roof',A[j],A[k],T[k],T[j],c);
 }
 quad4(out,'roof',...B.reverse(),c);quad4(out,'roof',...T,c);
}
const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}

export function build(out,d){
 const cream=rgb('d8d4be'),iron=rgb('c7c6bf'),wood=rgb('634638'),red=rgb('9c4533'),green=rgb('3d6650'),glass=rgb('4a6065'),gray=rgb('888778');
 const b=(...a)=>block(out,...a);
 b('base',0,-.31,-.19,14.08,.47,19.82,gray);
 b('wall',0,.11,-3.65,11.95,2.57,11.28,iron);
 for(const x of [-6.54,-2.18,2.18,6.54])for(const z of [2.16,5.91,9.85])b('post',x,.08,z,.32,2.84,.32,wood);
 b('post',0,2.62,0,14.02,.36,20.21,wood);
 b('wall',0,2.92,0,13.92,1.24,20.08,cream);
 b('window',0,4.1,.04,13.91,1.55,19.93,glass);
 b('wall',0,4.08,-2.19,13.94,1.74,15.43,iron);
 b('wall',0,5.63,0,13.99,.38,20.15,cream);
 roof(out,0,5.96,0,14.89,20.94,3.46,iron,7.31,false);
 b('post',0,-.37,12.24,.24,9.64,.24,wood);
 for(const y of [8.26,8.91])b('post',0,y,12.24,2.96,.141,.19,wood);
 const count=[6,13,17,19][d];
 for(let i=0;i<count;i++)b('post',-2+i*5.44/count,2.77*i/count,-10.73,5.51/count,.15,1.46,wood);
 for(const z of [-10.08,-11.33])beam(out,'post',[-2.3,-.11,z],[3.59,2.73,z],.19,.24,wood);
 if(!d)return;
 b('edge',0,5.84,10.51,15.38,.35,.28,green);
 for(const x of [-4.14,0,4.14]){
  b('window',x,3.89,-9.981,1.71,1.39,.12,glass);
  b('edge',x,5.24,-10.4,2.04,.16,.93,red);
  b('wall',x,3.83,-10.01,1.88,.18,.24,cream);
 }
 for(const s of [-1,1]){
  b('edge',s*7.45,5.84,0,.26,.34,21.17,green);
  for(let j=0;j<5;j++)b('post',s*6.971,4.03,5.64+j*1.03,.13,1.67,.093,cream);
  for(const y of [8.41,9.06])for(const x of [1.36,.46])b('wall',s*x,y,12.24,.116,.14,.12,cream);
 }
 for(let i=0;i<13;i++)b('wall',-6.91+i*1.15,4.01,10.036,.099,1.72,.13,cream);
 if(d>1){
  for(let i=0;i<9;i++)b('wall',0,4.21+i*.161,10.013,13.81,.036,.062,gray);
  for(let i=0;i<19;i++)b('wall',-5.74+i*.62,.14,2.031,.066,2.5,.11,gray);
  for(const z of [-10.09,-11.33]){
   beam(out,'post',[-2.3,.88,z],[3.59,3.75,z],.093,.119,wood);
   for(let i=0;i<6;i++)b('post',-2.27+i*1.16,-.09+i*.564,z,.097,1.08,.086,wood);
  }
  const m=d===2?27:64;
  for(let i=0;i<m;i++){
   const x=-7.49+14.98*i/(m-1),v=Math.abs(x)/7.72;
   for(const s of [-1,1])beam(out,'roof',[x,6.143,s*10.746],[x,9.43-3.29*v,s*(3.43+7.31*v)],.049,.054,gray);
  }
 }
  if(d>1)for(let j=0;j<12;j++)b('window',-6.35+j*1.15,4.122,10.051,.992,1.452,.093,rgb('414440'))
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
