import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { extrude, facade, fbox, lathe, opening, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import mapped from '../native-map.json' with { type: 'json' };

export const surfaces={
  wall:{slot:'wall',graph:'stone_drywall',roughness:.95},
  trim:{slot:'trim',graph:'stone_sandstone_raw',roughness:.92},
  roof:{slot:'roof',graph:'stone_basalt_raw',roughness:.95},
  timber:{slot:'door',graph:'wood_weatherboard',roughness:.88},
  recess:{slot:'window',localRef:'palette:#ffffff',roughness:1},
};
const outline=mapped.entries[0].ring;
const body=[0,12,16,17,30,31,44,45,46,47,62].map(index=>outline[index]);
const masonry=rgb('897962'), trim=rgb('a39375'), ash=rgb('766955'), roof=rgb('625b4c');
const black=rgb('292620'),wood=rgb('524536');
const towerProfiles=[
  {center:[-13.33733,-5.14031],radius:2.338,drum:16.23},
  {center:[4.82652,-15.64887],radius:3.794,drum:17.06},
  // The mapped cistern abuts the east turret. Keep the circular approximation inside the common wall.
  {center:[16.11374,3.76525],radius:3.52,drum:16.80},
  {center:[-3.91863,18.72658],radius:3.792,drum:16.91},
];
const walls=[[12,17],[30,31],[44,47],[62,0]].map(([a,b])=>wallFace(outline[b],outline[a]));

function merlons(out,frame,y,lod,start,end){
  const span=end-start;
  const count=Math.max(2,Math.floor(span/(lod===0?3.30:1.76)));
  fbox(out,'trim',frame,start,end,y-.44,y,-.64,.11,trim);
  for(let i=0;i<count;i++) {
    const u=start+span*(i+.46)/count;
    const half=(lod===0?.32:.28)*span/count;
    fbox(out,'wall',frame,u-half,u+half,y,y+.82,-.57,.08,masonry);
    if(lod>0) tri(out,'trim',frame.P(u-half,y+.82,.08),frame.P(u+half,y+.82,.08),frame.P(u,y+1.11,.08),trim);
  }
}

function balcony(out,frame,u,y,lod){
  fbox(out,'timber',frame,u-1.33,u+1.33,y-.18,y-.03,-.09,.92,wood);
  const count=lod===3?7:4;
  for(let i=0;i<count;i++){
    const at=u-1.22+2.44*i/(count-1);
    fbox(out,'timber',frame,at-.041,at+.041,y-.06,y+.62,.79,.875,wood);
  }
  fbox(out,'timber',frame,u-1.30,u+1.30,y+.57,y+.65,.79,.88,wood);
  for(const s of [-1,1]) fbox(out,'timber',frame,u+s*1.24-.04,u+s*1.24+.04,y+.57,y+.65,-.03,.88,wood);
}

function turret(out,{center,radius,drum},lod){
  const sides=[8,14,22,32][lod];
  lathe(out,'wall',center,[[-2.55,radius,radius],[5.03,radius,radius],[5.10,radius*.99,radius*.99],
    [11.38,radius*.982,radius*.982],[drum,radius*.981,radius*.981]],sides,masonry,{capTop:false});
  lathe(out,'roof',center,[[drum,radius*.981,radius*.981],[drum+.44,radius*.89,radius*.89],
    [drum+radius*.52,radius*.63,radius*.63],[drum+radius*.64,radius*.28,radius*.28],
    [drum+radius*.66,0,0]],sides,roof,{capTop:false});
  if(lod===0) return;
  for(const elevation of [5.2,11.64,drum-.22])
    lathe(out,'trim',center,[[elevation,radius*1.001,radius*1.001],
      [elevation+.142,radius*1.001,radius*1.001]],sides,trim,{capTop:false});
  if(lod===1) return;
  for(const angle of [.45,1.99,3.59,5.02]) {
    const nx=Math.cos(angle),nz=Math.sin(angle);
    const F=facade([center[0]+nx*radius*.983,center[1]+nz*radius*.983],[nz,-nx]);
    opening(out,F,0,12.11,.35,1.81,{head:'round',d:.045,glassSlot:'recess',glass:black,frame:ash,frameWidth:.11,sill:false});
    if(lod===3) opening(out,F,0,7.43,.27,1.23,{head:'round',d:.045,glassSlot:'recess',glass:black,frame:ash,frameWidth:.06,sill:false});
  }
}

function summit(out,lod){
  // The photo-scaled upper keep remains inside the verified stone base.
  const front=facade([0,-7.6],walls[0].along);
  const b=10.64;
  const d=9.78;
  fbox(out,'wall',front,0,b,14.66,27.15,-d,0,masonry);
  fbox(out,'roof',front,.21,b-.21,27.14,27.38,-d+.21,-.21,roof);
  const ring=[front.P(0,0,0),front.P(b,0,0),front.P(b,0,-d),front.P(0,0,-d)];
  for(let i=0;i<ring.length;i++) {
    const [a,,z]=ring[i],[x,,q]=ring[(i+1)%ring.length];
    const face=wallFace([a,z],[x,q]);
    merlons(out,face,27.36,lod,.11,face.length-.11);
    if(lod===0) continue;
    for(const y of [17.2,22.1]){
      opening(out,face,face.length*.51,y,1.34,2.38,{head:'round',d:.051,glassSlot:'recess',glass:black,
        frame:trim,frameWidth:.20,frameDepth:.23});
      if(lod>1&&i!==2) balcony(out,face,face.length*.51,y,lod);
    }
  }
}

function stairs(out,lod){
  const frame=wallFace(outline[13],outline[15]);
  const run=19.2;
  const count=[6,13,24,34][lod];
  for(let i=0;i<count;i++) {
    const start=run*i/count,end=run*(i+1)/count;
    const top=1.43+(i+1)*5.2/count;
    fbox(out,'trim',frame,0,frame.length,-.55,top,start,end,trim);
    if(lod>0) for(const [a,b] of [[0,.31],[frame.length-.31,frame.length]])
      fbox(out,'wall',frame,a,b,top,top+.58,start,end,masonry);
  }
}

function build(out,lod){
  extrude(withFootprintCaps(out),'wall',body,-2.55,14.84,masonry,{topSlot:'roof',topColor:roof});
  towerProfiles.forEach((tower)=>turret(out,tower,lod));
  for(const [i,face] of walls.entries()) {
    merlons(out,face,14.79,lod,.43,face.length-.42);
    if(lod===0) continue;
    for(const y of [4.96,10.18,14.15]) fbox(out,'trim',face,.15,face.length-.15,y,y+.12,-.08,.16,ash);
    const bays=i%2===0?3:2;
    for(let j=0;j<bays;j++){
      const u=face.length*(j+1)/(bays+1);
      for(const [y,height,width] of [[.5,1.63,.88],[5.1,2.53,1.34],[10.22,2.68,1.49]]){
        if(lod===1&&y<10) continue;
        opening(out,face,u,y,width,height,{head:'round',d:.057,glassSlot:'recess',glass:black,
          frame:trim,frameWidth:.15,frameDepth:.17});
      }
      if(lod>1&&i!==0&&j!==1) balcony(out,face,u,10.22,lod);
    }
  }
  summit(out,lod);
  stairs(out,lod);
}

export const buildSkyline=(out)=>build(out,0);
export const buildDistrict=(out)=>build(out,1);
export const buildStreet=(out)=>build(out,2);
export const buildCloseup=(out)=>build(out,3);
export const buildMaster=buildCloseup;
