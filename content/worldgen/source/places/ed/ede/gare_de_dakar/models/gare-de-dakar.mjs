/**
 * Gare de Dakar, the railway station of 1914 as restored in 2019: three great arches between two tall
 * end pavilions with open loggias, cream blocks in red iron frames, gold tile friezes, white
 * mouldings, a clock over the middle and red tile roofs. +Z faces the square, +X runs to its right.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  block: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.93 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.88 },
  paint: { slot: 'foundation', graph: 'metal_painted', roughness: 0.62 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const white = rgb('eeeae0');
const cream = rgb('e2c6a8');
const panel = rgb('d9c3a4');
const red = rgb('8f2f38');
const deepRed = rgb('5e2229');
const gold = rgb('c39a45');
const ochre = rgb('b98a3d');
const green = rgb('4c5f4e');
const blue = rgb('7fb2c4');
const sign = rgb('dcb83c');
const ink = rgb('2a2321');
const shutter = rgb('bcc8bc');
const slat = rgb('dfe5da');
const dark = rgb('2f2a2a');
const door = rgb('4a2a2c');
const tile = rgb('b5694f');
const ridge = rgb('9c563f');

const FOOT = -3;
const BASE = 1.85;
const FRIEZE = [6.9, 7.5];
const CORNICE = [7.54, 7.86];
const PARAPET = 8.45;
const FRONT = 13.75;
const REAR = -13.9;
const COURT = -1.5;
const OUTER = 24.2;
const INNER = 12.45;
const ARCH = { pitch: 8.75, y: 2.95, inner: 3.2, outer: 3.8 };
const PAVILION = 18.55;
const HALF = 5.65;

const levels = [
  { arc: 4, joints: 0, detail: 0 },
  { arc: 8, joints: 0, detail: 1 },
  { arc: 14, joints: 12, detail: 2 },
  { arc: 22, joints: 22, detail: 3 },
];

const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
const arcPoint = (u, y, r, t) => [u + r * Math.cos(Math.PI * (1 - t)), y + r * Math.sin(Math.PI * (1 - t))];

/** Cream blocks between two red iron posts, with red joints. */
function pier(out, F, u0, u1, y0, y1, L, { d = 0.14, step = 0.46 } = {}) {
  if (!L.detail) return;
  fbox(out, 'block', F, u0, u1, y0, y1, 0, d, cream);
  if (L.detail < 2) return;
  const e = Math.min(0.09, (u1 - u0) * 0.14);
  for (const a of [u0, u1 - e]) fbox(out, 'paint', F, a, a + e, y0, y1, d, d + 0.04, red);
  const n = Math.round((y1 - y0) / step);
  for (let i = 1; i < n; i++) {
    const y = y0 + (i * (y1 - y0)) / n;
    rect(out, 'paint', F, u0 + e, u1 - e, y - 0.025, y + 0.025, d + 0.035, red);
  }
}

/** A gold tile panel in a dark green frame. */
function mosaic(out, F, u0, u1, y0, y1, L, { d = 0.05, color = gold } = {}) {
  if (!L.detail) return;
  if (L.detail > 1) {
    rect(out, 'paint', F, u0, u1, y0, y1, d, green);
    rect(out, 'block', F, u0 + 0.07, u1 - 0.07, y0 + 0.07, y1 - 0.07, d + 0.035, color);
  } else rect(out, 'block', F, u0, u1, y0, y1, d, color);
  if (L.detail < 3 || u1 - u0 < 1) return;
  const n = Math.round((u1 - u0) / 0.55);
  const c = (y0 + y1) / 2;
  for (let i = 0; i < n; i++) {
    const u = u0 + ((i + 0.5) * (u1 - u0)) / n;
    const r = Math.min(0.13, (y1 - y0) * 0.24);
    quad4(out, 'paint', F.P(u - r, c, d + 0.07), F.P(u, c - r, d + 0.07), F.P(u + r, c, d + 0.07), F.P(u, c + r, d + 0.07), green);
  }
}

/** Louvred screens: pale green fields, thin white bars and the red frame lines at `posts`. */
function screen(out, F, u0, u1, y0, y1, L, posts, rail, d = 0.03) {
  rect(out, 'glass', F, u0, u1, y0, y1, d, shutter);
  if (L.detail < 2) return;
  const edges = [u0, ...posts, u1];
  if (L.detail > 2)
    for (let i = 0; i + 1 < edges.length; i++) {
      const n = Math.max(2, Math.round((edges[i + 1] - edges[i]) / 0.42));
      for (let k = 1; k < n; k++) {
        const u = edges[i] + ((edges[i + 1] - edges[i]) * k) / n;
        rect(out, 'wall', F, u - 0.02, u + 0.02, y0, y1, d + 0.035, slat);
      }
    }
  for (const u of posts) rect(out, 'paint', F, u - 0.035, u + 0.035, y0, y1, d + 0.07, red);
  for (const y of rail) rect(out, 'paint', F, u0, u1, y - 0.035, y + 0.035, d + 0.07, red);
}

const LETTERS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  C: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]],
  D: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0, 0]],
  E: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0.5, 0.8, 0.5]],
  F: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0.5, 0.8, 0.5]],
  G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 0.5], [1, 0.5, 0.5, 0.5]],
  H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.5, 1, 0.5]],
  I: [[0.5, 0, 0.5, 1]],
  K: [[0, 0, 0, 1], [0, 0.4, 1, 1], [0.35, 0.6, 1, 0]],
  L: [[0, 1, 0, 0], [0, 0, 1, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]],
  P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]],
  S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
  T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
  U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]],
};

