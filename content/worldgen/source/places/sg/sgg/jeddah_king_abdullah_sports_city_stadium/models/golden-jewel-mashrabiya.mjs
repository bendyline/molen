/**
 * King Abdullah Sports City main stadium (Jeddah): a nearly round golden shell of open triangles, a
 * pale ring roof and three tiers of seats round a football pitch.
 *
 * Plan: the shell follows the mapped stadium outline, the roof opening the mapped inner outline.
 * Inside: the tier edges, the 24 bays, the lattice brackets and the roof rim are measured in one
 * open photograph, with the pitch markings and the mapped opening as the scale.
 * The golden shell follows published text and is not checked against an open photograph.
 *
 * +Z runs along the pitch (bearing 117 degrees), +X across it; y = 0 is the ground.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.92 },
  wall: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.1, roughness: 0.6 },
  mesh: { graph: 'metal_painted', slot: 'trim', metallic: 0.4, roughness: 0.52 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.12, roughness: 0.56 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'shaded stadium concourse',
    slot: 'window',
    metallic: 0.05,
    roughness: 0.5,
  },
  field: {
    localRef: 'palette:#ffffff',
    name: 'pitch, markings and seats',
    slot: 'foundation',
    metallic: 0,
    roughness: 0.86,
  },
};
const gold = rgb('c39a5b'),
  honey = rgb('d6b06c'),
  umber = rgb('4b3d2b'),
  membrane = rgb('dcdbd2'),
  silver = rgb('cccbc4'),
  soffit = rgb('d9d4c2'),
  steel = rgb('cfd0ca'),
  concrete = rgb('aaa79c'),
  paving = rgb('b9b2a3'),
  dark = rgb('3a3f44'),
  night = rgb('2b2f36'),
  fascia = rgb('c3c8cb'),
  board = rgb('26508c'),
  grass = rgb('4a8038'),
  grassLight = rgb('579143'),
  apron = rgb('6f7d62'),
  paint = rgb('e8e9e1'),
  lamp = rgb('f4f6f2'),
  vomitory = rgb('d6d2c6');
/** Seats: mostly red below, tan and cream above; the mixture seen from a distance. */
const seats = [
  [rgb('b5745a'), rgb('aa7d5e'), rgb('bd674d')],
  [rgb('b38366'), rgb('ac8a68'), rgb('ba775c')],
  [rgb('b59f7a'), rgb('c1af8c'), rgb('b18d69')],
];

const TAU = Math.PI * 2;
const { abs, cos, sin, sqrt, PI } = Math;
const mix = (a, b, t) => a + (b - a) * t;
const shade = (c, f) => c.map((v) => v * f);
/** Point on the oval with half widths [across, along] and height. */
const at = (t, [across, along, y]) => [across * cos(t), y, along * sin(t)];
const between = (f, g, k) => (t) => f(t).map((v, i) => mix(v, g(t)[i], k));

const BAYS = 24;
const BAY = TAU / BAYS;
/** Mapped outline of the stadium and mapped opening of the roof. */
const OUTER = [132.4, 140.3];
const OPENING = [68, 81.5];
const EAVE = 48.4;
const RIM = 54.6;
const HEAD = 49.6;
const out4 = (d, y) => () => [OUTER[0] - d, OUTER[1] - d, y];

// Tiers: ovals drawn out towards the corners of the pitch. The upper tier is deep along the sides
// and shallow behind the goals.
const full = (across, along, y, n) => (t) => {
  const k = (abs(cos(t)) ** n + abs(sin(t)) ** n) ** (-1 / n);
  return [across * k, along * k, y];
};
const front = full(57.5, 80, 1.2, 2.5);
const curb = full(57.5, 80, 0.3, 2.5);
const lowerBack = full(80, 98.5, 10.6, 2.5);
const middleFront = full(78.5, 96.5, 12.8, 2.5);
const middleBack = full(94.5, 112.5, 24.2, 2.3);
const upperFront = full(93, 111, 26.8, 2.3);
const upperRise = (t) => 4.2 + 9.3 * abs(cos(t)) ** 3.5;
const upperTop = (t) => {
  const run = upperRise(t) / 0.7;
  return full(93 + run, 111 + run, 26.8 + upperRise(t), 2.3)(t);
};
const grow = (f, d, up) => (t) => f(t).map((v, i) => (i < 2 ? v + d : v + up));
const walkway = grow(upperTop, 0.5, -0.4);
const backWall = (y) => full(122.5, 128.5, y, 2.2);
/** Concrete support at the middle of a bay, and the top of its crosshead. */
const bent = (t) => grow(upperTop, 2.4, 3.4)(t);
const crownTip = (t) => [...grow(upperTop, 3.4, 0)(t).slice(0, 2), 48];

