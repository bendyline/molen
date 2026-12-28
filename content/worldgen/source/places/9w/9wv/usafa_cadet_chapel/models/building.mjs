/**
 * Cadet Chapel of the United States Air Force Academy near Colorado Springs (Walter Netsch of Skidmore,
 * Owings & Merrill, 1956-62): seventeen rows of aluminium-clad steel tetrahedra, a hundred in all, stacked
 * into spires over a concrete lower storey on a paved podium above the Terrazzo.
 *
 * Frame (footprint.json): the origin is the middle of the chapel, +Z runs to the entrance stair (south)
 * and +X to the Terrazzo. y = 0 is the podium's paving, FL the floor of the upper chapel.
 *
 * Each row is three pairs of tetrahedra: a lower one from its foot F to the pipe line P, an upper one from P to the
 * peak T, and between two rows a middle one from corner A to corner C. Their shared corners are all the
 * geometry there is, so the four levels differ only in joints, glass strips, piers and stairs.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.5, metallic: 0.15 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28 },
};

const ALU = rgb('ccd0d1'),
  ALU_LOW = rgb('c0c5c7'),
  RIB = rgb('dfe2e2'),
  JOINT = rgb('979d9f');
const GLASS = rgb('2b3037'),
  STAINED = rgb('27324a'),
  CURTAIN = rgb('3a4047'),
  BAR = rgb('6c7377'),
  GOLD = rgb('a98236');
const STONE = rgb('cfc5b3'),
  PIER = rgb('b7a78f'),
  PAVE = rgb('d3cab9'),
  DARK = rgb('33353a'),
  RAIL = rgb('3b3d40');

const N = 17,
  BAY = 4.27,
  FL = 3.5, // floor of the upper chapel
  RISE = 43.3, // foot to peak
  X0 = 12.8; // half width at the feet
const DEEP = -7;
const LOW = 0.2,
  HIGH = 0.71;

const zi = (i) => (i - (N - 1) / 2) * BAY;
const zj = (j) => (j - N / 2) * BAY;
const foot = (s, i) => [s * X0, FL, zi(i)];
const pipe = (s, i) => [(s * X0) / 2, FL + RISE / 2, zi(i)];
const peak = (i) => [0, FL + RISE, zi(i)];
const inner = (s, j) => [s * 6.34, FL + RISE * LOW, zj(j)];
const crown = (j) => [0, FL + RISE * HIGH, zj(j)];

const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const minus = (a, b) => a.map((v, k) => v - b[k]);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const d = Math.sqrt(dot(v, v));
  return v.map((n) => n / d);
};

/** Triangle a, b, c turned so that it looks away from the point `from`; returns its corners and normal. */
function away(out, slot, a, b, c, from, color) {
  const n = unit(cross(minus(b, a), minus(c, a)));
  const ok = dot(n, minus(a, from)) > 0;
  const p = ok ? [a, b, c] : [a, c, b];
  tri(out, slot, ...p, color);
  return ok ? n : n.map((v) => -v);
}

/** A strip on a face from line p-q to line r-s (p beside s), `lift` proud of it. */
function strip(out, slot, [p, q, r, s], n, lift, color) {
  const up = (v) => v.map((x, k) => x + n[k] * lift);
  const m = cross(minus(q, p), minus(r, p));
  const pts = (dot(m, n) > 0 ? [p, q, r, s] : [s, r, q, p]).map(up);
  quad4(out, slot, ...pts, color);
}

/** One clad face: rib corners a and b, side corner c. Joints run from the rib across to the two far edges. */
function panel(out, a, b, c, t, from, color, detail) {
  const n = away(out, 'metal', a, b, c, from, color);
  if (detail < 2) return;
  // Rib and edges in bare aluminium.
  const w = detail === 3 ? 0.2 : 0.26;
  const width = Math.sqrt(dot(minus(c, mix(a, b, t)), minus(c, mix(a, b, t))));
  const e = w / width;
  strip(out, 'trim', [a, b, mix(b, c, e), mix(a, c, e)], n, 0.05, RIB);
  const lines = detail === 3 ? [0.1, 0.24, 0.38, 0.54, 0.7, 0.86] : [0.24, 0.54, 0.8];
  const h = detail === 3 ? 0.006 : 0.008;
  const far = (k) => (k < t ? mix(a, c, k / t) : mix(c, b, (k - t) / (1 - t)));
  for (const k of lines) strip(out, 'trim', [mix(a, b, k - h), mix(a, b, k + h), far(k + h), far(k - h)], n, 0.05, JOINT);
}

