/**
 * Mémorial Pierre Savorgnan de Brazza in meters: +Y up from the paving, +Z the portico, origin at
 * the middle of the rotunda. The circle is the mapped one; the other sizes are read from open
 * photographs of 2024 whose camera places were solved from the mapped circle, the mapped statue
 * and the published 8 m of the statue with its pedestal (reference-rights/open-review.md).
 */
import {
  abox,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.7, metallic: 0 },
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.78, metallic: 0 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.75, metallic: 0.05 },
  glazing: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'blue tinted glazing, pool tiles and planting',
    roughness: 0.38,
    metallic: 0.05,
  },
};

const MARBLE = rgb('d3d1cb');
const MARBLE_DIM = rgb('c1c0bb');
const SOFFIT = rgb('d9d8d4');
const FRIEZE = rgb('4b4749');
const STEP = [rgb('4d494b'), rgb('575355')];
const STEP_EDGE = rgb('8f8a86');
const CORNICE = rgb('cbbb93');
const DECK = rgb('b9b5ab');
const PORTICO_ROOF = rgb('a5bcc8');
const GLASS = rgb('4f7587');
const GLASS_DARK = rgb('3b5361');
const BAR = rgb('e6e8e8');
const AGGREGATE = rgb('bfa27f');
const TILE = rgb('6e93a6');
const WATER = rgb('56767f');
const GREEN = rgb('58703f');
const FIGURE = rgb('e9e9e6');

const FLOOR = 1.73;
const LANDING = 0.9;
const SOFFIT_Y = 12.8;
const RING = 17;
const HALF = 7.5;
const FRONT = 20.8;
const COLUMN = 0.62;
const rad = (deg) => (deg * Math.PI) / 180;
/** Point on a circle; 0 degrees is the portico, 90 degrees is +X. */
const polar = (r, t, y) => [r * Math.sin(t), y, r * Math.cos(t)];

/** Ring of faces between two radii and heights, from angle a to b, facing up or out. */
function ringBand(out, slot, [r0, y0], [r1, y1], color, count, a = 0, b = 2 * Math.PI) {
  for (let i = 0; i < count; i++) {
    const [s, t] = [i, i + 1].map((k) => a + ((b - a) * k) / count);
    quad4(out, slot, polar(r0, s, y0), polar(r0, t, y0), polar(r1, t, y1), polar(r1, s, y1), color);
  }
}

function column(out, x, z, y0, sides, r = COLUMN) {
  const at = (i, y) => {
    const a = (2 * Math.PI * i) / sides;
    return [x + r * Math.sin(a), y, z + r * Math.cos(a)];
  };
  for (let i = 0; i < sides; i++)
    quad4(
      out,
      'marble',
      at(i, y0),
      at(i + 1, y0),
      at(i + 1, SOFFIT_Y),
      at(i, SOFFIT_Y),
      i % 3 ? MARBLE : MARBLE_DIM,
    );
}

/**
 * Edge of rotunda and portico together, moved out by d: portico corners first, then the ring from
 * the right side round the back to the left side.
 */
function edge(d, count) {
  const [r, w, z] = [RING + d, HALF + d, FRONT + d];
  const t0 = Math.asin(w / r);
  const join = r * Math.cos(t0);
  const points = [
    [-w, join],
    [-w, z],
    [w, z],
  ];
  for (let i = 0; i < count; i++) {
    const t = t0 + ((2 * Math.PI - 2 * t0) * i) / count;
    points.push([r * Math.sin(t), r * Math.cos(t)]);
  }
  return points;
}

