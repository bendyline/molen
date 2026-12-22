import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  cedar: { slot: 'roof', graph: 'shingle_cedar', roughness: 0.96 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.89 },
  wood: { slot: 'wall', graph: 'wood_vertical', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  paper: { slot: 'window', graph: 'plaster_lime', roughness: 0.96 },
};
const cedar = ['726956', '6d6655', '756e60', '746b58', '6e6756', '706755'].map(rgb);
const heel = rgb('655044'),
  dark = rgb('3e352f'),
  aged = rgb('655142'),
  timber = rgb('534036');
const rust = rgb('73574a'),
  cap = rgb('4e4a44'),
  white = rgb('bdbba8'),
  footing = rgb('8a8577');
const copper = ['758170', '6a7b6c', '718074', '78816f'].map(rgb);
const { east, south } = site.axes;
const [halfX, halfZ] = site.half;
const world = ([x, y, z]) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const plane = (x, z) => {
  const p = world([x, 0, z]);
  return [p[0], p[2]];
};
const ring = (x, z) =>
  [
    [-x, -z],
    [-x, z],
    [x, z],
    [x, -z],
  ].map(([u, v]) => plane(u, v));
const sideFaces = (x, z) => {
  const poly = ring(x, z);
  return poly.map((p, i) => wallFace(p, poly[(i + 1) % poly.length]));
};
const slab = (out, slot, x, z, lo, hi, color) =>
  extrude(withFootprintCaps(out), slot, ring(x, z), lo, hi, color, { bottom: true });
const block = (out, slot, f, a, b, lo, hi, c, d, color) =>
  fbox(out, slot, f, a, b, lo, hi, c, d, color, { bottom: true });
const panel = (out, slot, f, u, v, low, high, offset, color) =>
  quad4(
    out,
    slot,
    f.P(u, low, offset),
    f.P(v, low, offset),
    f.P(v, high, offset),
    f.P(u, high, offset),
    color,
  );
const mix = (a, b, t) => a + (b - a) * t;
const woodBeam = (out, a, b, w, d, color = timber) =>
  beam(out, 'trim', world(a), world(b), w, d, color);
const box = (out, slot, x, z, wx, wz, lo, hi, color) => {
  const f = wallFace(plane(x - wx, z + wz), plane(x + wx, z + wz));
  block(out, slot, f, 0, 2 * wx, lo, hi, -2 * wz, 0, color);
};
const postX = 2.62,
  postZ = 6.26,
  eave = 3.93,
  crest = 6.15;
const stations = Array.from({ length: 7 }, (_, i) => mix(-postZ, postZ, i / 6));

function base(out) {
  slab(out, 'stone', 3.09, postZ + 0.08, -0.34, site.deck - 0.115, footing);
  slab(out, 'wood', 2.97, postZ + 0.065, site.deck - 0.114, site.deck, aged);
  const f = sideFaces(3.09, postZ + 0.08);
  for (const [index, grade] of [
    [3, site.approach.frontToe],
    [1, site.approach.backToe],
  ]) {
    const h = grade - site.terrainDatum,
      width = index === 3 ? 1.45 : 2.18;
    block(
      out,
      'stone',
      f[index],
      3.09 - width,
      3.09 + width,
      h - 0.075,
      mix(h, site.deck, 0.56),
      -0.018,
      0.51,
      footing,
    );
    block(
      out,
      'stone',
      f[index],
      3.09 - width,
      3.09 + width,
      h - 0.071,
      site.deck,
      -0.023,
      0.26,
      footing,
    );
  }
}

function sideFrame(out, sign, level) {
  const side = sign < 0 ? 0 : 2;
  const f = sideFaces(postX, postZ)[side];
  const plinth = 0.07,
    top = 3.5;
  const tiny = level === 0;
  for (const [i, z] of stations.entries()) {
    if (tiny && i % 2 === 1) continue;
    box(out, 'stone', sign * postX, z, 0.188, 0.187, plinth - 0.105, site.deck + 0.09, footing);
    woodBeam(
      out,
      [sign * postX, site.deck - 0.02, z],
      [sign * postX, top, z],
      0.238,
      0.235,
      i % 2 ? aged : timber,
    );
    if (level > 0) {
      woodBeam(out, [sign * postX, 3.1, z], [sign * (postX + 0.41), 3.56, z], 0.19, 0.208, aged);
      box(out, 'trim', sign * (postX + 0.09), z, 0.34, 0.22, 3.45, 3.62, heel);
    }
  }
  woodBeam(
    out,
    [sign * (postX + 0.01), top - 0.18, -postZ - 0.13],
    [sign * (postX + 0.01), top - 0.18, postZ + 0.13],
    0.3,
    0.36,
  );
  panel(out, 'wood', f, 0, f.length, 3.49, 4.14, -0.026, dark);
  woodBeam(out, [sign * postX, 2.65, -postZ], [sign * postX, 2.65, postZ], 0.18, 0.224, rust);
  const bays = [0, 1, 4, 5],
    pitch = f.length / 6;
  for (const i of bays) {
    const a = i * pitch + 0.145,
      b = (i + 1) * pitch - 0.145;
    panel(out, 'wood', f, a, b, site.deck + 0.17, 1.56, 0.035, dark);
    if (tiny) continue;
    panel(out, 'paper', f, a + 0.31, b - 0.3, 0.83, 1.46, 0.048, white);
    block(out, 'trim', f, a - 0.04, b + 0.04, 1.49, 1.61, 0.035, 0.11, aged);
    if (level >= 2)
      for (let j = 1; j < 6; j++) {
        const u = mix(a, b, j / 6);
        panel(out, 'trim', f, u - 0.016, u + 0.016, 0.82, 1.48, 0.052, rust);
      }
  }
}

