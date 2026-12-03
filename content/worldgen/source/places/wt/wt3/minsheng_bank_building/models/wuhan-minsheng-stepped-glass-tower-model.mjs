import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.43, metallic: 0.12 },
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.85 },
  deck: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.81 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.11 },
};

const C = {
  glass: rgb('637b83'),
  lobby: rgb('698189'),
  crown: rgb('6f8389'),
  stone: rgb('8c8b81'),
  dark: rgb('5a6263'),
  roof: rgb('535d60'),
  steel: rgb('c0c4c0'),
};
const siteFrame = facade(site.origin, site.axis);
const g = site.grade;
const y = (h) => g + h;
const P = (u, v) => {
  const [x, , z] = siteFrame.P(u, 0, v);
  return [x, z];
};
const rect = (u, v) =>
  [
    [-u, -v],
    [u, -v],
    [u, v],
    [-u, v],
  ].map(([x, z]) => P(x, z));
const pitch = 4.05;

function glass(out, W, lo, hi, color, columns, offset = 0) {
  const amount = columns * 0.5;
  out.addQuad(
    'glass',
    'metric:uv',
    [
      W.P(0, y(lo), offset),
      W.P(W.length, y(lo), offset),
      W.P(W.length, y(hi), offset),
      W.P(0, y(hi), offset),
    ],
    [W.normal[0], 0, W.normal[1]],
    [
      [0, lo / pitch],
      [amount, lo / pitch],
      [amount, hi / pitch],
      [0, hi / pitch],
    ],
    color,
  );
}

function podium(out, mesh, detail) {
  const base = site.outline;
  const top = Math.max(...site.podiumParts.map((p) => p.height));
  extrude(mesh, 'stone', base, site.foundation, y(0.32), C.stone);
  for (const W of courtyardWalls(base)) {
    const L = W.length;
    glass(out, W, 0.32, top - 0.37, C.lobby, Math.max(1, Math.round(L / 2.39)), 0.005);
    for (const h of [7.72, 13.76, 19.94, 25.12]) {
      const width = detail > 1 ? 0.41 : 0.24;
      fbox(out, 'steel', W, 0, L, y(h - 0.03), y(h + width), -0.052, 0.107, C.dark);
    }
    if (detail) {
      const n = Math.max(1, Math.round(L / (detail > 1 ? 3.28 : 6.58)));
      for (let i = 0; i < n; i++) {
        const u = (L * i) / n;
        fbox(
          out,
          'stone',
          W,
          Math.max(0, u - 0.14),
          Math.min(L, u + 0.14),
          y(0.32),
          y(top - 0.39),
          -0.052,
          0.171,
          C.stone,
        );
      }
    }
  }
  extrude(mesh, 'deck', base, y(top - 0.4), y(top), C.roof, { bottom: true });
}

function tower(out, mesh, detail) {
  const s = site.shaft;
  const bottom = rect(s.halfWidth, s.halfDepth);
  for (const W of courtyardWalls(bottom)) {
    const L = W.length;
    glass(out, W, s.low, s.high, C.glass, Math.round(L / 1.72));
    const width = detail > 1 ? 0.235 : 0.135;
    for (const u of [0, L])
      fbox(out, 'steel', W, u - width, u + width, y(s.low), y(s.high), -0.047, 0.084, C.dark);
    for (const h of [90.42, 159.58, 208.21])
      fbox(out, 'steel', W, 0, L, y(h - 0.08), y(h + 0.445), -0.07, 0.082, C.dark);
    if (detail > 1) {
      const n = Math.round(L / 8.58);
      for (let i = 1; i < n; i++) {
        const u = (L * i) / n;
        fbox(out, 'steel', W, u - 0.038, u + 0.038, y(s.low), y(s.high), 0.013, 0.067, C.dark);
      }
    }
  }
  const rows = [[s.high, 1, 1], ...site.crown.slice(1)];
  for (let i = 1; i < rows.length; i++) {
    const [lo, w, d] = rows[i - 1];
    const [hi] = rows[i];
    const ring = rect(s.halfWidth * w, s.halfDepth * d);
    const ceiling = hi - 0.16;
    for (const W of courtyardWalls(ring)) {
      glass(out, W, lo - 0.018, ceiling, C.crown, Math.max(1, Math.round(W.length / 1.81)));
      if (detail > 1)
        fbox(out, 'steel', W, 0, W.length, y(lo + 0.15), y(lo + 0.31), -0.013, 0.037, C.dark);
    }
    extrude(mesh, 'deck', ring, y(ceiling), y(hi), C.roof);
  }
}

function mast(out, detail) {
  const { bottom, peak, width } = site.spire;
  const top = peak - 0.284;
  const crossSection = (index, t) => {
    const [x, z] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ][index];
    const span = (1 - t) * width * 0.5 + t * 0.094;
    return siteFrame.P(x * span, y(bottom + (top - bottom) * t), z * span);
  };
  const segments = [0, 6, 11, 16][detail];
  for (let i = 0; i < 4; i++) {
    beam(out, 'steel', crossSection(i, 0), crossSection(i, 1), 0.115, 0.102, C.steel);
    const next = (i + 1) % 4;
    for (let j = 0; j < segments; j++) {
      const a = j / segments,
        b = (j + 1) / segments;
      const first = crossSection(i, a),
        second = crossSection(next, a);
      const third = crossSection(i, b),
        fourth = crossSection(next, b);
      beam(out, 'steel', first, second, 0.065, 0.064, C.steel);
      if (j % 2 === 0 || detail > 2) beam(out, 'steel', first, fourth, 0.059, 0.056, C.steel);
      if (j % 2 === 1 || detail > 2) beam(out, 'steel', second, third, 0.059, 0.056, C.steel);
    }
  }
  lathe(
    out,
    'steel',
    site.origin,
    [
      [y(top - 0.03), 0.067, 0.067],
      [y(peak), 0.028, 0.028],
    ],
    6,
    C.steel,
  );
  if (detail > 1) {
    const foot = rect(width * 0.83, width * 0.83);
    extrude(withFootprintCaps(out), 'deck', foot, y(bottom), y(bottom + 0.54), C.dark);
  }
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  podium(out, mesh, detail);
  tower(out, mesh, detail);
  mast(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