/** The stained glass ribbons in the gap along two edges a-c and b-c of a middle face. */
function ribbons(out, a, b, c, from, detail) {
  const n0 = unit(cross(minus(b, a), minus(c, a)));
  const n = dot(n0, minus(a, from)) > 0 ? n0 : n0.map((v) => -v);
  const e = detail === 1 ? 0.12 : 0.085;
  for (const [p, q] of [[a, b], [b, a]]) {
    const m = mix(p, q, e);
    const k = unit(cross(minus(m, p), minus(c, p)));
    const v = dot(k, n) > 0 ? [p, m, c] : [p, c, m];
    tri(out, 'glass', ...v.map((x) => x.map((y, i) => y + n[i] * 0.06)), STAINED);
  }
}

function shell(out, detail) {
  const mid = (...p) => p[0].map((_, k) => p.reduce((v, q) => v + q[k], 0) / p.length);
  for (const s of [-1, 1]) {
    for (let i = 0; i < N; i++) {
      const F = foot(s, i),
        P = pipe(s, i),
        T = peak(i),
        a = inner(s, i),
        A = inner(s, i + 1),
        c = crown(i),
        C = crown(i + 1);
      const low = mid(F, P, a, A),
        high = mid(P, T, c, C);
      const tl = 2 * LOW,
        th = (HIGH - 0.5) * 2;
      for (const [q, r] of [[a, c], [A, C]]) {
        panel(out, F, P, q, tl, low, ALU_LOW, detail);
        panel(out, P, T, r, th, high, ALU, detail);
      }
      if (i === 0 || i === N - 1) {
        // The end rows stand clear of the glass wall: their inner faces show.
        away(out, 'metal', F, a, A, low, ALU_LOW);
        away(out, 'metal', P, a, A, low, ALU_LOW);
        away(out, 'metal', P, c, C, high, ALU);
      }
      if (i === N - 1) continue;
      const G = foot(s, i + 1),
        Q = pipe(s, i + 1);
      const between = mid(P, Q, A, C);
      away(out, 'metal', P, Q, A, between, ALU);
      away(out, 'metal', P, Q, C, between, RIB);
      const well = mid(F, G, [0, FL, F[2]], A);
      away(out, 'glass', F, G, A, well, GLASS);
      if (detail > 0) ribbons(out, P, Q, A, between, detail);
      if (i === 0) away(out, 'metal', P, A, C, between, ALU);
      if (i === N - 2) away(out, 'metal', Q, A, C, between, ALU);
    }
    // The pipe that ties the rows at half height.
    const F = facade([(s * X0) / 2, 0], s > 0 ? [0, -1] : [0, 1]);
    const y = FL + RISE / 2,
      L = zi(N - 1) + 0.15;
    if (detail > 1) fbox(out, 'trim', F, -L, L, y - 0.16, y + 0.16, -0.1, 0.22, RIB, { bottom: true });
    else if (detail === 1) fbox(out, 'trim', F, -L, L, y - 0.2, y + 0.2, -0.1, 0.2, RIB, { bottom: true });
  }
}

