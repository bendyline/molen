import { lathe, rgb, quad4, tri, fan, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "fishbourne_roman_palace",
  "title": "Fishbourne Roman Palace",
  "anchor": [
    -0.80911227,
    50.8364428
  ],
  "heading": 0,
  "camera": [
    0.51,
    0.99
  ],
  "footprint": [
    87,
    61
  ],
  "description": "Fishbourne’s current mosaic shelter with repeated north-light roof bays and sheltered colonnade facing the restored north half of the formal Roman garden.",
  "estimates": [
    "Use an east-west long axis. Place the surviving wing beneath its mapped 81 × 24 m building and the 63 × 38 m reconstructed garden directly south. Set the paths at garden grade.",
    "Assume a 7.7 m roof ridge, representative stair and glass divisions and a symmetrical pattern of gravel paths and clipped hedging. The model concentrates on the sheltered North Wing and the garden. No reconstruction of the lost wings or exposed mosaic designs."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fishbourne-roman-palace-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The palace surrounded a large formal courtyard with covered walks. The North Wing contains the protected mosaics.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=47082",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Fishbourne Roman Palace.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/727147405",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16310/10993. Element revision not encoded in vector tiles. North wing building corners at (46,−11) and (127,13) relative to story.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/102313359",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16310/10993. Element revision not encoded in vector tiles. Roman garden rectangle from (52,19) to (115,57) m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://sussexpast.co.uk/our-historic-sites/fishbourne-roman-palace-gardens/",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Low sawtooth building facing geometric garden and paths.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.parksandgardens.org/places/fishbourne-roman-palace",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Sheltered colonnade and modern reconstruction of the gardens.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "wall": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.91,
    "metallic": 0
  },
  "roof": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
  },
  "trim": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "turf": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "path": {
    "slot": "foundation",
    "graph": "gravel",
    "roughness": 0.98,
    "metallic": 0
  },
  "glass": {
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
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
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
  const mesh=out;
  let faces=0;
  const stockLimit=[1000,4000,16000,64000][d];
  const emit=name=>(slot,ref,p,...rest)=>{faces+=p.length-2;return mesh[name](slot,ref,p,...rest)};
  out={addTriangle:emit('addTriangle'),addQuad:emit('addQuad'),addConvexPolygon:emit('addConvexPolygon')};
  const room=cost=>faces+cost<=stockLimit;
 const red=rgb('a8684e'),roof=rgb('b0afab'),glass=rgb('516169'),cream=rgb('e5dec4'),gravel=rgb('c8b48b'),leaf=rgb('3e6036'),grass=rgb('849c50'),timber=rgb('755840');
 const b=(...a)=>block(out,...a);
 b('base',3,-.51,-16.5,81.45,1.02,24.56,cream);
 b('wall',3,.48,-16.5,81,2.37,24,red);
 b('glass',3,2.79,-16.5,80.89,2.47,23.84,glass);
 b('trim',3,5.11,-16.5,81.15,.28,24.14,cream);
 for(let j=0;j<9;j++){
  const x=-37.5+9*j;
  sweep(out,[[x,5.34,-28.69],[x,5.34,-4.29]],[[.02,0],[-9.01,0],[-7.73,2.46],[.02,.25]],'roof',[timber,glass,roof,roof]);
 }
 b('trim',3,3.88,-2.64,80.99,.23,4.07,timber);
 b('path',3,-.28,-2.47,81.23,.59,4.7,gravel);
 b('turf',0,-.39,20.5,63,.55,38,grass);
 b('path',0,.13,19.69,3.37,.077,39.83,gravel);
 b('path',0,.151,20.6,63,.07,2.84,gravel);
 for(const s of [-1,1])for(const t of [-1,1]){
  const x=s*16.16,z=20.6+t*9.29;
  for(const u of [-1,1]){
   b('turf',x+u*12.41,.13,z,1.03,.87,13.21,leaf);
   b('turf',x,.13,z+u*6.15,24.12,.88,1.03,leaf);
   if(d)b('path',x,.14,z+u*3.13,23,.09,1.16,gravel);
   if(d>1)for(const v of [-1,1])b('turf',x+v*5.83,.12,z+u*1.34,7.71,.58,.83,leaf);
  }
  if(d)for(const u of [-1,1]){
   turn(out,'turf',x+u*9.8,z,[[.13,1.38],[1.47,1.22],[2.48,.38]],d===1?6:11,leaf);
  }
 }
 const c=[8,18,27,36][d];
 for(let i=0;i<=c;i++){
  const x=-37.22+80.44*i/c;
  b('trim',x,.25,-1.08,.22,3.71,.23,cream);
  if(d)for(const z of [-4.59,-28.44])b('trim',x,2.66,z,.14,2.59,.2,timber);
  if(d>1){
   b('trim',x,3.6,-1.1,.54,.27,.62,cream);
   beam(out,'trim',[x,3.19,-1.16],[x,3.93,-2.11],.142,.17,timber);
  }
 }
 if(d>1)for(let j=0;j<9;j++){
  const x=-37.5+9*j;
  for(let i=0;i<(d===2?8:22);i++){
   const z=-28.6+24.2*i/(d===2?8:22);
   beam(out,'roof',[x,5.59,z],[x+7.7,7.812,z],.095,.069,cream);
  }
 }
  function exteriorDetails(){
  if(room(12))b('trim',3,5.06,-4.34,81.41,.36,.57,cream);
 if(d>1)for(let i=0;i<54&&room(12);i++)b('trim',-37.03+i*1.5,2.73,-4.52,.109,2.46,.26,cream);
  }
  exteriorDetails();

}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
