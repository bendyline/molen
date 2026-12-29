import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "itezhi_tezhi_dam",
  "title": "Itezhi-Tezhi Dam",
  "anchor": [
    26.02119466,
    -15.75978017
  ],
  "heading": -59.04,
  "camera": [
    0.36,
    0.38
  ],
  "description": "The gated concrete crest of Itezhi-Tezhi Dam between two broad shoulders of rockfill, with pale chutes and ochre lifting beams.",
  "estimates": [
    "Place the origin at the D769 crest bridge midpoint. Its northeast approach fixes the axis at 59° north of east. Model the central gate section and nearby embankment shoulders. The far ends of the roughly 1.8 km dam follow the terrain outside the model.",
    "Use the World Bank description of earth and rockfill for the overall dam and concrete for the gate section. Approximate the exposed slope below the road using a 62 m drop, with grade at the mapped crest. Generic spillway, support and embankment profiles do not represent engineering drawings."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/itezhi-tezhi-dam-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The dam at a narrow section of the Kafue forms the eastern end of a large reservoir.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=2436490",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Itezhi-Tezhi Dam.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/474137082",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/18752/17836. Element revision not encoded in vector tiles. D769 crest bridge from (−22,15) to (8,−35) relative to the story point.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/relation/11879885",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/18752/17836. Element revision not encoded in vector tiles. Two mapped dam faces meet the water channel at (−16,16) and (15,−34).",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/335357308",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/18752/17836. Element revision not encoded in vector tiles. Kafue flows east and south beyond crest.",
      "date": "2026-12-27"
    },
    {
      "url": "https://documents1.worldbank.org/curated/en/978501518043079811/pdf/123274-WP-P155492-PUBLIC-Zambezi-HSAP-Itezhi-tezhi-Hydropower-Project-Feb-2018.pdf#page=7",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Approximately 1.8 km earth and rockfill embankment measured around 65 m high.",
      "date": "2026-12-27"
    },
    {
      "url": "https://ihedelftrepository.contentdm.oclc.org/digital/api/collection/masters2/id/130257/download#page=41",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Three radial gate bays.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "fill": {
    "slot": "foundation",
    "graph": "gravel",
    "roughness": 0.98,
    "metallic": 0
  },
  "dam": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "steel": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "road": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.9,
    "metallic": 0
  },
  "waterline": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  }
};

