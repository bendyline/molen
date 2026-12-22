/** BC Place's four browser levels, modeled from the curves and dimensions of its master recipe. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { loft, normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  E,
  fixed,
  lower,
  mastBase,
  mastTip,
  mix,
  roofInner,
  roofOuter,
  seat,
  tiers,
  upper,
} from '../../../../../../../../packages/worldgen/scripts/bcplace-stadium-model.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  aisles,
  band,
  beam,
  box,
  chairRows,
  ellipse,
  face,
  hoop,
  openBox,
  pitch,
  ribbon,
  rod,
  seats,
  steps,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  membrane: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
  etfe: { slot: 'wall', graph: 'etfe_film', roughness: 0.25, metallic: 0 },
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
};

const TAU = Math.PI * 2,
  BAYS = 36;
const white = [0.87, 0.88, 0.85],
  lining = [0.8, 0.82, 0.8],
  concrete = [0.56, 0.58, 0.56],
  steel = [0.53, 0.58, 0.59],
  dark = [0.02, 0.032, 0.037],
  louver = [0.24, 0.29, 0.31],
  cushion = [0.7, 0.8, 0.84],
  shade = [0.65, 0.745, 0.78],
  fascia = [0.53, 0.56, 0.57],
  mullion = [0.34, 0.38, 0.39],
  red = [0.59, 0.026, 0.038],
  grey = [0.43, 0.47, 0.48];

const details = [
  { wall: 13, bowl: 12, belt: [36, 1], folds: 2, roof: [0, 1], pod: 6 },
  { wall: 30, bowl: 36, belt: [72, 2], folds: 2, roof: [0, 0.5, 1], rows: [2, 2], pod: 12 },
  {
    wall: 44,
    bowl: 72,
    belt: [72, 3],
    folds: 4,
    roof: [0, 0.2, 0.5, 0.75, 1],
    rows: [4, 5],
    block: 1,
    pod: 24,
    net: 3,
  },
  {
    wall: 96,
    bowl: 144,
    belt: [144, 8],
    folds: 8,
    roof: steps(10),
    rows: [14, 17],
    block: 2,
    pod: 36,
    net: 7,
  },
];
const at = (curve) => (s) => curve(s * TAU);

/** The retained 1983 bowl: white fascias, set-back glazing, doors, louvers and mullions. */
function oldStructure(out, level) {
  const { wall } = details[level];
  const ring = (y, back = 0) => ellipse(96 - back, 116 - back, y);
  for (const [y, top, slot, color] of [
    [0, level ? 7.3 : 9.5, 'concrete', level ? concrete : mix(concrete, white, 0.2)],
    ...(level ? [[7.3, 9.5, 'metal', white]] : []),
    [9.5, 14.2, 'glass', [0.085, 0.14, 0.16]],
    [14.2, 16.7, 'metal', white],
    [16.7, 21.2, 'glass', [0.07, 0.12, 0.14]],
    [21.2, 23.6, 'metal', white],
    [23.6, 28.3, 'glass', [0.075, 0.12, 0.14]],
    [28.3, level ? 33 : 35.15, 'metal', fascia],
  ]) {
    // Up close the glazing stands 1.2 m behind the fascias, with a sill and a soffit.
    const back = slot === 'glass' && level > 1 ? 1.2 : 0;
    band(out, slot, wall, ring(y, back), ring(top, back), color, 'out');
    if (!back) continue;
    band(out, 'metal', wall, ring(y, back), ring(y), white, 'up');
    band(out, 'metal', wall, ring(top, back), ring(top), white, 'down');
  }
  if (level === 0) return;
  // Ventilating louvers under the cushions.
  band(out, 'metal', wall, ring(33), ring(35.15), level < 3 ? mix(louver, fascia, 0.3) : fascia, 'out');
  if (level === 3)
    for (const y of [33.03, 33.32, 33.61, 33.9, 34.19])
      band(out, 'metal', wall, ring(y, -0.12), ring(y + 0.18, -0.2), louver, 'out');
  for (let i = 0; level > 1 && i < 144; i++) {
    const a = (i * TAU) / 144,
      reach = level === 3 ? 0.06 : 0.18;
    const foot = E(a, 96 + reach, 116 + reach, 0),
      head = E(a, 96 + reach, 116 + reach, 33);
    if (level === 3) rod(out, 'metal', foot, head, 0.11, mullion);
    else ribbon(out, 'metal', foot, head, 0.12, mix(mullion, dark, 0.3), [foot[0], 0, foot[2]]);
  }
  for (let i = 0; i < BAYS; i++) {
    const a = (i * TAU) / BAYS,
      o = transformed(out, a, E(a, 96.2, 116.2, 0.2));
    if (level > 1) openBox(o, 'metal', [-2.1, -0.2, -0.4], [2.1, 3.2, 0.18], white, '-y -z');
    // Double doors between fixed lights.
    for (const [x0, x1] of level === 3
      ? [
          [-1.9, -0.67],
          [-0.59, 0.59],
          [0.67, 1.9],
        ]
      : [[-1.9, 1.9]])
      face(
        o,
        'glass',
        [
          [x0, 0.12, 0.23],
          [x1, 0.12, 0.23],
          [x1, 3, 0.23],
          [x0, 3, 0.23],
        ],
        [0.06, 0.11, 0.13],
        [0, 0, 1],
      );
  }
}

