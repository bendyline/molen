/**
 * City hall of Antananarivo. +Z faces the plaza with the fountain, y = 0 is the pavement in front.
 * Overall plan from OpenStreetMap way 315568540; bays, storeys and roofs measured with a camera
 * fitted to an open photograph of the front (see reference-rights/open-review.md). The sides and
 * the rear have no open picture and repeat plain windows.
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
  body: { graph: 'plaster_lime', slot: 'wall', roughness: 0.91, metallic: 0 },
  limestone: { graph: 'plaster_lime', slot: 'trim', roughness: 0.88, metallic: 0 },
  roof: { graph: 'clay_fired', slot: 'roof', roughness: 0.92, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  joinery: { graph: 'metal_painted', slot: 'trim', roughness: 0.69, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.35, metallic: 0.12 },
};
const white = rgb('e9e4d6');
const cream = rgb('e6d9b8');
const tile = rgb('b35f3d');
const plinth = rgb('b9b1a0');
const pane = rgb('30363a');
const frame = rgb('5b5149');
const ink = rgb('2f2a28');
const seal = rgb('b4643f');

const FOOT = -4.6;
const EAVES = 12.3;
const TOP = 13.3;
const PAVILIONS = [
  { x0: -37.01, x1: -21.4, z0: -14.16, z1: 7.88, inner: 1 },
  { x0: 20.1, x1: 37.01, z0: -14.51, z1: 7.78, inner: -1 },
];
const WALL = 2.4; // set-back wall of the wings behind their loggias
const FRONT = 4.43; // arcade of the wings
const REAR = -10.68;
const HALL = { x0: -11.48, x1: 9.95, z0: WALL, z1: 14.1 };
const MIDDLE = (HALL.x0 + HALL.x1) / 2;

const arcPoint = (cx, cy, r, i, n) => {
  const a = Math.PI - (Math.PI * i) / n;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

/** A window just proud of its wall: dark pane, surround and glazing bars. */
function window(out, F, u, y0, y1, width, round, detail, { surround = 0.16, bars = true } = {}) {
  const r = width / 2;
  const n = round ? [3, 6, 8, 10][detail] : 1;
  const spring = round ? y1 - r : y1;
  const ring = [];
  if (round) for (let i = 0; i <= n; i++) ring.push(arcPoint(u, spring, r, i, n));
  else ring.push([u - r, y1], [u + r, y1]);
  fan(
    out,
    'glass',
    [[u - r, y0], [u + r, y0], ...ring.toReversed()].map((p) => F.P(...p, 0.05)),
    pane,
  );
  if (detail < 2) return;
  if (surround > 0) {
    const d = 0.14;
    const path = [[u - r, y0], ...ring, [u + r, y0]];
    const outer = path.map(([x, y], i) => {
      if (i === 0) return [u - r - surround, y0];
      if (i === path.length - 1) return [u + r + surround, y0];
      if (!round) return [x + Math.sign(x - u) * surround, y + surround];
      const k = (r + surround) / r;
      return [u + (x - u) * k, spring + (y - spring) * k];
    });
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b, c, e] = [path[i], path[i + 1], outer[i + 1], outer[i]];
      quad4(out, 'limestone', F.P(...a, d), F.P(...b, d), F.P(...c, d), F.P(...e, d), white);
      quad4(out, 'limestone', F.P(...e, d), F.P(...c, d), F.P(...c), F.P(...e), white);
      quad4(out, 'limestone', F.P(...a, 0.04), F.P(...b, 0.04), F.P(...b, d), F.P(...a, d), white);
    }
    fbox(out, 'limestone', F, u - r - surround, u + r + surround, y0 - 0.14, y0, 0, 0.2, white, {
      bottom: true,
    });
  }
  if (!bars) return;
  const bar = (a, b, c, e) => fbox(out, 'joinery', F, a, b, c, e, 0.05, 0.1, frame);
  bar(u - 0.05, u + 0.05, y0, y1 - 0.04);
  if (round) bar(u - r, u + r, spring - 0.05, spring + 0.05);
  if (detail < 3) return;
  for (const s of [-1, 1]) if (width > 1.6) bar(u + s * r * 0.5 - 0.03, u + s * r * 0.5 + 0.03, y0, spring);
  const rows = Math.max(1, Math.round((spring - y0) / 0.75));
  for (let i = 1; i < rows; i++) {
    const y = y0 + ((spring - y0) * i) / rows;
    bar(u - r, u + r, y - 0.03, y + 0.03);
  }
}

