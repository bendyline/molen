/**
 * Cathedrale du Souvenir africain, Dakar (1936): two battered towers under yellow caps, the portico
 * with four gray angels between them, a ringed dome on twenty louvred windows, side porches and an
 * apse with five round chapels. +Z faces the avenue, +X runs to the right of the front.
 */
import {
  abox,
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.9 },
  dome: { slot: 'roof', graph: 'plaster_lime', roughness: 0.88 },
  metal: { slot: 'foundation', graph: 'metal_painted', roughness: 0.7 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.9 },
};

const white = rgb('e8e6df');
const shade = rgb('d5d3cb');
const joint = rgb('c0bfb9');
const roofing = rgb('c9c6bc');
const gray = rgb('9298a0');
const cream = rgb('e4dcc0');
const yellow = rgb('e3cf8f');
const lip = rgb('b59f62');
const step = rgb('b0a084');
const angelGray = rgb('686b70');
const angelLight = rgb('7f8287');
const bronze = rgb('4d4538');
const ink = rgb('3a3d43');
const dark = rgb('2b2a29');
const louvre = rgb('75664e');
const gate = rgb('c6cacd');
const blue = rgb('27355c');

const FOOT = -2;
const BAND = 2.5;
const WALL = 9.65;
const ROOF = 9.25;
const PORCH = { z: 3.4, half: 3.75, back: 15.4, face: 17.9, floors: { left: 1.4, right: 1.65 }, top: 5 };
const APSE = -11.6;
const TOWER = { x: 9.19, z: 22.8, hx: 2.6, hz: 2.535, lean: 0.45 / 25.4, top: 25.4, panel: 1.12, depth: 0.12 };
const RECESS = [5.54, 22.4];
const PORTICO = { z: 26.9, back: 25, top: 11.2, open: 4.4, floor: 0.65, head: 6.93, post: 1.75 };
const DOME = [0, 2.9];
const JOINTS = Array.from({ length: 21 }, (_, i) => 3.55 + i * 1.07);

const levels = [
  { chapel: 2, round: 14, small: 6, detail: 0 },
  { chapel: 3, round: 24, small: 10, detail: 1 },
  { chapel: 9, round: 40, small: 20, detail: 2 },
  { chapel: 9, round: 60, small: 24, detail: 3 },
];

const rect = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** A ring moved outward by d with mitred corners. */
function grow(ring, d) {
  if (!d) return ring;
  const n = ring.length;
  return ring.map((p, i) => {
    const a = wallFace(ring[(i + n - 1) % n], p).normal;
    const b = wallFace(p, ring[(i + 1) % n]).normal;
    const k = 1 + a[0] * b[0] + a[1] * b[1];
    return [p[0] + (d * (a[0] + b[0])) / k, p[1] + (d * (a[1] + b[1])) / k];
  });
}

/** Walls between two outlines of the same corner count. */
function band(out, slot, r0, y0, r1, y1, color) {
  for (let i = 0; i < r0.length; i++) {
    const j = (i + 1) % r0.length;
    quad4(out, slot, [r0[i][0], y0, r0[i][1]], [r0[j][0], y0, r0[j][1]], [r1[j][0], y1, r1[j][1]], [r1[i][0], y1, r1[i][1]], color);
  }
}

/** Fill a flat outline, facing up, by cutting off its convex corners one after another. */
function cap(out, slot, ring, y, color) {
  const left = ring.slice();
  const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  while (left.length > 2) {
    const n = left.length;
    let found = -1;
    for (let i = 0; i < n && found < 0; i++) {
      const [a, b, c] = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
      if (turn(a, b, c) > -1e-9) continue;
      if (left.every((p) => p === a || p === b || p === c || turn(a, b, p) > 1e-9 || turn(b, c, p) > 1e-9 || turn(c, a, p) > 1e-9)) found = i;
    }
    if (found < 0) {
      // Only points on one line are left between corners.
      found = left.findIndex((b, i) => Math.abs(turn(left[(i + n - 1) % n], b, left[(i + 1) % n])) <= 1e-9);
      if (found < 0) throw new Error('Roof outline cannot be filled');
      left.splice(found, 1);
      continue;
    }
    const [a, b, c] = [left[(found + n - 1) % n], left[found], left[(found + 1) % n]];
    tri(out, slot, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], color);
    left.splice(found, 1);
  }
}

/** Gray painted foot with its flared plinth, up to the height `y1`. */
function foot(out, ring, y1, L) {
  if (L.detail > 1) {
    const out1 = grow(ring, 0.16);
    band(out, 'wall', out1, FOOT, out1, 1.25, gray);
    band(out, 'wall', out1, 1.25, ring, 1.5, gray);
    band(out, 'wall', ring, 1.5, ring, BAND, gray);
  } else band(out, 'wall', ring, FOOT, ring, BAND, gray);
  band(out, 'wall', ring, BAND, ring, y1, white);
}

/** Upper wall with a parapet round a flat roof. */
function crown(out, ring, y0, y1, roof, L) {
  if (y1 > y0) band(out, 'wall', ring, y0, ring, y1, white);
  if (L.detail < 2) return cap(out, 'wall', ring, y1, roofing);
  const inner = grow(ring, -0.3);
  band(out, 'wall', ring, y1, inner, y1, cream);
  band(out, 'wall', inner, y1, inner, roof, white);
  cap(out, 'wall', inner, roof, roofing);
}

const mirror = (half) => outwardRing([...half, ...half.filter((p) => p[0] > 1e-6).map(([x, z]) => [-x, z]).reverse()]);

/** Dark opening with brown louvre blades. */
function blades(out, F, u0, u1, y0, y1, L, { d = 0.03, pitch = 0.2, color = louvre } = {}) {
  rect(out, 'dark', F, u0, u1, y0, y1, d, dark);
  if (L.detail < 2) return;
  const n = Math.max(1, Math.round((y1 - y0) / (L.detail > 2 ? pitch : pitch * 1.6)));
  const fill = color === louvre ? 0.62 : 0.8;
  for (let i = 0; i < n; i++) {
    const y = y0 + (i * (y1 - y0)) / n;
    quad4(out, 'stone', F.P(u0 + 0.04, y + 0.03, d + 0.05), F.P(u1 - 0.04, y + 0.03, d + 0.05), F.P(u1 - 0.04, y + fill * ((y1 - y0) / n), d + 0.02), F.P(u0 + 0.04, y + fill * ((y1 - y0) / n), d + 0.02), color);
  }
}

