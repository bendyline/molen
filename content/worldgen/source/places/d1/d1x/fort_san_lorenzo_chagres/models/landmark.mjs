import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  curtain: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  deck: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  fill: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  turf: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98 },
};
const wallStone = rgb('878275');
const wetStone = rgb('716d63');
const carved = rgb('a39b8a');
const walking = rgb('8b8881');
const damp = rgb('736d5e');
const timber = rgb('83705c');
const shadow = rgb('45433a');
const earth = rgb('697955');
const plans = controls.photoTraces;
const ringCenter = (ring) =>
  ring.reduce(([x, z], [u, v]) => [x + u / ring.length, z + v / ring.length], [0, 0]);

function battlement(out, F, top, width, lod, sideIndex) {
  const height = 0.83 + (sideIndex % 3) * 0.06;
  fbox(out, 'curtain', F, 0.01, F.length - 0.01, top - 0.033, top + height, -width, 0, wallStone);
  if (lod === 0) return;
  fbox(
    out,
    'dressed',
    F,
    -0.034,
    F.length + 0.034,
    top + height - 0.06,
    top + height + 0.086,
    -width - 0.11,
    0.092,
    carved,
  );
  if (lod < 2 || F.length < 5) return;
  // Small blocks at the repaired parapet breaks.
  for (let u = 0.48; u < F.length - 0.55; u += 5.6) {
    fbox(
      out,
      'dressed',
      F,
      u,
      u + 0.35,
      top + 0.16,
      top + height - 0.028,
      -width - 0.035,
      0.047,
      carved,
    );
  }
}

function pathClearance(F, path) {
  const intervals = [];
  const perpendicular = ([x, z]) =>
    (x - F.origin[0]) * F.normal[0] + (z - F.origin[1]) * F.normal[1];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const start = perpendicular(a);
    const end = perpendicular(b);
    if (start * end >= 0) continue;
    const t = start / (start - end);
    const u = a.reduce(
      (sum, v, axis) => sum + (v + (b[axis] - v) * t - F.origin[axis]) * F.along[axis],
      0,
    );
    const width = Math.min(
      3.3,
      (1.58 * Math.hypot(b[0] - a[0], b[1] - a[1])) / Math.abs(end - start),
    );
    if (u > -width && u < F.length + width)
      intervals.push([Math.max(0, u - width), Math.min(F.length, u + width)]);
  }
  return intervals.sort(([a], [b]) => a - b);
}

const horizontalPoint = (F, u, d = 0) => {
  const [x, , z] = F.P(u, 0, d);
  return [x, z];
};

function terrace(
  out,
  outline,
  groundY,
  top,
  lod,
  { parapet = true, trim = true, access = [], capSlot = 'deck', capColor = walking } = {},
) {
  const ring = outwardRing(outline);
  const center = ringCenter(ring);
  const footing = ring.map(([x, z]) => {
    const length = Math.hypot(x - center[0], z - center[1]) || 1;
    const batter = 1.1;
    return [
      x + (batter * (x - center[0])) / length,
      groundY,
      z + (batter * (z - center[1])) / length,
    ];
  });
  const shoulder = ring.map(([x, z]) => [x, top - 0.19, z]);
  loft(out, 'curtain', [footing, shoulder], wallStone, { cap: false });
  extrude(out, capSlot, ring, top - 0.2, top, capColor);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(a, b);
    if (trim && lod && F.length > 0.3) {
      fbox(out, 'dressed', F, 0, F.length, top - 0.31, top - 0.14, -0.23, 0.11, carved);
    }
    if (!parapet || F.length <= 0.48) continue;
    let cursor = 0;
    for (const [start, end] of [...pathClearance(F, access), [F.length, F.length]]) {
      if (start - cursor > 0.48) {
        const opening = wallFace(horizontalPoint(F, cursor), horizontalPoint(F, start));
        battlement(out, opening, top, 0.41, lod, i);
      }
      cursor = Math.max(cursor, end);
    }
  }
}

