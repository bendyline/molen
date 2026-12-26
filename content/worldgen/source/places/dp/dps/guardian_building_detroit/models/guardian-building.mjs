/**
 * Guardian Building, Detroit. Plan from the mapped outline, masses and heights from the USGS lidar
 * of 2017, bays, tile bands and crown from openly licensed photographs. Local +Z is the Larned
 * Street end, -Z the Congress Street end with the crowned north tower, -X the Griswold Street side,
 * y = 0 the sidewalk.
 */
import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', roughness: 0.84, metallic: 0 },
  stone: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.86, metallic: 0 },
  tile: { graph: 'brick_glazed', slot: 'trim', roughness: 0.5, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  metal: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.55, metallic: 0.2 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'office glazing',
    slot: 'window',
    roughness: 0.32,
    metallic: 0.04,
  },
};

const brick = rgb('b56c45');
const brickDark = rgb('995638');
const orange = rgb('cf7240');
const tan = rgb('c6b48f');
const tanDark = rgb('9b8b6d');
const panel = rgb('c7a994');
const white = rgb('e6e2d6');
const green = rgb('3f9468');
const gold = rgb('d0ad52');
const black = rgb('2d2c31');
const glass = rgb('46505a');
const mixed = rgb('6d5a50');
const deck = rgb('8c867c');
const bronze = rgb('6b5a45');
const pole = rgb('d9d4c8');

const FOOT = -1.8;
const ROW0 = 21.4; // center of the arched row in the tile band
const PITCH = 3.8;
const row = (k) => ROW0 + PITCH * k;
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

const levels = {
  skyline: { strips: true },
  district: { grouped: true },
  master: { relief: true },
};

const face = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** Opening with the pointed head of the building's arches. */
function pointed(out, slot, F, u, half, y0, spring, apex, d, color) {
  face(out, slot, F, u - half, u + half, y0, spring, d, color);
  const m = spring + (apex - spring) * 0.62;
  quad4(
    out,
    slot,
    F.P(u - half, spring, d),
    F.P(u + half, spring, d),
    F.P(u + half * 0.62, m, d),
    F.P(u - half * 0.62, m, d),
    color,
  );
  tri(out, slot, F.P(u - half * 0.62, m, d), F.P(u + half * 0.62, m, d), F.P(u, apex, d), color);
}

const box = (out, slot, x0, z0, x1, z1, y0, y1, color, top = null) => {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom: false });
  if (top)
    quad4(
      out,
      'roof',
      [x0 + 0.4, y1 + 0.04, z1 - 0.4],
      [x1 - 0.4, y1 + 0.04, z1 - 0.4],
      [x1 - 0.4, y1 + 0.04, z0 + 0.4],
      [x0 + 0.4, y1 + 0.04, z0 + 0.4],
      top,
    );
};

/**
 * Windows of the columns `us` in the rows `ks`; `d` is the wall plane. `light` columns have pale
 * terra-cotta panels between the windows.
 */
function windows(out, L, F, us, ks, { d = 0, light = false, half = 0.64 } = {}) {
  if (!ks.length) return;
  const low = row(ks[0]) - 1;
  const high = row(ks.at(-1)) + 1;
  if (L.strips) {
    face(out, 'glass', F, us[0] - half, us.at(-1) + half, low, high, d + 0.06, mixed);
    return;
  }
  if (L.grouped) {
    if (light) face(out, 'tile', F, us[0] - half, us.at(-1) + half, low, high, d + 0.04, panel);
    for (const k of ks)
      face(out, 'glass', F, us[0] - half, us.at(-1) + half, row(k) - 0.95, row(k) + 0.95, d + 0.08, glass);
    return;
  }
  for (const u of us) {
    if (light) face(out, 'tile', F, u - half, u + half, low, high, d + 0.04, panel);
    for (const k of ks) face(out, 'glass', F, u - half, u + half, row(k) - 0.98, row(k) + 0.98, d + 0.08, glass);
  }
}

