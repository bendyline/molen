/**
 * Fisher Building, Detroit. Masses and heights come from the USGS lidar of 2017 and the mapped
 * building parts; bays, arches, portal and colors from openly licensed photographs. Local +Z is the
 * West Grand Boulevard front, +X the Second Avenue side, y = 0 the sidewalk.
 */
import {
  abox,
  fan,
  fbox,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { graph: 'stone_marble', slot: 'wall', roughness: 0.82, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.86, metallic: 0 },
  flat: { graph: 'membrane', slot: 'roof', roughness: 0.88, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.72, metallic: 0 },
  gold: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.51, metallic: 0.19 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'office glazing',
    slot: 'window',
    roughness: 0.31,
    metallic: 0.03,
  },
};

const marble = rgb('c6b394');
const pale = rgb('d0bf9f');
const spandrel = rgb('8b7d69');
const granite = rgb('a29c91');
const portal = rgb('837c72');
const glass = rgb('45505a');
const mixed = rgb('6d6a63');
const deck = rgb('9d988c');
const brick = rgb('a5957f');
const tile = rgb('5a8a6e');
const tileDark = rgb('4b7a60');
const gold = rgb('c0a04a');
const verdigris = rgb('62a596');
const red = rgb('b23c33');
const white = rgb('e6e4dc');

const FLOOR = 3.72;
const FIRST = 17.4; // center of the first window row over the granite base
const levels = {
  skyline: { strips: true, piers: false, base: 0, arc: 3, portal: 0 },
  district: { strips: false, pairs: false, piers: true, base: 1, arc: 4, portal: 1 },
  master: { strips: false, pairs: true, piers: true, base: 2, arc: 8, portal: 2, sash: true },
};

const face = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

function arch(out, slot, F, u, y0, spring, half, d, color, steps) {
  const head = roundArch(half, steps)
    .reverse()
    .map(([du, dy]) => F.P(u + du, spring + dy, d));
  fan(out, slot, [F.P(u - half, y0, d), F.P(u + half, y0, d), ...head.slice(0, -1), F.P(u - half, spring, d)], color);
}

/** One bay of office windows: `n` lights side by side around u, rows centered at each y. */
function bay(out, L, F, u, n, rows, { arched = -1, pitch = 2 } = {}) {
  if (!rows.length) return;
  const half = 0.62;
  const span = ((n - 1) * pitch) / 2 + half;
  const low = rows[0] - 1.5;
  const high = rows.at(-1) + 1.45;
  if (L.strips) {
    face(out, 'glass', F, u - span, u + span, low, high, 0.06, mixed);
    return;
  }
  face(out, 'stone', F, u - span - 0.12, u + span + 0.12, low, high, 0.05, spandrel);
  rows.forEach((y, row) => {
    const lights = L.pairs ? Array.from({ length: n }, (_, i) => u - ((n - 1) * pitch) / 2 + i * pitch) : [u];
    const h = L.pairs ? half : span;
    for (const x of lights) {
      if (L.pairs && row === arched) arch(out, 'glass', F, x, y - 1.05, y + 0.55, h, 0.1, glass, 6);
      else face(out, 'glass', F, x - h, x + h, y - 1.05, y + 1.05, 0.1, glass);
      if (L.sash) face(out, 'stone', F, x - h, x + h, y - 0.05, y + 0.05, 0.14, pale);
    }
  });
  if (L.pairs)
    for (let i = 1; i < n; i++) {
      const x = u - (n * pitch) / 2 + i * pitch;
      fbox(out, 'stone', F, x - 0.17, x + 0.17, low, high + 0.4, 0, 0.26, pale);
    }
}

/** Full-height piers whose heads stand over the parapet by turns. */
function piers(out, L, F, at, y0, y1, width = 1.0) {
  if (!L.piers) return;
  // corner piers stay clear of the next wall's plane
  const inset = width / 2 + 0.07;
  at.forEach((v, i) => {
    const u = Math.min(Math.max(v, inset), F.length - inset);
    fbox(out, 'stone', F, u - width / 2, u + width / 2, y0, y1 + (i % 2 ? 1.7 : 0.9), -0.3, 0.42, pale);
  });
}