function entablature(out, detail) {
  const count = [14, 36, 80][detail];
  // [distance from the wall line, height, surface, color of the band above]
  const rows = [
    [0, SOFFIT_Y, 'marble', MARBLE],
    [0, 13.5, 'granite', FRIEZE],
    [-0.1, 13.52, 'granite', FRIEZE],
    [-0.1, 14.5, 'trim', CORNICE],
    [0.38, 14.68, 'trim', CORNICE],
    [0.45, 14.95, 'trim', CORNICE],
    [-0.35, 15.02],
  ].filter((_, i) => detail > 1 || (i !== 2 && (detail || i !== 4)));
  for (let k = 0; k + 1 < rows.length; k++) {
    const [d0, y0, slot, color] = rows[k];
    const [d1, y1] = rows[k + 1];
    const [low, high] = [edge(d0, count), edge(d1, count)];
    low.forEach((p, i) => {
      const n = (i + 1) % low.length;
      const at = ([x, z], y) => [x, y, z];
      quad4(out, slot, at(p, y0), at(low[n], y0), at(high[n], y1), at(high[i], y1), color);
    });
  }
  // Ceiling of the ring and, in strips, of the portico.
  ringBand(out, 'marble', [12.3, SOFFIT_Y], [RING, SOFFIT_Y], SOFFIT, count);
  const strips = [2, 6, 12][detail];
  for (let i = 0; i < strips; i++) {
    const [x0, x1] = [i, i + 1].map((k) => -HALF + (2 * HALF * k) / strips);
    // The back edge runs on a little above the ring, so that no light shows in the joint.
    const back = (x) => [x, SOFFIT_Y + 0.04, Math.sqrt(RING ** 2 - x ** 2) - (detail ? 0.2 : 0.5)];
    quad4(out, 'marble', back(x0), back(x1), [x1, SOFFIT_Y, FRONT], [x0, SOFFIT_Y, FRONT], SOFFIT);
    // Flat deck above the portico, under its roof and behind the lower cornice.
    const inner = HALF - 0.3;
    const rear = (x) => [(x * inner) / HALF, 14.98, Math.sqrt(16.5 ** 2 - x ** 2)];
    const front = (x) => [(x * inner) / HALF, 14.98, FRONT - 0.3];
    quad4(out, 'trim', front(x0), front(x1), rear(x1), rear(x0), DECK);
  }
  // Attic of the rotunda, its cornice and the flat roof inside.
  const attic = [
    [16.65, 14.9, 'granite', FRIEZE],
    [16.65, 15.72, 'trim', CORNICE],
    [16.98, 15.9, 'trim', CORNICE],
    [16.98, 16.25, 'trim', CORNICE],
    [16.35, 16.28, 'trim', DECK],
    [16.3, 15.55, 'trim', DECK],
    [6.3, 15.75],
  ].filter((_, i) => detail || (i !== 2 && i !== 5));
  for (let k = 0; k + 1 < attic.length; k++)
    ringBand(out, attic[k][2], attic[k], attic[k + 1], attic[k][3], count);
}

function portico(out, detail) {
  const [top, eave] = [17.6, 14.98];
  const w = HALF + 0.45;
  const z = FRONT;
  // Gable wall of white marble with a raking cornice.
  tri(out, 'marble', [-w + 0.3, eave, z], [w - 0.3, eave, z], [0, top - 0.3, z], MARBLE);
  tri(
    out,
    'marble',
    [w - 0.3, eave, z - 0.9],
    [-w + 0.3, eave, z - 0.9],
    [0, top - 0.3, z - 0.9],
    MARBLE_DIM,
  );
  const [f, b] = [z + 0.45, z - 0.95];
  const drop = 0.42;
  for (const s of [-1, 1]) {
    const p = (x, y, zz) => [s * x, y, zz];
    const face = (slot, pts, color) => quad4(out, slot, ...(s > 0 ? pts : pts.toReversed()), color);
    face('trim', [p(w, eave, f), p(0, top, f), p(0, top - drop, f), p(w - 1.2, eave, f)], CORNICE);
    face('trim', [p(0, top, b), p(w, eave, b), p(w - 1.2, eave, b), p(0, top - drop, b)], CORNICE);
    face('trim', [p(0, top, f), p(w, eave, f), p(w, eave, b), p(0, top, b)], CORNICE);
    face(
      'trim',
      [p(w - 1.2, eave, f), p(0, top - drop, f), p(0, top - drop, z), p(w - 1.2, eave, z)],
      CORNICE,
    );
    // Dark side wall and the pale blue roof behind the gable.
    const [xw, end, ridge, low] = [HALF - 0.6, 15.6, top - 0.75, 15.55];
    const zEnd = 14.8;
    const zSide = Math.sqrt(16.65 ** 2 - xw ** 2) - 0.1;
    face('granite', [p(xw, eave, b), p(xw, eave, zSide), p(xw, low, zSide), p(xw, low, b)], FRIEZE);
    face(
      'roof',
      [p(xw + 0.15, low, b), p(xw + 0.15, low, zEnd), p(0, ridge, end), p(0, ridge, b)],
      PORTICO_ROOF,
    );
    if (detail > 1)
      for (let k = 1; k < 12; k++) {
        const zz = b + ((end - b) * k) / 12;
        tube(out, 'roof', p(xw + 0.15, low + 0.03, zz), p(0, ridge + 0.03, zz), 0.035, BAR, 3);
      }
    face(
      'trim',
      [p(0, 15.5, end), p(0, ridge, end), p(xw + 0.15, low, zEnd), p(xw + 0.15, 15.5, zEnd)],
      DECK,
    );
  }
}

