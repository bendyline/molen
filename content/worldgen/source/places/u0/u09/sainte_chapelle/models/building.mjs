/**
 * Sainte-Chapelle, Paris: the royal chapel of 1248 on the Île de la Cité, two chapels one above the
 * other. A two-storey porch stands before the west front with its great flamboyant rose, gable and two
 * crocketed stair turrets; between slender buttresses with pinnacles the tall windows run under steep
 * little gables round the nave and the seven-sided choir; over the lead roof rises the flèche of 1855,
 * 75 m high, with its statues, open storeys and gilt lilies, and an angel stands on the choir's end.
 *
 * Frame (footprint.json): the origin lies on the chapel's axis, +X runs to the choir and +Z to the
 * south, so the porch faces -X at x = -20.3 and the flèche stands at x = 6.1. The plan is the mapped
 * one checked against the measured plan of the restorers; heights are scaled in photographs between the
 * published 42.5 m of the gable and 75 m of the flèche (reference-observations.json).
 * One recipe draws four levels: 0 skyline (its own function), 1 district, 2 street, 3 closeup.
 */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.62, metallic: 0.1 },
  spire: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('dccfb0'),
  LOWER = rgb('c3b08a'),
  PORCH = rgb('bfae8c'),
  PALE = rgb('e6dcc3'),
  WORN = rgb('a79b80'),
  SHADE = rgb('8f8064'),
  DEEP = rgb('5d5342');
const GLASS = rgb('333845'),
  LEADS = rgb('6d5560'),
  DARK = rgb('26241f'),
  DOOR = rgb('4b2f49'),
  GILT = rgb('cfa03a');
const LEAD = rgb('a9b3ba'),
  ROLL = rgb('c3cbd0'),
  BLACK = rgb('46494b'),
  IRON = rgb('55585a'),
  CONE = rgb('767a7a'),
  VERDIGRIS = rgb('6f9c88');

const HALF = 6.33, // the wall's half width
  EAVE = 30.4,
  RIDGE = 42,
  BASE = 8.6; // top of the lower chapel's thicker wall
const FRONT = -15.5,
  PORCH_X = -20.3;
const NAVE = [-7.1, -1.15, 4.65, 10.4]; // buttresses along the nave
const APSE = [
  [13.4, HALF],
  [16.55, 4.75],
  [18.4, 1.8],
];
const FLECHE = [6.1, 0];
const W = facade([FRONT, 0], [0, 1]); // the west front: u is z, d runs out to the court
const toward = (p, n) => facade(p, [n[1], -n[0]]);

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const mirror = (ring, s) => (s > 0 ? ring : ring.map(([x, z]) => [x, -z]));

// ------------------------------------------------------------------------------- openings and trim

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.35, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The outline filled in: glass, or the darkness behind an open arch. */
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(
      out,
      slot,
      F.P(...a[i], dA),
      F.P(...b[i], dB),
      F.P(...b[i + 1], dB),
      F.P(...a[i + 1], dA),
      color,
    );
}

/** A bar standing on a wall: front and two sides, its back is on the wall. */
function rib(out, slot, F, a, b, y, Y, d0, d1, color) {
  flat(out, slot, F, a, b, y, Y, d1, color);
  quad4(out, slot, F.P(a, y, d0), F.P(a, y, d1), F.P(a, Y, d1), F.P(a, Y, d0), color);
  quad4(out, slot, F.P(b, y, d1), F.P(b, y, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** A strip between two points of a wall, `width` across. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(
    out,
    slot,
    F.P(a[0] - u, a[1] - y, d),
    F.P(b[0] - u, b[1] - y, d),
    F.P(b[0] + u, b[1] + y, d),
    F.P(a[0] + u, a[1] + y, d),
    color,
  );
}

function ringOf(out, F, u, y, r, d, n, width, color, slot = 'trim') {
  const at = (i, rad) =>
    F.P(u + rad * Math.cos((i / n) * 2 * Math.PI), y + rad * Math.sin((i / n) * 2 * Math.PI), d);
  for (let i = 0; i < n; i++)
    quad4(
      out,
      slot,
      at(i, r - width / 2),
      at(i, r + width / 2),
      at(i + 1, r + width / 2),
      at(i + 1, r - width / 2),
      color,
    );
}

/** The band between two outlines of one arch, on the wall or proud of it. */
function frame(out, F, inner, outer, d, color, detail, slot = 'trim') {
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(
      out,
      slot,
      F.P(...outer[i], d),
      F.P(...inner[i], d),
      F.P(...inner[i + 1], d),
      F.P(...outer[i + 1], d),
      color,
    );
    if (detail < 3) continue;
    quad4(
      out,
      slot,
      F.P(...outer[i], 0),
      F.P(...outer[i], d),
      F.P(...outer[i + 1], d),
      F.P(...outer[i + 1], 0),
      color,
    );
    quad4(
      out,
      slot,
      F.P(...inner[i], d),
      F.P(...inner[i], 0),
      F.P(...inner[i + 1], 0),
      F.P(...inner[i + 1], d),
      color,
    );
  }
}

/**
 * One of the tall windows: glass in a moulded frame, `lights` lancets and, in the head, three circles
 * over four lights or one over two. From far off only the glass and its frame are left.
 */
function traceried(out, F, u, low, half, spring, rise, lights, detail, color = PALE) {
  const steps = pick(detail, 1, 1, 2, 5);
  const o = arch({ u, half, low, spring, rise }, steps);
  pane(out, 'glass', F, o, pick(detail, 0, 0.12, 0.24, 0.05), GLASS);
  if (detail < 2) return;
  const wide = arch({ u, half: half + 0.3, low, spring, rise: rise + 0.42 }, steps);
  if (detail === 2) pane(out, 'trim', F, wide, 0.12, color);
  else frame(out, F, o, wide, 0.3, color, detail);
  const w = (2 * half) / lights;
  const head = spring - w * 0.25;
  for (let i = 1; i < lights; i++) {
    const m = u - half + i * w;
    const top = detail === 3 && i * 2 === lights ? spring + rise * 0.34 : head;
    if (detail === 3) rib(out, 'trim', F, m - 0.08, m + 0.08, low, top, 0.04, 0.2, color);
    else flat(out, 'trim', F, m - 0.1, m + 0.1, low, top, 0.36, color);
  }
  if (detail < 3) return;
  const pointed = (c, r, y, h, width) => {
    const p = pointedArch(r, h, 3).map(([a, b]) => [c + a, y + b]);
    for (let k = 0; k + 1 < p.length; k++)
      strip(out, 'trim', F, p[k], p[k + 1], 0.17, width, color);
  };
  for (let i = 0; i < lights; i++) pointed(u - half + (i + 0.5) * w, w / 2, head, w * 0.85, 0.13);
  const foils = (c, y, r) => {
    ringOf(out, F, c, y, r, 0.18, 10, 0.14, color);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      strip(
        out,
        'trim',
        F,
        [c + r * Math.cos(a), y + r * Math.sin(a)],
        [c + r * 0.42 * Math.cos(a), y + r * 0.42 * Math.sin(a)],
        0.16,
        0.14,
        color,
      );
    }
  };
  if (lights === 4) {
    for (const s of [-1, 1]) {
      pointed(u + (s * half) / 2, half / 2, head + w * 0.5, half * 0.86, 0.15);
      foils(u + (s * half) / 2, head + w * 1.28, half * 0.24);
    }
    foils(u, spring + rise * 0.5, half * 0.4);
  } else foils(u, spring + rise * 0.38, half * 0.46);
  // The bars that carry the stained glass.
  for (let y = low + 1.5; y < head - 0.6; y += 1.5)
    flat(out, 'glass', F, u - half, u + half, y - 0.05, y + 0.05, 0.1, LEADS);
}

/** A pinnacle: a shaft and its spirelet; from afar the spirelet alone. */
function pinnacle(out, [x, z], r, y, Y, top, detail, color = PALE) {
  const R = { rotation: Math.PI / 4 };
  if (detail < 2)
    return lathe(
      out,
      'trim',
      [x, z],
      [
        [y, r * 1.5, r * 1.5],
        [top, 0, 0],
      ],
      4,
      color,
      R,
    );
  if (detail === 2)
    return lathe(
      out,
      'trim',
      [x, z],
      [
        [y, r * 1.35, r * 1.35],
        [Y, r * 1.6, r * 1.6],
        [top, 0, 0],
      ],
      4,
      color,
      R,
    );
  lathe(
    out,
    'trim',
    [x, z],
    [
      [y, r * 1.35, r * 1.35],
      [Y, r * 1.35, r * 1.35],
      [Y + 0.05, r * 1.75, r * 1.75],
      [top, 0, 0],
    ],
    4,
    color,
    R,
  );
  if (detail === 3)
    lathe(
      out,
      'trim',
      [x, z],
      [
        [top - r * 1.6, 0.06, 0.06],
        [top - r * 1.1, r * 0.62, r * 0.62],
        [top - r * 0.5, 0, 0],
      ],
      4,
      color,
    );
}