const rowsTo = (top, from = 0) => {
  const rows = [];
  for (let k = from; FIRST + FLOOR * k + 1.6 < top; k++) rows.push(FIRST + FLOOR * k);
  return rows;
};
/** The 11-storey wings: seven rows, the last with round heads, then a high attic row. */
const wingRows = (from = 0) => rowsTo(41.6, from);

/** A wing wall of `n` paired bays, with the granite base of shop arches and paired windows. */
function wingWall(out, L, a, b, n, { margin = 0.6, from = 0, base = 0.36, top = 47.6 } = {}) {
  const F = wallFace(a, b);
  const pitch = (F.length - 2 * margin) / n;
  const at = (i) => margin + pitch * (i + 0.5);
  for (let i = 0; i < n; i++) {
    const rows = wingRows(from);
    bay(out, L, F, at(i), 2, L.strips ? [...rows, 45.1] : rows, { arched: rows.length - 1 });
    if (!L.strips) bay(out, L, F, at(i), 2, [45.1]);
    if (base) baseBay(out, L, F, at(i), pitch, base);
  }
  piers(out, L, F, Array.from({ length: n + 1 }, (_, i) => margin + pitch * i), from ? 24 : 16, top);
}

/** `shift` is the distance from the marble wall out to the face of the granite base. */
function baseBay(out, L, F, u, pitch, shift = 0.36) {
  if (!L.base) {
    face(out, 'glass', F, u - pitch * 0.33, u + pitch * 0.33, 1, 12.9, shift + 0.05, mixed);
    return;
  }
  arch(out, 'glass', F, u, 0.7, 5.9, 1.85, shift + 0.05, glass, L.arc);
  if (L.base > 1) {
    fbox(out, 'base', F, u - 1.85, u + 1.85, 3.5, 4.3, shift, shift + 0.14, portal);
    for (const s of [-1, 1]) arch(out, 'glass', F, u + s * 0.95, 9.8, 12.6, 0.72, shift + 0.05, glass, 6);
  } else face(out, 'glass', F, u - 1.6, u + 1.6, 9.8, 13, shift + 0.05, glass);
}