function dome(out, detail) {
  const count = [10, 20, 32][detail];
  ringBand(out, 'marble', [6.3, 15.6], [6.3, 16.2], MARBLE, count);
  ringBand(out, 'marble', [6.3, 16.2], [5.9, 16.25], MARBLE, count);
  // A cap 12 m wide that rises 3.9 m over its drum.
  const [half, rise] = [6, 3.9];
  const R = (half * half + rise * rise) / (2 * rise);
  const max = Math.asin(half / R);
  const steps = [2, 5, 8][detail];
  const at = (k) => [
    R * Math.sin(max * (1 - k / steps)),
    16.22 + R * Math.cos(max * (1 - k / steps)) - (R - rise),
  ];
  for (let k = 0; k < steps; k++) {
    const [low, high] = [at(k), at(k + 1)];
    for (let i = 0; i < count; i++) {
      const [s, t] = [i, i + 1].map((n) => (2 * Math.PI * n) / count);
      const [a, b, c, d] = [
        polar(low[0], s, low[1]),
        polar(low[0], t, low[1]),
        polar(high[0], t, high[1]),
        polar(high[0], s, high[1]),
      ];
      if (k === steps - 1) tri(out, 'glazing', a, b, c, GLASS);
      else quad4(out, 'glazing', a, b, c, d, GLASS);
      if (!detail) continue;
      if (i % 2 === 0)
        tube(out, 'roof', a, k === steps - 1 ? c : d, detail > 1 ? 0.06 : 0.09, BAR, 3);
      if (detail > 1 && k % 2 === 0) tube(out, 'roof', a, b, 0.05, BAR, 3);
    }
  }
}

/** Wall of the rotunda: nine wide and nine narrow arched windows on flat facets. */
function wall(out, detail) {
  const r = 12.6;
  const [wide, slim] = [9.8, 5.45];
  const cuts = [];
  for (let k = 0; k < 9; k++) {
    const c = 40 * k;
    cuts.push(
      [c - wide, 'wide'],
      [c + wide, 'pier'],
      [c + 20 - slim, 'slim'],
      [c + 20 + slim, 'pier'],
    );
  }
  const point = (deg) => [r * Math.sin(rad(deg)), r * Math.cos(rad(deg))];
  cuts.forEach(([deg, kind], i) => {
    const next = i + 1 < cuts.length ? cuts[i + 1][0] : cuts[0][0] + 360;
    const F = wallFace(point(deg), point(next));
    const [a, b] = [F.P(0, 0.5), F.P(F.length, 0.5)];
    const up = (p, y) => [p[0], y, p[2]];
    quad4(
      out,
      'marble',
      a,
      b,
      up(b, SOFFIT_Y),
      up(a, SOFFIT_Y),
      kind === 'pier' ? MARBLE : MARBLE_DIM,
    );
    const u = F.length / 2;
    if (kind === 'pier') {
      if (detail) fbox(out, 'granite', F, 0, F.length, FLOOR, 2.55, 0, 0.07, FRIEZE);
      return;
    }
    const w = kind === 'wide' ? 3.7 : 1.9;
    const height = kind === 'wide' ? 10 : 9.6;
    if (!detail) {
      const y = [FLOOR + 0.1, FLOOR + height - w / 4];
      quad4(
        out,
        'glazing',
        F.P(u - w / 2, y[0], 0.05),
        F.P(u + w / 2, y[0], 0.05),
        F.P(u + w / 2, y[1], 0.05),
        F.P(u - w / 2, y[1], 0.05),
        GLASS_DARK,
      );
      return;
    }
    opening(out, F, u, FLOOR, w, height, {
      head: 'round',
      glassSlot: 'glazing',
      frameSlot: 'marble',
      glass: GLASS_DARK,
      frame: MARBLE,
      frameWidth: detail > 1 ? 0.14 : 0,
      frameDepth: 0.12,
      sill: false,
      d: 0.04,
    });
    if (detail < 2) return;
    // White glazing bars: a strong middle post, thin posts, transoms, fan in the arch.
    const half = w / 2;
    const spring = FLOOR + height - half;
    const bar = (u0, u1, y0, y1) => {
      const q = [F.P(u0, y0, 0.09), F.P(u1, y0, 0.09), F.P(u1, y1, 0.09), F.P(u0, y1, 0.09)];
      quad4(out, 'roof', ...q, BAR);
    };
    const posts = kind === 'wide' ? [-1, 0, 1] : [0];
    for (const k of posts) {
      const t = k ? 0.045 : 0.09;
      bar(u + (k * half) / 2 - t, u + (k * half) / 2 + t, FLOOR, k ? spring : spring + half * 0.97);
    }
    const transoms = 5;
    for (let k = 1; k <= transoms; k++) {
      const y =
        k === 1
          ? FLOOR + 2.46
          : FLOOR + 2.46 + ((spring - FLOOR - 2.46) * (k - 1)) / (transoms - 1);
      bar(u - half, u + half, y - 0.05, y + 0.05);
    }
    const arc = (rr, t) => F.P(u - rr * Math.cos(t), spring + rr * Math.sin(t), 0.09);
    for (let k = 0; k < 8; k++) {
      const [s, t] = [(Math.PI * k) / 8, (Math.PI * (k + 1)) / 8];
      const m = half * 0.52;
      quad4(out, 'roof', arc(m, t), arc(m, s), arc(m + 0.09, s), arc(m + 0.09, t), BAR);
    }
    for (const t of [Math.PI / 4, (3 * Math.PI) / 4]) {
      const n = 0.04 / half;
      quad4(
        out,
        'roof',
        arc(half * 0.55, t - n * 1.6),
        arc(half * 0.98, t - n),
        arc(half * 0.98, t + n),
        arc(half * 0.55, t + n * 1.6),
        BAR,
      );
    }
  });
}

