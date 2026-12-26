/**
 * The mosque of the two Niles as open photographs of 2012 to 2017 show it: a folded aluminum dome
 * on a round drum with narrow window slits, and beside it an open minaret of six ribs around a
 * winding stair.
 */
import {
  abox,
  lathe,
  quad4,
  rgb,
  spire,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  aluminium: { graph: 'metal_painted', slot: 'roof', metallic: 0.15, roughness: 0.55 },
  concrete: { graph: 'plaster_lime', slot: 'wall', metallic: 0, roughness: 0.88 },
  gold: { graph: 'metal_painted', slot: 'trim', metallic: 0.2, roughness: 0.42 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'window slits',
    slot: 'window',
    metallic: 0.1,
    roughness: 0.35,
  },
};
const panel = rgb('dcd6c8'),
  cream = rgb('d9ccb0'),
  paving = rgb('d3cbba'),
  ochre = rgb('bd9058'),
  white = rgb('e4e0d6'),
  dark = rgb('2f2b28'),
  brass = rgb('b8862f'),
  horn = rgb('3b3936');
const tint = (c, k) => c.map((v) => v * k);
const TAU = 2 * Math.PI,
  DEG = Math.PI / 180;
/** Point at a compass bearing (0 north, 90 east) around [x, z]: +x is east, +z is south. */
const at = (bearing, r, y, [x, z] = [0, 0]) => [
  x + r * Math.sin(bearing * DEG),
  y,
  z - r * Math.cos(bearing * DEG),
];

/** Dome: 24 folds, rings of [height, radius, fold depth] from the rim up to the crown. */
const FOLDS = 24,
  STEP = 360 / FOLDS,
  PHASE = 4.5,
  RINGS = [
    [9.4, 15.3, 0.32],
    [14.1, 13.05, 0.42],
    [17.1, 9.85, 0.36],
    [19.15, 6.3, 0.24],
  ],
  CROWN = [20.1, 1.35],
  RIM = RINGS[0][0];
/** Drum wall below the rim, terrace around it and how far both reach into the ground. */
const WALL_TOP = 14.9,
  WALL_FOOT = 14.35,
  TERRACE = 25,
  FLOOR = 0.45,
  FOOT = -3.6;

function dome(out, tier) {
  const every = tier === 0 ? 2 : 1,
    folds = FOLDS / every,
    step = 360 / folds;
  const rings = tier === 0 ? [RINGS[0], RINGS[1], RINGS[2]] : RINGS;
  // Ridge and valley change places from ring to ring, half a fold apart.
  const point = (k, j) => {
    const [y, r, d] = rings[k];
    const out1 = (j + k) % 2 !== 0;
    return at(PHASE + (j * step) / 2, r + (out1 ? d : -d), y + (k > 0 ? (out1 ? 0.12 : -0.12) : 0));
  };
  const crown = (j) => at(PHASE + (j * step) / 2, CROWN[1], CROWN[0]);
  for (let j = 0; j < 2 * folds; j++) {
    for (let k = 0; k + 1 < rings.length; k++) {
      // Seen from outside the bearing runs to the left.
      const a = point(k, j + 1),
        b = point(k, j),
        c = point(k + 1, j),
        d = point(k + 1, j + 1);
      // The crease joins the two valley corners.
      if ((j + k) % 2 === 0) {
        tri(out, 'aluminium', a, b, d, panel);
        tri(out, 'aluminium', b, c, d, panel);
      } else {
        tri(out, 'aluminium', a, b, c, panel);
        tri(out, 'aluminium', a, c, d, panel);
      }
    }
    const k = rings.length - 1;
    const a = point(k, j + 1),
      b = point(k, j);
    if (tier === 0) tri(out, 'aluminium', a, b, [0, CROWN[0] + 0.2, 0], panel);
    else {
      tri(out, 'aluminium', a, b, crown(j), panel);
      tri(out, 'aluminium', a, crown(j), crown(j + 1), panel);
      tri(out, 'aluminium', crown(j + 1), crown(j), [0, CROWN[0] + 0.2, 0], panel);
    }
    if (tier > 0) {
      // Underside of the rim, back to the wall.
      const wall = (i) => at(PHASE + (i * step) / 2, WALL_TOP - 0.3, RIM);
      quad4(out, 'aluminium', point(0, j), point(0, j + 1), wall(j + 1), wall(j), panel);
    }
  }
}