function masses(out, L) {
  const stone = (x0, z0, x1, z1, y0, y1, color = marble, top = deck) => {
    abox(out, 'stone', [x0, y0, z0], [x1, y1 - 0.9, z1], color, { bottom: false });
    // the roof lies behind a parapet
    const t = 0.5;
    const lid = (y) =>
      quad4(
        out,
        'flat',
        [x0 + t, y, z1 - t],
        [x1 - t, y, z1 - t],
        [x1 - t, y, z0 + t],
        [x0 + t, y, z0 + t],
        top,
      );
    if (L.pairs) {
      abox(out, 'stone', [x0, y1 - 0.9, z1 - t], [x1, y1, z1], color, { bottom: false });
      abox(out, 'stone', [x0, y1 - 0.9, z0], [x1, y1, z0 + t], color, { bottom: false });
      abox(out, 'stone', [x0, y1 - 0.9, z0 + t], [x0 + t, y1, z1 - t], color, { bottom: false });
      abox(out, 'stone', [x1 - t, y1 - 0.9, z0 + t], [x1, y1, z1 - t], color, { bottom: false });
      lid(y1 - 0.85);
    } else {
      abox(out, 'stone', [x0, y1 - 0.9, z0], [x1, y1, z1], color, { bottom: false });
      lid(y1 + 0.05);
    }
  };
  const box = (x0, z0, x1, z1, y0, y1, color = brick) =>
    abox(out, 'stone', [x0, y0, z0], [x1, y1, z1], color, { bottom: false });

  // granite base under both wings and the tower, 0.36 m proud of the marble
  const B = 0.36;
  const footing = -1.6;
  abox(out, 'base', [-58.9 - B, footing, 20.8], [-13.4, 15.2, 53.2 + B], granite, { bottom: false });
  abox(out, 'base', [-59.05 - B, 15.2, 34.5], [-13.4, 16, 53.4 + B], portal, { bottom: false });
  abox(out, 'base', [21, footing, -61.4 - B], [39.6 + B, 15.2, 30.6], granite, { bottom: false });
  abox(out, 'base', [21.2, 15.2, -61.55 - B], [39.75 + B, 16, 30.6], portal, { bottom: false });
  abox(out, 'base', [-13.8, footing, 29.6], [39.8 + B, 15.2, 52.6 + B], granite, { bottom: false });
  abox(out, 'base', [-13.8, 15.2, 29.6], [39.95 + B, 16, 52.8 + B], portal, { bottom: false });
  abox(out, 'base', [-2.9 - B, footing, 40], [28.6 + B, 15.2, 54.6 + B], granite, { bottom: false });
  abox(out, 'base', [-3.05 - B, 15.2, 40], [28.75 + B, 16, 54.8 + B], portal, { bottom: false });

  // wings
  stone(-58.9, 35.1, -41.5, 53.2, 16, 48.8);
  stone(-41.6, 35.1, -13.5, 52.3, 16, 47.7);
  stone(21.5, -61.4, 39.6, -38.6, 16, 48.8);
  stone(21.5, -38.7, 39.2, 30.4, 16, 47.7);
  // plant rooms on the wings and the higher blocks behind the Second Avenue front
  box(-33.2, 36, -21.4, 43, 46.5, 51);
  box(-54, 40, -36, 47.5, 46.5, 49);
  box(22, -27.8, 33, -0.6, 46.5, 55.4);
  box(20, -20, 33.2, -5.8, 46.4, 59.1);
  box(8, -28.2, 20.6, -11.8, footing, 50.7);
  box(1.1, -36.6, 10.7, -11.9, footing, 46.2);

  // theatre, its stage and the arcade behind the boulevard wing
  box(-47.8, -12, -4.8, 25, footing, 31.4);
  box(-58.9, -17, -44.6, 21, footing, 32.3);
  box(-52.7, -22.8, -44.5, -16.9, footing, 5.1);
  box(-40.6, -22.1, -31.3, -11.9, footing, 5.4);
  box(-14, 24, 21.6, 30.4, footing, 16.4);
  box(-4.9, -11.9, 21.6, 24.1, footing, 16.6);
  box(-4.9, -11.8, 20.2, 24, 16.5, 20.2);
  if (L.piers) box(2.4, -10, 17, 18, 20.1, 22.8);
  // covered way over the service lane on the west side
  abox(out, 'stone', [-66.3, 4.4, 11], [-59.1, 6.5, 34.8], brick);
  for (const z of L.pairs ? [11.4, 19, 26.6, 34.2] : [11.4, 34.2])
    abox(out, 'base', [-66.2, footing, z - 0.35], [-65.5, 4.5, z + 0.35], granite, { bottom: false });
  // Second Avenue entrance
  abox(out, 'base', [39.5, footing, -2.2], [43, 4.4, 14.6], granite, { bottom: false });

  // tower: four tiers, the corners of each lower than its broad faces
  stone(-14.2, 30, 39.8, 52.4, 16, 48.4);
  stone(-12.9, 30.2, 37.8, 52.2, 47.4, 58.3);
  stone(-14.4, 35, 39.7, 47.7, 47.4, 61.9);
  stone(-7.4, 29.9, 33.1, 52.2, 57.3, 80.7);
  stone(-9.2, 34.8, 34.8, 48, 60.9, 85.5);
  stone(2.8, 26.7, 22.6, 31, 16, 85.8);
  stone(-2.8, 28.4, 28.5, 53, 79.7, 102.4);
  stone(-4.6, 34.4, 30, 47.7, 84.5, 100.6);
  // the boulevard face runs through all tiers, with a sunk middle between two flanks
  stone(-2.9, 50, 4.4, 54.6, 16, 102.4);
  stone(21.4, 50, 28.6, 54.6, 16, 102.4);
  stone(4.3, 50, 21.5, 53.3, 16, 111.4);
  stone(-0.1, 31.1, 26.2, 52.4, 99.6, 111.4);
}