/** Podium and the dark steps that run round the front and under the portico. */
function base(out, detail) {
  const count = [12, 30, 60][detail];
  const open = rad(58);
  const parts = [6, 18, 34][detail];
  const deck = (n, a, b) =>
    ringBand(out, 'granite', [17.1, FLOOR], [12.2, FLOOR], STEP[1], n, a, b);
  deck(parts, -open, open);
  deck(count, open, 2 * Math.PI - open);
  ringBand(out, 'marble', [17.1, -2.5], [17.1, FLOOR], MARBLE, count, open, 2 * Math.PI - open);
  const flights = [];
  const upper = detail > 1 ? 6 : detail ? 3 : 1;
  for (let k = 1; k <= upper; k++) {
    const t = k / upper;
    flights.push({ y: FLOOR + (LANDING - FLOOR) * t, r: 17.1 + 1.98 * t - (k === upper ? 0 : 0) });
  }
  // The landing reaches 20.4 m and carries the front columns of the portico.
  flights.at(-1).r = 20.4;
  flights.at(-1).rect = [8.1, 21.1];
  const lower = detail > 1 ? 5 : detail ? 2 : 1;
  for (let k = 1; k <= lower; k++) {
    const t = k / (lower + (detail ? 1 : 0));
    const off = 1.65 * (k / lower);
    flights.push({
      y: LANDING * (1 - (detail ? t : 0.5)),
      r: 20.4 + off,
      rect: [8.1 + off, 21.1 + off],
    });
  }
  flights.forEach((step, n) => {
    const above = n ? flights[n - 1].y : FLOOR;
    const [a, b] = step.rect ?? [0, 0];
    const reach = (t) =>
      Math.max(
        step.r,
        step.rect ? Math.min(a / Math.max(1e-6, Math.abs(Math.sin(t))), b / Math.cos(t)) : 0,
      );
    const angles = [];
    for (let i = 0; i <= parts; i++) angles.push(-open + (2 * open * i) / parts);
    if (step.rect)
      for (const s of [-1, 1]) angles.push(s * Math.atan2(a, b), s * Math.asin(a / step.r));
    angles.sort((p, q) => p - q);
    const inner = n && !step.rect ? flights[n - 1].r : 17;
    const low = n === flights.length - 1 ? -2.5 : flights[n + 1].y;
    for (let i = 0; i + 1 < angles.length; i++) {
      const [s, t] = [angles[i], angles[i + 1]];
      if (t - s < 1e-4) continue;
      const [rs, rt] = [reach(s), reach(t)];
      const color = STEP[n % 2];
      quad4(
        out,
        'granite',
        polar(rs, s, step.y),
        polar(rt, t, step.y),
        polar(inner, t, step.y),
        polar(inner, s, step.y),
        color,
      );
      quad4(
        out,
        'granite',
        polar(rs, s, low),
        polar(rt, t, low),
        polar(rt, t, step.y),
        polar(rs, s, step.y),
        detail > 1 && n % 5 === 4 ? STEP_EDGE : FRIEZE,
      );
    }
    if (n) return;
    const [r0, r1] = [17.1, step.r];
    if (r1 <= r0 || above <= step.y) return;
    ringBand(out, 'granite', [17.1, step.y], [17.1, FLOOR], FRIEZE, parts, -open, open);
  });
  // White walls beside the steps, and the two planters in front of the portico.
  for (const s of [-1, 1]) {
    const dir = [s * Math.sin(open), Math.cos(open)];
    const side = [s * Math.cos(open), -Math.sin(open)];
    const p = (r, off) => [dir[0] * r + side[0] * off, dir[1] * r + side[1] * off];
    const [a, b, c, d] = [p(16.9, -0.1), p(22.4, -0.1), p(22.4, 1.6), p(16.9, 1.6)];
    const ring = s > 0 ? [b, c, d, a] : [d, c, b, a];
    const y = 1.35;
    ring.forEach((q, i) => {
      const n = ring[(i + 1) % 4];
      quad4(
        out,
        'marble',
        [q[0], -2.5, q[1]],
        [n[0], -2.5, n[1]],
        [n[0], y, n[1]],
        [q[0], y, q[1]],
        MARBLE,
      );
    });
    quad4(out, 'marble', ...ring.map(([x, z]) => [x, y, z]), MARBLE_DIM);
  }
  for (const [x0, x1] of [
    [-11.3, -5],
    [8.3, 11.3],
  ]) {
    abox(out, 'marble', [x0, -2.5, 21.25], [x1, 1.2, 23.1], MARBLE, { bottom: false });
    if (detail)
      abox(out, 'glazing', [x0 + 0.2, 1.1, 21.45], [x1 - 0.2, 1.45, 22.9], GREEN, {
        bottom: false,
      });
  }
}