/** A pierced parapet along a facade. */
function parapet(out, F, a, b, y, Y, d, detail, color = PALE) {
  if (detail < 3)
    return fbox(out, 'trim', F, a, b, y, Y, d - 0.35, d, color, { bottom: detail > 1 });
  fbox(out, 'trim', F, a, b, y, y + 0.3, d - 0.4, d + 0.12, color, { bottom: true });
  fbox(out, 'trim', F, a, b, Y - 0.25, Y, d - 0.36, d + 0.05, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 0.95));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.12 + ((b - a - 0.24) * i) / n;
    flat(out, 'trim', F, u - 0.13, u + 0.13, y + 0.3, Y - 0.25, d - 0.05, color);
    if (detail === 3) {
      quad4(
        out,
        'trim',
        F.P(u + 0.13, y + 0.3, d - 0.27),
        F.P(u - 0.13, y + 0.3, d - 0.27),
        F.P(u - 0.13, Y - 0.25, d - 0.27),
        F.P(u + 0.13, Y - 0.25, d - 0.27),
        color,
      );
      if (i === n) continue;
      const v = u + (b - a - 0.24) / n;
      strip(out, 'trim', F, [u + 0.1, y + 0.34], [v - 0.1, Y - 0.29], d - 0.1, 0.17, color);
      strip(out, 'trim', F, [u + 0.1, Y - 0.29], [v - 0.1, y + 0.34], d - 0.13, 0.17, color);
    }
  }
}

/** A crocket: a small four-sided bud. */
function crocket(out, slot, [x, y, z], r, color) {
  const p = [
    [x + r, y, z],
    [x, y, z + r],
    [x - r, y, z],
    [x, y, z - r],
  ];
  const up = [x, y + r * 1.1, z],
    down = [x, y - r * 0.9, z];
  for (let i = 0; i < 4; i++) {
    const a = p[i],
      b = p[(i + 1) % 4];
    tri(out, slot, b, a, up, color);
    if (i % 2) tri(out, slot, a, b, down, color);
    else tri(out, slot, a, b, down, color);
  }
}

function disc(out, F, u, y, r, d, n, slot, color) {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) =>
      F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d),
    ),
    color,
  );
}

// ------------------------------------------------------------------------------- the body

/** The wall's outline, `more` outside the glass wall. */
function outline(more) {
  const k = 1 + more / 7;
  const south = [
    [FRONT, HALF + more],
    ...APSE.map(([x, z]) => [x + (x - 11) * (k - 1) * 1.1, z + (z / HALF) * more]),
  ];
  return [
    ...south,
    ...south
      .slice()
      .reverse()
      .map(([x, z]) => [x, -z]),
  ];
}

/** Every window of the upper chapel: its wall, place along it and measures. */
function windows() {
  const list = [];
  for (const s of [-1, 1]) {
    const F = facade([0, s * HALF], [s, 0]);
    for (const x of [-9.75, -4.1, 1.75, 7.53])
      list.push({
        F,
        u: s * x,
        half: x < -9 ? 1.6 : 1.95,
        low: 10.4,
        spring: 21.3,
        rise: x < -9 ? 3.6 : 4.1,
        lights: 4,
        wide: 2.2,
        s,
        x,
      });
    list.push({
      F,
      u: s * 11.9,
      half: 0.92,
      low: 10.9,
      spring: 22.2,
      rise: 2.4,
      lights: 2,
      wide: 1.25,
      s,
      x: 11.9,
    });
    for (const [a, b] of [
      [APSE[0], APSE[1]],
      [APSE[1], APSE[2]],
    ]) {
      const p = [a[0], s * a[1]],
        q = [b[0], s * b[1]];
      const G = s > 0 ? wallFace(p, q) : wallFace(q, p);
      list.push({
        F: G,
        u: G.length / 2,
        half: 1.02,
        low: 10.9,
        spring: 22.2,
        rise: 2.6,
        lights: 2,
        wide: 1.35,
        s,
        x: 15,
      });
    }
  }
  list.push({
    F: facade([APSE[2][0], 0], [0, -1]),
    u: 0,
    half: 1.02,
    low: 10.9,
    spring: 22.2,
    rise: 2.6,
    lights: 2,
    wide: 1.35,
    s: 0,
    x: 18,
  });
  return list;
}

function body(out, detail) {
  extrude(out, 'stone', outline(0), BASE - 0.4, EAVE, STONE, { top: true });
  extrude(out, 'stone', outline(0.55), -1.2, BASE, LOWER, { top: true });
  if (detail > 1) {
    // The string course and the sloped sill under the windows.
    extrude(out, 'trim', outline(0.75), BASE - 0.35, BASE + 0.05, WORN, {
      top: true,
      bottom: true,
    });
    if (detail === 3)
      extrude(out, 'trim', outline(0.18), 9.9, 10.15, PALE, { top: true, bottom: true });
  }
  for (const w of windows()) {
    traceried(out, w.F, w.u, w.low, w.half, w.spring, w.rise, w.lights, detail);
    gable(out, w, detail);
    // The low windows of the lower chapel; the oratory stands before one of them.
    if (detail > 0 && !(w.s > 0 && w.x === 7.53)) {
      const G = { ...w.F, P: (u, y, d = 0) => w.F.P(u, y, d + 0.55) };
      const half = w.lights === 4 ? 1.35 : 0.75;
      const o = arch(
        { u: w.u, half, low: 3.1, spring: 4.6, rise: half * 0.95 },
        pick(detail, 1, 1, 2, 4),
      );
      pane(out, 'glass', G, o, detail === 3 ? 0.05 : pick(detail, 0, 0.12, 0.24), GLASS);
      if (detail === 2)
        pane(
          out,
          'trim',
          G,
          arch({ u: w.u, half: half + 0.22, low: 3.1, spring: 4.6, rise: half * 0.95 + 0.26 }, 2),
          0.12,
          WORN,
        );
      if (detail === 3) {
        frame(
          out,
          G,
          o,
          arch({ u: w.u, half: half + 0.22, low: 3.1, spring: 4.6, rise: half * 0.95 + 0.26 }, 4),
          0.2,
          WORN,
          3,
        );
        // A foiled circle over two lights.
        ringOf(out, G, w.u, 4.72, half * 0.44, 0.15, 10, 0.12, WORN);
        for (let k = 0; k < 6; k++) {
          const a = Math.PI / 6 + (k * Math.PI) / 3;
          strip(
            out,
            'trim',
            G,
            [w.u + half * 0.44 * Math.cos(a), 4.72 + half * 0.44 * Math.sin(a)],
            [w.u + half * 0.2 * Math.cos(a), 4.72 + half * 0.2 * Math.sin(a)],
            0.13,
            0.1,
            WORN,
          );
        }
        rib(out, 'trim', G, w.u - 0.07, w.u + 0.07, 3.1, 4.72 - half * 0.42, 0.04, 0.16, WORN);
        for (const e of [-1, 1]) {
          const head = pointedArch(half * 0.46, half * 0.5, 2).map(([p, q]) => [
            w.u + e * half * 0.5 + p,
            3.95 + q,
          ]);
          for (let k = 0; k + 1 < head.length; k++)
            strip(out, 'trim', G, head[k], head[k + 1], 0.12, 0.1, WORN);
        }
      }
    }
  }
  for (const s of [-1, 1]) {
    for (const x of NAVE) buttress(out, toward([x, s * HALF], [0, s]), detail, s);
    for (const [[x, z], n] of [
      [APSE[0], [0.2, 0.98]],
      [APSE[1], [0.7, 0.714]],
      [APSE[2], [0.955, 0.296]],
    ])
      buttress(out, toward([x, s * z], [n[0], s * n[1]]), detail, s);
  }
  parapets(out, detail);
  if (detail > 0) oratory(out, detail);
}

/** The steep gable over a window, before the parapet. */
function gable(out, { F, u, half, wide, spring, rise }, detail) {
  const top = spring + rise + (half > 1.2 ? 6.9 : 5.4),
    foot = top - wide * 2.1;
  const p = (a, y, d) => F.P(u + a, y, d);
  if (detail < 2) {
    tri(out, 'trim', p(-wide, foot, 0.3), p(wide, foot, 0.3), p(0, top, 0.3), PALE);
    tri(out, 'trim', p(wide, foot, -0.1), p(-wide, foot, -0.1), p(0, top, -0.1), PALE);
    return;
  }
  tri(out, 'stone', p(-wide, foot, 0.34), p(wide, foot, 0.34), p(0, top, 0.34), STONE);
  tri(out, 'stone', p(wide, foot, -0.1), p(-wide, foot, -0.1), p(0, top, -0.1), STONE);
  for (const e of [-1, 1]) {
    if (detail === 2)
      strip(
        out,
        'trim',
        F,
        e < 0 ? [u - wide, foot] : [u, top],
        e < 0 ? [u, top] : [u + wide, foot],
        0.48,
        0.34,
        PALE,
      );
    else {
      beam(
        out,
        'trim',
        p(e * (wide + 0.05), foot - 0.05, 0.14),
        p(0, top + 0.12, 0.14),
        0.3,
        0.62,
        PALE,
      );
      for (let k = 1; k < 6; k++)
        crocket(
          out,
          'trim',
          p(e * (wide + 0.22) * (1 - k / 6), foot + 0.18 + ((top - foot) * k) / 6, 0.14),
          0.2,
          PALE,
        );
    }
  }
  if (detail < 3) return;
  // Its trefoil, the hood over the window's head and the flower on top.
  const y = foot + (top - foot) * 0.36;
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    disc(
      out,
      F,
      u + 0.34 * wide * 0.5 * Math.cos(a),
      y + 0.34 * wide * 0.5 * Math.sin(a),
      wide * 0.17,
      0.4 + k * 0.012,
      8,
      'trim',
      WORN,
    );
  }
  const hood = pointedArch(half + 0.55, rise + 0.75, 4).map(([a, b]) => [u + a, spring + b]);
  for (let k = 0; k + 1 < hood.length; k++) {
    const [a, b] = [hood[k], hood[k + 1]];
    beam(out, 'trim', F.P(a[0], a[1], 0.2), F.P(b[0], b[1], 0.2), 0.26, 0.6, WORN);
  }
  const [x, , z] = p(0, 0, 0.14);
  lathe(
    out,
    'trim',
    [x, z],
    [
      [top, 0.1, 0.1],
      [top + 0.55, 0.09, 0.09],
      [top + 0.7, 0.34, 0.34],
      [top + 1, 0.12, 0.12],
      [top + 1.35, 0, 0],
    ],
    4,
    PALE,
  );
}

