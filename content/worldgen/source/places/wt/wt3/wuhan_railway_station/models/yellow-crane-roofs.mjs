/** Nine silver roof shells, the raised station plate and lower public transfer. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  shell: { graph: 'metal_painted', slot: 'roof', metallic: 0.35, roughness: 0.57 },
  trim: { graph: 'metal_painted', slot: 'trim', metallic: 0.24, roughness: 0.62 },
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.89 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Wuhan blue structural glazing',
    slot: 'window',
    metallic: 0.23,
    roughness: 0.27,
  },
};
const pearl = [0.8, 0.8, 0.79];
const shade = [0.59, 0.57, 0.52];
const concrete = [0.64, 0.63, 0.57];
const paving = [0.6, 0.59, 0.55];
const glazing = [0.09, 0.16, 0.24];
const mullion = [0.48, 0.52, 0.51];
const dark = [0.27, 0.3, 0.3];
const accent = [0.62, 0.06, 0.04];
const asphalt = [0.22, 0.22, 0.205];
const roadPaint = [0.63, 0.62, 0.56];
export const groundDatum = 22.9;
export const departureLevel = 17.2;
export const platformLevel = 11.25;
export const dropOffLevel = departureLevel - 0.18;
export const dropOffFrontages = [{"side":-1,"points":[[-56,-169.559],[2.585,-170.672],[56,-167.954]]},{"side":1,"points":[[-56,147.978],[3.023,151.157],[56,146.849]]}];
const tint = (rgb, f) => rgb.map((x) => x * f);

function surface(out, key, vertices, direction, color) {
  const normal = normalFor(...vertices.slice(0, 3));
  const facing = normal.reduce((sum, value, axis) => sum + value * direction[axis], 0);
  const points = facing >= 0 ? vertices : [...vertices].reverse();
  quad(out, key, points, normalFor(...points.slice(0, 3)), color);
}

const drop = ([x, y, z], by) => [x, y - by, z];
const arch = (u, v) => {
  const west = 155.1 - 10.5 * u * u;
  const east = -152.0 + 2.2 * u * u;
  return [58 * u, 58 - 27 * Math.sin(u*Math.PI/2) * Math.sin(u*Math.PI/2) - 2 * (2*v-1) * (2*v-1), east + (west - east) * v];
};

function roof(out, at, nx, nz, tintAt, underside) {
  const depth = 0.98;
  for (let i = 0; i < nx; i++) {
    const a = i / nx;
    const b = (i + 1) / nx;
    for (let j = 0; j < nz; j++) {
      const v = j / nz;
      const w = (j + 1) / nz;
      const [p, q, r, s] = [at(a, v), at(b, v), at(b, w), at(a, w)];
      surface(out, 'shell', [p, q, r, s], [0, 1, 0], tintAt(i, j));
      if (underside)
        surface(
          out,
          'shell',
          [p, q, r, s].map((point) => drop(point, depth)),
          [0, -1, 0],
          shade,
        );
      if (j === 0)
        surface(out, 'trim', [p, q, drop(q, depth), drop(p, depth)], [0, 0, -1], mullion);
      if (j === nz - 1)
        surface(out, 'trim', [s, r, drop(r, depth), drop(s, depth)], [0, 0, 1], mullion);
    }
  }
}

function hall(out, detail) {
  const panels = [10, 16, 32][detail];
  const rows = [4, 10, 24][detail];
  roof(
    out,
    (u, v) => arch(2 * u - 1, v),
    panels,
    rows,
    // The central dark strip takes half the 116 m span on the three Sentinel views.
    (i,j) => tint(Math.abs((i+0.5)/panels-0.5)<0.25 ? [0.2,0.22,0.24] : pearl, 0.93 + 0.025 * ((i + 2 * j) % 5)),
    detail > 0,
  );
  for (const sign of [-1, 1]) {
    const v = sign > 0 ? 1 : 0;
    const slide = (u) => {
      const [x, y, z] = arch(u, v);
      return [x, y - 0.08, z - (sign > 0 ? 24 : 7) * sign];
    };
    for (let i = 0; i < panels; i++) {
      const a = -1 + (2 * i) / panels;
      const b = -1 + (2 * (i + 1)) / panels;
      const p = slide(a);
      const q = slide(b);
      const pane = (x, y, z) => [x, y, z + 0.085 * sign];
      const face = (key, low, high, color, alongA = p[0], alongB = q[0]) => {
        const f = (x, y) => pane(x, y, p[2] + ((q[2] - p[2]) * (x - p[0])) / (q[0] - p[0]));
        surface(
          out,
          key,
          [f(alongA, low), f(alongB, low), f(alongB, high), f(alongA, high)],
          [0, 0, sign],
          color,
        );
      };
      surface(
        out,
        'glass',
        [[p[0], departureLevel, p[2]], [q[0], departureLevel, q[2]], q, p],
        [0, 0, sign],
        tint(glazing, 0.88 + 0.046 * ((i * 3) % 6)),
      );
      if (detail === 0) continue;
      const top = Math.min(p[1], q[1]) - 0.17;
      face('trim', departureLevel, top, mullion, p[0], p[0] + 0.17);
      for (const h of [departureLevel + 4.7, 26.3, 33.4, 40.5, 47.7]) {
        if (h >= top - 0.28) break;
        face('trim', h, h + 0.13, mullion);
      }
      if(detail===2){
          const tip=(u,inset)=>{const [x,y,z]=arch(u,v);return [x,y-1.03,z-inset*sign]};
          surface(out,'trim',[tip(a,0),tip(a+.004,0),tip(a+.004,sign>0?24:7),tip(a,sign>0?24:7)],[0,-1,0],pearl);
        }
      if (detail === 2 && Math.abs((p[0] + q[0]) / 2) < 20) {
        const door = (x, y) =>
          pane(x, y, p[2] + ((q[2] - p[2]) * (x - p[0])) / (q[0] - p[0]) + 0.12 * sign);
        const left = p[0] + 0.25,
          right = q[0] - 0.25,
          mid = (left + right) / 2;
        const sill = departureLevel + 0.03,
          lintel = departureLevel + 3.12;
        const strip = (key, a, b, y0, y1, color) =>
          surface(
            out,
            key,
            [door(a, y0), door(b, y0), door(b, y1), door(a, y1)],
            [0, 0, sign],
            color,
          );
        strip('glass', left, right, sill, lintel, dark);
        strip('trim', left, right, lintel, lintel + 0.14, mullion);
        strip('trim', mid - 0.038, mid + 0.038, sill, lintel, mullion);
      }
    }
  }
}

// An original stroke grid spells the mapped name 武汉站 on the west glazing.
function lettering(out) {
  const strokes=[
   [[[1,8],[4,8]],[[0,6],[9,6]],[[6,9],[6.5,5],[7.2,2],[8.7,0],[9,2]],[[7.8,9],[8.9,8]],[[0,0],[6,1.5]],[[1,4],[1,0.3]],[[3.3,6],[3.3,1]],[[3.3,3.4],[5.3,3.4]]],
   [[[0.4,9],[2.4,7.7]],[[0,6],[2,4.6]],[[0.4,0],[2.3,3.4]],[[3,8],[8.7,8],[8,5],[6,2],[3,0]],[[3.6,7.5],[4.4,5],[6.2,2.3],[9,0]]],
   [[[1.5,9],[2.5,7.7]],[[0,7],[4.1,7]],[[0.6,5.8],[1.4,2]],[[3.6,5.8],[2.7,1.7]],[[0,1.2],[4.2,2.1]],[[6.4,9],[6.4,4]],[[6.4,6.6],[9,6.6]],[[4.7,0],[4.7,4],[8.6,4],[8.6,0]],[[4.7,.5],[8.6,.5]]]
  ];
  for(const [i,glyph] of strokes.entries())for(const line of glyph)for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[c,d]=line[j],w=.21/Math.hypot(c-a,d-b);
    const at=(x,y,side)=>[(i-1)*7.5+(x-4.5)*.65+(d-b)*w*side,32+y*.65-(c-a)*w*side,131.55];
    surface(out,'trim',[at(a,b,-1),at(a,b,1),at(c,d,1),at(c,d,-1)],[0,0,1],accent);
  }
}
// Divide the mapped half-width outside the central arch into four folded wings.
const bandEdges = [58, 103, 148, 193, 237.2];
const westLimits = [145.1, 140.1, 134.8, 129.8];
function wing(out, sign, index, detail) {
  const begin = bandEdges[index];
  const end = bandEdges[index + 1] + (index === 3 ? 0 : 1.1);
  const high = [32, 30, 28, 26][index];
  const west = westLimits[index];
  const east = [-150.5, -149.8, -148.8, -147.2][index];
  const at = (u, v) => {
    const curl = 2 * v - 1;
    const trim = index === 3 ? 18 : 1;
    const x = sign * (begin + (end - begin) * u - trim * u * curl * curl);
    if(index===0 && u===0)return arch(sign,v);
    const z = east + (west - east) * v;
    const y = index===0 ? 31+Math.sin(u*Math.PI)*1.2-6*u*u-2*curl*curl : 18+(high-18)*Math.sin(Math.PI*(0.2+0.7*u))+2*curl*curl;
    return [x, y, z];
  };
  const nx = [3, 5, 10][detail];
  const nz = [4, 8, 21][detail];
  roof(out, at, nx, nz, (i, j) => tint(pearl, 0.9 + 0.026 * ((i + j + index) % 5)), detail === 2);
  for (let j = 0; j < nz; j++) {
    const v = j / nz;
    const w = (j + 1) / nz;
    for (const edge of index===0?[1]:[0,1]) {
      const a = at(edge, v);
      const b = at(edge, w);
      surface(
        out,
        'trim',
        [a, b, drop(b, 1.22), drop(a, 1.22)],
        [sign * (edge ? 1 : -1), 0, 0],
        mullion,
      );
    }
  }
  if (detail === 0) return;
  for (const v of detail === 2 ? [0.13, 0.29, 0.48, 0.67, 0.84] : [0.19, 0.51, 0.82]) {
    const p = at(0.18, v);
    beam(out, 'trim', [p[0] - 2.2 * sign, platformLevel, p[2]], drop(p, 0.38), 1.15, 0.94, shade);
    if(detail===2)beam(out,'trim',[p[0]-2.2*sign,platformLevel+1.4,p[2]],drop(at(0.68,v),0.38),.73,.73,shade);
  }
}

function entrance(out, sign, detail) {
  const near = (sign > 0 ? 109.8 : 130) * sign;
  const nose = (sign > 0 ? 132.2 : 154.7) * sign;
  const [z0, z1] = [Math.min(near, nose), Math.max(near, nose)];
  box(out, 'base', [-56, departureLevel - 1.65, z0], [56, departureLevel, z1], paving);
  const fascia = (sign > 0 ? 130.5 : 153.4) * sign;
  box(
    out,
    'base',
    [-56, departureLevel - 2.16, fascia - 0.7],
    [56, departureLevel - 0.02, fascia + 0.7],
    concrete,
  );
  for (const x of detail === 0 ? [-46, 46] : [-52, -33, 32, 51]) {
    for (const z of sign > 0 ? [115, 127] : [-134, -148])
      box(
        out,
        'base',
        [x - 1.37, -3.5, z - 1.35],
        [x + 1.37, departureLevel - 1.62, z + 1.35],
        concrete,
      );
  }
  if (detail === 0) return;
  // Arrivals and intermodal transfers pass between these occupied service blocks at ground level.
  for (const [x0, x1] of [
    [-54, -30],
    [30, 54],
  ]) {
    const wall = (sign > 0 ? 127 : 140) * sign;
    box(out, 'wall', [x0, -3.5, wall - 5.2], [x1, 5.85, wall + 5.2], concrete);
    const face = wall + 5.23 * sign;
    surface(
      out,
      'glass',
      [
        [x0 + 2, 1.43, face],
        [x1 - 2, 1.43, face],
        [x1 - 2, 4.75, face],
        [x0 + 2, 4.75, face],
      ],
      [0, 0, sign],
      dark,
    );
  }
  const liftZ = (sign > 0 ? 126 : 143) * sign;
  for (const x of [-47, 47]) {
    box(
      out,
      'wall',
      [x - 2.35, -3.5, liftZ - 2.16],
      [x + 2.35, departureLevel - 0.3, liftZ + 2.16],
      shade,
    );
    const face = liftZ + 2.19 * sign;
    surface(
      out,
      'glass',
      [
        [x - 1.3, 1.25, face],
        [x + 1.3, 1.25, face],
        [x + 1.3, departureLevel - 1.05, face],
        [x - 1.3, departureLevel - 1.05, face],
      ],
      [0, 0, sign],
      glazing,
    );
  }
  for (const x of [-54, 54]) {
    beam(
      out,
      'trim',
      [x, departureLevel + 0.73, z0 + 0.5],
      [x, departureLevel + 0.73, z1 - 0.5],
      0.16,
      0.16,
      mullion,
    );
    for (let z = z0 + 2; z < z1 - 1.4; z += detail === 2 ? 4 : 8)
      box(
        out,
        'trim',
        [x - 0.08, departureLevel, z - 0.08],
        [x + 0.08, departureLevel + 0.78, z + 0.08],
        mullion,
      );
  }
}

/** Within the two station-owned entrance bays the raised curb meets the mapped drop-off strip. */
function dropOffFrontage(out, { side, points }, detail) {
  const terrace = side > 0 ? 132.2 : -154.7;
  const inside = (z) => z - side * 3.0;
  const outside = (z) => z + side * 3.5;
  const roadUnder = dropOffLevel - 1.1;
  for (let i = 1; i < points.length; i++) {
    const [x0, z0] = points[i - 1],
      [x1, z1] = points[i];
    const band = (a, b, y, color) =>
      surface(
        out,
        'base',
        [
          [x0, y, a(z0)],
          [x1, y, a(z1)],
          [x1, y, b(z1)],
          [x0, y, b(z0)],
        ],
        [0, 1, 0],
        color,
      );
    band(() => terrace, inside, departureLevel, paving);
    band(inside, outside, dropOffLevel, asphalt);
    surface(
      out,
      'base',
      [
        [x0, roadUnder, terrace],
        [x0, roadUnder, outside(z0)],
        [x1, roadUnder, outside(z1)],
        [x1, roadUnder, terrace],
      ],
      [0, -1, 0],
      concrete,
    );
    surface(
      out,
      'base',
      [
        [x0, roadUnder, outside(z0)],
        [x1, roadUnder, outside(z1)],
        [x1, dropOffLevel, outside(z1)],
        [x0, dropOffLevel, outside(z0)],
      ],
      [0, 0, side],
      concrete,
    );
    surface(
      out,
      'base',
      [
        [x0, dropOffLevel, inside(z0)],
        [x1, dropOffLevel, inside(z1)],
        [x1, departureLevel, inside(z1)],
        [x0, departureLevel, inside(z0)],
      ],
      [0, 0, side],
      concrete,
    );
    if (detail === 0) continue;
    beam(
      out,
      'base',
      [x0, dropOffLevel + 0.41, z0 + side * 3.32],
      [x1, dropOffLevel + 0.41, z1 + side * 3.32],
      0.28,
      0.81,
      concrete,
    );
    if (detail === 2) {
      const paintY = dropOffLevel + 0.018;
      for (let x = x0 + 1.5; x + 2.5 < x1; x += 6) {
        const z = z0 + ((z1 - z0) * (x - x0)) / (x1 - x0);
        box(out, 'base', [x, paintY - 0.015, z - 0.06], [x + 2.5, paintY, z + 0.06], roadPaint);
      }
    }
  }
}