/** Eight switchback ramps stand free before the old walls. */
function ramps(out, level) {
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * TAU) / 8,
      o = transformed(out, a, E(a, 96, 116, 0));
    for (let k = 0; k < 4; k++) {
      const y = 3.5 + k * 6.6,
        side = k % 2 ? 14 : -14;
      const edge = (z, rise) => [
        [side, y + rise, z],
        [-side, y + 6.1 + rise, z],
      ];
      const deck = (low, high, normal) =>
        face(o, 'concrete', [...low, ...high.toReversed()], concrete, normal);
      if (level === 0) {
        // One leaning face stands for a flight's deck and edge.
        deck(edge(8.5, -1), edge(3.5, 0.25), [0, 1, 1]);
        continue;
      }
      if (level === 1) {
        deck(edge(8.5, -0.25), edge(8.5, 0.25), [0, 0, 1]);
        deck(edge(1.5, 0.25), edge(8.5, 0.25), [0, 1, 0]);
        deck(edge(1.5, -0.25), edge(8.5, -0.25), [0, -1, 0]);
        continue;
      }
      beam(o, 'concrete', ...edge(5, 0), 7, 0.5, concrete);
      openBox(o, 'concrete', [-15, y - 0.55, 0], [15, y + 0.04, 1.45], concrete, level === 3 ? '' : '-z');
      for (const z of [1.5, 8.5]) {
        for (const h of level === 3 ? [0.77, 1.31] : [1.31])
          rod(o, 'metal', ...edge(z, h), level === 3 ? 0.06 : 0.1, steel);
        const posts = level === 3 ? 9 : 0;
        for (let j = 0; j < posts; j++) {
          const foot = mix(...edge(z, 0.2), (j + 0.5) / posts);
          rod(o, 'metal', foot, [foot[0], foot[1] + 1.1, z], 0.06, steel);
        }
      }
    }
    if (level === 0) continue;
    for (const x of [-13.5, 13.5]) {
      if (level === 1) rod(o, 'concrete', [x, 0, 4.5], [x, 29.5, 4.5], 0.8, concrete);
      else beam(o, 'concrete', [x, 0, 4.5], [x, 29.5, 4.5], 0.72, 0.72, concrete);
    }
    openBox(o, 'concrete', [-15, -0.5, -1], [15, 0.25, 11], concrete, '-y -z');
  }
}

