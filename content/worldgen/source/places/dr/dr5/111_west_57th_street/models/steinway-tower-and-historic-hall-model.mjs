import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  courtyardWalls,
  openArcade,
} from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.4, metallic: 0.23 },
  ceramic: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82 },
  bronze: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.38 },
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
};
const C = {
  glass: rgb('758f9f'),
  shade: rgb('4c5f67'),
  ceramic: rgb('d0c4ae'),
  white: rgb('dbcab0'),
  bronze: rgb('94765a'),
  dark: rgb('465659'),
  stone: rgb('c7bba8'),
  brick: rgb('bba596'),
  copper: rgb('708073'),
  roof: rgb('808682'),
};
const F = facade(site.origin, site.axis);
const Y = (h) => site.grade + h;
const { shaft } = site;
const pitch = 4.65;

function rect(a, b, c, d) {
  return [
    [a, b],
    [a, d],
    [c, d],
    [c, b],
  ].map(([u, v]) => {
    const [x, , z] = F.P(u, 0, v);
    return [x, z];
  });
}

function glass(out, W, lo, hi, shift, bays, rows, color) {
  const { length: L } = W;
  const p = (u, h) => W.P(u, Y(h), shift);
  out.addQuad(
    'glass',
    'metric:uv',
    [p(0, lo), p(L, lo), p(L, hi), p(0, hi)],
    [W.normal[0], 0, W.normal[1]],
    [
      [0, lo / pitch],
      [bays, lo / pitch],
      [bays, lo / pitch + rows],
      [0, lo / pitch + rows],
    ],
    color,
  );
}

function curtain(out, W, low, high, detail, ribs) {
  const L = W.length;
  const n = Math.max(2, Math.round(L / (ribs ? 1.6 : 2.24)));
  const panel = L / n;
  if (!detail && ribs) {
    quad4(
      out,
      'ceramic',
      W.P(0, Y(low), 0),
      W.P(L, Y(low), 0),
      W.P(L, Y(high), 0),
      W.P(0, Y(high), 0),
      C.ceramic,
    );
    return;
  }
  glass(out, W, low, high, -0.031, n, (high - low) / pitch, ribs ? C.shade : C.glass);
  for (const band of [98.6, 176.02, 249.18, 347.22]) {
    const lo = Math.max(low, band);
    const hi = Math.min(high, band + 4.13);
    if (hi - lo > 0.14) fbox(out, 'roof', W, 0, L, Y(lo), Y(hi), -0.061, 0.038, C.dark);
  }
  if (!ribs && detail < 2) return;
  const skip = detail > 1 ? 1 : 2;
  for (let i = 0; i < n; i += skip) {
    const u = (i + 0.44) * panel;
    const span = ribs ? (detail > 2 ? 0.36 : 0.28) : 0.125;
    const outset = ribs ? (i % 3 === 1 ? 0.38 : 0.58) : 0.057;
    const slot = ribs ? 'ceramic' : 'bronze';
    const tint = ribs ? (i % 3 === 0 ? C.white : C.ceramic) : C.bronze;
    fbox(out, slot, W, u - span / 2, u + span / 2, Y(low), Y(high), -0.062, outset, tint);
    if (ribs && detail > 1) {
      fbox(
        out,
        'bronze',
        W,
        u + span * 0.5,
        u + span * 0.5 + 0.105,
        Y(low),
        Y(high),
        -0.039,
        0.22,
        C.bronze,
      );
      if (detail > 2) {
        const length = high - low;
        const step = Math.ceil(length / 12.3);
        for (let j = 0; j < step; j++) {
          const a = low + (length * j) / step;
          const b = low + (length * (j + 1)) / step;
          const mid = (a + b) / 2,
            reach = (i + j) % 3 === 0 ? 0.43 : 0.32;
          beam(
            out,
            'bronze',
            W.P(u + 0.22, Y(a + 0.064), 0.061),
            W.P(u + reach, Y(mid), 0.14),
            0.071,
            0.059,
            C.bronze,
          );
          beam(
            out,
            'bronze',
            W.P(u + reach, Y(mid), 0.14),
            W.P(u + 0.22, Y(b - 0.064), 0.061),
            0.071,
            0.059,
            C.bronze,
          );
        }
      }
    }
  }
}