function directions(perBay) {
  const n = BAYS * perBay;
  return Array.from({ length: n }, (_, i) => (TAU * i) / n);
}
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
/** Quad turned towards `hint`. */
function face(out, slot, a, b, c, d, hint, tint) {
  const n = cross(sub(c, a), sub(d, b));
  if (dot(n, hint) >= 0) quad4(out, slot, a, b, c, d, tint);
  else quad4(out, slot, d, c, b, a, tint);
}
function facet(out, slot, a, b, c, hint, tint) {
  if (dot(cross(sub(b, a), sub(c, a)), hint) >= 0) tri(out, slot, a, b, c, tint);
  else tri(out, slot, c, b, a, tint);
}
/** Surface between two ovals; `hint` is 1 outwards, -1 inwards, or a vector. */
function sheet(out, slot, dirs, inner, outer, hint, tint) {
  dirs.forEach((a, i) => {
    const b = i + 1 < dirs.length ? dirs[i + 1] : TAU + dirs[0];
    const m = (a + b) / 2;
    const h = typeof hint === 'number' ? [cos(m) * hint, 0, sin(m) * hint] : hint;
    const c = typeof tint === 'function' ? tint(i, m) : tint;
    face(out, slot, at(a, inner(a)), at(a, outer(a)), at(b, outer(b)), at(b, inner(b)), h, c);
  });
}

/** One facet of the shell: a frame with an opening near by, a dark triangle on a closed facet from afar. */
function screen(out, corners, hint, tint, hole, painted) {
  if (!hole || painted) facet(out, 'mesh', ...corners, hint, tint);
  if (!hole) return;
  const mid = corners[0].map((_, i) => (corners[0][i] + corners[1][i] + corners[2][i]) / 3);
  const inner = corners.map((p) => p.map((v, i) => mix(mid[i], v, hole)));
  if (painted) {
    const shown = inner.map((p) => p.map((v, i) => v + hint[i] * painted));
    facet(out, 'glass', ...shown, hint, umber);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    face(out, 'mesh', corners[i], corners[j], inner[j], inner[i], hint, tint);
  }
}
/** The shell leans out from the concourse, is widest at half height and leans back to the eave. */
const SHELL_FOOT = 9.4;
const shellAt = (r) => {
  const inset = r < 0.5 ? 9 * (1 - 2 * r) ** 2 : 3.6 * (2 * r - 1) ** 2;
  return [OUTER[0] - inset, OUTER[1] - inset, mix(SHELL_FOOT, EAVE, r)];
};
function shell(out, level) {
  const spans = { master: 72, street: 72, district: 48, skyline: 24 }[level];
  const rows = { master: 5, street: 5, district: 4, skyline: 2 }[level];
  const painted = { master: 0, street: 0.09, district: 0.25, skyline: 0.6 }[level];
  const node = (i, j) => at(((i + (j % 2) / 2) * TAU) / spans, shellAt(j / rows));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < spans; i++) {
      const m = ((i + 0.5) * TAU) / spans;
      const hint = [cos(m), 0, sin(m)];
      const shift = j % 2;
      const facets = [
        [node(i, j), node(i + 1, j), node(i + shift, j + 1)],
        [node(i, j + 1), node(i + 1, j + 1), node(i + 1 - shift, j)],
      ];
      facets.forEach((corners, k) => {
        const pick = (i * 7 + j * 5 + k * 3) % 11;
        const tint = shade(pick % 3 ? gold : honey, 0.9 + 0.022 * pick);
        screen(out, corners, hint, tint, pick !== 4 ? (pick % 4 ? 0.62 : 0.76) : 0, painted);
      });
    }
  if (level !== 'master') return;
  const dirs = directions(3);
  const steps = 5;
  const lining = (k) => () => {
    const [x, z, y] = shellAt(k / steps);
    return [x - 2.6, z - 2.6, y];
  };
  for (let k = 0; k < steps; k++) sheet(out, 'glass', dirs, lining(k), lining(k + 1), 1, umber);
}
function concourse(out, dirs, level) {
  sheet(out, 'base', dirs, out4(0.4, -5), out4(0.4, 0.7), 1, concrete);
  sheet(out, 'base', dirs, out4(12.4, 0.7), out4(0.4, 0.7), UP, paving);
  sheet(out, 'glass', dirs, out4(12.4, 0.7), out4(12.4, SHELL_FOOT), 1, (i) =>
    shade(dark, 0.94 + 0.05 * (i % 3)),
  );
  sheet(out, 'wall', dirs, out4(12.4, SHELL_FOOT), out4(9, SHELL_FOOT), DOWN, concrete);
  if (level === 'skyline' || level === 'district') return;
  const columns = 48;
  for (let i = 0; i < columns; i++) {
    const t = ((i + 0.5) * TAU) / columns;
    const [x, , z] = at(t, out4(10.2, 0)());
    beam(out, 'wall', [x, 0.7, z], [x, SHELL_FOOT, z], 1, 1, concrete);
  }
}

