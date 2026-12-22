/** Volgograd Arena's four browser levels, from the curves and sizes of its master recipe. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { normalFor, normalize } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  beam,
  between,
  box,
  chairRows,
  cloth,
  ellipse,
  face,
  openBox,
  pipe,
  pitch,
  ribbon,
  rod,
  seats,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';
import { volgogradPlan } from '../../../../../../../../packages/worldgen/scripts/volgograd-plan.mjs';
import {
  cone,
  rad,
  seat,
  tiers,
} from '../../../../../../../../packages/worldgen/scripts/volgograd-stadium-model.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0 },
  plastic: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'molded-seat-and-paint',
    roughness: 0.68,
    metallic: 0,
  },
  turf: {
    slot: 'foundation',
    localRef: 'palette:#fefefe',
    name: 'pitch-grass',
    roughness: 1,
    metallic: 0,
  },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'dark-glazing',
    roughness: 0.24,
    metallic: 0.14,
  },
  acrylic: {
    slot: 'window',
    localRef: 'palette:#eef5f2',
    name: 'clear-acrylic-roof-sheets',
    roughness: 0.18,
    metallic: 0,
    baseColorFactor: [1, 1, 1, 0.24],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
  translucentRoof: {
    slot: 'roof',
    localRef: 'palette:#f6f9f7',
    name: 'milky-translucent-roof-cladding',
    roughness: 0.48,
    metallic: 0,
    baseColorFactor: [1, 1, 1, 0.82],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
};

const TAU = Math.PI * 2,
  SPOKES = 44,
  BAYS = 88,
  RINGS = 6;
const white = [0.85, 0.87, 0.85],
  concrete = [0.62, 0.64, 0.62],
  steel = [0.59, 0.63, 0.65],
  dark = [0.023, 0.038, 0.046],
  blue = [0.15, 0.37, 0.57],
  pale = [0.77, 0.83, 0.85],
  foyer = [0.61, 0.73, 0.77];

const details = [
  { round: 20, roof: [36, 2], bowl: 14, rows: [1, 1] },
  { round: 30, roof: [36, 12], bowl: 32, rows: [1, 2] },
  { round: 44, roof: [176, 12], rows: [3, 3], block: 1 },
  { round: 88, roof: [352, 12], rows: [9, 12], block: 2 },
];
const at = (curve) => (s) => curve(s * TAU);
/** A level circle round the outer ring's own middle, 2 m and 3 m off the pitch's. */
const circle = (r, y) => at((a) => rad(a, r, y));
const opening = (dr, y) => ellipse(64 + dr, 84 + dr, y);
const rise = (p, h) => [p[0], p[1] + h, p[2]];
/** 0 in the valleys between two roof bays, 1 in the middle of a bay. */
const hump = (s) => Math.abs(Math.sin(Math.PI * s * BAYS));