/** A buttress: three drawn-in stages, a small shrine on top with its spirelet, and a gargoyle. */
function buttress(out, F, detail, s) {
  if (detail === 1) {
    fbox(out, 'stone', F, -0.68, 0.68, -1.2, EAVE + 1, -0.5, 1.65, STONE);
    const [x, , z] = F.P(0, 0, 0.95);
    return lathe(
      out,
      'trim',
      [x, z],
      [
        [EAVE + 1, 0.85, 0.85],
        [36, 0, 0],
      ],
      4,
      PALE,
      { rotation: Math.PI / 4 },
    );
  }
  const parts = [
    [-1.2, 8.4, 0.8, 2.15, LOWER],
    [8.4, 17.6, 0.7, 1.75, STONE],
    [17.6, 24.6, 0.66, 1.6, STONE],
    [24.6, EAVE + 0.2, 0.62, 1.45, STONE],
  ];
  parts.forEach(([y, Y, w, d, color], i) => {
    fbox(out, 'stone', F, -w, w, y, Y, -0.6, d, color);
    if (i === 3) return;
    const [, , , e] = parts[i + 1];
    // The weathered slope where it draws in.
    quad4(
      out,
      'trim',
      F.P(-w, Y, d),
      F.P(w, Y, d),
      F.P(w, Y + 0.75, e),
      F.P(-w, Y + 0.75, e),
      WORN,
    );
    if (detail === 3)
      fbox(out, 'trim', F, -w - 0.06, w + 0.06, Y - 0.22, Y, 0, d + 0.1, WORN, { bottom: true });
  });
  const y = EAVE + 0.2;
  const [x, , z] = F.P(0, 0, 0.78);
  if (detail === 2) {
    fbox(out, 'trim', F, -0.72, 0.72, y - 0.3, y + 0.25, 0, 1.62, WORN, { bottom: true });
    fbox(out, 'trim', F, -0.5, 0.5, y + 0.25, 32.3, 0.28, 1.28, PALE);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [32.3, 0.68, 0.68],
        [36, 0, 0],
      ],
      4,
      PALE,
      { rotation: Math.PI / 4 },
    );
    return;
  }
  fbox(out, 'trim', F, -0.76, 0.76, y - 0.3, y + 0.25, 0, 1.7, WORN, { bottom: true });
  fbox(out, 'trim', F, -0.5, 0.5, y + 0.25, 32.3, 0.28, 1.28, PALE);
  // Little gables on the shrine's four faces, then the crocketed spirelet.
  for (const [G, d] of [
    [F, 1.32],
    [facade(F.P(0.54, 0, 0.78), [-F.normal[0], -F.normal[1]]), 0],
    [facade(F.P(-0.54, 0, 0.78), F.normal), 0],
  ]) {
    tri(out, 'trim', G.P(-0.55, 32.1, d), G.P(0.55, 32.1, d), G.P(0, 33.2, d), PALE);
    pane(
      out,
      'trim',
      G,
      arch({ half: 0.22, low: 30.95, spring: 31.7, rise: 0.4 }, 1),
      d - 0.0 + (d ? -0.0 : 0) + 0.02,
      SHADE,
    );
  }
  const turn = Math.atan2(F.normal[1], F.normal[0]) + Math.PI / 4;
  lathe(
    out,
    'trim',
    [x, z],
    [
      [32.3, 0.62, 0.62],
      [35.3, 0.1, 0.1],
      [35.45, 0.3, 0.3],
      [35.7, 0.12, 0.12],
      [36.2, 0, 0],
    ],
    4,
    PALE,
    { rotation: turn },
  );
  for (let k = 0; k < 4; k++)
    for (const t of [0.25, 0.5, 0.75]) {
      const r = 0.62 - 0.52 * t + 0.06,
        a = turn + (k * Math.PI) / 2;
      crocket(out, 'trim', [x + r * Math.cos(a), 32.3 + 3 * t, z + r * Math.sin(a)], 0.15, PALE);
    }
  beam(out, 'trim', F.P(0, y - 0.05, 1.5), F.P(0, y + 0.18, 2.75), 0.26, 0.3, WORN);
}

/** The pierced parapet at the foot of the roof. */
function parapets(out, detail) {
  const y = EAVE - 0.1,
    Y = 31.9;
  const run = (F, a, b, d = 0.12) => {
    if (detail < 3) return fbox(out, 'trim', F, a, b, y, Y, d - 0.35, d, PALE, { bottom: true });
    fbox(out, 'trim', F, a, b, y - 0.15, y + 0.3, d - 0.4, d + 0.25, WORN, { bottom: true });
    fbox(out, 'trim', F, a, b, Y - 0.22, Y, d - 0.36, d + 0.05, PALE, { bottom: true });
    const n = Math.max(1, Math.round((b - a) / 0.62));
    for (let i = 0; i <= n; i++) {
      const u = a + 0.1 + ((b - a - 0.2) * i) / n;
      flat(out, 'trim', F, u - 0.09, u + 0.09, y + 0.3, Y - 0.22, d - 0.03, PALE);
      quad4(
        out,
        'trim',
        F.P(u + 0.09, y + 0.3, d - 0.27),
        F.P(u - 0.09, y + 0.3, d - 0.27),
        F.P(u - 0.09, Y - 0.22, d - 0.27),
        F.P(u + 0.09, Y - 0.22, d - 0.27),
        PALE,
      );
      if (i === n) continue;
      // A trefoil head between two bars, as a pair of slanting strips.
      const v = u + (b - a - 0.2) / n,
        m = (u + v) / 2;
      strip(out, 'trim', F, [u + 0.05, Y - 0.62], [m, Y - 0.26], d - 0.06, 0.13, PALE);
      strip(out, 'trim', F, [m, Y - 0.26], [v - 0.05, Y - 0.62], d - 0.06, 0.13, PALE);
    }
  };
  for (const s of [-1, 1]) {
    const F = facade([0, s * HALF], [s, 0]);
    run(F, Math.min(s * -11.6, s * 13.4), Math.max(s * -11.6, s * 13.4));
    for (const [a, b] of [
      [APSE[0], APSE[1]],
      [APSE[1], APSE[2]],
    ]) {
      const p = [a[0], s * a[1]],
        q = [b[0], s * b[1]];
      const G = s > 0 ? wallFace(p, q) : wallFace(q, p);
      run(G, -0.05, G.length + 0.05);
    }
  }
  run(facade([APSE[2][0], 0], [0, -1]), -1.85, 1.85);
}

/** The oratory of Louis XI, built between two buttresses on the south: door, small windows, balcony. */
function oratory(out, detail) {
  const F = facade([7.53, HALF], [1, 0]),
    d = 2.35,
    w = 3.35;
  fbox(out, 'stone', F, -w, w, -1.2, 12, 0, d, LOWER);
  parapet(out, F, -w, w, 12, 13.2, d + 0.15, detail, WORN);
  if (detail < 2)
    return pane(
      out,
      'glass',
      F,
      arch({ half: 1.2, low: 0, spring: 3, rise: 1.8 }, 1),
      d + 0.12,
      DARK,
    );
  const door = arch({ half: 1.15, low: 0, spring: 3, rise: 1.7 }, detail === 3 ? 4 : 2);
  pane(out, 'glass', F, door, d + (detail === 3 ? 0.06 : 0.26), DARK);
  if (detail === 3)
    frame(
      out,
      F.P ? { ...F, P: (u, y, e = 0) => F.P(u, y, e + d) } : F,
      door,
      arch({ half: 1.5, low: 0, spring: 3, rise: 2.15 }, 4),
      0.25,
      WORN,
      3,
    );
  else pane(out, 'trim', F, arch({ half: 1.5, low: 0, spring: 3, rise: 2.15 }, 2), d + 0.13, WORN);
  for (const e of [-1, 1]) {
    strip(
      out,
      'trim',
      F,
      e < 0 ? [-1.75, 3] : [0, 8.6],
      e < 0 ? [0, 8.6] : [1.75, 3],
      d + 0.38,
      0.28,
      PALE,
    );
    flat(out, 'glass', F, e * 1.9 - 0.42, e * 1.9 + 0.42, 8.9, 10.5, d + 0.14, DARK);
    if (detail === 3) {
      fbox(out, 'trim', F, e * 3.05 - 0.22, e * 3.05 + 0.22, 1.5, 7.6, d, d + 0.4, WORN, {
        bottom: true,
      });
      lathe(
        out,
        'trim',
        [F.P(e * 3.05, 0, d + 0.2)[0], F.P(e * 3.05, 0, d + 0.2)[2]],
        [
          [7.6, 0.4, 0.4],
          [9.7, 0, 0],
        ],
        4,
        WORN,
      );
    }
  }
  if (detail === 3) {
    fbox(out, 'trim', F, -w, w, 7.9, 8.15, d - 0.1, d + 0.2, WORN, { bottom: true });
    fbox(out, 'trim', F, -w, w, 11.75, 12.05, d - 0.1, d + 0.3, WORN, { bottom: true });
  }
}

