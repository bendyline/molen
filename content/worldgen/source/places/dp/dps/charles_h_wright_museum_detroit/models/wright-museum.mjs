/**
 * Charles H. Wright Museum of African American History, Detroit. Plan, heights and dome curve from
 * the USGS lidar of 2017 over the mapped outline; bands, columns, entrances and masks from openly
 * licensed photographs. Local axes follow the exhibition block: +Z is its Warren Avenue side,
 * -X the side between the two bridges. y = 0 is the street level; the lawn round the rotunda lies
 * 1.7 m lower.
 */
import {
  abox,
  fbox,
  quad4,
  rgb,
  tri,
  facade,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_bronze_cast', slot: 'trim', roughness: 0.5, metallic: 0.2 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'museum glazing',
    slot: 'window',
    roughness: 0.28,
    metallic: 0.05,
  },
};

const tan = rgb('b9ae9b');
const pale = rgb('c4baa8');
const groove = rgb('968b7a');
const column = rgb('bcb2a0');
const deck = rgb('aaa79f');
const plantRoof = rgb('b9b7b0');
const glass = rgb('343c42');
const lowGlass = rgb('4a5648');
const domeGlass = rgb('b3c1bf');
const domeDark = rgb('7d8687');
const rib = rgb('d3d5d0');
const bronze = rgb('7d673f');
const gold = rgb('d9ab3c');
const black = rgb('232124');
const rail = rgb('8b8c88');
const paving = rgb('bdbbb4');

const C = [-12.12, 9.24]; // center of the rotunda
const D = Math.PI / 180;
const FOOT = -3;
const LAWN = -1.7;
const at = (r, a, y) => [C[0] + r * Math.cos(a * D), y, C[1] + r * Math.sin(a * D)];
// axes of the two entrances and of the auditorium fan
const WEST = 219.6;
const SOUTH = 130.6;
const FAN = [57.3, 111.5];

const levels = {
  skyline: { seg: 14, simple: true, dome: [14, 3] },
  district: { seg: 28, dome: [24, 4] },
  master: { seg: 60, relief: true, dome: [32, 6] },
};

const arcs = (a0, a1, n) => {
  const steps = Math.max(1, Math.round((n * (a1 - a0)) / 238));
  return Array.from({ length: steps }, (_, i) => [
    a0 + ((a1 - a0) * i) / steps,
    a0 + ((a1 - a0) * (i + 1)) / steps,
  ]);
};
/** Curved wall facing out, between two angles. */
const curve = (out, L, slot, r, a0, a1, y0, y1, color) => {
  for (const [p, q] of arcs(a0, a1, L.seg))
    quad4(out, slot, at(r, q, y0), at(r, p, y0), at(r, p, y1), at(r, q, y1), color);
};
/** Flat ring facing up (or down). */
const annulus = (out, L, slot, r0, r1, a0, a1, y, color, up = true) => {
  for (const [p, q] of arcs(a0, a1, L.seg))
    if (up) quad4(out, slot, at(r0, p, y), at(r0, q, y), at(r1, q, y), at(r1, p, y), color);
    else quad4(out, slot, at(r0, q, y), at(r0, p, y), at(r1, p, y), at(r1, q, y), color);
};
/** Projecting concrete band: face, top and underside, with a joint line on the high ones. */
function band(out, L, r0, r1, a0, a1, y0, y1, color = tan, inner = undefined) {
  curve(out, L, 'concrete', r1, a0, a1, y0, y1, color);
  annulus(out, L, 'concrete', r0, r1, a0, a1, y1, color);
  annulus(out, L, 'concrete', r0, r1, a0, a1, y0, color, false);
  if (inner !== undefined)
    for (const [p, q] of arcs(a0, a1, L.seg))
      quad4(out, 'concrete', at(r0, p, inner), at(r0, q, inner), at(r0, q, y1), at(r0, p, y1), color);
  if (L.relief && y1 - y0 > 1) {
    const m = (y0 + y1) / 2;
    curve(out, L, 'concrete', r1 + 0.03, a0, a1, m - 0.05, m + 0.05, groove);
  }
}