/** Pierced concrete screen. */
function lattice(out, F, u0, u1, y0, y1, L, d = 0.03) {
  rect(out, 'dark', F, u0, u1, y0, y1, d, dark);
  if (L.detail < 2) return;
  const [n, m] = [Math.round((u1 - u0) / 0.26), Math.round((y1 - y0) / 0.26)];
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    rect(out, 'wall', F, u - 0.045, u + 0.045, y0, y1, d + 0.04, white);
  }
  for (let i = 0; i <= m; i++) {
    const y = y0 + ((y1 - y0) * i) / m;
    rect(out, 'wall', F, u0, u1, y - 0.045, y + 0.045, d + 0.08, white);
  }
}

const slits = (out, F, u0, u1, y0, y1, d = 0.035) => {
  for (let i = 0; i < 3; i++) {
    const y = y0 + ((y1 - y0) * i) / 2;
    rect(out, 'dark', F, u0, u1, y - 0.06, y + 0.06, d, dark);
  }
};

const spout = (out, L, F, u, y = 8.75) => L.detail > 1 && fbox(out, 'wall', F, u - 0.17, u + 0.17, y, y + 0.3, 0, 0.6, white, { bottom: true });

function joints(out, F, u0, u1, y0, y1, d = 0.03) {
  for (const y of JOINTS) if (y > y0 + 0.2 && y < y1 - 0.2) rect(out, 'wall', F, u0, u1, y - 0.025, y + 0.025, d, joint);
}

/** Surface of revolution over an arc; layers are [y, radius] from the bottom up. */
function sweep(out, slot, [cx, cz], layers, a0, a1, n, color) {
  const at = ([y, r], i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(layers[j], i), at(layers[j], i + 1), at(layers[j + 1], i + 1), at(layers[j + 1], i)];
      if (layers[j + 1][1] < 1e-6) tri(out, slot, a, d, b, color);
      else quad4(out, slot, a, d, c, b, color);
    }
}
const TURN = Math.PI * 2;