function lettering(out, F, text, center, y, h, pitch, d) {
  const w = pitch * 0.68;
  const s = h * 0.075;
  [...text].forEach((letter, i) => {
    if (letter === ' ') return;
    const u = center + (i - (text.length - 1) / 2) * pitch - w / 2;
    for (const [a, b, c, e] of LETTERS[letter]) {
      const p = [u + a * w, y + b * h];
      const q = [u + c * w, y + e * h];
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const t = [((q[0] - p[0]) / n) * s, ((q[1] - p[1]) / n) * s];
      const at = (r, k, m) => F.P(r[0] + k * t[0] + m * t[1], r[1] + k * t[1] - m * t[0], d);
      quad4(out, 'paint', at(p, -1, 1), at(q, 1, 1), at(q, 1, -1), at(p, -1, -1), ink);
    }
  });
}

/** One of the great arches: block ring, tiled spandrels, louvred fan, glass doors and red awning. */
function greatArch(out, F, u, L, { rear = false } = {}) {
  const { y, inner, outer } = ARCH;
  const half = ARCH.pitch / 2 - 0.62;
  const back = -0.45;
  const top = FRIEZE[0] - 0.06;
  const n = L.arc;
  const skin = rear ? white : ochre;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    const [p, q] = [arcPoint(u, y, inner, a), arcPoint(u, y, inner, b)];
    const [r, s] = [arcPoint(u, y, outer, a), arcPoint(u, y, outer, b)];
    quad4(out, 'block', F.P(...p, 0.1), F.P(...q, 0.1), F.P(...s, 0.1), F.P(...r, 0.1), rear ? red : cream);
    if (L.detail) quad4(out, 'paint', F.P(...p, 0.1), F.P(...p, back), F.P(...q, back), F.P(...q, 0.1), red);
    // Spandrel up to the frieze.
    if (r[1] < top && s[1] < top) quad4(out, rear ? 'wall' : 'block', F.P(...r, 0.04), F.P(...s, 0.04), F.P(s[0], top, 0.04), F.P(r[0], top, 0.04), skin);
    if (L.detail) {
      quad4(out, 'paint', F.P(...r, 0.1), F.P(...s, 0.1), F.P(...s, 0), F.P(...r, 0), rear ? white : green);
      const fanPoints = [p, q, [q[0], y], [p[0], y]].filter((v, k, all) => Math.hypot(v[0] - all[(k + 3) % 4][0], v[1] - all[(k + 3) % 4][1]) > 1e-6);
      if (fanPoints.length > 2) fan(out, 'glass', fanPoints.reverse().map((v) => F.P(v[0], v[1], back)), shutter);
    } else tri(out, 'glass', F.P(u, y, 0.1), F.P(...q, 0.1), F.P(...p, 0.1), shutter);
  }
  for (const k of [-1, 1]) {
    // Straight feet of the ring and the wall beside it.
    const [a, b] = [Math.min(u + k * inner, u + k * outer), Math.max(u + k * inner, u + k * outer)];
    if (L.detail) fbox(out, 'block', F, a, b, BASE, y, 0, 0.1, rear ? red : cream);
    else rect(out, 'block', F, a, b, BASE, y, 0.1, cream);
    const [c, d] = [Math.min(u + k * outer, u + k * half), Math.max(u + k * outer, u + k * half)];
    rect(out, rear ? 'wall' : 'block', F, c, d, BASE, top, 0.04, skin);
    if (L.detail) {
      const v = k < 0 ? [0.1, back] : [back, 0.1];
      quad4(out, 'paint', F.P(u + k * inner, FOOT, v[0]), F.P(u + k * inner, FOOT, v[1]), F.P(u + k * inner, y, v[1]), F.P(u + k * inner, y, v[0]), red);
    }
  }
  rect(out, 'glass', F, u - inner, u + inner, FOOT, y, L.detail ? back : 0.08, rear ? dark : door);
  if (!L.detail) return;
  if (L.joints)
    for (let i = 1; i < L.joints; i++) {
      const [p, r] = [arcPoint(u, y, inner, i / L.joints), arcPoint(u, y, outer, i / L.joints)];
      const t = Math.PI * (1 - i / L.joints);
      const e = [Math.sin(t) * 0.025, -Math.cos(t) * 0.025];
      if (!rear) quad4(out, 'paint', F.P(p[0] - e[0], p[1] - e[1], 0.135), F.P(p[0] + e[0], p[1] + e[1], 0.135), F.P(r[0] + e[0], r[1] + e[1], 0.135), F.P(r[0] - e[0], r[1] - e[1], 0.135), red);
    }
  if (L.detail > 1) {
    // Red frame of the louvred fan: two tall posts, lesser ones, and a rail.
    const rise = (v) => y + Math.sqrt(Math.max(0, inner ** 2 - v ** 2));
    for (const v of [-2.3, -1.45, -0.48, 0.48, 1.45, 2.3]) fbox(out, 'paint', F, u + v - 0.045, u + v + 0.045, y, rise(v), back, back + 0.08, red);
    if (L.detail > 2) for (const v of [-2.7, -1.88, -1.13, -0.8, -0.16, 0.16, 0.8, 1.13, 1.88, 2.7]) rect(out, 'wall', F, u + v - 0.025, u + v + 0.025, y, rise(v), back + 0.035, slat);
    fbox(out, 'paint', F, u - 1.45, u + 1.45, 4.88, 4.96, back, back + 0.09, red);
    for (const k of [-1, 1]) fbox(out, 'paint', F, Math.min(u + k * 1.45, u + k * 2.72), Math.max(u + k * 1.45, u + k * 2.72), 4.36, 4.43, back, back + 0.09, red);
    for (const v of [-1.5, 0, 1.5]) fbox(out, 'paint', F, u + v - 0.06, u + v + 0.06, 0, y, back, back + 0.1, red);
    for (const h of [0.9, 1.7]) fbox(out, 'paint', F, u - inner, u + inner, h, h + 0.07, back, back + 0.08, red);
  }
  if (rear) return;
  awning(out, F, u, L);
}