/** Stepped brick crest with its white zigzag line, one peak over every window column. */
function crest(out, L, F, us, y, d, depth = 0.7) {
  if (!L.relief) return;
  const W = d + 0.07;
  for (const u of us) {
    fbox(out, 'brick', F, u - 0.86, u + 0.86, y, y + 0.75, d - depth, d, brick);
    fbox(out, 'brick', F, u - 0.45, u + 0.45, y + 0.75, y + 1.45, d - depth, d, brickDark);
    // white outline: cap, shoulders and a chevron over the window head
    face(out, 'tile', F, u - 0.45, u + 0.45, y + 1.2, y + 1.45, W, white);
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [u - 0.86, u - 0.45] : [u + 0.45, u + 0.86];
      face(out, 'tile', F, a, b, y + 0.5, y + 0.75, W, white);
      const p = s < 0 ? [u - 0.86, y - 0.95] : [u, y - 0.15];
      const q = s < 0 ? [u, y - 0.15] : [u + 0.86, y - 0.95];
      quad4(out, 'tile', F.P(p[0], p[1], W), F.P(q[0], q[1], W), F.P(q[0], q[1] + 0.4, W), F.P(p[0], p[1] + 0.4, W), white);
    }
  }
}

/** Slim piers that rise past the wall head. */
function piers(out, L, F, us, y0, y1, d = 0, width = 0.8) {
  if (!L.relief) return;
  for (const u of us)
    fbox(out, 'brick', F, u - width / 2, u + width / 2, y0, y1, d - 0.4, d + 0.32, brick, { bottom: true });
}

/** Glazed tile band with its lozenge pattern: green on the long sides, white over the ends. */
function tileBand(out, L, F, u0, u1, y0, y1, d, ground, lozenge) {
  face(out, 'tile', F, u0, u1, y0, y1, d + 0.04, white);
  if (L.strips) return;
  face(out, 'tile', F, u0, u1, y0 + 0.4, y1 - 0.4, d + 0.08, ground);
  if (!L.relief) return;
  const n = Math.max(1, Math.round((u1 - u0) / 1.75));
  const p = (u1 - u0) / n;
  const m = (y0 + y1) / 2;
  const h = (y1 - y0) / 2 - 0.35;
  for (let i = 0; i < n; i++) {
    const u = u0 + p * (i + 0.5);
    const D = (s, color, off) =>
      quad4(
        out,
        'tile',
        F.P(u, m - h * s, d + off),
        F.P(u + p * 0.5 * s, m, d + off),
        F.P(u, m + h * s, d + off),
        F.P(u - p * 0.5 * s, m, d + off),
        color,
      );
    D(1, white, 0.12);
    D(0.68, lozenge, 0.16);
    if (i % 2) D(0.3, gold, 0.2);
  }
}

const T = { x: 0.4, z: -28.7, half: 12.3 }; // north tower
const N0 = [T.x - T.half, T.z - T.half];
const N1 = [T.x + T.half, T.z + T.half];