function crown(out, L) {
  // hipped green tile roof with a gilded ridge, 110.6 m to 127.4 m
  const e = [1.4, 32.6, 24.8, 50.9];
  const ridge = [9.2, 17.2, 41.75];
  const y0 = 110.6;
  const y1 = 127.4;
  const at = (t) => {
    const k = (a, b) => a + (b - a) * t;
    return [
      [k(e[0], ridge[0]), k(y0, y1), k(e[3], ridge[2])],
      [k(e[2], ridge[1]), k(y0, y1), k(e[3], ridge[2])],
      [k(e[2], ridge[1]), k(y0, y1), k(e[1], ridge[2])],
      [k(e[0], ridge[0]), k(y0, y1), k(e[1], ridge[2])],
    ];
  };
  const steps = L.base > 1 ? 9 : L.piers ? 5 : 2;
  const cut = 0.84;
  for (let i = 0; i < steps; i++) {
    const a = at((cut * i) / steps);
    const b = at((cut * (i + 1)) / steps);
    for (let s = 0; s < 4; s++)
      quad4(out, 'roof', a[s], a[(s + 1) % 4], b[(s + 1) % 4], b[s], i % 2 ? tile : tileDark);
  }
  const c = at(cut);
  const [w, x] = [
    [ridge[0], y1, ridge[2]],
    [ridge[1], y1, ridge[2]],
  ];
  quad4(out, 'gold', c[0], c[1], x, w, gold);
  quad4(out, 'gold', c[2], c[3], w, x, gold);
  tri(out, 'gold', c[1], c[2], x, gold);
  tri(out, 'gold', c[3], c[0], w, gold);
  if (L.piers) {
    // gilded hips
    const low = at(0.5);
    const high = at(cut);
    for (let s = 0; s < 4; s++) {
      const p = low[s];
      const q = high[s];
      const o = [s === 0 || s === 3 ? -0.18 : 0.18, 0.12, s < 2 ? 0.18 : -0.18];
      const P = (v, k) => [v[0] + o[0] * k[0], v[1] + o[1], v[2] + o[2] * k[1]];
      quad4(out, 'gold', P(p, [1, -4]), P(p, [1, 1]), P(q, [1, 1]), P(q, [1, -3]), gold);
      quad4(out, 'gold', P(p, [1, 1]), P(p, [1, -4]), P(q, [1, -3]), P(q, [1, 1]), gold);
      quad4(out, 'gold', P(p, [1, 1]), P(p, [-4, 1]), P(q, [-3, 1]), P(q, [1, 1]), gold);
      quad4(out, 'gold', P(p, [-4, 1]), P(p, [1, 1]), P(q, [1, 1]), P(q, [-3, 1]), gold);
    }
  }
  // bronze lantern, 134.7 m, and the aerial mast beside it
  abox(out, 'gold', [14.8, 126.4, 40.6], [17, 130.4, 42.8], verdigris, { bottom: false });
  const tip = [15.9, 134.72, 41.7];
  const q = [
    [14.8, 130.4, 42.8],
    [17, 130.4, 42.8],
    [17, 130.4, 40.6],
    [14.8, 130.4, 40.6],
  ];
  for (let s = 0; s < 4; s++) tri(out, 'gold', q[s], q[(s + 1) % 4], tip, verdigris);
  const bands = L.base > 1 ? 7 : L.piers ? 7 : 1;
  for (let i = 0; i < bands; i++) {
    const h = (22 / bands) * i;
    const r = 0.42 - 0.03 * i;
    abox(
      out,
      'gold',
      [10.4 - r, 127 + h, 41.75 - r],
      [10.4 + r, 127 + h + 22 / bands, 41.75 + r],
      bands === 1 || i % 2 === 0 ? red : white,
      { bottom: false },
    );
  }
}

/** Three tall round-headed windows under the top storeys; every side of the tower has them. */
function belvedere(out, L, F, us, half, attic = false) {
  for (const u of us) {
    if (L.strips) face(out, 'glass', F, u - half, u + half, 90.6, 98, 0.06, mixed);
    else arch(out, 'glass', F, u, 90.6, 98.2 - half, half, 0.1, glass, L.arc);
    if (!L.sash) continue;
    for (const y of [92.8, 95])
      face(out, 'stone', F, u - half, u + half, y - 0.09, y + 0.09, 0.14, spandrel);
    if (!attic) continue;
    for (const s of [-0.5, 0.5]) arch(out, 'glass', F, u + s * half * 1.1, 100, 101, 0.34, 0.1, glass, 4);
    for (const s of [-0.5, 0.5])
      face(out, 'glass', F, u + s * half - 0.3, u + s * half + 0.3, 105, 108.2, 0.1, glass);
  }
}