/** Lower edge of the membrane at the opening: an arch in every bay between two bracket heads. */
const archY = (t) => {
  const u = ((((t / BAY) % 1) + 1) % 1) * 2 - 1;
  return HEAD + 0.3 + 3.9 * sqrt(Math.max(0, 1 - u * u));
};
function roof(out, level) {
  const near = level === 'master' || level === 'street';
  const perBay = near ? 4 : level === 'district' ? 2 : 1;
  const dirs = directions(perBay);
  const rows = near ? 4 : level === 'district' ? 2 : 1;
  const inner = (y) => () => [...OPENING, y];
  const top = (k) => (t) => {
    const ridge = near ? 0.55 * sin(PI * k) * cos(BAYS * t) : 0;
    const e = shellAt(1);
    return [
      mix(e[0], OPENING[0], k),
      mix(e[1], OPENING[1], k),
      mix(EAVE, RIM, 1 - (1 - k) ** 1.35) - ridge,
    ];
  };
  for (let k = 0; k < rows; k++)
    sheet(out, 'roof', dirs, top((k + 1) / rows), top(k / rows), UP, (i) =>
      shade(k ? membrane : silver, 0.97 + 0.03 * ((i + k) % 2)),
    );
  if (!near) {
    sheet(out, 'roof', dirs, inner(HEAD + 1.6), inner(RIM), -1, membrane);
    sheet(out, 'roof', dirs, inner(HEAD + 1.6), backWall(EAVE - 0.5), DOWN, soffit);
    return;
  }
  sheet(out, 'roof', dirs, (t) => [...OPENING, archY(t)], inner(RIM), -1, membrane);
  // Underside: a fan of white membrane over every bracket pair, dark panels between the fans.
  const fan = 4;
  const step = BAY / fan;
  for (let b = 0; b < BAYS; b++) {
    const start = b * BAY;
    const middle = start + BAY / 2;
    const tip = at(middle, crownTip(middle));
    const rib = (i, k) => {
      const t = start + i * step;
      const p = at(t, [...OPENING, archY(t)]);
      const q = p.map((v, n) => mix(v, tip[n], k));
      q[1] += 1.1 * sin(PI * k) * sin((PI * i) / fan);
      return q;
    };
    for (let i = 0; i < fan; i++) {
      face(out, 'roof', rib(i, 0), rib(i + 1, 0), rib(i + 1, 0.5), rib(i, 0.5), DOWN, soffit);
      facet(out, 'roof', rib(i, 0.5), rib(i + 1, 0.5), tip, DOWN, shade(soffit, 0.95));
    }
    const head = at(start, [...OPENING, archY(start)]);
    const before = at(start - BAY / 2, crownTip(start - BAY / 2));
    const half = head.map((v, n) => mix(v, tip[n], 0.5));
    const halfBefore = head.map((v, n) => mix(v, before[n], 0.5));
    facet(out, 'glass', head, half, halfBefore, DOWN, night);
    face(out, 'glass', half, halfBefore, before, tip, DOWN, night);
    for (let i = 0; i < fan; i++) {
      const [p, q] = [i / fan, (i + 1) / fan];
      const along = (k) => before.map((v, n) => mix(v, tip[n], k));
      const wall = (k) => at(middle + (k - 1) * BAY, backWall(EAVE - 1)(middle + (k - 1) * BAY));
      face(out, 'glass', along(p), along(q), wall(q), wall(p), DOWN, night);
    }
  }
}