/** The ETFE belt leans out from the old rim to the compression ring: 36 bays of 8 x 4 cushions. */
function belt(out, level) {
  const [round, rows] = details[level].belt;
  const row = (t, rise = 0) =>
    ellipse(96 + 14 * t + rise, 116 + 14.5 * t + rise, 35.15 + 12.15 * t);
  // Up close every other line of faces stands out, as the inflated cushions do.
  const line = (k) => row(level < 2 && k === 0 ? -0.1 : k / rows, level === 3 && k % 2 ? 0.12 : 0);
  for (let k = 0; k < rows; k++)
    band(
      out,
      'etfe',
      round,
      line(k),
      line(k + 1),
      (cell) => (level && level < 3 && (cell + k) % 2 ? shade : cushion),
      'out',
    );
  if (level === 3) {
    const seam = (a, b) => ribbon(out, 'metal', a, b, 0.07, steel, [a[0], -60, a[2]]);
    for (let i = 0; i < BAYS * 8; i++)
      if (i % 8) seam(row(0, 0.15)(i / 288), row(1, 0.15)(i / 288));
    for (const t of [0.25, 0.5, 0.75])
      for (let i = 0; i < 144; i++) seam(row(t, 0.06)(i / 144), row(t, 0.06)((i + 1) / 144));
  }
  const inside = (t) => row(t, -0.2);
  band(out, 'etfe', [10, 36, 72, 72][level], inside(0), inside(1), shade, 'in');
  // White compression ring above, the rim of the old bowl below.
  const lip = (reach, y) => ellipse(110 + reach, 130.5 + reach, y);
  if (level === 0) band(out, 'metal', BAYS, lip(0, 46.5), lip(0, 47.7), white, 'out');
  else if (level === 1) band(out, 'metal', 72, lip(0.6, 46.9), lip(0.6, 48.2), white, 'out');
  else {
    hoop(out, 'metal', level === 3 ? 72 : 48, lip(0, 47.5), 1.1, 1.1, white);
    const rim = (y) => ellipse(96.5, 116.5, y);
    band(out, 'metal', 72, rim(34.6), rim(35.35), white, 'out');
    if (level === 3) band(out, 'metal', 72, ellipse(96, 116, 34.6), rim(34.6), white, 'down');
  }
  for (let i = 0; level && i < BAYS; i++) {
    const a = (i * TAU) / BAYS,
      foot = mastBase(a),
      head = roofOuter(a);
    if (level === 1) {
      const out1 = (p) => mix([0, p[1], 0], p, 1.004);
      ribbon(out, 'metal', out1(foot), out1(head), 0.9, white, [foot[0], -60, foot[2]]);
      continue;
    }
    strut(out, 'metal', foot, head, 0.72, 0.9, white);
    if (level === 3)
      openBox(
        transformed(out, a, foot),
        'metal',
        [-0.65, -0.6, -0.22],
        [0.65, 0.7, 0.7],
        white,
        '-z',
      );
  }
}

/** A fixed fabric panel's arch: `s` once round, `t` from the compression ring (0) to the opening (1). */
const fabric =
  (t, rise = 0) =>
  (s) => {
    const p = fixed(s * TAU, t);
    const arch = 2 * Math.abs(Math.sin(Math.PI * s * BAYS)) * (0.55 + 0.45 * Math.cos(2 * t * TAU));
    return [p[0], p[1] + 0.2 + rise + arch, p[2]];
  };

/** Membrane with the weave laid out in plan, as on the master, so that it runs on from face to face. */
function cloth(out, cuts, curves, color, side) {
  for (let j = 1; j < curves.length; j++)
    for (let i = 0; i < cuts; i++) {
      const [a, b] = [i / cuts, (i + 1) / cuts];
      const points = [curves[j - 1](a), curves[j - 1](b), curves[j](b), curves[j](a)];
      let normal = normalFor(...points);
      if (normal[1] * side < 0) normal = normal.map((value) => -value);
      const plan = points.map((p) => [p[0], p[2]]);
      out.addQuad('membrane', 'metric:uv', points, normal, plan, color);
    }
}