function tower(out, L) {
  // boulevard front, +Z
  const west = wallFace([-2.9, 54.6], [4.4, 54.6]);
  const east = wallFace([21.4, 54.6], [28.6, 54.6]);
  for (const F of [west, east]) {
    bay(out, L, F, F.length / 2, 2, rowsTo(88));
    bay(out, L, F, F.length / 2, 1, L.strips ? [92, 98.6] : [92, 95.6, 99]);
    piers(out, L, F, [0.5, F.length - 0.5], 16, 102.4, 0.9);
    if (L.base) baseBay(out, L, F, F.length / 2, F.length, 0.36);
  }
  const mid = wallFace([4.3, 53.3], [21.5, 53.3]);
  const strips = [
    [2.6, 2],
    [8.6, 3],
    [14.6, 2],
  ];
  for (const [u, n] of strips) bay(out, L, mid, u, n, rowsTo(89), { pitch: 1.75 });
  belvedere(out, L, mid, strips.map(([u]) => u), 1.65, true);
  piers(out, L, mid, [0.5, 5.45, 11.75, 16.7], 16, 111.4, 0.8);

  // tower shoulders either side of it
  const shoulder = (a, b, n, top, dz = 0) => {
    const F = wallFace(a, b);
    const p = F.length / n;
    for (let i = 0; i < n; i++) {
      const u = p * (i + 0.5);
      const full = rowsTo(i === (dz > 0 ? n - 1 : 0) ? 48 : top);
      bay(out, L, F, u, 2, full);
      baseBay(out, L, F, u, p, 0.56);
    }
    piers(out, L, F, Array.from({ length: n - 1 }, (_, i) => p * (i + 1)), 16, 58.3);
  };
  shoulder([-13.6, 52.4], [-2.9, 52.4], 2, 58, -1);
  shoulder([28.6, 52.4], [39.8, 52.4], 2, 58, 1);

  // Second Avenue side, +X, and the matching west side
  const side = (x, sign, tier, y0, y1, z0, z1, n, first, low) => {
    const F = sign > 0 ? wallFace([x, z1], [x, z0]) : wallFace([x, z0], [x, z1]);
    const p = F.length / n;
    for (let i = 0; i < n; i++) {
      const rows = rowsTo(y1, first).filter((y) => y > y0 + 1.4);
      bay(out, L, F, p * (i + 0.5), tier, rows, { arched: rows.length - 1 });
      if (low) baseBay(out, L, F, p * (i + 0.5), p, 0.36);
    }
    piers(out, L, F, Array.from({ length: n + 1 }, (_, i) => p * i), y0, y1);
  };
  side(39.8, 1, 2, 16, 48.4, 30, 52.4, 4, 0, true);
  side(39.7, 1, 2, 48.4, 61.9, 35, 47.7, 2, 8, false);
  side(-14.4, -1, 2, 48.8, 61.9, 35, 47.7, 2, 8, false);
  side(34.8, 1, 1, 61.9, 85.5, 34.8, 48, 3, 11, false);
  side(-9.2, -1, 1, 61.9, 85.5, 34.8, 48, 3, 11, false);
  const back = wallFace([22.6, 26.7], [2.8, 26.7]);
  for (const u of [3.4, 9.9, 16.4]) bay(out, L, back, u, 2, rowsTo(85, 1));
  piers(out, L, back, [0.5, 6.6, 13.2, 19.3], 21, 85.8);
  for (const F of [
    wallFace([30, 47.7], [30, 34.4]),
    wallFace([-4.6, 34.4], [-4.6, 47.7]),
    wallFace([22.7, 28.4], [2.9, 28.4]),
  ]) {
    const p = F.length / 3;
    belvedere(out, L, F, [p * 0.5, p * 1.5, p * 2.5], 1.25);
    piers(out, L, F, [0.5, p, 2 * p, F.length - 0.5], 85.5, 100.6, 0.8);
  }
  for (const F of [
    wallFace([26.2, 52.4], [26.2, 31.1]),
    wallFace([-0.1, 31.1], [-0.1, 52.4]),
    wallFace([26.2, 31.1], [-0.1, 31.1]),
  ]) {
    const n = 6;
    const p = F.length / n;
    if (!L.strips)
      for (let i = 0; i < n; i++)
        bay(out, L, F, p * (i + 0.5), 1, [106.4]);
    piers(out, L, F, Array.from({ length: n - 1 }, (_, i) => p * (i + 1)), 102, 111.4, 0.8);
  }
}