/** Round ribbed column between two heights. */
function ribbed(out, L, r, a, y0, y1, radius) {
  const [x, , z] = at(r, a, 0);
  const n = L.relief ? 10 : 6;
  const ring = (R, y) =>
    Array.from({ length: n }, (_, k) => {
      const t = (-k / n) * Math.PI * 2;
      return [x + R * Math.cos(t), y, z + R * Math.sin(t)];
    });
  const count = L.relief ? Math.max(2, Math.round((y1 - y0) / 0.62)) : 1;
  for (let j = 0; j < count; j++) {
    const h = (y1 - y0) / count;
    const a0 = ring(radius, y0 + j * h);
    const b0 = ring(L.relief && j % 2 ? radius * 0.94 : radius, y0 + (j + 1) * h);
    const a1 = L.relief && j % 2 === 0 && j > 0 ? ring(radius * 0.94, y0 + j * h) : a0;
    for (let k = 0; k < n; k++)
      quad4(out, 'concrete', a1[k], a1[(k + 1) % n], b0[(k + 1) % n], b0[k], j % 2 ? pale : column);
  }
}

/** Exhibition block: windowless banded concrete with a low parapet and the plant room on its roof. */
function block(out, L) {
  const [x0, x1, z0, z1] = [-20.7, 35.2, -44.6, 17];
  const top = 13.75;
  const deckY = 13.2;
  const w = 0.55;
  const ring = [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
  const inside = [
    [x0 + w, z0 + w],
    [x0 + w, z1 - w],
    [x1 - w, z1 - w],
    [x1 - w, z0 + w],
  ];
  for (let i = 0; i < 4; i++) {
    const [p, q, r, s] = [ring[i], ring[(i + 1) % 4], inside[(i + 1) % 4], inside[i]];
    const F = wallFace(p, q);
    quad4(out, 'concrete', F.P(0, FOOT), F.P(F.length, FOOT), F.P(F.length, top), F.P(0, top), tan);
    quad4(out, 'concrete', [p[0], top, p[1]], [q[0], top, q[1]], [r[0], top, r[1]], [s[0], top, s[1]], pale);
    quad4(out, 'concrete', [r[0], deckY, r[1]], [s[0], deckY, s[1]], [s[0], top, s[1]], [r[0], top, r[1]], tan);
    const lines = L.relief ? 13 : L.simple ? 0 : 4;
    for (let k = 0; k < lines; k++) {
      const y = L.relief ? 0.1 + k * 1.05 : 1.9 + k * 3.15;
      const h = L.relief ? 0.055 : 0.1;
      quad4(out, 'concrete', F.P(0, y - h, 0.035), F.P(F.length, y - h, 0.035), F.P(F.length, y + h, 0.035), F.P(0, y + h, 0.035), groove);
    }
  }
  const [a, b, c, d] = inside;
  quad4(out, 'roof', [b[0], deckY, b[1]], [c[0], deckY, c[1]], [d[0], deckY, d[1]], [a[0], deckY, a[1]], deck);
  abox(out, 'concrete', [1.4, 13, -25.2], [16, 17.05, -5.2], pale, { bottom: false });
  if (!L.simple) abox(out, 'concrete', [6.4, 13, -5.3], [15.3, 16.95, 0.5], pale, { bottom: false });
  if (!L.simple)
    quad4(out, 'roof', [1.8, 17.1, -5.6], [15.6, 17.1, -5.6], [15.6, 17.1, -24.8], [1.8, 17.1, -24.8], plantRoof);
}

/** Three stepped rings of the rotunda. */
function rings(out, L) {
  const [a0, a1] = [16, 252];
  // lowest storey: glass behind columns, then bands and ribbon windows up to the first roof
  curve(out, L, 'glass', 24, a0, a1, LAWN - 0.4, 1.5, lowGlass);
  curve(out, L, 'glass', 24.1, a0, a1, 2.8, 6.45, glass);
  band(out, L, 23.6, 25.05, a0, a1, 1.45, 2.85);
  if (!L.simple) {
    band(out, L, 23.8, 24.95, a0, a1, 3.4, 3.8, pale);
    band(out, L, 23.8, 24.95, a0, a1, 4.35, 4.75, pale);
    curve(out, L, 'concrete', 24.3, a0, a1, FOOT, LAWN + 0.25, tan);
    annulus(out, L, 'concrete', 23.8, 24.3, a0, a1, LAWN + 0.25, tan);
  }
  band(out, L, 24.1, 25.1, a0, FAN[0], 6.4, 7.7, tan, 6.9);
  band(out, L, 24.1, 25.1, FAN[1], a1, 6.4, 7.7, tan, 6.9);
  for (const [p, q, a] of [
    [25.1, 24.1, FAN[0]],
    [24.1, 25.1, FAN[1]],
  ])
    quad4(out, 'concrete', at(q, a, 6.9), at(p, a, 6.9), at(p, a, 7.7), at(q, a, 7.7), tan);
  annulus(out, L, 'roof', 19, 24.2, a0, a1, 7, deck);
  // second ring, louvered
  curve(out, L, 'glass', 19.4, 20, 248, 6.9, 9.45, glass);
  if (L.relief)
    for (let i = 0; i < 5; i++) curve(out, { seg: 40 }, 'frame', 19.46, 20, 248, 7.6 + i * 0.33, 7.68 + i * 0.33, rail);
  band(out, L, 19.5, 20.5, 20, 248, 9.4, 10.75, tan, 10.1);
  annulus(out, L, 'roof', 14.8, 19.6, 20, 248, 10.2, deck);
  // third ring under the dome
  curve(out, L, 'glass', 15.2, 0, 360, 10.1, 12.5, glass);
  band(out, L, 14.4, 16.1, 0, 360, 12.4, 13.8);
  if (!L.simple) {
    const posts = [];
    for (const s of [-1, 1]) for (const o of [8.6, 32.5, 56]) posts.push(WEST + s * o, SOUTH + s * o);
    const seen = posts.filter((a) => a > 20 && a < 250 && (a < FAN[0] - 1 || a > FAN[1] + 1));
    for (const a of new Set(seen.map((v) => Math.round(v)))) {
      ribbed(out, L, 24.45, a, FOOT, 1.5, 0.56);
      ribbed(out, L, 24.45, a, 2.8, 6.45, 0.56);
      ribbed(out, L, 19.85, a, 7, 9.45, 0.5);
      if (a > 30 && a < 238) ribbed(out, L, 15.5, a, 10.2, 12.45, 0.5);
    }
    if (L.relief)
      for (let a = 21; a < 250; a += 4.7) {
        if (a > FAN[0] && a < FAN[1]) continue;
        const F = facade([at(24.05, a, 0)[0], at(24.05, a, 0)[2]], [Math.sin(a * D), -Math.cos(a * D)]);
        for (const [y0, y1] of [
          [LAWN + 0.2, 1.4],
          [4.7, 6.4],
        ])
          fbox(out, 'frame', F, -0.05, 0.05, y0, y1, 0, 0.14, rail);
      }
    if (L.relief)
      for (const y of [-0.9, -0.2, 0.5]) curve(out, L, 'frame', 24.06, a0, a1, y - 0.04, y + 0.04, rib);
  }
}

/** Shallow glazed dome, a cap of a 19 m sphere, 21 m high at the crown. */
function dome(out, L) {
  const R = 19.04;
  const y0 = 1.99;
  const [n, m] = L.dome;
  const low = Math.asin((13.7 - y0) / R);
  const P = (i, j, lift = 0) => {
    const e = low + ((Math.PI / 2 - low) * j) / m;
    const a = (i / n) * Math.PI * 2;
    const r = (R + lift) * Math.cos(e);
    return [C[0] + r * Math.cos(a), y0 + (R + lift) * Math.sin(e), C[1] + r * Math.sin(a)];
  };
  const tone = (i, j) => {
    // darker kites rise from the ring and meet in a star round the crown
    const k = ((i % 4) + 4) % 4;
    if (j >= m - 1 && L.relief) return domeDark;
    if (L.simple) return i % 2 ? domeGlass : rgb('a3afae');
    if (j < m / 3) return k === 0 ? domeDark : domeGlass;
    return k === 2 || (k === 0 && j % 2 === 0) ? domeDark : domeGlass;
  };
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)];
      if (j === m - 1) tri(out, 'glass', a, b, c, tone(i, j));
      else quad4(out, 'glass', a, b, c, d, tone(i, j));
      if (!L.relief) continue;
      const strip = (p, q, w) => {
        // flat rib laid on the glass from p to q
        const t = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        const o = [p[0] - C[0], p[1] - y0, p[2] - C[1]];
        const s = [t[1] * o[2] - t[2] * o[1], t[2] * o[0] - t[0] * o[2], t[0] * o[1] - t[1] * o[0]];
        const len = Math.hypot(...s);
        const k = s.map((v) => (-v / len) * w);
        const f = (v, g) => [v[0] + g * k[0], v[1] + g * k[1], v[2] + g * k[2]];
        quad4(out, 'frame', f(p, 1), f(p, -1), f(q, -1), f(q, 1), rib);
      };
      if (j < m - 1 || i % 2 === 0) strip(P(i, j, 0.07), P(i, j + 1, 0.07), 0.06);
      if (j > 0) strip(P(i, j, 0.08), P(i + 1, j, 0.08), 0.05);
      if (j > 0 && j < m - 1 && i % 4 === (j % 2 ? 0 : 2)) {
        strip(P(i, j, 0.09), P(i + 1, j + 1, 0.09), 0.06);
        strip(P(i, j, 0.09), P(i - 1, j + 1, 0.09), 0.06);
      }
    }
}

