import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import { extrude, ribbon } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  stone: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.87, metallic: 0 },
  trimmedStone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.79, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.25 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.89, metallic: 0 },
  modern: { graph: 'metal_standing_seam', slot: 'wall', roughness: 0.66, metallic: 0.28 },
  aluminum: { graph: 'metal_stainless', slot: 'trim', roughness: 0.58, metallic: 0.29 },
  water: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.3, metallic: 0.16 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.22 },
};
const stone = [0.78, 0.74, 0.63];
const trim = [0.88, 0.84, 0.72];
const plinth = [0.47, 0.44, 0.4];
const roof = [0.6, 0.56, 0.48];
const concrete = [0.61, 0.59, 0.53];
const dark = [0.31, 0.3, 0.26];
const metal = [0.65, 0.64, 0.57];
const aluminum = [0.58, 0.6, 0.58];
const glass = [0.2, 0.29, 0.27];
const mainFloor = (451.5 - 442) * 0.3048;
const center = -3.05;

// Retained principal walls, sectioned at the historical wings and park addition.
export const fittedPlans = {
  north: [[-39.15,-4.3103],[-38.4717,-4.3134],[-38.4825,-6.65],[-11.95,-6.65],[-11.95,19.5799],[-12.0967,19.58],[-35.0874,19.58],[-35.3923,19.4293],[-35.8374,19.58],[-38.9763,19.58],[-38.8508,10.9864],[-39.15,10.9807]],
  south: [[5.85,-4.81],[26.2306,-4.81],[26.2294,-4.4328],[25.7795,-4.4307],[25.7132,0.699],[27.9629,0.6886],[28.0066,10.1372],[32.8668,10.2947],[32.9097,19.58],[30.4855,19.58],[29.7568,18.858],[29.1265,18.7709],[28.3247,19.58],[26.1883,19.58],[26.2485,19.1442],[5.85,19.1635]],
  entry: [[-12.01,-9.2191],[-9.7881,-9.2155],[-9.6707,-12.46],[5.91,-12.46],[5.91,19.1635],[1.7717,19.1674],[-0.9237,20.0797],[-3.8016,20.453],[-9.205,19.5781],[-12.01,19.5799]],
  northRear: [[-38.4,-9.25],[-30.8151,-9.25],[-9.7881,-9.2155],[-9.7869,-9.25],[-9.72,-9.25],[-9.72,4.3],[-38.4,4.3]],
  centralRear: [[-9.68,-12.2026],[-9.6287,-13.62],[6.2,-13.62],[6.2,0.1],[-9.68,0.1]],
  galleryBase: [[0.06,-27.45],[9.0339,-27.45],[9.0258,-27.3002],[25.95,-27.2904],[25.95,-4.4315],[25.7795,-4.4307],[25.7513,-2.25],[0.06,-2.25]],
  modernWall: [[0.12,-27.36],[9.029,-27.36],[9.0258,-27.3002],[26.2,-27.2903],[26.2,-11.2],[0.12,-11.2]],
  modernRoof: [[-0.17,-21.0002],[-0.1611,-27.56],[9.0399,-27.56],[9.0258,-27.3002],[26.3036,-27.2902],[26.2508,-11.02],[-0.17,-11.02]],
};

function masonry(out, plan, y, high) {
  extrude(out,'plinth',plan,y,mainFloor,plinth,{bottom:true});
  extrude(out,'stone',plan,mainFloor,high-.57,stone);
  extrude(out,'trimmedStone',plan,high-.57,high-.27,trim);
  extrude(out,'roof',plan,high-.28,high,roof);
}

function frontAt(plan, x) {
  let front=-Infinity;
  for(let i=0;i<plan.length;i++){
    const [a,b]=plan[i],[c,d]=plan[(i+1)%plan.length];
    if(Math.abs(c-a)<1e-8) {
      if(Math.abs(x-a)<1e-8)front=Math.max(front,b,d);
    }else if(x>=Math.min(a,c)-1e-8&&x<=Math.max(a,c)+1e-8){
      front=Math.max(front,b+(d-b)*(x-a)/(c-a));
    }
  }
  if(!Number.isFinite(front))throw new Error('Historic front misses a facade section');
  return front;
}