/** Buttressed boulevard portal with its tall window, gilded doors and bronze eagles. */
function entrance(out, L) {
  const F = wallFace([4.3, 55], [21.5, 55]);
  const c = 8.6;
  fbox(out, 'base', F, c - 3.6, c + 3.6, -1.6, 21.6, -2, 0.75, portal);
  for (const s of [-1, 1]) fbox(out, 'base', F, c + s * 5.6 - 2, c + s * 5.6 + 2, -1.6, 16.6, -2, 0.55, portal);
  if (!L.portal) {
    face(out, 'glass', F, c - 2.2, c + 2.2, 0.4, 12, 0.8, mixed);
    return;
  }
  arch(out, 'base', F, c, 0, 9.8, 2.75, 0.8, granite, L.arc);
  arch(out, 'glass', F, c, 3.7, 9.7, 2.2, 0.86, glass, L.arc);
  fbox(out, 'gold', F, c - 2.2, c + 2.2, 0, 3.7, 0.75, 0.98, gold);
  for (const s of [-1, 0, 1]) {
    face(out, 'glass', F, c + s * 2.05 - 0.6, c + s * 2.05 + 0.6, 14.4, 20.2, 0.8, glass);
    if (s) {
      arch(out, 'glass', F, c + s * 5.6, 0.6, 6.2, 1.35, 0.6, glass, L.arc);
      face(out, 'glass', F, c + s * 5.6 - 1.2, c + s * 5.6 + 1.2, 9.6, 13, 0.6, glass);
    }
  }
  if (L.portal < 2) return;
  for (const x of [-1.5, 0, 1.5]) fbox(out, 'gold', F, c + x - 0.06, c + x + 0.06, 3.7, 10.6, 0.88, 0.96, portal);
  for (const y of [5.6, 7.6, 9.6]) fbox(out, 'gold', F, c - 2.1, c + 2.1, y - 0.06, y + 0.06, 0.88, 0.95, portal);
  for (const x of [-3.45, -1.05, 1.05, 3.45]) {
    fbox(out, 'base', F, c + x - 0.42, c + x + 0.42, Math.abs(x) > 2 ? 0 : 13, Math.abs(x) > 2 ? 19.6 : 22.8, 0.7, 1.25, portal);
    fbox(out, 'gold', F, c + x - 0.3, c + x + 0.3, Math.abs(x) > 2 ? 19.6 : 22.8, Math.abs(x) > 2 ? 20.8 : 24.6, 0.72, 1.2, verdigris);
  }
  for (const x of [-7.5, 7.5]) {
    fbox(out, 'base', F, c + x - 0.45, c + x + 0.45, 0, 17.2, 0.5, 1.05, portal);
    fbox(out, 'gold', F, c + x - 0.3, c + x + 0.3, 17.2, 18.6, 0.55, 1, verdigris);
  }
}

function fisher(out, name) {
  const L = levels[name];
  masses(out, L);
  crown(out, L);
  tower(out, L);
  entrance(out, L);
  // west wing: end pavilion of three bays, then five to the tower
  wingWall(out, L, [-58.9, 53.2], [-41.5, 53.2], 3);
  wingWall(out, L, [-41.5, 52.3], [-13.6, 52.3], 5, { base: 1.26 });
  wingWall(out, L, [-58.9, 35.1], [-58.9, 53.2], 3);
  wingWall(out, L, [-14.2, 35.1], [-58.9, 35.1], 8, { base: 0 });
  // Second Avenue wing
  wingWall(out, L, [39.2, 30], [39.2, -38.6], 13, { base: 0.76 });
  wingWall(out, L, [39.6, -38.6], [39.6, -61.4], 4, { margin: 1.2 });
  wingWall(out, L, [39.6, -61.4], [21.5, -61.4], 3);
  wingWall(out, L, [21.5, 0], [21.5, 26.5], 5, { from: 2, base: 0 });
}

export const buildMaster = (out) => fisher(out, 'master');
export const buildDistrict = (out) => fisher(out, 'district');
export const buildSkyline = (out) => fisher(out, 'skyline');
