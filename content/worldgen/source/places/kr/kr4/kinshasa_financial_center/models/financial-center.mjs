/** Finance and Budget towers and the forecourt side of their linked campus. */
import {
  chamferedRectangle, loft, radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.31, roughness: 0.27 },
  fin: { slot: 'trim', graph: 'metal_painted', metallic: 0.28, roughness: 0.44 },
  wall: { slot: 'wall', graph: 'concrete_plain', metallic: 0, roughness: 0.81 },
  base: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.85 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.82 },
  water: { slot: 'wall', localRef: 'palette:#ffffff', metallic: 0.11, roughness: 0.43 },
};
const dark = rgb('435e70');
const blue = rgb('557b8f');
const roof = rgb('8b9792');
const silver = rgb('aab6ba');
const light = rgb('c7c7ba');
const granite = rgb('b5ada0');
const lawn = rgb('849572');
const water = rgb('6c9798');
const mullion = rgb('778f97');

function block(out,slot,x,z,width,depth,low,high,tint,corner=1.3){
  loft(out,slot,[
    chamferedRectangle(x,low,z,width,depth,corner),
    chamferedRectangle(x,high,z,width,depth,corner),
  ],tint);
}

function tower(out,detail,x,z,height,tint){
  const width=33.7;
  const depth=34.6;
  block(out,'glass',x,z,width-0.52,depth-0.22,6.4,15.55,dark,2.6);
  block(out,'glass',x,z,width,depth,15.52,height-1.44,tint,2.8);
  block(out,'fin',x,z,width+0.3,depth+0.32,height-1.57,height-0.36,silver,2.85);
  block(out,'roof',x+1.4,z-1.1,width-5.8,depth-6.2,height-0.37,height,roof,2.4);
  const ends=[-1,1];
  for(const side of ends){
    const xx=x+side*width/2;
    const zz=z+side*depth/2;
    box(out,'fin',[xx-0.19,15.1,z-10.7],[xx+0.21,height-0.58,z-10.03],silver);
    box(out,'fin',[xx-0.19,15.1,z+10.03],[xx+0.21,height-0.58,z+10.7],silver);
    box(out,'fin',[x-11.3,15.1,zz-0.21],[x-10.58,height-0.58,zz+0.21],silver);
    box(out,'fin',[x+10.58,15.1,zz-0.21],[x+11.3,height-0.58,zz+0.21],silver);
    for(let i=0;i<detail.glassDivisions;i++){
      const t=(i+0.5)/detail.glassDivisions-0.5;
      const r= t*(width-8.1);
      const q= t*(depth-8.0);
      box(out,'fin',[x+r-0.072,15.6,zz-0.072],[x+r+0.072,height-1.59,zz+0.076],mullion);
      box(out,'fin',[xx-0.075,15.6,z+q-0.071],[xx+0.075,height-1.59,z+q+0.071],mullion);
    }
  }
  for(let story=detail.beltStep;story<17;story+=detail.beltStep){
    const y=15.65+(height-18)*story/17;
    block(out,'fin',x,z,width+0.08,depth+0.08,y,y+0.12,mullion,2.8);
  }
}

function foreground(out,detail){
  block(out,'base',0,0,118,78,0,0.54,granite,5.0);
  block(out,'glass',0,1.2,94.5,52.2,0.54,6.6,dark,3.8);
  block(out,'wall',0,1.2,95,52.8,6.58,7.14,light,3.8);
  block(out,'glass',0,3.6,29.8,27.7,7.11,11.75,blue,1.8);
  block(out,'roof',0,3.2,30.6,27.3,11.69,11.88,silver,1.75);
  for(const side of [-1,1]){
    const x=side*39.8;
    block(out,'glass',x,-24.2,29.9,24.5,6.61,20.9,side>0?dark:blue,1.65);
    block(out,'roof',x,-24.3,30.2,24.7,20.84,21.28,roof,1.7);
    if(detail.glassDivisions<5)continue;
    for(const y of [10.75,14.32,17.95])
      block(out,'fin',x,-24.2,30.1,24.7,y,y+0.16,mullion,1.65);
  }
  const pond=(y,r1,r2)=>radialRing(y,r1,r2,detail.pond,[0,31.4]);
  loft(out,'base',[pond(0.5,11.8,5.25),pond(0.75,11.8,5.25)],light);
  loft(out,'water',[pond(0.76,10.9,4.45),pond(0.79,10.9,4.45)],water);
  if(detail.glassDivisions<5)return;
  for(const x of [-30,30]){
    block(out,'wall',x,31.1,19,4.85,0.53,0.86,light,1.3);
    block(out,'roof',x,31.1,18.2,4.13,0.85,1.02,lawn,1.2);
  }
  for(let i=0;i<detail.glassDivisions;i++){
    const x=-43+86*(i+0.5)/detail.glassDivisions;
    box(out,'fin',[x-0.1,0.53,27.24],[x+0.1,6.57,27.46],silver);
  }
}

function build(out,detail){
  foreground(out,detail);
  tower(out,detail,-24.7,1.6,82,blue);
  tower(out,detail,24.7,-0.9,80.55,dark);
}
export const buildSkyline = (out)=>build(out,{glassDivisions:2,beltStep:9,pond:8});
export const buildDistrict = (out)=>build(out,{glassDivisions:7,beltStep:4,pond:16});
export const buildStreet = (out)=>build(out,{glassDivisions:11,beltStep:2,pond:24});
export const buildCloseup = (out)=>build(out,{glassDivisions:15,beltStep:1,pond:36});