/** The cable roof: 44 spokes between the inner struts and the ring, and six rings of fabric bays. */
function roof(out, level) {
  const [cuts, rows] = details[level].roof;
  // `t` runs from the opening (0) to the ring (1); every ring of bays humps up at its two edges.
  const spoke = (t, low, sag) => (s) => {
    const [p, q] = [opening(0, low)(s), circle(131.5, 43.5)(s)];
    return rise(between(p, q, t), -sag * Math.sin(Math.PI * t));
  };
  const wave = (t) => 0.25 + 0.75 * Math.cos(t * RINGS * TAU);
  const fabric = (t, lift = 0) => (s) => {
    const across = level < 2 ? 0.64 : hump(s);
    return rise(spoke(t, 47.7, 1)(s), 0.28 + 1.5 * across * (level ? wave(t) : 0.3) + lift);
  };
  // Far levels have no room for the humps across; every other bay is a shade darker instead.
  const shade = white.map((value) => value * [0.9, 0.94][level]);
  const tint = level < 2 ? (cell, row) => ((cell + row) % 2 ? shade : white) : white;
  if (level === 2) pillows(out, fabric);
  else
    cloth(out, 'membrane', cuts, steps(rows).map((t) => fabric(t)), tint, 'up', level === 3 ? 0.35 : 0);
  lining(out, level, fabric, spoke);

  // Translucent rim from the ring out to the facade's head.
  const edge = level < 2 ? circle(131.5, 44.6) : (s) => rise(circle(131.5, 43.78)(s), 1.5 * hump(s));
  const rim = [22, 44, 176, 176][level];
  band(out, 'translucentRoof', level === 3 ? 352 : rim, edge, circle(151.5, 49.5), [0.64, 0.79, 0.83], 'up');
  if (level === 0) return;
  if (level < 3) {
    const wide = level === 1 ? 0.5 : 0.25;
    band(out, 'metal', 44, circle(151.5 + wide, 49.2), circle(151.5 - wide, 49.75), white, 'up');
  }
  // Clear collar round the opening.
  const lip = level < 2 ? opening(0, 48.9) : (s) => rise(opening(0, 47.98)(s), 1.5 * hump(s));
  band(out, 'acrylic', rim, ellipse(57, 77, 49.35), lip, [0.72, 0.83, 0.86], 'up');
  const beams = level === 3 ? 88 : 44;
  for (let i = 0; i < beams; i++) {
    const s = i / beams;
    const [p, q] = [edge(s), circle(151.5, 49.5)(s)].map((v) => rise(v, 0.08));
    const [m, n] = [ellipse(57, 77, 49.35)(s), lip(s)].map((v) => rise(v, 0.08));
    const wide = [0, 0.4, 0.2, 0.14][level];
    if (level === 3) strut(out, 'metal', p, q, 0.1, 0.18, white);
    else ribbon(out, 'metal', p, q, wide, white, [0, 1, 0]);
    if (level > 1) ribbon(out, 'metal', m, n, level === 3 ? 0.1 : 0.16, white, [0, 1, 0]);
  }
  if (level > 1) {
    ring(out, level, circle(131.5, 43.5), 0.32);
    if (level === 3) ring(out, level, circle(140, 46.05), 0.32);
    if (level === 3) ring(out, level, opening(0, 47.5), 0.3, steel);
  }
  for (let i = 0; level === 3 && i < 352; i++) {
    const seam = fabric(0, 0.07);
    ribbon(out, 'metal', seam(i / 352), seam((i + 1) / 352), 0.12, steel, [0, 1, 0]);
  }
  for (let i = 0; i < SPOKES; i++) cables(out, level, i / SPOKES, spoke);
  rig(out, level);
}

/** The fabric's underside. Only up close it follows every bay; else it hangs below their dips. */
function lining(out, level, fabric, spoke) {
  const under = (cuts, curves) => cloth(out, 'membrane', cuts, curves, pale, 'down');
  if (level === 3) {
    under(176, steps(12).map((t) => fabric(t, t % 1 ? -0.3 : -0.02)));
    return;
  }
  if (level === 0) {
    under(20, [fabric(0), fabric(0.5, -0.8), fabric(1)]);
    return;
  }
  // Both edges follow the humps; half a bay further in it lies flat.
  const flat = (t) => (s) => rise(spoke(t, 47.7, 1)(s), level === 2 ? -0.9 : -1.4);
  const [near, far] = level === 2 ? [0.045, 0.955] : [1 / 12, 11 / 12];
  const cuts = level === 2 ? 176 : 24;
  under(cuts, [fabric(0), flat(near)]);
  under(cuts, [flat(far), fabric(1)]);
  under(level === 2 ? 88 : 24, level === 2 ? [near, 0.5, far].map(flat) : [near, far].map(flat));
}