/** A frame standing at angle `a` round a centre, facing out, u = 0 on the axis. */
const radial = ([cx, cz], a, r) => facade([cx + r * Math.cos(a), cz + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

// ---- Plan -------------------------------------------------------------------------------------

/** Right half of the outline from the front wall to the middle of the apse. */
function halfPlan(L, porch) {
  const { z, half, back, face } = PORCH;
  const p = [[15.9, 21]];
  if (L.detail) p.push([15.9, 21.3], [17.5, 21.3], [17.5, 16.4], [16.1, 16.4], [16.1, 12.6], [18.2, 12.6], [18.2, 10.4], [face, 10.4]);
  else p.push([17.7, 21]);
  if (porch) p.push([face, z + half], [back, z + half], [back, z - half], [face, z - half]);
  if (L.detail) p.push([face, -3.6], [18.2, -3.6], [18.2, -5.6], [16.1, -5.6], [16.1, -8.2], [17.8, -8.2]);
  p.push([17.8, -12.2]);
  for (const c of [72, 36, 0]) {
    const steps = L.chapel;
    for (let i = 0; i <= steps; i++) {
      const t = 1 - (2 * i) / steps;
      const a = c + 15.9 * t;
      if (a < -1e-6) break;
      if (c === 72 && i === 0) continue;
      p.push(polar(a, 17 + 1.2 * Math.cos((Math.PI / 2) * t)));
    }
    if (c && L.detail) for (const a of [c - 15.95, c - 20.05]) p.push(polar(a, 17.5));
  }
  return p;
}
/** A point round the apse, degrees from the rear axis towards +X. */
function polar(deg, r) {
  const a = (deg * Math.PI) / 180;
  return [r * Math.sin(a), APSE - r * Math.cos(a)];
}

// ---- Towers -----------------------------------------------------------------------------------

function towerFaces(s) {
  const { x, z, hx, hz, lean } = TOWER;
  const cx = s * x;
  const X = (y) => hx - lean * y;
  const Z = (y) => hz - lean * y;
  return [
    { P: (u, y, d = 0) => [cx + u, y, z + Z(y) + d], half: X, name: 'front' },
    { P: (u, y, d = 0) => [cx + X(y) + d, y, z - u], half: Z, name: s > 0 ? 'outer' : 'inner' },
    { P: (u, y, d = 0) => [cx - u, y, z - Z(y) - d], half: X, name: 'rear' },
    { P: (u, y, d = 0) => [cx - X(y) - d, y, z + u], half: Z, name: s > 0 ? 'inner' : 'outer' },
  ];
}

function tower(out, s, L) {
  const { top, panel, depth } = TOWER;
  for (const F of towerFaces(s)) {
    const h = F.half;
    const wall = (y0, y1, color) => quad4(out, 'wall', F.P(-h(y0), y0), F.P(h(y0), y0), F.P(h(y1), y1), F.P(-h(y1), y1), color);
    if (L.detail) {
      // Flared plinth: its corners meet because every face grows by the same amount.
      const g = L.detail > 1 ? 0.16 : 0;
      const flare = (y0, d0, y1, d1) => quad4(out, 'wall', F.P(-h(y0) - d0, y0, d0), F.P(h(y0) + d0, y0, d0), F.P(h(y1) + d1, y1, d1), F.P(-h(y1) - d1, y1, d1), gray);
      flare(FOOT, g, g ? 1.25 : 1.5, g);
      if (g) flare(1.25, g, 1.5, 0);
      wall(1.5, BAND, gray);
      wall(BAND, RECESS[0], white);
      const [y0, y1] = RECESS;
      for (const k of [-1, 1]) {
        const [a, b] = k < 0 ? [(y) => -h(y), () => -panel] : [() => panel, (y) => h(y)];
        quad4(out, 'wall', F.P(a(y0), y0), F.P(b(y0), y0), F.P(b(y1), y1), F.P(a(y1), y1), white);
        const e = [F.P(k * panel, y0, 0), F.P(k * panel, y0, -depth), F.P(k * panel, y1, -depth), F.P(k * panel, y1, 0)];
        quad4(out, 'wall', ...(k < 0 ? e : e.reverse()), white);
      }
      rect(out, 'wall', F, -panel, panel, y0, y1, -depth, white);
      quad4(out, 'wall', F.P(-panel, y0, 0), F.P(panel, y0, 0), F.P(panel, y0, -depth), F.P(-panel, y0, -depth), shade);
      quad4(out, 'wall', F.P(-panel, y1, -depth), F.P(panel, y1, -depth), F.P(panel, y1, 0), F.P(-panel, y1, 0), shade);
      wall(y1, top, white);
      for (const k of [-1, 1]) fbox(out, 'wall', F, k * 1.74 - 0.15, k * 1.74 + 0.15, 22.82, 23.1, 0, 0.95, shade, { bottom: true });
      blades(out, F, -0.18, 0.18, 19.9, 22.2, L, { d: -depth + 0.03 });
      blades(out, F, -0.18, 0.18, 18.92, 19.6, L, { d: -depth + 0.03 });
    } else {
      wall(FOOT, BAND, gray);
      wall(BAND, top, white);
      rect(out, 'dark', F, -0.2, 0.2, 18.92, 22.2, 0.04, dark);
    }
    for (const u of [-0.95, 0, 0.95]) blades(out, F, u - 0.28, u + 0.28, 23.28, 24.5, L);
    if (L.detail > 1) {
      for (const y of JOINTS) {
        const flat = y < RECESS[0] - 0.15 || y > RECESS[1] + 0.15;
        if (F.name === 'rear' && y < 9.7) continue;
        if (y > 23.2 && y < 24.6) continue;
        if (flat) rect(out, 'wall', F, -h(y), h(y), y - 0.025, y + 0.025, 0.03, joint);
        else {
          rect(out, 'wall', F, -h(y), -panel, y - 0.025, y + 0.025, 0.03, joint);
          rect(out, 'wall', F, panel, h(y), y - 0.025, y + 0.025, 0.03, joint);
          if (y < 18.7) rect(out, 'wall', F, -panel, panel, y - 0.025, y + 0.025, -depth + 0.03, joint);
        }
      }
    }
    if (!L.detail) continue;
    if (F.name === 'front') blades(out, F, -0.49, 0.49, 2.7, 3.85, L, { color: shade });
    if (F.name === 'outer') {
      lattice(out, F, -0.5, 0.5, 2.68, 3.86, L);
      lattice(out, F, -0.5, 0.5, 6.05, 7.05, L, -depth + 0.03);
    }
  }
  // Cap: a set-back moulding and a pyramid.
  const [cx, cz] = [s * TOWER.x, TOWER.z];
  const [hx, hz] = [TOWER.hx - 0.45, TOWER.hz - 0.45];
  const sq = (d) => [[cx - hx + d, cz + hz - d], [cx + hx - d, cz + hz - d], [cx + hx - d, cz - hz + d], [cx - hx + d, cz - hz + d]];
  const apex = [cx, 28.94, cz];
  cap(out, 'wall', sq(0), top, white);
  if (L.detail) {
    band(out, 'dome', sq(0.24), top, sq(0.24), top + 0.32, yellow);
    band(out, 'dome', sq(0.24), top + 0.32, sq(0.5), top + 0.68, yellow);
    band(out, 'dome', sq(0.5), top + 0.68, sq(0.66), top + 0.68, yellow);
  } else band(out, 'dome', sq(0.24), top, sq(0.66), top + 0.68, yellow);
  const base = sq(0.66);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [base[i], base[(i + 1) % 4]];
    tri(out, 'dome', [a[0], top + 0.68, a[1]], [b[0], top + 0.68, b[1]], apex, yellow);
  }
}

// ---- Portico ----------------------------------------------------------------------------------

const LETTERS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.35, 0.8, 0.35]],
  D: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0, 0]],
  E: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0.5, 0.8, 0.5]],
  G: [[1, 1, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 0.5], [1, 0.5, 0.5, 0.5]],
  I: [[0.5, 0, 0.5, 1]],
  J: [[1, 1, 1, 0], [1, 0, 0, 0], [0, 0, 0, 0.35]],
  L: [[0, 1, 0, 0], [0, 0, 1, 0]],
  M: [[0, 0, 0, 1], [0, 1, 0.5, 0.35], [0.5, 0.35, 1, 1], [1, 1, 1, 0]],
  R: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]],
  S: [[1, 1, 0, 1], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5], [1, 0.5, 1, 0], [1, 0, 0, 0]],
  U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]],
  V: [[0, 1, 0.5, 0], [0.5, 0, 1, 1]],
};

function lettering(out, F, text, y, h, pitch, d) {
  const w = pitch * 0.7;
  const s = 0.026;
  [...text].forEach((letter, i) => {
    if (letter === ' ') return;
    const u = (i - (text.length - 1) / 2) * pitch - w / 2;
    for (const [a, b, c, e] of LETTERS[letter]) {
      const p = [u + a * w, y + b * h];
      const q = [u + c * w, y + e * h];
      const n = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const t = [((q[0] - p[0]) / n) * s, ((q[1] - p[1]) / n) * s];
      const at = (r, k, m) => F.P(r[0] + k * t[0] + m * t[1], r[1] + k * t[1] - m * t[0], d);
      quad4(out, 'metal', at(p, -1, 1), at(q, 1, 1), at(q, 1, -1), at(p, -1, -1), ink);
    }
  });
}