function lodge(out, plan, top, lod) {
  const ring = outwardRing(plan);
  extrude(out, 'fill', ring, top - 0.51, top + 0.12, damp);
  for (const [i, a] of ring.entries()) {
    const F = wallFace(a, ring[(i + 1) % ring.length]);
    if (F.length < 0.3) continue;
    const high = top + [1.48, 1.04, 0.55, 0.94, 0.59][i % 5];
    fbox(out, 'curtain', F, 0, F.length, top, high, -0.77, 0, wetStone);
    if (lod) fbox(out, 'dressed', F, 0, F.length, high - 0.12, high + 0.04, -0.795, 0.026, carved);
  }
  if (lod === 0) return;
  const long = wallFace(plan[0], plan[1]);
  for (const frac of [0.28, 0.56, 0.77]) {
    const a = long.P(long.length * frac, top, 0.12),
      b = long.P(long.length * frac, top, 10.8);
    const F = wallFace([a[0], a[2]], [b[0], b[2]]);
    fbox(out, 'fill', F, 0, F.length, top - 0.12, top + 0.72, -0.58, 0, damp);
    if (lod >= 2)
      fbox(out, 'dressed', F, 0.06, F.length - 0.08, top + 0.65, top + 0.77, -0.6, 0.037, carved);
  }
}

function roundLookout(out, ring, ground, lod) {
  const [x, z] = ringCenter(ring);
  const n = lod >= 3 ? 18 : lod >= 1 ? 12 : 8;
  const circle = (r) =>
    Array.from({ length: n }, (_, i) => {
      const azimuth = (2 * Math.PI * i) / n;
      return [x + Math.cos(azimuth) * r, z + Math.sin(azimuth) * r];
    });
  extrude(out, 'curtain', circle(2.07), ground - 0.52, ground + 0.94, wallStone);
  extrude(out, 'dressed', circle(2.12), ground + 0.92, ground + 1.04, carved);
  for (const [i, a] of outwardRing(circle(1.97)).entries()) {
    const b = outwardRing(circle(1.97))[(i + 1) % n];
    if (i === 4) continue;
    const F = wallFace(a, b);
    fbox(out, 'curtain', F, 0, F.length, ground + 1.02, ground + 1.73, -0.28, 0, wallStone);
  }
}

function causeway(out, from, to, y0, y1, width, lod) {
  const F = wallFace(from, to),
    y = (u) => y0 + ((y1 - y0) * u) / F.length;
  const hw = width / 2;
  const A = F.P(0, y0, hw),
    B = F.P(F.length, y1, hw);
  const C = F.P(F.length, y1, -hw),
    D = F.P(0, y0, -hw);
  quad4(out, 'deck', A, B, C, D, walking);
  for (const side of [-1, 1]) {
    const a = F.P(0, y0, side * hw),
      b = F.P(F.length, y1, side * hw);
    beam(out, 'dressed', a, b, 0.24, 0.21, carved);
    if (lod === 0) continue;
    const cross = 0.84;
    beam(
      out,
      'wood',
      F.P(0, y0 + cross, side * hw),
      F.P(F.length, y1 + cross, side * hw),
      0.097,
      0.104,
      timber,
    );
    const count = Math.max(2, Math.ceil(F.length / (lod === 1 ? 3.2 : 1.8)));
    for (let i = 0; i <= count; i++) {
      const u = (i * F.length) / count;
      beam(
        out,
        'wood',
        F.P(u, y(u), side * hw),
        F.P(u, y(u) + cross, side * hw),
        0.11,
        0.11,
        timber,
      );
    }
  }
}

function casemates(out, lod) {
  const edge = wallFace(plans.centralBastion[15], plans.centralBastion[14]);
  const F = wallFace(horizontalPoint(edge, 0, 0.93), horizontalPoint(edge, edge.length, 0.93));
  for (let i = 0; i < 6; i++) {
    const u = 2.9 + ((i + 0.5) * (F.length - 5.8)) / 6;
    opening(out, F, u, -0.28, 1.12, 1.76, {
      head: 'round',
      frameSlot: 'dressed',
      glassSlot: 'fill',
      frame: carved,
      glass: shadow,
      frameWidth: 0.14,
      frameDepth: 0.077,
      glassDepth: 0.011,
      mullions: 0,
      transoms: 0,
      archSteps: lod >= 3 ? 12 : 7,
    });
  }
}

