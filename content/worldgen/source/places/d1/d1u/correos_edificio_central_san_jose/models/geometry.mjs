/**
 * Edificio de Correos y Telégrafos, San José, as open street photographs show it: khaki plaster under
 * cream columns, a central block with three arched portals and a wide belvedere, two wings that each
 * break into a stepped gable over a curved balcony, and two corner pavilions with tall curved roofs.
 * +Z is the Calle 2 front, +X runs north, y = 0 is the level street in front of it.
 */
import fit from './exterior-fit.json' with { type: 'json' };
import {
  abox,
  facade,
  fan,
  fbox,
  opening,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.87 },
  base: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'plaster_lime', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: {
    slot: 'window',
    localRef: 'palette:#52605d',
    roughness: 0.49,
    baseColorFactor: [0.39, 0.46, 0.45, 1],
  },
};
const c = {
  wall: rgb('b3a27a'),
  shade: rgb('998a63'),
  cream: rgb('e8e1ca'),
  ledge: rgb('d8ceb0'),
  plinth: rgb('7b6d5b'),
  roof: rgb('b8a880'),
  deck: rgb('9d978a'),
  cover: rgb('87898a'),
  glass: rgb('414b4d'),
  dark: rgb('2c2b28'),
  wood: rgb('7d6b4b'),
  step: rgb('cfc6b4'),
  blue: rgb('1f3f86'),
  red: rgb('b52a34'),
  white: rgb('f2f0ea'),
};
const { bottom, half, front, back } = fit.plan;
const { central, turret, round, recess, pavilion, gableCenter, gableHalf, bay } = fit.front;
const h = fit.heights;
const wing = front - recess;
const side = half - fit.sideInset;
const lerp = (a, b, t) => a + (b - a) * t;