function roof(out, level) {
  const { folds, roof: depths } = details[level];
  const cuts = BAYS * folds;
  // From afar the folds run out towards the opening, whose rim is drawn level.
  const rim = ellipse(42.5, 50, 56.7);
  cloth(
    out,
    cuts,
    depths.map((t) => (level === 0 && t === 1 ? rim : fabric(t))),
    white,
    1,
  );
  if (level === 0) {
    // Cushions fill the arches between the ring's corners; a plain sheet closes the roof below.
    for (let i = 0; i < BAYS; i++)
      triangle(
        out,
        'etfe',
        [i, i + 1, i + 0.5].map((bay) => fabric(0)(bay / BAYS)),
        cushion,
        E(((i + 0.5) * TAU) / BAYS, 1, 1),
      );
    cloth(out, 12, [ellipse(109.5, 130, 46.5), ellipse(42.5, 50, 56.5)], lining, -1);
    return;
  }
  // The cushions close the arches over the ring.
  band(out, 'etfe', cuts, at(roofOuter), fabric(0), cushion, 'out');
  // The lining has coarser steps than the top, so it hangs lower in between.
  const under = (t) => fabric(t, -0.6 * Math.sin(Math.PI * t));
  if (level === 1) {
    cloth(out, BAYS, [under(0), under(0.5)], lining, -1);
    cloth(out, cuts, [under(0.5), under(1)], lining, -1);
  } else cloth(out, BAYS * (level === 3 ? 4 : 2), [0, 0.25, 0.5, 0.75, 1].map(under), lining, -1);
  if (level === 1) return;
  band(out, 'etfe', BAYS * (folds / 2), at(roofOuter), fabric(0, -0.03), cushion, 'in');

  // Clear shelf round the opening on white ribs, and the tension cables it stands on.
  const shelf = level === 3 ? 144 : 72;
  const edge = (s) => E(s * TAU, 42.5, 50, 55.7 + 2 * Math.abs(Math.sin(s * TAU * 18)));
  const inner = ellipse(39.7, 47.2, 56.3);
  band(out, 'acrylic', shelf, edge, inner, [0.66, 0.8, 0.84], 'up');
  for (let i = 0; i < shelf; i++) {
    if (level === 3) rod(out, 'metal', inner(i / shelf), edge(i / shelf), 0.09, white);
    else {
      const [p, q] = [inner, edge].map((curve) => mix(curve(i / shelf), [0, 80, 0], 0.002));
      ribbon(out, 'metal', p, q, 0.12, white, [0, 1, 0]);
    }
  }
  if (level === 3) {
    circle(out, 72, ellipse(42.2, 49.7, 54.7), 0.14, steel);
    circle(out, 72, ellipse(42.2, 49.7, 55.3), 0.14, steel);
  } else circle(out, 48, ellipse(42.2, 49.7, 55), 0.4, steel);
  seams(out, level);
  rig(out, level);
}

/** A thin cable or rail that follows a closed curve. */
function circle(out, cuts, curve, diameter, color) {
  for (let i = 0; i < cuts; i++)
    rod(out, 'metal', curve(i / cuts), curve((i + 1) / cuts), diameter, color);
}

/** Steel lines in the valleys between the bays and over the arches. */
function seams(out, level) {
  const { roof: depths, folds } = details[level];
  const up = [0, 1, 0],
    width = level === 3 ? 0.11 : 0.16;
  for (let i = 0; i < BAYS; i++)
    for (let j = 1; j < depths.length; j++) {
      const [p, q] = [depths[j - 1], depths[j]].map((t) => fabric(t, 0.05)(i / BAYS));
      ribbon(out, 'metal', p, q, width, steel, up);
    }
  if (level < 3) return;
  for (const t of [0.004, 0.5]) {
    const arch = fabric(t, 0.05),
      cuts = BAYS * folds;
    for (let i = 0; i < cuts; i++)
      ribbon(out, 'metal', arch(i / cuts), arch((i + 1) / cuts), 0.14, steel, up);
  }
}

/** What hangs from the rim of the opening: catwalk, floodlights and loudspeakers. */
function rig(out, level) {
  const round = level === 3 ? 72 : 48;
  const walk = (reach, y) => ellipse(43 + reach, 50.5 + reach, y);
  band(out, 'metal', round, walk(0, 54), walk(1.2, 54), steel, 'up');
  band(out, 'metal', round, walk(0, 53.9), walk(1.2, 53.9), steel, 'down');
  if (level === 3) circle(out, round, walk(0, 55.06), 0.07, steel);
  if (level === 3)
    for (let i = 0; i < 72; i += 2)
      rod(out, 'metal', walk(0, 54)(i / 72), walk(0, 55.06)(i / 72), 0.06, steel);
  for (let i = 0; i < BAYS; i++) {
    const a = ((i + 0.5) * TAU) / BAYS,
      o = transformed(out, a, E(a, 44.8, 52.3, 54.2));
    const half = level === 3 ? 0.23 : 0.83;
    for (const x of level === 3 ? [-0.6, 0, 0.6] : [0]) {
      openBox(o, 'metal', [x - half, -0.45, -0.35], [x + half, 0, 0.3], dark, '+y +z');
      face(
        o,
        'plastic',
        [
          [x - half + 0.03, -0.4, -0.38],
          [x + half - 0.03, -0.4, -0.38],
          [x + half - 0.03, -0.08, -0.38],
          [x - half + 0.03, -0.08, -0.38],
        ],
        white,
        [0, 0, -1],
      );
    }
    if (i % 3) continue;
    if (level === 2) box(o, 'plastic', [-0.42, -4.22, -0.8], [0.42, -0.65, -0.1], dark);
    for (let j = 0; level === 3 && j < 7; j++)
      box(o, 'plastic', [-0.42, -1.1 - j * 0.52, -0.8], [0.42, -0.65 - j * 0.52, -0.1], dark);
  }
}