function frameCrown(out, W, lo, hi, detail) {
  const length = W.length;
  const far = detail === 0;
  const n = Math.max(1, Math.round(length / (far ? 6.7 : 3.18)));
  const k = Math.max(1, Math.round((hi - lo) / (far ? 11.3 : 5.44)));
  const face = (u, y) => W.P(u, Y(y), -0.19);
  for (let i = 0; i <= n; i++) {
    const u = (length * i) / n;
    if (far)
      quad4(
        out,
        'bronze',
        face(u - 0.15, lo),
        face(u + 0.15, lo),
        face(u + 0.15, hi),
        face(u - 0.15, hi),
        C.dark,
      );
    else fbox(out, 'bronze', W, u - 0.125, u + 0.125, Y(lo), Y(hi), -0.51, 0.022, C.dark);
  }
  for (let j = 0; j <= k; j++) {
    const h = lo + ((hi - lo) * j) / k;
    if (far)
      quad4(
        out,
        'bronze',
        face(0, h - 0.192),
        face(length, h - 0.192),
        face(length, Math.min(h + 0.083, hi)),
        face(0, Math.min(h + 0.083, hi)),
        C.dark,
      );
    else
      fbox(
        out,
        'bronze',
        W,
        0,
        length,
        Y(h - 0.192),
        Y(Math.min(h + 0.083, hi)),
        -0.41,
        0.023,
        C.dark,
      );
    if (j === 0 || detail < 2) continue;
    const below = lo + ((hi - lo) * (j - 1)) / k;
    for (let i = 0; i < n; i++) {
      const a = (i * length) / n;
      const b = ((i + 1) * length) / n;
      beam(out, 'bronze', face(a, below + 0.092), face(b, h - 0.095), 0.112, 0.11, C.dark);
      if (detail > 2)
        beam(out, 'bronze', face(b, below + 0.092), face(a, h - 0.095), 0.112, 0.11, C.dark);
    }
  }
}

// The terracotta piers of both long sides run on past the last floor to the top of every setback.
function crownPiers(out, W, lo, hi, detail) {
  const n = Math.max(2, Math.round(W.length / 1.6));
  const panel = W.length / n;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.44) * panel;
    const tint = i % 3 === 0 ? C.white : C.ceramic;
    if (detail < 2) {
      const at = (x, y) => W.P(x, Y(y), 0.3);
      quad4(out, 'ceramic', at(u - 0.4, lo), at(u + 0.4, lo), at(u + 0.4, hi), at(u - 0.4, hi), tint);
      continue;
    }
    const half = detail > 2 ? 0.18 : 0.14;
    const outset = i % 3 === 1 ? 0.38 : 0.58;
    fbox(out, 'ceramic', W, u - half, u + half, Y(lo), Y(hi), -0.062, outset, tint);
  }
}

function tower(out, mesh, detail) {
  const [a, b] = shaft.u;
  let low = shaft.bottom;
  // The hall and the lobby enclose three sides under the shaft; the east lot line needs its own wall.
  for (const W of courtyardWalls(rect(a, shaft.v0, b, site.tiers[0].front))) {
    if (W.normal[0] * site.axis[0] + W.normal[1] * site.axis[1] < 0.9) continue;
    const [y0, y1] = [site.foundation, Y(shaft.bottom + 0.05)];
    quad4(out, 'brick', W.P(0, y0), W.P(W.length, y0), W.P(W.length, y1), W.P(0, y1), C.brick);
  }
  for (const tier of site.tiers) {
    const { top, front } = tier;
    const plan = rect(a, shaft.v0, b, front);
    for (const W of courtyardWalls(plan)) {
      const ribs = Math.abs(W.normal[0] * site.axis[0] + W.normal[1] * site.axis[1]) > 0.9;
      const high = Math.min(top, shaft.latticeBase);
      if (low < high) curtain(out, W, low, high, detail, ribs);
      if (top > shaft.latticeBase) {
        const from = Math.max(shaft.latticeBase, low);
        frameCrown(out, W, from, top, detail);
        if (ribs) crownPiers(out, W, from, top, detail);
      }
    }
    if (top < shaft.latticeBase) extrude(mesh, 'roof', plan, Y(top - 0.19), Y(top), C.roof);
    low = top;
  }
}