/** Quad turned so that it looks along `n`. */
function face(out, slot, points, n, color) {
  const [p, q, r] = points;
  const u = q.map((v, i) => v - p[i]),
    v = r.map((w, i) => w - p[i]);
  const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const dot = normal[0] * n[0] + normal[1] * n[1] + normal[2] * n[2];
  quad4(out, slot, ...(dot < 0 ? points.toReversed() : points), color);
}
function plate(out, slot, F, a, b, y0, y1, d, color) {
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
/** Half disc (or full disc) of cream relief on a facade. */
function disc(out, slot, F, u, y, r, d, n, color, from = 0, to = 2) {
  const p = (i) => {
    const a = Math.PI * lerp(from, to, i / n);
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++) tri(out, slot, F.P(u, y, d), p(i), p(i + 1), color);
}
function archBand(out, slot, F, u, y, r0, r1, d, n, color) {
  const p = (i, r, z) => {
    const a = (Math.PI * i) / n;
    return F.P(u + r * Math.cos(a), y + r * Math.sin(a), z);
  };
  for (let i = 0; i < n; i++) {
    quad4(out, slot, p(i, r0, d), p(i, r1, d), p(i + 1, r1, d), p(i + 1, r0, d), color);
    quad4(out, slot, p(i, r1, 0), p(i + 1, r1, 0), p(i + 1, r1, d), p(i, r1, d), color);
    quad4(out, slot, p(i, r0, d), p(i + 1, r0, d), p(i + 1, r0, 0), p(i, r0, 0), color);
  }
}

function column(out, F, u, y0, y1, t, d = 0.21, r = 0.19) {
  if (!t) {
    // From afar one strip runs through both storeys.
    if (y1 === h.capital) plate(out, 'trim', F, u - 0.21, u + 0.21, h.pedestal, y1, 0.06, c.cream);
    return;
  }
  if (t === 1) {
    const p = (a, y, z) => F.P(a, y, z);
    plate(out, 'trim', F, u - r, u + r, y0, y1, d + r * 0.8, c.cream);
    for (const s of [-1, 1]) {
      const near = [p(u + s * r, y0, 0), p(u + s * r, y0, d + r * 0.8)];
      const q = [...near, p(u + s * r, y1, d + r * 0.8), p(u + s * r, y1, 0)];
      quad4(out, 'trim', ...(s < 0 ? q : q.toReversed()), c.cream);
    }
    return;
  }
  tube(out, 'trim', F.P(u, t === 3 ? y0 + 0.14 : y0, d), F.P(u, y1 - 0.3, d), r, c.cream, t === 3 ? 10 : 6);
  fbox(out, 'trim', F, u - r - 0.07, u + r + 0.07, y1 - 0.33, y1, 0, d + r + 0.08, c.ledge);
  if (t === 3) {
    fbox(out, 'trim', F, u - r - 0.06, u + r + 0.06, y0, y0 + 0.15, 0, d + r + 0.07, c.cream);
    const y = y0 + (y1 - y0) * 0.33;
    fbox(out, 'trim', F, u - r - 0.04, u + r + 0.04, y, y + 0.12, 0, d + r + 0.04, c.ledge);
  }
}

function panel(out, F, u, w, y0, y1, t) {
  if (t < 2) return;
  plate(out, 'trim', F, u - w / 2, u + w / 2, y0, y1, 0.045, c.cream);
  if (t === 3) {
    const r = Math.min(w * 0.4, (y1 - y0) * 0.78);
    disc(out, 'lime', F, u, y0 + 0.08, r, 0.08, 7, c.shade, 0, 1);
    for (let i = 1; i < 6; i++) {
      const a = (Math.PI * i) / 6;
      const tip = F.P(u + r * 0.92 * Math.cos(a), y0 + 0.08 + r * 0.92 * Math.sin(a), 0.115);
      const across = r * 0.13;
      tri(
        out,
        'trim',
        F.P(u + across * Math.sin(a), y0 + 0.08 - across * Math.cos(a), 0.115),
        tip,
        F.P(u - across * Math.sin(a), y0 + 0.08 + across * Math.cos(a), 0.115),
        c.cream,
      );
    }
  }
}
function pane(out, F, u, w, y0, y1, t, options = {}) {
  const { arch = false, rows = 1, color = c.glass, frame = 0.13 } = options;
  if (t < 2) {
    const r = w / 2;
    plate(out, 'glass', F, u - r, u + r, y0, arch ? y1 - r : y1, 0.04, color);
    if (arch) disc(out, 'glass', F, u, y1 - r, r, 0.04, t ? 4 : 2, color, 0, 1);
    return;
  }
  if (t === 2 && !arch) {
    const r = w / 2,
      e = r + frame;
    plate(out, 'glass', F, u - r, u + r, y0, y1, 0.04, color);
    plate(out, 'trim', F, u - e, u + e, y1, y1 + frame, 0.1, c.cream);
    plate(out, 'trim', F, u - e, u - r, y0, y1, 0.1, c.cream);
    plate(out, 'trim', F, u + r, u + e, y0, y1, 0.1, c.cream);
    plate(out, 'iron', F, u - r, u + r, lerp(y0, y1, 0.52), lerp(y0, y1, 0.57), 0.08, c.wood);
    return;
  }
  if (t === 2) {
    const r = w / 2,
      e = r + frame,
      p = (i, k) =>
        F.P(u + k * Math.cos((Math.PI * i) / 6), y1 - r + k * Math.sin((Math.PI * i) / 6), 0.1);
    plate(out, 'glass', F, u - r, u + r, y0, y1 - r, 0.04, color);
    disc(out, 'glass', F, u, y1 - r, r, 0.04, 6, color, 0, 1);
    for (let i = 0; i < 6; i++)
      quad4(out, 'trim', p(i, r), p(i, e), p(i + 1, e), p(i + 1, r), c.cream);
    for (const [a, b] of [
      [u - e, u - r],
      [u + r, u + e],
    ])
      plate(out, 'trim', F, a, b, y0, y1 - r, 0.1, c.cream);
    return;
  }
  opening(out, F, u, y0, w, y1 - y0, {
    head: arch ? 'round' : 'flat',
    glass: color,
    frame: c.cream,
    frameWidth: frame,
    frameDepth: 0.12,
    sill: false,
    d: 0.04,
    mullions: t === 3 && w > 0.7 ? 1 : 0,
    transoms: t === 3 ? rows : 0,
    mullionColor: c.wood,
  });
}

/** Plinth, pedestal course, belt and cornice along a straight wall. */
function courses(out, F, from, to, t, skip, corner = [0, 0]) {
  // `corner`: -1 or 1 where a band also fills the square at an outer corner.
  const reach = (d) => [from - d * corner[0], to + d * corner[1]];
  const run = (y0, y1, d, color, slot = 'trim') => {
    const [a, b] = reach(t ? d : 0);
    if (!t) return plate(out, slot, F, a, b, y0, y1, 0.09, color);
    fbox(out, slot, F, a, b, y0, y1, 0, d, color, { bottom: t > 1 });
  };
  plate(out, 'base', F, from - 0.05, to + 0.05, bottom, h.plinth, 0.05, c.plinth);
  const [a, b] = reach(0.62);
  run(h.belt - 0.4, h.belt, 0.46, c.cream);
  for (const [p, q] of skip ? [[a, skip[0]], [skip[1], b]] : [[a, b]]) {
    if (!t) plate(out, 'trim', F, p, q, h.cornice - 0.36, h.cornice, 0.09, c.cream);
    else fbox(out, 'trim', F, p, q, h.cornice - 0.36, h.cornice, 0, 0.62, c.cream, { bottom: true });
    if (t) fbox(out, 'trim', F, p, q, h.parapet - 0.16, h.parapet, -0.2, 0.1, c.cream);
  }
  if (t < 2) return;
  run(h.pedestal - 0.17, h.pedestal, 0.16, c.ledge);
  run(h.sill - 0.13, h.sill, 0.13, c.ledge);
  plate(out, 'trim', F, from, to, h.belt - 0.72, h.belt - 0.46, 0.05, c.ledge);
}
/** The entablature steps out over every column, with a ball or an urn on the parapet above it. */
function breakout(out, F, u, t, finial, storeys = 2) {
  if (t < 2) return;
  const w = 0.36;
  fbox(out, 'lime', F, u - w, u + w, h.plinth, h.pedestal - 0.17, 0, 0.46, c.wall);
  fbox(out, 'trim', F, u - w, u + w, h.belt - 0.4, h.belt + 0.03, 0, 0.7, c.cream, { bottom: true });
  if (storeys < 2) return;
  fbox(out, 'lime', F, u - w, u + w, h.belt + 0.03, h.sill - 0.13, 0, 0.46, c.wall);
  fbox(out, 'trim', F, u - w, u + w, h.capital, h.cornice - 0.36, 0, 0.44, c.ledge);
  fbox(out, 'trim', F, u - w, u + w, h.cornice - 0.36, h.cornice + 0.03, 0, 0.84, c.cream, {
    bottom: true,
  });
  fbox(out, 'lime', F, u - 0.24, u + 0.24, h.cornice, h.parapet + 0.05, -0.2, 0.16, c.wall);
  if (!finial) return;
  const [x, , z] = F.P(u, 0, -0.02);
  const y = h.parapet + 0.05;
  const rings =
    finial === 1
      ? [
          [0, 0.07],
          [0.1, 0.2],
          [0.27, 0.24],
          [0.44, 0.16],
          [0.5, 0.0],
        ]
      : [
          [0, 0.16],
          [0.14, 0.12],
          [0.34, 0.33],
          [0.56, 0.27],
          [0.68, 0.13],
          [0.82, 0.19],
        ];
  const n = t === 3 ? 8 : 4;
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const p = (k, [dy, r]) => {
        const a = (2 * Math.PI * k) / n;
        return [x + r * Math.cos(a), y + dy, z - r * Math.sin(a)];
      };
      const [lo, hi] = [rings[j - 1], rings[j]];
      if (hi[1] < 1e-6) tri(out, 'trim', p(i, lo), p(i + 1, lo), p(i, hi), c.ledge);
      else quad4(out, 'trim', p(i, lo), p(i + 1, lo), p(i + 1, hi), p(i, hi), c.ledge);
    }
}

function groundBay(out, F, u, t) {
  pane(out, F, u, 1.2, h.pedestal + 0.12, 4.78, t, { arch: true, rows: 3 });
  panel(out, F, u, 1.25, h.plinth + 0.2, h.pedestal - 0.25, t);
}
function upperBay(out, F, u, t) {
  pane(out, F, u, 0.96, h.sill + 0.06, 8.72, t, { rows: 2 });
  panel(out, F, u, 1.2, h.belt + 0.07, h.sill - 0.17, t);
  if (!t) return;
  const P = (x, y, d) => F.P(u + x, y, d);
  if (t === 1) return tri(out, 'trim', P(-0.8, 8.9, 0.1), P(0.8, 8.9, 0.1), P(0, 9.34, 0.1), c.cream);
  fbox(out, 'trim', F, u - 0.82, u + 0.82, 8.86, 8.98, 0, 0.3, c.cream, { bottom: true });
  for (const s of [-1, 1]) {
    const q = [P(0, 9.24, 0.3), P(s * 0.82, 8.98, 0.3), P(s * 0.82, 9.09, 0.3), P(0, 9.38, 0.3)];
    quad4(out, 'trim', ...(s < 0 ? q.toReversed() : q), c.cream);
    face(
      out,
      'trim',
      [P(0, 9.38, 0), P(s * 0.82, 9.09, 0), P(s * 0.82, 9.09, 0.3), P(0, 9.38, 0.3)],
      [0, 1, 0],
      c.cream,
    );
    if (t === 3) fbox(out, 'trim', F, u + s * 0.7 - 0.08, u + s * 0.7 + 0.08, 8.3, 8.86, 0, 0.22, c.ledge);
  }
}