// ------------------------------------------------------------------------------- the lead roof

function roof(out, detail) {
  const foot = [
    [FRONT + 0.4, 6.05],
    [10.9, 6.05],
    [13.3, 6.05],
    [16.35, 4.55],
    [18.1, 1.7],
  ];
  const y = EAVE + 0.15;
  const apex = [10.9, RIDGE, 0];
  const at = (s, [x, z]) => [x, y, s * z];
  const face = (points, s) => fan(out, 'lead', s > 0 ? points : points.slice().reverse(), LEAD);
  for (const s of [-1, 1]) {
    face([at(s, foot[0]), at(s, foot[1]), apex, [FRONT + 0.4, RIDGE, 0]], s);
    for (let i = 1; i < 4; i++) face([at(s, foot[i]), at(s, foot[i + 1]), apex], s);
    if (detail > 1) {
      const gap = detail === 3 ? 1.16 : 2.9;
      const roll = (a, b, w = 0.13) => beam(out, 'lead', a, b, w, w, ROLL);
      const lift = 0.03;
      for (let x = FRONT + 1.2; x < 10.8; x += gap) {
        if (detail === 3) roll([x, y, s * 6.05], [x, RIDGE, s * 0.02]);
        else {
          // A pale line on the slope: the roll as a flat strip.
          const p = [
            [x - 0.09, y, s * (6.05 + 0.12)],
            [x + 0.09, y, s * (6.05 + 0.12)],
            [x + 0.09, RIDGE, s * 0.12],
            [x - 0.09, RIDGE, s * 0.12],
          ];
          quad4(out, 'lead', ...(s > 0 ? p : p.reverse()), ROLL);
        }
      }
      for (let i = 1; i < 5; i++) roll(at(s, foot[i]), [10.9, RIDGE - 0.1, s * lift], 0.2);
      if (detail === 3) {
        for (let i = 1; i < 4; i++)
          for (const t of [0.33, 0.67]) {
            const [a, b] = [foot[i], foot[i + 1]];
            roll(
              at(s, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]),
              [10.9, RIDGE - 0.4, s * lift],
              0.1,
            );
          }
        // Seams across.
        for (const t of [0.27, 0.54, 0.8]) {
          const h = y + (RIDGE - y) * t,
            z = 6.05 * (1 - t) + 0.05;
          fbox(
            out,
            'lead',
            facade([0, s * z], [s, 0]),
            Math.min(s * -15, s * 10.9),
            Math.max(s * -15, s * 10.9),
            h - 0.04,
            h + 0.04,
            -0.2,
            0.05,
            ROLL,
            { bottom: true },
          );
        }
      }
    }
  }
  face([at(1, foot[4]), at(-1, foot[4]), apex], 1);
  if (detail === 1)
    fbox(
      out,
      'spire',
      facade([0, 0.1], [1, 0]),
      FRONT + 0.8,
      10.9,
      RIDGE - 0.2,
      RIDGE + 0.8,
      -0.2,
      0,
      IRON,
    );
  else {
    // The cresting: two rails and a row of leaves.
    const F = facade([0, 0.06], [1, 0]),
      B = facade([0, -0.06], [-1, 0]);
    fbox(out, 'spire', F, FRONT + 0.8, 10.9, RIDGE - 0.25, RIDGE + 0.28, -0.24, 0.12, IRON);
    fbox(out, 'spire', F, FRONT + 0.8, 10.9, RIDGE + 0.85, RIDGE + 0.95, -0.12, 0, IRON, {
      bottom: true,
    });
    const gap = detail === 3 ? 0.6 : 1.8;
    for (let x = FRONT + 1.1; x < 10.8; x += gap)
      for (const [G, s] of [
        [F, 1],
        [B, -1],
      ]) {
        const u = s * x,
          w = detail === 3 ? 0.17 : 0.4;
        pane(
          out,
          'spire',
          G,
          [
            [u - 0.05, RIDGE + 0.2],
            [u - w, RIDGE + 0.62],
            [u, RIDGE + (detail === 3 ? 1.45 : 1.3)],
            [u + w, RIDGE + 0.62],
            [u + 0.05, RIDGE + 0.2],
          ],
          0,
          IRON,
        );
      }
  }
  // The angel on the end of the ridge.
  const sides = pick(detail, 4, 4, 5, 8);
  if (detail === 1)
    return lathe(
      out,
      'spire',
      [10.9, 0],
      [
        [RIDGE - 0.6, 0.6, 0.6],
        [45.5, 0.4, 0.4],
        [49.8, 0.15, 0.15],
      ],
      4,
      BLACK,
    );
  lathe(
    out,
    'spire',
    [10.9, 0],
    [
      [RIDGE - 0.9, 0.9, 0.9],
      [43, 0.3, 0.3],
      [43.5, 0.6, 0.6],
      [43.9, 0.26, 0.26],
      [44.8, 0.24, 0.24],
      [45.2, 0.68, 0.68],
      [45.7, 0.62, 0.62],
      [45.8, 0.4, 0.4],
    ],
    sides,
    BLACK,
  );
  figure(out, [10.9, 45.8, 0], [1, 0], 3.1, detail, true);
  beam(out, 'spire', [11.45, 45.8, 0.55], [11.45, 49.6, 0.55], 0.1, 0.1, BLACK);
  if (detail === 3) beam(out, 'spire', [11.45, 49, 0.25], [11.45, 49, 0.85], 0.09, 0.09, BLACK);
}

/** A standing figure in lead, `h` tall, facing n; angels have wings. */
function figure(out, [x, y, z], n, h, detail, wings = false, color = BLACK) {
  const k = h / 3;
  lathe(
    out,
    'spire',
    [x, z],
    [
      [y, 0.42 * k, 0.42 * k],
      [y + 1.1 * k, 0.3 * k, 0.3 * k],
      [y + 2.05 * k, 0.4 * k, 0.4 * k],
      [y + 2.4 * k, 0.14 * k, 0.14 * k],
      [y + 2.55 * k, 0.2 * k, 0.2 * k],
      [y + 2.95 * k, 0.12 * k, 0.12 * k],
    ],
    detail === 3 ? 6 : 4,
    color,
  );
  if (!wings) return;
  const a = [n[1], -n[0]]; // to its side
  for (const s of [-1, 1]) {
    const p = (u, v, d) => [
      x + (a[0] * s * u - n[0] * d) * k,
      y + v * k,
      z + (a[1] * s * u - n[1] * d) * k,
    ];
    const q = [p(0.12, 2.2, 0.3), p(0.95, 2.75, 0.62), p(0.75, 1.5, 0.62), p(0.2, 0.55, 0.4)];
    fan(out, 'spire', q, color);
    fan(out, 'spire', q.map(([X, Y, Z]) => [X + n[0] * 0.05, Y, Z + n[1] * 0.05]).reverse(), color);
  }
}

// ------------------------------------------------------------------------------- the flèche

const EIGHTH = Math.PI / 8;
const oct = (y, a) => [y, a / Math.cos(EIGHTH), a / Math.cos(EIGHTH)];