/** The glass wall one half bay inside each end. */
function curtain(out, dir, detail) {
  const z = dir * zj(N - 1),
    F = facade([0, z], [dir, 0]);
  const y1 = FL + RISE * HIGH,
    ya = FL + RISE * LOW,
    xa = 6.34;
  // The outline turns inward at A, so it is two convex pieces.
  quad4(out, 'glass', F.P(-X0, FL, 0), F.P(X0, FL, 0), F.P(xa, ya, 0), F.P(-xa, ya, 0), CURTAIN);
  tri(out, 'glass', F.P(-xa, ya, 0), F.P(xa, ya, 0), F.P(0, y1, 0), CURTAIN);
  const top = (u) => {
    const x = Math.abs(u);
    return x < xa ? y1 - ((y1 - ya) * x) / xa : ya - ((ya - FL) * (x - xa)) / (X0 - xa);
  };
  const half = (y) => (y > ya ? (xa * (y1 - y)) / (y1 - ya) : xa + ((X0 - xa) * (ya - y)) / (ya - FL));
  if (detail === 0) return;
  // Gilded doors and spandrels along the foot.
  const g = 2.7;
  if (dir > 0) quad4(out, 'trim', F.P(-9.6, FL, 0.08), F.P(9.6, FL, 0.08), F.P(9.6, FL + g, 0.08), F.P(-9.6, FL + g, 0.08), GOLD);
  const n = detail === 3 ? 7 : detail === 2 ? 4 : 2,
    step = detail === 3 ? 1.55 : detail === 2 ? 2.7 : 4.4,
    w = detail === 3 ? 0.07 : 0.13;
  for (let i = -n; i <= n; i++) {
    const u = i * step;
    if (Math.abs(u) > X0 - 1) continue;
    const y = Math.min(top(u - w), top(u + w));
    quad4(out, 'trim', F.P(u - w, FL, 0.14), F.P(u + w, FL, 0.14), F.P(u + w, y, 0.14), F.P(u - w, y, 0.14), BAR);
  }
  const rows = detail === 3 ? 9 : detail === 2 ? 5 : 0;
  for (let i = 1; i <= rows; i++) {
    const y = FL + g + ((y1 - FL - g - 3) * (i - 1)) / rows,
      h = half(y + w);
    quad4(out, 'trim', F.P(-h, y - w, 0.12), F.P(h, y - w, 0.12), F.P(h, y + w, 0.12), F.P(-h, y + w, 0.12), BAR);
  }
}

/** A buttress that leans out under each foot. */
function pier(out, s, z, detail) {
  const w = detail === 0 ? 0.6 : 0.5;
  const ring = [
    [10.4, -0.3],
    [15, -0.3],
    [15, 0.35],
    [13.2, FL - 0.55],
    [11.4, FL - 0.55],
  ];
  const at = (k, e) => [s * ring[k][0], ring[k][1], z + e * w];
  for (const e of [-1, 1]) {
    const p = ring.map((_, k) => at(k, e));
    fan(out, 'concrete', e * s > 0 ? p : p.reverse(), PIER);
  }
  for (const k of [1, 2, 4]) {
    const m = (k + 1) % ring.length;
    const p = [at(k, 1), at(k, -1), at(m, -1), at(m, 1)];
    quad4(out, 'concrete', ...(s > 0 ? p : p.reverse()), PIER);
  }
}

function podium(out, detail) {
  // Paved terrace: level with the lawn on the west, a retaining wall above the Terrazzo on the east.
  extrude(out, 'concrete', [[-21.6, -46.5], [22.3, -46.5], [22.3, 73.8], [-34.4, 73.8], [-34.4, 50], [-21.6, 50]], DEEP, 0, PAVE);
  const T = 0.4,
    h = 0.95;
  const wall = (x0, z0, x1, z1) => abox(out, 'concrete', [x0, -0.1, z0], [x1, h, z1], STONE, { bottom: false });
  if (detail > 0) {
    wall(-21.6, -46.5, 22.3, -46.5 + T);
    wall(22.3 - T, -46.5 + T, 22.3, 73.8 - T);
    wall(-34.4, 73.8 - T, 22.3, 73.8);
    wall(-21.6, -46.5 + T, -21.6 + T, 44);
  }
  // Lower storey: dark glass set back behind the buttresses, then the floor slab.
  abox(out, 'glass', [-10.8, -0.1, -35.2], [10.8, FL - 0.5, 35.2], DARK, { bottom: false });
  abox(out, 'concrete', [-13.5, FL - 0.6, -41], [13.5, FL, 40.4], STONE, { bottom: true });
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) if (detail > 0 || i % 2 === 0) pier(out, s, zi(i), detail);
  if (detail > 0) for (const s of [-1, 1]) for (const x of [4, 9.6]) abox(out, 'concrete', [s * x - 0.4, -0.1, -40], [s * x + 0.4, FL - 0.5, -39.2], PIER, { bottom: false });
}