/** The curved red awning over the doors. */
function awning(out, F, u, L) {
  const w = 3.35;
  const n = L.detail > 1 ? 10 : 4;
  const y = (v) => 3.5 - 0.42 * Math.abs(v / w) ** 3;
  const reach = (v) => 1.35 - 0.35 * (v / w) ** 2;
  for (let i = 0; i < n; i++) {
    const [a, b] = [-w + (2 * w * i) / n, -w + (2 * w * (i + 1)) / n];
    const [A, B] = [u + a, u + b];
    quad4(out, 'paint', F.P(A, y(a), reach(a)), F.P(B, y(b), reach(b)), F.P(B, y(b) + 0.1, 0), F.P(A, y(a) + 0.1, 0), red);
    quad4(out, 'paint', F.P(A, y(a) - 0.2, reach(a)), F.P(B, y(b) - 0.2, reach(b)), F.P(B, y(b), reach(b)), F.P(A, y(a), reach(a)), red);
    quad4(out, 'paint', F.P(A, y(a) - 0.2, 0), F.P(B, y(b) - 0.2, 0), F.P(B, y(b) - 0.2, reach(b)), F.P(A, y(a) - 0.2, reach(a)), deepRed);
  }
  for (const k of [-1, 1]) {
    const v = k * w;
    const p = [F.P(u + v, y(v) - 0.2, 0), F.P(u + v, y(v) - 0.2, reach(v)), F.P(u + v, y(v), reach(v)), F.P(u + v, y(v) + 0.1, 0)];
    fan(out, 'paint', k < 0 ? p : p.reverse(), red);
    if (L.detail > 2) for (const b of [1.5]) fbox(out, 'paint', F, u + k * b - 0.05, u + k * b + 0.05, 2.55, 3.15, 0, 0.9, red, { bottom: true });
  }
}

/** The white cornice, the parapet and the gold frieze below along one stretch of wall. */
function entablature(out, F, u0, u1, L, panels, parapet = PARAPET) {
  if (!L.detail) {
    fbox(out, 'wall', F, u0, u1, FRIEZE[1], parapet, 0, 0.25, white, { bottom: true });
    rect(out, 'block', F, u0, u1, FRIEZE[0], FRIEZE[1], 0.06, gold);
    return;
  }
  fbox(out, 'wall', F, u0, u1, CORNICE[0], CORNICE[0] + 0.14, 0, 0.26, white, { bottom: true });
  fbox(out, 'wall', F, u0, u1, CORNICE[0] + 0.14, CORNICE[1], 0, 0.4, white, { bottom: true });
  if (L.detail > 1) fbox(out, 'wall', F, u0, u1, FRIEZE[0] - 0.12, FRIEZE[0], 0, 0.2, white, { bottom: true });
  rect(out, 'wall', F, u0, u1, FRIEZE[0], CORNICE[0], 0.03, white);
  for (const [a, b] of panels) mosaic(out, F, a, b, FRIEZE[0] + 0.04, FRIEZE[1] - 0.02, L, { d: 0.065 });
}

