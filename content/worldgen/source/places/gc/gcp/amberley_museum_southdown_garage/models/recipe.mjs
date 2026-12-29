import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "amberley_museum_southdown_garage",
  "title": "Amberley Museum — Southdown Bus Garage",
  "anchor": [
    -0.53633449,
    50.89964391
  ],
  "heading": 66.1,
  "footprint": [
    18.7,
    17.5
  ],
  "camera": [
    0.48,
    0.39
  ],
  "description": "The Southdown garage at Amberley Museum with a wide green frontage, corrugated siding, glazed roof strips and two period green-and-cream buses.",
  "estimates": [
    "Target the named museum exhibit about 288 m northeast of the story entrance. Turn the long facade 66° south of east and open it toward the west forecourt, according to the footprint and photo directions.",
    "The entrance span, folding doors and coach bodies are illustrative. The model shows this transport exhibit only. The yard is at local ground level."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/amberley-museum-heritage-centre-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The museum’s vintage buses still operate in the open-air quarry collection.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=142266",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Amberley Museum & Heritage Centre.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/178446666",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16335/10984. Element revision not encoded in vector tiles. Southdown Bus Garage footprint through (211,−188), (226,−195), (234,−178) and (218,−171) m relative to the museum entrance.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.geograph.org.uk/photo/1016143",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Green doors and cream and green buses.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.geograph.org.uk/photo/1813518",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Green corrugated frontage facing west and gravel forecourt.",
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
  "green": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "base": {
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
  "coach": {
    "slot": "wall",
    "graph": "metal_painted",
    "roughness": 0.59,
    "metallic": 0.25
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
// Closed rectangular section with its long axis along the line from A to B.
function beam(out,slot,A,B,w,h,c){
 const [dx,dy,dz]=B.map((v,i)=>v-A[i]), length=Math.hypot(dx,dy,dz),t=Math.atan2(dz,dx);
 const a=[-Math.sin(t),0,Math.cos(t)],b=[dy*Math.cos(t)/length,-Math.hypot(dx,dz)/length,dy*Math.sin(t)/length];
 const loop=p=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([s,t])=>p.map((v,i)=>v+.5*(s*w*a[i]+t*h*b[i])));
 const L=loop(A),R=loop(B);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad4(out,slot,L[i],L[j],R[j],R[i],c)}
 quad4(out,slot,...L.reverse(),c);quad4(out,slot,...R,c);
}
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

export function build(out,d){
 const green=rgb('507a39'),cream=rgb('eee0b2'),roofColor=rgb('83847b'),dark=rgb('343937'),blue=rgb('394c54'),brick=rgb('97624e'),yard=rgb('aea591');
 const b=(...a)=>block(out,...a);
 b('base',0,-.42,2.31,18.92,.51,22.16,yard);
 b('wall',0,.04,-8.12,18.33,5.4,.46,brick);
 b('green',0,4.48,8.14,18.39,1.21,.44,green);
 b('green',0,5.29,0,18.42,.31,16.44,roofColor);
 for(const s of [-1,1]){
  b('wall',s*8.92,0,0,.47,5.52,16.43,brick);
  b('green',s*7.12,.063,8.21,3.67,4.49,.28,green);
  roof(out,s*4.59,5.46,0,9.01,16.72,1.89,roofColor,0,false);
  b('green',s*5.41,.032,8.36,.74,4.62,.44,green);
 }
 b('green',0,.05,8.18,.49,4.67,.54,green);
 const bus=(x,z,body)=>{
  const item=(slot,y,t,w,h,l,c)=>b(slot,x,y,z+t,w,h,l,c);
  item('coach',.49,0,2.49,1.04,8.17,body);
  item('coach',1.46,.05,2.5,.29,8.11,cream);
  item('glass',1.71,0,2.42,1.19,8.01,blue);
  item('coach',2.87,0,2.48,.24,8.18,cream);
  item('coach',3.09,-.04,2.09,.151,7.82,cream);
     if(d>1){item('coach',.396,4.087,.741,1.519,.148,dark);for(let j=-4;j<=4;j++)b('coach',x+j*.073,.464,z+4.163,.022,1.381,.038,cream)}
  for(const s of [-1,1])for(const t of [-2.39,2.29]){
   const u=x+s*1.11;
   if(!d)b('coach',u,.081,z+t,.33,.84,.78,dark);
   else {
    const wheel=(r,l,c)=>sweep(out,[[u-l,.55,z+t],[u+l,.55,z+t]],Array.from({length:d===3?26:11},(_,i)=>{
     const a=i*2*Math.PI/(d===3?26:11);return [r*Math.cos(a),-r*Math.sin(a)]
    }),'coach',[c]);
    wheel(.46,.209,dark);wheel(.23,.229,cream);wheel(.119,.244,body);
   }
  }
  if(d){
   for(const s of [-1,1]){
    for(let j=0;j<=8;j++)b('coach',x+1.21*s,1.67,z-3.96+j*.99,.06,1.21,.084,cream);
    b('coach',x+.9*s,.97,z+4.12,.26,.17,.107,cream);
   }
   item('coach',.54,4.12,.84,.86,.09,dark);
   item('coach',2.5,4.059,2.47,.32,.133,dark);
   item('coach',1.68,4,.068,.94,.096,cream);
   if(d>1)for(let j=0;j<8;j++)item('coach',.62+j*.097,4.182,.76,.039,.046,roofColor);
  }
 };
 bus(-2.58,7.66,green);bus(2.61,2.45,rgb('4e895c'));
 if(d){
  b('coach',0,5.38,8.39,18.52,.19,.29,cream);
  for(const s of [-1,1])for(let j=0;j<11;j++)b('green',s*(5.96+j*.29),.09,8.37,.069,4.46,.091,rgb('215d4b'));
  for(const s of [-1,1])for(let j=0;j<5;j++)b('glass',s*9.147,2.92,-6.19+3.07*j,.133,1.85,2.5,blue);
 }
 if(d>1){
  for(const c of [-4.59,4.59])for(const s of [-1,1]){
   const P=(r,z)=>[c+r*s,7.37-.364*r,z];
   for(const z of [-4.49,2.34])beam(out,'glass',P(.51,z),P(4.28,z),1.96,.1,blue);
   for(let i=0;i<(d===2?19:48);i++){
    const z=-8.4+i*16.8/(d===2?19:48);
    beam(out,'roof',P(.096,z),P(4.71,z),.057,.101,cream);
   }
  }
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
