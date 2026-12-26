/**
 * Surat Castle on the Tapi: four round battered bastions, thick lime-plastered curtain walls with
 * string courses, a half-round turret on the river side, an arched east gate, and gabled ranges
 * with red roofs round a courtyard with a small garden.
 *
 * +X is east and +Z south. Bastions stand on the circles mapped in OpenStreetMap; the walls and
 * the buildings between them come from the public-domain "Plan of the Castle of Surat", laid over
 * those circles. Heights come from published facts and open photographs. See
 * reference-rights/open-review.md.
 */
import {
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  walls: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.88 },
  paving: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', metallic: 0.08, roughness: 0.68 },
  openings: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0, roughness: 0.8 },
};

const PLASTER = rgb('dccfb2');
const WEATHERED = rgb('c9b896');
const STRING = rgb('b3a081');
const WHITE = rgb('e9e4d6');
const PARAPET = rgb('d3c5a7');
const DARK = rgb('3b352e');
const WOOD = rgb('6a4a35');
const RED = rgb('9a4b3b');
const RIDGE = rgb('7e3b2f');
const PAVING = rgb('b3a68f');
const LAWN = rgb('75874f');
const WATER = rgb('5d7f84');

const TAU = Math.PI * 2;
const FOOT = -8;
const WALL_TOP = 10.6;
const COURT = 3;
const at = ([e, n], y) => [e, y, -n];

// Centre, radius at the level of the street, top, and the heights of the two string courses.
const BASTIONS = [
  {
    name: 'southeast',
    c: [37.4, -34.3],
    r: 10.5,
    top: 12.2,
    strings: [6.8, 10.5],
    windows: 8,
    phase: 0.2,
  },
  {
    name: 'northeast',
    c: [24.4, 41.7],
    r: 9.6,
    top: 12.2,
    strings: [6.8, 10.5],
    windows: 7,
    phase: 0.35,
  },
  {
    name: 'southwest',
    c: [-29.7, -41.2],
    r: 10.5,
    top: 14.6,
    strings: [5.6, 10],
    windows: 8,
    phase: 0.1,
  },
  { name: 'river', c: [-39, 3.8], r: 8.6, top: 12.2, strings: [4.8, 7.6], windows: 9, phase: 0.15 },
];

/** Radius of a bastion at a height: a steady batter below the lower string, less above it. */
const radius = (b, y) =>
  y < b.strings[0] ? b.r - 0.08 * y : b.r - 0.08 * b.strings[0] - 0.03 * (y - b.strings[0]);

