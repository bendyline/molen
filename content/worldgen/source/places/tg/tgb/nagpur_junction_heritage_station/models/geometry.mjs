/**
 * Nagpur Junction, the station building of 1925, from open photographs of 1925 to 2025: a long
 * two-storey front of warm sandstone with an arcade below and paired windows between pilasters
 * above, end pavilions, and a middle part with a stepped clock gable over a wide porch.
 *
 * Meters. +Z faces the forecourt (west), +X runs south along the front. The origin lies on the front
 * wall under the clock at forecourt level. Lengths follow the mapped outline, heights were solved
 * from a photograph of the whole front with that outline as scale.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone', metallic: 0, roughness: 0.86 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', metallic: 0, roughness: 0.82 },
  plaster: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', metallic: 0, roughness: 0.8 },
  sign: { slot: 'trim', graph: 'metal_painted', metallic: 0.02, roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.05, roughness: 0.4 },
};

const stone = rgb('bd9a6c'),
  pier = rgb('c6a677'),
  trim = rgb('cbb083'),
  weathered = rgb('85735a'),
  carved = rgb('a98a62'),
  wheel = rgb('75624a'),
  red = rgb('a25a44'),
  plain = rgb('c9b48f'),
  deck = rgb('9b9484'),
  pane = rgb('4a4f48'),
  shade = rgb('34302b'),
  bar = rgb('6d6353'),
  white = rgb('e9e8e2'),
  dial = rgb('c3cbc6'),
  ink = rgb('2f3533'),
  orange = rgb('d9822b'),
  crimson = rgb('9a3048'),
  board = rgb('5f8fa0');

const FOOT = -1.5;
const END = 51.9, // half length of the 1925 building
  PAV = 35.7, // pavilions begin here
  MID = 13.4,
  CEN = 8.9;
const D_PAV = 2.63,
  D_MID = 0.54,
  D_CEN = 0.84,
  D_PORCH = 7;
const SPLIT = 5.8, // string course between the storeys
  SILL = 7.0,
  HEAD = 9.25,
  PANEL = 10.35,
  CORNICE = 12.0;
const REAR = [-15.2, -13.45]; // rear wall at the north and the south end

const wings = [0, 1, 2, 3, 4, 5].map((k) => 14.88 + 3.8 * k),
  pavilion = [38.7, 43.75, 48.8];

/** Wall from u0 to u1 with openings { u, w, y0, y1, arch } side by side, each closed by a pane `deep` behind. */
function wall(
  out,
  F,
  d,
  u0,
  u1,
  y0,
  y1,
  holes,
  detail,
  { slot = 'stone', color = stone, deep = 0.45, glass = pane } = {},
) {
  const q = (a, b, c, e, k = d) => {
    if (b - a > 1e-3 && e - c > 1e-3)
      quad4(out, slot, F.P(a, c, k), F.P(b, c, k), F.P(b, e, k), F.P(a, e, k), color);
  };
  if (!detail) {
    q(u0, u1, y0, y1);
    for (const h of holes) {
      const top = h.arch ? h.y1 - h.w * 0.29 : h.y1;
      const p = [
        [h.u - h.w / 2, h.y0],
        [h.u + h.w / 2, h.y0],
        [h.u + h.w / 2, top],
        ...(h.arch ? [[h.u, h.y1]] : []),
        [h.u - h.w / 2, top],
      ];
      fan(
        out,
        'glass',
        p.map(([u, y]) => F.P(u, y, d + 0.05)),
        h.glass ?? glass,
      );
    }
    return;
  }
  let at = u0;
  for (const h of holes) {
    const a = h.u - h.w / 2,
      b = h.u + h.w / 2,
      back = d - (h.deep ?? deep);
    q(at, a, y0, y1);
    q(a, b, y0, h.y0);
    q(a, b, h.y1, y1);
    at = b;
    const spring = h.arch ? h.y1 - h.w / 2 : h.y1;
    const head = h.arch
      ? roundArch(h.w / 2, detail > 1 ? 10 : 4).map(([u, y]) => [h.u + u, spring + y])
      : [
          [a, spring],
          [b, spring],
        ];
    // Spandrels left and right of an arch.
    if (h.arch)
      for (let i = 0; i + 1 < head.length; i++) {
        const [p, r] = [head[i], head[i + 1]],
          left = (p[0] + r[0]) / 2 < h.u,
          corner = [left ? a : b, h.y1];
        tri(out, slot, F.P(...corner, d), F.P(...p, d), F.P(...r, d), color);
      }
    const path = [[a, h.y0], ...head, [b, h.y0]];
    for (let i = 0; i + 1 < path.length; i++) {
      const [p, r] = [path[i], path[i + 1]];
      if (Math.hypot(p[0] - r[0], p[1] - r[1]) < 1e-4) continue;
      quad4(out, slot, F.P(...p, back), F.P(...r, back), F.P(...r, d), F.P(...p, d), color);
    }
    quad4(
      out,
      slot,
      F.P(a, h.y0, d),
      F.P(b, h.y0, d),
      F.P(b, h.y0, back),
      F.P(a, h.y0, back),
      color,
    );
    fan(
      out,
      'glass',
      [[a, h.y0], [b, h.y0], ...head.slice().reverse()].map(([u, y]) => F.P(u, y, back)),
      h.glass ?? glass,
    );
  }
  q(at, u1, y0, y1);
}