/** North tower: four alike sides of corner bay, pair, sunk pair, pair, corner bay, then the crown. */
function northTower(out, L) {
  const { x, z, half } = T;
  const inner = 9.25;
  const top = 137;
  box(out, 'brick', x - inner, z - inner, x + inner, z + inner, 15, 136.5, brick, deck);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const a = [x + sx * (sx < 0 ? half : 9.2), z + sz * (sz < 0 ? half : 9.2)];
      const b = [x + sx * (sx < 0 ? 9.2 : half), z + sz * (sz < 0 ? 9.2 : half)];
      box(out, 'brick', a[0], a[1], b[0], b[1], 15, 119.9, brick);
    }
  const sides = [
    wallFace([N1[0], N0[1]], [N0[0], N0[1]]), // Congress Street
    wallFace([N0[0], N0[1]], [N0[0], N1[1]]), // Griswold Street
    wallFace([N1[0], N1[1]], [N1[0], N0[1]]), // alley
    wallFace([N0[0], N1[1]], [N1[0], N1[1]]), // over the roof of the middle
  ];
  sides.forEach((F, side) => {
    const c = half;
    const first = side === 3 ? 26 : 0;
    const low = side === 3 ? 119 : 15;
    const rows = (a, b) => range(Math.max(a, first), b);
    for (const s of [-1, 1]) {
      const [u0, u1] = s < 0 ? [c - 9.2, c - 3.4] : [c + 3.4, c + 9.2];
      fbox(out, 'brick', F, u0, u1, low, 126, -3.1, 0, brick);
      fbox(out, 'brick', F, u0 + 0.35, u1 - 0.35, 126, top, -3.1, -1.2, brick);
      const pair = [c + s * 6.3 - 1.36, c + s * 6.3 + 1.36];
      windows(out, L, F, pair, rows(0, 23));
      windows(out, L, F, pair, rows(24, 27), { light: true });
      windows(out, L, F, pair, [28, 29], { d: -1.2, light: true });
      crest(out, L, F, pair, 126, 0);
      crest(out, L, F, pair, top, -1.2);
      piers(out, L, F, [c + s * 3.85, c + s * 8.75], 26, 127.4);
      piers(out, L, F, [c + s * 6.3], 108, 126.6, 0, 0.6);
      if (side < 3) {
        const u = c + s * 10.75;
        windows(out, L, F, [u], rows(0, 25), { light: true });
        crest(out, L, F, [u], 119.9, 0);
      }
    }
    // sunk middle in three steps
    fbox(out, 'brick', F, c - 3.4, c + 3.4, low, 114, -3.1, -0.6, brick);
    fbox(out, 'brick', F, c - 3.4, c + 3.4, 114, 127.2, -3.1, -1.9, brick);
    const mid = [c - 1.36, c + 1.36];
    windows(out, L, F, mid, rows(0, 23), { d: -0.6, light: true });
    windows(out, L, F, mid, [25, 26], { d: -1.9, light: true });
    windows(out, L, F, mid, [28, 29], { d: -3.05, light: true });
    if (side < 3) crest(out, L, F, mid, 114, -0.6);
    crest(out, L, F, mid, 127.2, -1.9);
    if (L.relief)
      for (const [y, d, a, b] of [
        [110.3, 0, c - 9.1, c - 3.5],
        [110.3, 0, c + 3.5, c + 9.1],
      ])
        if (side < 3) face(out, 'tile', F, a, b, y, y + 0.9, d + 0.05, orange);
    if (L.relief)
      for (const s of [-1, 1])
        face(out, 'tile', F, c + s * 6.3 - 2.4, c + s * 6.3 + 2.4, 133.2, 134, -1.14, orange);
  });
  crown(out, L);
}

/** Eight-pointed crown of glazed tile, 137 m to 148 m, with the flagpole. */
function crown(out, L) {
  const c = [0.3, -28];
  const R = 9.2;
  const r = 7.05;
  const ring = Array.from({ length: 16 }, (_, i) => {
    const a = (-i / 16) * Math.PI * 2;
    const q = i % 2 ? r : R;
    return [c[0] + q * Math.cos(a), c[1] + q * Math.sin(a)];
  });
  for (let i = 0; i < 16; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % 16]);
    const w = F.length;
    face(out, 'brick', F, 0, w, 136.4, 148, 0, brickDark);
    // inner side of the parapet
    const a = ring[i];
    const b = ring[(i + 1) % 16];
    const k = 0.94;
    const s = (p, y) => [c[0] + (p[0] - c[0]) * k, y, c[1] + (p[1] - c[1]) * k];
    const o = (p, y) => [p[0], y, p[1]];
    if (!L.strips) {
      quad4(out, 'brick', s(b, 146.8), s(a, 146.8), s(a, 148), s(b, 148), brickDark);
      quad4(out, 'brick', o(a, 148), o(b, 148), s(b, 148), s(a, 148), brickDark);
      tri(out, 'roof', s(a, 146.9), s(b, 146.9), [c[0], 146.9, c[1]], deck);
    } else tri(out, 'roof', o(a, 148), o(b, 148), [c[0], 148, c[1]], deck);
    const pointFirst = i % 2 === 0;
    const P = (u, y, d) => F.P(pointFirst ? u : w - u, y, d);
    const Q = (p, q, t, v, d, color) =>
      pointFirst
        ? quad4(out, 'tile', P(...p, d), P(...q, d), P(...t, d), P(...v, d), color)
        : quad4(out, 'tile', P(...q, d), P(...p, d), P(...v, d), P(...t, d), color);
    face(out, 'tile', F, 0, w, 136.6, 145.4, 0.05, black);
    if (L.strips) {
      face(out, 'tile', F, 0.2, w - 0.2, 138.4, 144.4, 0.1, gold);
      continue;
    }
    // striped point, gold lattice beside it, pale lozenge in the lattice
    for (let j = 0; j < (L.relief ? 6 : 3); j++) {
      const h = L.relief ? 1 : 2;
      const y = 138.4 + j * h;
      Q([0, y], [0.85, y], [0.85, y + h * 0.95], [0, y + h * 0.95], 0.1, j % 2 ? orange : gold);
    }
    const e = w - 0.05;
    Q([0.85, 138.4], [1.75, 138.4], [e, 141.2], [e, 142.6], 0.1, gold);
    Q([e, 140.2], [e, 141.6], [1.75, 144.4], [0.85, 144.4], 0.14, gold);
    if (L.relief) {
      Q([0.9, 141.4], [1.5, 140.2], [2.1, 141.4], [1.5, 142.6], 0.18, white);
      Q([e - 0.9, 138.4], [e, 138.4], [e, 139.5], [e - 0.45, 139.2], 0.1, white);
      Q([e - 0.45, 143.6], [e, 143.3], [e, 144.4], [e - 0.9, 144.4], 0.1, gold);
    }
  }
  box(out, 'brick', -5, -29, 2, -22.5, 146.8, 149.8, brickDark, deck);
  if (L.strips) box(out, 'metal', 0, -28.3, 0.6, -27.7, 149, 177.4, pole);
  else {
    box(out, 'metal', 0.05, -28.25, 0.55, -27.75, 149, 164, pole);
    box(out, 'metal', 0.13, -28.17, 0.47, -27.83, 164, 177.4, pole);
  }
}