function fleche(out, detail) {
  const c = FLECHE,
    spin = { rotation: EIGHTH };
  const side = (k) => {
    const a = (k * Math.PI) / 4;
    return facade(c, [-Math.sin(a), Math.cos(a)]);
  };
  const corner = (k, r) => {
    const a = EIGHTH + (k * Math.PI) / 4;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  };
  // The drum astride the ridge.
  lathe(out, 'spire', c, [oct(36.6, 2.05), oct(43.6, 2.05)], 8, BLACK, spin);
  if (detail === 1) {
    lathe(out, 'spire', c, [oct(43.6, 2.3), oct(44.6, 2.3)], 8, IRON, spin);
    lathe(out, 'spire', c, [oct(44.6, 1.8), oct(53.4, 1.75)], 8, BLACK, spin);
    lathe(out, 'spire', c, [oct(53.4, 1.45), oct(57.5, 1.35)], 8, IRON, spin);
    lathe(out, 'spire', c, [oct(57.5, 1.15), oct(69.4, 0.3)], 8, CONE, { ...spin, capTop: false });
    for (let k = 0; k < 8; k += 1) {
      const [x, z] = corner(k, 2.35);
      lathe(
        out,
        'spire',
        [x, z],
        [
          [44.6, 0.3, 0.3],
          [55.8, 0, 0],
        ],
        4,
        IRON,
      );
      if (k % 2) continue;
      flat(out, 'glass', side(k), -0.45, 0.45, 45.4, 51.5, 1.93, DARK);
    }
    return lathe(
      out,
      'spire',
      c,
      [
        [69.2, 0.7, 0.7],
        [70.4, 0.5, 0.5],
        [70.8, 0.16, 0.16],
        [75, 0.1, 0.1],
      ],
      4,
      IRON,
    );
  }
  lathe(
    out,
    'spire',
    c,
    [oct(43.4, 2.0), oct(43.8, 2.55), oct(44.05, 2.55), oct(44.06, 2)],
    8,
    IRON,
    { ...spin, capTop: true },
  );
  for (let k = 0; k < 8; k++) {
    const F = side(k);
    // Apostles and evangelists on consoles round the drum.
    const [sx, sz] = [F.P(0, 0, 2.42)[0], F.P(0, 0, 2.42)[2]];
    if (detail === 3) {
      lathe(
        out,
        'spire',
        [sx, sz],
        [
          [38.6, 0.06, 0.06],
          [39.5, 0.42, 0.42],
        ],
        6,
        IRON,
      );
      figure(out, [sx, 39.5, sz], F.normal, 2.9, 3, false, rgb('5d6366'));
      ringOf(out, F, 0, 43, 0.34, 2.09, 8, 0.12, IRON, 'spire');
    } else if (k % 2 === 0)
      lathe(
        out,
        'spire',
        [sx, sz],
        [
          [39.3, 0.4, 0.4],
          [41.6, 0.36, 0.36],
          [42.5, 0.12, 0.12],
        ],
        4,
        rgb('5d6366'),
      );
    // The gallery's railing.
    const w = 2.5 * Math.tan(EIGHTH);
    fbox(out, 'spire', F, -w, w, 44.75, 44.9, 2.38, 2.5, IRON, { bottom: true });
    if (detail === 3)
      for (const u of [-0.66, 0, 0.66])
        for (const e of [-1, 1]) {
          strip(out, 'spire', F, [u - 0.33 * e, 44.05], [u + 0.33 * e, 44.76], 2.45, 0.09, IRON);
        }
    // First open storey: outer piers, inner posts, rails and pointed heads between them.
    const post = (r, y, Y, w1) => {
      const [x, z] = corner(k, r);
      beam(out, 'spire', [x, y, z], [x, Y, z], w1, w1, IRON);
      return [x, z];
    };
    const [ox, oz] = post(2.55, 44, 53.4, 0.3);
    lathe(
      out,
      'spire',
      [ox, oz],
      detail === 3
        ? [
            [53.4, 0.26, 0.26],
            [53.7, 0.26, 0.26],
            [55.6, 0.05, 0.05],
            [55.8, 0.2, 0.2],
            [56.1, 0, 0],
          ]
        : [
            [53.4, 0.3, 0.3],
            [56, 0, 0],
          ],
      4,
      IRON,
    );
    post(1.72, 44, 57.2, 0.26);
    const a = corner(k, 1.72),
      b = corner(k + 7, 1.72);
    const mid = (y, t) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
    for (const [y, h] of detail === 3
      ? [
          [46.9, 0.16],
          [49.2, 0.16],
          [53.2, 0.5],
          [54.6, 0.14],
        ]
      : [
          [47.6, 0.2],
          [53.2, 0.5],
        ])
      beam(out, 'spire', mid(y, 0), mid(y, 1), h, 0.14, IRON);
    const arched = (y, rise, w1) => {
      const pts = pointedArch(0.5, rise, detail === 3 ? 3 : 1).map(([u, v]) => mid(y + v, u + 0.5));
      beamPath(out, 'spire', pts, w1, w1, IRON);
    };
    arched(50.6, 1.7, 0.16);
    arched(55.4, 1.3, 0.16);
    if (detail === 3) {
      const o = corner(k, 2.55),
        i = corner(k, 1.72);
      beam(out, 'spire', [o[0], 50.4, o[1]], [i[0], 51.9, i[1]], 0.16, 0.2, IRON);
      beam(out, 'spire', [o[0], 47.2, o[1]], [i[0], 47.2, i[1]], 0.13, 0.13, IRON);
      beam(out, 'spire', mid(44.1, 0.5), mid(50.9, 0.5), 0.12, 0.12, IRON);
      // Gables over the upper openings and an angel at every corner.
      const G = side(k);
      const g = 1.68;
      tri(out, 'spire', G.P(-0.62, 56.5, g), G.P(0.62, 56.5, g), G.P(0, 58.7, g - 0.25), IRON);
      tri(
        out,
        'spire',
        G.P(0.62, 56.5, g - 0.1),
        G.P(-0.62, 56.5, g - 0.1),
        G.P(0, 58.7, g - 0.35),
        IRON,
      );
      disc(out, G, 0, 57.2, 0.2, g - 0.02, 6, 'spire', DARK);
      const p = corner(k, 1.72),
        n = [Math.cos(EIGHTH + (k * Math.PI) / 4), Math.sin(EIGHTH + (k * Math.PI) / 4)];
      figure(out, [p[0], 57.2, p[1]], n, 1.9, 3, true, IRON);
    } else {
      const p = corner(k, 1.65);
      lathe(
        out,
        'spire',
        p,
        [
          [57.2, 0.3, 0.3],
          [59.2, 0, 0],
        ],
        4,
        IRON,
      );
    }
  }
  // A dark core in the lower storey: the stair and bells seen through the piers.
  lathe(
    out,
    'spire',
    c,
    [
      [44, 0.55, 0.55],
      [53, 0.5, 0.5],
    ],
    6,
    BLACK,
  );
  lathe(out, 'spire', c, [oct(53, 1.62), oct(53.45, 1.72), oct(53.5, 1.6)], 8, IRON, {
    ...spin,
    capBottom: true,
  });
  lathe(out, 'spire', c, [oct(57, 1.6), oct(57.5, 1.62), oct(57.6, 1.2)], 8, IRON, {
    ...spin,
    capBottom: true,
  });
  // The spire proper, with gilt lilies between its crocketed edges.
  const low = 57.5,
    high = 69.4,
    r = (y) => 1.2 - ((y - low) * 0.9) / (high - low);
  lathe(out, 'spire', c, [oct(low, r(low)), oct(high, r(high))], 8, CONE, {
    ...spin,
    capTop: false,
  });
  for (let k = 0; k < 8; k++) {
    const F = side(k);
    if (detail === 3)
      for (let i = 0; i < 9; i++) {
        const y = 59 + i * 1.1,
          w = 0.1 + r(y) * 0.05;
        pane(
          out,
          'spire',
          F,
          [
            [-w, y],
            [0, y + 0.3],
            [w, y],
            [0, y - 0.24],
          ].map(([u, v]) => [u, v]),
          r(y) + 0.045,
          GILT,
        );
      }
    const a = corner(k, r(low) / Math.cos(EIGHTH)),
      b = corner(k, r(high) / Math.cos(EIGHTH));
    if (detail === 3) {
      beam(out, 'spire', [a[0], low, a[1]], [b[0], high, b[1]], 0.13, 0.13, IRON);
      for (let i = 1; i < 14; i++) {
        const y = low + ((high - low) * i) / 14;
        const [x, z] = corner(k, r(y) / Math.cos(EIGHTH) + 0.12);
        crocket(out, 'spire', [x, y, z], 0.15, IRON);
      }
    }
  }
  lathe(
    out,
    'spire',
    c,
    [
      [69.2, 0.3, 0.3],
      [69.5, 0.72, 0.72],
      [69.9, 0.7, 0.7],
      [70.1, 0.4, 0.4],
      [70.6, 0.5, 0.5],
      [70.9, 0.12, 0.12],
      [74.2, 0.06, 0.06],
    ],
    detail === 3 ? 8 : 5,
    IRON,
  );
  const [x, z] = c;
  beam(out, 'spire', [x, 72.9, z - 0.7], [x, 72.9, z + 0.7], 0.12, 0.12, IRON);
  if (detail === 3) {
    for (const [dy, dz] of [
      [0.45, 0.45],
      [-0.45, 0.45],
    ])
      beam(out, 'spire', [x, 72.9 - dy, z - dz], [x, 72.9 + dy, z + dz], 0.09, 0.09, GILT);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      beam(
        out,
        'spire',
        [x, 71, z],
        [x + 0.6 * Math.cos(a), 71.5, z + 0.6 * Math.sin(a)],
        0.07,
        0.07,
        GILT,
      );
    }
  }
  // The weathercock.
  const C = facade([x, z + 0.05], [1, 0]),
    B = facade([x, z - 0.05], [-1, 0]);
  const cock = [
    [-0.55, 74.65],
    [-0.5, 74.95],
    [-0.2, 74.6],
    [0.15, 74.6],
    [0.3, 75],
    [0.5, 74.75],
    [0.3, 74.35],
    [-0.05, 74.15],
    [-0.3, 74.3],
  ];
  for (const [G, s] of [
    [C, 1],
    [B, -1],
  ]) {
    const p = cock.map(([u, y]) => [s * u, y]);
    const m = [0, 74.45];
    for (let i = 0; i < p.length; i++) {
      const [q, w] = s > 0 ? [p[(i + 1) % p.length], p[i]] : [p[i], p[(i + 1) % p.length]];
      tri(out, 'spire', G.P(...m), G.P(...q), G.P(...w), VERDIGRIS);
    }
  }
}