function stairs(out, detail) {
  const w = 6.6,
    z0 = 40.3,
    y0 = FL;
  // Two flights with a landing between.
  const line = [
    [z0, FL],
    [z0 + 4.6, FL / 2],
    [z0 + 7.2, FL / 2],
    [z0 + 11.8, 0],
  ];
  if (detail < 2) {
    for (let i = 0; i < 3; i++) {
      const [za, ya] = line[i],
        [zb, yb] = line[i + 1];
      quad4(out, 'concrete', [-w, yb, zb], [w, yb, zb], [w, ya, za], [-w, ya, za], STONE);
    }
    for (const s of [-1, 1]) {
      const p = [[s * w, -0.2, z0 - 0.4], [s * w, -0.2, z0 + 11.8], [s * w, 0, z0 + 11.8], [s * w, FL / 2, z0 + 7.2], [s * w, FL / 2, z0 + 4.6], [s * w, y0, z0], [s * w, y0, z0 - 0.4]];
      // Two convex pieces: under the landing's height and the upper flight.
      const low = [p[0], p[1], p[2], p[3], [s * w, FL / 2, z0 - 0.4]],
        up = [[s * w, FL / 2, z0 - 0.4], p[4], p[5], p[6]];
      for (const q of [low, up]) fan(out, 'concrete', s > 0 ? q.reverse() : q, STONE);
    }
    return;
  }
  const n = detail === 3 ? 11 : 6;
  const flight = (z, y) => {
    for (let i = 0; i < n; i++) {
      const top = y - ((FL / 2) * (i + 1)) / n;
      if (top < 0.02) continue;
      const a = z + (4.6 * i) / n;
      abox(out, 'concrete', [-w, -0.2, a], [w, top, z + (4.6 * (i + 1)) / n + 0.02], STONE, { bottom: false });
    }
  };
  flight(z0, FL);
  abox(out, 'concrete', [-w, -0.2, z0 + 4.6], [w, FL / 2, z0 + 7.2], STONE, { bottom: false });
  flight(z0 + 7.2, FL / 2);
  // Solid strings and dark railings.
  for (const x of [-w, 0, w]) {
    const t = detail === 3 ? 0.05 : 0.08;
    for (let i = 0; i < 3; i++) {
      const [za, ya] = line[i],
        [zb, yb] = line[i + 1];
      for (const h of detail === 3 ? [0.55, 1.05] : [1.05]) {
        const p = [[x - t, ya + h - t, za], [x + t, ya + h - t, za], [x + t, ya + h + t, za], [x - t, ya + h + t, za]],
          q = [[x - t, yb + h - t, zb], [x + t, yb + h - t, zb], [x + t, yb + h + t, zb], [x - t, yb + h + t, zb]];
        for (let k = 0; k < 4; k++) quad4(out, 'trim', p[k], q[k], q[(k + 1) % 4], p[(k + 1) % 4], RAIL);
      }
      const m = detail === 3 ? 4 : 2;
      for (let k = i ? 1 : 0; k <= m; k++) {
        const z = za + ((zb - za) * k) / m,
          y = ya + ((yb - ya) * k) / m;
        abox(out, 'trim', [x - t, y - 0.1, z - t], [x + t, y + 1.05, z + t], RAIL, { bottom: false });
      }
    }
  }
  // Railings of the porch.
  for (const [x0, x1, z] of [[-13.3, -w, 40.2], [w, 13.3, 40.2], [-13.3, 13.3, -40.8]]) {
    const t = 0.05;
    abox(out, 'trim', [x0, FL + 1, z - t], [x1, FL + 1.12, z + t], RAIL);
    const m = Math.round((x1 - x0) / (detail === 3 ? 0.9 : 1.8));
    for (let i = 0; i <= m; i++) {
      const x = x0 + ((x1 - x0) * i) / m;
      abox(out, 'trim', [x - t, FL - 0.05, z - t], [x + t, FL + 1.02, z + t], RAIL, { bottom: false });
    }
  }
}

function build(out, detail) {
  podium(out, detail);
  stairs(out, detail);
  shell(out, detail);
  curtain(out, 1, detail);
  curtain(out, -1, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const LAYERS = { over: ['glass', 'trim'] };
export const buildSkyline = layered(outward(raw.skyline, { maxTriangles: 1000 }), LAYERS);
export const buildDistrict = layered(outward(raw.district, { maxTriangles: 4000 }), LAYERS);
export const buildStreet = layered(outward(raw.street, { maxTriangles: 16000 }), LAYERS);
export const buildCloseup = layered(outward(raw.closeup, { maxTriangles: 64000 }), LAYERS);