function drum(out, tier) {
  const n = tier === 0 ? 12 : FOLDS,
    step = 360 / n;
  const wall = (bearing, y, proud = 0) =>
    at(bearing, WALL_FOOT + ((WALL_TOP - WALL_FOOT) * (y - FLOOR)) / (RIM - FLOOR) + proud, y);
  const slit = tier === 0 ? 0 : 1.15; // half width of a window slit in degrees
  for (let i = 0; i < n; i++) {
    const m = PHASE + i * step, // slit, below a valley of the rim
      l = m + step - slit,
      r = m + slit;
    if (tier < 2)
      quad4(out, 'concrete', wall(l, FLOOR - 0.2), wall(r, FLOOR - 0.2), wall(r, RIM), wall(l, RIM), cream);
    else {
      // Each panel is curved: three strips.
      for (let s = 0; s < 3; s++) {
        const u = r + ((l - r) * s) / 3,
          v = r + ((l - r) * (s + 1)) / 3;
        quad4(out, 'concrete', wall(v, FLOOR - 0.2), wall(u, FLOOR - 0.2), wall(u, RIM), wall(v, RIM), cream);
      }
    }
    if (tier === 0) continue;
    const deep = tier === 1 ? -0.12 : -0.32;
    quad4(
      out,
      'glass',
      wall(r, FLOOR - 0.2, deep),
      wall(m - slit, FLOOR - 0.2, deep),
      wall(m - slit, RIM, deep),
      wall(r, RIM, deep),
      dark,
    );
    for (const [b, side] of [
      [r, 1],
      [m - slit, -1],
    ]) {
      const p = [wall(b, FLOOR - 0.2), wall(b, FLOOR - 0.2, deep), wall(b, RIM, deep), wall(b, RIM)];
      quad4(out, 'concrete', ...(side > 0 ? p : [p[1], p[0], p[3], p[2]]), tint(cream, 0.94));
    }
  }
  const sides = [16, 32, 48][tier];
  lathe(out, 'base', [0, 0], [[FOOT, TERRACE, TERRACE], [FLOOR, TERRACE, TERRACE]], sides, paving, {
    capTop: false,
  });
  for (let i = 0; i < sides; i++) {
    const p = (k, r) => [r * Math.cos((k * TAU) / sides), FLOOR, r * Math.sin((k * TAU) / sides)];
    quad4(out, 'base', p(i + 1, TERRACE), p(i, TERRACE), p(i, 13.6), p(i + 1, 13.6), paving);
  }
}

/** Minaret: six ribs around a stair that climbs clockwise, a pointed cap and a white six-sided foot. */
const M = [25.3, -21.8],
  RIBS = 6,
  RIB0 = 48.5,
  THICK = 0.56,
  INNER = 1.32,
  TOP = 46,
  EAVES = 41.6,
  PITCH = 3.42,
  WHITE = 5.8;
const reach = (y) => 2.52 + ((1.82 - 2.52) * (y - WHITE)) / (EAVES - WHITE);
/** Cap: [height, distance of the rib edge from the axis]. */
const CAP = [
  [EAVES, 1.82],
  [43.2, 1.6],
  [44.15, 1.2],
  [45, 0.68],
  [TOP, 0.1],
];