/** One angel: folded wings, robe, praying hands, head and halo, on a small bracket. */
function angel(out, F, u, L) {
  const y0 = 5.95;
  const wings = [[0.2, 0], [0.31, 0.85], [0.43, 1.7], [0.56, 2.35], [0.55, 2.75], [0.4, 3.02], [0.2, 3.1]];
  const d = 0.24;
  for (let i = 0; i + 1 < wings.length; i++) {
    const [[a, p], [b, q]] = [wings[i], wings[i + 1]];
    quad4(out, 'metal', F.P(u - a, y0 + p, d), F.P(u + a, y0 + p, d), F.P(u + b, y0 + q, d), F.P(u - b, y0 + q, d), angelGray);
    if (!L.detail) continue;
    quad4(out, 'metal', F.P(u + a, y0 + p, d), F.P(u + a, y0 + p, 0), F.P(u + b, y0 + q, 0), F.P(u + b, y0 + q, d), angelGray);
    quad4(out, 'metal', F.P(u - a, y0 + p, 0), F.P(u - a, y0 + p, d), F.P(u - b, y0 + q, d), F.P(u - b, y0 + q, 0), angelGray);
  }
  if (!L.detail) return;
  const [a, h] = wings.at(-1);
  quad4(out, 'metal', F.P(u - a, y0 + h, d), F.P(u + a, y0 + h, d), F.P(u + a, y0 + h, 0), F.P(u - a, y0 + h, 0), angelGray);
  fbox(out, 'wall', F, u - 0.24, u + 0.24, y0 - 0.2, y0, 0, 0.6, white, { bottom: true });
  // Robe and shoulders: half a turned shape standing on the wings.
  const n = L.detail > 2 ? 8 : L.detail > 1 ? 5 : 3;
  const robe = [[0, 0.2], [0.9, 0.2], [1.7, 0.25], [2.3, 0.29], [2.5, 0.2], [2.56, 0.08]];
  const turned = (rows, base) => {
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const at = ([y, r], k) => {
          const t = Math.PI * (1 - k / n);
          return F.P(u + r * Math.cos(t), y0 + y, base + r * 1.05 * Math.sin(t));
        };
        quad4(out, 'metal', at(rows[j], i), at(rows[j], i + 1), at(rows[j + 1], i + 1), at(rows[j + 1], i), j % 2 ? angelGray : angelLight);
      }
  };
  turned(robe, d);
  if (L.detail > 1) turned([[2.52, 0.07], [2.62, 0.13], [2.78, 0.145], [2.9, 0.1], [2.95, 0.02]], d + 0.1);
  else fbox(out, 'metal', F, u - 0.12, u + 0.12, y0 + 2.55, y0 + 2.88, d, d + 0.27, angelLight, { bottom: true });
  if (L.detail < 2) return;
  for (const k of [-1, 1]) {
    // Arms folded to the hands.
    const p = [F.P(u + k * 0.31, y0 + 2.18, d + 0.12), F.P(u + k * 0.31, y0 + 2.0, d + 0.12), F.P(u, y0 + 2.0, d + 0.42), F.P(u, y0 + 2.2, d + 0.42)];
    quad4(out, 'metal', ...(k < 0 ? p : p.reverse()), angelLight);
  }
  const m = L.detail > 2 ? 16 : 10;
  const halo = Array.from({ length: m }, (_, i) => [u + 0.37 * Math.cos((TURN * i) / m), y0 + 2.86 + 0.37 * Math.sin((TURN * i) / m)]);
  fan(out, 'metal', halo.map(([a, b]) => F.P(a, b, d + 0.07)), angelGray);
  for (let i = 0; i < m; i++) {
    const [p, q] = [halo[i], halo[(i + 1) % m]];
    quad4(out, 'metal', F.P(...p, d + 0.07), F.P(...p, d - 0.05), F.P(...q, d - 0.05), F.P(...q, d + 0.07), angelGray);
  }
}

