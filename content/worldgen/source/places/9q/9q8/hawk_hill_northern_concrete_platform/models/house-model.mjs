/** Approximate exposed FA784 generator pad and FA785 fuel pad at Hawk Hill. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const P=JSON.parse(fs.readFileSync(new URL('../plan-controls.json',import.meta.url)));
export const surfaces={
  concrete:{slot:'wall',graph:'concrete_plain',roughness:.98,metallic:0},
  deck:{slot:'roof',graph:'concrete_plain',roughness:.96,metallic:0},
};
const colors={concrete:rgb('8c9690'),deck:rgb('b7b9af')};

function face(out,surface,points,desired){
  let normal=normalFor(...points);
  if(normal.reduce((sum,v,i)=>sum+v*desired[i],0)<0){
    points=[...points].reverse();
    normal=normalFor(...points);
  }
  out.addConvexPolygon(surface,'palette:#ffffff',points,normal,
    ([x,y,z])=>Math.abs(normal[1])>.6?[x,z]:[x+z,y],colors[surface]);
}

function vertices(ring,height){
  return ring.map(([x,z])=>[x,height,z]);
}

function walls(out,surface,lower,upper){
  const [cx,cz]=lower.reduce(([x,z],[u,,v])=>[x+u/lower.length,z+v/lower.length],[0,0]);
  for(let i=0;i<lower.length;i++){
    const j=(i+1)%lower.length;
    const [x,,z]=lower[i], [u,,v]=lower[j];
    const outward=[(x+u)/2-cx,0,(z+v)/2-cz];
    face(out,surface,[lower[i],lower[j],upper[j],upper[i]],outward);
  }
}

function inward(ring,width){
  const center=ring.reduce(([cx,cz],[x,z])=>[cx+x/ring.length,cz+z/ring.length],[0,0]);
  return ring.map(([x,z])=>{
    const dx=center[0]-x,dz=center[1]-z;
    const normalize=width/Math.hypot(dx,dz);
    return [x+normalize*dx,z+normalize*dz];
  });
}

function drawPad(out,part,lod){
  const {ring,top,bottom,plinth}=part;
  const beveled=lod>=part.bevelAtLod;
  const base=vertices(ring,bottom);
  const shoulder=vertices(ring,top-(beveled?part.bevelMeters:0));
  const deck=vertices(beveled?inward(ring,part.bevelMeters):ring,top);
  walls(out,'concrete',base,shoulder);
  face(out,'concrete',base,[0,-1,0]);
  if(beveled) walls(out,'deck',shoulder,deck);
  if(!plinth){
    face(out,'deck',deck,[0,1,0]);
    return;
  }
  const mountingBase=vertices(plinth.ring,top);
  for(let i=0;i<deck.length;i++){
    const j=(i+1)%deck.length;
    face(out,'deck',[deck[i],deck[j],mountingBase[j],mountingBase[i]],[0,1,0]);
  }
  const detailed=lod===3;
  const rim=vertices(plinth.ring,plinth.top-(detailed?plinth.bevelMeters:0));
  const cap=vertices(detailed?inward(plinth.ring,plinth.bevelMeters):plinth.ring,plinth.top);
  walls(out,'concrete',mountingBase,rim);
  if(detailed) walls(out,'deck',rim,cap);
  face(out,'deck',cap,[0,1,0]);
}

export const componentEvidence=[];
export function buildHouse(out,_frame,lod=3){
  for(const part of P.parts) drawPad(out,part,lod);
  componentEvidence.push({lod,pads:P.parts.map(({identity})=>identity),separateClosedSlabs:true,
    mountingBlocks:1,exactHistoricMeasure:false,terrainGeometryIncluded:false});
}
export const houseSkyline=(out,frame)=>buildHouse(out,frame,0);
export const houseDistrict=(out,frame)=>buildHouse(out,frame,1);
export const houseStreet=(out,frame)=>buildHouse(out,frame,2);
export const houseCloseup=(out,frame)=>buildHouse(out,frame,3);

const module='content/worldgen/source/places/9q/9q8/hawk_hill_northern_concrete_platform/models/house-model.mjs';
const camera=[9,6,10],lookAt=[0,0,0];
export const houseModel={
  id:P.model,key:P.model,cell:P.cell,title:P.title,recipe:'house-model.mjs',surfaces,build:buildHouse,
  category:'landmark',quality:'medium-fi-exterior',reviewStatus:'review-in-qa.json',
  geographicStatus:'active-geographic-preview',orientationPolicy:'approximate-visualization',
  progressLedger:'qualla-002.PROGRESS.md',brief:P.limitations.join(' '),camera,lookAt,
  portableGroundY:-.45,
  mediumFiContext:{scale:1,groundY:0,terrain:{descriptor:'terrain-review.terrain.json',heightmap:'terrain-review.height.png'}},
  embeddedCanonicalGraphs:['concrete_plain'],
  qaCameras:[
    {name:'two-pad-gap-and-generator-mount',position:camera,lookAt},
    {name:'opposite-pad-edges-and-mount',position:[-8,5,-10],lookAt},
  ],
  qaLodCameras:['skyline','district','street','closeup'].map((reviewLod)=>({
    name:'separate-pair-'+reviewLod,position:camera,lookAt,reviewLod,
  })),
  runtimeLodOverlay:{
    module,level:'skyline',export:'houseSkyline',errorMeters:.12,surfaces,
    authoredLevels:{
      district:{export:'houseDistrict',errorMeters:.08,surfaces},
      street:{export:'houseStreet',errorMeters:.04,surfaces},
      closeup:{export:'houseCloseup',errorMeters:.02,surfaces},
    },
  },
  limitations:P.limitations,
  sourceLicense:'Original concrete mesh under repository license. NPS credited public domain photographs, attributed source plan, public USDA NAIP and USGS 3DEP, and ODbL OpenStreetMap route context.',
};