/** Wall strip with an open round arch, soffit included; the space behind stays open. */
function archStrip(out, F, u0, u1, y1, cx, r, spring, depth, n) {
  const wall = (a, b, c, d) =>
    quad4(out, 'body', F.P(a, b), F.P(c, b), F.P(c, d), F.P(a, d), white);
  wall(u0, 0, cx - r, spring);
  wall(cx + r, 0, u1, spring);
  wall(u0, spring, cx - r, y1);
  wall(cx + r, spring, u1, y1);
  const edge = (p, q) =>
    quad4(out, 'body', F.P(...q, -depth), F.P(...p, -depth), F.P(...p), F.P(...q), cream);
  edge([cx - r, spring], [cx - r, 0]);
  edge([cx + r, 0], [cx + r, spring]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [arcPoint(cx, spring, r, i, n), arcPoint(cx, spring, r, i + 1, n)];
    quad4(out, 'body', F.P(...a), F.P(...b), F.P(b[0], y1), F.P(a[0], y1), white);
    edge(b, a);
  }
}

function column(out, x, z, y0, y1, r, detail) {
  const n = [4, 8, 12, 16][detail];
  const p = (i, y, k = r) => {
    const a = (2 * Math.PI * i) / n + Math.PI / 4;
    return [x + k * Math.sin(a), y, z + k * Math.cos(a)];
  };
  for (let i = 0; i < n; i++)
    quad4(out, 'limestone', p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), white);
  if (detail < 2) return;
  for (const [a, b, k] of [
    [y0, y0 + 0.35, r + 0.1],
    [y1 - 0.3, y1, r + 0.1],
  ]) {
    for (let i = 0; i < n; i++)
      quad4(out, 'limestone', p(i, a, k), p(i + 1, a, k), p(i + 1, b, k), p(i, b, k), white);
    const up = a === y0;
    const ring = Array.from({ length: n }, (_, i) => p(i, up ? b : a, k));
    fan(out, 'limestone', up ? ring : ring.toReversed(), white);
  }
}

/** The broad white band under the roofs, with its flat top and soffit. */
function eaves(out, x0, x1, z0, z1, y0, y1, over) {
  abox(out, 'limestone', [x0 - over, y0, z0 - over], [x1 + over, y1, z1 + over], white);
}

/** Hipped roof with its ridge along z (or a point when the plan is nearly square). */
function hipZ(out, x0, x1, z0, z1, y, top, run) {
  const xm = (x0 + x1) / 2;
  const [a, b, c, d] = [
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ];
  const e = [xm, top, z1 - run];
  const f = [xm, top, z0 + run];
  tri(out, 'roof', a, b, e, tile);
  quad4(out, 'roof', b, c, f, e, tile);
  tri(out, 'roof', c, d, f, tile);
  quad4(out, 'roof', d, a, e, f, tile);
}