/** Marble figure with head cloth and staff, on its pedestal in a round basin. */
function statue(out, detail) {
  const [cx, cz] = [-2.4, 46.3];
  // The forecourt rises from the steps to the statue, after three open terrain sources.
  const rise = 0.55;
  const sides = [8, 14, 24][detail];
  const at = (r, i, y) => {
    const a = (2 * Math.PI * i) / sides;
    return [cx + r * Math.sin(a), y + rise, cz + r * Math.cos(a)];
  };
  const rows = [
    [4.15, -2, 'trim', AGGREGATE],
    [4.15, 0.5, 'trim', AGGREGATE],
    [3.8, 0.5, 'glazing', TILE],
    [3.8, 0.34, 'glazing', WATER],
    [2.6, 0.34, 'glazing', TILE],
    [2.6, 0.78, 'trim', AGGREGATE],
    [1.2, 0.78],
  ].filter((_, i) => detail || i < 2 || i > 4);
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i < sides; i++)
      quad4(
        out,
        rows[k][2],
        at(rows[k][0], i, rows[k][1]),
        at(rows[k][0], i + 1, rows[k][1]),
        at(rows[k + 1][0], i + 1, rows[k + 1][1]),
        at(rows[k + 1][0], i, rows[k + 1][1]),
        rows[k][3],
      );
  // Pedestal with sides that curve in, a cap and a small plinth.
  const block = [
    [1.48, 0.76],
    [1.42, 1],
    [1.28, 1.45],
    [1.26, 2.1],
    [1.5, 2.12],
    [1.5, 2.3],
    [0.88, 2.31],
    [0.84, 2.62],
  ].filter((_, i) => detail || [0, 2, 5, 7].includes(i));
  const corner = (r, k, y) => [
    cx + r * [-1, 1, 1, -1][k % 4],
    y + rise,
    cz + r * [1, 1, -1, -1][k % 4],
  ];
  for (let k = 0; k + 1 < block.length; k++)
    for (let i = 0; i < 4; i++) {
      const [[r0, y0], [r1, y1]] = [block[k], block[k + 1]];
      quad4(
        out,
        'trim',
        corner(r0, i, y0),
        corner(r0, i + 1, y0),
        corner(r1, i + 1, y1),
        corner(r1, i, y1),
        AGGREGATE,
      );
    }
  const foot = 2.62 + rise;
  quad4(out, 'trim', ...[0, 1, 2, 3].map((k) => corner(0.84, k, 2.62)), AGGREGATE);
  // Robe, chest, shoulders and head as oval sections: height, half width, half depth, forward shift.
  const body = [
    [0.28, 0.34, 0.3, 0],
    [0.5, 0.52, 0.42, 0],
    [0.95, 0.57, 0.49, 0],
    [2.3, 0.54, 0.48, -0.02],
    [3.3, 0.48, 0.4, -0.02],
    [3.45, 0.56, 0.45, 0],
    [4.1, 0.64, 0.46, -0.02],
    [4.7, 0.6, 0.42, -0.04],
    [4.95, 0.42, 0.38, -0.02],
    [5.2, 0.4, 0.42, 0.02],
    [5.6, 0.41, 0.45, 0.02],
    [5.88, 0.3, 0.33, 0],
    [6.03, 0.02, 0.02, 0],
  ].filter((_, i) => detail > 1 || i % 2 === 0);
  const n = [5, 8, 16][detail];
  const skin = ([y, rx, rz, dz], i) => {
    const a = (2 * Math.PI * i) / n;
    // Folds of the robe below the belt.
    const fold = detail > 1 && y > 0.4 && y < 3.2 ? 1 + 0.05 * (i % 2 ? 1 : -1) : 1;
    return [cx + rx * fold * Math.sin(a), foot + y, cz + dz + rz * fold * Math.cos(a)];
  };
  for (let k = 0; k + 1 < body.length; k++)
    for (let i = 0; i < n; i++)
      quad4(
        out,
        'marble',
        skin(body[k], i),
        skin(body[k], i + 1),
        skin(body[k + 1], i + 1),
        skin(body[k + 1], i),
        FIGURE,
      );
  if (!detail) return;
  const limb = (a, b, r) =>
    tube(
      out,
      'marble',
      [cx + a[0], foot + a[1], cz + a[2]],
      [cx + b[0], foot + b[1], cz + b[2]],
      r,
      FIGURE,
      detail > 1 ? 8 : 5,
    );
  // Face and beard under the head cloth.
  limb([0, 5.62, 0.27], [0, 5.12, 0.36], 0.2);
  // The right hand holds the staff, the left arm lies across the belt.
  limb([-0.55, 4.6, 0], [-0.76, 3.85, 0.12], 0.21);
  limb([-0.76, 3.85, 0.12], [-0.36, 4.2, 0.6], 0.17);
  limb([-0.3, 0, 0.66], [-0.34, 4.85, 0.6], 0.055);
  limb([0.55, 4.6, 0], [0.82, 3.8, 0.05], 0.21);
  limb([0.82, 3.8, 0.05], [0.5, 3.72, 0.55], 0.17);
  for (const s of [-1, 1])
    abox(
      out,
      'marble',
      [cx + s * 0.22 - 0.15, foot, cz - 0.28],
      [cx + s * 0.22 + 0.15, foot + 0.32, cz + 0.42],
      FIGURE,
      { bottom: false },
    );
}

function build(out, detail) {
  base(out, detail);
  wall(out, detail);
  const sides = [4, 10, 20][detail];
  for (const x of [-6.8, -5.18, 5.18, 6.8]) {
    column(out, x, 20.06, LANDING - 0.05, sides);
    column(out, x, Math.sqrt(16.2 ** 2 - x ** 2), FLOOR, sides);
  }
  for (let k = 0; k <= 13; k++) {
    const t = rad(62 + (236 * k) / 13);
    column(out, 16.2 * Math.sin(t), 16.2 * Math.cos(t), FLOOR, sides);
  }
  entablature(out, detail);
  portico(out, detail);
  dome(out, detail);
  statue(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