function fascia(out,plan,x0,x1,y0,y1,offset,slot,color) {
  const xs=[...new Set([x0,...plan.map(([x])=>x).filter(x=>x>x0&&x<x1),x1])].sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i];
    const z=frontAt(plan,a)+offset,Z=frontAt(plan,b)+offset;
    const points=[[a,y0,z],[b,y0,Z],[b,y1,Z],[a,y1,z]];
    quad(out,slot,points,normalFor(...points.slice(0,3)),color);
  }
}

function glassWall(out, x0, x1, y0, y1, z, sign, count, detail, tint = glass) {
  const points = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  quad(out, 'glass', sign > 0 ? points : points.reverse(), [0, 0, sign], tint);
  if (detail === 0) return;
  for (let i = 1; i < count; i++) {
    const x = x0 + (i / count) * (x1 - x0);
    beam(
      out,
      'aluminum',
      [x, y0, z + sign * 0.06],
      [x, y1, z + sign * 0.06],
      0.075,
      0.081,
      aluminum,
    );
  }
  if (detail === 2) {
    const y = y0 + (y1 - y0) * 0.6;
    beam(out, 'aluminum', [x0, y, z + sign * 0.06], [x1, y, z + sign * 0.06], 0.08, 0.07, aluminum);
  }
}

function frontWing(out, sign, detail) {
  const end = sign < 0 ? -39.15 : 32.92;
  const plan=sign<0?fittedPlans.north:fittedPlans.south;
  masonry(out,plan,-3.83,9.65);
  if (detail > 0) {
    for(const y of [mainFloor+.42,5.66,6.17,8.1,8.28])
      ribbon(out,'trimmedStone',plan,y,y+.057,trim,{offset:.059,inset:.015,minLength:.45});
    const x = end - sign * 3.63;
    const z = frontAt(plan,x) + .91;
    for (let i = -4; i < 5; i++) {
      const ribX = x + i * 0.36;
      const protrusion = 0.2 + i * i * 0.01;
      const ribZ=frontAt(plan,ribX);
      box(
        out,
        'trimmedStone',
        [ribX - 0.11, mainFloor, ribZ-.05],
        [ribX + 0.1, 8.68, ribZ + protrusion],
        trim,
      );
    }
    profile(
      out,
      [
        [mainFloor - 0.18, 2.08, 1.11],
        [mainFloor + 0.35, 2.03, 1.08, 'plinth', plinth],
      ],
      detail === 2 ? 18 : 9,
      [x, z],
    );
    profile(
      out,
      [
        [mainFloor + 0.34, 1.91, 0.98],
        [mainFloor + 0.36, 1.91, 0.98, 'water', [0.24, 0.35, 0.3]],
      ],
      detail === 2 ? 18 : 9,
      [x, z],
    );
  }
}

function entrance(out, detail) {
  const plan=fittedPlans.entry;
  masonry(out,plan,-3.9,9.65+10*.3048);
  const features=detail===0?[0]:[-4.69,0,4.69];
  for(const u of features){
    const x=center+u,w=detail===0?5.85:1.93;
    fascia(out,plan,x-w-.27,x+w+.27,mainFloor,9.76,.041,'trimmedStone',trim);
    fascia(out,plan,x-w,x+w,mainFloor,9.39,.076,'glass',[.14,.22,.23]);
    if(detail===0)continue;
    fascia(out,plan,x-w,x+w,5.57,5.72,.111,'aluminum',aluminum);
    for(let i=0;i<=5;i++){
      const q=x-w+2*w*i/5,z=frontAt(plan,q)+.12;
      beam(out,'aluminum',[q,mainFloor+.05,z],[q,9.39,z],.077,.086,aluminum);
    }
    for(const off of [-w-.15,w+.15]){
      const q=x+off,z=frontAt(plan,q)+.104;
      beam(out,'trimmedStone',[q,mainFloor+.21,z],[q,9.68,z],.14,.16,trim);
    }
  }
  flights(out,detail);
  if (detail === 2)
    for (let i = 0; i < 13; i++) {
      const x = center - 7.21 + i * 1.2;
      const z=frontAt(plan,x);
      box(out,'trimmedStone',[x,10.14,z-.035],[x+.47,10.44,z+.116],trim);
    }
}