function centre(out, L) {
  const F = facade([0, FRONT], [1, 0]);
  const B = facade([0, COURT], [-1, 0]);
  const { pitch } = ARCH;
  // Walls behind the arches; the recessed bays are drawn by greatArch.
  for (const [G, rear] of [
    [F, false],
    [B, true],
  ]) {
    rect(out, 'wall', G, -INNER, INNER, FRIEZE[0] - 0.06, CORNICE[0], 0, white);
    for (const u of [-pitch, 0, pitch]) greatArch(out, G, u, L, { rear });
  }
  for (const u of [-pitch / 2, pitch / 2]) {
    fbox(out, 'paint', F, u - 0.72, u + 0.72, FOOT, BASE, 0, 0.26, red);
    rect(out, 'block', F, u - 0.66, u + 0.66, BASE, FRIEZE[0], 0.02, cream);
    for (const k of [-1, 1]) pier(out, F, u + (k < 0 ? -0.62 : 0.02), u + (k < 0 ? -0.02 : 0.62), BASE, FRIEZE[0] - 0.12, L);
    rect(out, 'wall', B, u - 0.68, u + 0.68, FOOT, FRIEZE[0], 0.02, white);
  }
  for (const k of [-1, 1]) {
    for (const u of [-pitch, 0, pitch]) {
      const [a, b] = [Math.min(u + k * ARCH.inner, u + k * (pitch / 2 - 0.6)), Math.max(u + k * ARCH.inner, u + k * (pitch / 2 - 0.6))];
      if (L.detail) fbox(out, 'paint', F, a, b, FOOT, BASE, 0, 0.2, red);
      else rect(out, 'paint', F, a, b, FOOT, BASE, 0.1, red);
      rect(out, 'wall', B, a, b, FOOT, BASE, 0.05, red);
    }
  }
  const signs = [
    [-pitch, 'DEPART'],
    [0, 'GARE DE DAKAR'],
    [pitch, 'ARRIVEE'],
  ];
  const panels = signs.flatMap(([u, text]) => {
    const w = text.length * 0.13 + 0.12;
    return [
      [u - 3.7, u - w - 0.1],
      [u + w + 0.1, u + 3.7],
    ];
  });
  entablature(out, F, -INNER, INNER, L, panels);
  if (L.detail > 1)
    for (const [u, text] of signs) {
      const w = text.length * 0.13 + 0.1;
      fbox(out, 'paint', F, u - w - 0.09, u + w + 0.09, FRIEZE[0] + 0.02, FRIEZE[1], 0, 0.1, green, { bottom: true });
      rect(out, 'block', F, u - w, u + w, FRIEZE[0] + 0.08, FRIEZE[1] - 0.06, 0.14, sign);
      if (L.detail > 2) lettering(out, F, text, u, FRIEZE[0] + 0.15, 0.3, 0.25, 0.175);
      if (u === 0 && L.detail > 2)
        for (const k of [-1, 1]) rect(out, 'paint', F, Math.min(k * 3.6, k * (w + 0.25)), Math.max(k * 3.6, k * (w + 0.25)), FRIEZE[0] + 0.14, FRIEZE[1] - 0.12, 0.145, blue);
    }
  // Parapet, its little pedestals and the name of the railway.
  if (L.detail) abox(out, 'wall', [-INNER, CORNICE[1], FRONT - 0.3], [INNER, PARAPET, FRONT + 0.06], white, { bottom: false });
  for (const u of [-INNER + 0.4, -pitch / 2, pitch / 2, INNER - 0.4]) if (L.detail) fbox(out, 'wall', F, u - 0.62, u + 0.62, CORNICE[1], PARAPET + 0.24, -0.34, 0.12, white);
  if (L.detail > 2) lettering(out, F, 'LES CHEMINS DE FER DU SENEGAL', 0, 7.99, 0.32, 0.25, 0.1);
  clock(out, L);
  // Main roof with the raised middle.
  const eave = 8.2;
  const [z0, z1, zr, top] = [COURT - 0.7, FRONT - 0.3, 6.1, 10.55];
  const slope = (top - eave) / (z1 - zr);
  const behind = top - slope * (zr - z0);
  quad4(out, 'tile', [-INNER, eave, z1], [INNER, eave, z1], [INNER, top, zr], [-INNER, top, zr], tile);
  quad4(out, 'tile', [INNER, behind, z0], [-INNER, behind, z0], [-INNER, top, zr], [INNER, top, zr], tile);
  quad4(out, 'wall', [-INNER, behind - 0.14, z0], [INNER, behind - 0.14, z0], [INNER, CORNICE[0], COURT], [-INNER, CORNICE[0], COURT], white);
  quad4(out, 'wall', [INNER, behind - 0.14, z0], [-INNER, behind - 0.14, z0], [-INNER, behind, z0], [INNER, behind, z0], white);
  for (const k of L.detail ? [-1, 1] : []) {
    const gable = [
      [z0, behind - 0.14],
      [COURT, CORNICE[0]],
      [z1, CORNICE[0]],
      [z1, eave],
      [zr, top],
      [z0, behind],
    ].map(([z, y]) => [k * INNER, y, z]);
    fan(out, 'wall', k > 0 ? gable.reverse() : gable, white);
  }
  const [m, rise, gap] = [4.75, 1.05, 0.95];
  const at = (z) => top - slope * Math.abs(z - zr) + rise;
  const [f, r] = [zr + 4.3, zr - 4.3];
  quad4(out, 'tile', [-m, at(f), f], [m, at(f), f], [m, at(zr), zr], [-m, at(zr), zr], tile);
  quad4(out, 'tile', [m, at(r), r], [-m, at(r), r], [-m, at(zr), zr], [m, at(zr), zr], tile);
  if (L.detail) {
    const under = at(f) - 0.14;
    quad4(out, 'wall', [m, under, f], [-m, under, f], [-m, under, f - 0.75], [m, under, f - 0.75], white);
    quad4(out, 'wall', [-m, under, r], [m, under, r], [m, under, r + 0.75], [-m, under, r + 0.75], white);
  }
  for (const k of [-1, 1]) {
    const x = k * m;
    const side = (points) => quad4(out, 'wall', ...(k < 0 ? [...points].reverse() : points), white);
    for (const [e, w] of [
      [f, f - 0.75],
      [r, r + 0.75],
    ]) {
      const under = at(f) - 0.14;
      const wallSide = [
        [x, at(w) - rise, w],
        [x, top, zr],
        [x, at(zr), zr],
        [x, at(w), w],
      ];
      const eaveSide = [
        [x, under, e],
        [x, under, w],
        [x, at(w), w],
        [x, at(e), e],
      ];
      for (const points of L.detail ? [wallSide, eaveSide] : [wallSide]) side(e > zr ? points : points.reverse());
    }
    // The windows under the raised roof.
    const G = facade([0, k > 0 ? f - 0.75 : r + 0.75], [k, 0]);
    const low = at(f - 0.75) - rise - 0.05;
    rect(out, 'glass', G, -m, m, low, low + gap + 0.12, 0, shutter);
    if (L.detail > 1) for (let i = 0; i <= 8; i++) rect(out, 'paint', G, -4.4 + i * 1.08, -4.32 + i * 1.08, low, low + gap + 0.1, 0.035, red);
    if (L.detail) fbox(out, 'wall', facade([0, k > 0 ? f : r], [k, 0]), -m, m, at(f) - 0.14, at(f), -0.06, 0.02, white, { bottom: true });
  }
  if (L.detail > 1) {
    abox(out, 'tile', [-m - 0.05, at(zr) - 0.06, zr - 0.13], [m + 0.05, at(zr) + 0.08, zr + 0.13], ridge);
    for (const k of [-1, 1]) abox(out, 'tile', [Math.min(k * m, k * INNER), top - 0.06, zr - 0.13], [Math.max(k * m, k * INNER), top + 0.08, zr + 0.13], ridge);
  }
  // Tiled lean-to over the ground floor on the platform side.
  if (L.detail) {
    quad4(out, 'tile', [INNER, 3.5, COURT - 3.6], [-INNER, 3.5, COURT - 3.6], [-INNER, 4.6, COURT - 0.1], [INNER, 4.6, COURT - 0.1], tile);
    quad4(out, 'wall', [-INNER, 3.32, COURT - 3.6], [INNER, 3.32, COURT - 3.6], [INNER, 3.32, COURT], [-INNER, 3.32, COURT], white);
    quad4(out, 'wall', [INNER, 3.32, COURT - 3.6], [-INNER, 3.32, COURT - 3.6], [-INNER, 3.5, COURT - 3.6], [INNER, 3.5, COURT - 3.6], white);
    for (let i = 0; i < 6; i++) {
      const x = -11 + i * 4.4;
      abox(out, 'paint', [x - 0.09, FOOT, COURT - 3.4], [x + 0.09, 3.32, COURT - 3.22], red, { bottom: false });
    }
  }
}