// ------------------------------------------------------------------------------- the west front

function westFront(out, detail) {
  const at = 24.3; // the rose's middle
  abox(out, 'stone', [FRONT, -1.2, -HALF - 0.3], [FRONT + 2.6, 33, HALF + 0.3], STONE, {
    bottom: false,
  });
  const p = (u, y, d) => W.P(u, y, d);
  const half = 6.45,
    foot = 32.9,
    top = 43;
  tri(out, 'stone', p(-half, foot, 0), p(half, foot, 0), p(0, top, 0), STONE);
  tri(out, 'stone', p(half, foot, -0.7), p(-half, foot, -0.7), p(0, top, -0.7), STONE);
  for (const s of [-1, 1]) {
    if (detail === 1) {
      const q = [
        p(s * half, foot, 0.1),
        p(s * half, foot, -0.8),
        p(0, top + 0.1, -0.8),
        p(0, top + 0.1, 0.1),
      ];
      quad4(out, 'trim', ...(s > 0 ? q : q.reverse()), PALE);
      continue;
    }
    beam(out, 'trim', p(s * half, foot, -0.35), p(0, top + 0.15, -0.35), 0.36, 0.95, PALE);
    if (detail === 3)
      for (let k = 2; k < 13; k++)
        crocket(
          out,
          'trim',
          p(s * (half + 0.24) * (1 - k / 13), foot + 0.24 + ((top - foot) * k) / 13, -0.35),
          0.26,
          PALE,
        );
  }
  const n = pick(detail, 8, 12, 20, 36);
  disc(out, W, 0, at, 5.55, pick(detail, 0, 0.13, 0.13, 0.06), n, 'trim', PALE);
  disc(out, W, 0, at, 5.1, pick(detail, 0, 0.26, 0.26, 0.12), n, 'glass', GLASS);
  rose(out, at, detail);
  if (detail === 1) {
    disc(out, W, 0, 34.9, 1.7, 0.13, 8, 'glass', GLASS);
    fbox(out, 'trim', W, -6.4, 6.4, 31, 32.6, -0.2, 0.45, PALE, { bottom: true });
  } else {
    parapet(out, W, -5.9, 5.9, 31, 32.7, 0.55, detail, PALE);
    if (detail === 3) {
      fbox(out, 'trim', W, -5.9, 5.9, 30.4, 31, -0.1, 0.45, WORN, { bottom: true });
      ringOf(out, W, 0, at, 5.45, 0.3, 36, 0.34, PALE);
    }
    // The small rose of the gable and its quatrefoils.
    disc(out, W, 0, 34.9, 1.95, 0.13, detail === 3 ? 20 : 10, 'trim', PALE);
    disc(out, W, 0, 34.9, 1.65, 0.26, detail === 3 ? 20 : 10, 'glass', GLASS);
    if (detail === 3) {
      ringOf(out, W, 0, 34.9, 0.5, 0.33, 8, 0.14, PALE);
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        ringOf(
          out,
          W,
          1.08 * Math.cos(a),
          34.9 + 1.08 * Math.sin(a),
          0.53,
          0.33 + k * 0.008,
          8,
          0.12,
          PALE,
        );
      }
    }
    for (const [u, y, r] of [
      [0, 38.6, 0.42],
      [-3.4, 33.9, 0.36],
      [3.4, 33.9, 0.36],
    ])
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        disc(
          out,
          W,
          u + r * Math.cos(a),
          y + r * Math.sin(a),
          r * 0.95,
          0.13 + (detail === 3 ? k * 0.01 : 0),
          detail === 3 ? 8 : 5,
          'trim',
          SHADE,
        );
      }
    // Finial of the gable.
    const [x, , z] = p(0, 0, -0.35);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [top, 0.2, 0.2],
        [top + 0.9, 0.14, 0.14],
        [top + 1.1, 0.5, 0.5],
        [top + 1.4, 0.16, 0.16],
        [top + 1.7, 0.32, 0.32],
        [top + 2.2, 0, 0],
      ],
      4,
      PALE,
    );
  }
  for (const s of [-1, 1]) {
    // The flat buttress beside the rose and its shrine over the balustrade.
    const m = s * 6.45;
    fbox(out, 'stone', W, m - 0.62, m + 0.62, -1.2, 31.2, 0, 0.9, STONE);
    if (detail > 1) {
      fbox(out, 'trim', W, m - 0.75, m + 0.75, 30.8, 31.3, -0.1, 1.05, WORN, { bottom: true });
      fbox(out, 'trim', W, m - 0.5, m + 0.5, 31.3, 34, -0.2, 0.75, PALE);
      const [x, , z] = W.P(m, 0, 0.28);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [34, 0.7, 0.7],
          [36.6, 0, 0],
        ],
        4,
        PALE,
        { rotation: Math.PI / 4 },
      );
      if (detail === 3) {
        for (const u of [-0.22, 0.22])
          pane(
            out,
            'trim',
            W,
            arch({ u: m + u, half: 0.15, low: 31.6, spring: 33, rise: 0.4 }, 1),
            0.8,
            SHADE,
          );
        for (const y of [18.9, 26])
          fbox(out, 'trim', W, m - 0.68, m + 0.68, y, y + 0.22, 0, 1, WORN, { bottom: true });
      }
    }
    turret(out, s, detail);
    // The little gallery between gable and turret.
    if (detail > 1) {
      const a = Math.min(s * 3.5, s * 5.1),
        b = Math.max(s * 3.5, s * 5.1);
      fbox(out, 'trim', W, a, b, 37.6, 38.3, -0.55, -0.15, PALE, { bottom: true });
      for (const u of [4.35, 4.9])
        fbox(out, 'trim', W, s * u - 0.09, s * u + 0.09, 35, 37.6, -0.45, -0.25, PALE);
    }
  }
}

/** The flamboyant tracery of the great rose: flames in pairs round a small middle. */
function rose(out, y, detail) {
  if (detail === 1) {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 6;
      strip(
        out,
        'trim',
        W,
        [-5 * Math.cos(a), y - 5 * Math.sin(a)],
        [5 * Math.cos(a), y + 5 * Math.sin(a)],
        0.39,
        0.22,
        PALE,
      );
    }
    return;
  }
  const lift = detail === 3 ? 0.2 : 0.39,
    w = detail === 3 ? 0.14 : 0.2;
  const at = (a, r) => [r * Math.cos(a), y + r * Math.sin(a)];
  const line = (points, d, width) => {
    for (let i = 0; i + 1 < points.length; i++)
      strip(out, 'trim', W, points[i], points[i + 1], d, width, PALE);
  };
  const n = 12,
    step = (2 * Math.PI) / n;
  ringOf(out, W, 0, y, 0.85, lift + 0.02, detail === 3 ? 12 : 8, w, PALE);
  for (let k = 0; k < n; k++) {
    const a = k * step + step / 2;
    for (const s of [-1, 1]) {
      // A flame between two ribs: out from the middle, swelling, and in again at the rim.
      const bend =
        detail === 3
          ? [
              [0, 0.9],
              [0.17, 1.55],
              [0.24, 2.3],
              [0.16, 3.1],
              [0, 3.75],
            ]
          : [
              [0, 0.9],
              [0.24, 2.2],
              [0, 3.75],
            ];
      line(
        bend.map(([b, r]) => at(a + s * b, r)),
        lift,
        w,
      );
      if (detail === 3) {
        line(
          [
            [0.24, 2.3],
            [0.262, 3.1],
            [0.19, 3.95],
            [0.06, 4.5],
            [0, 5.05],
          ].map(([b, r]) => at(a + s * b, r)),
          lift,
          w,
        );
        line(
          [
            [0.19, 3.95],
            [0.25, 4.5],
            [0.262, 5.05],
          ].map(([b, r]) => at(a + s * b, r)),
          lift,
          0.1,
        );
      } else
        line(
          [
            [0.262, 2.6],
            [0.12, 4.3],
            [0, 5.05],
          ].map(([b, r]) => at(a + s * b, r)),
          lift,
          w,
        );
    }
    if (detail === 3) {
      line([at(a, 3.75), at(a, 4.5)], lift - 0.01, 0.1);
      line([at(a, 1.5), at(a, 2.4)], lift - 0.01, 0.1);
    }
  }
  if (detail === 3)
    // The corners of the square round it.
    for (const s of [-1, 1])
      for (const e of [-1, 1]) {
        const [u, v] = [s * 4.75, y + e * 4.85];
        if (e < 0) continue;
        ringOf(out, W, u, v, 0.62, 0.16, 8, 0.14, PALE);
        ringOf(out, W, u - s * 1.35, v + 0.35, 0.32, 0.16, 6, 0.12, PALE);
        ringOf(out, W, u + s * 0.32, v - 1.35, 0.32, 0.16, 6, 0.12, PALE);
      }
}