function gateway(out, lod) {
  const route = plans.outerBridge;
  const approach = wallFace(route.at(-2), route.at(-1));
  const F = facade(route.at(-1), approach.normal);
  const width = 1.27,
    bottom = 3.65,
    span = 3.1;
  const spring = bottom + 1.77,
    rise = 0.62,
    roof = spring + rise + 0.48;
  const near = -2.21,
    far = 2.53;
  for (const [left, right] of [
    [-span, -width],
    [width, span],
  ]) {
    fbox(out, 'curtain', F, left, right, bottom - 0.3, roof, near, far, wallStone);
  }
  const arc = roundArch(width, lod === 0 ? 4 : lod === 3 ? 12 : 8).map(([x, y]) => [
    x,
    spring + (y * rise) / width,
  ]);
  for (let i = 1; i < arc.length; i++) {
    const [a, y0] = arc[i - 1],
      [b, y1] = arc[i];
    const group = i % 3 === 0 ? wetStone : wallStone;
    quad4(
      out,
      'curtain',
      F.P(a, y0, far),
      F.P(b, y1, far),
      F.P(b, roof, far),
      F.P(a, roof, far),
      group,
    );
    quad4(
      out,
      'curtain',
      F.P(b, y1, near),
      F.P(a, y0, near),
      F.P(a, roof, near),
      F.P(b, roof, near),
      group,
    );
    quad4(
      out,
      'dressed',
      F.P(a, y0, near),
      F.P(b, y1, near),
      F.P(b, y1, far),
      F.P(a, y0, far),
      carved,
    );
  }
  fbox(
    out,
    'dressed',
    F,
    -span - 0.1,
    span + 0.1,
    roof - 0.06,
    roof + 0.11,
    near - 0.09,
    far + 0.09,
    carved,
  );
  if (lod) {
    for (const side of [-1, 1])
      fbox(
        out,
        'dressed',
        F,
        side * width - 0.07,
        side * width + 0.07,
        bottom,
        spring,
        near - 0.04,
        far + 0.04,
        carved,
      );
  }
}

function easternBank(out, lod) {
  const stations = controls.easternBank;
  const step = lod === 0 ? 5 : lod === 1 ? 2 : 1;
  for (let i = 0; i < stations.length; i += step) {
    const a = stations[i];
    const b = stations[i + step < stations.length ? i + step : 0];
    quad4(out, 'turf', a.rim, b.rim, b.seat, a.seat, earth);
  }
}

function build(out, lod) {
  const mesh = withFootprintCaps(out);
  terrace(mesh, plans.centralBastion, -1.47, 3.67, lod, { access: plans.outerBridge });
  terrace(mesh, plans.westCurtain, -2.55, 1.05, lod);
  terrace(mesh, plans.southCurtain, -2.38, 1.34, lod);
  terrace(mesh, plans.easternEarthwork, -0.36, 3.35, lod, {
    parapet: false,
    trim: false,
    capSlot: 'turf',
    capColor: earth,
  });
  easternBank(mesh, lod);
  lodge(mesh, plans.barracks, -0.37, lod);
  lodge(mesh, plans.magazine, -1.75, lod);
  roundLookout(mesh, plans.westTower, -2.19, lod);
  gateway(mesh, lod);
  const bridge = plans.outerBridge;
  const bridgeGrade = [3.33, 3.29, 3.47, 3.69];
  for (let i = 1; i < bridge.length; i++) {
    causeway(
      mesh,
      bridge[i - 1],
      bridge[i],
      bridgeGrade[i - 1],
      bridgeGrade[i],
      i === 2 ? 2.84 : 2.36,
      lod,
    );
  }
  if (lod) casemates(mesh, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