/** Thirty-six masts lean out 20 degrees; stays tie them to the ring and cable nets to the middle. */
function masts(out, level) {
  const lean = Math.PI / 9;
  // Three sides are enough for a mast seen from afar.
  const section = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  if (level < 2) section.splice(0, 4, [-1.1, -1], [1.1, -1], [0, 1.4]);
  for (let i = 0; i < BAYS; i++) {
    const a = (i * TAU) / BAYS,
      foot = mastBase(a),
      tip = mastTip(a);
    const across = [-Math.cos(a), 0, Math.sin(a)],
      back = [Math.sin(a) * Math.cos(lean), -Math.sin(lean), Math.cos(a) * Math.cos(lean)];
    const ring = (center, w, d) =>
      section.map(([s, t]) => center.map((x, k) => x + s * across[k] * w + t * back[k] * d));
    loft(out, 'metal', [ring(foot, 0.78, 0.68), ring(tip, 0.3, 0.31)], white, { cap: false });
    if (level === 0) continue;
    const head = roofOuter(a),
      elbow = mix(foot, tip, 0.245);
    if (level === 1) {
      rod(out, 'metal', elbow, head, 0.85, white);
      rod(out, 'metal', head, tip, 0.2, steel);
      for (const [t, u] of [
        [0, 0.45],
        [0.45, 1],
      ])
        ribbon(out, 'metal', upper(a, t), upper(a, u), 0.2, steel, [0, 1, 0]);
      continue;
    }
    const axis = tip.map((value, k) => value - foot[k]);
    face(out, 'metal', ring(tip, 0.3, 0.31), white, axis);
    beam(out, 'metal', elbow, head, 0.85, 0.82, white);
    for (const s of [-1, 1]) {
      const low = roofOuter(a + s * 0.023),
        high = tip.map((x, k) => x + across[k] * s * 0.15);
      rod(out, 'metal', low, high, level === 3 ? 0.17 : 0.2, steel);
      if (level === 3) rod(out, 'metal', low, mix(low, high, 0.045), 0.34, white);
    }
    net(out, level, a);
  }
}

/** One bay's cable net: an upper and a lower cable to the hub, hangers and fabric carriages. */
function net(out, level, a) {
  const { net: parts } = details[level];
  for (const cable of [upper, lower])
    for (let j = 0; j < parts; j++)
      rod(
        out,
        'metal',
        cable(a, j / parts),
        cable(a, (j + 1) / parts),
        level === 3 ? 0.126 : 0.15,
        steel,
      );
    if (level < 3) return;
  for (let j = 1; j <= 10; j++) {
    const t = j / 11,
      low = lower(a, t);
    rod(out, 'metal', upper(a, t), low, 0.05, steel);
    bead(out, low, 0.22, white);
  }
  for (let j = 0; j < 10; j++)
    bead(out, mix(roofInner(a), E(a, 10, 10, 59.4), (j + 0.5) / 10), 0.2, steel);
}

/** A cable node or a fabric carriage as a closed double pyramid, 6 triangles. */
function bead(out, [x, y, z], r, color) {
  const ring = [0, 1, 2].map((k) => [
    x + r * 1.2 * Math.sin((k * TAU) / 3),
    y,
    z + r * 1.2 * Math.cos((k * TAU) / 3),
  ]);
  for (const side of [-1, 1])
    for (let k = 0; k < 3; k++) {
      const points = [ring[k], ring[(k + 1) % 3], [x, y + side * r, z]];
      triangle(out, 'metal', points, color, [0, side, 0]);
    }
}