/** One of the two stair turrets: an octagon in two stages under a crocketed stone spire with a crown. */
function turret(out, s, detail) {
  const c = [-13.6, s * 6.2],
    spin = { rotation: EIGHTH };
  lathe(out, 'stone', c, [oct(-1.2, 1.95), oct(31.2, 1.95)], 8, STONE, spin);
  lathe(out, 'stone', c, [oct(31.2, 1.6), oct(38.6, 1.6)], 8, STONE, spin);
  if (detail === 1) {
    lathe(
      out,
      'trim',
      c,
      [oct(38.6, 1.75), oct(41.4, 0.75), oct(42.2, 0.95), oct(42.8, 0.5), [47, 0, 0]],
      6,
      PALE,
      spin,
    );
    return;
  }
  const band = (y, a, color = WORN) =>
    lathe(
      out,
      'trim',
      c,
      [oct(y - 0.25, a - 0.05), oct(y, a + 0.24), oct(y + 0.3, a + 0.24), oct(y + 0.4, a - 0.05)],
      8,
      color,
      { ...spin, capTop: false },
    );
  band(31, 1.95);
  band(34.7, 1.6);
  band(38.4, 1.6);
  if (detail === 3) for (const y of [8.4, 17.6, 24.6]) band(y, 1.95);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4,
      F = facade(c, [-Math.sin(a), Math.cos(a)]);
    pane(
      out,
      'trim',
      F,
      arch({ half: 0.34, low: 35.4, spring: 37, rise: 0.7 }, 1),
      detail === 3 ? 1.66 : 1.73,
      SHADE,
    );
    if (detail === 3) {
      // Eight gablets under the spire.
      tri(out, 'trim', F.P(-0.66, 38.6, 1.72), F.P(0.66, 38.6, 1.72), F.P(0, 40.3, 1.4), PALE);
      tri(out, 'trim', F.P(0.66, 38.6, 1.6), F.P(-0.66, 38.6, 1.6), F.P(0, 40.3, 1.3), PALE);
      flat(out, 'glass', F, -0.09, 0.09, 20.5, 22.3, 2.01, DARK);
      flat(out, 'glass', F, -0.09, 0.09, 26.6, 28.4, 2.01, DARK);
    }
    const e = a + EIGHTH;
    const at = (r) => [c[0] + r * Math.cos(e), c[1] + r * Math.sin(e)];
    if (detail === 3) {
      for (const [y, r] of [
        [39.5, 1.36],
        [40.2, 1.16],
        [40.9, 0.96],
        [43.5, 0.5],
        [44.2, 0.4],
        [44.9, 0.32],
      ]) {
        const [x, z] = at(r + 0.1);
        crocket(out, 'trim', [x, y, z], y > 43 ? 0.17 : 0.22, PALE);
      }
      // The crown of thorns round each spire.
      const [x, z] = at(1.12);
      lathe(
        out,
        'trim',
        [x, z],
        [
          [41.7, 0.16, 0.16],
          [42.6, 0.1, 0.1],
          [43, 0, 0],
        ],
        4,
        WORN,
      );
    }
  }
  lathe(
    out,
    'trim',
    c,
    [
      oct(38.7, 1.5),
      oct(41.4, 0.82),
      oct(41.5, 1.1),
      oct(42.1, 1.1),
      oct(42.3, 0.62),
      oct(45.3, 0.2),
      oct(45.45, 0.46),
      oct(45.7, 0.42),
      oct(45.85, 0.14),
      [47, 0, 0],
    ],
    detail === 3 ? 8 : 6,
    PALE,
    spin,
  );
}

/** The porch before the front: two vaulted storeys open on three sides, a terrace on top. */
function porch(out, detail) {
  const P = facade([PORCH_X, 0], [0, 1]);
  const floor = 7.4,
    roofY = 17.5,
    wide = 6.7;
  const storeys = [
    {
      y: -1.2,
      Y: floor,
      low: 0,
      big: { half: 2.55, spring: 3.3, rise: 3.1 },
      small: { half: 0.72, spring: 4.4, rise: 1.5 },
      color: PORCH,
    },
    {
      y: floor,
      Y: roofY,
      low: floor + 0.4,
      big: { half: 2.55, spring: 13.2, rise: 2.9 },
      small: { half: 0.72, spring: 14.9, rise: 1.4 },
      color: PORCH,
    },
  ];
  if (detail === 1) {
    abox(out, 'stone', [PORCH_X, -1.2, -wide], [FRONT, roofY + 1.3, wide], PORCH, {
      bottom: false,
    });
    for (const { low, big, small } of storeys)
      for (const [u, a] of [
        [0, big],
        [-4.55, small],
        [4.55, small],
      ])
        pane(out, 'glass', P, arch({ u, low, ...a }, 1), 0.13, DARK);
    const S = facade([(PORCH_X + FRONT) / 2, wide], [1, 0]);
    for (const { low, small } of storeys)
      pane(
        out,
        'glass',
        S,
        arch({ low, half: 1.15, spring: small.spring - 0.6, rise: 2 }, 1),
        0.13,
        DARK,
      );
  } else {
    const steps = pick(detail, 1, 1, 2, 5);
    // A wall with its thickness: both faces and the reveal of every opening.
    const wall = (F, panels, y, Y, thick, color) => {
      const back = { P: (u, h, d = 0) => F.P(-u, h, -d) };
      for (const { from, to, u, low, half, spring, rise } of panels) {
        const hole = arch({ u, half, low, spring, rise }, steps);
        pierced(out, 'stone', F, [from, to], [y, Y], hole, 0, color);
        const flip = arch({ u: -u, half, low, spring, rise }, steps);
        pierced(out, 'stone', back, [-to, -from], [y, Y], flip, thick, color);
        reveal(out, 'trim', F, hole, hole, 0, -thick, WORN);
        if (detail === 3) {
          const o = arch({ u, half: half + 0.24, low, spring, rise: rise + 0.3 }, steps);
          frame(out, F, hole, o, 0.14, PALE, 3);
        }
      }
    };
    for (const { y, Y, low, big, small, color } of storeys) {
      wall(
        P,
        [
          { from: -wide, to: -3.4, u: -4.55, low, ...small },
          { from: -3.4, to: 3.4, u: 0, low, ...big },
          { from: 3.4, to: wide, u: 4.55, low, ...small },
        ],
        y,
        Y,
        0.9,
        color,
      );
      for (const s of [-1, 1]) {
        const S = facade([(PORCH_X + 0.9 + FRONT) / 2, s * wide], [s, 0]);
        const l = (FRONT - PORCH_X - 0.9) / 2;
        wall(
          S,
          [{ from: -l, to: l, u: 0, low, half: 1.2, spring: small.spring - 0.7, rise: 2.1 }],
          y,
          Y,
          0.8,
          color,
        );
      }
      // Balustrade of the upper gallery.
      if (low > 1) {
        parapet(out, P, -2.55, 2.55, low, low + 1.1, -0.3, detail, PALE);
        for (const s of [-1, 1])
          parapet(out, P, s * 4.55 - 0.72, s * 4.55 + 0.72, low, low + 1.1, -0.3, 2, PALE);
        parapet(
          out,
          facade([(PORCH_X + 0.9 + FRONT) / 2, wide], [1, 0]),
          -1.2,
          1.2,
          low,
          low + 1.1,
          -0.25,
          2,
          PALE,
        );
      }
    }
    abox(
      out,
      'stone',
      [PORCH_X + 0.05, floor - 0.6, -wide + 0.05],
      [FRONT + 0.1, floor + 0.38, wide - 0.05],
      SHADE,
    );
    abox(
      out,
      'stone',
      [PORCH_X - 0.02, roofY - 0.5, -wide - 0.02],
      [FRONT + 0.1, roofY + 0.05, wide + 0.02],
      PORCH,
    );
    fbox(out, 'trim', P, -wide - 0.2, wide + 0.2, floor + 0.1, floor + 0.45, -0.1, 0.25, WORN, {
      bottom: true,
    });
    fbox(out, 'trim', P, -wide - 0.2, wide + 0.2, roofY - 0.25, roofY + 0.12, -0.2, 0.3, WORN, {
      bottom: true,
    });
    portal(out, 0, 3.4, 2.2, detail);
    portal(out, floor + 0.38, 3.3, 2.3, detail);
  }
  // Buttresses of the porch with their small spires, and the terrace's balustrade.
  const pier = (F, u, w, d) => {
    if (detail === 1) {
      fbox(out, 'stone', F, u - w, u + w, -1.2, roofY + 0.4, 0, d, PORCH);
      const [x, , z] = F.P(u, 0, d / 2);
      return lathe(
        out,
        'trim',
        [x, z],
        [
          [roofY + 0.4, w * 1.4, w * 1.4],
          [22, 0, 0],
        ],
        4,
        WORN,
        { rotation: Math.PI / 4 },
      );
    }
    fbox(out, 'stone', F, u - w, u + w, -1.2, 7.7, -0.2, d + 0.25, PORCH);
    fbox(out, 'stone', F, u - w * 0.92, u + w * 0.92, 7.7, roofY + 0.3, -0.2, d, PORCH);
    quad4(
      out,
      'trim',
      F.P(u - w, 7.7, d + 0.25),
      F.P(u + w, 7.7, d + 0.25),
      F.P(u + w, 8.4, d),
      F.P(u - w, 8.4, d),
      WORN,
    );
    if (detail === 3)
      for (const y of [2.6, 13.6])
        fbox(
          out,
          'trim',
          F,
          u - w - 0.05,
          u + w + 0.05,
          y,
          y + 0.22,
          0,
          d + (y < 7 ? 0.33 : 0.09),
          WORN,
          { bottom: true },
        );
    const [x, , z] = F.P(u, 0, d / 2);
    fbox(out, 'trim', F, u - w, u + w, roofY + 0.3, roofY + 1.6, 0, d, PALE);
    lathe(
      out,
      'trim',
      [x, z],
      detail === 3
        ? [
            [roofY + 1.6, w * 1.35, w * 1.35],
            [21.6, 0.08, 0.08],
            [21.75, 0.24, 0.24],
            [22.2, 0, 0],
          ]
        : [
            [roofY + 1.6, w * 1.35, w * 1.35],
            [22, 0, 0],
          ],
      4,
      WORN,
      { rotation: Math.PI / 4 },
    );
    if (detail === 3)
      for (let k = 0; k < 4; k++)
        for (const t of [0.3, 0.6]) {
          const a = Math.PI / 4 + (k * Math.PI) / 2,
            r = w * 1.35 * (1 - t) + 0.06;
          crocket(
            out,
            'trim',
            [x + r * Math.cos(a), roofY + 1.6 + 2.5 * t, z + r * Math.sin(a)],
            0.13,
            WORN,
          );
        }
  };
  for (const s of [-1, 1]) {
    pier(P, s * 6.1, 0.55, 1.3);
    pier(P, s * 3.4, 0.38, 1.25);
    pier(facade([PORCH_X + 0.6, s * wide], [s, 0]), 0, 0.5, 1.15);
    if (detail > 1)
      parapet(
        out,
        facade([(PORCH_X + FRONT) / 2, s * wide], [s, 0]),
        -2.4,
        2.4,
        roofY + 0.05,
        roofY + 1.3,
        0.05,
        detail,
        PALE,
      );
  }
  if (detail > 1) parapet(out, P, -wide, wide, roofY + 0.05, roofY + 1.3, 0.12, detail, PALE);
}