function portico(out, L) {
  const { z, back, top, open, floor, head, post } = PORTICO;
  const F = facade([0, z], [1, 0]);
  const B = facade([0, back], [1, 0]);
  const shoulder = L.detail ? [[6.78, z], [6.78, 26.5], [7.26, 26.5], [7.26, 20.9]] : [[6.9, z], [6.9, 20.9]];
  const notch = [[0, back], [open, back], [open, z], ...shoulder];
  const plain = [[0, z], ...shoulder];
  const lower = L.detail ? mirror(notch) : mirror(plain.slice(1));
  const upper = mirror(plain.slice(1));
  if (L.detail) {
    foot(out, lower, head, L);
    quad4(out, 'wall', [-open, head, back], [open, head, back], [open, head, z], [-open, head, z], shade);
  } else {
    foot(out, lower, head, L);
    for (const [a, b] of [[-open, -post - 0.25], [-post + 0.25, post - 0.25], [post + 0.25, open]]) rect(out, 'dark', F, a, b, floor, head, 0.04, dark);
  }
  crown(out, upper, head, top, top - 0.4, L);
  for (const u of [-1, 1]) {
    angel(out, F, u * post, L);
    angel(out, F, u * (open + 0.25), L);
  }
  if (!L.detail) {
    abox(out, 'stone', [-6.6, FOOT, z], [6.6, 0.4, z + 1.6], step, { bottom: false });
    return;
  }
  abox(out, 'stone', [-open, FOOT, back], [open, floor, z], step, { bottom: false });
  for (const u of [-post, post]) {
    fbox(out, 'wall', F, u - 0.25, u + 0.25, BAND, head, -0.75, 0.05, white);
    fbox(out, 'wall', F, u - 0.25, u + 0.25, floor, BAND, -0.75, 0.05, gray);
    fbox(out, 'wall', F, u - 0.33, u + 0.33, floor, floor + 0.28, -0.83, 0.13, gray);
  }
  const bays = [[-3.2, 1.05], [0, 1.28], [3.2, 1.05]];
  for (const [u, w] of bays) {
    rect(out, 'dark', B, u - w, u + w, floor, 4.35, 0.03, dark);
    fbox(out, 'wall', B, u - w - 0.12, u + w + 0.12, 4.35, 4.62, 0, 0.14, white);
    if (L.detail > 1) {
      rect(out, 'wall', B, u - w + 0.05, u + w - 0.05, 4.78, 6.72, 0.03, shade);
      fbox(out, 'metal', B, u - 0.05, u + 0.05, floor, 4.35, 0.03, 0.09, bronze);
      fbox(out, 'metal', B, u - w, u + w, 3.35, 3.45, 0.03, 0.075, bronze);
    }
  }
  slits(out, F, -4.05, -2.35, 7.98, 8.42);
  slits(out, F, -1.15, 1.15, 7.98, 8.42);
  slits(out, F, 2.35, 4.05, 7.98, 8.42);
  if (L.detail > 1) {
    const n = L.detail > 2 ? 20 : 12;
    const disc = (r, d, color) => fan(out, 'metal', Array.from({ length: n }, (_, i) => B.P(r * Math.cos((TURN * i) / n), 5.72 + r * Math.sin((TURN * i) / n), d)), color);
    disc(0.62, 0.08, bronze);
    disc(0.52, 0.12, blue);
    lettering(out, F, 'A LA VIERGE MARIE MERE DE JESUS LE SAUVEUR', 9.95, 0.3, 0.288, 0.05);
    const pitch = L.detail > 2 ? 0.17 : 0.34;
    for (const [a, b] of [[-open, -post - 0.25], [-post + 0.25, post - 0.25], [post + 0.25, open]]) {
      const bars = Math.round((b - a) / pitch);
      for (let i = 1; i < bars; i++) {
        const u = a + ((b - a) * i) / bars;
        fbox(out, 'metal', F, u - 0.02, u + 0.02, floor + 0.1, 2.05, -0.62, -0.58, gate);
      }
      for (const y of [floor + 0.18, 1.86]) fbox(out, 'metal', F, a, b, y, y + 0.07, -0.64, -0.56, gate, { bottom: true });
    }
    // Rendered joints across the plain ends of the front.
    for (const k of [-1, 1]) {
      const side = k > 0 ? facade([7.26, 0], [0, -1]) : facade([-7.26, 0], [0, 1]);
      joints(out, side, k > 0 ? -26.5 : 25.5, k > 0 ? -25.5 : 26.5, BAND, top - 0.3);
    }
  }
  for (const k of [-1, 1]) spout(out, L, facade([k * 7.02, 26.5], [1, 0]), 0, 9.7);
  const n = 5;
  for (let i = 0; i < n; i++)
    abox(out, 'stone', [-4.95 - 0.42 * (n - 1 - i), FOOT, z - 0.05 * (n - i)], [4.95 + 0.42 * (n - 1 - i), (floor * (i + 1)) / n - (i === n - 1 ? 0.02 : 0), z + 0.44 * (n - i)], step, { bottom: false });
}

// ---- Body -------------------------------------------------------------------------------------

function porchSide(out, s, L) {
  const { z, half, back, face, top } = PORCH;
  const floor = s > 0 ? PORCH.floors.right : PORCH.floors.left;
  const F = s > 0 ? facade([face, z], [0, -1]) : facade([-face, z], [0, 1]);
  const depth = face - back;
  if (!L.detail) {
    for (const u of [-2.6, 0, 2.6]) rect(out, 'dark', F, u - 1, u + 1, floor, top, 0.04, dark);
    return;
  }
  quad4(out, 'wall', F.P(-half, top, -depth), F.P(half, top, -depth), F.P(half, top, 0), F.P(-half, top, 0), shade);
  fbox(out, 'stone', F, -half, half, FOOT, floor, -depth, 0, step);
  for (const u of [-1.35, 1.35]) {
    fbox(out, 'wall', F, u - 0.33, u + 0.33, BAND, top, -0.7, -0.02, white);
    fbox(out, 'wall', F, u - 0.33, u + 0.33, floor, BAND, -0.7, -0.02, gray);
  }
  for (const [i, u] of [-2.7, 0, 2.7].entries()) {
    rect(out, 'dark', F, u - 0.95, u + 0.95, floor, 4.2, -depth + 0.03, dark);
    rect(out, 'wall', F, u - 1.02, u + 1.02, top + 0.25, 7.2, 0.03, shade);
    slits(out, F, u - 0.85, u + 0.85, 5.75, 6.65, 0.065);
    slits(out, F, u - 0.85, u + 0.85, 7.85, 8.45);
    if (L.detail > 1) fbox(out, 'metal', F, u - 0.05, u + 0.05, floor, 4.2, -depth + 0.03, -depth + 0.09, bronze);
    if (i < 3 && L.detail > 1) fbox(out, 'stone', F, -half + 0.2 - 0.35 * i, half - 0.2 + 0.35 * i, FOOT, floor - 0.2 * (i + 1), -0.1, 0.4 * (i + 1), step);
  }
}