/** Auditorium fan toward Warren Avenue. */
function fan(out, L) {
  const [a, b] = FAN;
  const r0 = 24;
  const r1 = 40.4;
  const wall = (y0, y1, color, slot, grow = 0) => {
    curve(out, L, slot, r1 + grow, a, b, y0, y1, color);
    for (const [ang, s] of [
      [a, -1],
      [b, 1],
    ]) {
      const n = [-Math.sin(ang * D) * s * grow, Math.cos(ang * D) * s * grow];
      const p = (r, y) => {
        const q = at(r, ang, y);
        return [q[0] + n[0], y, q[2] + n[1]];
      };
      if (s > 0) quad4(out, slot, p(r0, y0), p(r1, y0), p(r1, y1), p(r0, y1), color);
      else quad4(out, slot, p(r1, y0), p(r0, y0), p(r0, y1), p(r1, y1), color);
    }
  };
  wall(FOOT, 7.65, tan, 'concrete');
  annulus(out, L, 'roof', 23.4, r1 - 0.5, a, b, 7.04, deck);
  band(out, L, r1 - 0.5, r1, a, b, 7.6, 7.65, pale, 7);
  // side parapets of the roof
  for (const [ang, s] of [
    [a, 1],
    [b, -1],
  ]) {
    const p = (r, k, y) => {
      const q = at(r, ang, y);
      return [q[0] - Math.sin(ang * D) * s * k, y, q[2] + Math.cos(ang * D) * s * k];
    };
    const [i0, i1] = [24.05, r1 - 0.5];
    const flip = (v) => (s > 0 ? v : [v[1], v[0], v[3], v[2]]);
    quad4(out, 'concrete', ...flip([p(i0, 0.5, 7), p(i1, 0.5, 7), p(i1, 0.5, 7.65), p(i0, 0.5, 7.65)]), tan);
    quad4(out, 'concrete', ...flip([p(i0, 0.5, 7.65), p(i1, 0.5, 7.65), p(i1, 0, 7.65), p(i0, 0, 7.65)]), pale);
  }
  wall(3.35, 3.9, glass, 'glass', 0.05);
  if (L.simple) return;
  if (L.relief) for (let y = 4.6; y < 7.5; y += 0.62) wall(y - 0.04, y + 0.04, groove, 'concrete', 0.035);
  wall(2.2, 2.3, groove, 'concrete', 0.035);
  const F = wallFace([at(25, b, 0)[0], at(25, b, 0)[2]], [at(r1, b, 0)[0], at(r1, b, 0)[2]]);
  quad4(out, 'glass', F.P(0.2, LAWN + 0.2, 0.06), F.P(F.length - 2.5, LAWN + 0.2, 0.06), F.P(F.length - 2.5, 1.45, 0.06), F.P(0.2, 1.45, 0.06), glass);
}