function bastion(out, b, detail) {
  const n = [10, 18, 36][detail];
  const P = (i, r, y) =>
    at([b.c[0] + Math.cos((i / n) * TAU) * r, b.c[1] + Math.sin((i / n) * TAU) * r], y);
  const [s0, s1] = b.strings;
  const rings = detail > 0 ? [FOOT, s0, s1, b.top] : [FOOT, s0, b.top];
  for (let j = 0; j + 1 < rings.length; j++) {
    const [y0, y1] = [rings[j], rings[j + 1]];
    for (let i = 0; i < n; i++)
      quad4(
        out,
        'walls',
        P(i, radius(b, y0), y0),
        P(i + 1, radius(b, y0), y0),
        P(i + 1, radius(b, y1), y1),
        P(i, radius(b, y1), y1),
        j ? PLASTER : WEATHERED,
      );
  }
  const rt = radius(b, b.top);
  if (detail < 1) {
    fan(
      out,
      'paving',
      Array.from({ length: n }, (_, i) => P(i, rt, b.top)),
      PAVING,
    );
    return;
  }
  // Parapet with its inner face, and the platform behind it.
  const deck = b.top - 1.35;
  for (let i = 0; i < n; i++) {
    quad4(
      out,
      'walls',
      P(i, rt, b.top),
      P(i + 1, rt, b.top),
      P(i + 1, rt - 1.1, b.top),
      P(i, rt - 1.1, b.top),
      PARAPET,
    );
    quad4(
      out,
      'walls',
      P(i + 1, rt - 1.1, deck),
      P(i, rt - 1.1, deck),
      P(i, rt - 1.1, b.top),
      P(i + 1, rt - 1.1, b.top),
      PLASTER,
    );
  }
  fan(
    out,
    'paving',
    Array.from({ length: n }, (_, i) => P(i, rt - 1.1, deck)),
    PAVING,
  );
  if (detail < 2) return;
  for (const y of [s0, s1, b.top - 0.24]) {
    const r = radius(b, y);
    const [h, d] = y > s1 ? [0.24, 0.14] : [0.34, 0.26];
    for (let i = 0; i < n; i++) {
      quad4(
        out,
        'walls',
        P(i, r + d, y),
        P(i + 1, r + d, y),
        P(i + 1, r + d, y + h),
        P(i, r + d, y + h),
        STRING,
      );
      quad4(
        out,
        'walls',
        P(i, r + d, y + h),
        P(i + 1, r + d, y + h),
        P(i + 1, r - 0.1, y + h),
        P(i, r - 0.1, y + h),
        STRING,
      );
      quad4(
        out,
        'walls',
        P(i + 1, r + d, y),
        P(i, r + d, y),
        P(i, r - 0.1, y),
        P(i + 1, r - 0.1, y),
        STRING,
      );
    }
  }
  // Framed windows between the string courses and loopholes in the parapet zone.
  const hole = (a, y0, w, h, frame) => {
    const c = [b.c[0] + Math.cos(a) * radius(b, y0 + h), b.c[1] + Math.sin(a) * radius(b, y0 + h)];
    const t = [-Math.sin(a), Math.cos(a)];
    const spot = (u, d, y) =>
      at([c[0] + t[0] * u + Math.cos(a) * d, c[1] + t[1] * u + Math.sin(a) * d], y);
    // Just clear of the batter, so that openings lie in the wall and do not stand out as boxes.
    const sill = 0.04 + 0.03 * (frame ? h + 0.44 : h);
    const box = (u0, u1, y0b, y1b, d, slot, color) => {
      const [p, q] = [spot(u0, d, 0), spot(u1, d, 0)];
      const F = wallFace([p[0], p[2]], [q[0], q[2]]);
      fbox(out, slot, F, 0, F.length, y0b, y1b, -0.9, 0, color, { bottom: true });
    };
    if (frame) box(-w / 2 - 0.22, w / 2 + 0.22, y0 - 0.22, y0 + h + 0.22, sill, 'walls', WHITE);
    box(-w / 2, w / 2, y0, y0 + h, frame ? sill + 0.04 : sill, 'openings', DARK);
  };
  const middle = (s0 + s1) / 2;
  for (let i = 0; i < b.windows; i++) {
    const a = b.phase + (i / b.windows) * TAU;
    hole(a, middle - 0.5, 1.15, 1.35, true);
    if (b.top - s1 > 3) hole(a + 0.3, s1 + 1.6, 0.9, 1.2, false);
  }
}

// Outer edges of the curtain walls, counterclockwise.
const halfRound = Array.from({ length: 7 }, (_, i) => {
  const a = ((78 + i * 34) * Math.PI) / 180;
  return [-38.4 + Math.cos(a) * 6, -22.7 + Math.sin(a) * 6];
});
const WALLS = [
  {
    line: [
      [-22, -38.3],
      [29, -38.5],
    ],
  },
  {
    line: [
      [38, -27],
      [34.9, 9.7],
      [39.6, 13.1],
      [38, 26.4],
      [35.4, 28.2],
    ],
  },
  {
    line: [
      [34.3, 35.2],
      [30, 38],
    ],
  },
  {
    line: [
      [17, 42.7],
      [-16.4, 15.6],
      [-33, 6.5],
    ],
  },
  { line: [[-35.8, 0], [-37.2, -16.6], ...halfRound, [-38.9, -28.9], [-33, -34.5]], round: true },
];
const THICK = 4.1;

/** Offset of a polyline to its left, mitred at the bends. */
function inward(line, d) {
  return line.map((p, i) => {
    const dirs = [];
    if (i > 0) dirs.push([p[0] - line[i - 1][0], p[1] - line[i - 1][1]]);
    if (i + 1 < line.length) dirs.push([line[i + 1][0] - p[0], line[i + 1][1] - p[1]]);
    const m = dirs.map(([x, y]) => [-y / Math.hypot(x, y), x / Math.hypot(x, y)]);
    if (m.length < 2) return [p[0] + m[0][0] * d, p[1] + m[0][1] * d];
    const k = d / Math.max(0.6, 1 + m[0][0] * m[1][0] + m[0][1] * m[1][1]);
    return [p[0] + (m[0][0] + m[1][0]) * k, p[1] + (m[0][1] + m[1][1]) * k];
  });
}