/** Upper bay: two lights under a carved panel, with a sill panel below. */
function windowTrim(out, F, d, u, w, detail) {
  if (!detail) return;
  const a = u - w / 2,
    b = u + w / 2;
  if (detail === 1) {
    fbox(out, 'trim', F, u - 0.16, u + 0.16, SILL, HEAD, d - 0.45, d - 0.05, trim);
    return;
  }
  fbox(out, 'trim', F, u - 0.15, u + 0.15, SPLIT + 0.2, PANEL - 0.05, d - 0.44, d + 0.05, trim);
  fbox(out, 'trim', F, a - 0.08, b + 0.08, SILL - 0.16, SILL + 0.04, d - 0.1, d + 0.14, trim, {
    bottom: true,
  });
  fbox(out, 'trim', F, a - 0.02, b + 0.02, HEAD, HEAD + 0.14, d - 0.4, d + 0.07, trim, {
    bottom: true,
  });
  for (const s of [-1, 1]) {
    const c = u + s * (w / 4 + 0.06),
      h = w / 4 - 0.12;
    quad4(
      out,
      'trim',
      F.P(c - h, HEAD + 0.22, d + 0.04),
      F.P(c + h, HEAD + 0.22, d + 0.04),
      F.P(c + h, PANEL - 0.1, d + 0.04),
      F.P(c - h, PANEL - 0.1, d + 0.04),
      carved,
    );
    for (const t of [-1, 1])
      disc(out, F, c + t * h * 0.5, (HEAD + PANEL) / 2 + 0.06, 0.24, d + 0.08, 8, wheel, carved);
    // Slim side posts of the lights.
    fbox(
      out,
      'trim',
      F,
      u + s * (w / 2 - 0.1) - 0.08,
      u + s * (w / 2 - 0.1) + 0.08,
      SILL,
      HEAD,
      d - 0.44,
      d - 0.1,
      trim,
    );
    // Glazing bar.
    quad4(
      out,
      'glass',
      F.P(c - h, 8.45, d - 0.41),
      F.P(c + h, 8.45, d - 0.41),
      F.P(c + h, 8.53, d - 0.41),
      F.P(c - h, 8.53, d - 0.41),
      bar,
    );
  }
}

/** Flat ring with a middle of another color. */
function disc(out, F, u, y, r, d, sides, color, middle) {
  const ring = (k, z) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      return F.P(u + k * Math.cos(t), y + k * Math.sin(t), z);
    });
  fan(out, 'trim', ring(r, d), color);
  if (middle) fan(out, 'trim', ring(r * 0.42, d + 0.04), middle);
}

/** Arcade bay: voussoirs, keystone, impost bands and the grille in the arch. */
function archTrim(out, F, d, u, w, top, detail) {
  if (detail < 2) return;
  const spring = top - w / 2,
    ring = roundArch(w / 2, 10),
    outer = roundArch(w / 2 + 0.3, 10);
  for (let i = 0; i < 10; i++) {
    const p = (r, k) => F.P(u + r[k][0], spring + r[k][1], d + 0.05);
    quad4(out, 'trim', p(ring, i), p(ring, i + 1), p(outer, i + 1), p(outer, i), trim);
  }
  fbox(out, 'trim', F, u - 0.2, u + 0.2, top - 0.02, 4.45, d - 0.02, d + 0.16, trim, {
    bottom: true,
  });
  for (const s of [-1, 0, 1])
    fbox(
      out,
      'glass',
      F,
      u + s * w * 0.25 - 0.03,
      u + s * w * 0.25 + 0.03,
      0.9,
      top - (s ? 0.25 : 0.03),
      d - 0.44,
      d - 0.38,
      bar,
    );
  quad4(
    out,
    'glass',
    F.P(u - w / 2, spring - 0.1, d - 0.36),
    F.P(u + w / 2, spring - 0.1, d - 0.36),
    F.P(u + w / 2, spring + 0.02, d - 0.36),
    F.P(u - w / 2, spring + 0.02, d - 0.36),
    bar,
  );
  fbox(out, 'stone', F, u - w / 2 + 0.01, u + w / 2 - 0.01, FOOT, 0.85, d - 0.44, d - 0.12, stone);
}