/** Each fabric bay as six faces round its low middle, between the humps on its two edges. */
function pillows(out, fabric) {
  for (let i = 0; i < BAYS; i++)
    for (let j = 0; j < RINGS; j++) {
      const corner = (u, v) => fabric((j + v) / RINGS)((i + u) / BAYS);
      const middle = corner(0.5, 0.5);
      const edge = [corner(0, 0), corner(0.5, 0), corner(1, 0), corner(1, 1), corner(0.5, 1), corner(0, 1)];
      for (let k = 0; k < 6; k++) {
        const points = [middle, edge[k], edge[(k + 1) % 6]];
        let normal = normalFor(...points);
        if (normal[1] < 0) normal = normal.map((value) => -value);
        // Shaded a little towards the vertical: the real bays are softly arched, not folded.
        normal = normalize([normal[0], normal[1] + 0.5, normal[2]]);
        const plan = points.map((p) => [p[0] / 4, p[2] / 4]);
        out.addTriangle('membrane', 'metric:uv', points, normal, plan, white);
      }
    }
}

/** A tube round the arena, as a ring of straight pieces. */
function ring(out, level, curve, size, color = white) {
  const parts = level === 3 ? 88 : 44;
  pipe(out, 'metal', steps(parts).map(curve), size, color, level === 3 ? 4 : 3);
}

/** One spoke: upper and lower cable, hangers between them, and the bowed strut at the opening. */
function cables(out, level, s, spoke) {
  const a = s * TAU;
  const bow = (t) => opening(3.1 * Math.sin(Math.PI * t), 27.7 + 20 * t)(s);
  if (level === 1) {
    ribbon(out, 'metal', bow(0), bow(1), 0.5, white, [-bow(0)[0], 0, -bow(0)[2]]);
    return;
  }
  pipe(out, 'metal', steps(level === 3 ? 6 : 2).map(bow), 0.36, white, level === 3 ? 5 : 3);
  if (level < 3) return;
  for (const [low, sag] of [
    [27.7, 1.6],
    [47.7, 1],
  ])
    pipe(
      out,
      'metal',
      steps(3).map((t) => spoke(t, low, sag)(s)),
      0.08,
      steel,
      3,
    );
  rod(out, 'metal', opening(0, 27.7)(s), opening(0, 47.7)(s), 0.15, steel);
  for (const t of [0.2, 0.4, 0.6, 0.8])
    rod(out, 'metal', spoke(t, 27.7, 1.6)(s), spoke(t, 47.7, 1)(s), 0.16, white);
  const o = transformed(out, a, opening(0, 27.7)(s));
  openBox(o, 'metal', [-0.55, -0.3, -0.22], [0.55, 0.6, 0.22], steel, '');
}

/** Tension ring with its catwalk and floodlights at the foot of the struts, and two big screens. */
function rig(out, level) {
  for (const side of [-1, 1]) screen(out, level, side);
  if (level === 1) return;
  const cuts = 88;
  band(out, 'metal', cuts, opening(-1.4, 27.75), opening(1, 27.75), steel, 'up');
  if (level === 3) band(out, 'metal', cuts, opening(-1.4, 27.6), opening(1, 27.6), steel, 'down');
  if (level === 3) ring(out, level, opening(0, 27.4), 0.45, steel);
  for (const dr of level === 3 ? [-1.3, 1] : [])
    for (let i = 0; i < 88; i++) {
      const rail = (h) => opening(dr, 27.75 + h);
      rod(out, 'metal', rail(1.1)(i / 88), rail(1.1)((i + 1) / 88), 0.06, steel);
      if (i % 4 === 0) rod(out, 'metal', rail(0)(i / 88), rail(1.1)(i / 88), 0.06, steel);
    }
  const groups = level === 3 ? 88 : 22;
  for (let i = 0; i < groups; i++) {
    const a = (i * TAU) / groups,
      o = transformed(out, a, opening(0, 28.8)(i / groups));
    openBox(o, 'metal', [-0.76, -0.42, -0.45], [0.76, 0, 0.1], dark, level === 3 ? '-y' : '-y -x +x');
    const half = level === 3 ? 0.21 : 0.76;
    for (const x of level === 3 ? [-0.55, 0, 0.55] : [0]) {
      const z = -0.48;
      face(
        o,
        'plastic',
        [
          [x - half + 0.03, -0.38, z],
          [x + half - 0.03, -0.38, z],
          [x + half - 0.03, -0.05, z],
          [x - half + 0.03, -0.05, z],
        ],
        white,
        [0, 0, -1],
      );
    }
  }
}