function rib(out, i, tier) {
  const b = RIB0 + (i * 360) / RIBS,
    s = [Math.sin(b * DEG), -Math.cos(b * DEG)],
    t = [Math.cos(b * DEG), Math.sin(b * DEG)]; // to the right as bearing grows
  const p = (r, side, y) => [
    M[0] + s[0] * r + (t[0] * side * THICK) / 2,
    y,
    M[1] + s[1] * r + (t[1] * side * THICK) / 2,
  ];
  const y0 = WHITE - 0.1,
    y1 = EAVES,
    r0 = reach(y0),
    r1 = reach(y1);
  quad4(out, 'concrete', p(r0, 1, y0), p(r0, -1, y0), p(r1, -1, y1), p(r1, 1, y1), ochre);
  quad4(out, 'concrete', p(INNER, 1, y0), p(r0, 1, y0), p(r1, 1, y1), p(INNER, 1, y1), ochre);
  quad4(out, 'concrete', p(r0, -1, y0), p(INNER, -1, y0), p(INNER, -1, y1), p(r1, -1, y1), ochre);
  if (tier > 0)
    quad4(out, 'concrete', p(INNER, -1, y0), p(INNER, 1, y0), p(INNER, 1, y1), p(INNER, -1, y1), ochre);
}

function minaret(out, tier) {
  for (let i = 0; i < RIBS; i++) rib(out, i, tier);
  // The foot turns a flat side to each rib. A lathe angle is the bearing less 90 degrees.
  lathe(out, 'concrete', M, [[FOOT, 2.92, 2.92], [WHITE, 2.92, 2.92]], 6, white, {
    rotation: (RIB0 + 30 - 90) * DEG,
  });
  if (tier === 0)
    lathe(out, 'concrete', M, [[WHITE - 0.1, 1.45, 1.45], [EAVES, 1.45, 1.45]], 6, tint(ochre, 0.55), {
      capTop: false,
    });
  else {
    const per = tier === 1 ? 9 : 24,
      thick = 0.42,
      edge = 1.5,
      eye = 0.3,
      turns = (EAVES - WHITE) / PITCH,
      n = Math.round(turns * per);
    const step = (k, r, dy) =>
      at((k * 360) / per, r, WHITE - 0.4 + ((EAVES - WHITE - 0.05) * k) / n + dy, M);
    for (let k = 0; k < n; k++) {
      quad4(out, 'concrete', step(k + 1, edge, 0), step(k, edge, 0), step(k, edge, thick), step(k + 1, edge, thick), ochre);
      tri(out, 'concrete', step(k, edge, thick), step(k, eye, thick), step(k + 1, edge, thick), ochre);
      tri(out, 'concrete', step(k + 1, edge, thick), step(k, eye, thick), step(k + 1, eye, thick), ochre);
      quad4(out, 'concrete', step(k, eye, 0), step(k + 1, eye, 0), step(k + 1, eye, thick), step(k, eye, thick), ochre);
      tri(out, 'concrete', step(k, edge, 0), step(k + 1, edge, 0), step(k, eye, 0), tint(ochre, 0.8));
      tri(out, 'concrete', step(k + 1, edge, 0), step(k + 1, eye, 0), step(k, eye, 0), tint(ochre, 0.8));
    }
    // Ring under the cap.
    lathe(out, 'concrete', M, [[EAVES - 0.32, 1.66, 1.66], [EAVES + 0.02, 1.64, 1.64]], 12, ochre, {
      capBottom: true,
    });
  }
  // Cap: six curved faces that meet at the tip, each with a pointed opening at its foot.
  const corner = (i, k) => at(RIB0 + (i * 360) / RIBS, CAP[k][1] + 0.02, CAP[k][0], M);
  const mix = (p, q, u) => p.map((v, a) => v + (q[a] - v) * u);
  const last = CAP.length - 1;
  for (let i = 0; i < RIBS; i++) {
    const half = tier === 0 ? [0, 0, 0] : [0.27, 0.2, 0]; // half width of the opening at the first levels
    for (let k = 0; k < last; k++) {
      const l = [corner(i + 1, k), corner(i + 1, k + 1)],
        r = [corner(i, k), corner(i, k + 1)];
      const h0 = half[k] ?? 0,
        h1 = half[k + 1] ?? 0;
      if (h0 === 0) {
        quad4(out, 'concrete', l[0], r[0], r[1], l[1], ochre);
        continue;
      }
      const a0 = mix(l[0], r[0], 0.5 - h0),
        a1 = mix(l[1], r[1], 0.5 - h1),
        b0 = mix(l[0], r[0], 0.5 + h0),
        b1 = mix(l[1], r[1], 0.5 + h1);
      quad4(out, 'concrete', l[0], a0, a1, l[1], ochre);
      quad4(out, 'concrete', b0, r[0], r[1], b1, ochre);
    }
  }
  if (tier > 0)
    lathe(out, 'concrete', M, [[EAVES, 1.3, 1.3], [43.2, 1.12, 1.12], [44.2, 0.6, 0.6]], 6, tint(ochre, 0.34), {
      rotation: (RIB0 - 90) * DEG,
    });
  if (tier === 2)
    // Four loudspeakers at the foot of the cap.
    for (const b of [18, 108, 198, 288]) {
      const [x, , z] = at(b, 1.88, 0, M);
      abox(out, 'gold', [x - 0.2, EAVES + 0.05, z - 0.2], [x + 0.2, EAVES + 0.45, z + 0.2], horn);
    }
}