/** Front and back of a scroll that is hollow on its upper side; both turn around its inner corner. */
const scroll = (p, k) => {
  const turned = [p[0], ...p.slice(1).reverse()];
  return k > 0 ? [p, turned] : [turned, p];
};

/** The clock in its white frame above the middle arch. */
function clock(out, L) {
  const z = FRONT - 0.05;
  const F = facade([0, z], [1, 0]);
  const depth = -1.1;
  fbox(out, 'wall', F, -1.7, 1.7, PARAPET - 0.1, 10.7, depth, 0, white);
  fbox(out, 'wall', F, -1.98, 1.98, 10.7, 10.9, depth - 0.15, 0.3, white, { bottom: true });
  fbox(out, 'wall', F, -1.85, 1.85, 10.9, 11.4, depth, 0.12, white);
  if (!L.detail) {
    rect(out, 'glass', F, -0.8, 0.8, 8.75, 10.35, 0.05, dark);
    return;
  }
  for (const k of [-1, 1]) {
    fbox(out, 'wall', F, Math.min(k * 1.85, k * 1.45), Math.max(k * 1.85, k * 1.45), 11.4, 11.53, depth, 0.16, white);
    pier(out, F, Math.min(k * 1.62, k * 1.1), Math.max(k * 1.62, k * 1.1), 8.5, 10.7, L, { d: 0.08, step: 0.36 });
    // Scrolled feet beside the frame.
    const p = [[1.7, 8.45], [2.45, 8.45], [2.45, 8.9], [2.05, 9.05], [1.7, 9.85]].map(([u, y]) => [k * u, y]);
    const [front, back] = scroll(p, k);
    fan(out, 'wall', front.map(([u, y]) => F.P(u, y, 0)), white);
    fan(out, 'wall', back.map(([u, y]) => F.P(u, y, -0.4)), white);
    for (let i = 1; i < 4; i++) {
      const [a, b] = [p[i], p[i + 1]];
      const q = [F.P(a[0], a[1], 0), F.P(a[0], a[1], -0.4), F.P(b[0], b[1], -0.4), F.P(b[0], b[1], 0)];
      quad4(out, 'wall', ...(k > 0 ? q : q.reverse()), white);
    }
  }
  const [c, n] = [9.57, L.detail > 1 ? 24 : 12];
  rect(out, 'paint', F, -1.08, 1.08, 8.5, 10.65, 0.03, green);
  for (let i = 0; i < n; i++) {
    const at = (k, r, d) => F.P(r * Math.cos((2 * Math.PI * k) / n), c + r * Math.sin((2 * Math.PI * k) / n), d);
    tri(out, 'glass', F.P(0, c, 0.065), at(i, 0.82, 0.065), at(i + 1, 0.82, 0.065), dark);
    quad4(out, 'wall', at(i, 0.8, 0.13), at(i, 0.98, 0.13), at(i + 1, 0.98, 0.13), at(i + 1, 0.8, 0.13), white);
    if (L.detail > 2) quad4(out, 'wall', at(i, 0.98, 0.03), at(i + 1, 0.98, 0.03), at(i + 1, 0.98, 0.13), at(i, 0.98, 0.13), white);
    if (L.detail > 1 && i % 2 === 0) {
      const a = (2 * Math.PI * i) / n;
      const e = [-Math.sin(a) * 0.025, Math.cos(a) * 0.025];
      const g = (r, s) => F.P(r * Math.cos(a) + s * e[0], c + r * Math.sin(a) + s * e[1], 0.1);
      quad4(out, 'wall', g(0.42, -1), g(0.8, -1), g(0.8, 1), g(0.42, 1), white);
    }
    if (L.detail > 2) quad4(out, 'wall', at(i, 0.38, 0.1), at(i, 0.44, 0.1), at(i + 1, 0.44, 0.1), at(i + 1, 0.38, 0.1), white);
  }
}