function screen(out, level, side) {
  const o = transformed(out, side > 0 ? 0 : Math.PI, [0, 0, side * 80.8]);
  openBox(o, 'metal', [-8.1, 23, -0.45], [8.1, 32.5, 0.45], dark, level === 1 ? '-y +y -x +x' : '');
  if (level === 1) return;
  face(
    o,
    'plastic',
    [
      [-7.8, 23.3, -0.5],
      [7.8, 23.3, -0.5],
      [7.8, 32.2, -0.5],
      [-7.8, 32.2, -0.5],
    ],
    [0.006, 0.012, 0.017],
    [0, 0, -1],
  );
  for (const x of [-6, 6]) {
    rod(o, 'metal', [x, 32.5, 0], [x, 47, 0], 0.24, steel);
    strut(o, 'metal', [x, 47, 0], [x, 47, 3.2], 0.24, 0.28, steel);
  }
}

/** The outward-leaning lattice of 44 diamonds with thin rods that fan out like fireworks. */
function lattice(out, level) {
  const count = level ? SPOKES : 22,
    d = TAU / count;
  const away = (p) => [p[0], 0, p[2]];
  const bar = (p, q, wide, deep) => {
    if (level === 3) strut(out, 'metal', p, q, wide, deep, white);
    else if (level === 2) rod(out, 'metal', p, q, 0.46, white);
    else ribbon(out, 'metal', p, q, wide, white, away(p));
  };
  const wide = [1, 0.65, 0.4, 0.34][level];
  for (let i = 0; i < count; i++) {
    const a = i * d;
    for (const side of [-1, 1]) {
      bar(cone(a, 8.4), cone(a + side * d * 0.5, 28.9), wide, 0.48);
      bar(cone(a + side * d * 0.5, 28.9), cone(a, 49.5), wide, 0.48);
    }
    if (level === 0) continue;
    for (const side of level < 3 ? [-1, 1] : [-1, -0.5, 0.5, 1]) {
      const fans = [[cone(a, 8.5), cone(a + side * d, 49.3)]];
      if (level > 1) fans.push([cone(a + d / 2, 28.9), cone(a + side * d + d / 2, 49.3)]);
      for (const [p, q] of fans) {
        ribbon(out, 'metal', p, q, [0, 0.35, 0.22, 0.18][level], white, away(p));
        if (level === 3) ribbon(out, 'metal', q, p, 0.18, white, [-p[0], 0, -p[2]]);
      }
    }
    if (level === 1) {
      ribbon(out, 'concrete', rad(a, 129.2, 0), rad(a, 129.2, 7.8), 1.6, concrete, away(cone(a, 8.4)));
      continue;
    }
    const p = cone(a, 8.4);
    openBox(out, 'concrete', [p[0] - 0.8, -0.3, p[2] - 0.8], [p[0] + 0.8, 8.4, p[2] + 0.8], concrete, '-y +y');
    if (level < 3) continue;
    for (const [angle, y] of [
      [a, 8.6],
      [a + d / 2, 28.9],
      [a, 49.3],
    ])
      openBox(
        transformed(out, angle, cone(angle, y)),
        'metal',
        [-0.45, -0.35, -0.3],
        [0.45, 0.35, 0.3],
        white,
        '-z -y',
      );
  }
  const { round } = details[level];
  const skin = (y) => at((a) => {
    const [x, , z] = cone(a, y);
    return [2.1 + (x - 2.1) * 0.985, y, 3.15 + (z - 3.15) * 0.985];
  });
  band(out, 'acrylic', round, skin(8.65), skin(49), foyer, 'out');
  if (level === 0) return;
  if (level === 1) {
    const middle = at((a) => cone(a, 28.9));
    for (let i = 0; i < 44; i++)
      ribbon(out, 'metal', middle((i + 0.5) / 44), middle((i + 1.5) / 44), 0.5, white, away(middle(i / 44)));
    return;
  }
  for (const y of [8.5, 28.9, 49.5]) {
    const curve = at((a) => cone(a, y));
    if (level === 3) ring(out, level, curve, 0.32);
    for (let i = 0; level === 2 && i < 44; i++)
      ribbon(out, 'metal', curve((i + 0.5) / 44), curve((i + 1.5) / 44), 0.32, white, away(curve((i + 1) / 44)));
  }
}