/** Lattice brackets: two fan out from every concrete support to the heads on either side. */
function brackets(out, level) {
  const master = level === 'master';
  const lacing = master ? 5 : 2;
  for (let b = 0; b < BAYS; b++) {
    const middle = (b + 0.5) * BAY;
    const foot = at(middle, bent(middle));
    const along = [-sin(middle), 0, cos(middle)];
    const across = [cos(middle), 0, sin(middle)];
    const move = (p, u, v, y = 0) => p.map((n, i) => n + along[i] * u + across[i] * v + (i === 1 ? y : 0));
    // Crosshead on two short columns.
    beam(out, 'wall', move(foot, -3.6, 0, -0.5), move(foot, 3.6, 0, -0.5), 1.3, 1, concrete);
    for (const s of [-1, 1])
      beam(out, 'wall', move(foot, 2.7 * s, 0, -4.4), move(foot, 2.7 * s, 0, -1), 1, 1, concrete);
    for (const s of [-1, 1]) {
      const head = at(middle + (s * BAY) / 2, [OPENING[0] + 1.6, OPENING[1] + 1.6, HEAD]);
      const low = move(foot, 1.6 * s, 0, 0.1);
      const rootY = 46.9 - foot[1];
      const roots = [move(foot, 0.4 * s, 1.5, rootY), move(foot, 4 * s, 1.5, rootY)];
      const heads = [move(head, -0.5 * s, 0, 0.1), move(head, 0.5 * s, 0, 0.1)];
      beam(out, 'steel', low, head, 0.62, 0.62, steel);
      roots.forEach((r, k) => {
        beam(out, 'steel', r, heads[k], 0.46, 0.46, steel);
        beam(out, 'steel', low, r, 0.46, 0.46, steel);
      });
      const node = (p, q, k) => p.map((v, i) => mix(v, q[i], k / (lacing + 0.6)));
      for (let k = 0; k < lacing; k++) {
        const sides = master ? [0, 1] : [k % 2];
        for (const n of sides)
          beam(out, 'steel', node(roots[n], heads[n], k), node(low, head, k + 1), 0.26, 0.26, steel);
        if (master && k)
          beam(out, 'steel', node(roots[k % 2], heads[k % 2], k), node(roots[(k + 1) % 2], heads[(k + 1) % 2], k), 0.24, 0.24, steel);
      }
    }
    // Lamps hang at the heads.
    const t = b * BAY;
    const lampAt = at(t, [OPENING[0] + 5, OPENING[1] + 5, HEAD - 3.2]);
    const [dx, dz] = [cos(t), sin(t)];
    const corner = (u, v) => [lampAt[0] - dz * u + dx * v * 0.5, lampAt[1] + v, lampAt[2] + dx * u + dz * v * 0.5];
    face(out, 'field', corner(-2.6, -1.7), corner(2.6, -1.7), corner(2.6, 1.7), corner(-2.6, 1.7), [-dx, 0, -dz], lamp);
  }
  // Ring that joins the heads.
  const ring = directions(master ? 2 : 1);
  const chords = [
    [1.6, HEAD],
    [4.6, HEAD + 0.5],
  ].slice(0, master ? 2 : 1);
  ring.forEach((a, i) => {
    const b = (i + 1) % ring.length ? ring[i + 1] : TAU;
    const p = (t, [d, y]) => at(t, [OPENING[0] + d, OPENING[1] + d, y]);
    for (const c of chords) beam(out, 'steel', p(a, c), p(b, c), 0.44, 0.44, steel);
    if (!master) return;
    const [c, d] = i % 2 ? chords : [chords[1], chords[0]];
    beam(out, 'steel', p(a, c), p(b, d), 0.26, 0.26, steel);
  });
}