function historicHall(out, mesh, detail) {
  const { hall } = site;
  const walls = courtyardWalls(hall.ring);
  const W =
    walls.find((wall) => {
      const [a, b] = hall.front;
      return (
        wall.length > 12 &&
        [a, b].some((p) => Math.hypot(p[0] - wall.origin[0], p[1] - wall.origin[1]) < 0.013) &&
        [a, b].some(
          (p) =>
            Math.abs(Math.hypot(p[0] - wall.origin[0], p[1] - wall.origin[1]) - wall.length) <
            0.013,
        )
      );
    }) ?? wallFace(...hall.front);
  const L = W.length;
  const t = (h) => Y(h);
  for (const side of walls) {
    if (side !== W) {
      quad4(
        out,
        'brick',
        side.P(0, site.foundation),
        side.P(side.length, site.foundation),
        side.P(side.length, t(38.78)),
        side.P(0, t(38.78)),
        C.brick,
      );
    }
  }
  extrude(mesh, 'brick', hall.ring, t(38.72), t(38.78), C.brick, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  extrude(mesh, 'stone', hall.roofBlock, t(38.73), t(54.13), C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  const radius = detail > 1 ? 10 : detail ? 6 : 4;
  lathe(
    out,
    'stone',
    hall.lantern,
    [
      [56.8, 2.19, 1.93],
      [59.91, 2.19, 1.93],
    ].map(([h, x, z]) => [t(h), x, z]),
    radius,
    C.stone,
  );
  lathe(
    out,
    'copper',
    hall.lantern,
    [
      [59.82, 2.26, 1.98],
      [61.57, 1.83, 1.6],
      [64.02, 0.69, 0.61],
      [65.13, 0.24, 0.23],
      [66.03, 0.22, 0.19],
      [67, 0, 0],
    ].map(([h, x, z]) => [t(h), x, z]),
    radius,
    C.copper,
  );
  extrude(mesh, 'stone', hall.roofBlock, t(53.85), t(57), C.stone, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  fbox(out, 'stone', W, 0, L, t(8.09), t(38.24), -0.039, 0.118, C.stone);
  const center = L * 0.5;
  fbox(out, 'roof', W, 0, L, site.foundation, t(0.67), -0.035, 0.207, C.dark);
  openArcade(out, W, {
    count: 1,
    bottom: t(0.65),
    top: t(8.17),
    spring: t(4.69),
    depth: 0.63,
    slot: 'stone',
    color: C.stone,
    openRatio: 0.162,
    steps: detail > 1 ? 10 : 6,
  });
  // The wall plane is set back at the recessed central showroom entrance.
  fbox(out, 'bronze', W, center - 2.97, center + 2.97, t(0.63), t(4.72), -0.58, -0.42, C.dark);
  opening(out, W, center, t(4.68), 5.72, 2.94, {
    head: 'round',
    glassSlot: 'stone',
    glass: C.stone,
    frameWidth: 0,
    d: -0.38,
    sill: false,
  });
  for (const h of [8.13, 9.03, 36.21, 38.18]) {
    fbox(out, 'stone', W, -0.12, L + 0.085, t(h), t(h + 0.49), 0.062, 0.47, C.white);
  }
  if (!detail) return;
  for (let row = 0; row < 8; row += detail === 1 ? 2 : 1) {
    const h = 10.18 + row * 3.34;
    for (let i = 0; i < 6; i++) {
      const u = (L * (i + 0.72)) / 6.45;
      opening(out, W, u, t(h), 1.15, 1.86, {
        glassSlot: 'glass',
        frameSlot: 'stone',
        frameWidth: 0.13,
        glass: C.shade,
        frame: C.white,
        frameDepth: 0.22,
        d: 0.151,
        mullions: detail > 1 ? 1 : 0,
        sill: detail > 1,
      });
    }
  }
  for (const sign of [-1, 1]) {
    const u = center + sign * 3.23;
    fbox(out, 'stone', W, u - 0.295, u + 0.295, t(0.71), t(4.63), 0.18, 0.52, C.white);
    fbox(out, 'stone', W, u - 0.465, u + 0.465, t(4.61), t(4.93), 0.196, 0.61, C.white);
  }
  if (detail < 2) return;
  // One rectangular portal on each side of the central arch.
  for (const sign of [-1, 1]) {
    opening(out, W, center + sign * L * 0.34, t(0.67), 2.1, 3.7, {
      glassSlot: 'bronze',
      frameSlot: 'stone',
      frameWidth: 0.26,
      glass: C.dark,
      frame: C.white,
      frameDepth: 0.3,
      d: 0.151,
      sill: false,
    });
  }
}

function west57Lobby(out, mesh, detail) {
  extrude(mesh, 'stone', site.lobby, site.foundation, Y(0.24), C.stone);
  const cap = 28.7;
  for (const W of courtyardWalls(site.lobby)) {
    const n = Math.round(W.length / 2.69);
    glass(out, W, 0.21, cap, -0.041, n, 7, C.shade);
    if (!detail) continue;
    for (let i = 0; i <= n; i++) {
      const u = (W.length * i) / n;
      fbox(out, 'bronze', W, u - 0.067, u + 0.067, Y(0.21), Y(cap), -0.054, 0.14, C.bronze);
    }
    for (const h of [3.9, 8.34, 13.17, 17.35, 22.63, 28.42]) {
      fbox(out, 'bronze', W, 0, W.length, Y(h), Y(h + 0.19), -0.064, 0.112, C.bronze);
    }
  }
  extrude(mesh, 'roof', site.lobby, Y(cap - 0.14), Y(cap), C.roof);
}

function build(out, detail) {
  const mesh = withFootprintCaps(out);
  historicHall(out, mesh, detail);
  west57Lobby(out, mesh, detail);
  tower(out, mesh, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