/** One stretch of the front between u0 and u1, standing d before the arcade wall. */
function stretch(out, F, d, u0, u1, bays, detail, { arches = true, returns = 1 } = {}) {
  const w = 2.66;
  if (arches)
    wall(
      out,
      F,
      d,
      u0,
      u1,
      FOOT,
      SPLIT,
      bays.map((u) => ({ u, w: 2.4, y0: 0.05, y1: 3.7, arch: true, glass: shade })),
      detail,
    );
  wall(
    out,
    F,
    d,
    u0,
    u1,
    SPLIT,
    CORNICE,
    bays.map((u) => ({ u, w, y0: SILL, y1: HEAD })),
    detail,
  );
  for (const [u, s] of [
    [u0, -1],
    [u1, 1],
  ]) {
    const a = F.P(u, FOOT, d - returns),
      b = F.P(u, FOOT, d),
      c = F.P(u, CORNICE, d),
      e = F.P(u, CORNICE, d - returns);
    quad4(out, 'stone', ...(s < 0 ? [a, b, c, e] : [b, a, e, c]), stone);
  }
  for (const u of bays) {
    windowTrim(out, F, d, u, w, detail);
    if (arches) archTrim(out, F, d, u, 2.4, 3.7, detail);
  }
  if (!detail) return;
  // String course above the arcade, with small rosettes and a thin hood line below it.
  fbox(out, 'trim', F, u0, u1, SPLIT - 0.12, SPLIT + 0.14, d - 0.02, d + 0.16, trim, {
    bottom: true,
  });
  if (detail > 1 && arches) {
    fbox(out, 'trim', F, u0, u1, 4.38, 4.5, d - 0.02, d + 0.07, trim, { bottom: true });
    for (const u of bays)
      for (const s of [-0.95, 0.95]) {
        quad4(
          out,
          'trim',
          F.P(u + s - 0.21, 4.88, d + 0.04),
          F.P(u + s + 0.21, 4.88, d + 0.04),
          F.P(u + s + 0.21, 5.3, d + 0.04),
          F.P(u + s - 0.21, 5.3, d + 0.04),
          carved,
        );
        disc(out, F, u + s, 5.09, 0.16, d + 0.08, 6, wheel);
      }
    // Impost bands between the arches.
    const edges = [u0, ...bays.flatMap((u) => [u - 1.2, u + 1.2]), u1];
    for (let i = 0; i < edges.length; i += 2)
      if (edges[i + 1] - edges[i] > 0.12)
        fbox(out, 'trim', F, edges[i], edges[i + 1], 2.42, 2.64, d - 0.02, d + 0.1, trim, {
          bottom: true,
        });
  }
  // Pilasters between the windows.
  const mids = bays.slice(1).map((u, i) => (u + bays[i]) / 2);
  for (const u of mids) {
    const h = Math.min(0.5, (Math.abs(bays[1] - bays[0]) - w) / 2 - 0.09);
    fbox(out, 'stone', F, u - h, u + h, SPLIT + 0.14, 10.5, d - 0.02, d + 0.16, pier);
    if (detail > 1)
      fbox(out, 'trim', F, u - h - 0.08, u + h + 0.08, 10.5, 10.72, d - 0.02, d + 0.24, trim, {
        bottom: true,
      });
  }
  if (detail > 1)
    fbox(out, 'trim', F, u0, u1, 10.72, 11.0, d - 0.02, d + 0.12, trim, { bottom: true });
}

/** Cornice and parapet along one wall. */
function crown(out, F, d, u0, u1, top, detail, { ends = [0.5, 0.5], cap = true } = {}) {
  const a = u0 - ends[0],
    b = u1 + ends[1];
  fbox(out, 'trim', F, a, b, 11.68, CORNICE, d - 0.3, d + 0.55, weathered, { bottom: true });
  if (detail > 1)
    fbox(
      out,
      'trim',
      F,
      u0 - ends[0] * 0.5,
      u1 + ends[1] * 0.5,
      11.38,
      11.68,
      d - 0.02,
      d + 0.28,
      trim,
      { bottom: true },
    );
  if (!cap) return;
  fbox(out, 'stone', F, u0, u1, CORNICE, top, d - 0.5, d, stone);
  if (detail)
    fbox(
      out,
      'trim',
      F,
      u0 - ends[0] * 0.16,
      u1 + ends[1] * 0.16,
      top,
      top + 0.14,
      d - 0.58,
      d + 0.08,
      weathered,
      { bottom: true },
    );
}

