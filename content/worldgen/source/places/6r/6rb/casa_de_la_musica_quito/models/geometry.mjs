import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

import site from './site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  plinth: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  body: { graph: 'plaster_lime', slot: 'wall', roughness: 0.87, metallic: 0 },
  brick: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.79, metallic: 0.19 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.35, metallic: 0.15 },
};
const gray = [0.69, 0.68, 0.62];
const pale = [0.88, 0.85, 0.77];
const white = [0.91, 0.89, 0.82];
const warm = [0.56, 0.522, 0.49];
const tinted = [0.13, 0.19, 0.239];
const trim = [0.47, 0.52, 0.51];
const footprint = [
  [-44.51, -3.72],
  [-34.24, -7.97],
  [-36.68, -16.16],
  [-34.64, -16.78],
  [-34.88, -21.33],
  [-16.02, -22.4],
  [-0.67, -22.29],
  [6.69, -20.93],
  [21.66, -19.07],
  [39.47, -21.33],
  [44.51, 2.31],
  [24.29, 6.64],
  [12.37, 12.93],
  [4.66, 15.13],
  [-6.68, 18.47],
  [-25.5, 22.4],
  [-26.53, 19.09],
  [-29.21, 18.85],
  [-31.45, 8.27],
  [-42.09, 6.74],
];

function face(out, slot, p, shade) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), shade);
}