/** A wing of the front: four bays, the gabled bay with its balcony, four bays. */
function frontWing(out, sign, t) {
  const from = sign < 0 ? -half + pavilion : central,
    to = sign < 0 ? -central : half - pavilion;
  const F = facade([0, wing], [1, 0]);
  const mid = sign * gableCenter;
  plate(out, 'lime', F, from, to, h.plinth, h.parapet, 0, c.wall);
  courses(out, F, from, to, t, [mid - gableHalf, mid + gableHalf]);
  for (const s of [-1, 1])
    for (let k = 0; k < 4; k++) {
      const u = mid + s * (gableHalf + bay * (k + 0.5));
      groundBay(out, F, u, t);
      upperBay(out, F, u, t);
    }
  for (const s of [-1, 1]) {
    groundBay(out, F, mid + s * 0.99, t);
    for (let k = 0; k <= 4; k++) {
      const u = mid + s * (gableHalf + bay * k);
      breakout(out, F, u, t, k === 0 ? 0 : 1 + (k % 2));
      column(out, F, u, h.pedestal, h.ionic, t);
      column(out, F, u, h.sill, h.capital, t);
    }
  }
  breakout(out, F, mid, t, 0, 1);
  column(out, F, mid, h.pedestal, h.ionic, t);
  // The gabled bay: a glazed door between two lights, a relief arch and a stepped top.
  pane(out, F, mid, 0.95, h.belt + 0.1, 8.95, t, { rows: 2 });
  for (const s of [-1, 1]) pane(out, F, mid + s * 1.12, 0.55, h.sill, 8.6, t, { rows: 2 });
  const d = 0.2;
  const steps = [
    [gableHalf, h.capital, 11.35],
    [1.42, 11.35, 12.05],
    [0.86, 12.05, 12.5],
  ];
  for (const [w, y0, y1] of steps) {
    if (t) fbox(out, 'lime', F, mid - w, mid + w, y0, y1, -0.35, d, c.wall);
    else plate(out, 'lime', F, mid - w, mid + w, y0, y1, d, c.wall);
    if (t > 1)
      fbox(out, 'trim', F, mid - w - 0.08, mid + w + 0.08, y1 - 0.13, y1 + 0.02, -0.4, d + 0.1, c.cream);
  }
  const O = facade([0, wing + d], [1, 0]);
  if (t) archBand(out, 'trim', O, mid, 9.75, 1.22, 1.62, 0.16, [0, 5, 9, 14][t], c.cream);
  disc(out, 'trim', O, mid, 9.75, t ? 1.12 : 1.5, 0.05, [3, 5, 9, 14][t], c.ledge, 0, 1);
  if (t > 1) {
    disc(out, 'lime', O, mid, 10.2, 0.4, 0.09, 10, c.shade);
    disc(out, 'trim', O, mid, 10.2, 0.25, 0.13, 8, c.cream);
    disc(out, 'trim', O, mid, 12.5, 0.5, -0.05, 7, c.cream, 0, 1);
  }
  balcony(out, F, mid, t);
}
function balcony(out, F, mid, t) {
  const n = [2, 4, 8, 14][t],
    w = 1.95,
    deep = 1.25;
  const p = (i, y, k = 1) => {
    const a = Math.PI - (Math.PI * i) / n;
    return F.P(mid + w * k * Math.cos(a), y, 0.45 + (deep - 0.45) * k * Math.sin(a));
  };
  const lo = h.belt - 0.34,
    deck = h.belt + 0.02,
    rail = h.sill + 0.02;
  for (let i = 0; i < n; i++) {
    quad4(out, 'trim', p(i, lo, 0.86), p(i + 1, lo, 0.86), p(i + 1, deck), p(i, deck), c.cream);
    tri(out, 'trim', p(i, deck), p(i + 1, deck), F.P(mid, deck, 0), c.ledge);
    tri(out, 'trim', p(i + 1, lo, 0.86), p(i, lo, 0.86), F.P(mid, lo, 0), c.ledge);
    if (t < 2) {
      quad4(out, 'trim', p(i, deck), p(i + 1, deck), p(i + 1, rail), p(i, rail), c.ledge);
      continue;
    }
    for (const [y0, y1] of [
      [rail - 0.12, rail],
      [deck, deck + 0.09],
    ]) {
      quad4(out, 'trim', p(i, y0), p(i + 1, y0), p(i + 1, y1), p(i, y1), c.cream);
      quad4(out, 'trim', p(i, y1), p(i + 1, y1), p(i + 1, y1, 0.93), p(i, y1, 0.93), c.cream);
      quad4(out, 'trim', p(i + 1, y0, 0.93), p(i, y0, 0.93), p(i, y1, 0.93), p(i + 1, y1, 0.93), c.cream);
    }
    for (const f of t === 3 ? [0.25, 0.75] : [0.5]) {
      const a = p(i + f, deck + 0.09, 0.965),
        b = p(i + f, rail - 0.12, 0.965);
      tube(out, 'trim', a, b, 0.055, c.cream, t === 3 ? 6 : 4);
    }
  }
}

/** The avenue sides: nine bays between the corner pavilion and the rear wall. */
function flank(out, sign, t) {
  const from = front - pavilion,
    length = from - back;
  const F = sign > 0 ? facade([side, from], [0, -1]) : facade([-side, back], [0, 1]);
  plate(out, 'lime', F, 0, length, h.plinth, h.parapet, 0, c.wall);
  courses(out, F, 0, length, t);
  const n = 9,
    step = (length - 0.6) / n;
  for (let k = 0; k <= n; k++) {
    const u = 0.3 + k * step;
    if (k < n) {
      groundBay(out, F, u + step / 2, t);
      upperBay(out, F, u + step / 2, t);
    }
    breakout(out, F, u, t, 1 + (k % 2));
    column(out, F, u, h.pedestal, h.ionic, t);
    column(out, F, u, h.sill, h.capital, t);
  }
}
function rear(out, t) {
  const F = facade([side, back], [-1, 0]);
  plate(out, 'lime', F, 0, 2 * side, bottom, h.parapet, 0, c.wall);
  if (!t) return;
  for (let k = 0; k < 14; k++) {
    const u = (2 * side * (k + 0.5)) / 14;
    for (const y of [2.6, 6.8]) pane(out, F, u, 1.1, y, y + 1.9, Math.min(t, 1));
  }
}