/** Three-sided prow window of the end pavilions, over two storeys, with corbel and cone. */
function prow(out, F, u, detail) {
  const half = 1.45;
  const reach = 0.95;
  const P = (s, y, k = 1) => F.P(u + s * half * k, y, s === 0 ? reach * k : 0);
  const face = (y0, y1, k0, k1, slot, color) => {
    quad4(out, slot, P(-1, y0, k0), P(0, y0, k0), P(0, y1, k1), P(-1, y1, k1), color);
    quad4(out, slot, P(0, y0, k0), P(1, y0, k0), P(1, y1, k1), P(0, y1, k1), color);
  };
  face(4.6, 5.45, 0.25, 1, 'limestone', white);
  if (detail > 1) {
    face(5.45, 5.7, 1.12, 1.12, 'limestone', white);
    tri(out, 'limestone', P(-1, 5.7, 1.12), P(0, 5.7, 1.12), P(1, 5.7, 1.12), white);
    tri(out, 'limestone', P(1, 5.45, 1.12), P(0, 5.45, 1.12), P(-1, 5.45, 1.12), white);
  }
  face(5.45, 11.75, 1, 1, 'limestone', white);
  face(11.75, EAVES, 1, 0.45, 'limestone', white);
  const L = Math.hypot(half, reach);
  for (const side of [-1, 1]) {
    // One facade per face of the prow, so that the windows lie flat on it.
    const a = side < 0 ? P(-1, 0) : P(0, 0);
    const b = side < 0 ? P(0, 0) : P(1, 0);
    const S = facade([a[0], a[2]], [b[0] - a[0], b[2] - a[2]]);
    window(out, S, L / 2, 5.95, 8.2, 1.12, false, detail, { surround: 0.1 });
    window(out, S, L / 2, 9.7, 11.5, 1.05, true, detail, { surround: 0.1 });
  }
}

/** Balcony slab bowed out between the two columns of an end pavilion. */
function bowedBalcony(out, F, u, half, detail) {
  const n = [2, 4, 6, 10][detail];
  const p = (i, y, k = 0) => {
    const t = -1 + (2 * i) / n;
    return F.P(u + half * t, y, 0.45 + 0.55 * (1 - t * t) + k);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, 'limestone', p(i, 8.62), p(i + 1, 8.62), p(i + 1, 9.65), p(i, 9.65), white);
    const [a, b] = [F.P(u - half + (2 * half * i) / n, 0), F.P(u - half + (2 * half * (i + 1)) / n, 0)];
    const at = ([x, , z], y) => [x, y, z];
    quad4(out, 'limestone', p(i, 9.65), p(i + 1, 9.65), at(b, 9.65), at(a, 9.65), white);
    quad4(out, 'limestone', at(a, 8.62), at(b, 8.62), p(i + 1, 8.62), p(i, 8.62), white);
    if (detail > 1)
      for (const y of [9.85, 10.05])
        quad4(out, 'joinery', p(i, y, -0.1), p(i + 1, y, -0.1), p(i + 1, y + 0.06, -0.1), p(i, y + 0.06, -0.1), frame);
  }
}

/** Plain windows on three storeys for the walls that no open photograph shows. */
function plainWall(out, F, length, count, detail) {
  for (let i = 0; i < count; i++) {
    const u = (length * (i + 0.5)) / count;
    const d = Math.min(detail, 2);
    window(out, F, u, 0.3, 4.1, 2, d > 0, d, { surround: 0.14 });
    window(out, F, u, 5.95, 8.2, 1.9, false, d, { surround: 0.14 });
    window(out, F, u, 9.75, 11.6, 1.7, d > 0, d, { surround: 0.14 });
  }
}