// Local vertical cross section swept along plan stations in east/south metres.
// Start at the left edge in plan view looking back down the line, travel
// along the underside and return around the top. End faces close the shell.
function sweep(out,path,section,slot,colors){
 const rings=path.map(([x,y,z],i)=>{
  const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=Math.atan2(b[2]-a[2],b[0]-a[0]);
  return section.map(([r,h])=>[x-Math.sin(t)*r,y+h,z+Math.cos(t)*r]);
 });
 for(let i=1;i<rings.length;i++)for(let j=0;j<section.length;j++){
  const a=rings[i-1],b=rings[i],k=(j+1)%a.length,c=colors[j%colors.length];
  tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
 }
 fan(out,slot,rings[0].slice().reverse(),colors[0]);
 fan(out,slot,rings.at(-1),colors[0]);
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
// A sealed strip with bisected deck joints to prevent gaps at bends.
function ribbon(out,path,slot,w,z,lo,hi,c){
 const rings=path.map(([x,y,v],i)=>{
  const a=path[Math.max(i-1,0)],b=path[Math.min(path.length-1,i+1)];
  const t=Math.atan2(b[2]-a[2],b[0]-a[0]),P=(h,s)=>[x-s*Math.sin(t),h+y,v+s*Math.cos(t)];
  return [P(lo,z+w/2),P(lo,z-w/2),P(hi,z-w/2),P(hi,z+w/2)];
 });
 for(let i=1;i<rings.length;i++){
  const a=rings[i-1],b=rings[i];
  for(let j=0;j<4;j++){
   const k=(j+1)%4;
   tri(out,slot,a[j],a[k],b[k],c);tri(out,slot,a[j],b[k],b[j],c);
  }
 }
 quad4(out,slot,...rings[0].reverse(),c);quad4(out,slot,...rings.at(-1),c);
}

export function build(out,d){
 const rock=rgb('986e59'),dark=rgb('665b52'),dust=rgb('b78166'),stone=rgb('b7ada1'),pale=rgb('dad4c3'),gray=rgb('8b817a'),steel=rgb('395362'),road=rgb('68696b'),ochre=rgb('d58f40');
 const b=(...a)=>block(out,...a);
 for(const s of [-1,1]){
  const path=s<0?[[-137,0,-43],[-80,0,-9],[-28.4,0,0]]:[[28.4,0,0],[89,0,-6],[147,0,-18]];
  sweep(out,path,[[85,-64],[-57,-64],[-5.92,-.29],[6.22,-.29],[39,-24.37]],'fill',[dark,rock,dust,dust,rock]);
  ribbon(out,path,'road',8.54,0,-.4,.12,road);
  b('dam',s*29.72,-63,20,4.57,64.11,57.1,stone);
  if(d){
   for(const z of [-4.36,4.36])ribbon(out,path,'dam',.45,z,-.21,.6,gray);
   for(let j=0;j<[0,13,52,156][d];j++){
    const u=(j*.6180339)%1, v=(j*.4051)%1, i=Math.floor(2*u),t=2*u-i;
    const a=path[i],c=path[i+1],x=a[0]+t*(c[0]-a[0]),z=a[2]+t*(c[2]-a[2]),k=2.6+.9*Math.sin(j*1.11);
    const h=6.7+66*v,depth=h<39?(h-6.22)*.735:24.37+(h-39)*.86;
    const angle=Math.atan2(c[2]-a[2],c[0]-a[0]);
    lathe(out,'fill',[x-h*Math.sin(angle),z+h*Math.cos(angle)],[[-depth-3,k,k*.86],[-depth+.08,k*.83,k*.72],[-depth+.63,k*.45,k*.4]],d===1?4:7,j%3?rock:dust,{rotation:j,capBottom:true});
   }
  }
 }
 b('road',0,-1.48,0,58.96,1.6,8.54,road);
 b('dam',0,-64,-3.89,55.98,43.26,10.87,stone);
 for(let i=-1;i<=1;i++){
  const x=i*18.68;
  b('steel',x,-21.77,1,17.61,19.94,2.08,steel);
  b('steel',x,-2.76,1,17.79,.65,2.55,ochre);
  for(const [z,y,Z,Y] of [[1,-20,17,-30.52],[17,-30.52,40,-53],[40,-53,59,-61],[59,-61,77,-61]]){
   beam(out,'dam',[x,y,z],[x,Y,Z],18.57,2.45,pale);
  }
  if(d){
   for(let j=0;j<5;j++)b('steel',x,-20+j*4.03,2.07,17.6,.51,.72,gray);
   b('steel',x,3.38,-5.41,17.74,1.22,1.66,ochre);
   if(d>1){
    for(const s of [-1,1])b('steel',x+s*7.66,-.7,-5.41,1.04,4.79,1.17,steel);
    b('steel',x,4.53,-5.39,5.28,1.62,2.95,ochre);
   }
  }
 }
 for(const x of [-28.02,-9.34,9.34,28.02]){
  b('dam',x,-63,3.17,2.08,64.86,21.17,stone);
  beam(out,'dam',[x,-4.3,12],[x,-60,61],2.18,8.08,stone);
  if(d)b('dam',x,1.72,-5.22,2.19,2.12,3.15,pale);
 }
 if(d>1)for(let i=0;i<50;i++)for(const s of [-1,1])b('steel',i*1.08-26.47,.02,4.1*s,.16,1.03,.13,steel);
 if(d>1)for(const s of [-1,1])b('steel',0,.94,s*4.1,56.47,.19,.15,steel);
  function exteriorDetails(){
    if(d>1)for(let s of [-1,1]){
      const shoulder=s<0?[[-137,0,-43],[-80,0,-9],[-28.4,0,0]]:[[28.4,0,0],[89,0,-6],[147,0,-18]]
      ribbon(out,shoulder,'fill',1.57,5.277,-.417,.14,dust)
      ribbon(out,shoulder,'fill',1.653,-5.388,-.419,.123,dust)
    }
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