/** A window under a round arch, with white tracery. */
function archWindow(out, F, u, y0, w, spring, L, three) {
  const n = L.detail > 1 ? 10 : 5;
  const r = w / 2;
  const arc = Array.from({ length: n + 1 }, (_, i) => [u + r * Math.cos((Math.PI * i) / n), spring + r * Math.sin((Math.PI * i) / n)]);
  if (three) {
    // Blind arch over three lights.
    fan(out, 'wall', [[u - r, y0], [u + r, y0], ...arc].filter((p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-6).map(([a, b]) => F.P(a, b, 0.03)), shade);
    for (const k of [-1, 0, 1]) blades(out, F, u + k * w * 0.29 - w * 0.1, u + k * w * 0.29 + w * 0.1, y0 + 0.15, spring - (k ? 0.55 : 0.25), L, { d: 0.06 });
    fbox(out, 'wall', F, u - r - 0.1, u + r + 0.1, y0 - 0.18, y0, 0, 0.2, white, { bottom: true });
    return;
  }
  fan(out, 'dark', [[u - r, y0], [u + r, y0], ...arc.slice(0, -1).filter((p) => p[1] > spring + 1e-6), [u - r, spring]].map(([a, b]) => F.P(a, b, 0.03)), dark);
  if (L.detail < 2) return;
  for (let i = 0; i < n; i++) {
    const g = (p) => [u + (p[0] - u) * 1.16, spring + (p[1] - spring) * 1.16];
    quad4(out, 'wall', F.P(...arc[i], 0.12), F.P(...g(arc[i]), 0.12), F.P(...g(arc[i + 1]), 0.12), F.P(...arc[i + 1], 0.12), white);
    quad4(out, 'wall', F.P(...g(arc[i]), 0.12), F.P(...g(arc[i]), 0), F.P(...g(arc[i + 1]), 0), F.P(...g(arc[i + 1]), 0.12), white);
  }
  for (const k of [-0.5, 0, 0.5]) fbox(out, 'wall', F, u + k * r - 0.045, u + k * r + 0.045, y0, spring + r * Math.sqrt(1 - k * k), 0.03, 0.09, white);
  for (let y = y0 + 0.6; y < spring + 0.4; y += 0.6) fbox(out, 'wall', F, u - r, u + r, y - 0.04, y + 0.04, 0.03, 0.08, white);
  fbox(out, 'wall', F, u - r - 0.15, u + r + 0.15, y0 - 0.2, y0, 0, 0.22, white, { bottom: true });
}

function flank(out, s, L) {
  const at = (x) => (s > 0 ? facade([x, 0], [0, -1]) : facade([-x, 0], [0, 1]));
  const U = (z) => -s * z;
  const span = (z0, z1) => [Math.min(U(z0), U(z1)), Math.max(U(z0), U(z1))];
  porchSide(out, s, L);
  if (!L.detail) return;
  const front = facade([0, 21], [1, 0]);
  const corner = facade([0, 21.3], [1, 0]);
  spout(out, L, front, s * 13.4);
  spout(out, L, corner, s * 16.7);
  spout(out, L, at(17.5), U(20));
  spout(out, L, at(18.2), U(11.5));
  spout(out, L, at(18.2), U(-4.6));
  spout(out, L, at(17.8), U(-9));
  archWindow(out, at(17.5), U(18.7), 1.95, 1.9, 4.45, L, s > 0);
  archWindow(out, at(17.8), U(-10.3), 2.6, 2.75, 4.95, L, true);
  for (const [z0, z1] of [[15.5, 13.6], [-6, -7.8]]) {
    lattice(out, at(16.1), ...span(z0, z1), 3.32, 4.17, L);
    lattice(out, at(16.1), ...span(z0, z1), 7, 7.85, L);
  }
  if (L.detail < 2) return;
  joints(out, front, s > 0 ? 11.9 : -15.8, s > 0 ? 15.8 : -11.9, BAND, WALL);
  joints(out, corner, s > 0 ? 15.95 : -17.45, s > 0 ? 17.45 : -15.95, BAND, WALL);
}

/** Small dome on a round drum between four stepped gables with arched louvres. */
function cupola(out, [cx, cz], k, turn, L) {
  const c = [cx, cz];
  const n = L.small;
  const spring = 11.05 + 0.25 * k;
  const r = 1.55 * k;
  sweep(out, 'wall', c, [[ROOF - 0.1, r], [L.detail > 1 ? spring - 0.25 : spring, r]], 0, TURN, n, white);
  if (L.detail > 1) sweep(out, 'dome', c, [[spring - 0.25, r], [spring - 0.25, r + 0.14], [spring, r + 0.14]], 0, TURN, n, yellow);
  const rise = 0.84 * r;
  const rows = L.detail > 1 ? 6 : L.detail ? 3 : 2;
  sweep(out, 'dome', c, Array.from({ length: rows + 1 }, (_, i) => {
    const a = (Math.PI / 2) * (i / rows);
    return [spring + rise * Math.sin(a), i === rows ? 0 : (r + 0.14) * Math.cos(a)];
  }), 0, TURN, n, yellow);
  if (!L.detail) return;
  for (let i = 0; i < 4; i++) {
    const F = radial(c, turn + (i * Math.PI) / 2, r + 0.32 * k);
    const w = 0.62 * k;
    const deep = -0.75 * k;
    fbox(out, 'wall', F, -w, w, ROOF - 0.1, spring + 0.42 * k, deep, 0, white);
    if (L.detail < 2) {
      rect(out, 'dark', F, -0.34 * k, 0.34 * k, WALL + 0.12, spring - 0.2 * k, 0.04, dark);
      continue;
    }
    for (const e of [-1, 1]) fbox(out, 'wall', F, e > 0 ? w : -w - 0.24 * k, e > 0 ? w + 0.24 * k : -w, ROOF - 0.1, spring + 0.05, deep, -0.04, white);
    const m = 8;
    const [a, y0, y1] = [0.34 * k, WALL + 0.12, spring - 0.42 * k];
    fan(out, 'dark', [[-a, y0], [a, y0], ...Array.from({ length: m + 1 }, (_, j) => [a * Math.cos((Math.PI * j) / m), y1 + a * Math.sin((Math.PI * j) / m)])].map(([u, y]) => F.P(u, y, 0.03)), dark);
    for (let y = y0 + 0.08; y < y1 + a * 0.6; y += L.detail > 2 ? 0.16 : 0.3) {
        const h = y > y1 ? Math.sqrt(Math.max(0, a * a - (y - y1) ** 2)) : a;
        rect(out, 'stone', F, -h + 0.03, h - 0.03, y, y + 0.08, 0.06, shade);
      }
  }
}

/** The five chapels: recessed panels between raised piers. */
function chapels(out, L) {
  if (L.detail < 1) return;
  for (const a of [54, 18, -18, -54]) {
    const [p, q] = [polar(a + 2.6, 17.75), polar(a - 2.6, 17.75)];
    const F = wallFace(p, q);
    fbox(out, 'wall', F, 0, F.length, 2.9, WALL + 0.75, -1.6, 0, white, { bottom: true });
    spout(out, L, F, F.length / 2);
  }
  const n = L.chapel;
  for (const c of [72, 36, 0, -36, -72]) {
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const t = 1 - (2 * i) / n;
      return polar(c + 15.9 * t, 17 + 1.2 * Math.cos((Math.PI / 2) * t));
    });
    const groups = n === 9 ? [[1, 1], [3, 5], [7, 7]] : [[1, 1]];
    for (const [g0, g1] of groups)
      for (let i = g0; i <= g1; i++) {
        const F = wallFace(pts[i], pts[i + 1]);
        const [u0, u1] = [i === g0 ? 0.12 : 0, F.length - (i === g1 ? 0.12 : 0)];
        rect(out, 'wall', F, u0, u1, 3, g1 > g0 ? 8.5 : 7.9, 0.04, shade);
        rect(out, 'wall', F, u0, u1, g1 > g0 ? 8.5 : 7.9, (g1 > g0 ? 8.5 : 7.9) + 0.09, 0.05, joint);
      }
  }
}