/** Entrance portal on one of the two bridges: columns, name beam, braces, mask and doors. */
function portal(out, L, { angle, floor, length, west }) {
  // u runs to the right for a viewer in front, d is the distance from the rotunda's center
  const right = [Math.sin(angle * D), -Math.cos(angle * D)];
  const F = facade([C[0] + 0.4 * right[0], C[1] + 0.4 * right[1]], right);
  const box = (slot, u0, u1, y0, y1, d0, d1, color, bottom = true) =>
    fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color, { bottom });
  const flat = (slot, u0, u1, y0, y1, d, color) =>
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
  const post = (u, d, y0, y1, r) => {
    const p = F.P(u, 0, d);
    ribbed(out, L, Math.hypot(p[0] - C[0], p[2] - C[1]), Math.atan2(p[2] - C[1], p[0] - C[0]) / D, y0, y1, r);
  };
  // bridge deck with low parapets and rails
  const shift = west ? 0 : 0.45;
  const w = west ? 2.8 : 2.55;
  const end = 25 + length;
  box('concrete', shift - w, shift + w, floor - 1.2, floor, 23, end, paving);
  if (!L.simple) {
    for (const s of [-1, 1]) {
      const e = shift + s * w;
      box('concrete', e - 0.22, e + 0.22, floor - 1.25, floor + 0.45, 25.6, end, pale);
      if (!L.relief) continue;
      for (const y of [0.6, 1.05]) box('frame', e - 0.04, e + 0.04, floor + y, floor + y + 0.06, 25.6, end - 0.2, rail);
      for (let d = 25.8; d < end - 0.3; d += 0.75) box('frame', e - 0.025, e + 0.025, floor + 0.4, floor + 1.06, d, d + 0.05, rail);
    }
    box('concrete', shift - w + 0.4, shift + w - 0.4, FOOT, floor - 1.2, end - 3, end - 0.4, tan);
  }
  // wall behind the portal with doors, bronze panels or window
  box('concrete', -2.6, 2.6, FOOT, 7, 22, 25.15, pale);
  const door = west ? 5.15 : 2.85;
  const g = 1.78;
  flat('glass', -g, g, floor + 0.02, door, 25.2, black);
  if (west) flat('metal', -g, g, door, 6.4, 25.22, bronze);
  else {
    flat('metal', -g, g, door, 4.35, 25.22, rgb('2e2c2a'));
    flat('glass', -g, g, 4.75, 6.4, 25.22, glass);
    if (!L.simple) box('concrete', -2.6, 2.6, 4.35, 4.75, 24.9, 25.4, pale);
  }
  if (L.relief) {
    const sash = (u0, u1, y0, y1) => flat('glass', u0, u1, y0, y1, 25.25, glass);
    for (const u of [-1.3, -0.45, 0.45, 1.3]) sash(u - 0.36, u + 0.36, floor + 0.3, floor + 2.25);
    if (west) for (const u of [-1.3, -0.45, 0.45, 1.3]) sash(u - 0.36, u + 0.36, floor + 2.4, door - 0.15);
    for (const u of [-0.45, 0.45]) flat('metal', u - 0.13, u + 0.13, floor + 1, floor + 1.3, 25.29, gold);
    if (west)
      for (const u of [-1.33, -0.44, 0.44, 1.33]) flat('metal', u - 0.38, u + 0.38, door + 0.12, 6.28, 25.26, rgb('917a4b'));
  }
  // name beam with its plate
  box('concrete', -2.95, 2.95, 6.4, 7.75, 22, 25.6, pale);
  if (!L.simple) box('concrete', -2.45, 2.45, west ? 6.85 : 6.5, west ? 7.4 : 7.65, 25.5, west ? 25.65 : 25.8, rgb('cfc7b8'));
  if (L.relief && !west)
    for (const [y, n] of [
      [7.32, 11],
      [6.85, 13],
    ])
      for (let i = 0; i < n; i++) flat('metal', -2.2 + (i * 4.4) / n, -2.2 + ((i + 0.72) * 4.4) / n, y - 0.13, y + 0.13, 25.84, bronze);
  // upper frame: two arms reaching back to the drum, a front beam and the high cross beam
  for (const s of [-1, 1]) box('concrete', s * 2.35 - 0.7, s * 2.35 + 0.7, 9.45, 10.8, 17.5, 25.3, tan);
  box('concrete', -1.65, 1.65, 9.7, 10.65, 23.8, 24.7, pale);
  for (const s of [-1, 1]) box('concrete', s * 2.35 - 0.7, s * 2.35 + 0.7, 12.4, 13.85, 14.5, 19, tan);
  box('concrete', -3.05, 3.05, 12.4, 13.85, 19, 20.6, tan);
  if (L.simple) {
    flat('glass', -2.9, 2.9, 7.7, 9.6, 23, glass);
    quad4(out, 'glass', F.P(2.9, 7.7, 22.95), F.P(-2.9, 7.7, 22.95), F.P(-2.9, 9.6, 22.95), F.P(2.9, 9.6, 22.95), glass);
    box('metal', -0.55, 0.55, 8.4, 11.7, 25.3, 25.7, black);
    return;
  }
  box('glass', -2.9, 2.9, 6.9, 9.5, 18.8, 20.55, glass);
  for (const s of [-1, 1]) {
    post(s * 2.35, 25.05, FOOT, 6.45, 0.6);
    post(s * 2.35, 24.6, 7.7, 9.5, 0.6);
    post(s * 2.35, 19.8, 10.75, 12.45, 0.5);
    // braces that cross under the mask
    const pts = [
      [s * -0.42, 7.7],
      [s * 0.42, 7.7],
      [s * 1.95, 9.5],
      [s * 1.95, 10.35],
      [s * 1.7, 10.35],
    ];
    const d = 25.1 + s * 0.02;
    const e = d - 0.55;
    const order = s > 0 ? [0, 1, 2, 3, 4] : [1, 0, 4, 3, 2];
    const v = order.map((i) => F.P(pts[i][0], pts[i][1], d));
    for (let i = 1; i < 4; i++) tri(out, 'concrete', v[0], v[i], v[i + 1], pale);
    const side = (i, j, color) =>
      quad4(out, 'concrete', F.P(pts[i][0], pts[i][1], d), F.P(pts[i][0], pts[i][1], e), F.P(pts[j][0], pts[j][1], e), F.P(pts[j][0], pts[j][1], d), color);
    if (s > 0) {
      side(1, 2, tan);
      side(4, 0, tan);
    } else {
      side(2, 1, tan);
      side(0, 4, tan);
    }
  }
  mask(out, L, F);
}