function curtain(out, { line, round }, detail) {
  const pts =
    round && detail < 2 ? line.filter((_, i) => i < 2 || i > line.length - 3 || i % 2 === 1) : line;
  const thick = round ? 2.6 : THICK;
  const back = inward(pts, thick);
  const lip = inward(pts, 0.95);
  const walk = WALL_TOP - 1.3;
  const n = pts.length;
  for (let i = 0; i + 1 < n; i++) {
    const [p, q, p2, q2, p1, q1] = [pts[i], pts[i + 1], back[i], back[i + 1], lip[i], lip[i + 1]];
    quad4(out, 'walls', at(p, FOOT), at(q, FOOT), at(q, 2.2), at(p, 2.2), WEATHERED);
    quad4(out, 'walls', at(p, 2.2), at(q, 2.2), at(q, WALL_TOP), at(p, WALL_TOP), PLASTER);
    if (detail < 1) {
      quad4(
        out,
        'paving',
        at(p, WALL_TOP),
        at(q, WALL_TOP),
        at(q2, WALL_TOP),
        at(p2, WALL_TOP),
        PAVING,
      );
      quad4(
        out,
        'walls',
        at(q2, COURT),
        at(p2, COURT),
        at(p2, WALL_TOP),
        at(q2, WALL_TOP),
        PLASTER,
      );
      continue;
    }
    quad4(
      out,
      'walls',
      at(p, WALL_TOP),
      at(q, WALL_TOP),
      at(q1, WALL_TOP),
      at(p1, WALL_TOP),
      PARAPET,
    );
    quad4(out, 'walls', at(q1, walk), at(p1, walk), at(p1, WALL_TOP), at(q1, WALL_TOP), PLASTER);
    quad4(out, 'paving', at(p1, walk), at(q1, walk), at(q2, walk), at(p2, walk), PAVING);
    quad4(
      out,
      'walls',
      at(q2, COURT - 0.5),
      at(p2, COURT - 0.5),
      at(p2, walk),
      at(q2, walk),
      PLASTER,
    );
    if (detail < 2) continue;
    const F = wallFace(
      at(p, 0).filter((_, k) => k !== 1),
      at(q, 0).filter((_, k) => k !== 1),
    );
    for (const [y, h, d] of [
      [6.8, 0.34, 0.24],
      [WALL_TOP - 0.24, 0.24, 0.12],
    ])
      fbox(out, 'walls', F, 0, F.length, y, y + h, -0.1, d, STRING, { bottom: true });
    if (round) continue;
    // Loopholes in the parapet and a row of small framed windows below the string course.
    const holes = Math.floor(F.length / 4.2);
    for (let k = 0; k < holes; k++) {
      const u = ((k + 0.5) / holes) * F.length;
      fbox(out, 'openings', F, u - 0.28, u + 0.28, 9, 9.75, -0.3, 0.05, DARK, { bottom: true });
    }
    const windows = Math.floor(F.length / 9);
    for (let k = 0; k < windows; k++) {
      const u = ((k + 0.5) / windows) * F.length;
      fbox(out, 'walls', F, u - 0.75, u + 0.75, 4.2, 5.9, -0.3, 0.1, WHITE, { bottom: true });
      fbox(out, 'openings', F, u - 0.52, u + 0.52, 4.42, 5.68, -0.3, 0.16, DARK, { bottom: true });
    }
  }
  // Platform over the half-round turret.
  if (round) {
    const y = detail < 1 ? WALL_TOP : walk;
    const edge = back.slice(1, -1);
    edge.forEach((p, i) =>
      tri(
        out,
        'paving',
        at([-37.4, -22.7], y),
        at(p, y),
        at(edge[(i + 1) % edge.length], y),
        PAVING,
      ),
    );
  }
  // Ends of the wall that stay open beside the gate.
  for (const [i, turn] of [
    [0, 1],
    [n - 1, -1],
  ]) {
    const [a, b] = turn > 0 ? [back[i], pts[i]] : [pts[i], back[i]];
    quad4(
      out,
      'walls',
      at(a, FOOT),
      at(b, FOOT),
      at(b, detail < 1 ? WALL_TOP : walk),
      at(a, detail < 1 ? WALL_TOP : walk),
      PLASTER,
    );
    if (detail > 0) {
      const [c, d] = turn > 0 ? [lip[i], pts[i]] : [pts[i], lip[i]];
      quad4(out, 'walls', at(c, walk), at(d, walk), at(d, WALL_TOP), at(c, WALL_TOP), PLASTER);
    }
  }
}