function bowl(out, dirs, level) {
  const near = level === 'master' || level === 'street';
  const rows = { master: [6, 5, 4], street: [4, 3, 3], district: [2, 2, 2], skyline: [1, 1, 1] }[level];
  const tiers = [
    [front, lowerBack],
    [middleFront, middleBack],
    [upperFront, upperTop],
  ];
  tiers.forEach(([low, high], n) => {
    for (let k = 0; k < rows[n]; k++)
      sheet(out, 'field', dirs, between(low, high, k / rows[n]), between(low, high, (k + 1) / rows[n]), UP, (i) => {
        const pick = (i * 5 + k * 7 + n) % 9;
        return shade(seats[n][pick % 3], 0.95 + 0.012 * pick);
      });
  });
  // Ribbon boards on the front of the two upper tiers, and the dark concourse behind each tier.
  for (const [low, y0, back] of [
    [middleFront, 11.3, lowerBack],
    [upperFront, 25.2, middleBack],
  ]) {
    const foot = (t) => [low(t)[0], low(t)[1], y0];
    const inside = (t) => [back(t)[0], back(t)[1], y0];
    sheet(out, 'wall', dirs, foot, low, -1, fascia);
    if (level === 'skyline') continue;
    sheet(out, 'wall', dirs, foot, inside, DOWN, concrete);
    sheet(out, 'glass', dirs, back, inside, -1, night);
  }
  sheet(out, 'wall', dirs, curb, front, -1, fascia);
  if (level === 'skyline') {
    sheet(out, 'glass', dirs, upperTop, backWall(EAVE - 0.5), -1, night);
    return;
  }
  const wallFoot = (t) => backWall(walkway(t)[2])(t);
  // Walkway behind the upper tier and the dark wall that closes the bowl under the roof.
  sheet(out, 'wall', dirs, upperTop, grow(upperTop, 0.3, 1), -1, concrete);
  sheet(out, 'wall', dirs, grow(upperTop, 0.3, 1), walkway, 1, concrete);
  sheet(out, 'wall', dirs, walkway, wallFoot, UP, concrete);
  sheet(out, 'glass', dirs, wallFoot, backWall(EAVE - 1), -1, night);
  if (!near) return;
  // Lit ribbon boards along the two sides.
  for (const [edge, y] of [
    [middleFront, 11.6],
    [upperFront, 25.5],
  ]) {
    const line = (up) => (t) => [...grow(edge, -0.06, 0)(t).slice(0, 2), y + up];
    sheet(out, 'field', dirs, line(0), line(0.95), -1, (i, m) => (abs(cos(m)) > 0.5 ? board : fascia));
  }
  // Stairs between the blocks, and the pale entrances of the middle tier.
  tiers.forEach(([low, high], n) => {
    for (let i = 0; i < 48; i++) {
      const t = ((i + 0.5) * TAU) / 48;
      const [p, q] = [at(t, low(t)), at(t, high(t))];
      const side = [-sin(t) * 0.7, 0, cos(t) * 0.7];
      const lift = (v, s) => [v[0] + side[0] * s, v[1] + 0.12, v[2] + side[2] * s];
      face(out, 'field', lift(p, -1), lift(p, 1), lift(q, 1), lift(q, -1), UP, concrete);
      if (n !== 1 || level !== 'master') continue;
      const c = p.map((v, k) => mix(v, q[k], 0.22));
      const d = [cos(t), 0, sin(t)];
      beam(out, 'wall', [c[0], c[1] + 0.5, c[2]], [c[0] + d[0] * 2.8, c[1] + 0.5, c[2] + d[2] * 2.8], 3, 2.6, vomitory);
    }
  });
  if (level !== 'master') return;
  // The one screen that the photograph shows, over the stand behind a goal.
  const x = 10.5;
  const z = 111;
  beam(out, 'steel', [-x, 40.2, z + 0.3], [x, 40.2, z + 0.3], 0.5, 8.6, dark);
  face(out, 'field', [-x + 0.4, 36.4, z], [x - 0.4, 36.4, z], [x - 0.4, 44, z], [-x + 0.4, 44, z], [0, 0, -1], board);
  for (const s of [-1, 1]) beam(out, 'steel', [6 * s, 28, z + 0.4], [6 * s, 36, z + 0.4], 0.7, 0.7, steel);
}

