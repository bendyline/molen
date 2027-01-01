import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "vetera_birten_amphitheatre",
  "title": "Vetera I — Birten amphitheatre",
  "anchor": [
    6.47312147,
    51.63754042
  ],
  "heading": -31,
  "footprint": [
    102,
    91
  ],
  "camera": [
    0.5,
    0.87
  ],
  "description": "Surviving earth amphitheatre of Vetera I at Birten. Two grassy half-rings wrap a modern open-air stage, green timber benches, and a paved central aisle.",
  "estimates": [
    "Use the surviving amphitheatre footprint, about 2.1 km southeast of the rounded article location and just southeast of the Castra Vetera locality. The military camp has disappeared above ground.",
    "Infer long axis about 31° north of east from the mapped footprint with opposing breaks toward northwest and southeast. Approximate the cut-down floor by lifting the enclosing bank 5 m above arena grade.",
    "Modern bleacher spacing, stage size and timber supports are interpretive. Keep the banks exposed for legibility without modeling the surrounding forest."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/vetera-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "Vetera I is the camp on the Fürstenberg. Its visible amphitheatre measures 98 by 84 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=5794935",
      "license": "Wikipedia contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Vetera.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/34402869",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16973/10877. Element revision not encoded in vector tiles. Named amphitheatre and same-ID polygon with extrema (1548,1395), (1592,1434), (1646,1376), (1596,1345) m east and south from the article coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/node/9318316861",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16972/10876. Element revision not encoded in vector tiles. Vetera Castra archaeological site identified by Q532466, at (1355,849) m relative to article.",
      "date": "2026-12-27"
    },
    {
      "url": "https://ris.xanten.de/sdnetrim/UGhVM0hpd2NXNFdFcExjZb9D0_dCJlOIMnSjwp2dqIz9ZhCFscl_qru1mfB6DYr0/Nutzungskonzept_Amphitheater_Birten_-_Abschlussbericht.pdf#page=6",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "98 m by 84 m elliptical enclosure, ground cut into slope, northwest and southeast entrances.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.kuladig.de/Objektansicht/BODEON-59370-14022017-264357",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Modern open-air theater setting, central path, wooden platform and green seating.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "grass": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "path": {
    "slot": "wall",
    "graph": "brick",
    "roughness": 0.91,
    "metallic": 0
  },
  "seat": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
    "metallic": 0
  },
  "frame": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.57,
    "metallic": 0.28
  },
  "ground": {
    "slot": "foundation",
    "graph": "gravel",
    "roughness": 0.98,
    "metallic": 0
  }
};

const block=(out,slot,x,y,z,w,h,b,c)=>abox(out,slot,[x-w/2,y,z-b/2],[x+w/2,y+h,z+b/2],c);
const turn=(out,slot,x,z,rows,n,c)=>lathe(out,slot,[x,z],rows.map(([y,r,s=r])=>[y,r,s]),n,c,{capBottom:true});
// Closed sections through a curved earth bank. The cross section goes up the
// inward face and down the outward side, then underneath to return.
function bank(out,start,end,steps,profile,point,colors){
 const ring=i=>profile.map(([r,y])=>point(start+(end-start)*i/steps,r,y));
 for(let i=0;i<steps;i++){
  const a=ring(i),b=ring(i+1);
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length,c=colors[Math.min(j,colors.length-1)];
   tri(out,'grass',a[j],b[j],b[k],c);
   tri(out,'grass',a[j],b[k],a[k],c);
  }
  if(i===0)fan(out,'grass',a,colors[0]);
  if(i===steps-1)fan(out,'grass',b.reverse(),colors[0]);
 }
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
 const turf=[rgb('677540'),rgb('819251'),rgb('98a95e'),rgb('8e9a4b'),rgb('6e8243'),rgb('536636')],grass=rgb('929050'),path=rgb('a37858'),timber=rgb('936748'),green=rgb('305345'),metal=rgb('82847a');
 const box=(...args)=>block(out,...args);
 const N=[11,25,50,91][d];
 const edge=(t,r,y)=>[(r+7)*Math.cos(t),y>0?y*(1+.07*Math.cos(3*t)+.03*Math.sin(8*t)):y,r*Math.sin(t)];
 for(const side of [-1,1]){
  const mid=side<0?Math.PI:0;
  bank(out,mid-1.465,mid+1.465,N,[[22,-.19],[26,2.72],[31,4.89],[34,5.18],[37,4.34],[40,2.14],[42,-.27],[42,-1.7],[22,-1.7]],edge,turf);
  if(d)for(const end of [-1,1]){
   const angle=mid+1.447*end;
     if(d>1){
       beam(out,'frame',edge(angle,22,1.25),edge(angle,30.7,6.03),.09,.1,metal);
       for(let i=0;i<=6;i++){
         const r=22+8.7*i/6,y=4.78*i/6;
         beam(out,'frame',edge(angle,r,y-.27),edge(angle,r,y+1.25),.093,.1,metal);
       }
     }
   for(let i=0;i<16;i++){
    const r=22+i*.57,y=i*.31+.14;
    beam(out,'seat',edge(angle,r,y),edge(angle,r+.57,y),1.16,.43,timber);
   }
  }
 }
 turn(out,'ground',0,0,[[-1.06,33,25],[.118,32.8,24.8]],[21,39,64,96][d],grass);
 box('path',0,-.11,11,2.35,.289,42,path);
 box('path',0,-.08,-19,2.54,.251,26,path);
 box('seat',0,.08,-12.52,19.8,.92,8.95,timber);
 if(d>0){
  for(const s of [-1,1]){
   box('frame',s*9.4,.92,-15,.24,4.75,.24,metal);
   box('seat',s*7.94,.99,-16.3,3.51,3.26,.19,timber);
   for(let k=0;k<4;k++)box('seat',s*10.22,0,-10.55-k*.38,1.58,.302+.206*k,.379,timber);
  }
  box('frame',0,5.61,-15,19.23,.29,.37,metal);
 }
 for(const s of [-1,1]){
  const rows=[5,12,15,16][d];
  for(let i=0;i<rows;i++){
   const z=-1.65+i*17.5/rows,width=12.2-Math.max(z-9,0)*.62,half=d>1?2:1;
   for(let k=0;k<half;k++){
    const x=s*(1.44+(k+.5)*width/half);
    box('seat',x,d?.54:.06,z,width/half-.26,d?.127:.61,.46,green);
    if(d){
     box('seat',x,.71,z+.229,width/half-.26,.34,.089,green);
     for(const sign of [-1,1]){
      const u=x+sign*(width/half-.82)*.5;
      box('frame',u,.08,z+.19,.094,.93,.101,metal);
      if(d>1)box('frame',u,.09,z-.16,.084,.49,.09,metal);
     }
    }
   }
   if(d===3)for(let j=0;j<9;j++)box('path',s*.58,.159,z+j*.117,1.11,.033,.101,j%2?rgb('b28367'):rgb('a57c5e'));
  }
 }
 if(d>1){
  for(let j=0;j<56;j++)box('seat',-9.64+j*.35,.98,-12.52,.341,.051,8.87,j%3?rgb('926649'):rgb('976f4a'));
  for(let j=0;j<15;j++){
   const pt=k=>[1.66*Math.cos(k*Math.PI/15),2.49+1.38*Math.sin(k*Math.PI/15),25.11];
   beam(out,'frame',pt(j),pt(j+1),.12,.119,metal);
  }
  for(const s of [-1,1])box('frame',s*1.66,-.06,25.11,.13,2.59,.13,metal);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
