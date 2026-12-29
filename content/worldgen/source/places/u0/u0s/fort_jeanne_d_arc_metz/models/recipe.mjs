import { abox, lathe, rgb, quad4, tri, fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site={
  "id": "fort_jeanne_d_arc_metz",
  "title": "Fort Jeanne d'Arc",
  "anchor": [
    6.06723646,
    49.11678203
  ],
  "heading": -77.9,
  "footprint": [
    50,
    50
  ],
  "buildingCutout": {
    "outline": [
      [
        -25,
        -8
      ],
      [
        25,
        -8
      ],
      [
        25,
        8
      ],
      [
        9,
        8
      ],
      [
        9,
        25
      ],
      [
        -9,
        25
      ],
      [
        -9,
        8
      ],
      [
        -25,
        8
      ]
    ],
    "minimumCoverage": 0.7,
    "basis": "Replace the principal T-shaped footprint only."
  },
  "description": "One of Fort Jeanne d’Arc’s low earth-covered masonry buildings near Metz, with a broad concrete cap, projecting transverse block and recessed historic openings.",
  "estimates": [
    "Fit a T-shaped covered block to the closest mapped outline. Orient the 48 m main axis 12.1 degrees east of north. The central wing projects toward the east.",
    "Use an estimated two-storey facade. Interpret the earth cover, mortar joints, small openings, stairs and projecting concrete eaves. The model presents a single above-ground feature. Surrounding wooded slopes and other blocks are excluded."
  ],
  "sources": [
    {
      "url": "https://qualla.com/a/fort-jeanne-d-arc-wp",
      "license": "Qualla local overlay. Factual details only, no media copied.",
      "facts": "The dispersed historical fort incorporated multiple reinforced masonry blocks in a wooded setting.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/?curid=26763353",
      "license": "Wikimedia project contributors, CC BY-SA. Reference cited by Qualla. No prose or images copied.",
      "facts": "Article identified by Qualla for Fort Jeanne d'Arc.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/238878926",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16936/11237. Element revision not encoded in vector tiles. T-shaped building spans (5,24) through (15,−23), (28,−20), (25,−4), (41,−1) to (38,14) m relative to article.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.openstreetmap.org/way/238882446",
      "license": "OpenStreetMap contributors, Open Data Commons Open Database License (ODbL). https://www.openstreetmap.org/copyright",
      "facts": "Qualla world.pmtiles, Protomaps Basemap 4.15.2, OSM version at replication sequence 123645 (2026-10-21T04:00:00Z), tile 15/16936/11236. Element revision not encoded in vector tiles. Named Groupe Fortifié Jeanne-d’Arc precinct.",
      "date": "2026-12-27"
    },
    {
      "url": "https://www.eurometropolemetz.eu/fileadmin/user_upload/mediatheque_metropole/telechargement/PLU/Chatel-Saint-Germain/1_Rapport_de_presentation/01_RdP_T1-Diagnostic_57134.pdf#page=148",
      "license": "Public reference for factual observations only. No graphic or text reused.",
      "facts": "Low slope roofs, multi-level masonry barracks with concrete caps under earth cover.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces={
  "wall": {
    "slot": "wall",
    "graph": "stone_ashlar",
    "roughness": 0.95,
    "metallic": 0
  },
  "trim": {
    "slot": "wall",
    "graph": "stone_limestone",
    "roughness": 0.91,
    "metallic": 0
  },
  "earth": {
    "slot": "foundation",
    "graph": "earth_rammed",
    "roughness": 0.99,
    "metallic": 0
  },
  "cut": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.28,
    "metallic": 0.22
  },
  "roof": {
    "slot": "wall",
    "graph": "concrete_plain",
    "roughness": 0.87,
    "metallic": 0
  },
  "door": {
    "slot": "trim",
    "graph": "wood_plain",
    "roughness": 0.92,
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

export function build(out,d){
 const stone=rgb('918b7e'),dark=rgb('40443d'),concrete=rgb('8e8c81'),light=rgb('b4aba1'),grass=rgb('72834f'),wood=rgb('5b5040');
 const b=(...a)=>block(out,...a);
 b('wall',0,-1.31,0,48,8.43,13.44,stone);
 b('wall',0,-.83,14.78,15.48,7.8,16.95,stone);
 b('roof',0,6.86,0,49.12,1.14,14.91,concrete);
 b('roof',0,6.81,14.92,16.48,.96,17.6,concrete);
 sweep(out,[[-25,0,0],[25,0,0]],[[6.91,7.95],[-6.01,7.86],[-5.56,9.21],[-2.11,9.88],[2.37,9.72],[5.92,9.25]],'earth',[grass]);
 sweep(out,[[0,0,6.33],[0,0,23.19]],[[7.63,7.72],[-7.59,7.71],[-6.55,8.72],[-.11,9.32],[5.62,9.03]],'earth',[grass]);
 sweep(out,[[-26.52,0,-6.12],[26.52,0,-6.12]],[[1.32,-.83],[-14.53,-.83],[-10.42,2.82],[-5.45,7.12],[-.58,9.17],[1.21,8.16]],'earth',[grass,rgb('616e42'),grass,rgb('78874e'),grass]);
 for(const s of [-1,1]){
  b('roof',s*15.86,3.21,6.77,16.48,.33,.48,light);
  b('roof',s*7.77,3.19,15,.52,.29,16.58,light);
  b('roof',s*7.34,-.37,23.23,1.06,7.3,.74,concrete);
  for(let j=0;j<5;j++){
   const x=s*(9.62+j*3.14);
   for(const y of [1.11,4.61]){
    b('cut',x,y,6.73,1.04,1.24,.2,dark);
    if(d){
     b('trim',x,y-.09,6.81,1.43,.17,.35,light);
     b('trim',x,y+1.24,6.79,1.54,.27,.29,concrete);
     b('cut',s*7.79,y,8.97+j*3.06,.19,1.01,1.22,dark);
    }
    if(d>1){
     for(const a of [-1,1])b('trim',x+a*.59,y,6.83,.15,1.26,.26,light);
     b('door',x,y,6.84,.067,1.23,.09,wood);
    }
   }
  }
  b('door',s*3.6,.12,23.32,2.46,2.91,.22,wood);
 if(d>1)for(let j=0;j<9;j++)for(let side of [-1,1])
   b('trim',s*3.6+side*1.36,.1+j*.34,23.29,.36,.304,.38,j%3?stone:light);
  b('cut',s*3.6,4.25,23.29,2.21,1.43,.19,dark);
  if(d)for(let j=0;j<4;j++)b('trim',s*3.6,-.13,24.73-j*.36,3.02,.26+j*.14,.39,stone);
 }
 b('roof',0,3.04,23.54,15.96,.42,1.35,concrete);
 if(d){
  for(let i=0;i<2;i++){
   const x=-17.3+i*33.94;
   turn(out,'roof',x,1.3,[[9.04,1.19],[10.11,1.12],[10.62,.67],[10.76,.19]],d===1?9:16,concrete);
  }
 }
 if(d>1){
  for(const s of [-1,1])for(let k=0;k<10;k++)b('trim',s*23.99,.31+k*.63,6.55,1.18,.53,.68,light);
  if(d===3)for(const s of [-1,1])for(let i=0;i<27;i++)for(let h of [.54,3.97,6.43])b('wall',s*(8.12+i*.596),h,6.76,.555,.35,.14,stone);
 }
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