function pavilion(out, p, detail) {
  const { x0, x1, z0, z1 } = p;
  const F = facade([0, z1], [1, 0]);
  const xm = (x0 + x1) / 2 + (p.inner > 0 ? 0.1 : -0.2);
  abox(out, 'stone', [x0, FOOT, z0], [x1, 0, z1], plinth, { bottom: false });
  abox(out, 'body', [x0, 0, z0], [x1, EAVES + 0.1, z1], cream, { bottom: false });
  const C = p.inner > 0 ? 2.6 : 2.75; // columns either side of the middle bay
  const B = p.inner > 0 ? 5.05 : 5.35; // prow windows and outer arches
  if (detail === 0)
    quad4(out, 'limestone', F.P(x0, 0, 0.06), F.P(x1, 0, 0.06), F.P(x1, 5.45, 0.06), F.P(x0, 5.45, 0.06), white);
  else {
    // White outer frame, storey band and spandrel plates over the cream wall.
    fbox(out, 'limestone', F, x0, x1, 0, 0.35, 0, 0.12, white);
    for (const s of [-1, 1]) {
      const u = [xm + s * C, xm + s * (C + 5)].sort((a, b) => a - b);
      const [a, b] = [Math.max(u[0], x0), Math.min(u[1], x1)];
      fbox(out, 'limestone', F, a, b, 0.35, 5.45, 0, 0.06, white);
      fbox(out, 'limestone', F, a, b, 8.62, 9.55, 0, 0.1, white, { bottom: true });
    }
    fbox(out, 'limestone', F, xm - C, xm + C, 0.35, 5.75, 0, 0.06, white);
    for (const u of [x0 + 0.35, x1 - 0.35]) fbox(out, 'limestone', F, u - 0.35, u + 0.35, 0.35, EAVES, 0, 0.12, white);
  }
  const G = facade([0, z1 + 0.06], [1, 0]);
  for (const u of [xm - B, xm, xm + B]) window(out, G, u, 0.12, 4.16, 2.95, true, detail);
  window(out, F, xm, 5.9, 8.17, 2.35, false, detail);
  window(out, F, xm, 9.72, 11.7, 2.3, true, detail);
  for (const s of [-1, 1]) {
    column(out, xm + s * C, z1 + 0.42, 0, EAVES + 0.05, 0.34, detail);
    prow(out, F, xm + s * B, detail);
  }
  bowedBalcony(out, F, xm, C - 0.3, detail);
  if (detail > 1) {
    for (const v of [-1, 1]) {
      const u = [xm + v * 1.65, xm + v * C].sort((a, b) => a - b);
      fbox(out, 'limestone', F, u[0], u[1], 2.5, 2.66, 0, 0.14, white, { bottom: true });
    }
    for (const s of [-1, 1]) {
      const u = [xm + s * C, xm + s * (B - 1.65)].sort((a, b) => a - b);
      fbox(out, 'limestone', F, u[0], u[1], 2.5, 2.66, 0, 0.14, white, { bottom: true });
    }
  }
  // Quarter brackets carry the deep eaves at the front corners.
  if (detail > 0)
    for (const [x, s] of [
      [x0, -1],
      [x1, 1],
    ]) {
      const n = detail === 3 ? 6 : 3;
      const q = Array.from({ length: n + 1 }, (_, i) => {
        const a = (Math.PI / 2) * (i / n);
        return [x + s * 1.45 * (1 - Math.cos(a)), EAVES - 1.7 + 1.7 * Math.sin(a)];
      });
      for (let i = 0; i < n; i++) {
        const [a, b] = [q[i], q[i + 1]];
        const at = ([u, y], z) => [u, y, z];
        const under = [at(a, z1), at(b, z1), at(b, z1 - 0.7), at(a, z1 - 0.7)];
        quad4(out, 'limestone', ...(s < 0 ? under.toReversed() : under), white);
        const side = [[x, EAVES, z1], at(a, z1), at(b, z1)];
        tri(out, 'limestone', ...(s < 0 ? side.toReversed() : side), white);
        tri(out, 'limestone', ...(s < 0 ? side : side.toReversed()).map(([u, y]) => [u, y, z1 - 0.7]), white);
      }
    }
  const outer = p.inner > 0 ? facade([x0, z0], [0, 1]) : facade([x1, z1], [0, -1]);
  plainWall(out, outer, z1 - z0, 4, detail);
  plainWall(out, facade([x1, z0], [-1, 0]), x1 - x0, 3, detail);
  eaves(out, x0, x1, z0, z1, EAVES, TOP, 1.55);
  hipZ(out, x0 - 0.25, x1 + 0.25, z0 - 0.25, z1 + 0.25, TOP, 19.75, 8.1);
}