function gable(out, nz, level) {
  const z = nz * (postZ + 0.318);
  const g = (x, y, inset = 0) => world([x, y, z - nz * inset]);
  const feet = [g(-2.81, 3.56), g(2.81, 3.56)];
  const tip = g(0, crest + 0.22);
  const p = nz > 0 ? [feet[0], feet[1], tip] : [feet[1], feet[0], tip];
  tri(out, 'wood', ...p, dark);
  const cuts = [3, 5, 8, 12][level];
  const upperClosure = (sign, t) => {
    const top = upperPoint(sign, t, z / halfZ, -0.105);
    return g(sign * 3.52 * (1 - t), top[1], 0.024);
  };
  for (const sign of [-1, 1]) {
    for (let i = 0; i < cuts; i++) {
      const a = i / cuts,
        b = (i + 1) / cuts;
      const ends = [g(sign * 3.52 * (1 - a), 3.56, 0.024), g(sign * 3.52 * (1 - b), 3.56, 0.024)];
      const ring = [ends[0], ends[1], upperClosure(sign, b), upperClosure(sign, a)];
      if (nz * sign > 0) ring.reverse();
      quad4(out, 'wood', ...ring, dark);
    }
  }
  const count = nz < 0 ? 1 : 3;
  woodBeam(out, [-2.76, 3.25, z], [2.76, 3.25, z], 0.232, 0.245, rust);
  if (level === 0) return;
  for (const sign of [-1, 1]) {
    beam(out, 'trim', g(sign * 2.45, 3.65), g(0, 5.84), 0.164, 0.185, aged);
    beam(out, 'trim', g(sign * 1.03, 3.61), g(sign * 1.03, 5.13), 0.152, 0.161, rust);
    if (level > 1) {
      for (let i = 1; i <= 3; i++) {
        const u = sign * (i * 0.72);
        box(out, 'paper', u, z + nz * 0.075, 0.078, 0.077, 3.48, 3.58, white);
      }
    }
  }
  if (count > 1)
    for (const x of [-0.9, 0.9]) {
      woodBeam(out, [x, site.deck, postZ - 0.08], [x, 3.19, postZ - 0.08], 0.18, 0.192, aged);
    }
  if (nz < 0 && level > 1) {
    box(out, 'trim', 0, z + 0.085, 0.57, 0.08, 2.35, 2.73, heel);
    const f = sideFaces(0.57, -z)[3];
    for (const [i, h] of [0.13, 0.22, 0.29].entries()) {
      const x = 0.92 - i * 0.26;
      panel(out, 'paper', f, x - 0.063, x + 0.055, 2.39, 2.39 + h * 0.65, 0.045, rgb('aca084'));
    }
  }
}

function upperPoint(sign, t, u, inset = 0) {
  const endRaft = Math.pow(Math.abs(u), 5);
  const x = sign * (3.52 * (1 - t));
  const y = eave + (crest - eave) * (0.35 * t + 0.65 * t * t) + endRaft * (0.27 + 0.07 * t) + inset;
  return world([x, y, u * (halfZ - 0.037)]);
}