/** Open concourse floors, posts and stairs behind the lattice. */
function concourses(out, level) {
  const { round } = details[level];
  if (level === 0) {
    // From afar the open floors read as grey bands behind the facade.
    const bands = [
      [8.4, 16, [0.6, 0.63, 0.6]],
      [16, 29, [0.48, 0.5, 0.47]],
      [29, 42, [0.39, 0.39, 0.35]],
    ];
    for (const [low, high, color] of bands)
      band(out, 'concrete', round, circle(119, low), circle(119, high), color, 'out');
    return;
  }
  for (const y of [14.7, 21, 28]) {
    band(out, 'concrete', round, circle(112, y), circle(123, y), concrete, 'up');
    band(out, 'concrete', round, circle(123, y - (level === 1 ? 0.7 : 0.35)), circle(123, y), concrete, 'out');
    if (level === 1) continue;
    band(out, 'concrete', round, circle(112, y - 0.35), circle(123, y - 0.35), concrete, 'down');
  }
  if (level === 1) return;
  for (let i = 0; i < 44; i++) {
    if (i % 4 === 0) continue;
    const a = (i * TAU) / 44;
    strut(out, 'concrete', rad(a, 121, 8.4), rad(a, 121, 36.7), 0.65, 0.65, concrete);
  }
  for (let i = 0; i < 11; i++) {
    const a = (i * TAU) / 11;
    stairs(transformed(out, a, rad(a, 119, 8.45)), level);
  }
}

/** Three flights back and forth between the floors. */
function stairs(o, level) {
  for (let k = 0; k < 3; k++) {
    const turn = k % 2 ? -1 : 1,
      y = k * 6.3;
    const foot = [0, y, turn * -10 + (turn < 0 ? -0.96 : 0)],
      head = [0, y + 6.29, turn * 9.04 - (turn < 0 ? 0.96 : 0)];
    strut(o, 'concrete', rise(foot, -0.16), rise(head, -0.16), 6.4, 0.3, concrete);
    const landing = turn > 0 ? [9, 12] : [-12, -9];
    openBox(o, 'concrete', [-3.4, y + 6.1, landing[0]], [3.4, y + 6.32, landing[1]], concrete, '');
    const treads = level === 3 ? 12 : 0;
    for (let j = 0; j < treads; j++) {
      const [p, q] = [j, j + 1].map((n) => between(foot, head, n / treads));
      const nose = [
        [-3.2, p[1], p[2]],
        [3.2, p[1], p[2]],
        [3.2, q[1], p[2]],
        [-3.2, q[1], p[2]],
      ];
      face(o, 'concrete', nose, concrete, [0, 0, -turn]);
      face(
        o,
        'concrete',
        nose.slice(2).concat([
          [-3.2, q[1], q[2]],
          [3.2, q[1], q[2]],
        ]),
        concrete,
        [0, 1, 0],
      );
    }
    for (const x of level === 3 ? [-3.2, 3.2] : []) {
      const rail = (t, h) => {
        const p = between(foot, head, t);
        return [x, p[1] + h, p[2]];
      };
      rod(o, 'metal', rail(0, 1.2), rail(1, 1.2), 0.06, steel);
      for (const t of [0, 0.5, 1]) rod(o, 'metal', rail(t, 0), rail(t, 1.2), 0.06, steel);
    }
  }
}