/** Pointed outline of an arched opening, from the left foot over the crown to the right foot. */
const pointed = (w, spring, top, steps = 5) => {
  const left = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    return [-w / 2 + (w / 2) * (1 - Math.sqrt(1 - t * t)), spring + (top - spring) * t];
  });
  return [
    [-w / 2, 0],
    ...left,
    ...left
      .slice(0, -1)
      .reverse()
      .map(([u, y]) => [-u, y]),
    [w / 2, 0],
  ];
};

function gate(out, detail) {
  // The gate block stands between the northeastern bastion and the jog of the eastern wall.
  const [a, b] = [at([36.6, 27.4], 0), at([35.4, 35.8], 0)];
  const F = wallFace([a[0], a[2]], [b[0], b[2]]);
  const L = F.length;
  const top = 11.4;
  const mid = L / 2;
  fbox(out, 'walls', F, 0, L, FOOT, top, -6, 0, WHITE, { bottom: false });
  if (detail < 1) return;
  const faces = (list, d, color, slot) => {
    // A fan from the middle of the foot, turned to the outside.
    for (let i = 0; i + 1 < list.length; i++)
      tri(
        out,
        slot,
        F.P(mid, 0.02, d),
        F.P(mid + list[i + 1][0], list[i + 1][1], d),
        F.P(mid + list[i][0], list[i][1], d),
        color,
      );
  };
  if (detail < 2) {
    faces(pointed(3.4, 3.6, 5.8, 3), 0.08, WOOD, 'openings');
    return;
  }
  // Raised frame with an arched recess, banded piers, cornice and a sign panel.
  const arch = pointed(3.4, 3.6, 5.8);
  const frame = pointed(4.4, 3.7, 6.5);
  faces(arch, 0.12, WOOD, 'openings');
  for (let i = 0; i + 1 < arch.length; i++) {
    const [p, q, r, s] = [frame[i], frame[i + 1], arch[i + 1], arch[i]];
    const o = (v, d) => F.P(mid + v[0], v[1], d);
    quad4(out, 'walls', o(s, 0.45), o(r, 0.45), o(q, 0.45), o(p, 0.45), STRING);
    quad4(out, 'walls', o(p, 0.45), o(q, 0.45), o(q, -0.05), o(p, -0.05), STRING);
    quad4(out, 'walls', o(r, 0.45), o(s, 0.45), o(s, -0.05), o(r, -0.05), STRING);
  }
  for (const u of [mid - 3.35, mid + 3.35])
    for (let k = 0; k < 8; k++)
      fbox(
        out,
        'walls',
        F,
        u - (k % 2 ? 0.52 : 0.66),
        u + (k % 2 ? 0.52 : 0.66),
        k * 1.1,
        (k + 1) * 1.1,
        -0.1,
        k % 2 ? 0.34 : 0.46,
        k % 2 ? PARAPET : WHITE,
        { bottom: true },
      );
  fbox(out, 'walls', F, 0, L, 8.8, 9.25, -0.1, 0.6, STRING, { bottom: true });
  fbox(out, 'walls', F, 0, L, top - 0.35, top, -0.1, 0.3, STRING, { bottom: true });
  // Leaves of the door with rails.
  for (const y of [0.9, 2.2, 3.5])
    fbox(out, 'openings', F, mid - 1.6, mid + 1.6, y, y + 0.14, -0.1, 0.2, DARK, { bottom: true });
  fbox(out, 'openings', F, mid - 0.06, mid + 0.06, 0, 5.2, -0.1, 0.22, DARK);
}

/**
 * A gabled range: `a` to `b` is one long side with the building on its left.
 */
