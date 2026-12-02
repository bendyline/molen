import {
  abox, extrude, facade, fbox, lathe, opening, outwardRing, quad4, rgb, tri, wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import { mappedPlan } from './site-geometry.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: .87 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: .88 },
  pale: { slot: 'wall', graph: 'stone_limestone', roughness: .83 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: .79 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: .69 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: .35 },
  dial: { slot: 'trim', localRef: 'palette:#ffffff', roughness: .82 },
};

const foundation = rgb('817d76');
const warmBrick = rgb('a45646');
const oldBrick = rgb('ac5e4c');
const darkBrick = rgb('854a3f');
const pale = rgb('e2d8c1');
const cream = rgb('c9bfa7');
const aggregate = rgb('514e4a');
const roof = rgb('646c5a');
const copper = rgb('667c65');
const copperDark = rgb('505d50');
const shadow = rgb('4b5753');
const windowTints = ['546561','526867','69807c','5c706e'].map(rgb);
const f = facade([0,7.3076],[1,0]);
const bedrock = -2.8;
const floor = .52;

function rect(x0, x1, z0, z1) {
  return [[x0,z0],[x0,z1],[x1,z1],[x1,z0]];
}

function pitched(out, eaves, ridge, tint) {
  const rings = [eaves,ridge].map(([y,x0,x1,z0,z1]) =>
    outwardRing(rect(x0,x1,z0,z1)).map(([x,z]) => [x,y,z]));
  loft(out,'copper',rings,tint);
}

function mouldings(out, F, x0, x1, extension) {
  const color = extension ? aggregate : cream;
  for (const [low,high,depth] of [[.53,.75,.075],[1.25,1.44,.078],[3.29,3.47,.052],[4.52,4.71,.12]]) {
    fbox(out,'pale',F,x0,x1,low,high,-.014,depth,color);
  }
  fbox(out,'pale',F,x0,x1,4.98,5.20,-.08,.17,pale);
}

function wing(out, detail, span, addition) {
  const {x0,x1,zBack} = span;
  const F = f;
  mouldings(out,F,x0,x1,addition);
  const rear = facade([0,zBack],[-1,0]);
  mouldings(out,rear,-x1,-x0,false);
  if (detail === 0) return;
  const count = addition ? 6 : 5;
  for (let i=0; i<count; i++) {
    const x = x0 + (i+.51)*(x1-x0)/count;
    const w = addition ? 1.68 : 1.87;
    opening(out,F,x,1.10,w,2.91,{
      glass:windowTints[i%4],frame:addition?aggregate:pale,frameSlot:'pale',
      head:addition?'flat':'round',frameWidth:detail===2?.14:0,
      mullions:detail===2?1:0,transoms:detail===2?1:0,d:.088,
    });
    opening(out,rear,-x,1.05,w,2.71,{
      glass:windowTints[(i+1)%4],frame:cream,frameSlot:'pale',head:'round',
      frameWidth:detail===2?.12:0,mullions:detail===2?1:0,d:.087,
    });
    if (detail===2) {
      const stile=x-.51*(x1-x0)/count+.14;
      fbox(out,'brick',F,stile-.13,stile+.15,.73,4.52,.041,.21,addition?darkBrick:oldBrick);
      fbox(out,'pale',F,stile-.19,stile+.20,4.26,4.48,.048,.23,pale);
    }
  }
}

function clockFace(out, detail) {
  const center=[-.19,10.06];
  const radius=1.04;
  const steps=detail===2?32:20;
  const disk=(r,z,tint)=>{
    for(let i=0;i<steps;i++){
      const a=2*Math.PI*i/steps,b=2*Math.PI*(i+1)/steps;
      tri(out,'dial',[center[0],center[1],z],
        [center[0]+r*Math.cos(a),center[1]+r*Math.sin(a),z],
        [center[0]+r*Math.cos(b),center[1]+r*Math.sin(b),z],tint);
    }
  };
  disk(radius,3.358,aggregate);
  disk(radius-.11,3.371,rgb('e7dfc8'));
  const pointer=(theta,inner,outer,width)=>{
    const c=Math.cos(theta),s=Math.sin(theta);
    const point=(r,d)=>[center[0]+r*c-d*s,center[1]+r*s+d*c,3.39];
    quad4(out,'dial',point(inner,-width),point(outer,-width),point(outer,width),point(inner,width),aggregate);
  };
  if(detail>0) {
    for(let i=0;i<12;i++)pointer(2*Math.PI*i/12,.75,.88,.032);
    pointer(.667*Math.PI,0,.72,.055);
    pointer(.17*Math.PI,0,.49,.065);
  }
}

function tower(out, detail) {
  extrude(out,'brick',rect(-3.62,3.16,-3.32,3.21),5.04,11.42,oldBrick);
  for(const [x0,x1,z0,z1,y0,y1] of [
    [-3.71,3.30,-3.48,3.34,7.50,7.72],
    [-3.75,3.35,-3.52,3.40,8.18,8.45],
    [-3.77,3.36,-3.55,3.42,11.05,11.44],
    [-3.90,3.48,-3.63,3.54,11.44,11.63],
  ]) extrude(out,'pale',rect(x0,x1,z0,z1),y0,y1,pale);
  for(const x of [-3.37,2.93]){
    abox(out,'pale',[x-.23,8.47,3.216],[x+.23,11.04,3.354],cream);
  }
  const crown=[
    [11.62,-3.93,3.51,-3.71,3.58],
    [12.14,-3.34,2.92,-3.08,2.95],
    [13.29,-1.48,1.06,-1.37,1.27],
    [13.57,-.81,.40,-.75,.65],
  ];
  for(let i=0;i+1<crown.length;i++)pitched(out,crown[i],crown[i+1],i===0?copperDark:copper);
  abox(out,'metal',[-.78,13.55,-.74],[.37,13.77,.64],aggregate);
  if(detail>0) {
    const back = facade([0,-3.32],[-1,0]);
    const west = facade([-3.62,0],[0,1]);
    const east = facade([3.16,0],[0,-1]);
    for(const F of [back,west,east])opening(out,F,0,9.02,1.48,1.58,{
      head:'round',glass:shadow,frame:pale,frameSlot:'pale',
      frameWidth:detail===2?.13:0,mullions:detail===2?1:0,d:.047,
    });
  }
  clockFace(out,detail);
}

