import { abox, rgb, facade, fbox } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const site = {
  "id": "warner_grand_theatre_san_pedro",
  "title": "Warner Grand Theatre",
  "anchor": [
    -118.2872192,
    33.7390063
  ],
  "heading": 0,
  "footprint": [
    45,
    44
  ],
  "description": "An Art Deco theater on West 6th Street. A tall red blade, tiered marquee and stepped central parapet mark the street entry ahead of the auditorium.",
  "estimates": [
    "Main mass follows the mapped footprint. Assumed rear stage, roof levels, storefront bays, sign typography, lighting and decorative relief are approximations."
  ],
  "sources": [
    {
      "url": "https://qualla.com/warner-grand-theatre/",
      "license": "Qualla story overlay, factual reference only",
      "facts": "Art Deco theater on West 6th Street with orchestra, balcony and a fifty-foot stage."
    },
    {
      "url": "https://www.openstreetmap.org/node/6237433303",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Named theater entrance about 370 m east of the story point. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://www.openstreetmap.org/way/407397832",
      "license": "ODbL 1.0 © OpenStreetMap contributors",
      "facts": "Mapped 45 m by 40 m theater envelope directly behind the entrance, maximum height 22.4 m. Front wall essentially east-west with a setback along the south edge. (Qualla / Protomaps z15 archive, OSM sequence 123645 on 2026-10-21, per-feature revisions unavailable.)"
    },
    {
      "url": "https://planning.lacity.gov/odocument/5d72f860-b22e-4aec-aa4b-56542e2bc12c/San_Pedro_Commercial_Area_Survey_April_2010.pdf#page=88",
      "license": "Published facts only. No images or text reproduced.",
      "facts": "San Pedro commercial survey at 458–478 West 6th Street. White facade and red vertical Warner sign."
    }
  ]
};

export const surfaces = {
  "wall": {
    "slot": "wall",
    "graph": "plaster_lime",
    "roughness": 0.83,
    "metallic": 0
  },
  "roof": {
    "slot": "roof",
    "graph": "metal_standing_seam",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "trim": {
    "slot": "trim",
    "graph": "metal_painted",
    "roughness": 0.49,
    "metallic": 0.36
  },
  "window": {
    "slot": "window",
    "graph": "window_grid",
    "roughness": 0.26,
    "metallic": 0
  },
  "foundation": {
    "slot": "foundation",
    "graph": "stone_limestone",
    "roughness": 0.83,
    "metallic": 0
  },
  "door": {
    "slot": "door",
    "graph": "wood_vertical",
    "roughness": 0.83,
    "metallic": 0
  }
};


export function build(out,d){
  const ivory=rgb('e3dfd4'),red=rgb('766960'),gold=rgb('dfae59'),glass=rgb('365362'),roof=rgb('887f76'),dark=rgb('593724');
  const box=(s,x,z,w,b,y,h,c)=>abox(out,s,[x-w,y,z-b],[x+w,h,z+b],c);
  const band=(s,F,u,w,y,h,c,v=.12,t=-.06)=>fbox(out,s,F,u-w,u+w,y,h,t,v,c,{bottom:true});

  for(const [x,z,w,b,h] of [[1.22,-5.62,22.03,13.18,15.47],[1.6,-13.84,12.21,5.83,22.4],[1.91,12.4,17.61,5.37,9.83],[-16.1,11.47,5.64,8.64,13.45]]){
    box('wall',x,z,w,b,0,h,ivory);
    box('roof',x,z,w-.31,b-.3,h-.19,h+.03,roof);
    box('trim',x,z,w+.08,b+.08,h-.57,h-.29,gold);
  }
  const x=-16.1;
  for(const s of [-1,1]){
    box('wall',x+3.92*s,18.36,1.44,1.94,0,15.44,ivory);
    box('trim',x+3.92*s,17.96,1.47,2.41,14.89,15.08,gold);
  }
  box('wall',x,18.1,2.66,2.19,10.3,16.31,ivory);
  box('trim',x,21.94,.36,1.59,6.34,21.05,red);
  box('trim',x,21.46,5.89,1.74,4.36,6.66,red);
  box('foundation',x,21.55,5.77,1.81,4.75,6.22,ivory);
  if(!d)return;
  const front=facade([1.91,17.77],[1,0]);
  for(let i=0;i<7;i++){
    const u=-10.52+i*4.14;
    band('window',front,u,1.65,.63,4.22,glass);
    band('window',front,u,1.4,6.31,8.37,glass);
    band('trim',front,u+1.86,.14,.15,9.43,gold,.34);
    if(d>=2)for(const s of [-1,1])band('trim',front,u+s*.65,.056,.63,4.22,ivory,.18);
  }

  for(let i=-2;i<=2;i++){
    box('door',x+i*1.58,20.19,.69,.13,.02,4.26,dark);
    box('window',x+i*1.58,20.36,.58,.04,.84,3.27,glass);
    if(d>=2)box('trim',x+i*1.58,20.44,.07,.057,.21,4.03,gold);
  }
  for(const side of [-1,1]){
    const F=facade([x+.36*side,21.94],[0,-side]);
    for(const s of [-1,1])band('trim',F,1.48*s,.062,6.42,21.03,gold,.13);
    for(let j=0;j<4;j++)box('trim',x+side*(2.97+j*.52),20.34,.085,.24,7.51,15.02-j*.31,gold);
    if(d>=2){
      const letters={ W:[17,17,21,21,10],A:[14,17,31,17,17],R:[30,17,30,18,17],N:[17,25,21,19,17],E:[31,16,30,16,31] };
      for(const [index,letter] of [...'WARNER'].entries())for(const [row,mask] of letters[letter].entries()){
        for(let i=0;i<5;i++)if(mask&(16>>i)){
          const y=19.96-index*2.31-row*.379;
          band('trim',F,(i-2)*.419,.198,y-.169,y+.173,ivory,.112);
        }
      }
    }
  }
  if(d===3)for(let i=-21;i<=21;i++)box('trim',x+.26*i,23.19,.067,.077,4.46,4.59,gold);
  if(d>1){for(let j=-5;j<=5;j++)box('trim',x+j*.966,23.32,.184,.162,6.38,6.895,gold);for(let s of [-1,1])box('trim',x+s*.362,21.915,.066,1.739,6.635,20.869,ivory)}
}

export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