function triangle(out, slot, points, color, facing) {
  const normal = normalFor(...points);
  const way = normal[0] * facing[0] + normal[1] * facing[1] + normal[2] * facing[2] < 0 ? -1 : 1;
  const uv = [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ];
  const look = normal.map((value) => value * way);
  out.addTriangle(slot, 'palette:#ffffff', points, look, uv, color);
}

/** The stowed roof fabric round its hub, and the four-sided screen under it. */
function hub(out, level) {
  const { pod } = details[level];
  const drum = (r, y) => Array.from({ length: pod }, (_, i) => E((i * TAU) / pod, r, r, y));
  const rings =
    level > 1
      ? [drum(8.9, 57.6), drum(9.5, 58), drum(9.5, 61.2), drum(8.8, 61.6)]
      : [drum(9.2, 57.6), drum(level ? 9.7 : 10.8, 61.6)];
  loft(out, 'metal', rings, white, { cap: level > 0 });
  if (level === 0) out.addConvexPolygon('metal', '', rings[1], [0, 1, 0], (p) => [p[0], p[2]], white);
  if (level) {
    // Thirty-six pleats bulge round the drum, the folded fabric in waves.
    const folds = level === 3 ? 6 : 2,
      waves = level === 3 ? 4 : 1;
    const crown = (t, lift) => (s) => {
      const r = 9.5 + 1.76 * t;
      return E(s * TAU, r, r, 60.8 + 1.3 * Math.abs(Math.sin(Math.PI * s * BAYS)) + lift);
    };
    const lift = (j) => (waves === 1 ? 0.3 : j % 2 ? 0.35 : 0);
    const curves = steps(waves).map((t, j) => crown(t, lift(j)));
    cloth(out, BAYS * folds, curves, white, 1);
    if (level > 1) cloth(out, BAYS * 2, [crown(0, -0.1), crown(1, -0.1)], lining, -1);
  }
  openBox(out, 'metal', [-8.5, 43.1, -6.2], [8.5, 49.3, 6.2], dark, level ? '' : '-y');
  if (level === 0) return;
  for (const y of level > 1 ? [42.98, 49.3] : [49.3])
    box(out, 'metal', [-8.7, y, -6.4], [8.7, y + 0.18, 6.4], white);
  for (const x of [-7.5, 7.5])
    for (const z of [-5.5, 5.5])
      rod(out, 'metal', [x, 49.4, z], [x, 57.7, z], level > 1 ? 0.16 : 0.3, steel);
  if (level === 1) return;
  const black = [0.007, 0.016, 0.021];
  for (const side of [-1, 1]) {
    const z = side * 6.24,
      x = side * 8.54;
    const across = [
      [-8.05, 43.3, z],
      [8.05, 43.3, z],
      [8.05, 49, z],
      [-8.05, 49, z],
    ];
    const along = [
      [x, 43.3, -5.85],
      [x, 43.3, 5.85],
      [x, 49, 5.85],
      [x, 49, -5.85],
    ];
    face(out, 'plastic', across, black, [0, 0, side]);
    face(out, 'plastic', along, black, [side, 0, 0]);
    strut(out, 'metal', [-7.5, 51, side * 4], [7.5, 51, side * 4], 0.12, 0.18, steel);
    for (let j = 0; j < 6; j++)
      rod(out, 'metal', [-7.5 + j * 2.5, 51, side * 4], [-5 + j * 2.5, 54, side * 4], 0.12, steel);
  }
}

/** Two chairs in three are red, the others grey; a cell only leans towards one of them. */
function chairColor(level) {
  const lean = [0, 0.15, 0.2, 0.25][level];
  return (cell, row) => {
    const other = (cell * 17 + row * 7) % 19 < 13 ? 0 : 1;
    const share = 0.32 + (other - 0.32) * lean;
    return red.map((value, i) => value + (grey[i] - value) * share);
  };
}

