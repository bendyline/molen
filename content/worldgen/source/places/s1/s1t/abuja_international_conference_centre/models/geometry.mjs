import approachFit from './approach-fit.json' with { type: 'json' };
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.86, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.48, metallic: 0.28 },
  fascia: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.18 },
  glass: {
    localRef: 'palette:#4d6977', name: 'blue-gray arrival glazing', slot: 'window',
    roughness: 0.28, metallic: 0.19, baseColorFactor: [0.27,0.39,0.46,1],
  },
  columns: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.07 },
  paving: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
};
const C = {
  wall: [0.79, 0.73, 0.60],
  wing: [0.69, 0.65, 0.57],
  roof: [0.53, 0.59, 0.60],
  edge: [0.64, 0.68, 0.67],
  shadow: [0.27, 0.30, 0.29],
  glass: [0.23, 0.37, 0.40],
  glassLight: [0.34, 0.46, 0.47],
  red: [0.54, 0.12, 0.09],
  paving: [0.62, 0.58, 0.51],
};
const threshold = 1.42;
const foundation = -4.4;
const halfWidth = 35.72;
const roofRuns = [
  { z: -78.55, ridge: 10.8, edge: 7.65 },
  { z: -67.5, ridge: 13.8, edge: 8.45 },
  { z: -45.5, ridge: 16.8, edge: 9.4 },
  { z: -18.0, ridge: 17.25, edge: 10.15 },
  { z: 11.0, ridge: 16.55, edge: 9.7 },
  { z: 33.0, ridge: 15.25, edge: 8.95 },
  { z: 54.0, ridge: 15.82, edge: 9.15 },
  { z: 66.2, ridge: 16.65, edge: 9.45 },
  { z: 78.6, ridge: 16.18, edge: 7.8 },
];
function sheet(out, role, points, color) {
  quad(out, role, points, normalFor(points[0], points[1], points[2]), color);
}
function roofPoint(run, across, down = 0) {
  const bow = 1 - across * across;
  const nose = run.z === 78.6 ? 3.15 * (1 - bow) : 0;
  return [across * halfWidth, run.edge + bow * (run.ridge - run.edge) - down, run.z - nose];
}
function roofHeightAt(x, z) {
  const across = x / halfWidth;
  const projection = roofRuns.map((run) => roofPoint(run, across, 0.66));
  const segment = Math.max(1, projection.findIndex(([, , edge]) => edge >= z));
  const [, low, start] = projection[segment - 1];
  const [, high, end] = projection[segment];
  return low + (high - low) * (z - start) / (end - start);
}
function roof(out, detail) {
  const count = [6, 10, 16, 22][detail];
  const stations = detail === 0 ? roofRuns.filter((_, i) => ![1, 5].includes(i)) : roofRuns;
  for (let j = 1; j < stations.length; j++) {
    const last = stations[j - 1];
    const next = stations[j];
    for (let i = 0; i < count; i++) {
      const x0 = -1 + 2 * i / count;
      const x1 = -1 + 2 * (i + 1) / count;
      sheet(out, 'roof', [roofPoint(last,x0),roofPoint(next,x0),roofPoint(next,x1),roofPoint(last,x1)], C.roof);
      if (j === 1)
        sheet(out,'fascia',[roofPoint(last,x1),roofPoint(last,x0),roofPoint(last,x0,.64),roofPoint(last,x1,.64)],C.edge);
      if (j === stations.length - 1) {
        sheet(out,'fascia',[roofPoint(next,x0),roofPoint(next,x1),roofPoint(next,x1,.72),roofPoint(next,x0,.72)],C.edge);
        const soffit = (run, x) => roofPoint(run, x, .72);
        sheet(out,'fascia',[soffit(next,x0),soffit(last,x0),soffit(last,x1),soffit(next,x1)],C.shadow);
      }
      if (detail > 1 && i % (detail === 3 ? 1 : 2) === 0)
        tube(out,'fascia',roofPoint(last,x0,-.04),roofPoint(next,x0,-.04),.036,C.edge,4);
    }
    for (const x of [-1, 1]) {
      const a = roofPoint(last,x), b = roofPoint(next,x);
      const c = roofPoint(next,x,.64), d = roofPoint(last,x,.64);
      sheet(out,'fascia',x < 0?[a,b,c,d]:[b,a,d,c],C.edge);
    }
  }
}
function elevation(out, onFront, detail) {
  const z = onFront ? 70.35 : -77.9;
  const depth = onFront ? z + .13 : z - .13;
  const span = onFront ? 19.2 : 18.25;
  const segmentCount = [3, 8, 12, 16][detail];
  const high = onFront ? 10.5 : 7.25;
  for (let i = 0; i < segmentCount; i++) {
    const a = -span + i * 2 * span / segmentCount;
    const b = -span + (i + 1) * 2 * span / segmentCount;
    box(out,'glass',[a,threshold,z-.14],[b,high,z+.14],i%3===1?C.glassLight:C.glass);
    const fa = roofHeightAt(a,z);
    const fb = roofHeightAt(b,z);
    const upper = [[a,high,depth],[b,high,depth],[b,fb,depth],[a,fa,depth]];
    sheet(out,'glass',onFront ? upper : upper.toReversed(),C.glass);
    if (detail > 0)
      box(out,'fascia',[a-.055,threshold,depth-.08],[a+.055,high,depth+.08],C.edge);
  }
  for (const y of onFront ? [1.3,4.5,7.6,10.46] : [1.3,4.1,7.15]) {
    box(out,'fascia',[-span,y-.09,depth-.10],[span,y+.09,depth+.10],C.shadow);
  }
  if (onFront && detail > 0) {
    for (const x of [-12,-6,0,6,12]) {
      box(out,'fascia',[x-1.46,threshold,depth-.11],[x+1.46,threshold+.09,depth+.12],C.edge);
      for (const u of [x-1.42,x,x+1.42])
        box(out,'fascia',[u-.048,threshold,depth-.09],[u+.048,3.93,depth+.12],C.edge);
      box(out,'fascia',[x-1.46,3.87,depth-.09],[x+1.46,3.98,depth+.12],C.edge);
    }
  }
}
function stairs(out, detail) {
  const { frontStairToe, frontStairToeZ, arrivalWalkX, arrivalWalk } = approachFit;
  const start = 72.2;
  box(out,'paving',[-18.8,foundation,64.8],[18.8,threshold,start+.025],C.paving);
  const stationCount = detail === 0 ? 3 : detail === 1 ? 5 : 8;
  const profile = detail < 2 ? frontStairToe.filter((_,i)=>i%2===0) : frontStairToe;
  for (let tread = 0; tread < stationCount; tread++) {
    const z0 = start + (frontStairToeZ-start)*tread/stationCount;
    const z1 = start + (frontStairToeZ-start)*(tread+1)/stationCount;
    const cut = (marker,i) => threshold + (marker.localTop-threshold)*(i+1)/stationCount;
    for (let j = 1; j < profile.length; j++) {
      const left = profile[j-1];
      const right = profile[j];
      const a = cut(left,tread), b = cut(right,tread);
      sheet(out,'paving',[[left.x,a,z0],[left.x,a,z1],[right.x,b,z1],[right.x,b,z0]],C.paving);
      const lipA = tread === stationCount-1 ? foundation : cut(left,tread+1);
      const lipB = tread === stationCount-1 ? foundation : cut(right,tread+1);
      sheet(out,'paving',[[left.x,lipA,z1],[right.x,lipB,z1],[right.x,b,z1],[left.x,a,z1]],C.paving);
    }
    for (const [side,sign] of [[profile[0],-1],[profile.at(-1),1]]) {
      const height = cut(side,tread);
      const panel = [[side.x,foundation,z0],[side.x,foundation,z1],[side.x,height,z1],[side.x,height,z0]];
      sheet(out,'paving',sign < 0 ? panel : panel.toReversed(),C.paving);
    }
  }
  for (let i=1;i<arrivalWalk.length;i++){
    const previous=arrivalWalk[i-1];
    const next=arrivalWalk[i];
    for(let j=1;j<arrivalWalkX.length;j++){
      const a=arrivalWalkX[j-1], b=arrivalWalkX[j];
      const top=[[a,previous.localTop[j-1],previous.z],[a,next.localTop[j-1],next.z],
        [b,next.localTop[j],next.z],[b,previous.localTop[j],previous.z]];
      sheet(out,'paving',top,C.paving);
    }
  }
}
function body(out, detail) {
  box(out,'wall',[-34.68,foundation,-77.91],[34.68,7.1,63.5],C.wall);
  box(out,'wall',[-19.4,foundation,62.95],[34.68,7.3,68.75],C.wall);
  box(out,'wall',[-19.3,foundation,68.4],[19.3,10.4,70.26],C.wing);
  box(out,'wall',[19.24,foundation,65.75],[34.68,7.28,70.38],C.wing);
  for (const x of [-34.72,34.72]) {
    for(let i=1;i<roofRuns.length-1;i++){
      const start=Math.max(-77.91,roofRuns[i-1].z), end=Math.min(63.5,roofRuns[i].z);
      const side=[[x,7.07,start],[x,7.07,end],[x,roofHeightAt(x,end),end],[x,roofHeightAt(x,start),start]];
      sheet(out,'wall',x<0 ? side : side.toReversed(),C.wing);
    }
    box(out,'fascia',[x-.12,7.06,-77.91],[x+.12,7.46,63.48],C.edge);
    if (detail) {
      const modules=detail===1?9:16;
      for (let i=0;i<modules;i++) {
        const z=-72+i*128/modules;
        const span=detail===1?6:4.6;
        box(out,'glass',[x-.14,2.55,z],[x+.14,5.33,z+span],i%2?C.glass:C.glassLight);
        box(out,'fascia',[x-.18,2.51,z],[x+.18,2.65,z+span],C.edge);
        if(detail>1)
          box(out,'fascia',[x-.19,2.6,z+span*.52],[x+.19,5.33,z+span*.52+.07],C.edge);
      }
    }
  }
  for (const x of [-13.85,-7.8,7.8,13.85]) {
    const rowY = roofHeightAt(x,73.1);
    const radius = detail===0?.54:.46;
    tube(out,'columns',[x,1.02,73.1],[x, rowY,73.1],radius,C.red,detail===0?4:8);
    if (detail>1) {
      tube(out,'columns',[x-.25,1.16,72.38],[x+.46,roofHeightAt(x+.46,72.38),72.38],.24,C.red,7);
      box(out,'paving',[x-.66,.96,72.46],[x+.66,1.19,73.76],C.paving);
    }
  }
  stairs(out,detail);
  elevation(out,true,detail);
  elevation(out,false,detail);
  roof(out,detail);
}
export const buildSkyline = outward(function buildSkyline(out){body(out,0);}, { grade: -4 });
export const buildDistrict = outward(function buildDistrict(out){body(out,1);}, { grade: -4 });
export const buildStreet = outward(function buildStreet(out){body(out,2);}, { grade: -4 });
export const buildCloseup = outward(function buildCloseup(out){body(out,3);}, { grade: -4 });