function wing(out, u0, u1, arches, post, detail) {
  const F = facade([0, FRONT], [1, 0]);
  const W = facade([0, WALL], [1, 0]);
  const n = [4, 8, 12, 16][detail];
  // Ground arcade with the loggia parapet above it.
  const cut = (arches[0] + arches[1]) / 2;
  const depth = FRONT - WALL;
  archStrip(out, F, u0, cut, 5.2, arches[0], 1.94, 2.63, 0.45, n);
  archStrip(out, F, cut, u1, 5.2, arches[1], 1.94, 2.63, 0.45, n);
  fbox(out, 'stone', F, u0, u1, FOOT, 0.02, -depth, 0, plinth);
  // Floors of the loggia and the gallery, and the wall behind them.
  fbox(out, 'limestone', F, u0, u1, 4.9, 5.3, -depth, -0.02, white, { bottom: true });
  fbox(out, 'limestone', F, u0, u1, 9.16, 10.15, -0.4, 0.05, white, { bottom: true });
  fbox(out, 'limestone', F, u0, u1, 9.16, 9.4, -depth, -0.38, white, { bottom: true });
  quad4(out, 'body', W.P(u0, 0), W.P(u1, 0), W.P(u1, EAVES), W.P(u0, EAVES), cream);
  // Parapet with a pierced strip in every bay.
  fbox(out, 'limestone', F, u0, u1, 5.2, 5.75, -0.3, 0, white);
  fbox(out, 'limestone', F, u0, u1, 6.5, 6.7, -0.3, 0.05, white, { bottom: true });
  for (const [a, b] of [
    [u0, post - 0.3],
    [post + 0.3, u1],
  ]) {
    const m = (a + b) / 2;
    const half = Math.min(1.75, (b - a) / 2 - 0.2);
    if (detail < 2) fbox(out, 'limestone', F, a, b, 5.75, 6.5, -0.28, -0.04, white);
    else {
      fbox(out, 'limestone', F, a, m - half, 5.75, 6.5, -0.3, 0, white);
      fbox(out, 'limestone', F, m + half, b, 5.75, 6.5, -0.3, 0, white);
      const bars = detail === 3 ? 12 : 9;
      for (let i = 0; i < bars; i++) {
        const u = m - half + (2 * half * (i + 0.5)) / bars;
        fbox(out, 'limestone', F, u - 0.08, u + 0.08, 5.75, 6.5, -0.24, -0.06, white);
      }
    }
  }
  column(out, post, FRONT + 0.08, 0, 9.16, 0.33, detail);
  for (const c of arches)
    for (const s of [-1, 1]) {
      const u = c + s * 0.98;
      window(out, W, u, 6.65, 8.6, 1.4, false, detail, { surround: 0.12 });
      window(out, W, u, 10.3, 11.95, 1.35, true, detail, { surround: 0.12 });
      window(out, W, u, 0.15, 3.95, 1.4, true, detail, { surround: 0.12 });
    }
}

/** Capital letters as strokes on a unit box, for the name on the entrance band. */
const LETTERS = {
  A: [0, 0, 0.5, 1, 0.5, 1, 1, 0, 0.2, 0.4, 0.8, 0.4],
  L: [0, 1, 0, 0, 0, 0, 1, 0],
  N: [0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1],
  P: [0, 0, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0.5, 1, 0.5, 0, 0.5],
  T: [0, 1, 1, 1, 0.5, 1, 0.5, 0],
  Y: [0, 1, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0],
  "'": [0.3, 1, 0.3, 0.7],
};