const at = (a,b,t) => [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

function entryRanges(a,b) {
  const bounds = [site.entry.x0,site.entry.x1].map(x=>(x-a[0])/(b[0]-a[0])).sort((u,v)=>u-v);
  return [[0,bounds[0]],[bounds[1],1]];
}

function addFoyerMullions(out, a, b, detail, bottom, point) {
  const count = Math.ceil(Math.hypot(a[0]-b[0], a[1]-b[1]) / (detail===2 ? 2.44 : 4.98));
  for (let j=0;j<count;j++) {
    const p=at(a,b,j/count);
    beam(out,'trim',point(p,bottom),point(p,9.1),.12,.14,trim);
  }
  const u=[a[0],a[1]+.027];
  const v=[b[0],b[1]+.027];
  face(out,'trim',[point(u,5.78),point(v,5.78),point(v,5.91),point(u,5.91)],trim);
}

function hillsideFoundation(out) {
  const p=site.foundation;
  for (const [i,a] of p.entries()) {
    const b=p[(i+1)%p.length];
    face(out,'plinth',[[a[0],a[2],a[1]],[a[0],.038,a[1]],[b[0],.038,b[1]],[b[0],b[2],b[1]]],gray);
  }
}

function publicStair(out, detail) {
  const e=site.entry;
  const xs = [e.x0, (e.x0 + e.x1) / 2, e.x1];
  const lead = [e.front[0], (e.front[0] + e.front[1]) / 2, e.front[1]];
  const point = (side, y, depth) => [xs[side], y, lead[side] - depth];
  let last = e.toeFoot;
  for (let j = 0; j < e.treads; j++) {
    const front = e.depth * j / e.treads;
    const back = e.depth * (j + 1) / e.treads + .015;
    const top = e.toe.map(y => y + (e.landing - y) * j / (e.treads - 1));
    for (let k = 0; k < 2; k++) {
      face(out, 'plinth', [point(k, top[k], back), point(k, top[k], front), point(k+1, top[k+1], front), point(k+1, top[k+1], back)], pale);
      face(out, 'plinth', [point(k, last[k], front), point(k+1, last[k+1], front), point(k+1, top[k+1], front), point(k, top[k], front)], gray);
    }
    for (const side of [0, 2]) {
      const floor = e.toeFoot[side];
      const wall = [point(side,floor,front),point(side,top[side],front),point(side,top[side],back),point(side,floor,back)];
      face(out, 'plinth', side===0 ? wall.reverse() : wall, gray);
    }
    last=top;
  }
  face(out, 'plinth', [point(0,e.landing,e.depth+.88),point(0,e.landing,e.depth-.03),point(2,e.landing,e.depth-.03),point(2,e.landing,e.depth+.88)], pale);
  const door=(side,h)=>point(side,h,e.depth+.87);
  // Close the soffit between the recessed doors and the glazed upper floor.
  face(out,'body',[door(0,e.jambTop),point(0,e.jambTop,-.03),point(2,e.jambTop,-.03),door(2,e.jambTop)],pale);
  face(out,'glass',[door(0,e.landing),door(2,e.landing),door(2,e.jambTop),door(0,e.jambTop)],tinted);
  for(const side of [0,2]){
    const reveal=[point(side,-.28,-.03),point(side,-.28,e.depth+.87),point(side,e.jambTop,e.depth+.87),point(side,e.jambTop,-.03)];
    face(out,'plinth',side===0?reveal:reveal.reverse(),gray);
    if(detail) beam(out,'trim',door(side,e.landing),door(side,e.jambTop),.125,.175,trim);
  }
  if(detail>1){
    for (const t of [.16,.33,.67,.84]){
      const x=e.x0+t*(e.x1-e.x0), z=e.front[0]+t*(e.front[1]-e.front[0])-e.depth-.829;
      beam(out,'trim',[x,e.landing,z],[x,e.jambTop,z],.112,.11,white);
    }
    const x=(e.x0+e.x1)/2,z=(e.front[0]+e.front[1])/2-e.depth-.862;
    beam(out,'trim',[x,e.landing,z],[x,e.jambTop,z],.14,.13,trim);
  }
}

function bottom(out, detail) {
  const area = footprint.reduce((sum, a, i) => {
    const b = footprint[(i + 1) % footprint.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  const ring = area > 0 ? [...footprint].reverse() : footprint;
  const w = (p, y) => [p[0], y, p[1]];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const front = Math.min(a[1], b[1]) > 1 && Math.max(a[0], b[0]) < 31;
    const entry = Math.min(a[0],b[0]) === -25.5 && Math.max(a[0],b[0]) === -6.68;
    const ranges = entry ? entryRanges(a, b) : [[0, 1]];
    for (const [from, to] of ranges) {
      const u = at(a, b, from);
      const v = at(a, b, to);
      face(out, 'plinth', [w(u, 0), w(v, 0), w(v, 2.32), w(u, 2.32)], gray);
      face(out, front ? 'glass' : 'brick', [w(u, 2.32), w(v, 2.32), w(v, 9.1), w(u, 9.1)], front ? tinted : warm);
      if (front && detail > 0) addFoyerMullions(out, u, v, detail, 2.31, w);
    }
    if (entry) {
      const u = at(a, b, ranges[0][1]);
      const v = at(a, b, ranges[1][0]);
      face(out, 'glass', [w(u,site.entry.jambTop), w(v,site.entry.jambTop), w(v,9.1), w(u,9.1)], tinted);
      if (detail > 0) addFoyerMullions(out, u, v, detail, site.entry.jambTop, w);
    }
    face(out, 'body', [w(a, 9.1), w(b, 9.1), w(b, 10.92), w(a, 10.92)], pale);
  }
  const idx = earcut(ring.flat(), [], 2);
  for (const y of [0, 10.92]) {
    for (let i = 0; i < idx.length; i += 3) {
      const pts = idx.slice(i, i + 3).map((ind) => w(ring[ind], y));
      if (normalFor(...pts)[1] > 0 !== y > 0) pts.reverse();
      out.addTriangle(
        'plinth',
        'palette:#ffffff',
        pts,
        [0, y > 0 ? 1 : -1, 0],
        [
          [0, 0],
          [1, 0],
          [0, 1],
        ],
        gray,
      );
    }
  }
}

function shell(out, detail, x0, x1, width, edge, high, edging) {
  const cols = [7, 13, 24][detail];
  const rows = [4, 8, 12][detail];
  const patch = (a, b, down = 0) => {
    const x = x0 + (x1 - x0) * a;
    const edgeZ = 9.45 - 5.37 * a + width * (b - 0.5);
    const y =
      edge +
      (high - edge) * Math.sin(Math.PI * b) * (0.86 + 0.13 * Math.cos(a * Math.PI)) +
      1.7 * Math.sin((a + 0.13) * Math.PI) -
      down;
    return [x, y, edgeZ];
  };
  for (let i = 0; i < cols; i++) {
    const p = i / cols,
      q = (i + 1) / cols;
    for (let j = 0; j < rows; j++) {
      const r = j / rows,
        s = (j + 1) / rows;
      const up = [patch(p, r), patch(p, s), patch(q, s), patch(q, r)];
      face(out, 'roof', up, edging && j % 3 === 0 ? white : pale);
    }
    for (const b of [0, 1]) {
      const a = patch(p, b),
        c = patch(q, b);
      const ps = [a, c, patch(q, b, 0.73), patch(p, b, 0.73)];
      if (b === 0) ps.reverse();
      face(out, 'trim', ps, edge > 13.5 ? trim : gray);
      const canopyLeft = patch(p, b, 0.73);
      const canopyRight = patch(q, b, 0.73);
      const clerestory = [
        [canopyLeft[0], 10.91, canopyLeft[2]],
        [canopyRight[0], 10.91, canopyRight[2]],
        canopyRight,
        canopyLeft,
      ];
      if (b === 0) clerestory.reverse();
      face(out, b === 1 ? 'glass' : 'body', clerestory, b === 1 ? tinted : pale);
      if (detail > 0 && i % 2 === 0 && b === 1) {
        const upper = patch(p, b, 0.52);
        beam(out, 'trim', [upper[0], 10.86, upper[2] - 0.32], upper, 0.16, 0.22, trim);
      }
    }
  }
  for (const t of [0, 1]) {
    for (let j = 0; j < rows; j++) {
      const a = patch(t, j / rows),
        b = patch(t, (j + 1) / rows);
      const side = [a, b, [b[0], 10.91, b[2]], [a[0], 10.91, a[2]]];
      face(out, 'body', t > 0 ? side : side.reverse(), pale);
    }
  }
}

function performanceHall(out, detail) {
  bottom(out, detail);
  shell(out, detail, -29.15, 37.81, 31.58, 13.2, 21.6, true);
  shell(out, detail, -36.1, 20.37, 19.32, 12.35, 16.34, false);
  hillsideFoundation(out);
  publicStair(out, detail);
}

export const buildSkyline = outward((out) => performanceHall(out, 0));
export const buildDistrict = outward((out) => performanceHall(out, 1));
export const buildMaster = outward((out) => performanceHall(out, 2));