/** Stepped gable with the clock, the attic behind it and the station sign. */
function gable(out, F, detail) {
  const d = D_CEN,
    back = d - 0.9,
    steps = [
      [8.5, 5.45, 17.15],
      [5.45, 4.9, 18.2],
      [4.9, 4.46, 18.5],
      [4.46, 0, 19.0],
    ];
  // Attic with low side walls behind the gable.
  abox(out, 'stone', [-7.9, CORNICE - 0.1, -12.6], [7.9, 16.3, back + 0.05], stone, {
    bottom: false,
  });
  abox(out, 'trim', [-8.15, 16.3, -12.85], [8.15, 16.55, back + 0.05], weathered);
  if (detail) abox(out, 'roof', [-7.6, 16.55, -12.3], [7.6, 16.62, back], deck, { bottom: false });
  if (detail)
    for (const [x, A] of [
      [7.9, facade([7.9, 0], [0, -1])],
      [-7.9, facade([-7.9, 0], [0, 1])],
    ])
      for (const z of [-2.6, -6.2, -9.8]) {
        const u = x > 0 ? -z : z,
          ring = [
            [u - 0.6, 14.2],
            [u + 0.6, 14.2],
            ...roundArch(0.6, detail > 1 ? 8 : 4).map(([p, y]) => [u - p, 14.95 + y]),
          ];
        fan(
          out,
          'glass',
          ring.map(([p, y]) => A.P(p, y, 0.05)),
          shade,
        );
        if (detail > 1)
          fbox(out, 'trim', A, u - 0.75, u + 0.75, 14.05, 14.2, 0, 0.12, trim, { bottom: true });
      }
  for (const s of [-1, 1])
    for (let i = 0; i < steps.length; i++) {
      const [far, near, y] = steps[i],
        low = i ? steps[i - 1][2] : CORNICE,
        a = s < 0 ? -far : near,
        b = s < 0 ? -near : far;
      quad4(
        out,
        'stone',
        F.P(a, CORNICE, d),
        F.P(b, CORNICE, d),
        F.P(b, y, d),
        F.P(a, y, d),
        stone,
      );
      quad4(
        out,
        'stone',
        F.P(b, CORNICE, back),
        F.P(a, CORNICE, back),
        F.P(a, y, back),
        F.P(b, y, back),
        stone,
      );
      quad4(out, 'stone', F.P(a, y, d), F.P(b, y, d), F.P(b, y, back), F.P(a, y, back), stone);
      const e = s * far;
      quad4(
        out,
        'stone',
        ...(s > 0
          ? [F.P(e, low, d), F.P(e, low, back), F.P(e, y, back), F.P(e, y, d)]
          : [F.P(e, low, back), F.P(e, low, d), F.P(e, y, d), F.P(e, y, back)]),
        stone,
      );
    }
  for (const s of [-1, 1]) {
    const box = (x0, x1, y0, y1, d0, d1, color, slot = 'trim') =>
      fbox(
        out,
        slot,
        F,
        Math.min(s * x0, s * x1),
        Math.max(s * x0, s * x1),
        y0,
        y1,
        d0,
        d1,
        color,
        { bottom: detail > 0 },
      );
    // Pedestals beside the gable.
    box(6.6, 9.05, CORNICE - 0.05, 14.0, back - 0.1, d + 0.22, pier, 'stone');
    if (!detail) continue;
    box(6.5, 9.15, 14.0, 14.14, back - 0.2, d + 0.32, trim);
    box(5.75, 8.72, 17.15, 17.36, back - 0.12, d + 0.22, weathered);
    if (detail < 2) continue;
    scroll(out, F, s, 8.1, 5.45, 17.36, 0.95, d - 0.6, d - 0.1);
    scroll(out, F, s, 4.0, 1.95, 19.0, 0.8, d - 0.6, d - 0.1);
  }
  if (detail > 1) {
    fbox(out, 'trim', F, -1.0, 1.0, CORNICE + 0.35, 12.95, d - 0.02, d + 0.1, trim);
    for (const s of [-1, 1])
      fbox(
        out,
        'trim',
        F,
        Math.min(s * 0.98, s * 1.12),
        Math.max(s * 0.98, s * 1.12),
        CORNICE + 0.1,
        14.0,
        d - 0.02,
        d + 0.1,
        weathered,
      );
  }
  // Clock.
  const y = 15.45,
    n = detail > 1 ? 28 : detail ? 16 : 8;
  const circle = (r, z) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      return F.P(r * Math.cos(t), y + r * Math.sin(t), z);
    });
  const ringAt = (r0, z0, r1, z1, color) => {
    const p = circle(r0, z0),
      q = circle(r1, z1);
    for (let i = 0; i < n; i++)
      quad4(out, 'trim', p[i], p[(i + 1) % n], q[(i + 1) % n], q[i], color);
  };
  if (detail) {
    ringAt(1.32, d, 1.32, d + 0.14, trim);
    ringAt(1.32, d + 0.14, 0.98, d + 0.14, carved);
  }
  fan(out, 'sign', circle(detail ? 0.98 : 1.2, d + (detail ? 0.1 : 0.06)), dial);
  if (detail > 1) {
    for (let i = 0; i < 12; i++) {
      const t = (i / 12) * Math.PI * 2,
        p = (r, w) =>
          F.P(r * Math.sin(t) + w * Math.cos(t), y + r * Math.cos(t) - w * Math.sin(t), d + 0.14);
      quad4(out, 'sign', p(0.66, -0.07), p(0.66, 0.07), p(0.88, 0.09), p(0.88, -0.09), ink);
    }
    for (const [t, r, w] of [
      [-0.85, 0.48, 0.05],
      [2.3, 0.7, 0.035],
    ]) {
      const p = (k, e) =>
        F.P(k * Math.sin(t) + e * Math.cos(t), y + k * Math.cos(t) - e * Math.sin(t), d + 0.18);
      quad4(out, 'sign', p(-0.12, -w), p(-0.12, w), p(r, w), p(r, -w), ink);
    }
  }
  if (detail) {
    fbox(out, 'sign', F, -0.74, 0.74, 12.45, 14.05, d - 0.02, d + 0.16, ink, { bottom: true });
    quad4(
      out,
      'sign',
      F.P(-0.66, 12.53, d + 0.2),
      F.P(0.66, 12.53, d + 0.2),
      F.P(0.66, 13.97, d + 0.2),
      F.P(-0.66, 13.97, d + 0.2),
      board,
    );
  }
  sign(out, F, d, detail);
}