function range(out, { a, b, width, base, eave, ridge, doors = 4.2, arched = false }, detail) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const v = [-u[1], u[0]];
  const Q = (s, t, y) => at([a[0] + u[0] * s + v[0] * t, a[1] + u[1] * s + v[1] * t], y);
  const corners = [
    [0, 0],
    [l, 0],
    [l, width],
    [0, width],
  ];
  const low = base - 0.6;
  for (let i = 0; i < 4; i++) {
    const [p, q] = [corners[i], corners[(i + 1) % 4]];
    quad4(out, 'walls', Q(...p, low), Q(...q, low), Q(...q, eave), Q(...p, eave), WHITE);
  }
  tri(out, 'walls', Q(l, 0, eave), Q(l, width, eave), Q(l, width / 2, ridge), WHITE);
  tri(out, 'walls', Q(0, width, eave), Q(0, 0, eave), Q(0, width / 2, ridge), WHITE);
  // Red roof with eaves on all sides and a closed underside.
  const over = detail > 0 ? 0.7 : 0;
  const slope = (ridge - eave) / (width / 2);
  const drop = eave - over * slope + 0.06;
  const [r0, r1] = [Q(-over, width / 2, ridge + 0.06), Q(l + over, width / 2, ridge + 0.06)];
  quad4(out, 'roof', Q(-over, -over, drop), Q(l + over, -over, drop), r1, r0, RED);
  quad4(out, 'roof', Q(l + over, width + over, drop), Q(-over, width + over, drop), r0, r1, RED);
  if (detail < 1) return;
  const sink = ([x, y, z]) => [x, y - 0.16, z];
  for (const [p, q] of [
    [Q(-over, -over, drop), Q(l + over, -over, drop)],
    [Q(l + over, width + over, drop), Q(-over, width + over, drop)],
  ])
    quad4(out, 'roof', sink(p), sink(q), q, p, RIDGE);
  quad4(
    out,
    'roof',
    sink(r0),
    sink(r1),
    sink(Q(l + over, -over, drop)),
    sink(Q(-over, -over, drop)),
    RIDGE,
  );
  quad4(
    out,
    'roof',
    sink(r1),
    sink(r0),
    sink(Q(-over, width + over, drop)),
    sink(Q(l + over, width + over, drop)),
    RIDGE,
  );
  for (const [p, q] of [
    [r1, Q(l + over, -over, drop)],
    [Q(l + over, width + over, drop), r1],
    [r0, Q(-over, width + over, drop)],
    [Q(-over, -over, drop), r0],
  ])
    quad4(out, 'roof', sink(q), sink(p), p, q, RIDGE);
  if (detail < 2) return;
  for (let i = 0; i < 4; i++) {
    const [p, q] = [corners[i], corners[(i + 1) % 4]];
    const [A, B] = [Q(...p, 0), Q(...q, 0)];
    const F = wallFace([A[0], A[2]], [B[0], B[2]]);
    const count = Math.max(1, Math.floor(F.length / doors));
    for (let k = 0; k < count; k++) {
      const s = ((k + 0.5) / count) * F.length;
      const door = i === 0 && k % 3 === 1;
      const [y0, y1] = [base + (door ? 0 : 1.1), base + (door ? 2.7 : 2.8)];
      fbox(
        out,
        'walls',
        F,
        s - 0.85,
        s + 0.85,
        y0 - (door ? 0 : 0.2),
        y1 + 0.24,
        -0.2,
        0.08,
        STRING,
        { bottom: true },
      );
      fbox(out, 'openings', F, s - 0.62, s + 0.62, y0, y1, -0.2, 0.14, door ? WOOD : DARK, {
        bottom: true,
      });
      if (arched && eave - base > 6.4) {
        fbox(out, 'walls', F, s - 0.85, s + 0.85, base + 4.9, base + 7.1, -0.2, 0.08, STRING, {
          bottom: true,
        });
        fbox(out, 'openings', F, s - 0.62, s + 0.62, base + 5.1, base + 6.9, -0.2, 0.14, DARK, {
          bottom: true,
        });
      }
    }
  }
}

// Six buildings inside and beside the walls, from the old plan. `a` to `b` is the open side.
const RANGES = [
  // Two parallel ranges on the river side; their gables look over the wall.
  {
    a: [-17.6, -10.2],
    b: [-17.6, -3.4],
    turn: true,
    width: 16.4,
    base: COURT,
    eave: 11.6,
    ridge: 14.2,
  },
  {
    a: [-18.4, -23.6],
    b: [-18.2, -10.6],
    turn: true,
    width: 16.4,
    base: COURT,
    eave: 11.2,
    ridge: 14.4,
  },
  // The long range behind the northwestern wall.
  { a: [-23.4, -1.2], b: [-11.6, 5.4], width: 6.8, base: COURT, eave: 8.6, ridge: 10.3 },
  { a: [-8.8, 6.6], b: [13.4, 24.7], width: 7.4, base: COURT, eave: 8.6, ridge: 10.4 },
  // The hall in the south, two storeys high.
  {
    a: [13.8, -19.2],
    b: [-7.4, -20.4],
    flip: true,
    width: 11.6,
    base: COURT,
    eave: 11.4,
    ridge: 14.3,
    arched: true,
  },
  // The range behind the eastern wall and the guard room at the gate.
  { a: [20.4, 5.6], b: [24.6, -25.6], width: 8.4, base: COURT, eave: 7.6, ridge: 9.6 },
  { a: [20.2, 21.4], b: [19, 32.6], flip: true, width: 7.6, base: COURT, eave: 7.4, ridge: 9.2 },
  // The small pavilion with the main well, and the guard house outside the northwestern wall.
  { a: [2.4, 0.4], b: [3.2, 7.4], flip: true, width: 8.2, base: COURT, eave: 6.8, ridge: 8.6 },
  { a: [9.6, 43.6], b: [-13.8, 25.2], width: 3.8, base: -1.6, eave: 2.6, ridge: 3.5 },
];