function pavilionFace(out, F, t, corner) {
  const w = pavilion,
    m = w / 2;
  plate(out, 'lime', F, 0, w, h.plinth, h.cornice, 0, c.wall);
  courses(out, F, 0, w, t, [m - 1.62, m + 1.62], corner);
  for (const u of [0.72, 1.42, w - 1.42, w - 0.72]) {
    column(out, F, u, h.pedestal, h.ionic, t);
    column(out, F, u, h.sill, h.capital, t);
  }
  if (t > 1)
    for (const u of [1.07, w - 1.07]) {
      const k = 0.72;
      fbox(out, 'lime', F, u - k, u + k, h.plinth, h.pedestal - 0.17, 0, 0.46, c.wall);
      fbox(out, 'trim', F, u - k, u + k, h.belt - 0.4, h.belt + 0.03, 0, 0.7, c.cream, { bottom: true });
      fbox(out, 'lime', F, u - k, u + k, h.belt + 0.03, h.sill - 0.13, 0, 0.46, c.wall);
      fbox(out, 'trim', F, u - k, u + k, h.cornice - 0.36, h.cornice + 0.03, 0, 0.84, c.cream, { bottom: true });
      fbox(out, 'lime', F, u - k, u + k, h.cornice + 0.03, h.attic + 0.02, -0.1, 0.4, c.wall);
      for (let i = 0; i < 4; i++) {
        const x = u - k + 0.18 + i * 0.36;
        tri(
          out,
          'trim',
          F.P(x - 0.18, h.attic + 0.02, 0.36),
          F.P(x + 0.18, h.attic + 0.02, 0.36),
          F.P(x, h.attic + 0.42, 0.3),
          c.cream,
        );
      }
    }
  for (const s of [-1, 1]) pane(out, F, m + s * 0.52, 0.86, h.pedestal + 0.2, 4.2, t, { rows: 2 });
  if (t > 1) {
    fbox(out, 'trim', F, m - 1.15, m + 1.15, 4.28, 4.42, 0, 0.24, c.cream);
    disc(out, 'trim', F, m, 4.76, 0.34, 0.07, 10, c.cream);
  }
  pane(out, F, m, 0.95, h.sill + 0.06, 8.85, t, { rows: 2 });
  for (const s of [-1, 1]) pane(out, F, m + s * 1.02, 0.66, h.sill + 0.06, 8.3, t, { rows: 2 });
  for (const s of [-1, 0, 1]) panel(out, F, m + s * 1.02, 0.86, h.belt + 0.07, h.sill - 0.17, t);
  // The arch over the portrait medallion breaks the cornice.
  const O = facade([F.P(0, 0, 0.1)[0], F.P(0, 0, 0.1)[2]], F.along);
  disc(out, 'lime', O, m, 9.95, 1.55, 0, [3, 6, 10, 16][t], c.wall, 0, 1);
  plate(out, 'lime', O, m - 1.55, m + 1.55, 9.0, 9.95, 0, c.wall);
  if (t) {
    archBand(out, 'trim', F, m, 9.95, 1.5, 1.92, 0.5, [0, 6, 10, 16][t], c.cream);
    disc(out, 'trim', O, m, 10.1, 0.78, 0.05, [0, 6, 12, 18][t], c.cream);
  }
  if (t > 1) disc(out, 'lime', O, m, 10.1, 0.52, 0.09, 12, c.ledge);
  for (const [k, y0, y1] of [
    [2.3, h.attic, 12.05],
    [1.5, 12.05, 12.6],
  ]) {
    if (t) fbox(out, 'lime', F, m - k, m + k, y0, y1, -1.2, -0.12, c.wall);
    if (t > 1) {
      fbox(out, 'trim', F, m - k - 0.07, m + k + 0.07, y1 - 0.12, y1 + 0.02, -1.2, -0.02, c.cream);
      disc(out, 'trim', F, m + (k > 2 ? -1.95 : 0), y1, k > 2 ? 0.3 : 0.55, -0.1, 7, c.cream, 0, 1);
      if (k > 2) disc(out, 'trim', F, m + 1.95, y1, 0.3, -0.1, 7, c.cream, 0, 1);
    }
  }
}
/** A curved hipped roof with cream corners, a louvred neck, a wide eave and a box on top. */
function belvedere(out, [x0, x1, z0, z1], layers, top, t) {
  const ring = ([y, k, kz = k]) => [
    [x0 + k, y, z1 - kz],
    [x1 - k, y, z1 - kz],
    [x1 - k, y, z0 + kz],
    [x0 + k, y, z0 + kz],
  ];
  const normals = [
    [0, 0.4, 1],
    [1, 0.4, 0],
    [0, 0.4, -1],
    [-1, 0.4, 0],
  ];
  const used = t ? layers : [layers[0], layers.at(-1)];
  for (let j = 1; j < used.length; j++) {
    const lo = ring(used[j - 1]),
      hi = ring(used[j]);
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      const q = [lo[i], lo[k], hi[k], hi[i]];
      if (t < 2) face(out, 'roof', q, normals[i], c.roof);
      else {
        const at = (s, a, b) => a.map((v, n) => lerp(v, b[n], s));
        const n = normals[i];
        for (const [a, b, color] of [
          [0, 0.11, c.cream],
          [0.11, 0.89, c.roof],
          [0.89, 1, c.cream],
        ])
          face(
            out,
            color === c.cream ? 'trim' : 'roof',
            [at(a, lo[i], lo[k]), at(b, lo[i], lo[k]), at(b, hi[i], hi[k]), at(a, hi[i], hi[k])],
            n,
            color,
          );
      }
    }
  }
  const [y, k, kz = k] = layers.at(-1);
  const X0 = x0 + k,
    X1 = x1 - k,
    Z0 = z0 + kz,
    Z1 = z1 - kz;
  abox(out, 'lime', [X0, y, Z0], [X1, y + 0.4, Z1], c.wall, { bottom: false });
  if (t) {
    for (const [F, len] of [
      [facade([X0, Z1], [1, 0]), X1 - X0],
      [facade([X1, Z1], [0, -1]), Z1 - Z0],
      [facade([X1, Z0], [-1, 0]), X1 - X0],
      [facade([X0, Z0], [0, 1]), Z1 - Z0],
    ]) {
      const n = Math.max(2, Math.round(len / 2.1));
      for (let i = 0; i < n; i++) {
        const a = (len * i) / n + 0.2,
          b = (len * (i + 1)) / n - 0.2;
        plate(out, 'glass', F, a, b, y + 0.08, y + 0.36, 0.04, c.dark);
        if (t > 1) plate(out, 'trim', F, a, b, y + 0.78, top - 0.22, -0.06, c.cream);
      }
    }
  }
  abox(out, 'trim', [X0 - 0.5, y + 0.4, Z0 - 0.5], [X1 + 0.5, y + 0.58, Z1 + 0.5], c.ledge);
  abox(out, 'lime', [X0 + 0.1, y + 0.58, Z0 + 0.1], [X1 - 0.1, top, Z1 - 0.1], c.wall, { bottom: false });
  if (t < 2) return;
  abox(out, 'trim', [X0 + 0.02, top - 0.14, Z0 + 0.02], [X1 - 0.02, top + 0.02, Z1 - 0.02], c.cream);
  for (const [x, sx] of [
    [X0 + 0.1, 1],
    [X1 - 0.1, -1],
  ])
    for (const [z, sz] of [
      [Z0 + 0.1, 1],
      [Z1 - 0.1, -1],
    ]) {
      const a = [x, top + 0.02, z],
        b = [x + sx * 0.6, top + 0.02, z],
        d = [x, top + 0.02, z + sz * 0.6],
        e = [x, top + 0.38, z];
      tri(out, 'trim', a, b, e, c.cream);
      tri(out, 'trim', a, d, e, c.cream);
      tri(out, 'trim', b, d, e, c.cream);
    }
}
function cornerPavilion(out, sign, t) {
  const x0 = sign > 0 ? half - pavilion : -half,
    x1 = x0 + pavilion,
    z0 = front - pavilion;
  pavilionFace(out, facade([x0, front], [1, 0]), t, sign > 0 ? [0, 1] : [1, 0]);
  pavilionFace(out, sign > 0 ? facade([x1, front], [0, -1]) : facade([x0, z0], [0, 1]), t);
  // Return to the recessed wing, with its own pair of columns, and the short return at the back.
  const R = sign > 0 ? facade([x0, wing], [0, 1]) : facade([x1, front], [0, -1]);
  plate(out, 'lime', R, 0, recess, h.plinth, h.cornice, 0, c.wall);
  courses(out, R, 0, recess, t);
  for (const u of sign > 0 ? [recess - 1.35, recess - 0.65] : [0.65, 1.35]) {
    column(out, R, u, h.pedestal, h.ionic, t);
    column(out, R, u, h.sill, h.capital, t);
  }
  const B = sign > 0 ? facade([x1, z0], [-1, 0]) : facade([-side, z0], [-1, 0]);
  plate(out, 'lime', B, 0, fit.sideInset, bottom, h.cornice, 0, c.wall);
  abox(out, 'lime', [x0, h.cornice, z0], [x1, h.attic, front], c.wall, { bottom: false });
  belvedere(
    out,
    [x0, x1, z0, front],
    [
      [h.attic, 0.45],
      [11.7, 0.95],
      [12.5, 1.24],
      [13.3, 1.42],
    ],
    14.6,
    t,
  );
}