function bowl(out, level) {
  const { bowl: round, rows, block } = details[level];
  const blocks = block ? aisles(BAYS, block, 0.125) : undefined;
  const cuts = blocks?.cuts ?? round;
  const lift = level > 1 ? 0.34 : 0;
  const row = (tier, n) =>
    at((a) => {
      const [x, y, z] = seat(a, tiers[tier], n);
      return [x, y + lift, z];
    });
  const flat = (curve, y) => (s) => [curve(s)[0], y, curve(s)[2]];
  const front = row(0, 0),
    below = row(0, 28),
    above = row(1, 0);
  const suites = [0.06, 0.1, 0.13];
  if (level === 0) {
    const color = chairColor(0)(0, 0);
    band(out, 'plastic', cuts, flat(front, 0), flat(above, 12), color, 'up');
    band(out, 'glass', cuts, flat(above, 12), above, suites, 'in');
    band(out, 'plastic', cuts, above, ellipse(95, 115, 35.1), color, 'up');
    return;
  }
  for (const [k, tier] of tiers.entries()) {
    const rake = (t) => at((a) => seat(a, tier, t * tier.rows));
    const shape = { cuts, rows: rows[k], rake, color: chairColor(level) };
    if (level === 1) seats(out, shape);
    else chairRows(out, { ...shape, aisle: (c) => (blocks.isAisle(c) ? concrete : undefined) });
  }
  band(out, 'concrete', cuts, flat(front, 0), front, concrete, 'in');
  if (level > 1)
    band(out, 'concrete', round, row(1, 38), ellipse(95.6, 115.6, 35.1), concrete, 'up');

  // Hospitality belt between the tiers: a glazed wall set back under the upper one.
  const back = at((a) => {
    const reach = (p) => Math.hypot(p[0], p[2]);
    const r = Math.max(reach(seat(a, tiers[0], 28)), reach(seat(a, tiers[1], 0))) + 0.5;
    return E(a, r, r);
  });
  band(out, 'concrete', round, below, flat(back, 12.2), concrete, 'up');
  band(out, 'glass', round, flat(back, 12.2), flat(back, 16.45), suites, 'in');
  band(out, 'concrete', round, flat(above, 16.45), above, white, 'in');
  if (level === 1) return;
  band(out, 'concrete', round, flat(back, 16.45), flat(above, 16.45), white, 'down');
  for (let i = 0; i < round; i++) {
    const [x, , z] = back(i / round).map((value) => value * 0.998);
    ribbon(out, 'metal', [x, 12.2, z], [x, 16.45, z], 0.1, white, [-x, 0, -z]);
  }
  // Stair heads in every aisle, with a handrail up the steps.
  for (const [k, tier] of tiers.entries())
    for (let i = 0; i < BAYS; i++) {
      const a = (i * TAU) / BAYS + 0.0109,
        mouth = transformed(out, a, seat(a, tier, k ? 12 : 19));
      const hidden = level === 3 ? '-y +z' : '-y +z -x +x';
      openBox(mouth, 'concrete', [-1.2, 0, -0.25], [1.2, 2.4, 3], concrete, hidden);
      face(
        mouth,
        'plastic',
        [
          [-1.04, 0.4, -0.28],
          [1.04, 0.4, -0.28],
          [1.04, 2.2, -0.28],
          [-1.04, 2.2, -0.28],
        ],
        dark,
        [0, 0, -1],
      );
      if (level < 3) continue;
      const rail = (n, h) => seat(a, tier, n).map((value, axis) => value + (axis === 1 ? h : 0));
      rod(out, 'metal', rail(0, 1.4), rail(tier.rows, 1.4), 0.06, steel);
      for (const t of steps(4))
        rod(out, 'metal', rail(t * tier.rows, 0.3), rail(t * tier.rows, 1.4), 0.06, steel);
    }
}

function build(out, level) {
  oldStructure(out, level);
  ramps(out, level);
  belt(out, level);
  masts(out, level);
  roof(out, level);
  hub(out, level);
  bowl(out, level);
  pitch(out, level);
}

// The roof's top and lining are both drawn; neither needs a back.
const sides = { open: ['acrylic'], ground: ['membrane'] };
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000, ...sides });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000, ...sides });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000, ...sides });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000, ...sides });