function body(out, L) {
  const lower = mirror(halfPlan(L, L.detail > 0));
  const upper = mirror(halfPlan(L, false));
  if (L.detail) {
    foot(out, lower, PORCH.top, L);
    crown(out, upper, PORCH.top, WALL, ROOF, L);
  } else {
    foot(out, upper, WALL, L);
    crown(out, upper, WALL, WALL, ROOF, L);
  }
  flank(out, 1, L);
  flank(out, -1, L);
  chapels(out, L);
  // Nave arm behind the portico, choir arm, apse with its louvred ring and the ambulatory roof.
  abox(out, 'wall', [-6.4, 9, 11.9], [6.4, 12, 21.2], white, { bottom: false });
  const choir = mirror([[5.6, -6.6], [5.6, -9.4]]);
  crown(out, choir, 9, 16.95, 16.65, L);
  const c = [0, -9.4];
  const n = L.detail > 1 ? 24 : L.detail ? 12 : 8;
  const half = (slot, layers, color) => sweep(out, slot, c, layers, Math.PI, TURN, n, color);
  const [r, spring] = [4.3, 12.9];
  half('wall', [[9, 6.7], [10.6, 6.7]], white);
  half('dome', L.detail ? [[10.6, 6.7], [10.6, 6.85], [10.78, 6.85], [11.5, r]] : [[10.6, 6.7], [11.5, r]], yellow);
  half('wall', [[11.4, r], [L.detail ? spring - 0.25 : spring, r]], white);
  if (L.detail) half('wall', [[spring - 0.25, r], [spring - 0.25, r + 0.22], [spring, r + 0.22]], cream);
  const rows = L.detail > 1 ? 6 : 3;
  half('dome', Array.from({ length: rows + 1 }, (_, i) => [spring + 1.75 * Math.sin((Math.PI / 2) * (i / rows)), i === rows ? 0 : (r + 0.22) * Math.cos((Math.PI / 2) * (i / rows))]), yellow);
  for (const k of [-1, 1]) {
    // Ends of the ambulatory against the choir.
    const e = [[k * r, 9, -9.4], [k * 6.7, 9, -9.4], [k * 6.7, 10.78, -9.4], [k * r, 11.5, -9.4]];
    quad4(out, 'wall', ...(k > 0 ? e : e.reverse()), white);
  }
  if (L.detail) {
    for (let i = 0; i < 7; i++) {
      const F = radial(c, Math.PI + ((i + 0.5) * Math.PI) / 7, r);
      rect(out, 'dark', F, -0.6, 0.6, 12, 12.45, L.detail > 1 ? 0.09 : 0.2, dark);
      if (L.detail > 1) for (const y of [12.07, 12.22, 12.37]) rect(out, 'stone', F, -0.58, 0.58, y - 0.03, y + 0.04, 0.12, louvre);
    }
    const rear = facade([0, -9.4], [-1, 0]);
    for (const u of [-4.2, 4.2]) rect(out, 'wall', rear, u - 1, u + 1, 14.9, 16.3, 0.04, shade);
  }
  for (const s of [-1, 1]) {
    cupola(out, [s * 13.4, 17.3], 1, 0, L);
    cupola(out, [s * 12.9, -8.6], 1.32, 0, L);
    const a = (39 * Math.PI) / 180;
    cupola(out, [s * 13.6 * Math.sin(a), APSE - 13.6 * Math.cos(a)], 1.38, Math.PI / 2 - s * a, L);
  }
}

// ---- Upper block and dome ---------------------------------------------------------------------

function upperBlock(out, L) {
  const ring = mirror([[7.6, 12.1], [9.75, 9.9], [9.75, -4.6], [7.6, -6.8]]);
  band(out, 'wall', ring, 9, ring, 15.85, white);
  if (L.detail) {
    const steps = [[15.85, 0], [16.05, 0.2], [16.2, 0.2], [16.32, 0.45], [16.65, 0.45]];
    for (let i = 0; i + 1 < steps.length; i++) band(out, 'wall', grow(ring, steps[i][1]), steps[i][0], grow(ring, steps[i + 1][1]), steps[i + 1][0], cream);
    cap(out, 'wall', grow(ring, 0.45), 16.65, roofing);
  } else {
    band(out, 'wall', grow(ring, 0.4), 15.85, grow(ring, 0.4), 16.65, cream);
    cap(out, 'wall', grow(ring, 0.4), 16.65, roofing);
  }
  // Segmental windows of the transepts.
  for (const s of [-1, 1]) {
    const F = s > 0 ? facade([9.75, 2.65], [0, -1]) : facade([-9.75, 2.65], [0, 1]);
    const [w, y0, rise] = [3.2, 11.9, 2.4];
    const R = (w * w + rise * rise) / (2 * rise);
    const top = (u) => y0 + rise - R + Math.sqrt(R * R - u * u);
    const n = L.detail > 1 ? 14 : L.detail ? 8 : 4;
    for (let i = 0; i < n; i++) {
      const [a, b] = [-w + (2 * w * i) / n, -w + (2 * w * (i + 1)) / n];
      quad4(out, 'dark', F.P(a, 10.6, 0.03), F.P(b, 10.6, 0.03), F.P(b, top(b), 0.03), F.P(a, top(a), 0.03), dark);
      if (L.detail > 1) quad4(out, 'wall', F.P(a, top(a), 0.1), F.P(b, top(b), 0.1), F.P(b, top(b) + 0.16, 0.1), F.P(a, top(a) + 0.16, 0.1), cream);
    }
    if (L.detail)
      for (const u of [-2.1, -0.72, 0.72, 2.1]) fbox(out, 'wall', F, u - 0.17, u + 0.17, 10.6, top(u), 0.03, 0.16, white);
    if (L.detail > 1)
      for (const [a, b] of [[-0.55, 0.55], [-1.93, -0.89], [0.89, 1.93]]) for (let y = 11; y < top(Math.max(Math.abs(a), Math.abs(b))) - 0.15; y += 0.3) rect(out, 'stone', F, a, b, y, y + 0.14, 0.07, louvre);
  }
  if (!L.detail) return;
  for (const [a, b] of [[[7.6, 12.1], [9.75, 9.9]], [[9.75, -4.6], [7.6, -6.8]], [[-7.6, -6.8], [-9.75, -4.6]], [[-9.75, 9.9], [-7.6, 12.1]]]) {
    const F = wallFace(a, b);
    blades(out, F, F.length / 2 - 0.4, F.length / 2 + 0.4, 13.2, 14.8, L, { color: shade });
  }
}

