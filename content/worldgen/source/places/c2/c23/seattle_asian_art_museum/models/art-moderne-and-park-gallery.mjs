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

import { extrude, quad4, ribbon, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  stone: { graph: 'stone_sandstone', slot: 'wall', roughness: 0.87, metallic: 0 },
  trimmedStone: { graph: 'stone_sandstone', slot: 'trim', roughness: 0.79, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },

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
  const plan = fittedPlans.entry;
  const recess = 0.46;
  const head = 9.39;
  const high = 9.65 + 10 * 0.3048;
  const portalStone = [0.82, 0.796, 0.77];
  const ruledStone = [0.88, 0.857, 0.829];
  const grille = [0.73, 0.76, 0.77];
  const panes = [0.18, 0.251, 0.285];
  const openings = [-4.69, 0, 4.69].map((offset) => [center + offset - 1.93, center + offset + 1.93]);

  // Follow the surveyed facade, then step inward at each portal's two stone reveals.
  const frontXs = [...new Set([...plan.slice(4).map(([x]) => x), ...openings.flat()])].sort((a, b) => b - a);
  const recessedPlan = [...plan.slice(0, 4)];
  for (const x of frontXs) {
    const z = frontAt(plan, x);
    const right = openings.some(([, end]) => x === end);
    const left = openings.some(([start]) => x === start);
    const inside = openings.some(([start, end]) => x > start && x < end);
    if (right) recessedPlan.push([x, z]);
    recessedPlan.push([x, z - (inside || right || left ? recess : 0)]);
    if (left) recessedPlan.push([x, z]);
  }

  extrude(out, 'plinth', plan, -3.9, mainFloor, plinth, { bottom: true });
  const entryFacing = {
    addCap: (...args) => out.addCap(...args),
    addQuad(slot, ref, points, normal, uvs, color) {
      const portalFace = points.every((point) => point[2] >= 18.6);
      const shade = portalFace ? (slot === 'stone' ? portalStone : ruledStone) : color;
      out.addQuad(slot, ref, points, normal, uvs, shade);
    },
  };
  extrude(entryFacing, 'stone', recessedPlan, mainFloor, head, stone, { top: false });
  extrude(entryFacing, 'stone', plan, head, high - 0.57, stone);
  extrude(entryFacing, 'trimmedStone', plan, high - 0.57, high - 0.27, trim);
  extrude(out, 'roof', plan, high - 0.28, high, roof);

  for (const [start, end] of openings) {
    const ribs = [start, ...frontXs.filter((x) => x > start && x < end).reverse(), end];
    for (let i = 1; i < ribs.length; i++) {
      const left = ribs[i - 1];
      const right = ribs[i];
      const a = frontAt(plan, left);
      const b = frontAt(plan, right);
      const soffit = [[left, head, a - recess], [right, head, b - recess], [right, head, b], [left, head, a]];
      quad(out, 'trimmedStone', soffit, normalFor(...soffit.slice(0, 3)), ruledStone);
    }

    fascia(out, plan, start, end, mainFloor + 0.018, head - 0.015, -recess + 0.024, 'glass', panes);
    if (detail === 0) continue;
    const point = (x, y) => [x, y, frontAt(plan, x) - recess + 0.104];
    const centerX = (start + end) / 2;
    const width = end - start;
    for (const offset of [-0.38, -0.25, 0.25, 0.38]) {
      const x = centerX + offset * width;
      beam(out, 'aluminum', point(x, mainFloor + 0.08), point(x, head - 0.08), 0.066, 0.065, grille);
    }
    const rows = detail === 2 ? [[3.7, 6.27], [6.34, 8.91]] : [[3.87, 8.8]];
    for (const [low, top] of rows) {
      const mid = (low + top) / 2;
      const path = [point(centerX, low), point(centerX - width * 0.205, mid),
        point(centerX, top), point(centerX + width * 0.205, mid), point(centerX, low)];
      for (let i = 1; i < path.length; i++) {
        beam(out, 'aluminum', path[i - 1], path[i], 0.057, 0.064, grille);
      }
    }
    fascia(out, plan, start, end, 5.57, 5.67, -recess + 0.079, 'aluminum', grille);
  }

  flights(out, detail);
  if (detail === 2) {
    for (let i = 0; i < 13; i++) {
      const x = center - 7.21 + i * 1.2;
      const z = frontAt(plan, x);
      box(out, 'trimmedStone', [x, 10.14, z - 0.035], [x + 0.47, 10.44, z + 0.116], ruledStone);
    }
  }
}

const forecourtSteps = [
 [-13.42,1.80],[-10.25,1.845],[-7.08,2.02],[-6.22,2.044],[-3.05,2.049],
 [.12,1.954],[.98,1.91],[4.15,1.818],[7.32,1.77],
];

function firstTread(x) {
  const i=forecourtSteps.findIndex(([edge])=>edge>=x-1e-6);
  if(i<=0)return forecourtSteps[i===0?0:forecourtSteps.length-1][1];
  const [a,y]=forecourtSteps[i-1],[b,Y]=forecourtSteps[i];
  return y+(Y-y)*Math.max(0,Math.min(1,(x-a)/(b-a)));
}