const M = { x0: -9.4, x1: 10.2, z0: -16.4, z1: 27.3, top: 120.9 };

/** Long middle between the towers, five triple bays a side. */
function middle(out, L) {
  box(out, 'brick', M.x0, M.z0, M.x1, M.z1, 24, M.top, brick, deck);
  box(out, 'brick', -4.6, 4.8, 6, 12.2, 120.5, 124.6, brickDark, deck);
  box(out, 'brick', 2.6, -17.5, 8.9, -9.9, 120.5, 135.9, brick, deck);
  if (!L.strips) box(out, 'brick', -1.5, -3.9, 9.4, 0.1, 120.5, 124, brickDark, deck);
  // brick stage over the banking floors, stepped back to the shaft
  box(out, 'brick', -11.9, -16.5, 12.7, 27.4, 15, 25.9, brick, deck);
  for (const F of [
    wallFace([M.x0, -16.4], [M.x0, 27.3]),
    wallFace([M.x1, 27.3], [M.x1, -16.4]),
  ]) {
    const n = 5;
    const p = F.length / n;
    for (let i = 0; i < n; i++) {
      const us = [-2.7, 0, 2.7].map((o) => p * (i + 0.5) + o);
      windows(out, L, F, us, range(2, 25));
      crest(out, L, F, us, M.top, 0);
    }
    piers(out, L, F, range(1, n - 1).map((i) => p * i), 26, M.top + 2);
  }
  for (const F of [wallFace([-11.9, -16.4], [-11.9, 27.3]), wallFace([12.7, 27.3], [12.7, -16.4])]) {
    const p = F.length / 5;
    for (let i = 0; i < 5; i++) {
      if (L.strips) continue;
      const us = [-2.7, 0, 2.7].map((o) => p * (i + 0.5) + o);
      windows(out, L, F, us, [0]);
      if (L.relief) {
        fbox(out, 'brick', F, p * (i + 0.5) - 3.7, p * (i + 0.5) + 3.7, 19, 23.4, -0.2, 0.3, brick);
        windows(out, L, F, us, [0], { d: 0.3 });
        face(out, 'tile', F, p * (i + 0.5) - 3.7, p * (i + 0.5) + 3.7, 24.4, 24.9, 0.05, orange);
      }
    }
  }
}

