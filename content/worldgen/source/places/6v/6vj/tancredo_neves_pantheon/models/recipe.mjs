import { quad4, rgb, abox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "tancredo_neves_pantheon",
  "title": "Tancredo Neves Pantheon of the Fatherland and Freedom",
  "anchor": [
    -47.86019663,
    -15.80153308
  ],
  "heading": 18.5,
  "footprint": [
    30,
    46
  ],
  "description": "White marble-clad Brasília cenotaph with a projecting upper wing, a slim inclined approach and dark glazing below the northern overhang.",
  "estimates": [
    "Rotate the lateral axis 18.5 degrees south of east. Derive horizontal slices from the three mapped building parts at 7, 12 and 18 m. Embed the lower plinth in plaza grade.",
    "Interpolate between mapped outlines to evoke the dove profile. Roof planes, glazed recesses, stair sizes and the approach ramp are estimated. The abstract color divisions do not reproduce the original stained-glass design."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/tancredo-neves-pantheon-of-the-fatherland-and-freedom-wp",
      "license": "Qualla local overlay, factual attributes only. No images, text or mesh reused.",
      "date": "2026-12-27",
      "facts": "Niemeyer civic memorial evoking a dove."
    },
    {
      "url": "https://en.wikipedia.org/?curid=44744117",
      "license": "Wikipedia contributors, CC BY-SA. Citation in Qualla story, facts only.",
      "date": "2026-12-27",
      "facts": "Background reference identified by the Qualla overlay."
    },
    {
      "url": "https://www.openstreetmap.org/way/141288279",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/12027/17840. Element revision not encoded in vector tiles. Base 29 m wide, long edge between corners (-4,8) and (23,17) m from story pin.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/827880759",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/12027/17840. Element revision not encoded in vector tiles. Height 7 m, stepped north side.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/827880760",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/12027/17840. Element revision not encoded in vector tiles. Height 12 m, south edge projects outward.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/827880761",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/12027/17840. Element revision not encoded in vector tiles. Height 18 m, northern corners at (16,-28) and (36,-22) m east and south from story point.",
      "date": "2026-12-27"
    },
    {
      "url": "https://bdm.unb.br/bitstream/10483/37291/1/2023_SandraSuellenSilvaOliveira_tcc.pdf#page=26",
      "license": "Reference for measurements and factual attributes only. No graphics, designs or text copied.",
      "facts": "Marble over concrete, dove motif, entrance walk and northern stained glass.",
      "date": "2026-12-27"
    }
  ]
};

export const surfaces={
  "stone": {
    "slot": "wall",
    "graph": "stone_marble",
    "roughness": 0.86,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "concrete_plain",
    "roughness": 0.73,
    "metallic": 0
  },
  "trim": {
    "slot": "trim",
    "graph": "stone_limestone",
    "roughness": 0.75,
    "metallic": 0
  },
  "base": {
    "slot": "foundation",
    "graph": "stone_ashlar",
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
 const white=rgb('f3f4ef'),silver=rgb('cbc9c3'),dark=rgb('30363f'),blue=rgb('2e3e4c'),base=rgb('9c9488');
 const b=(...a)=>block(out,...a);
 b('base',0,-.58,10,29.36,.88,19.14,base);
 b('glazing',0,.21,10.3,26.34,4.08,15.94,dark);
 // A stack of transverse sections. The north lip rises as the south
 // edge folds back. Smaller projecting cheeks frame the high glazing.
 const loft=(x,w,steps,slot,c)=>{
  const layers=steps.map(([y,lo,hi])=>[[x-w/2,y,hi],[x+w/2,y,hi],[x+w/2,y,lo],[x-w/2,y,lo]]);
  for(let j=1;j<layers.length;j++)for(let i=0;i<4;i++){
   const A=layers[j-1],B=layers[j],k=(i+1)%4;
   quad4(out,slot,A[i],A[k],B[k],B[i],c);
  }
  quad4(out,slot,...layers.at(-1),c);quad4(out,slot,...layers[0].reverse(),c);
 };
 const profile=[[.24,3,17.5],[6.8,-7,19.3],[11.9,-15.7,23],[14.45,-18.2,19.8],[16.61,-20.47,16.33],[17.79,-21.7,13.2]];
 loft(3.61,21.04,profile,'stone',white);
 loft(-10.45,7,[[.24,3.2,17.5],[6.8,1.5,19.3],[11.9,-4.2,23],[17.79,-9.6,13.2]],'stone',white);
 loft(3.6,21.51,[[17.76,-22.15,13.44],[18.24,-22.4,13.43]],'roof',silver);
 loft(-10.57,7.39,[[17.75,-9.73,13.48],[18.26,-10.05,13.48]],'roof',silver);
 loft(3.56,15.29,[[7,-7.77,-7.01],[11.92,-16.22,-15.61],[17.23,-21.57,-20.97]],'glazing',blue);
 for(const s of [-1,1])loft(3.65+s*9.29,1.49,[[.23,2.1,3.92],[6.8,-8.32,-5.8],[11.9,-16.79,-15.38],[17.86,-22.39,-20.79]],'trim',white);
 for(let i=0;i<8;i++)b('base',0,i*.131,23.5-i*.67,21,.142,1.21,silver);
 if(d>0){
  b('trim',-14.43,3.5,9.8,3.1,.35,6.28,white);
  b('glazing',-14.04,.94,9.8,.28,2.79,5.07,blue);
  for(let j=0;j<12;j++){
   const x=-3.12+j*1.22;
   loft(x,.16,[[7,-7.87,-7.69],[11.92,-16.39,-16.15],[17.28,-21.72,-21.49]],'trim',dark);
  }
 }
 const n=[4,11,24,48][d];
 for(let i=0;i<n;i++){
  const x=-40+i*26/n,X=x+26/n,y=3.52*i/n,Y=3.52*(i+1)/n;
  for(const [z,w,h] of [[10,4.04,0],[8,.18,.74],[12,.18,.74]]){
   const lo=h?0:-.36,hi=h||.14;
   const a=[[x,y+lo,z+w/2],[X,Y+lo,z+w/2],[X,Y+hi,z+w/2],[x,y+hi,z+w/2]];
   const q=a.map(([u,v,t])=>[u,v,t-w]);
   quad4(out,'trim',...a,white);quad4(out,'trim',q[1],q[0],q[3],q[2],white);
   quad4(out,'trim',a[3],a[2],q[2],q[3],white);quad4(out,'trim',q[0],q[1],a[1],a[0],silver);
   // Close only the two ends of the continuous sloping walk.
   if(i===0)quad4(out,'trim',q[0],a[0],a[3],q[3],white);
   if(i===n-1)quad4(out,'trim',a[1],q[1],q[2],a[2],white);
  }
 }
 if(d>1)for(let j=1;j<6;j++)b('base',-40+j*4.35,-.35,10,.61,j*.58,3.65,silver);
 if(d===3)for(let j=1;j<50;j++)b('trim',-40+j*.51,.069*j+.13,10,.061,.041,3.82,silver);
  function exteriorDetails(){
    if(d>1)for(let j=0;j<8;j++){
 let y=8.01+j*1.21;
 let a=-(7+1.68*(Math.min(11.9,y)-6.8)+Math.max(0,y-11.9)),end=y<11.9?19.3+.723*(y-6.8):23-1.62*(y-11.9);
 b('trim',14.128,y,(a+end)/2,.074,.04,end-a,silver);
}
  }
  exteriorDetails();
  
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