const CURVE = [[20.6, 7.15], [21.85, 6.72], [22.85, 6.1], [23.9, 5.22], [24.78, 4.22], [25.4, 3.22], [25.8, 2.25]];

function dome(out, L) {
  const n = L.round;
  const all = (slot, layers, color) => sweep(out, slot, DOME, layers, 0, TURN, n, color);
  const eave = 19.45;
  all('wall', [[16.6, 6.7], [eave, 6.7]], white);
  if (L.detail) all('dome', [[eave, 6.7], [eave, 8.4], [eave + 0.22, 8.45], [20.32, 7.25], [CURVE[0][0], 7.15]], yellow);
  else all('dome', [[eave, 6.7], [eave, 8.4], [CURVE[0][0], 7.15]], yellow);
  // Rings: each band ends in a small lip over the next one.
  const rings = CURVE.filter((_, i) => L.detail > 1 || i % 2 === 0);
  for (const [i, [y0, r0]] of rings.entries()) {
    const next = rings[i + 1];
    const [y1, r1] = next ?? [26.1, 0];
    if (!L.detail) {
      all('dome', [[y0, r0], [y1, r1]], yellow);
      continue;
    }
    if (i) all('dome', [[y0, r0 - 0.02], [y0, r0 + 0.13]], lip);
    const edge = L.detail > 1 ? [[y0 + 0.12, r0 + (i ? 0.12 : 0)]] : [];
    all('dome', [[y0, r0 + (i ? 0.13 : 0)], ...edge, [y1, next ? r1 - 0.02 : 0]], yellow);
  }
  // Four solid diagonal piers, and five windows between leaning fins on every side.
  for (let q = 0; q < 4; q++) {
    const diagonal = radial(DOME, Math.PI / 4 + (q * Math.PI) / 2, 6.4);
    fbox(out, 'wall', diagonal, -1.35, 1.35, 16.6, eave, 0, 1.45, white);
    if (L.detail) {
      fbox(out, 'wall', diagonal, -1.1, 1.1, 16.6, 18, 1.45, 2.5, white);
      fbox(out, 'wall', diagonal, -0.85, 0.85, 16.6, 17.35, 2.5, 3.6, white);
    }
    for (let k = -2; k <= 2; k++) {
      const F = radial(DOME, (q * Math.PI) / 2 + (k * 13.5 * Math.PI) / 180, 6.7);
      blades(out, F, -0.47, 0.47, 17.75, 18.85, L, { d: L.detail > 1 ? 0.05 : 0.12 });
    }
    if (L.detail)
      for (const a of [-20.25, -6.75, 6.75, 20.25]) {
        const F = radial(DOME, (q * Math.PI) / 2 + (a * Math.PI) / 180, 6.6);
        const [w, d0, d1] = [0.17, 1.7, 0.95];
        const p = (u, y, d) => F.P(u, y, d);
        quad4(out, 'wall', p(-w, 16.6, d0), p(w, 16.6, d0), p(w, eave, d1), p(-w, eave, d1), white);
        quad4(out, 'wall', p(w, 16.6, d0), p(w, 16.6, 0), p(w, eave, 0), p(w, eave, d1), white);
        quad4(out, 'wall', p(-w, 16.6, 0), p(-w, 16.6, d0), p(-w, eave, d1), p(-w, eave, 0), white);
      }
  }
  // Wheel cross.
  const [x, z] = DOME;
  const bar = (u0, u1, y0, y1, t = 0.09) => abox(out, 'metal', [x + u0, y0, z - t], [x + u1, y1, z + t], bronze);
  bar(-0.3, 0.3, 26, 26.45, 0.3);
  bar(-0.09, 0.09, 26.45, 28.75);
  if (!L.detail) return;
  bar(-0.95, -0.09, 27.66, 27.84);
  bar(0.09, 0.95, 27.66, 27.84);
  if (L.detail > 1) {
    const m = L.detail > 2 ? 16 : 10;
    tubePath(out, 'metal', Array.from({ length: m }, (_, i) => [x + 0.6 * Math.cos((TURN * i) / m), 27.75 + 0.6 * Math.sin((TURN * i) / m), z]), 0.06, bronze, 4, true);
    for (const u of [-0.95, 0.95]) bar(u - 0.06, u + 0.06, 27.55, 27.95, 0.1);
  }
}

function build(out, tier) {
  const L = levels[tier];
  body(out, L);
  upperBlock(out, L);
  dome(out, L);
  portico(out, L);
  for (const s of [-1, 1]) tower(out, s, L);
}

export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