/** Low scroll lying on a step: a falling wedge with a curl at each end. */
function scroll(out, F, s, far, near, y, h, d0, d1) {
  const top = [
    [near, h * 0.75],
    [near + (far - near) * 0.3, h * 0.55],
    [near + (far - near) * 0.65, h * 0.3],
    [far, h * 0.18],
  ];
  for (let i = 0; i + 1 < top.length; i++) {
    const [a, b] = [top[i], top[i + 1]],
      p = (q, dy, d) => F.P(s * q[0], y + dy, d);
    const front = [p(a, 0, d1), p(b, 0, d1), p(b, b[1], d1), p(a, a[1], d1)],
      rear = [p(b, 0, d0), p(a, 0, d0), p(a, a[1], d0), p(b, b[1], d0)],
      lid = [p(a, a[1], d1), p(b, b[1], d1), p(b, b[1], d0), p(a, a[1], d0)];
    const end = [p(a, 0, d0), p(a, 0, d1), p(a, a[1], d1), p(a, a[1], d0)];
    for (const f of i ? [front, rear, lid] : [front, rear, lid, end])
      quad4(out, 'trim', ...(s > 0 ? f : f.slice().reverse()), trim);
  }
  for (const [u, r] of [
    [near + 0.3, h * 0.42],
    [far, h * 0.22],
  ]) {
    const n = 10,
      p = (i, d) =>
        F.P(
          s * u + r * Math.cos((i / n) * Math.PI * 2),
          y + r + r * Math.sin((i / n) * Math.PI * 2),
          d,
        );
    for (let i = 0; i < n; i++)
      quad4(
        out,
        'trim',
        p(i, d0 - 0.06),
        p(i + 1, d0 - 0.06),
        p(i + 1, d1 + 0.06),
        p(i, d1 + 0.06),
        trim,
      );
    fan(
      out,
      'trim',
      Array.from({ length: n }, (_, i) => p(i, d1 + 0.06)),
      trim,
    );
    fan(
      out,
      'trim',
      Array.from({ length: n }, (_, i) => p(n - i, d0 - 0.06)),
      trim,
    );
  }
}

const GLYPH = {
  N: ['101', '111', '111', '101', '101'],
  A: ['010', '101', '111', '101', '101'],
  G: ['111', '100', '101', '101', '111'],
  P: ['111', '101', '111', '100', '100'],
  U: ['101', '101', '101', '101', '111'],
  R: ['111', '101', '110', '101', '101'],
};

/** White board above the gable: the town's name in Marathi strokes above, in Latin letters below. */
function sign(out, F, d, detail) {
  const a = 1.95,
    z = d + 0.3;
  if (detail)
    for (const u of [-1.3, 1.3])
      fbox(out, 'sign', F, u - 0.06, u + 0.06, 18.4, 21.6, z - 0.32, z - 0.12, ink);
  fbox(out, 'sign', F, -a, a, 19.1, 21.75, z - 0.12, z, white, { bottom: true });
  if (!detail) return;
  const mark = (u0, u1, y0, y1, color) =>
    quad4(
      out,
      'sign',
      F.P(u0, y0, z + 0.05),
      F.P(u1, y0, z + 0.05),
      F.P(u1, y1, z + 0.05),
      F.P(u0, y1, z + 0.05),
      color,
    );
  mark(-a, a, 20.3, 20.36, ink);
  if (detail === 1) {
    mark(-1.6, 1.6, 20.75, 21.35, orange);
    mark(-1.6, 1.6, 19.45, 20.0, crimson);
    return;
  }
  // Marathi: a head line with the strokes that hang from it.
  mark(-1.65, 1.6, 21.38, 21.5, orange);
  for (const [u, w, low, high] of [
    [-1.35, 0.42, 21.0, 21.12],
    [-1.02, 0.11, 20.62, 21.38],
    [-0.72, 0.11, 20.62, 21.38],
    [-0.45, 0.3, 20.62, 20.76],
    [-0.12, 0.11, 20.62, 21.38],
    [0.18, 0.11, 20.9, 21.38],
    [0.34, 0.36, 20.84, 20.96],
    [0.62, 0.11, 20.62, 21.38],
    [0.62, 0.5, 20.5, 20.6],
    [1.1, 0.11, 20.62, 21.38],
    [1.28, 0.34, 20.92, 21.04],
  ])
    mark(u - w / 2, u + w / 2, low, high, orange);
  [...'NAGPUR'].forEach((letter, k) => {
    const u = -1.62 + k * 0.56;
    GLYPH[letter].forEach((row, r) => {
      const runs = row.match(/1+/g) ?? [];
      let from = 0;
      for (const run of runs) {
        const at = row.indexOf(run, from);
        from = at + run.length;
        mark(u + at * 0.14, u + from * 0.14, 20.0 - (r + 1) * 0.125, 20.0 - r * 0.125, crimson);
      }
    });
  });
}