/** The open front of a pavilion's upper floor: a wide arch between two narrow ones. */
function loggiaFront(out, F, L) {
  const [low, transom] = [CORNICE[1], 10.6];
  const t = -0.32;
  const bays = [
    [-3.75, 0.72, 11.9],
    [0, 1.85, 12.75],
    [3.75, 0.72, 11.9],
  ];
  const n = Math.max(4, Math.round(L.arc * 0.6));
  for (const [u, r, top] of bays) {
    const half = r + 0.24;
    const [a, b] = u ? [u - (u < 0 ? 1.9 : 0.98), u + (u < 0 ? 0.98 : 1.9)] : [-2.77, 2.77];
    for (const d of L.detail > 1 ? [0, t] : [0]) {
      const put = (points, color, slot = 'block') => fan(out, slot, (d ? [...points].reverse() : points).map(([x, y]) => F.P(x, y, d)), d ? panel : color);
      put([[a, low], [u - r, low], [u - r, transom], [a, transom]], cream);
      put([[u + r, low], [b, low], [b, transom], [u + r, transom]], cream);
      put([[a, transom], [u - r, transom], [u - r, top], [a, top]], ochre);
      put([[u + r, transom], [b, transom], [b, top], [u + r, top]], ochre);
      for (let i = 0; i < n; i++) {
        const [p, q] = [arcPoint(u, transom, r, i / n), arcPoint(u, transom, r, (i + 1) / n)];
        const [P, Q] = [Math.max(u - half, Math.min(u + half, p[0])), Math.max(u - half, Math.min(u + half, q[0]))];
        put([p, q, [Q, top], [P, top]], ochre);
      }
    }
    for (let i = 0; i < n; i++) {
      const [p, q] = [arcPoint(u, transom, r, i / n), arcPoint(u, transom, r, (i + 1) / n)];
      const [P, Q] = [arcPoint(u, transom, half, i / n), arcPoint(u, transom, half, (i + 1) / n)];
      tri(out, 'glass', F.P(u, transom, -0.14), F.P(...q, -0.14), F.P(...p, -0.14), shutter);
      if (L.detail > 1) tri(out, 'glass', F.P(u, transom, -0.18), F.P(...p, -0.18), F.P(...q, -0.18), shutter);
      if (L.detail) quad4(out, 'wall', F.P(...p, 0.08), F.P(...q, 0.08), F.P(...Q, 0.08), F.P(...P, 0.08), white);
      if (L.detail > 1) {
        quad4(out, 'wall', F.P(...p, 0.08), F.P(...p, t), F.P(...q, t), F.P(...q, 0.08), white);
        quad4(out, 'wall', F.P(...P, 0.08), F.P(...Q, 0.08), F.P(...Q, 0), F.P(...P, 0), white);
      }
    }
    if (!L.detail) {
      rect(out, 'glass', F, u - r, u + r, low, transom, 0.02, dark);
      continue;
    }
    for (const k of [-1, 1]) {
      const [c, d] = [Math.min(u + k * r, u + k * half), Math.max(u + k * r, u + k * half)];
      fbox(out, 'wall', F, c, d, low, transom, 0, 0.08, white);
      const v = k < 0 ? [0.08, t] : [t, 0.08];
      quad4(out, 'wall', F.P(u + k * r, low, v[0]), F.P(u + k * r, low, v[1]), F.P(u + k * r, transom, v[1]), F.P(u + k * r, transom, v[0]), white);
    }
    fbox(out, 'wall', F, u - r, u + r, transom - 0.06, transom + 0.06, -0.2, -0.08, white, { bottom: true });
    if (L.detail < 2) continue;
    if (!u) for (const v of [-0.95, 0.75]) fbox(out, 'wall', F, v - 0.06, v + 0.06, low, transom, -0.2, -0.08, white);
    if (L.detail > 2) for (const v of u ? [-0.28, 0.28] : [-1.35, -0.95, -0.5, 0, 0.4, 0.75, 1.3]) rect(out, 'wall', F, u + v - 0.03, u + v + 0.03, transom, transom + Math.sqrt(r * r - v * v), -0.1, white);
    for (const y of [low + 0.55, low + 1.05]) fbox(out, 'paint', F, u - r, u + r, y, y + 0.05, -0.26, -0.22, red, { bottom: true });
  }
  for (const [a, b] of [
    [-5.4, -4.78],
    [-2.72, -2.14],
    [2.14, 2.72],
    [4.78, 5.4],
  ]) {
    const high = Math.abs(a + b) < 7;
    fbox(out, 'paint', F, a - 0.06, b + 0.06, low, low + 0.28, 0, 0.2, red);
    pier(out, F, a, b, low + 0.28, high ? 12.55 : 11.7, L, { step: 0.4 });
    if (L.detail > 1) fbox(out, 'wall', F, a - 0.05, b + 0.05, high ? 12.55 : 11.7, high ? 12.75 : 11.87, 0, 0.22, white, { bottom: true });
  }
  // Tile panels, cornices and the stepped white parapets.
  for (const k of [-1, 1]) {
    const [a, b] = [Math.min(k * 2.77, k * HALF), Math.max(k * 2.77, k * HALF)];
    mosaic(out, F, Math.min(k * 2.95, k * 4.75), Math.max(k * 2.95, k * 4.75), 11.95, 12.33, L, { d: 0.06, color: ochre });
    if (L.detail) {
      fbox(out, 'wall', F, a, b, 11.9, 12.4, t, 0.02, white);
      const e = k * HALF;
      const edge = [F.P(e, low, 0), F.P(e, low, t), F.P(e, 11.9, t), F.P(e, 11.9, 0)];
      quad4(out, 'block', ...(k > 0 ? edge : edge.reverse()), cream);
    } else rect(out, 'wall', F, a, b, 11.9, 12.4, 0.02, white);
    fbox(out, 'wall', F, a, b, 12.4, 12.6, t - 0.1, 0.34, white, { bottom: true });
    fbox(out, 'wall', F, a, b, 12.6, 13.05, t, 0.08, white);
    fbox(out, 'wall', F, Math.min(k * HALF, k * 5), Math.max(k * HALF, k * 5), 13.05, 13.33, t, 0.14, white);
    if (L.detail > 1) {
      const p = [[2.77, 13.05], [3.75, 13.05], [3.35, 13.33], [3.05, 13.41], [2.77, 13.65]].map(([u, y]) => [k * u, y]);
      const [front, back] = scroll(p, k);
      fan(out, 'wall', front.map(([u, y]) => F.P(u, y, 0.05)), white);
      fan(out, 'wall', back.map(([u, y]) => F.P(u, y, t)), white);
      for (let i = 1; i < 4; i++) {
        const q = [F.P(...p[i], 0.05), F.P(...p[i], t), F.P(...p[i + 1], t), F.P(...p[i + 1], 0.05)];
        quad4(out, 'wall', ...(k > 0 ? q : q.reverse()), white);
      }
    }
  }
  fbox(out, 'wall', F, -2.77, 2.77, 12.75, 13.5, t, 0.04, white);
  mosaic(out, F, -2, 2, 12.85, 13.41, L, { d: 0.08 });
  if (L.detail > 1) for (const k of [-1, 1]) mosaic(out, F, Math.min(k * 2.62, k * 2.22), Math.max(k * 2.62, k * 2.22), 12.87, 13.41, L, { d: 0.08, color: blue });
  fbox(out, 'wall', F, -2.95, 2.95, 13.5, 13.75, t - 0.1, 0.36, white, { bottom: true });
  fbox(out, 'wall', F, -2.77, 2.77, 13.75, 14.33, t, 0.08, white);
  if (L.detail) for (const k of [-1, 1]) fbox(out, 'wall', F, Math.min(k * 2.8, k * 2.2), Math.max(k * 2.8, k * 2.2), 14.33, 14.53, t, 0.14, white);
  fbox(out, 'wall', F, -0.95, 0.95, 14.33, 14.53, t, 0.08, white);
  if (L.detail) fbox(out, 'wall', F, -0.55, 0.55, 14.53, 14.73, t, 0.08, white);
}