function pitch(out, dirs, level) {
  const near = level === 'master' || level === 'street';
  const centre = [0, 0.3, 0];
  dirs.forEach((a, i) => {
    const b = i + 1 < dirs.length ? dirs[i + 1] : TAU;
    facet(out, 'field', centre, at(a, curb(a)), at(b, curb(b)), UP, level === 'skyline' ? grass : apron);
  });
  if (level === 'skyline') return;
  const flat = (x0, z0, x1, z1, y, tint) =>
    face(out, 'field', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP, tint);
  flat(-38.7, -60.6, 38.7, 60.6, 0.38, grass);
  const stripes = near ? 14 : 6;
  for (let i = 0; i < stripes; i += 2)
    flat(-34, -52.5 + (105 * i) / stripes, 34, -52.5 + (105 * (i + 1)) / stripes, 0.44, grassLight);
  const y = 0.5;
  const w = 0.09;
  for (const z of [-52.5, 0, 52.5]) flat(-34, z - w, 34, z + w, y, paint);
  for (const x of [-34, 34]) flat(x - w, -52.5, x + w, 52.5, y, paint);
  if (!near) return;
  for (const s of [-1, 1])
    for (const [half, depth] of [
      [20.16, 16.5],
      [9.16, 5.5],
    ]) {
      const line = s * (52.5 - depth);
      flat(-half, line - w, half, line + w, y, paint);
      for (const x of [-half, half])
        flat(x - w, Math.min(line, s * 52.5), x + w, Math.max(line, s * 52.5), y, paint);
    }
  const n = 24;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(TAU * i) / n, (TAU * (i + 1)) / n];
    face(out, 'field', at(a, [9.06, 9.06, y]), at(a, [9.24, 9.24, y]), at(b, [9.24, 9.24, y]), at(b, [9.06, 9.06, y]), UP, paint);
  }
  for (const s of [-1, 1]) {
    for (const x of [-3.72, 3.72]) beam(out, 'field', [x, 0.4, 52.5 * s], [x, 2.9, 52.5 * s], 0.14, 0.14, paint);
    beam(out, 'field', [-3.79, 2.9, 52.5 * s], [3.79, 2.9, 52.5 * s], 0.14, 0.14, paint);
  }
}

function build(out, level) {
  const dirs = directions({ master: 4, street: 4, district: 2, skyline: 1 }[level]);
  pitch(out, dirs, level);
  bowl(out, dirs, level);
  concourse(out, dirs, level);
  shell(out, level);
  roof(out, level);
  if (level === 'master' || level === 'street') brackets(out, level);
}
const options = { bowl: true };
export const buildMaster = outward((out) => build(out, 'master'), { ...options, maxTriangles: 40000 });
export const buildStreet = outward((out) => build(out, 'street'), { ...options, maxTriangles: 16000 });
export const buildDistrict = outward((out) => build(out, 'district'), { ...options, maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { ...options, maxTriangles: 1000 });