function portico(out, detail) {
  const x0=-6.22,x1=5.97,zBack=4.56;
  const sidePiers=[[-5.79,-5.12],[-2.17,-1.52],[1.42,2.07],[4.92,5.59]];
  const archedWall=facade([0,zBack+.002],[1,0]);
  for(const u of [-3.63,-.05,3.49]) opening(out,archedWall,u,.54,2.21,3.17,{
    head:'round',glass:shadow,frame:pale,frameSlot:'pale',frameWidth:detail===2?.18:0,
    frameDepth:.16,sill:false,mullions:detail===2?1:0,transoms:detail===2?1:0,
  });
  for (const [left,right] of sidePiers) {
    abox(out,'brick',[left,.50,6.49],[right,3.80,7.28],oldBrick);
    abox(out,'pale',[left-.11,.50,6.39],[right+.11,.81,7.34],cream);
    for (const y of [1.32,2.30,3.39])
      abox(out,'pale',[left-.045,y,6.45],[right+.045,y+.118,7.355],pale);
  }
  abox(out,'brick',[x0,3.51,zBack],[x1,5.12,7.29],warmBrick);
  abox(out,'pale',[x0-.09,4.60,zBack-.05],[x1+.09,4.79,7.44],pale);
  abox(out,'pale',[x0-.16,5.09,zBack-.10],[x1+.16,5.27,7.48],cream);
  pitched(out,[5.26,x0-.16,x1+.16,zBack-.24,7.48],[6.13,-2.68,2.44,4.94,6.59],copper);
  if(detail>0) {
    const P=facade([0,7.302],[1,0]);
    for(const u of [-3.63,-.05,3.49])opening(out,P,u,3.76,1.32,.52,{
      glass:shadow,frame:pale,frameSlot:'pale',frameWidth:detail===2?.085:0,d:.029,
    });
  }
  const stepDepths=[7.315,7.677,8.035,8.391,8.748];
  const levels=[[.511,0],[.345,.006],[.190,.008],[.040,.01]];
  for (let i=0;i<levels.length;i++){
    const [rise,crossfall]=levels[i];
    const step=outwardRing(rect(-5.98,5.67,stepDepths[i],stepDepths[i+1]));
    const foundationRing=step.map(([x,z])=>[x,-1.3,z]);
    const tread=step.map(([x,z])=>[x,rise+crossfall*x,z]);
    loft(out,'foundation',[foundationRing,tread],cream);
  }
}

function build(sink, detail) {
  const out=withFootprintCaps(sink);
  extrude(out,'foundation',mappedPlan,bedrock,floor,foundation,{bottom:true});
  const left={x0:-27.53,x1:-6.19,zBack:-7.54};
  const right={x0:5.94,x1:30.37,zBack:-7.54};
  const stationHouse=[
    [-27.56,-7.54],[-27.53,7.3076],[-6.18,7.3076],[-6.18,4.56],
    [5.95,4.56],[5.95,7.3076],[30.38,7.3076],[30.34,-7.54],
  ];
  extrude(out,'brick',stationHouse,floor,5.15,oldBrick);
  const endFacades=[
    facade([-27.53,0],[0,1]),facade([30.37,0],[0,-1]),
  ];
  for(const F of endFacades) {
    mouldings(out,F,-7.48,7.22,false);
    if(detail===0)continue;
    for(const u of [-4.8,0,4.8])opening(out,F,u,1.17,1.61,2.57,{
      head:'round',glass:shadow,frame:pale,frameSlot:'pale',frameWidth:detail===2?.16:0,
    });
  }
  wing(out,detail,left,false);
  wing(out,detail,right,true);
  pitched(out,[5.16,-27.85,-2.84,-7.84,7.58],[8.01,-19.51,-3.34,-.50,.16],roof);
  pitched(out,[5.16,2.44,30.65,-7.84,7.58],[7.98,2.90,22.08,-.50,.16],roof);
  pitched(out,[5.08,-6.35,6.14,-7.78,4.74],[7.86,-.83,.48,-4.33,1.34],copperDark);
  portico(out,detail);
  tower(out,detail);
  if(detail>0) {
    for(const x of [-24.23,26.63]){
      abox(out,'brick',[x-.46,5.47,-.63],[x+.46,7.52,.18],darkBrick);
      abox(out,'pale',[x-.51,7.43,-.69],[x+.51,7.60,.22],cream);
    }
    if(detail===2)lathe(out,'metal',[-.20,-.06],[[13.76,.072,.072],[14.03,.065,.065],[14.09,.013,.013]],8,copperDark);
  }
}

export const buildSkyline=out=>build(out,0);
export const buildDistrict=out=>build(out,1);
export const buildMaster=out=>build(out,2);