/** Wall line of a front turret: straight front, rounded outer corner, straight side to the wing. */
function turretLine(sign, d, n) {
  const line = [[turret, d]];
  for (let i = 0; i <= n; i++) {
    const a = (Math.PI / 2) * (1 - i / n);
    line.push([central - round + (round + d) * Math.cos(a), -round + (round + d) * Math.sin(a)]);
  }
  line.push([central + d, -recess]);
  return line.map(([x, z]) => [sign * x, front + z]);
}
function sweep(out, slot, sign, y0, y1, d, n, color, solid = true, inner = 0) {
  const a = turretLine(sign, d, n),
    b = turretLine(sign, inner, n);
  for (let i = 1; i < a.length; i++) {
    const [p, q] = [a[i - 1], a[i]];
    const out3 = [q[1] - p[1], 0, p[0] - q[0]].map((v) => -v * sign);
    face(
      out,
      slot,
      [
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], y1, q[1]],
        [p[0], y1, p[1]],
      ],
      out3,
      color,
    );
    if (!solid) continue;
    for (const [y, up] of [
      [y1, 1],
      [y0, -1],
    ])
      face(
        out,
        slot,
        [
          [p[0], y, p[1]],
          [q[0], y, q[1]],
          [b[i][0], y, b[i][1]],
          [b[i - 1][0], y, b[i - 1][1]],
        ],
        [0, up, 0],
        color,
      );
  }
}
function frontTurret(out, sign, t) {
  const n = [1, 2, 4, 7][t];
  sweep(out, 'base', sign, bottom, h.plinth, 0.05, n, c.plinth, false);
  sweep(out, 'lime', sign, h.plinth, h.cornice, 0, n, c.wall, false);
  sweep(out, 'lime', sign, h.cornice, h.attic, -0.05, n, c.wall, false);
  sweep(out, 'trim', sign, h.belt - 0.4, h.belt, t ? 0.46 : 0.09, n, c.cream, t > 0);
  sweep(out, 'trim', sign, h.cornice - 0.36, h.cornice, t ? 0.62 : 0.09, n, c.cream, t > 0);
  if (t > 1) {
    sweep(out, 'trim', sign, h.pedestal - 0.17, h.pedestal, 0.16, n, c.ledge);
    sweep(out, 'trim', sign, h.sill - 0.13, h.sill, 0.13, n, c.ledge);
    sweep(out, 'trim', sign, h.capital, h.capital + 0.14, 0.1, n, c.ledge);
    sweep(out, 'trim', sign, h.attic - 0.1, h.attic, 0.1, n, c.cream, true, -0.05);
  }
  const F = facade([0, front], [1, 0]);
  const m = sign * 7.1;
  for (const s of [-0.95, 0.95]) {
    if (t > 1) {
      const k = 0.36;
      fbox(out, 'lime', F, m + s - k, m + s + k, h.plinth, h.pedestal - 0.17, 0, 0.46, c.wall);
      fbox(out, 'trim', F, m + s - k, m + s + k, h.belt - 0.4, h.belt + 0.03, 0, 0.7, c.cream, { bottom: true });
      fbox(out, 'lime', F, m + s - k, m + s + k, h.belt + 0.03, h.sill - 0.13, 0, 0.46, c.wall);
      fbox(out, 'trim', F, m + s - k, m + s + k, h.cornice - 0.36, h.cornice + 0.03, 0, 0.84, c.cream, { bottom: true });
    }
    column(out, F, m + s, h.pedestal, h.ionic, t);
    column(out, F, m + s, h.sill, h.capital, t);
  }
  pane(out, F, m, 0.8, h.pedestal + 0.35, 4.6, t, { arch: true, rows: 3 });
  pane(out, F, m, 0.85, h.sill + 0.1, 9.1, t, { rows: 2 });
  panel(out, F, m, 0.9, h.belt + 0.07, h.sill - 0.17, t);
  const flat = recess - round;
  const G = sign > 0 ? facade([central, front - round], [0, -1]) : facade([-central, wing], [0, 1]);
  pane(out, G, flat / 2, 0.7, h.pedestal + 0.35, 4.5, t, { arch: true, rows: 3 });
  pane(out, G, flat / 2, 0.75, h.sill + 0.1, 9.0, t, { rows: 2 });
  // Rosette under a hood that breaks the cornice, and the barrel roof behind it.
  const O = facade([0, front + 0.12], [1, 0]);
  const y = h.cornice + 0.12;
  disc(out, 'lime', O, m, y, 1.3, 0, [3, 5, 9, 14][t], c.shade, 0, 1);
  if (t) archBand(out, 'trim', F, m, y, 1.12, 1.5, 0.5, [0, 5, 9, 14][t], c.cream);
  if (t > 1) {
    disc(out, 'trim', O, m, y + 0.5, 0.5, 0.05, 14, c.cream);
    disc(out, 'lime', O, m, y + 0.5, 0.2, 0.09, 8, c.shade);
  }
  const N = [3, 5, 8, 14][t],
    r = 1.95,
    rise = 1.35,
    zf = front - 0.02,
    zb = front - 5.4;
  const at = (i, z) => {
    const a = Math.PI * (1 - i / N);
    return [m + sign * 0.35 + r * Math.cos(a), h.attic + rise * Math.sin(a), z];
  };
  for (let i = 0; i < N; i++) {
    quad4(out, 'roof', at(i, zf), at(i + 1, zf), at(i + 1, zb), at(i, zb), c.roof);
    const base = [m + sign * 0.35, h.attic, 0];
    tri(out, 'roof', [base[0], base[1], zf], at(i + 1, zf), at(i, zf), c.wall);
    tri(out, 'roof', [base[0], base[1], zb], at(i, zb), at(i + 1, zb), c.wall);
  }
  const x0 = Math.min(sign * turret, sign * central),
    x1 = Math.max(sign * turret, sign * central);
  abox(out, 'lime', [x0 + 0.06, h.deck, zb], [x1 - 0.06, h.attic, front - round], c.wall, { bottom: false });
  if (t < 2) return;
  const spike = [m, h.attic + rise - 0.05, front - 0.9];
  tube(out, 'iron', spike, [m, spike[1] + 0.95, spike[2]], 0.035, c.dark, 4);
}