function stationDeck(out, detail) {
  // The exposed reinforced-concrete plate has a clear transfer hall beneath it.
  box(out, 'base', [-228, 8.3, -126.1], [228, 9.75, 104.4], concrete);
  for (const x of detail === 0
    ? [-211, -114, -27, 27, 114, 211]
    : [-211, -162, -114, -65, -20, 20, 65, 114, 162, 211]) {
    const zs =
      detail === 0 ? [-109, 88] : detail === 1 ? [-116, -39, 39, 94] : [-116, -64, -22, 16, 57, 94];
    for (const z of zs)
      box(out, 'base', [x - 1.84, -3.5, z - 1.6], [x + 1.84, 8.4, z + 1.6], concrete);
  }
  // Station platform islands follow the archived POI plan. Running rails and the
  // approach viaducts retain the native rail records.
  for (const z of detail === 0
    ? [-120.4, -54.6, 31, 95.3]
    : [-120.4, -97.8, -76.1, -54.6, -33.7, -11.8, 10.3, 31, 52.9, 73.9, 95.3]) {
    box(out, 'base', [-225, 9.76, z - 3.95], [225, platformLevel, z + 3.95], paving);
    if (detail === 2)
      for (const side of [-1, 1])
        box(
          out,
          'trim',
          [-224, platformLevel, z + side * 3.51 - 0.09],
          [224, platformLevel + 0.018, z + side * 3.51 + 0.09],
          [0.68, 0.62, 0.37],
        );
  }
  entrance(out, -1, detail);
  entrance(out, 1, detail);
  for (const frontage of dropOffFrontages) dropOffFrontage(out, frontage, detail);
}

function build(out, detail) {
  stationDeck(out, detail);
  hall(out, detail);
  if(detail===2)lettering(out);
  for (const sign of [-1, 1])
    for (let index = 0; index < 4; index++) wing(out, sign, index, detail);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -4, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -4, maxTriangles: 4000 });
export const buildMaster = (out) => build(out, 2);