/** South tower on Larned Street: cut corners over low corner blocks, then two steps to the top. */
function southTower(out, L) {
  box(out, 'brick', -11.9, 27.3, 12.7, 41.5, 15, 41.6, brick, deck);
  const ring = [
    [-7.9, 41.5],
    [8.7, 41.5],
    [12.7, 37.9],
    [12.7, 30.4],
    [10.2, 27.3],
    [-9.4, 27.3],
    [-11.9, 30],
    [-11.9, 37.9],
  ];
  const wall = (from, to, a, b, lid) => {
    const q = ring.map(([x, z]) => [0.4 + (x - 0.4) * from, 34.4 + (z - 34.4) * from]);
    q.forEach((p, i) => {
      const n = q[(i + 1) % q.length];
      quad4(out, 'brick', [p[0], a, p[1]], [n[0], a, n[1]], [n[0], b, n[1]], [p[0], b, p[1]], brick);
      if (lid) tri(out, 'roof', [p[0], b, p[1]], [n[0], b, n[1]], [0.4, b, 34.4], deck);
    });
    return to;
  };
  wall(1, 1, 41, 112.2, true);
  wall(0.93, 1, 112, 116.4, true);
  box(out, 'brick', -8.3, 27.4, 9.1, 40.3, 112, 121, brick, deck);
  box(out, 'brick', -6.4, 27.2, 7.3, 39.8, 120.5, 129, brick, deck);
  box(out, 'brick', -2.5, 28, 5.1, 32, 128.5, 131.8, brickDark, deck);

  const S = wallFace([-7.9, 41.5], [8.7, 41.5]);
  const c = S.length / 2;
  for (const o of [-5.5, 0, 5.5]) {
    const us = [c + o - 1.35, c + o + 1.35];
    windows(out, L, S, us, range(6, 23), { light: o === 0 });
    crest(out, L, S, us, 112.2, 0);
  }
  piers(out, L, S, [c - 2.75, c + 2.75], 42, 113.6);
  for (const [a, b] of [
    [[8.7, 41.5], [12.7, 37.9]],
    [[-11.9, 37.9], [-7.9, 41.5]],
  ]) {
    const F = wallFace(a, b);
    windows(out, L, F, [F.length / 2], range(6, 22), { light: true });
    crest(out, L, F, [F.length / 2], 112.2, 0);
  }
  for (const F of [wallFace([12.7, 37.9], [12.7, 30.4]), wallFace([-11.9, 30], [-11.9, 37.9])]) {
    const us = [F.length / 2 - 1.35, F.length / 2 + 1.35];
    windows(out, L, F, us, range(6, 23));
    crest(out, L, F, us, 112.2, 0);
  }
  const E = wallFace([-11.9, 41.5], [12.7, 41.5]);
  for (const o of [-5.5, 0, 5.5]) windows(out, L, E, [12.4 + o - 1.35, 12.4 + o + 1.35], range(1, 5), { light: o === 0 });
  for (const u of [1.5, 23.1]) {
    windows(out, L, E, [u], range(1, 4), { light: true });
    crest(out, L, E, [u], 41.6, 0);
  }
  for (const F of [wallFace([12.7, 41.5], [12.7, 27.3]), wallFace([-11.9, 27.3], [-11.9, 41.5])]) {
    const us = F.normal[0] < 0 ? [3.4, 6.1, 9.4, 12.7] : [1.5, 4.8, 8.1, 10.8];
    windows(out, L, F, [us[0], us[1]], range(1, 4));
    windows(out, L, F, [us[2], us[3]], range(1, 4));
  }
  // enclosed bridge to One Woodward Avenue, high over Larned Street
  abox(out, 'stone', [9.3, 56.7, 41.4], [12.7, 60.1, 68.9], tan);
  if (!L.strips)
    for (const F of [wallFace([9.3, 41.6], [9.3, 68.8]), wallFace([12.7, 68.8], [12.7, 41.6])])
      face(out, 'glass', F, 0.8, F.length - 0.6, 57.8, 59.2, 0.05, glass);
  abox(out, 'brick', [9.1, 56, 37.4], [12.7, 61.4, 41.45], brick);
  // the two steps over the main walls
  for (const [x0, z0, x1, z1, y, k] of [
    [-8.3, 27.4, 9.1, 40.3, 121, [25]],
    [-6.4, 27.2, 7.3, 39.8, 129, [27, 28]],
  ])
    for (const F of [wallFace([x0, z1], [x1, z1]), wallFace([x1, z1], [x1, z0]), wallFace([x0, z0], [x0, z1])]) {
      const m = F.length / 2;
      const us = [m - 4.2, m - 1.4, m + 1.4, m + 4.2];
      windows(out, L, F, us, k);
      crest(out, L, F, us, y, 0);
    }
}