/** The raised terrace round the arena over a glazed ground floor. */
function podium(out, level) {
  const { round } = details[level];
  band(out, 'concrete', round, circle(level > 1 ? 112 : 119, 8.4), circle(129, 8.4), concrete, 'up');
  band(out, 'concrete', round, circle(129, level ? 7.7 : 7.2), circle(129, 8.4), concrete, 'out');
  band(out, 'glass', round, circle(level ? 115.5 : 127, 0), circle(level ? 115.5 : 127, 7.75), [0.095, 0.14, 0.16], 'out');
  if (level < 2) return;
  band(out, 'concrete', round, circle(115.5, 7.7), circle(129, 7.7), concrete, 'down');
  const posts = level === 3 ? 88 : 44;
  for (let i = 0; i < posts; i++) {
    const a = (i * TAU) / posts;
    const post = [rad(a, 116.4, 0), rad(a, 116.4, 7.7)];
    if (level === 3) strut(out, 'concrete', ...post, 0.62, 0.62, concrete);
    else rod(out, 'concrete', ...post, 0.7, concrete);
  }
}

const RING_WALK = '622798144';
/** The public ring walk on Y-shaped posts, its links to the terrace and the stairs down from it. */
function walkways(out, level) {
  const { points } = volgogradPlan.walkways.find((way) => way.id === RING_WALK);
  for (let i = 1; i < points.length; i++) {
    const [p, q] = [points[i - 1], points[i]].map(([x, z]) => [x, 8.06, z]);
    const length = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const o = transformed(out, Math.atan2(q[0] - p[0], q[2] - p[2]), p);
    const hidden = ['-y -z +z', '-y -z +z', '-z +z', ''][level];
    openBox(o, 'concrete', [-5.5, level ? -0.35 : -0.7, -1], [5.5, 0.35, length + 1], concrete, hidden);
    if (i % 2 === 0) {
      const v = between(p, q, 0.5);
      const base = rad(Math.atan2(v[0] - 2.1, v[2] - 3.15), 127, 8.02);
      if (level) strut(out, 'concrete', base, [v[0], 8.02, v[2]], 8, 0.7, concrete);
      else ribbon(out, 'concrete', rise(base, 0.35), [v[0], 8.37, v[2]], 8, concrete, [0, 1, 0]);
    }
    if (level === 0) continue;
    const posts = Math.ceil(length / [0, 40, 26, 13][level]);
    for (let j = 0; j < posts; j++) {
      const z = ((j + 0.5) * length) / posts;
      if (level === 1) {
        for (const side of [-1, 1])
          ribbon(o, 'concrete', [0, -8.06, z], [0, -0.3, z], 1.2, concrete, [side, 0, 0]);
        continue;
      }
      strut(o, 'concrete', [0, -8.4, z], [0, -3.6, z], 0.65, 0.75, concrete);
      for (const side of [-1, 1])
        rod(o, 'concrete', [0, -3.7, z], [side * 4.5, -0.3, z], 0.55, concrete);
    }
    if (level < 2) continue;
    for (const x of [-5.4, 5.4]) railing(o, level, [x, 0.35, 0], [x, 0.35, length], length / 13);
  }
  for (const way of volgogradPlan.walkways)
    if (way.tags.bridge && way.id !== RING_WALK) flight(out, level, way.points);
}

function railing(o, level, p, q, posts) {
  const line = (h, size) => rod(o, 'metal', rise(p, h), rise(q, h), size, steel);
  line(1.1, level === 3 ? 0.06 : 0.12);
  if (level < 3) return;
  line(0.54, 0.05);
  const count = Math.round(posts);
  for (let j = 0; j <= count; j++) {
    const foot = between(p, q, j / count);
    rod(o, 'metal', foot, rise(foot, 1.1), 0.06, steel);
  }
}