function lettering(out, F, text, u, y, w, h, pitch, weight, d) {
  [...text].forEach((ch, k) => {
    const s = LETTERS[ch] ?? [];
    const u0 = u + (k - (text.length - 1) / 2) * pitch - w / 2;
    for (let i = 0; i < s.length; i += 4) {
      const a = [u0 + s[i] * w, y + s[i + 1] * h];
      const b = [u0 + s[i + 2] * w, y + s[i + 3] * h];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [du, dv] = [((b[0] - a[0]) / len) * weight, ((b[1] - a[1]) / len) * weight];
      quad4(
        out,
        'joinery',
        F.P(a[0] - dv, a[1] + du, d),
        F.P(a[0] + dv, a[1] - du, d),
        F.P(b[0] + dv, b[1] - du, d),
        F.P(b[0] - dv, b[1] + du, d),
        ink,
      );
    }
  });
}

function entrance(out, detail) {
  const { x0, x1, z0, z1 } = HALL;
  const F = facade([0, z1], [1, 0]);
  const c = [-4.8, 3.07]; // inner columns, either side of the open middle bay
  const back = 2.2;
  const roof = 9.05;
  abox(out, 'stone', [x0, FOOT, z0], [x1, 0.02, z1 + 0.35], plinth, { bottom: false });
  // Two solid side bays and the recessed middle.
  abox(out, 'body', [x0, 0, z0], [c[0] + 0.1, roof, z1], white, { bottom: false });
  abox(out, 'body', [c[1] - 0.1, 0, z0], [x1, roof, z1], white, { bottom: false });
  const M = facade([0, z1 - back], [1, 0]);
  quad4(out, 'body', M.P(c[0], 0), M.P(c[1], 0), M.P(c[1], roof), M.P(c[0], roof), cream);
  fbox(out, 'limestone', F, c[0], c[1], 5.4, 6.55, -0.35, 0.05, white, { bottom: true });
  fbox(out, 'limestone', F, c[0], c[1], 5.4, 5.75, -back, -0.33, white, { bottom: true });
  window(out, M, MIDDLE, 0.05, 4.5, 3.4, true, detail);
  window(out, M, MIDDLE, 6.2, 8.6, 3.6, false, detail);
  for (const u of [(x0 + c[0]) / 2 - 0.15, (x1 + c[1]) / 2 - 0.4]) {
    window(out, F, u, 0.1, 4.5, 2.65, true, detail);
    window(out, F, u, 6.35, 8.56, 2.3, false, detail);
    if (detail > 1) {
      fbox(out, 'limestone', F, u - 2.6, u - 1.5, 3.05, 3.2, 0, 0.09, white, { bottom: true });
      fbox(out, 'limestone', F, u + 1.5, u + 2.6, 3.05, 3.2, 0, 0.09, white, { bottom: true });
    }
  }
  if (detail > 1) {
    for (const y of [6.75, 7]) fbox(out, 'joinery', F, c[0], c[1], y, y + 0.07, -0.12, -0.05, frame);
  }
  for (const x of [x0 + 0.45, c[0], c[1], x1 - 1.35, x1 - 0.45])
    column(out, x, z1 + 0.45, 0, roof + 0.02, 0.33, detail);
  // Side walls of the entrance hall.
  const sides = [facade([x0, z0], [0, 1]), facade([x1, z1], [0, -1])];
  if (detail > 0)
    for (const S of sides)
      for (const u of [3.4, 8.3]) {
        window(out, S, u, 0.2, 4.3, 2.4, true, Math.min(detail, 2), { surround: 0.14 });
        window(out, S, u, 6.35, 8.5, 2, false, Math.min(detail, 2), { surround: 0.14 });
      }
  // Band, pediment and hipped roof.
  abox(out, 'limestone', [x0 - 0.6, roof, z0], [x1 + 0.6, 10.1, z1 + 1.15], white);
  const G = facade([0, z1 + 1.15], [1, 0]);
  const peak = [
    [-5.2, 10.1],
    [3.55, 10.1],
    [-0.83, 12.55],
  ];
  const deep = -1.1;
  tri(out, 'limestone', ...peak.map((p) => G.P(...p, 0.02)), white);
  tri(out, 'limestone', ...peak.toReversed().map((p) => G.P(...p, deep)), white);
  quad4(out, 'limestone', G.P(...peak[1], 0.02), G.P(...peak[1], deep), G.P(...peak[2], deep), G.P(...peak[2], 0.02), white);
  quad4(out, 'limestone', G.P(...peak[2], 0.02), G.P(...peak[2], deep), G.P(...peak[0], deep), G.P(...peak[0], 0.02), white);
  const sidesOf = [6, 12, 20, 28][detail];
  const disc = (r, d, color, slot) =>
    fan(
      out,
      slot,
      Array.from({ length: sidesOf }, (_, i) => {
        const a = (2 * Math.PI * i) / sidesOf;
        return G.P(-0.83 + r * Math.cos(a), 11.02 + r * Math.sin(a), d);
      }),
      color,
    );
  disc(0.72, 0.06, seal, 'joinery');
  if (detail > 0) disc(0.5, 0.1, cream, 'limestone');
  if (detail > 1) disc(0.3, 0.14, seal, 'joinery');
  if (detail > 1) lettering(out, G, "LAPAN'NY TANANA", -0.83, 9.32, 0.36, 0.52, 0.56, 0.05, 0.05);
  const [rx0, rx1, rz1, rz0] = [x0 - 0.2, x1 + 0.2, z1 + 0.75, -3.1];
  const apex = [MIDDLE - 0.2, 16.6, 6.6];
  const end = [MIDDLE - 0.2, 16.6, rz0];
  const y = 10.1;
  tri(out, 'roof', [rx0, y, rz1], [rx1, y, rz1], apex, tile);
  quad4(out, 'roof', [rx1, y, rz1], [rx1, y, rz0], end, apex, tile);
  quad4(out, 'roof', [rx0, y, rz0], [rx0, y, rz1], apex, end, tile);
}