/** Tan stone of the lower floors with tile bands, great arched windows and the entrance. */
function base(out, L) {
  const e = 0.15;
  abox(out, 'stone', [-11.9 - e, FOOT, -41 - e], [12.7 + e, 15.9, 41.5 + e], tan, { bottom: false });
  abox(out, 'stone', [-11.9 - e, 15.9, -41 - e], [12.7 + e, 19.7, -16.2], tan, { bottom: false });
  abox(out, 'stone', [-11.9, 15.9, 41], [12.7, 19.7, 41.5 + e], tan, { bottom: false });
  const N = wallFace([12.7, -41], [-11.9, -41]);
  const S = wallFace([-11.9, 41.5], [12.7, 41.5]);
  const W = wallFace([-11.9, -41], [-11.9, 41.5]);
  const E = wallFace([12.7, 41.5], [12.7, -41]);
  const half = 0.64;
  const cols = [1.55, 4.64, 7.36, 10.94, 13.66, 17.24, 19.96, 23.05];

  // white tile over the ends, green along the sides
  for (const F of [N, S]) {
    tileBand(out, L, F, 0, F.length, 19.7, 23.1, 0.1, white, green);
    for (const u of cols) {
      if (L.strips) continue;
      if (L.relief) pointed(out, 'tile', F, u, half + 0.25, 19.6, 22.3, 24, 0.34, brickDark);
      pointed(out, 'glass', F, u, half, 20, 22.2, 23.5, L.relief ? 0.38 : 0.24, glass);
    }
    if (L.strips) {
      face(out, 'glass', F, 1, F.length - 1, 5, 18.4, e + 0.05, tanDark);
      continue;
    }
    for (const u of cols) {
      pointed(out, 'glass', F, u, half, row(-1) - 1, row(-1) + 0.7, row(-1) + 1.5, e + 0.05, glass);
      for (const k of [-2, -3, -4]) face(out, 'glass', F, u - half, u + half, row(k) - 1, row(k) + 1.05, e + 0.05, glass);
    }
    for (const u of [4.64, 7.36, 10.94, 13.66, 17.24, 19.96])
      face(out, 'glass', F, u - 0.9, u + 0.9, 0.3, 3.7, e + 0.05, glass);
  }
  // the north tower keeps the white band on its flanks too
  tileBand(out, L, wallFace([-11.9, -41], [-11.9, -16.4]), 0, 24.6, 19.7, 23.1, 0.1, white, green);
  tileBand(out, L, wallFace([12.7, -16.4], [12.7, -41]), 0, 24.6, 19.7, 23.1, 0.1, white, green);
  tileBand(out, L, W, 24.7, W.length, 15.9, 19, e, green, green);
  tileBand(out, L, E, 0, E.length - 24.7, 15.9, 19, e, green, green);

  for (const F of [W, E]) {
    const street = F === W;
    const at = (z) => (street ? z + 41 : 41.5 - z);
    const d = e + 0.05;
    // windows of the two ends
    for (const z of [-39.5, -35.7, -21.7, -18, 29.2, 31.9, 35.6, 39.6]) {
      if (L.strips) continue;
      const north = z < 0;
      if (north) {
        if (L.relief) pointed(out, 'tile', F, at(z), half + 0.25, 19.6, 22.3, 24, 0.34, brickDark);
        pointed(out, 'glass', F, at(z), half, 20, 22.2, 23.5, L.relief ? 0.38 : 0.24, glass);
        if (Math.abs(z) > 30 || !street) pointed(out, 'glass', F, at(z), half, row(-1) - 1.4, row(-1) + 0.7, row(-1) + 1.5, d, glass);
      } else {
        pointed(out, 'glass', F, at(z), half, 16.2, 18.6, 19.9, e + 0.3, glass);
        if (L.relief) pointed(out, 'tile', F, at(z), half + 0.25, 16, 18.7, 20.4, e + 0.26, brickDark);
      }
      if (street && z > -22 && z < 0) continue;
      pointed(out, 'glass', F, at(z), half, row(-2) - 1, row(-2) + 0.6, row(-2) + 1.4, d, glass);
      for (const k of [-3, -4, -5]) face(out, 'glass', F, at(z) - half, at(z) + half, row(k) - 1, row(k) + 1.05, d, glass);
    }
    // five banking-hall arches with small lights between them
    const bays = range(0, 4).map((i) => -11.9 + 8.7 * i);
    for (const z of bays) {
      if (!street) {
        if (!L.strips)
          for (const o of [-2.7, 0, 2.7])
            for (const k of [-1, -2, -3, -4]) face(out, 'glass', F, at(z + o) - half, at(z + o) + half, row(k) - 1, row(k) + (k === -1 ? 0.3 : 1), k === -1 ? e + 0.24 : d, glass);
        continue;
      }
      if (L.relief) {
        pointed(out, 'stone', F, at(z), 2.15, 0.6, 9.8, 13.3, e + 0.05, tanDark);
        for (const u of [-1.1, 0, 1.1]) face(out, 'metal', F, at(z) + u - 0.07, at(z) + u + 0.07, 1.4, u ? 11 : 12.2, e + 0.14, bronze);
        for (const y of [3.4, 5.4, 7.4, 9.4]) face(out, 'metal', F, at(z) - 1.7, at(z) + 1.7, y - 0.07, y + 0.07, e + 0.14, bronze);
        for (const o of [-0.8, 0.8]) pointed(out, 'glass', F, at(z) + o, 0.4, 13.6, 14.6, 15.2, d, glass);
      }
      pointed(out, 'glass', F, at(z), 1.75, 1.2, 9.7, 12.7, L.relief ? e + 0.1 : d, L.strips ? tanDark : glass);
      if (L.strips) continue;
      pointed(out, 'glass', F, at(z), half, 16.2, 18.6, 19.9, e + 0.3, glass);
      if (z > -11) pointed(out, 'glass', F, at(z - 4.35), 0.5, 10.4, 12.4, 13.4, d, glass);
      if (z > -11) pointed(out, 'glass', F, at(z - 4.35), half, 16.2, 18.6, 19.9, e + 0.3, glass);
    }
  }
  // Griswold Street entrance under its tall arch in the north tower
  const g = W;
  const u = -28.7 + 41;
  if (L.strips) {
    pointed(out, 'glass', g, u, 2.4, 0.4, 12, 16.4, 0.22, tanDark);
    return;
  }
  pointed(out, 'tile', g, u, 3.3, 0, 12.4, 17.6, 0.24, orange);
  pointed(out, 'tile', g, u, 2.8, 0, 12.3, 16.8, 0.29, gold);
  pointed(out, 'glass', g, u, 2.4, 4, 12.2, 16.1, 0.34, glass);
  face(out, 'metal', g, u - 2.4, u + 2.4, 0, 4, 0.34, bronze);
  if (!L.relief) return;
  for (const o of [-1.55, 0, 1.55]) face(out, 'glass', g, u + o - 0.62, u + o + 0.62, 0.2, 3, 0.38, glass);
  for (const o of [-1.2, 0, 1.2]) face(out, 'metal', g, u + o - 0.08, u + o + 0.08, 4, o ? 13.6 : 15.4, 0.4, bronze);
  for (const y of [6, 8, 10, 12]) face(out, 'metal', g, u - 2.3, u + 2.3, y - 0.08, y + 0.08, 0.4, bronze);
}

function guardian(out, name) {
  const L = levels[name];
  base(out, L);
  middle(out, L);
  southTower(out, L);
  northTower(out, L);
}

export const buildMaster = (out) => guardian(out, 'master');
export const buildDistrict = (out) => guardian(out, 'district');
export const buildSkyline = (out) => guardian(out, 'skyline');