const strokes = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]],
  C: [[1, 0.9, 0.3, 1], [0.3, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.3, 0], [0.3, 0, 1, 0.1]],
  E: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.52, 0.75, 0.52], [0, 0, 0.9, 0]],
  F: [[0, 0, 0, 1], [0, 1, 0.9, 1], [0, 0.52, 0.75, 0.52]],
  G: [[1, 0.9, 0.3, 1], [0.3, 1, 0, 0.7], [0, 0.7, 0, 0.3], [0, 0.3, 0.3, 0], [0.3, 0, 1, 0], [1, 0, 1, 0.45], [1, 0.45, 0.6, 0.45]],
  L: [[0, 1, 0, 0], [0, 0, 0.9, 0]],
  O: [[0.3, 0, 0, 0.3], [0, 0.3, 0, 0.7], [0, 0.7, 0.3, 1], [0.3, 1, 0.7, 1], [0.7, 1, 1, 0.7], [1, 0.7, 1, 0.3], [1, 0.3, 0.7, 0], [0.7, 0, 0.3, 0]],
  R: [[0, 0, 0, 1], [0, 1, 0.75, 1], [0.75, 1, 0.95, 0.76], [0.95, 0.76, 0.75, 0.5], [0.75, 0.5, 0, 0.5], [0.45, 0.5, 1, 0]],
  S: [[0.95, 0.9, 0.3, 1], [0.3, 1, 0, 0.76], [0, 0.76, 1, 0.26], [1, 0.26, 0.7, 0], [0.7, 0, 0, 0.1]],
  T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]],
  Y: [[0, 1, 0.5, 0.5], [1, 1, 0.5, 0.5], [0.5, 0.5, 0.5, 0]],
};
/** Under edge of the lettered arch at x. */
const crown = (x) => 10.75 - 0.95 * (x / 4.8) ** 2;
function inscription(out, F, text, from, to) {
  const pitch = (to - from) / text.length;
  [...text].forEach((letter, k) => {
    const x = from + pitch * (k + 0.14),
      w = pitch * 0.68,
      tall = 0.42,
      slope = (crown(x + w) - crown(x)) / w;
    const at = (u, v, d) => F.P(x + u * w, crown(x) + u * w * slope + 0.15 + v * tall, d);
    for (const [a, b, p, q] of strokes[letter] ?? []) {
      const run = [(p - a) * w, (q - b) * tall],
        len = Math.hypot(...run),
        ex = (-run[1] / len) * 0.036,
        ey = (run[0] / len) * 0.036;
      quad4(
        out,
        'iron',
        at(a - ex / w, b - ey / tall, 0.19),
        at(p - ex / w, q - ey / tall, 0.19),
        at(p + ex / w, q + ey / tall, 0.19),
        at(a + ex / w, b + ey / tall, 0.19),
        c.wood,
      );
    }
  });
}
function centre(out, t) {
  const low = facade([0, front - 0.9], [1, 0]),
    high = facade([0, front - 0.55], [1, 0]);
  const floor = h.threshold;
  for (const s of [-1, 1])
    face(
      out,
      'lime',
      [
        [s * turret, bottom, front - 0.95],
        [s * turret, bottom, front],
        [s * turret, h.attic, front],
        [s * turret, h.attic, front - 0.95],
      ],
      [-s, 0, 0],
      c.wall,
    );
  // Three portals behind iron gates.
  plate(out, 'lime', low, -turret, turret, bottom, h.belt, 0, c.wall);
  for (const x of [-3.66, 0, 3.66]) {
    const r = 1.12,
      top = 4.72;
    plate(out, 'glass', low, x - r, x + r, floor, top - r, 0.05, c.dark);
    disc(out, 'glass', low, x, top - r, r, 0.05, [3, 5, 9, 14][t], c.dark, 0, 1);
    if (!t) continue;
    archBand(out, 'trim', low, x, top - r, r, r + 0.2, 0.16, [0, 5, 9, 14][t], c.cream);
    if (t < 2) continue;
    for (const s of [-1, 1])
      fbox(out, 'lime', low, x + s * (r + 0.12) - 0.14, x + s * (r + 0.12) + 0.14, floor, top - r, 0, 0.14, c.wall);
    const bars = t === 3 ? 10 : 4;
    for (let i = 0; i <= bars; i++) {
      const u = x - r + (2 * r * i) / bars,
        rise = Math.sqrt(Math.max(0, r * r - (u - x) ** 2));
      const wide = i === bars / 2 ? 0.04 : 0.02;
      if (rise > 0.1) plate(out, 'iron', low, u - wide, u + wide, floor, top - r + rise, 0.09, c.wood);
    }
    for (const y of [floor + 0.12, 2.0, top - r - 0.06])
      plate(out, 'iron', low, x - r, x + r, y - 0.03, y + 0.03, 0.12, c.wood);
    if (t === 3)
      for (const q of [0.42, 0.78])
        archBand(out, 'iron', low, x, top - r, r * q - 0.025, r * q + 0.025, 0.12, 12, c.wood);
  }
  for (const [x, w] of [
    [-4.95, 0.42],
    [-1.83, 0.66],
    [1.83, 0.66],
    [4.95, 0.42],
  ]) {
    if (t) {
      fbox(out, 'lime', low, x - w, x + w, bottom, h.pedestal - 0.17, 0, 0.72, c.wall);
      fbox(out, 'trim', low, x - w - 0.05, x + w + 0.05, h.pedestal - 0.17, h.pedestal, 0, 0.78, c.cream);
    }
    for (const u of w > 0.5 ? [x - 0.33, x + 0.33] : [x + Math.sign(x) * 0.05])
      column(out, low, u, h.pedestal, h.ionic, t, 0.42, 0.2);
  }
  // Balcony with its row of palmettes.
  const G = facade([0, front + 0.12], [1, 0]);
  fbox(out, 'trim', low, -turret, turret, h.ionic, h.belt - 0.35, 0, 0.75, c.ledge, { bottom: true });
  fbox(out, 'trim', G, -turret + 0.05, turret - 0.05, h.belt - 0.35, h.belt - 0.05, -1, 0.3, c.cream, { bottom: true });
  fbox(out, 'lime', G, -turret + 0.1, turret - 0.1, h.belt - 0.05, h.sill, -0.12, 0, t > 1 ? c.shade : c.ledge);
  if (t > 1) {
    fbox(out, 'trim', G, -turret + 0.05, turret - 0.05, h.sill - 0.1, h.sill + 0.02, -0.17, 0.07, c.cream);
    const n = 15,
      w = (2 * turret - 0.3) / n;
    for (let i = 0; i < n; i++) {
      const x = -turret + 0.15 + w * (i + 0.5),
        y = h.belt + 0.03;
      if (t === 2) disc(out, 'trim', G, x, y, w * 0.42, 0.04, 5, c.cream, 0, 1);
      else {
        archBand(out, 'trim', G, x, y, w * 0.38, w * 0.47, 0.05, 8, c.cream);
        for (let k = 1; k < 6; k++) {
          const a = (Math.PI * k) / 6,
            e = 0.045,
            R = w * 0.36;
          tri(
            out,
            'trim',
            G.P(x + e * Math.sin(a), y - e * Math.cos(a) + 0.03, 0.05),
            G.P(x + R * Math.cos(a), y + R * Math.sin(a), 0.05),
            G.P(x - e * Math.sin(a), y + e * Math.cos(a) + 0.03, 0.05),
            c.cream,
          );
        }
      }
    }
  }
  // Five tall lights that step up under the lettered arch.
  const n = [6, 8, 16, 24][t];
  const xs = Array.from({ length: n + 1 }, (_, i) => -turret + (2 * turret * i) / n);
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const quad = (lo0, lo1, hi0, hi1, d, slot, color) =>
      quad4(out, slot, high.P(a, lo0, d), high.P(b, lo1, d), high.P(b, hi1, d), high.P(a, hi0, d), color);
    quad(h.belt - 0.05, h.belt - 0.05, crown(a) + 0.7, crown(b) + 0.7, 0, 'lime', c.wall);
    quad(crown(a), crown(b), crown(a) + 0.72, crown(b) + 0.72, 0.15, 'trim', c.cream);
    face(
      out,
      'trim',
      [high.P(a, crown(a) + 0.72, 0.15), high.P(b, crown(b) + 0.72, 0.15), high.P(b, crown(b) + 0.72, -0.5), high.P(a, crown(a) + 0.72, -0.5)],
      [0, 1, 0],
      c.cream,
    );
    if (t > 1)
      face(
        out,
        'trim',
        [high.P(a, crown(a), 0.15), high.P(b, crown(b), 0.15), high.P(b, crown(b), 0), high.P(a, crown(a), 0)],
        [0, -1, 0],
        c.cream,
      );
  }
  for (const k of [-2, -1, 0, 1, 2]) {
    const x = k * 1.4,
      head = 9.1 - 0.33 * Math.abs(k);
    plate(out, 'glass', high, x - 0.53, x + 0.53, h.belt, head, 0.04, c.glass);
    if (!t) continue;
    if (t > 1) {
      fbox(out, 'iron', high, x - 0.53, x + 0.53, 8.0 - 0.12 * Math.abs(k), 8.13 - 0.12 * Math.abs(k), 0.04, 0.1, c.wood);
      if (Math.abs(k) === 2) plate(out, 'iron', high, x - 0.5, x + 0.5, h.belt, 7.72, 0.09, c.wood);
    }
    const hi = crown(Math.abs(x) + 0.5) - 0.32;
    plate(out, 'trim', high, x - 0.46, x + 0.46, head + 0.17, hi, 0.06, c.cream);
    if (t > 1) {
      const y = (head + 0.17 + hi) / 2,
        r = Math.min(0.36, (hi - head - 0.17) * 0.42);
      disc(out, 'lime', high, x, y, r, 0.1, 10, c.shade);
      disc(out, 'trim', high, x, y, r * 0.62, 0.14, 8, c.cream);
    }
  }
  if (t)
    for (const x of [-3.5, -2.1, -0.7, 0.7, 2.1, 3.5])
      fbox(out, 'trim', high, x - 0.14, x + 0.14, h.belt, crown(x) + 0.04, 0, 0.13, c.cream);
  if (t)
    for (const x of [-turret + 0.2, turret - 0.2])
      fbox(out, 'trim', high, x - 0.18, x + 0.18, h.belt, h.attic + 0.25, 0, 0.2, c.cream);
  if (t > 1) {
    inscription(out, high, 'CORREOS Y', -4.6, -1.3);
    inscription(out, high, 'TELEGRAFOS', 1.3, 4.65);
  }
  // The arms of the republic between two winged figures.
  const S = facade([0, front - 0.3], [1, 0]);
  const oval = (rx, ry, y, d, color, sides) => {
    const p = (i) => S.P(rx * Math.cos((2 * Math.PI * i) / sides), y + ry * Math.sin((2 * Math.PI * i) / sides), d);
    fan(out, 'trim', Array.from({ length: sides }, (_, i) => p(i)), color);
    for (let i = 0; i < sides && d > 0.1; i++)
      quad4(
        out,
        'trim',
        p(i),
        S.P(rx * Math.cos((2 * Math.PI * i) / sides), y + ry * Math.sin((2 * Math.PI * i) / sides), -0.3),
        S.P(rx * Math.cos((2 * Math.PI * (i + 1)) / sides), y + ry * Math.sin((2 * Math.PI * (i + 1)) / sides), -0.3),
        p(i + 1),
        color,
      );
  };
  if (t) oval(0.82, 1.12, 11.35, 0.18, c.cream, [0, 6, 10, 16][t]);
  if (t > 1) {
    oval(0.55, 0.66, 11.3, 0.22, c.ledge, 14);
    oval(0.4, 0.5, 11.3, 0.26, c.cream, 12);
    for (const s of [-1, 1]) {
      tube(out, 'trim', S.P(s * 1.0, 11.55, 0.05), S.P(s * 0.86, 12.45, 0.0), 0.2, c.cream, 6);
      tube(out, 'trim', S.P(s * 0.86, 12.5, 0.02), S.P(s * 0.84, 12.76, 0.02), 0.13, c.cream, 6);
      const w = [S.P(s * 0.95, 11.95, -0.02), S.P(s * 1.75, 12.5, -0.05), S.P(s * 0.95, 12.45, -0.02)];
      tri(out, 'trim', ...(s < 0 ? w.toReversed() : w), c.ledge);
    }
  }
  // Attic and the wide belvedere roof.
  const z0 = front - 6.4,
    z1 = front - 1.05;
  abox(out, 'lime', [-turret, h.deck, z0], [turret, h.attic + 0.1, z1 + 0.5], c.wall, { bottom: false });
  belvedere(
    out,
    [-turret, turret, z0, z1],
    [
      [h.attic + 0.1, 0, 0],
      [11.9, 0.42, 0.4],
      [12.7, 0.72, 0.66],
      [13.4, 0.9, 0.8],
    ],
    14.7,
    t,
  );
  if (!t) return;
  const pole = [0, 14.6, front - 2.4];
  tube(out, 'iron', pole, [0, 18.1, pole[2]], 0.05, c.white, t > 1 ? 6 : 3);
  const stripes = [
    [0, 1 / 6, c.blue],
    [1 / 6, 2 / 6, c.white],
    [2 / 6, 4 / 6, c.red],
    [4 / 6, 5 / 6, c.white],
    [5 / 6, 1, c.blue],
  ];
  for (const [a, b, color] of stripes)
    for (const s of [0, 1]) {
      const y0 = 16.75 + a * 1.2,
        y1 = 16.75 + b * 1.2,
        z = pole[2] + s * 0.03;
      const q = [
        [0.06, y0, z],
        [1.9, y0, z],
        [1.9, y1, z],
        [0.06, y1, z],
      ];
      quad4(out, 'iron', ...(s ? q : q.toReversed()), color);
    }
}
function steps(out, t) {
  const n = t > 1 ? 5 : 2;
  for (let k = 0; k < n; k++) {
    const y = (h.threshold * (n - k)) / n,
      z = front - 0.25 + (1.6 * k) / Math.max(1, n - 1);
    abox(out, 'base', [-turret, -2.4, front - 0.95], [turret, y, z], c.step, { bottom: false });
  }
}
function roofs(out, t) {
  face(
    out,
    'roof',
    [
      [-side, h.deck, back],
      [side, h.deck, back],
      [side, h.deck, wing],
      [-side, h.deck, wing],
    ],
    [0, 1, 0],
    c.deck,
  );
  // Light covers over the two former courts.
  for (const s of [-1, 1]) {
    const x0 = s * gableCenter - 8,
      x1 = s * gableCenter + 8;
    const a = [
      [x0, h.deck + 0.7, -9],
      [x1, h.deck + 0.7, -9],
      [x1, h.deck + 0.7, 5],
      [x0, h.deck + 0.7, 5],
    ];
    const r = [
      [x0, h.deck + 1.5, -2],
      [x1, h.deck + 1.5, -2],
    ];
    face(out, 'iron', [a[0], a[1], r[1], r[0]], [0, 1, -0.2], c.cover);
    face(out, 'iron', [a[3], a[2], r[1], r[0]], [0, 1, 0.2], c.cover);
    if (!t) continue;
    abox(out, 'lime', [x0 + 0.2, h.deck, -8.8], [x1 - 0.2, h.deck + 0.7, 4.8], c.wall, { bottom: false });
    for (const [x, dir] of [
      [x0, -1],
      [x1, 1],
    ]) {
      const p = [
        [x, h.deck + 0.7, -9],
        [x, h.deck + 0.7, 5],
        [x, h.deck + 1.5, -2],
      ];
      tri(out, 'iron', ...(dir > 0 ? p.toReversed() : p), c.cover);
    }
  }
}

function build(out, t) {
  for (const sign of [-1, 1]) {
    frontWing(out, sign, t);
    flank(out, sign, t);
    cornerPavilion(out, sign, t);
    frontTurret(out, sign, t);
  }
  rear(out, t);
  centre(out, t);
  steps(out, t);
  roofs(out, t);
}
const options = (maxTriangles) => ({ grade: 0, maxTriangles });
export const buildSkyline = outward((out) => build(out, 0), options(1000));
export const buildDistrict = outward((out) => build(out, 1), options(4000));
export const buildStreet = outward((out) => build(out, 2), options(16000));
export const buildCloseup = outward((out) => build(out, 3), options(64000));