/** Three balls and a crescent; `size` is the height above y. */
function finial(out, tier, [x, z], y, size) {
  if (tier === 0) return spire(out, 'gold', [x, z], 0.16, 4, y - 0.1, size, brass);
  const sides = tier === 1 ? 5 : 10,
    u = size / 3.3;
  lathe(out, 'gold', [x, z], [[y - 0.3, 0.06 * u, 0.06 * u], [y + 1.75 * u, 0.04 * u, 0.04 * u]], 5, brass);
  for (const [h, r] of [
    [0.42, 0.33],
    [1.05, 0.26],
    [1.55, 0.18],
  ]) {
    const c = y + h * u,
      R = r * u;
    lathe(
      out,
      'gold',
      [x, z],
      tier === 1
        ? [[c - R, 0, 0], [c, R, R], [c + R, 0, 0]]
        : [-1, -0.7, 0, 0.7, 1].map((k) => [c + k * R, R * Math.sqrt(1 - k * k), R * Math.sqrt(1 - k * k)]),
      sides,
      brass,
    );
  }
  // Crescent in the plane across the direction of prayer, open to the upper left.
  const steps = tier === 1 ? 6 : 14,
    cy = y + 2.5 * u,
    R = 0.76 * u;
  const p = (k, d) => {
    const a = (-215 + (290 * k) / steps) * DEG,
      w = 0.1 * u * Math.sin((Math.PI * k) / steps) + 0.008;
    const r = R + (d === 1 ? 0 : -2 * w);
    return [r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const dir = [Math.cos(23.7 * DEG), Math.sin(23.7 * DEG)],
    w3 = ([h, v], s) => [x + h * dir[0] - s * 0.05 * dir[1], v, z + h * dir[1] + s * 0.05 * dir[0]];
  for (let k = 0; k < steps; k++) {
    const o0 = p(k, 1),
      o1 = p(k + 1, 1),
      i0 = p(k, 0),
      i1 = p(k + 1, 0);
    quad4(out, 'gold', w3(o0, 1), w3(o1, 1), w3(i1, 1), w3(i0, 1), brass);
    quad4(out, 'gold', w3(o1, -1), w3(o0, -1), w3(i0, -1), w3(i1, -1), brass);
    quad4(out, 'gold', w3(o0, -1), w3(o1, -1), w3(o1, 1), w3(o0, 1), brass);
    quad4(out, 'gold', w3(i1, -1), w3(i0, -1), w3(i0, 1), w3(i1, 1), brass);
  }
}

function build(out, tier) {
  drum(out, tier);
  dome(out, tier);
  minaret(out, tier);
  finial(out, tier, [0, 0], CROWN[0] + 0.15, 3.3);
  finial(out, tier, M, TOP, 2.45);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