/** Wall of the lower pavilion floors: block piers with louvred fields between them. */
function lowerWall(out, F, half, L, { bays, piers }) {
  rect(out, 'wall', F, -half, half, FOOT, CORNICE[0], 0, panel);
  if (L.detail) fbox(out, 'paint', F, -half, half, FOOT, BASE, 0, 0.18, red);
  else rect(out, 'paint', F, -half, half, FOOT, BASE, 0.06, red);
  for (const [a, b, posts] of bays) screen(out, F, a, b, BASE, FRIEZE[0] - 0.12, L, posts, [4.8], L.detail ? 0.03 : 0.08);
  for (const [a, b] of piers) {
    pier(out, F, a, b, BASE + 0.18, FRIEZE[0] - 0.12, L);
    if (L.detail > 1) fbox(out, 'paint', F, a - 0.05, b + 0.05, FOOT, BASE + 0.18, 0, 0.28, red);
  }
  const panels = [...bays.map(([a, b]) => [a + 0.05, b - 0.05]), ...(L.detail > 1 ? piers.map(([a, b]) => [a + 0.18, b - 0.18]) : [])];
  entablature(out, F, -half, half, L, panels, CORNICE[1]);
}

function pavilion(out, side, L) {
  const x = side * PAVILION;
  const [x0, x1] = side < 0 ? [-OUTER, -INNER] : [INNER, OUTER];
  const front = facade([x, FRONT], [1, 0]);
  const shift = (x0 + x1) / 2 - x;
  // Lower floors on all four sides; the platform side repeats the rhythm more plainly.
  lowerWall(out, facade([(x0 + x1) / 2, FRONT], [1, 0]), (x1 - x0) / 2, L, {
    bays: [
      [-4.45, -3.15, []],
      [-1.8, 1.8, [-0.75, 0.8]],
      [3.15, 4.45, []],
    ].map(([a, b, p]) => [a - shift, b - shift, p.map((v) => v - shift)]),
    piers: [
      [-HALF, -4.5],
      [-3.1, -1.85],
      [1.85, 3.1],
      [4.5, HALF],
    ].map(([a, b]) => [a - shift, b - shift]),
  });
  const flank = (F, half, n) => {
    const w = (2 * half) / n;
    const bays = Array.from({ length: n }, (_, i) => [-half + i * w + 0.65, -half + (i + 1) * w - 0.65, [-half + (i + 0.5) * w]]);
    const piers = Array.from({ length: n + 1 }, (_, i) => [Math.max(-half, -half + i * w - 0.58), Math.min(half, -half + i * w + 0.58)]);
    lowerWall(out, F, half, L, { bays, piers });
  };
  const middle = (FRONT + REAR) / 2;
  const length = FRONT - REAR;
  flank(side < 0 ? facade([x0, middle], [0, 1]) : facade([x1, middle], [0, -1]), length / 2, 7);
  flank(facade([(x0 + x1) / 2, REAR], [-1, 0]), (x1 - x0) / 2, 3);
  const inner = side < 0 ? facade([x1, (COURT + REAR) / 2], [0, -1]) : facade([x0, (COURT + REAR) / 2], [0, 1]);
  flank(inner, (COURT - REAR) / 2, 3);
  // Floor of the loggia and of the rear gallery.
  quad4(out, 'wall', [x0, CORNICE[1] - 0.02, FRONT], [x1, CORNICE[1] - 0.02, FRONT], [x1, CORNICE[1] - 0.02, REAR], [x0, CORNICE[1] - 0.02, REAR], panel);
  loggiaFront(out, front, L);
  upperFloor(out, x, side, L);
}