/** A portal in the shade of the porch: receding orders, a carved tympanum, two doors and a statue. */
function portal(out, y, spring, half, detail) {
  const F = W;
  const top = y + spring;
  const steps = pick(detail, 1, 1, 2, 5);
  const orders = detail === 3 ? 4 : 1;
  for (let i = 0; i < orders; i++) {
    const h = half - i * 0.24;
    pane(
      out,
      'trim',
      F,
      arch({ half: h, low: y, spring: top, rise: h * 1.15 }, steps),
      0.06 + i * 0.06,
      i % 2 ? SHADE : PORCH,
    );
  }
  const d = 0.06 + orders * 0.06 + (detail === 3 ? 0 : 0.08);
  const inner = half - orders * 0.24;
  pane(
    out,
    'trim',
    F,
    arch({ half: inner, low: top - 0.1, spring: top, rise: inner * 1.15 }, steps),
    d,
    PALE,
  );
  for (const s of [-1, 1])
    flat(
      out,
      'glass',
      F,
      Math.min(s * 0.16, s * (inner - 0.1)),
      Math.max(s * 0.16, s * (inner - 0.1)),
      y,
      top - 0.75,
      d + 0.02,
      DOOR,
    );
  flat(
    out,
    'trim',
    F,
    -inner,
    inner,
    top - 0.75,
    top - 0.05,
    d + (detail === 3 ? 0.05 : 0.12),
    WORN,
  );
  if (detail < 3) return;
  fbox(out, 'trim', F, -0.17, 0.17, y, top - 0.7, 0, 0.5, PALE);
  const statue = (u, h, r, e) => {
    const [x, , z] = F.P(u, 0, e);
    lathe(
      out,
      'trim',
      [x, z],
      [
        [h, r, r],
        [h + r * 3.6, r * 1.05, r * 1.05],
        [h + r * 4.4, r * 0.35, r * 0.35],
        [h + r * 4.8, r * 0.5, r * 0.5],
        [h + r * 5.8, r * 0.3, r * 0.3],
      ],
      6,
      STONE,
    );
  };
  statue(0, y + 0.8, 0.27, 0.72);
  // The group in the tympanum.
  for (const [u, r] of [
    [0, 0.24],
    [-0.62, 0.17],
    [0.62, 0.17],
  ])
    statue(u, top + 0.02, r, d + 0.1);
}

// ------------------------------------------------------------------------------- the levels

/** The skyline: the tall narrow body, its rows of dark windows and pinnacles, roof, turrets, flèche. */
function skyline(out) {
  const ring = outline(0.2);
  extrude(out, 'stone', ring, -1.2, EAVE, STONE, { top: false });
  for (const { F, u, half, low, spring, rise } of windows()) {
    pane(out, 'glass', F, arch({ u, half: half * 0.95, low, spring, rise }, 1), 0.32, GLASS);
    tri(out, 'trim', F.P(u - half, 27, 0.35), F.P(u + half, 27, 0.35), F.P(u, 32, 0.35), PALE);
  }
  for (const s of [-1, 1]) {
    for (const x of NAVE) {
      const F = toward([x, s * HALF], [0, s]);
      fbox(out, 'stone', F, -0.7, 0.7, -1.2, EAVE + 1, -0.4, 1.6, STONE);
      lathe(
        out,
        'trim',
        [x, s * (HALF + 0.9)],
        [
          [EAVE + 1, 0.9, 0.9],
          [36, 0, 0],
        ],
        4,
        PALE,
        { rotation: Math.PI / 4 },
      );
    }
    for (const [x, z] of APSE) {
      const n = Math.hypot(x - 11, z),
        N = [(x - 11) / n, (s * z) / n];
      const F = toward([x, s * z], N);
      fbox(out, 'stone', F, -0.7, 0.7, -1.2, EAVE + 1, -0.4, 1.6, STONE);
      lathe(
        out,
        'trim',
        [x + N[0] * 0.9, s * z + N[1] * 0.9],
        [
          [EAVE + 1, 0.9, 0.9],
          [36, 0, 0],
        ],
        4,
        PALE,
        { rotation: Math.PI / 4 },
      );
    }
    lathe(
      out,
      'stone',
      [-13.6, s * 6.2],
      [
        [-1.2, 2, 2],
        [38.6, 1.75, 1.75],
        [41.6, 0.9, 0.9],
        [47, 0, 0],
      ],
      6,
      STONE,
    );
    const face = (points) => fan(out, 'lead', s > 0 ? points : points.slice().reverse(), LEAD);
    const y = EAVE;
    face([
      [FRONT, y, s * 6.5],
      [10.9, y, s * 6.5],
      [10.9, RIDGE, 0],
      [FRONT, RIDGE, 0],
    ]);
    const foot = [
      [10.9, 6.5],
      [13.4, 6.5],
      [16.6, 4.9],
      [18.5, 1.85],
    ];
    for (let i = 0; i < 3; i++)
      face([
        [foot[i][0], y, s * foot[i][1]],
        [foot[i + 1][0], y, s * foot[i + 1][1]],
        [10.9, RIDGE, 0],
      ]);
  }
  tri(out, 'lead', [18.5, EAVE, 1.85], [18.5, EAVE, -1.85], [10.9, RIDGE, 0], LEAD);
  abox(out, 'stone', [FRONT, -1.2, -6.5], [FRONT + 2.5, 32.8, 6.5], STONE, { bottom: false });
  tri(out, 'stone', W.P(-6.4, 32.8, 0), W.P(6.4, 32.8, 0), W.P(0, 43, 0), STONE);
  tri(out, 'stone', W.P(6.4, 32.8, -0.6), W.P(-6.4, 32.8, -0.6), W.P(0, 43, -0.6), STONE);
  disc(out, W, 0, 24.3, 5.2, 0.3, 8, 'glass', GLASS);
  abox(out, 'stone', [PORCH_X - 0.8, -1.2, -6.9], [FRONT, 18.8, 6.9], PORCH, { bottom: false });
  const P = facade([PORCH_X - 0.8, 0], [0, 1]);
  for (const [low, spring] of [
    [0, 3.4],
    [7.8, 13.2],
  ]) {
    pane(out, 'glass', P, arch({ low, half: 2.5, spring, rise: 3 }, 1), 0.3, DARK);
    for (const u of [-4.7, 4.7])
      pane(
        out,
        'glass',
        P,
        arch({ u, low, half: 0.8, spring: spring + 1, rise: 1.5 }, 1),
        0.3,
        DARK,
      );
  }
  lathe(
    out,
    'spire',
    FLECHE,
    [
      [36.5, 2.3, 2.3],
      [44.6, 2.5, 2.5],
      [53.5, 2.2, 2.2],
      [57.5, 1.4, 1.4],
      [69.4, 0.45, 0.45],
      [75, 0, 0],
    ],
    6,
    IRON,
  );
  lathe(
    out,
    'spire',
    [10.9, 0],
    [
      [RIDGE - 0.6, 0.7, 0.7],
      [49.8, 0, 0],
    ],
    4,
    BLACK,
  );
}

function build(out, detail) {
  body(out, detail);
  roof(out, detail);
  fleche(out, detail);
  westFront(out, detail);
  porch(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'lead', 'trim', 'spire', 'glass'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