function majorRoof(out, level) {
  const strips = [2, 5, 12, 20][level],
    cuts = [3, 5, 8, 10][level];
  for (const sign of [-1, 1]) {
    const P = (t, u, y = 0) => upperPoint(sign, t, u, y);
    for (let k = 0; k < cuts; k++) {
      const a = k / cuts,
        b = (k + 1) / cuts;
      for (const end of [-1, 1]) {
        const edge = [P(a, end), P(b, end), P(b, end, -0.18), P(a, end, -0.18)];
        if (sign * end < 0) edge.reverse();
        quad4(out, 'cedar', ...edge, cap);
      }
      for (let i = 0; i < strips; i++) {
        const u = (i * 2) / strips - 1,
          v = ((i + 1) * 2) / strips - 1;
        const p = [P(a, u), P(a, v), P(b, v), P(b, u)];
        const bottom = [P(a, u, -0.18), P(a, v, -0.18), P(b, v, -0.18), P(b, u, -0.18)];
        if (sign > 0) p.reverse();
        else bottom.reverse();
        const color = cedar[level === 0 ? 1 : (i + 3 * k) % cedar.length];
        tri(out, 'cedar', p[0], p[1], p[2], color);
        tri(out, 'cedar', p[0], p[2], p[3], color);
        tri(out, 'trim', bottom[0], bottom[1], bottom[2], dark);
        tri(out, 'trim', bottom[0], bottom[2], bottom[3], dark);
        if (k === 0) {
          const fascia = [P(0, u, -0.18), P(0, v, -0.18), P(0, v), P(0, u)];
          if (sign > 0) fascia.reverse();
          quad4(out, 'trim', ...fascia, heel);
        }
      }
    }
    if (level >= 1)
      for (const u of [-1, 1]) {
        const detail = [0, 0.25, 0.5, 0.75, 1].map((t) => P(t, u * 0.992, 0.027));
        beamPath(out, 'cedar', detail, 0.194, 0.16, cap);
      }
    if (level < 2) continue;
    const count = Math.ceil((halfZ * 2) / (level === 2 ? 0.49 : 0.28));
    for (let i = 1; i < count; i++) {
      const u = (i * 2) / count - 1;
      beam(
        out,
        'trim',
        P(0.009, u, -0.242),
        P(0.29, u, -0.263),
        0.104,
        0.11,
        i % 3 ? timber : aged,
      );
      if (level === 3 && i % 4 === 0)
        beamPath(
          out,
          'trim',
          [0.3, 0.46, 0.68].map((t) => P(t, u, 0.029)),
          0.051,
          0.041,
          cedar[i % cedar.length],
        );
    }
  }
  const spine = [-0.986, -0.87, -0.47, 0, 0.47, 0.87, 0.986];
  beamPath(
    out,
    'cedar',
    spine.map((u) => upperPoint(-1, 1, u, 0.105)),
    0.3,
    0.28,
    cap,
  );
  if (level > 1)
    for (const u of [-0.966, 0.966])
      beam(out, 'trim', upperPoint(1, 1, u, -0.17), upperPoint(1, 1, u, 0.255), 0.19, 0.21, heel);
}

function canopy(out, sign, level) {
  const inner = postX - 0.04,
    outer = halfX - 0.05,
    depth = halfZ - 0.065;
  const row = [1, 4, 10, 19][level];
  const P = (t, v, d = 0) => {
    const curve = 0.082 * Math.pow(Math.abs(v), 3);
    return world([sign * mix(outer, inner, t), mix(2.44, 3.09, t) + curve + d, v * depth]);
  };
  for (let i = 0; i < row; i++) {
    const a = (i * 2) / row - 1,
      b = ((i + 1) * 2) / row - 1;
    const top = [P(0, a), P(0, b), P(1, b), P(1, a)];
    const underside = [P(0, a, -0.075), P(0, b, -0.075), P(1, b, -0.075), P(1, a, -0.075)];
    const fascia = [P(0, a, -0.075), P(0, b, -0.075), P(0, b), P(0, a)];
    if (sign > 0) {
      top.reverse();
      fascia.reverse();
    } else underside.reverse();
    quad4(out, 'copper', ...top, copper[i % copper.length]);
    quad4(out, 'trim', ...underside, aged);
    quad4(out, 'trim', ...fascia, heel);
    if (level >= 2 && i > 0)
      beam(out, 'copper', P(0, a, 0.029), P(1, a, 0.029), 0.029, 0.035, copper[1]);
  }
  const posts = level === 0 ? [-5.87, 0, 5.87] : [-5.87, -3.9, -1.95, 0, 1.95, 3.9, 5.87];
  const x = sign * (outer - 0.19);
  for (const z of posts) {
    woodBeam(out, [x, -0.04, z], [x, 2.44, z], 0.141, 0.15, aged);
    if (level === 0) continue;
    box(out, 'stone', x, z, 0.124, 0.117, -0.2, 0.112, footing);
    woodBeam(out, [x, 2.07, z], [sign * (outer - 0.46), 2.49, z], 0.101, 0.106, aged);
  }
  woodBeam(out, [x, 2.34, -depth + 0.05], [x, 2.34, depth - 0.05], 0.125, 0.155, timber);
}

function build(out, level) {
  base(out);
  for (const sign of [-1, 1]) {
    sideFrame(out, sign, level);
    gable(out, sign, level);
    canopy(out, sign, level);
  }
  for (const [i, z] of stations.entries()) {
    if (level === 0 && i % 2 === 1) continue;
    woodBeam(out, [-postX, 3.26, z], [postX, 3.26, z], 0.19, 0.29, aged);
    if (level > 1) {
      woodBeam(out, [-postX, 3.42, z], [0, 5.74, z], 0.17, 0.2);
      woodBeam(out, [postX, 3.42, z], [0, 5.74, z], 0.17, 0.2);
      woodBeam(out, [0, 3.35, z], [0, 5.72, z], 0.14, 0.16, rust);
    }
  }
  majorRoof(out, level);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