/** Porch before the middle part: wide corner piers, five round columns, an arch on each side. */
function porch(out, F, detail) {
  const outer = 7.7,
    inner = 5.9,
    front = D_PORCH;
  if (!detail) {
    fbox(out, 'stone', F, -outer, outer, 4.6, 6.4, D_CEN, front, stone, { bottom: true });
    for (const s of [-1, 1])
      fbox(
        out,
        'stone',
        F,
        Math.min(s * inner, s * outer),
        Math.max(s * inner, s * outer),
        FOOT,
        4.6,
        D_CEN,
        front,
        pier,
      );
    for (const u of [-4.9, -2.45, 0, 2.45, 4.9])
      fbox(out, 'stone', F, u - 0.3, u + 0.3, FOOT, 4.6, front - 0.9, front - 0.3, pier);
    return;
  }
  for (const s of [-1, 1]) {
    // Side wall with its arch, 0.9 m thick, and the front pier.
    const S = s < 0 ? facade([-outer, 0], [0, 1]) : facade([outer, 0], [0, -1]);
    const u0 = s < 0 ? D_CEN : -front,
      u1 = s < 0 ? front : -D_CEN,
      mid = (s < 0 ? 1 : -1) * 3.35;
    const hole = [{ u: mid, w: 3.3, y0: -0.02, y1: 4.0, arch: true, deep: 0.9 }];
    wallThrough(out, S, u0, u1, FOOT, 4.7, hole[0], 0.9, detail);
    fbox(
      out,
      'stone',
      F,
      Math.min(s * inner, s * (outer - 0.02)),
      Math.max(s * inner, s * (outer - 0.02)),
      FOOT,
      4.7,
      front - 1.55,
      front,
      pier,
    );
    if (detail > 1) {
      fbox(
        out,
        'trim',
        F,
        Math.min(s * (inner - 0.08), s * (outer + 0.08)),
        Math.max(s * (inner - 0.08), s * (outer + 0.08)),
        4.48,
        4.7,
        front - 1.63,
        front + 0.08,
        trim,
        { bottom: true },
      );
      fbox(
        out,
        'stone',
        F,
        Math.min(s * (inner - 0.05), s * (outer + 0.05)),
        Math.max(s * (inner - 0.05), s * (outer + 0.05)),
        FOOT,
        0.55,
        front - 1.6,
        front + 0.05,
        red,
      );
    }
  }
  for (const u of [-4.9, -2.45, 0, 2.45, 4.9]) {
    const c = F.P(u, 0, front - 0.62),
      at = [c[0], c[2]];
    lathe(
      out,
      'stone',
      at,
      [
        [FOOT, 0.38, 0.38],
        [detail > 1 ? 0.55 : 2, 0.38, 0.38],
      ],
      detail > 1 ? 14 : 6,
      detail > 1 ? red : pier,
      { capTop: true },
    );
    lathe(
      out,
      'stone',
      at,
      [
        [detail > 1 ? 0.55 : 2, 0.36, 0.36],
        [4.4, 0.31, 0.31],
      ],
      detail > 1 ? 14 : 6,
      pier,
      { capTop: false },
    );
    fbox(out, 'trim', F, u - 0.42, u + 0.42, 4.4, 4.7, front - 1.04, front - 0.2, trim, {
      bottom: true,
    });
  }
  // Entablature, cornice and parapet carry the flat roof.
  fbox(out, 'stone', F, -outer, outer, 4.7, 5.5, D_CEN, front, stone, { bottom: true });
  fbox(out, 'trim', F, -outer - 0.4, outer + 0.4, 5.5, 5.8, D_CEN, front + 0.4, weathered, {
    bottom: true,
  });
  fbox(out, 'stone', F, -outer, outer, 5.8, 6.45, D_CEN, front, trim);
  if (detail > 1)
    fbox(out, 'trim', F, -outer - 0.1, outer + 0.1, 5.32, 5.5, D_CEN, front + 0.12, trim, {
      bottom: true,
    });
  quad4(
    out,
    'roof',
    F.P(-outer + 0.35, 6.49, front - 0.35),
    F.P(outer - 0.35, 6.49, front - 0.35),
    F.P(outer - 0.35, 6.49, D_CEN + 0.02),
    F.P(-outer + 0.35, 6.49, D_CEN + 0.02),
    deck,
  );
  // Paved floor of the porch.
  fbox(out, 'trim', F, -outer - 0.3, outer + 0.3, FOOT, 0.06, D_CEN, front + 0.3, deck);
}