function flights(out, detail) {
  const groups = [[-13.42, -10.25, -7.08], [0.98, 4.15, 7.32]];
  const steps = detail === 0 ? 2 : 7;
  for (let i = 0; i < steps; i++) {
    const nose = 23.89 - 3.72 * i / steps;
    const inside = i === steps - 1 ? 19.54 : nose - 3.72 / steps;
    for (const [left, mid, right] of groups) {
      for (const [x0, x1] of [[left, mid], [mid, right]]) {
        const ring = [[x0, inside], [x0, nose], [x1, nose], [x1, inside]];
        const skirt = ring.map(([x, z]) => [x, -3.15, z]);
        const step = ring.map(([x, z]) => {
          const y = firstTread(x);
          return [x, y + (mainFloor - y) * i / (steps - 1), z];
        });
        loft(out, 'plinth', [skirt, step], i % 2 ? concrete : trim);
      }
    }
  }
}

function approachPaving(out, detail) {
  // OSM records the five west stairs before the shared landing, where both side walks meet.
  // Relative heights follow the USGS profile, tied to the preserved model's doorway.
  const toe = { x: -3.33, y: 1.953, z: 30.84 };
  const stairTop = { x: -3.50, y: 2.680, z: 26.61 };
  const sideJoin = { x: -3.59, y: 2.825, z: 23.05 };
  const door = { x: -3.73, y: mainFloor, z: 20.45 };
  const inside = { x: -3.73, y: mainFloor, z: 19.8 };
  const half = 2.91;
  function connect(a, b, lowerTread) {
    const ring = [
      [b.x - half, b.y, b.z], [a.x - half, a.y, a.z],
      [a.x + half, a.y, a.z], [b.x + half, b.y, b.z],
    ];
    const base = ring.map(([x, , z]) => [x, -3.15, z]);
    if (detail && lowerTread !== undefined) {
      // Keep each mapped tread and ease its front edge for the walking capsule.
      const [farLeft, nearLeft, nearRight, farRight] = ring;
      const [footFarLeft, footNearLeft, footNearRight, footFarRight] = base;
      const fraction = 0.14 / (a.z - b.z);
      const crest = (near, far) => [near[0] + (far[0] - near[0]) * fraction, b.y, a.z - 0.14];
      const left = crest(nearLeft, farLeft);
      const right = crest(nearRight, farRight);
      const toe = ([x, , z]) => [x, lowerTread + 0.045, z];
      const lowLeft = toe(nearLeft);
      const lowRight = toe(nearRight);
      quad4(out, 'plinth', left, right, farRight, farLeft, concrete);
      quad4(out, 'plinth', lowLeft, lowRight, right, left, concrete);
      quad4(out, 'plinth', footNearLeft, footNearRight, lowRight, lowLeft, concrete);
      quad4(out, 'plinth', farLeft, footFarLeft, footNearLeft, lowLeft, concrete);
      tri(out, 'plinth', farLeft, lowLeft, left, concrete);
      quad4(out, 'plinth', lowRight, footNearRight, footFarRight, farRight, concrete);
      tri(out, 'plinth', lowRight, farRight, right, concrete);
      quad4(out, 'plinth', footFarLeft, farLeft, farRight, footFarRight, concrete);
      quad4(out, 'plinth', footNearLeft, footFarLeft, footFarRight, footNearRight, concrete);
      return;
    }
    loft(out, 'plinth', [base, ring], concrete);
  }
  for (let step = 0; step < 5; step++) {
    const p = step / 5;
    const q = (step + 1) / 5;
    const y = toe.y * (1 - q) + stairTop.y * q;
    connect(
      { x: toe.x * (1 - p) + stairTop.x * p, y, z: toe.z * (1 - p) + stairTop.z * p },
      { x: toe.x * (1 - q) + stairTop.x * q, y, z: toe.z * (1 - q) + stairTop.z * q },
      toe.y * (1 - p) + stairTop.y * p,
    );
  }
  connect(stairTop, sideJoin);
  connect(sideJoin, door);
  connect(door, inside);

  // Vary the two mapped park-side connections independently using the USGS sill-relative profile.
  const sidePaving = [[[-19.20712,2.7416,22.31007],[-19.20712,2.7416,24.11007],[-6.47725,2.78834,23.95],[-6.5,2.825,23.05],[-6.54846,2.84944,22.15]],[[-0.72846,2.84944,22.15],[-0.68,2.825,23.05],[-0.65725,2.78834,23.95],[12.80908,2.7506,23.77452],[12.80908,2.7506,21.97452]]];
  // Start the south fan at the outer corner, where it sees the whole cap.
  sidePaving[1].unshift(sidePaving[1].pop());
  for (const ramp of sidePaving) {
    const underside = ramp.map(([x, y, z]) => [x, y - 0.24, z]);
    loft(out, 'plinth', [underside, ramp], concrete);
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
  glassWall(out, -0.04, 8.24, -1.15, 6.58, -27.49, -1, 7, detail, [0.24, 0.36, 0.37]);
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
        beam(out, 'aluminum', [x + 0.03, -1.11, z], [x + 0.03, 6.42, z], 0.07, 0.08, dark);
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