function cityHall(out, detail) {
  const [L, R] = PAVILIONS;
  for (const p of PAVILIONS) pavilion(out, p, detail);
  wing(out, L.x1, HALL.x0, [-19.03, -13.95], -16.5, detail);
  wing(out, HALL.x1, R.x0, [12.55, 17.6], 15.08, detail);
  entrance(out, detail);
  // Long middle block: rear wall, eaves band and the roof between the pavilions.
  const B = facade([R.x0, REAR], [-1, 0]);
  const width = R.x0 - L.x1;
  quad4(out, 'body', B.P(0, 0), B.P(width, 0), B.P(width, EAVES), B.P(0, EAVES), cream);
  fbox(out, 'stone', B, 0, width, FOOT, 0.02, -0.4, 0, plinth);
  plainWall(out, B, width, 8, detail);
  abox(out, 'limestone', [L.x1, EAVES, REAR - 1.2], [R.x0, TOP - 0.03, FRONT + 1.2], white);
  const [zf, zb, zr] = [FRONT - 0.1, REAR - 0.25, -3.1];
  const [y, top] = [TOP - 0.03, 18.2];
  const [a, b] = [L.x1 - 5, R.x0 + 5];
  quad4(out, 'roof', [a, y, zf], [b, y, zf], [b, top, zr], [a, top, zr], tile);
  quad4(out, 'roof', [b, y, zb], [a, y, zb], [a, top, zr], [b, top, zr], tile);
  tri(out, 'roof', [b, y, zf], [b, y, zb], [b, top, zr], tile);
  tri(out, 'roof', [a, y, zb], [a, y, zf], [a, top, zr], tile);
}

export const buildSkyline = (out) => cityHall(out, 0);
export const buildDistrict = (out) => cityHall(out, 1);
export const buildStreet = (out) => cityHall(out, 2);
export const buildMaster = (out) => cityHall(out, 3);