/** Free-standing wall with one arch through it. */
function wallThrough(out, F, u0, u1, y0, y1, h, thick, detail) {
  const a = h.u - h.w / 2,
    b = h.u + h.w / 2,
    spring = h.y1 - h.w / 2,
    head = roundArch(h.w / 2, detail > 1 ? 12 : 4).map(([u, y]) => [h.u + u, spring + y]);
  for (const [d, flip] of [
    [0, false],
    [-thick, true],
  ]) {
    const put = (points) =>
      fan(
        out,
        'stone',
        (flip ? points.slice().reverse() : points).map(([u, y]) => F.P(u, y, d)),
        stone,
      );
    put([
      [u0, y0],
      [a, y0],
      [a, y1],
      [u0, y1],
    ]);
    put([
      [b, y0],
      [u1, y0],
      [u1, y1],
      [b, y1],
    ]);
    for (let i = 0; i + 1 < head.length; i++)
      put([head[i], head[i + 1], [head[i + 1][0], y1], [head[i][0], y1]]);
  }
  const path = [[a, y0], ...head, [b, y0]];
  for (let i = 0; i + 1 < path.length; i++)
    quad4(
      out,
      'stone',
      F.P(...path[i], -thick),
      F.P(...path[i + 1], -thick),
      F.P(...path[i + 1], 0),
      F.P(...path[i], 0),
      stone,
    );
}

function station(out, detail) {
  const F = facade([0, 0], [1, 0]);
  // Front, from the middle to both ends.
  wall(
    out,
    F,
    D_CEN,
    -CEN,
    CEN,
    FOOT,
    SPLIT,
    [-4.45, 0, 4.45].map((u) => ({ u, w: 2.5, y0: 0.07, y1: 3.9, glass: shade })),
    detail,
  );
  stretch(out, F, D_CEN, -CEN, CEN, [-4.45, 0, 4.45], detail, { arches: false });
  for (const s of [-1, 1]) {
    const run = (a, b, d, bays) => {
      const list = bays.map((u) => s * u).sort((p, q) => p - q);
      stretch(out, F, d, Math.min(s * a, s * b), Math.max(s * a, s * b), list, detail, {
        returns: d > 1 ? D_PAV + 0.1 : 0.9,
      });
    };
    run(CEN, MID, D_MID, [10.61]);
    run(MID, PAV, 0, wings);
    run(PAV, END, D_PAV, pavilion);
    const top = (a, b, d, y, ends) =>
      crown(out, F, d, Math.min(s * a, s * b), Math.max(s * a, s * b), y, detail, {
        ends: s < 0 ? ends.slice().reverse() : ends,
      });
    top(CEN, MID, D_MID, 13.6, [0, 0.5]);
    top(MID, PAV, 0, 13.4, [0, 0]);
    top(PAV, END, D_PAV, 13.15, [0.5, 0.5]);
    const pavilionBlock = (a, b, y0, y1, d0, d1, color, slot) =>
      fbox(out, slot, F, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, d0, d1, color, {
        bottom: detail > 0,
      });
    pavilionBlock(40.6, 46.9, 13.0, 14.0, D_PAV - 0.75, D_PAV + 0.16, stone, 'stone');
    // The parapet runs back to the wings beside each pavilion.
    pavilionBlock(PAV, PAV + 0.5, CORNICE, 13.15, -0.5, D_PAV - 0.5, stone, 'stone');
    if (detail) {
      pavilionBlock(40.5, 47.0, 14.0, 14.14, D_PAV - 0.83, D_PAV + 0.24, weathered, 'trim');
      // Wide corner piers of the pavilions.
      pavilionBlock(PAV, 37.1, SPLIT + 0.14, 11.4, D_PAV - 0.02, D_PAV + 0.12, pier, 'stone');
      pavilionBlock(50.35, END, SPLIT + 0.14, 11.4, D_PAV - 0.02, D_PAV + 0.12, pier, 'stone');
    }
  }
  crown(out, F, D_CEN, -CEN, CEN, 13.4, detail, { cap: false });
  // Ends and platform side.
  const west = wallFace([-END, REAR[0]], [-END, D_PAV]),
    east = wallFace([END, D_PAV], [END, REAR[1]]),
    rear = wallFace([END, REAR[1]], [-END, REAR[0]]);
  const upper = (u, w) => ({ u, w, y0: SILL, y1: HEAD, deep: 0.3 });
  const ends = [
    [west, [2.6, 8.9, 15.4]],
    [east, [2.4, 8.2, 13.7]],
  ];
  for (const [E, at] of ends) {
    wall(
      out,
      E,
      0,
      0,
      E.length,
      FOOT,
      SPLIT,
      E === west ? [{ u: 15.4, w: 1.4, y0: 0.07, y1: 3.5, arch: true, glass: shade }] : [],
      detail,
    );
    wall(
      out,
      E,
      0,
      0,
      E.length,
      SPLIT,
      CORNICE,
      at.map((u, i) => upper(u, i === 1 ? 3.4 : 1.4)),
      detail,
    );
    if (detail)
      fbox(out, 'trim', E, 0, E.length, SPLIT - 0.12, SPLIT + 0.14, -0.02, 0.16, trim, {
        bottom: true,
      });
    if (detail > 1)
      for (const s of [-0.55, 0.55])
        fbox(out, 'trim', E, at[1] + s - 0.09, at[1] + s + 0.09, SILL, HEAD, -0.29, -0.02, trim);
    crown(out, E, 0, 0, E.length, 13.15, detail, { ends: [0.5, 0] });
  }
  const xs = [...pavilion, ...wings, 10.61, 4.45]
    .flatMap((x) => [x, -x])
    .concat(0)
    .sort((p, q) => q - p);
  wall(
    out,
    rear,
    0,
    0,
    rear.length,
    FOOT,
    SPLIT,
    xs.map((x) => ({ u: END - x, w: 2.0, y0: 0.07, y1: 3.4, deep: 0.3, glass: shade })),
    detail,
  );
  wall(
    out,
    rear,
    0,
    0,
    rear.length,
    SPLIT,
    CORNICE,
    xs.map((x) => upper(END - x, 2.2)),
    detail,
  );
  if (detail)
    fbox(out, 'trim', rear, 0, rear.length, SPLIT - 0.12, SPLIT + 0.14, -0.02, 0.16, trim, {
      bottom: true,
    });
  if (detail > 1)
    for (const x of xs)
      fbox(out, 'trim', rear, END - x - 0.1, END - x + 0.1, SILL, HEAD, -0.29, -0.02, trim);
  crown(out, rear, 0, 0, rear.length, 13.4, detail, { ends: [0, 0.5] });
  // Flat roof behind the parapets.
  fan(
    out,
    'roof',
    [
      [-END + 0.4, 12.1, REAR[0] + 0.4],
      [-END + 0.4, 12.1, D_PAV - 0.4],
      [-PAV - 0.3, 12.1, D_PAV - 0.4],
      [-PAV - 0.3, 12.1, REAR[0] + 0.7],
    ],
    deck,
  );
  fan(
    out,
    'roof',
    [
      [PAV + 0.3, 12.1, REAR[1] + 0.1],
      [PAV + 0.3, 12.1, D_PAV - 0.4],
      [END - 0.4, 12.1, D_PAV - 0.4],
      [END - 0.4, 12.1, REAR[1] + 0.3],
    ],
    deck,
  );
  fan(
    out,
    'roof',
    [
      [-PAV - 0.3, 12.1, REAR[0] + 0.7],
      [-PAV - 0.3, 12.1, -0.3],
      [PAV + 0.3, 12.1, -0.3],
      [PAV + 0.3, 12.1, REAR[1] + 0.1],
    ],
    deck,
  );
  gable(out, F, detail);
  porch(out, F, detail);
  if (detail > 1) fbox(out, 'stone', F, -MID, MID, FOOT, 0.06, -0.3, D_CEN + 0.4, deck);
}