/** A broad stair from the ground up to the ring walk. */
function flight(out, level, points) {
  let [p, q] = [points[0], points.at(-1)].map(([x, z]) => [x, 0, z]);
  if (Math.hypot(p[0], p[2]) < Math.hypot(q[0], q[2])) [p, q] = [q, p];
  const length = Math.hypot(p[0] - q[0], p[2] - q[2]);
  const o = transformed(out, Math.atan2(q[0] - p[0], q[2] - p[2]), p);
  if (level === 0) ribbon(o, 'concrete', [0, 0.1, 0], [0, 8.42, length], 6, concrete, [0, 1, 0]);
  else if (level < 3) strut(o, 'concrete', [0, -0.4, -0.8], [0, 8.2, length], 6, 0.5, concrete);
  else {
    strut(o, 'concrete', [0, -0.5, -0.8], [0, 8.1, length], 6, 0.5, concrete);
    const treads = 22;
    for (let i = 0; i < treads; i++)
      openBox(
        o,
        'concrete',
        [-3, ((i + 1) * 8.4) / treads - 0.4, (i * length) / treads],
        [3, ((i + 1) * 8.4) / treads, ((i + 1) * length) / treads],
        concrete,
        '-y +z -x +x',
      );
  }
  if (level < 2) return;
  for (const x of [-2.9, 2.9]) railing(o, level, [x, 0.15, 0], [x, 8.45, length], length / 6);
  for (let i = 1; i < 5; i += level === 3 ? 1 : 2) {
    const z = (i * length) / 5;
    strut(o, 'concrete', [0, 0, z], [0, (i * 8.4) / 5 - 0.4, z], 0.65, 0.65, concrete);
  }
}

const seatRow = (tier, row, lift = 0) => at((a) => rise(seat(a, tiers[tier], row), lift));

/** Blue and pale chairs, mostly pale below and mostly blue above; a cell only leans to one. */
function chairColor(level) {
  const lean = [0, 0.1, 0.2, 0.3][level];
  return (tier, cell, row) => {
    const share = tier ? 0.76 : 0.42;
    const dice = ((Math.imul(cell + 13, 73856093) ^ Math.imul(row + 7, 19349663)) >>> 0) % 100;
    const amount = share + ((dice < share * 100 ? 1 : 0) - share) * lean;
    return between(pale, blue, amount).map((value) => value * [0.86, 0.86, 0.9, 0.9][level]);
  };
}

function bowl(out, level) {
  const { bowl: round, rows, block } = details[level];
  const blocks = block ? aisles(SPOKES, block, 0.08) : undefined;
  const cuts = blocks?.cuts ?? round,
    lift = level > 1 ? 0.34 : 0;
  const color = chairColor(level);
  for (const [tier, { rows: real }] of tiers.entries()) {
    const shape = {
      cuts,
      rows: rows[tier],
      rake: (t) => seatRow(tier, t * real),
      color: (cell, row) => color(tier, cell, row),
    };
    if (level === 0 && tier) {
      // From afar the upper tier runs on to the grey wall behind the facade.
      band(out, 'plastic', cuts, seatRow(1, 0), circle(118.6, 42), color(1, 0, 0), 'up');
    } else if (level < 2) seats(out, shape);
    else
      chairRows(out, { ...shape, floor: concrete, aisle: (c) => (blocks.isAisle(c) ? concrete : undefined) });
    if (level === 0) continue;
    // Soffit and back, seen from outside through the facade.
    const under = level === 3 ? 88 : 44;
    const [drop, last] = level === 1 ? [-2, -0.1] : [-0.65, -0.65];
    band(out, 'concrete', under, seatRow(tier, 0, drop), seatRow(tier, real, last), concrete, 'out');
    if (level > 1)
      band(out, 'concrete', under, seatRow(tier, real, -0.65), seatRow(tier, real, lift), concrete, 'out');
  }
  const flat = (tier, row, y, back = 1) => (s) => {
    const [x, , z] = seatRow(tier, row)(s);
    return [x * back, y, z * back];
  };
  if (level) band(out, 'concrete', cuts, flat(0, 0, 0), seatRow(0, 0, lift), concrete, 'in');
  // Two storeys of boxes between the tiers, glazed on the west side.
  const boxes = (_, s) => (s < 0.5 ? [0.08, 0.14, 0.18] : [0.7, 0.74, 0.74]);
  const wall = steps([16, 32, 44, 88][level]);
  if (level < 3) {
    band(out, 'glass', wall, seatRow(0, 26, lift), seatRow(1, 0, lift), boxes, 'in');
    if (level) band(out, 'concrete', wall, seatRow(0, 26, -0.7), seatRow(1, 0, -0.6), concrete, 'out');
  } else {
    const half = wall.filter((s) => s <= 0.5),
      rest = wall.filter((s) => s >= 0.5);
    for (const y of [12.05, 14.95]) {
      band(out, 'glass', half, flat(0, 26, y), flat(0, 26, y + 2.65), boxes, 'in');
      band(out, 'concrete', rest, flat(0, 26, y), flat(0, 26, y + 2.65), boxes, 'in');
      band(out, 'concrete', wall, flat(0, 26, y - 0.25, 0.996), flat(0, 26, y + 0.02, 0.996), white, 'in');
    }
    band(out, 'concrete', wall, flat(0, 26, 11.2, 1.004), flat(0, 26, 17.7, 1.004), concrete, 'out');
    band(out, 'concrete', wall, flat(0, 26, 17.6), seatRow(1, 0, -0.35), white, 'up');
    band(out, 'concrete', wall, flat(0, 26, 17.5), seatRow(1, 0, -0.65), white, 'down');
    for (let i = 0; i < 176; i++) {
      const [p, q] = [12, 17.5].map((y) => flat(0, 26, y, 0.997)(i / 176));
      ribbon(out, 'metal', p, q, 0.1, white, [-p[0], 0, -p[2]]);
    }
  }
  if (level) stairHeads(out, level);
  if (level === 3) for (const z of [-16, 16]) dugout(out, z);
}