/** Upper floor: open bay behind the front, panelled walls in a red frame, gablet roof to the rear. */
function upperFloor(out, x, side, L) {
  const [low, high] = [CORNICE[1], 11.3];
  const start = FRONT - 3.6;
  const rear = REAR + 0.5;
  const half = 5.3;
  const wall = (F, h) => {
    rect(out, 'wall', F, -h, h, low, high, 0, panel);
    if (!L.detail) return;
    screen(out, F, -h, h, 10.3, high, L, [], [], 0.03);
    const n = Math.max(2, Math.round((2 * h) / 2.6));
    for (let i = 0; i <= n; i++) {
      const u = Math.max(-h + 0.07, Math.min(h - 0.07, -h + (2 * h * i) / n));
      fbox(out, 'paint', F, u - 0.07, u + 0.07, low, high, 0, 0.1, red);
    }
    fbox(out, 'paint', F, -h, h, 10.2, 10.3, 0, 0.09, red);
  };
  const back = facade([x, start], [1, 0]);
  rect(out, 'wall', back, -half, half, low, high, 0, panel);
  if (L.detail > 1) for (const u of [-3.4, 0, 3.4]) rect(out, 'glass', back, u - 0.75, u + 0.75, low, low + 2.3, 0.04, door);
  const mid = (start + rear) / 2;
  const h = (start - rear) / 2;
  wall(facade([x + half, mid], [0, -1]), h);
  wall(facade([x - half, mid], [0, 1]), h);
  const end = facade([x, rear], [-1, 0]);
  wall(end, half);
  // Side bay of the loggia: a post, a louvred transom and a rail.
  if (L.detail)
    for (const k of [-1, 1]) {
      const F = k > 0 ? facade([x + half, (FRONT - 0.32 + start) / 2], [0, -1]) : facade([x - half, (FRONT - 0.32 + start) / 2], [0, 1]);
      const w = (FRONT - 0.32 - start) / 2;
      rect(out, 'glass', F, -w, w, 10.3, high, 0, shutter);
      quad4(out, 'glass', F.P(w, 10.3, -0.04), F.P(-w, 10.3, -0.04), F.P(-w, high, -0.04), F.P(w, high, -0.04), shutter);
      fbox(out, 'paint', F, -w, w, 10.2, 10.3, -0.08, 0.06, red, { bottom: true });
      for (const y of [low + 0.55, low + 1.05]) fbox(out, 'paint', F, -w, w, y, y + 0.05, -0.05, 0, red, { bottom: true });
    }
  // Low roof with its gable to the platforms.
  const [ex, eave, top] = [6.45, 11.27, 13.6];
  const [zf, zb] = [FRONT - 0.3, rear - 0.9];
  const rise = (u) => top - ((top - eave) * Math.abs(u)) / ex;
  for (const k of [-1, 1]) {
    const p = [
      [x + k * ex, eave, zf],
      [x + k * ex, eave, zb],
      [x, top, zb],
      [x, top, zf],
    ];
    quad4(out, 'tile', ...(k > 0 ? p : [...p].reverse()), tile);
    const q = p.map(([a, y, z]) => [a, y - 0.12, z]);
    if (L.detail) quad4(out, 'wall', ...(k > 0 ? [...q].reverse() : q), panel);
    if (L.detail) {
      const F = k > 0 ? facade([x + ex, 0], [0, -1]) : facade([x - ex, 0], [0, 1]);
      const [a, b] = k > 0 ? [-zf, -zb] : [zb, zf];
      rect(out, 'wall', F, a, b, eave - 0.14, eave, 0, white);
    }
    const rake = [
      [x + k * ex, eave - 0.16, zb],
      [x, top - 0.16, zb],
      [x, top, zb],
      [x + k * ex, eave, zb],
    ];
    quad4(out, 'paint', ...(k > 0 ? rake : [...rake].reverse()), red);
    if (L.detail) {
      const ahead = rake.map(([a, y]) => [a, y, zf]);
      quad4(out, 'paint', ...(k > 0 ? [...ahead].reverse() : ahead), red);
    }
  }
  fan(out, 'wall', [[-half, high], [half, high], [half, rise(half) - 0.12], [0, top - 0.12], [-half, rise(half) - 0.12]].map(([u, y]) => end.P(u, y, 0)), white);
  // Fill between the back wall of the loggia and the roof.
  fan(out, 'wall', [[-half, high], [half, high], [half, rise(half) - 0.12], [0, top - 0.12], [-half, rise(half) - 0.12]].map(([u, y]) => back.P(u, y, 0.02)), panel);
  if (L.detail > 1) {
    screen(out, end, -2.1, 2.1, 10.4, 11.95, L, [-0.7, 0.7], [], 0.05);
    for (const u of [-2.1, 2.1]) fbox(out, 'paint', end, u - 0.06, u + 0.06, low, rise(u) - 0.12, 0, 0.12, red);
    fbox(out, 'paint', end, -2.1, 2.1, 11.95, 12.05, 0, 0.12, red, { bottom: true });
    abox(out, 'tile', [x - 0.13, top - 0.05, zb - 0.03], [x + 0.13, top + 0.08, zf], ridge);
    // The gallery on the court side.
    const inner = side < 0 ? facade([x + half, mid], [0, -1]) : facade([x - half, mid], [0, 1]);
    const n = Math.max(2, Math.round((2 * h) / 2.6));
    const w = (2 * h) / n;
    for (let i = n >> 1; i < n; i++) {
      const u = side < 0 ? -h + i * w : h - (i + 1) * w;
      rect(out, 'glass', inner, u + 0.07, u + w - 0.07, low + 0.02, 10.2, 0.035, dark);
      for (const y of [low + 0.55, low + 1.05]) fbox(out, 'paint', inner, u, u + w, y, y + 0.05, 0.03, 0.08, red, { bottom: true });
    }
  }
}

function build(out, tier) {
  const L = levels[tier];
  centre(out, L);
  for (const side of [-1, 1]) pavilion(out, side, L);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