/** Puts the building of a range on the left of a to b, whatever way round it is listed. */
function placed(item) {
  if (item.flip) return { ...item, a: item.b, b: item.a };
  if (!item.turn) return item;
  // Ridge across the listed side: take the long side at right angles to it.
  const l = Math.hypot(item.b[0] - item.a[0], item.b[1] - item.a[1]);
  const u = [(item.b[0] - item.a[0]) / l, (item.b[1] - item.a[1]) / l];
  const w = [-u[1], u[0]];
  return {
    ...item,
    a: [item.a[0] + w[0] * item.width, item.a[1] + w[1] * item.width],
    b: item.a,
    width: l,
  };
}

function court(out, detail) {
  // The floor ends inside the walls, all round.
  const ring = [
    [-35.9, -28.4],
    [-32, -33.6],
    [-22, -36.2],
    [29, -36.4],
    [35.9, -27],
    [32.9, 8.6],
    [37.4, 14],
    [36, 25.4],
    [33.4, 29],
    [33, 34.6],
    [28.4, 37],
    [18.2, 41],
    [-15.2, 14],
    [-32, 4.6],
    [-34.6, 0],
    [-35.9, -16.6],
    // Into the half-round turret.
    [-40.1, -18.4],
    [-42.2, -20.1],
    [-43, -22.7],
    [-42.2, -25.3],
    [-40.1, -27],
    [-37.4, -27.2],
  ];
  ring.forEach((p, i) =>
    tri(
      out,
      'paving',
      at([0, -8], COURT),
      at(p, COURT),
      at(ring[(i + 1) % ring.length], COURT),
      PAVING,
    ),
  );
  if (detail < 1) return;
  // Four lawns and the long basin of the garden, turned like the hall.
  const c = [1.9, -9.8];
  const u = [0.997, 0.075];
  const v = [-0.115, 0.993];
  const slab = (s0, s1, t0, t1, y, color, slot) =>
    quad4(
      out,
      slot,
      ...[
        [s0, t0],
        [s1, t0],
        [s1, t1],
        [s0, t1],
      ].map(([s, t]) => at([c[0] + u[0] * s + v[0] * t, c[1] + u[1] * s + v[1] * t], y)),
      color,
    );
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      slab(
        s < 0 ? -9.6 : 2.4,
        s < 0 ? -2.4 : 9.6,
        t < 0 ? -8 : 0.7,
        t < 0 ? -0.7 : 8,
        COURT + 0.1,
        LAWN,
        'paving',
      );
  if (detail > 1) {
    slab(-1, 1, -8, 8, COURT + 0.06, WHITE, 'paving');
    slab(-0.65, 0.65, -7.6, 7.6, COURT + 0.12, WATER, 'openings');
  }
}

function build(out, detail) {
  for (const b of BASTIONS) bastion(out, b, detail);
  for (const w of WALLS) curtain(out, w, detail);
  gate(out, detail);
  court(out, detail);
  RANGES.forEach((r, i) => {
    if (detail > 0 || i < 6) range(out, placed(r), detail);
  });
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
// The far level has no textures, joints or small windows. These factors, measured on rendered
// views of both levels, keep it as dark as the near ones.
const FAR = {
  walls: [0.63, 0.62, 0.6],
  paving: [0.74, 0.74, 0.71],
  roof: [0.55, 0.51, 0.51],
};
function farColors(out) {
  const tinted = (add) => (slot, ref, points, normal, uv, color) =>
    add.call(
      out,
      slot,
      ref,
      points,
      normal,
      uv,
      FAR[slot] ? color.map((v, i) => v * FAR[slot][i]) : color,
    );
  return {
    addQuad: tinted(out.addQuad),
    addTriangle: tinted(out.addTriangle),
    addConvexPolygon: tinted(out.addConvexPolygon),
  };
}
export const buildSkyline = (out) => build(farColors(out), 0);