function stairHeads(out, level) {
  for (let i = 0; i < SPOKES; i++)
    for (const [tier, { rows: real }] of tiers.entries()) {
      const a = (i * TAU) / SPOKES + 0.0057,
        o = transformed(out, a, seat(a, tiers[tier], tier ? 15 : 18));
      if (level > 1) {
        const hidden = level === 3 ? '-y +z' : '-y +z -x +x';
        openBox(o, 'concrete', [-1.25, 0, -0.35], [1.25, 2.8, 3], concrete, hidden);
      }
      const z = level > 1 ? -0.39 : -0.9;
      face(
        o,
        'plastic',
        [
          [-1.08, 0.4, z],
          [1.08, 0.4, z],
          [1.08, 2.55, z],
          [-1.08, 2.55, z],
        ],
        dark,
        [0, 0, -1],
      );
      if (level < 3) continue;
      const rail = (row, h) => rise(seat(a, tiers[tier], row), h);
      rod(out, 'metal', rail(0, 1.4), rail(real, 1.4), 0.06, steel);
      for (const t of steps(2)) rod(out, 'metal', rail(t * real, 0.3), rail(t * real, 1.4), 0.06, steel);
    }
}

/** A team shelter: a curved clear hood over a row of seats. */
function dugout(out, z) {
  const o = transformed(out, Math.PI / 2, [38.7, 0.3, z]);
  box(o, 'plastic', [-4.6, 0.3, -0.2], [4.6, 0.8, 0.25], blue);
  const arc = (a, x) => [x, 1.1 + 1.55 * Math.sin(a), 0.45 + 1.55 * Math.cos(a)];
  for (let j = 0; j < 6; j++) {
    const [a, b] = [(j * Math.PI) / 12, ((j + 1) * Math.PI) / 12];
    face(o, 'acrylic', [arc(a, -5), arc(a, 5), arc(b, 5), arc(b, -5)], [0.78, 0.86, 0.89], [0, 1, 1]);
    if (j % 2 === 0) rod(o, 'metal', arc(a, -5), arc(a, 5), 0.06, white);
  }
}

function build(out, level) {
  bowl(out, level);
  pitch(out, level);
  podium(out, level);
  walkways(out, level);
  concourses(out, level);
  lattice(out, level);
  roof(out, level);
}

// The roof's top and lining are both drawn; neither needs a back.
const sides = { open: ['acrylic', 'translucentRoof'], ground: ['membrane'] };
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, ...sides });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, ...sides });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, ...sides });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000, ...sides });