const forecourtSteps = [
 [-13.42,1.80],[-10.25,1.845],[-7.08,2.02],[-6.22,2.044],[-3.05,2.049],
 [.12,1.954],[.98,1.91],[4.15,1.818],[7.32,1.77],
];
const plazaRows = [
  [23.89,[[-6.4,1.965],[-3.4,2.007],[-.4,1.898]]],
  [25.00,[[-6.4,1.954],[-3.4,2.030],[-.4,1.600]]],
  [27.45,[[-6.4,2.030],[-3.4,2.086],[-.4,1.654]]],
  [28.85,[[-6.4,2.064],[-3.4,2.118],[-.4,1.686]]],
  [30.00,[[-6.1,2.011],[-3.4,2.148],[-.8,1.943]]],
  [30.84,[[-5.94,2.075],[-3.4,2.170],[-.96,1.976]]],
];

function firstTread(x) {
  const i=forecourtSteps.findIndex(([edge])=>edge>=x-1e-6);
  if(i<=0)return forecourtSteps[i===0?0:forecourtSteps.length-1][1];
  const [a,y]=forecourtSteps[i-1],[b,Y]=forecourtSteps[i];
  return y+(Y-y)*Math.max(0,Math.min(1,(x-a)/(b-a)));
}

function flights(out,detail) {
  const groups=detail===0?[[-13.42,center,7.32]]:[[-13.42,-10.25,-7.08],[-6.22,-3.05,.12],[.98,4.15,7.32]];
  const steps=detail===0?4:7;
  for(let i=0;i<steps;i++){
    const nose=23.89-3.72*i/steps;
    const inside=i===steps-1?19.54:nose-3.72/steps;
    for(const [left,mid,right] of groups)for(const [x0,x1] of [[left,mid],[mid,right]]){
      const ring=[[x0,inside],[x0,nose],[x1,nose],[x1,inside]];
      const skirt=ring.map(([x,z])=>[x,-3.15,z]);
      const step=ring.map(([x,z])=>{
        const y=firstTread(x);
        return [x,y+(mainFloor-y)*i/(steps-1),z];
      });
      loft(out,'plinth',[skirt,step],i%2?concrete:trim);
    }
  }
}

function approachPaving(out,detail) {
  const rows=detail===0?plazaRows.filter((_,i)=>i===0||i===3||i===5):plazaRows;
  for(let i=1;i<rows.length;i++){
    const [z,a]=rows[i-1],[Z,b]=rows[i];
    for(const j of [0,1]){
      const ring=[[a[j][0],a[j][1],z],[b[j][0],b[j][1],Z],
        [b[j+1][0],b[j+1][1],Z],[a[j+1][0],a[j+1][1],z]];
      const floor=ring.map(([x,,z])=>[x,-1.2,z]);
      loft(out,'plinth',[floor,ring],i%2?concrete:[.65,.63,.565]);
    }
  }
}

function parkGallery(out, detail) {
  masonry(out,fittedPlans.northRear,-4.21,9.24);
  masonry(out,fittedPlans.centralRear,-4.21,9.64);
  extrude(out,'plinth',fittedPlans.galleryBase,-5.1,-1.37,plinth,{bottom:true});
  extrude(out,'modern',fittedPlans.modernWall,-1.37,6.59,metal);
  extrude(out,'roof',fittedPlans.modernRoof,6.59,6.93,roof);
  const linkZ = -14.13;
  box(out, 'roof', [-0.1, 7.48, linkZ], [8.47, 7.81, -6.23], roof);
  glassWall(out, -0.04, 8.24, -1.15, 7.46, -27.49, -1, 7, detail, [0.24, 0.36, 0.37]);
  glassWall(out, 9.44, 25.8, -0.91, 1.69, -27.43, -1, 10, detail);
  if (detail > 0) {
    const x = 26.24;
    const pane = [
      [x, -1.17, -26.94],
      [x, -1.17, -12.0],
      [x, 6.42, -12.0],
      [x, 6.42, -26.94],
    ].reverse();
    quad(out, 'glass', pane, normalFor(...pane.slice(0, 3)), glass);
    if (detail === 2)
      for (let i = 0; i < 12; i++) {
        const z = -26.55 + i * 1.22;
        beam(out, 'steel', [x + 0.03, -1.11, z], [x + 0.03, 6.42, z], 0.07, 0.08, dark);
      }
  }
}

function build(sink, detail) {
  const out=withFootprintCaps(sink);
  frontWing(out, -1, detail);
  frontWing(out, 1, detail);
  entrance(out, detail);
  approachPaving(out,detail);
  parkGallery(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