/** Black wooden mask with gold brow, ears, eyes and chin under a crest of banded tubes. */
function mask(out, L, F) {
  const d = 25.75;
  const back = 25.05;
  const rows = [
    [0.12, 8.45],
    [0.34, 8.75],
    [0.55, 9.4],
    [0.62, 9.9],
    [0.56, 10.3],
    [0.3, 10.55],
  ];
  const face = (u0, u1, y0, y1, k, color, slot = 'metal') =>
    quad4(out, slot, F.P(u0, y0, k), F.P(u1, y0, k), F.P(u1, y1, k), F.P(u0, y1, k), color);
  for (let i = 0; i + 1 < rows.length; i++) {
    const [[a, y0], [b, y1]] = [rows[i], rows[i + 1]];
    quad4(out, 'metal', F.P(-a, y0, d), F.P(a, y0, d), F.P(b, y1, d), F.P(-b, y1, d), black);
    quad4(out, 'metal', F.P(a, y0, d), F.P(a, y0, back), F.P(b, y1, back), F.P(b, y1, d), black);
    quad4(out, 'metal', F.P(-a, y0, back), F.P(-a, y0, d), F.P(-b, y1, d), F.P(-b, y1, back), black);
  }
  const [t] = [rows.at(-1)];
  quad4(out, 'metal', F.P(-t[0], t[1], d), F.P(t[0], t[1], d), F.P(t[0], t[1], back), F.P(-t[0], t[1], back), black);
  // brow and chin
  face(-0.64, 0.64, 9.62, 9.86, d + 0.05, gold);
  quad4(out, 'metal', F.P(-0.13, 8.44, d + 0.05), F.P(0.13, 8.44, d + 0.05), F.P(0.3, 8.7, d + 0.05), F.P(-0.3, 8.7, d + 0.05), gold);
  if (L.relief) {
    for (const s of [-1, 1]) {
      // gold cheeks, ears
      const e = [
        [s * 0.21, 8.7],
        [s * 0.35, 8.74],
        [s * 0.57, 9.4],
        [s * 0.47, 9.4],
      ];
      const v = (s > 0 ? e : [e[1], e[0], e[3], e[2]]).map(([u, y]) => F.P(u, y, d + 0.045));
      quad4(out, 'metal', ...v, gold);
      fbox(out, 'metal', F, s * 0.52 - 0.17, s * 0.52 + 0.17, 10.05, 10.4, d - 0.2, d + 0.12, gold, { bottom: true });
    }
    fbox(out, 'metal', F, -0.05, 0.05, 8.95, 9.62, d - 0.02, d + 0.14, black, { bottom: true });
    tri(out, 'metal', F.P(-0.26, 10.14, d + 0.05), F.P(0, 9.96, d + 0.05), F.P(0.26, 10.14, d + 0.05), gold);
    tri(out, 'metal', F.P(-0.26, 10.14, d + 0.05), F.P(0.26, 10.14, d + 0.05), F.P(0, 10.38, d + 0.05), gold);
  }
  const tubes = L.relief ? 5 : 1;
  for (let i = 0; i < tubes; i++) {
    const u = L.relief ? -0.5 + i * 0.25 : 0;
    const h = L.relief ? 0.075 : 0.55;
    fbox(out, 'metal', F, u - h, u + h, 10.4, 11.75, d - 0.35, d - 0.15, black, { bottom: false });
    for (let j = 0; j < 4; j++) face(u - h, u + h, 10.62 + j * 0.3, 10.75 + j * 0.3, d - 0.11, gold);
  }
}

function museum(out, name) {
  const L = levels[name];
  block(out, L);
  rings(out, L);
  dome(out, L);
  fan(out, L);
  portal(out, L, { angle: WEST, floor: 2.1, length: 22, west: true });
  portal(out, L, { angle: SOUTH, floor: 0.2, length: 16, west: false });
}

export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