/** Later range that the map joins to the south end; no open photograph shows it, so it stays plain. */
function range(out, detail) {
  const ring = [
      [END, 2.2],
      [135.3, 1.1],
      [184.8, 0.35],
      [183.6, -14.0],
      [143.8, -13.66],
      [106.5, -12.78],
      [77, -13.26],
      [END, -13.4],
    ],
    top = 7.2;
  extrude(out, 'plaster', ring, FOOT - 2.4, top - 0.3, plain, { topSlot: 'roof', topColor: deck });
  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[1], ring[2]],
    [ring[2], ring[3]],
    [ring[3], ring[4]],
    [ring[4], ring[5]],
    [ring[5], ring[6]],
    [ring[6], ring[7]],
  ]) {
    const E = wallFace(a, b),
      n = Math.round(E.length / 5.2);
    fbox(out, 'trim', E, 0, E.length, top - 0.32, top + 0.12, -0.4, 0.15, weathered, {
      bottom: detail > 0,
    });
    if (!detail) {
      quad4(
        out,
        'glass',
        E.P(1.5, 1.6, 0.05),
        E.P(E.length - 1.5, 1.6, 0.05),
        E.P(E.length - 1.5, 2.5, 0.05),
        E.P(1.5, 2.5, 0.05),
        pane,
      );
      continue;
    }
    for (let i = 0; i < n; i++) {
      const u = ((i + 0.5) * E.length) / n;
      quad4(
        out,
        'glass',
        E.P(u - 1.1, 0.1, 0.05),
        E.P(u + 1.1, 0.1, 0.05),
        E.P(u + 1.1, 2.9, 0.05),
        E.P(u - 1.1, 2.9, 0.05),
        shade,
      );
      quad4(
        out,
        'glass',
        E.P(u - 0.9, 4.5, 0.05),
        E.P(u + 0.9, 4.5, 0.05),
        E.P(u + 0.9, 5.8, 0.05),
        E.P(u - 0.9, 5.8, 0.05),
        pane,
      );
    }
  }
}

const build = (detail) =>
  layered(
    (out) => {
      station(out, detail);
      range(out, detail);
    },
    { over: ['roof', 'plaster', 'trim', 'sign', 'glass'] },
  );

export const buildSkyline = build(0);
export const buildDistrict = build(1);
export const buildMaster = build(2);
