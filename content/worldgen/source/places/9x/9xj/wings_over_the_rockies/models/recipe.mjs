import { quad4, tri, rgb, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "wings_over_the_rockies",
  "title": "Wings Over the Rockies Air & Space Museum",
  "anchor": [
    -104.89555985,
    39.72103593
  ],
  "heading": -36,
  "footprint": [
    140,
    103
  ],
  "description": "Lowry Hangar 1 with a barrel vault, full-height segmented end doors, lower service aisles, side window bands and the swept-wing display aircraft.",
  "estimates": [
    "Main truss axis runs 36 degrees north of east, with the display aircraft on the southeast apron. Foundations are below grade.",
    "Fit a 31 m ridge above a 15 m eave. Building openings, apron sculpture orientation and the parked aircraft dimensions are estimated."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/wings-over-the-rockies-air-and-space-museum-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Historic Lowry hangar houses the Colorado air and space museum."
    },
    {
      "url": "https://en.wikipedia.org/?curid=3207369",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/279477073",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/6836/12438. Element revision not encoded in vector tiles. Mapped outline about 140 m long, 82 m wide at the narrow end and 103 m with service aisles.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/178559519",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/6836/12438. Element revision not encoded in vector tiles. Boeing B-52B display aircraft mapped 31 m east and 90 m south of story coordinate.",
      "date": "2026-12-27"
    },
    {
      "url": "https://wingsmuseum.org/about/wings-story/",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Hangar 1 at Lowry, exhibit area above 100,000 square feet.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.constructionspecifier.com/colorado-museum-maintains-historic-look-with-curved-standing-seam-roof/",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Curved metal hangar roof more than 100 feet high and 308 feet along its arc.",
      "date": "2026-12-27"
    }
  ]
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "metal_corrugated",
    "roughness": 0.86,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.73,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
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

export function build(out,d){
 const grey=rgb('a49f92'),skin=rgb('c0c0b8'),roof=rgb('879698'),steel=rgb('647075'),glass=rgb('3a535f'),blue=rgb('234967');
 const b=(...a)=>block(out,...a);
 b('base',0,-.75,0,140,1.41,82,grey);
 b('stone',0,.61,0,139.72,14.43,81.81,skin);
 const n=[10,23,42,77][d];
 const point=(i,x,r=1)=>[x,15+16.5*r*Math.sin(Math.PI*i/n),41.17*Math.cos(Math.PI*i/n)];
 // Close the vaulted roof against the wall block. Split the soffit along the end-cap chord.
 for(const s of [-1,1]){
  const a=point(s===1?0:n,-70),b=point(s===1?0:n,70)
  const p=[-70,14.87,0],q=[70,14.87,0]
  quad4(out,'roof',...(s===1?[b,a,p,q]:[a,b,q,p]),roof)
 }
 for(let i=0;i<n;i++){
  quad4(out,'roof',point(i,-70),point(i,70),point(i+1,70),point(i+1,-70),roof);
  for(const s of [-1,1]){
   const a=point(i,70*s),q=point(i+1,70*s);
   tri(out,'stone',...(s>0?[q,a,[s*70,14.87,0]]:[a,q,[s*70,14.87,0]]),skin);
  }
 }
 for(const s of [-1,1]){
  b('stone',23,.11,s*45.84,92,7.12,10.1,grey);
  b('roof',23,7.14,s*45.84,93,.54,10.58,roof);
  b('glazing',0,9.26,s*40.94,137,4.31,.24,glass);
  b('trim',s*69.96,.27,0,.36,14.71,73.8,steel);
  b('glazing',s*70.09,16.22,0,.22,5.73,54.8,glass);
  if(d>0){
   for(let j=-6;j<=6;j++){
    b('trim',s*70.23,.56,j*5.57,.25,14.57,.41,skin);
    b('glazing',s*70.19,6.6,j*5.57+1.1,.13,2.05,3.97,glass);
   }
   for(let j=-15;j<=15;j++)b('trim',j*4.45,7.44,s*41.11,.32,7.31,.39,skin);
   for(let j=0;j<14;j++)b('glazing',-18+j*6.24,2.37,s*50.89,4.66,3.26,.26,glass);
  }
  if(d>1)for(let j=-20;j<=20;j++)b('trim',s*70.23,16.18,j*1.337,.23,5.96,.11,skin);
 }
 if(d>1)for(let j=-9;j<=9;j++)for(let i=0;i<n;i++){
  const x=j*7.302;
  quad4(out,'trim',point(i,x-.19,1.013),point(i,x+.19,1.013),point(i+1,x+.19,1.013),point(i+1,x-.19,1.013),steel);
 }
 // Static aircraft exhibit. The centerline points toward the apron.
 const x=-40,z=87;
 b('base',x,-.41,z,61,.56,51,grey);
 b('stone',x,2.5,z,3.64,3.74,45,roof);
 b('trim',x,3.5,z-23.1,2.4,1.9,2.8,steel);
 b('trim',x,5.76,z+18.1,.64,7.76,6,steel);
 for(const s of [-1,1]){
  for(const [off,span,len] of [[-8,28,8.7],[13,10,4.35]]){
   const A=[x,4.86,z+off],B=[x+span*s,4.11,z+off+span*.54],C=[B[0],B[1],B[2]+len*.36],D=[x,4.86,z+off+len];
   quad4(out,'stone',A,B,C,D,roof);quad4(out,'stone',D,C,B,A,roof);
  }
  for(const t of [9,17])b('trim',x+s*t,2.57,z-6+t*.54,2.32,1.59,5.81,steel);
  for(const t of [-12,11])b('trim',x+s*1.41,.09,z+t,.52,2.54,1.28,blue);
 }
 if(d>1){
  b('glazing',x,6.14,z-17,3.06,.87,3.48,glass);
  for(const s of [-1,1])for(const t of [9,17])for(const u of [-.56,.56])b('trim',x+s*t+u,2.63,z-9+t*.54,.89,1.31,.4,blue);
 }
 if(d===3)for(let j=-24;j<=24;j++)for(const s of [-1,1])b('trim',j*2.69,9.31,s*41.19,.07,4.35,.11,steel);
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
