/**
 * Stade Nelson Mandela, Baraki (Algiers): a round bowl on a broad two-storey deck, white bands
 * stepping up the long sides, a floating roof disc with an oval opening, and four arched trusses
 * that spring from four concrete towers beside the short ends.
 *
 * Plan from the mapped roof edge and opening. Heights are solved from six open photographs with the
 * mapped roof edge as the scale and the motorways as the standpoints.
 * +Z is the long side with the name (north-north-east); y = 0 is the ground, the deck lies at DECK.
 */
import { beam, loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  footing: { graph: 'concrete_panel', slot: 'foundation', roughness: 0.88, metallic: 0 },
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.62, metallic: 0.08 },
  band: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.1 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.12 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'shaded concourse behind the bands',
    slot: 'window',
    roughness: 0.5,
    metallic: 0.04,
  },
  pitch: {
    localRef: 'palette:#ffffff',
    name: 'turf and pitch markings',
    slot: 'foundation',
    roughness: 0.88,
    metallic: 0,
  },
  seat: {
    localRef: 'palette:#ffffff',
    name: 'stadium seats',
    slot: 'trim',
    roughness: 0.82,
    metallic: 0,
  },
};
const white = rgb('e9e7e0'),
  roofTint = rgb('dedacd'),
  innerRoof = rgb('d3cab8'),
  translucent = rgb('c3ccd0'),
  soffit = rgb('c9b698'),
  soffitDark = rgb('8f8877'),
  steel = rgb('ece6d6'),
  concrete = rgb('aaa595'),
  paving = rgb('b3ada0'),
  darkBay = rgb('2c323b'),
  recess = rgb('3c4148'),
  green = rgb('1f7f5b'),
  turf = rgb('4f7c3c'),
  turfLight = rgb('5a8a45'),
  line = rgb('e8e8e0'),
  cream = rgb('c9c1a8'),
  creamDark = rgb('b0a78e'),
  slate = rgb('6d7072'),
  slateLight = rgb('83857f'),
  track = rgb('b98a55'),
  letter = rgb('8f9396');

const TAU = Math.PI * 2;
const DECK = 6;
const FOOT = -8;
const TOWER = [97.7, 35.9];
const CORNER = Math.atan2(TOWER[1], TOWER[0]);
const { abs, cos, sin, PI } = Math;
const at = (a, r, y) => [r * cos(a), y, r * sin(a)];
const mix = (a, b, t) => a + (b - a) * t;

/** Mapped roof edge and roof opening. */
const edgeR = (a) => 112.3 + 5.3 * cos(2 * a) - 1.5 * cos(4 * a);
const holeR = (a) => 51 + 10.35 * cos(2 * a) - 1.65 * cos(4 * a);
/** Top of the white roof edge: high over the long sides, low over the short ends. */
const edgeY = (a) => {
  const c = cos(2 * a);
  return DECK + 20.17 - 4.19 * c - 0.24 * (1 - c * c) - 0.77 * c * (1 - c * c);
};
/** Rim of the stands. */
const rimY = (a) => DECK + 10.2 + 10.4 * sin(a) ** 4;
/** The facade leans out as it rises. */
const LEAN = 0.2;
const facadeR = (a, y) => edgeR(a) - 13.5 + LEAN * (y - DECK);
/** Outline of the deck, kept clear of the service road behind the south side. */
const deckR = (a) => edgeR(a) + 21 + 7 * Math.min(1, abs(cos(a)) + Math.max(0, sin(a)));

/** Ring of the trusses: long arches bow out, short arches bow in, the towers stand at the corners. */
const isLong = (a) => abs(sin(a)) > sin(CORNER) - 1e-9;
function trussPoint(long, side, t) {
  if (long) {
    const x = TOWER[0] * t;
    return {
      p: [x, side * (60.5 - (60.5 - TOWER[1]) * abs(t) ** 1.6)],
      base: DECK + 21.5 + 8.1 * (1 - abs(t) ** 2.2),
      top: DECK + 26.2 + 17 * (1 - abs(t) ** 2.2),
    };
  }
  const z = TOWER[1] * t;
  return {
    p: [side * (83 + (TOWER[0] - 83) * abs(t) ** 2.2), z],
    base: DECK + 21.5 + 5.1 * (1 - t * t),
    top: DECK + 26.2 + 6.8 * (1 - t * t),
  };
}
/** Radius and roof height of the truss ring in direction a. */
function ringAt(a) {
  const long = isLong(a);
  const side = Math.sign(long ? sin(a) : cos(a)) || 1;
  let lo = -1,
    hi = 1;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    const { p } = trussPoint(long, side, m);
    const turn = p[0] * sin(a) - p[1] * cos(a);
    if (long ? turn * side < 0 : turn * side > 0) lo = m;
    else hi = m;
  }
  const { p, base } = trussPoint(long, side, (lo + hi) / 2);
  return { r: Math.hypot(...p), y: base };
}
const holeY = (a) => DECK + 29.4 - 1.7 * cos(2 * a);

/** Directions of the roof grid; the four tower directions are always among them. */
function directions(ends, sides) {
  const list = [];
  const span = (from, to, n) => {
    for (let i = 0; i < n; i++) list.push(from + ((to - from) * i) / n);
  };
  span(-CORNER, CORNER, ends);
  span(CORNER, PI - CORNER, sides);
  span(PI - CORNER, PI + CORNER, ends);
  span(PI + CORNER, TAU - CORNER, sides);
  return list;
}
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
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
/** Surface between two rings given as functions of the direction. */
function sheet(out, slot, dirs, inner, outer, hint, tint) {
  dirs.forEach((a, i) => {
    const b = dirs[(i + 1) % dirs.length];
    const m = (a + (b < a ? b + TAU : b)) / 2;
    const h = hint === 'up' ? [0, 1, 0] : hint === 'down' ? [0, -1, 0] : at(m, hint, 0);
    const c = typeof tint === 'function' ? tint(i, m) : tint;
    face(out, slot, at(a, ...inner(a)), at(a, ...outer(a)), at(b, ...outer(b)), at(b, ...inner(b)), h, c);
  });
}
const UP = [0, 1, 0];
/** Four-sided pier in direction a; its outer face runs from [r, y] at the foot to [r, y] at the head. */
function pier(out, slot, a, foot, head, half, depth, tint) {
  const side = [-sin(a) * half, 0, cos(a) * half];
  const corner = ([r, y], s, d) => at(a, r - d, y).map((v, i) => v + side[i] * s);
  const hints = [at(a, 1, 0), side, at(a, -1, 0), side.map((v) => -v)];
  const loop = [
    [-1, 0],
    [1, 0],
    [1, depth],
    [-1, depth],
  ];
  loop.forEach(([s, d], i) => {
    const [t, e] = loop[(i + 1) % 4];
    face(out, slot, corner(foot, s, d), corner(foot, t, e), corner(head, t, e), corner(head, s, d), hints[i], tint);
  });
}

function roof(out, dirs, level) {
  const edge = (a) => [edgeR(a), edgeY(a)];
  const lip = (a) => [edgeR(a) - 0.7, edgeY(a) - 1.35];
  const ring = (a) => {
    const { r, y } = ringAt(a);
    return [r, y];
  };
  const mid = (a) => {
    const [r, y] = ring(a);
    return [mix(edgeR(a), r, 0.5), mix(edgeY(a), y, 0.58)];
  };
  const hole = (a) => [holeR(a), holeY(a)];
  const glazing = (a) => [holeR(a) + 9, holeY(a) - 0.55];
  const under = (a) => [holeR(a) + 0.4, holeY(a) - 1.5];
  const underMid = (a) => [mix(edgeR(a), ringAt(a).r, 0.42), mix(edgeY(a), ringAt(a).y, 0.4) - 2.3];
  const full = level !== 'skyline';
  if (full) {
    sheet(out, 'roof', dirs, mid, edge, 'up', roofTint);
    sheet(out, 'roof', dirs, ring, mid, 'up', roofTint);
    sheet(out, 'roof', dirs, glazing, ring, 'up', innerRoof);
    sheet(out, 'roof', dirs, hole, glazing, 'up', (i) =>
      i % 2 ? translucent : translucent.map((v) => v * 0.94),
    );
    sheet(out, 'roof', dirs, underMid, lip, 'down', soffit);
    sheet(out, 'roof', dirs, under, underMid, 'down', soffitDark);
    sheet(out, 'band', dirs, under, hole, -1, steel);
  } else {
    sheet(out, 'roof', dirs, ring, edge, 'up', roofTint);
    sheet(out, 'roof', dirs, hole, ring, 'up', innerRoof);
    sheet(out, 'roof', dirs, hole, lip, 'down', soffitDark);
  }
  sheet(out, 'band', dirs, lip, edge, 1, white);
}

function trusses(out, level) {
  const [longBays, shortBays] = { master: [27, 10], district: [10, 4], skyline: [6, 2] }[level];
  const chord = { master: 0.8, district: 1.1, skyline: 2 }[level];
  const arcs = [
    [true, 1, longBays],
    [false, 1, shortBays],
    [true, -1, longBays],
    [false, -1, shortBays],
  ];
  for (const [long, side, bays] of arcs) {
    const nodes = [];
    for (let i = 0; i <= bays; i++) {
      const { p, base, top } = trussPoint(long, side, -1 + (2 * i) / bays);
      const r = Math.hypot(...p);
      const pull = (d, y) => [(p[0] * (r - d)) / r, y, (p[1] * (r - d)) / r];
      nodes.push({ outer: pull(0.2, base + 0.35), inner: pull(7, base + 1.4), top: pull(3, top) });
    }
    nodes.forEach((n, i) => {
      const next = nodes[i + 1];
      const end = i === 0 || i === bays;
      const thin = chord * 0.62;
      if (next) {
        beam(out, 'frame', n.top, next.top, chord * 1.9, chord, steel);
        if (level === 'skyline') {
          const h = [n.outer[0], 0, n.outer[2]];
          face(out, 'frame', n.outer, next.outer, next.top, n.top, h, steel);
          face(out, 'frame', n.outer, next.outer, next.top, n.top, h.map((v) => -v), steel);
          return;
        }
        beam(out, 'frame', n.outer, next.outer, chord * 0.8, chord * 0.8, steel);
        if (level === 'master') beam(out, 'frame', n.inner, next.inner, thin, thin, steel);
        const middle = (bays - 1) / 2;
        const [low, high] = i < middle ? [next, n] : [n, next];
        beam(out, 'frame', (i < middle ? n : next).outer, (i < middle ? next : n).top, thin, thin, steel);
        if (level === 'master') beam(out, 'frame', low.inner, high.top, thin * 0.8, thin * 0.8, steel);
      }
      if (level !== 'skyline' && !end) {
        beam(out, 'frame', n.outer, n.top, thin, thin, steel);
        if (level === 'master') beam(out, 'frame', n.inner, n.top, thin * 0.8, thin * 0.8, steel);
      }
      if (level !== 'skyline' && i === 0 && long)
        for (const node of [n, nodes[bays]]) {
          beam(out, 'frame', node.outer, node.top, chord, chord, steel);
          beam(out, 'frame', node.inner, node.top, chord, chord, steel);
        }
    });
  }
}

/** Height just inside the underside of the roof at a point near the truss ring. */
function soffitY(x, z) {
  const a = Math.atan2(z, x);
  const { r, y } = ringAt(a);
  const t = Math.max(0, (Math.hypot(x, z) - r) / (edgeR(a) - r));
  return mix(y, edgeY(a), t) - 1.8;
}
/** Four concrete towers with the steel arms that carry the roof. */
function towers(out, level) {
  const sides = level === 'master' ? 8 : 4;
  for (const sx of [1, -1])
    for (const sz of [1, -1]) {
      const inward = 1 - 3.6 / Math.hypot(...TOWER);
      const [x, z] = [TOWER[0] * sx * inward, TOWER[1] * sz * inward];
      const loop = (r, y) =>
        Array.from({ length: sides }, (_, i) => {
          const a = CORNER * sx * sz + (TAU * (i + 0.5)) / sides;
          return [x + r * cos(a), y, z + r * sin(a)];
        });
      const r = sides === 8 ? 3.4 : 4;
      loft(out, 'wall', [loop(r, DECK), loop(r, DECK + 17)], concrete);
      if (level !== 'master') continue;
      for (const [dx, dz] of [
        [9, 0],
        [-9, 0],
        [0, 9],
        [0, -9],
      ])
        beam(out, 'frame', [x, DECK + 17, z], [x + dx, soffitY(x + dx, z + dz), z + dz], 0.9, 0.9, soffitDark);
    }
}

const BANDS = [
  [5, 0],
  [7.15, 0],
  [9.3, 0],
  [11.45, 46],
  [13.6, 38],
  [15.75, 27.2],
  [17.9, 15.3],
];
/** Direction list limited to a window round one long side, with exact ends. */
function windowed(dirs, side, half) {
  const mid = side > 0 ? PI / 2 : (3 * PI) / 2;
  const list = dirs
    .map((a) => (a < 0 ? a + TAU : a))
    .filter((a) => abs(a - mid) < half - 0.02)
    .sort((a, b) => a - b);
  return [mid - half, ...list, mid + half];
}
function whiteBand(out, list, closed, y, under) {
  const n = closed ? list.length : list.length - 1;
  const r = (a, h) => facadeR(a, h) + 0.55;
  for (let i = 0; i < n; i++) {
    const [a, b] = [list[i], list[(i + 1) % list.length]];
    const m = at(a, 1, 0);
    const [p, q] = [y - 0.63, y + 0.62];
    face(out, 'band', at(a, r(a, y), p), at(b, r(b, y), p), at(b, r(b, y), q), at(a, r(a, y), q), m, white);
    face(out, 'band', at(a, r(a, y), q), at(b, r(b, y), q), at(b, r(b, y) - 1, q), at(a, r(a, y) - 1, q), UP, white);
    if (under) face(out, 'band', at(a, r(a, y), p), at(b, r(b, y), p), at(b, r(b, y) - 1, p), at(a, r(a, y) - 1, p), [0, -1, 0], white);
  }
  if (!closed)
    for (const [a, s] of [
      [list[0], -1],
      [list.at(-1), 1],
    ]) {
      const h = [-sin(a) * s, 0, cos(a) * s];
      const [p, q] = [y - 0.63, y + 0.62];
      face(out, 'band', at(a, r(a, y) - 1, p), at(a, r(a, y), p), at(a, r(a, y), q), at(a, r(a, y) - 1, q), h, white);
    }
}

function stands(out, dirs, level) {
  const rim = (a) => [facadeR(a, rimY(a)), rimY(a)];
  const beamLow = (a) => [facadeR(a, rimY(a) - 1.5), rimY(a) - 1.5];
  const foot = (a) => [facadeR(a, DECK), DECK];
  const rimIn = (a) => [facadeR(a, rimY(a)) - 1.2, rimY(a)];
  const back = level === 'skyline' ? 0 : 0.9;
  if (level === 'skyline') {
    sheet(out, 'glass', dirs, foot, rim, 1, (i) => (i % 2 ? recess : darkBay));
  } else {
    const footIn = (a) => [facadeR(a, DECK) - back, DECK];
    const lowIn = (a) => [facadeR(a, rimY(a) - 1.5) - back, rimY(a) - 1.5];
    sheet(out, 'glass', dirs, footIn, lowIn, 1, (i) => (i % 2 ? recess : darkBay));
    sheet(out, 'wall', dirs, lowIn, beamLow, 'down', concrete);
    sheet(out, 'wall', dirs, beamLow, rim, 1, concrete);
    dirs.forEach((a, i) => {
      if (level === 'district' && i % 2) return;
      const y1 = rimY(a) - 1.4;
      pier(out, 'wall', a, [facadeR(a, DECK), DECK], [facadeR(a, y1), y1], 0.7, 1.2, concrete);
    });
  }
  sheet(out, 'wall', dirs, rimIn, rim, 'up', concrete);
  // Upper tier, gallery wall and lower tier.
  const upLow = (a) => [edgeR(a) - 40, DECK + 3.6];
  const gallery = (a) => [edgeR(a) - 40, DECK + 0.9];
  const front = (a) => {
    // Rounded rectangle round the pitch.
    const c = abs(cos(a)) / 60,
      s = abs(sin(a)) / 42;
    return [(c ** 5 + s ** 5) ** (-1 / 5), 2.3];
  };
  const ground = (a) => [front(a)[0], 1];
  const tiers = level === 'master' ? 5 : level === 'district' ? 2 : 1;
  const between = (f, g, t) => (a) => f(a).map((v, i) => mix(v, g(a)[i], t));
  for (let k = 0; k < tiers; k++) {
    const shade = (base, other) => (i) =>
      i % 5 === 0 && level === 'master' ? paving : (i * 7 + k * 3) % 4 === 0 ? other : base;
    sheet(out, 'seat', dirs, between(front, gallery, k / tiers), between(front, gallery, (k + 1) / tiers), 'up', shade(cream, creamDark));
    sheet(out, 'seat', dirs, between(upLow, rimIn, k / tiers), between(upLow, rimIn, (k + 1) / tiers), 'up', shade(slate, slateLight));
  }
  sheet(out, 'glass', dirs, gallery, upLow, -1, darkBay);
  if (level !== 'skyline') sheet(out, 'footing', dirs, ground, front, -1, track);
  // Turf.
  const c = [0, 1, 0];
  dirs.forEach((a, i) => {
    const b = dirs[(i + 1) % dirs.length];
    facet(out, 'pitch', c, at(a, ...ground(a)), at(b, ...ground(b)), UP, turf);
  });
  if (level === 'skyline') return;
  const flat = (x0, z0, x1, z1, y, tint) =>
    face(out, 'pitch', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], UP, tint);
  const stripes = level === 'master' ? 10 : 5;
  for (let i = 0; i < stripes; i += 2)
    flat(-52.5 + (105 * i) / stripes, -34, -52.5 + (105 * (i + 1)) / stripes, 34, 1.04, turfLight);
  if (level !== 'master') return;
  const w = 0.16;
  for (const x of [-52.5, 0, 52.5]) flat(x - w, -34, x + w, 34, 1.1, line);
  for (const z of [-34, 34]) flat(-52.5, z - w, 52.5, z + w, 1.1, line);
  for (const s of [-1, 1]) {
    flat(Math.min(s * 36, s * 36.32), -20.15, Math.max(s * 36, s * 36.32), 20.15, 1.1, line);
    for (const z of [-20.15, 20.15]) flat(Math.min(s * 36, s * 52.5), z - w, Math.max(s * 36, s * 52.5), z + w, 1.1, line);
  }
  for (let i = 0; i < 24; i++) {
    const [a, b] = [(TAU * i) / 24, (TAU * (i + 1)) / 24];
    face(out, 'pitch', at(a, 9, 1.1), at(a, 9.3, 1.1), at(b, 9.3, 1.1), at(b, 9, 1.1), UP, line);
  }
}

/** Thin tubes between the rim and the roof. */
function posts(out, dirs, every) {
  dirs.forEach((a, i) => {
    if (i % every) return;
    const r = facadeR(a, rimY(a)) - 0.6;
    const ring = ringAt(a);
    const innerR = mix(edgeR(a), ring.r, 0.42);
    const innerY = mix(edgeY(a), ring.y, 0.4) - 2.3;
    const t = (edgeR(a) - 0.7 - r - 1.4) / (edgeR(a) - 0.7 - innerR);
    beam(out, 'frame', at(a, r, rimY(a)), at(a, r + 1.4, mix(edgeY(a) - 1.35, innerY, t) + 0.1), 0.42, 0.42, steel);
  });
}
function railing(out, dirs, r, y, height) {
  dirs.forEach((a, i) => {
    const b = dirs[(i + 1) % dirs.length];
    beam(out, 'frame', at(a, r(a), y(a) + height), at(b, r(b), y(b) + height), 0.14, 0.14, letter);
    beam(out, 'frame', at(a, r(a), y(a)), at(a, r(a), y(a) + height), 0.12, 0.12, letter);
  });
}

function deck(out, dirs, level) {
  const edge = (a) => [deckR(a), DECK];
  const inner = (a) => [facadeR(a, DECK) - 1.2, DECK];
  sheet(out, 'footing', dirs, inner, edge, 'up', paving);
  if (level === 'skyline') {
    sheet(out, 'footing', dirs, (a) => [deckR(a), FOOT], (a) => [deckR(a), DECK - 1.9], 1, recess);
    sheet(out, 'band', dirs, (a) => [deckR(a), DECK - 1.9], edge, 1, green);
    return;
  }
  const slabs = [
    [DECK - 1.9, DECK, green, 'band'],
    [-0.7, 0.1, concrete, 'wall'],
    [FOOT, -4.3, concrete, 'footing'],
  ];
  const IN = 2.2;
  for (const [y0, y1, tint, slot] of slabs) {
    sheet(out, slot, dirs, (a) => [deckR(a), y0], (a) => [deckR(a), y1], 1, tint);
    if (y1 < DECK) sheet(out, 'wall', dirs, (a) => [deckR(a) - IN, y1], (a) => [deckR(a), y1], 'up', concrete);
    if (y0 > FOOT) sheet(out, 'wall', dirs, (a) => [deckR(a) - IN, y0], (a) => [deckR(a), y0], 'down', concrete);
  }
  for (const [y0, y1] of [
    [0.1, DECK - 1.9],
    [-4.3, -0.7],
  ])
    sheet(out, 'glass', dirs, (a) => [deckR(a) - IN, y0], (a) => [deckR(a) - IN, y1], 1, (i) =>
      i % 5 === 2 ? concrete : darkBay,
    );
  dirs.forEach((a, i) => {
    if (level === 'district' && i % 2) return;
    pier(out, 'wall', a, [deckR(a) - 0.25, -4.3], [deckR(a) - 0.25, DECK - 1.9], 0.45, 0.9, concrete);
  });
}

/** Strokes of the letters in the name over the long side; unit cell 1 wide, 1.5 high. */
const GLYPHS = {
  N: [[0, 0, 0, 1.5], [0, 1.5, 1, 0], [1, 0, 1, 1.5]],
  M: [[0, 0, 0, 1.5], [0, 1.5, 0.6, 0.5], [0.6, 0.5, 1.2, 1.5], [1.2, 1.5, 1.2, 0]],
  S: [[0, 0.1, 0.9, 0.1], [0.9, 0.1, 0.9, 0.75], [0.9, 0.75, 0, 0.75], [0, 0.75, 0, 1.4], [0, 1.4, 0.9, 1.4]],
  e: [[0.7, 0.1, 0, 0.1], [0, 0.1, 0, 0.95], [0, 0.95, 0.7, 0.95], [0.7, 0.95, 0.7, 0.55], [0.7, 0.55, 0, 0.55]],
  l: [[0.1, 0, 0.1, 1.5]],
  s: [[0, 0.1, 0.6, 0.1], [0.6, 0.1, 0.6, 0.5], [0.6, 0.5, 0, 0.5], [0, 0.5, 0, 0.95], [0, 0.95, 0.6, 0.95]],
  o: [[0, 0.1, 0.7, 0.1], [0.7, 0.1, 0.7, 0.95], [0.7, 0.95, 0, 0.95], [0, 0.95, 0, 0.1]],
  n: [[0, 0, 0, 1], [0, 0.95, 0.7, 0.95], [0.7, 0.95, 0.7, 0]],
  a: [[0, 0.95, 0.7, 0.95], [0.7, 0.95, 0.7, 0], [0.7, 0.1, 0, 0.1], [0, 0.1, 0, 0.5], [0, 0.5, 0.7, 0.5]],
  d: [[0.7, 0, 0.7, 1.5], [0.7, 0.95, 0, 0.95], [0, 0.95, 0, 0.1], [0, 0.1, 0.7, 0.1]],
  t: [[0.3, 0, 0.3, 1.4], [0, 0.95, 0.65, 0.95]],
  i: [[0.1, 0, 0.1, 1], [0.1, 1.2, 0.1, 1.4]],
  u: [[0, 1, 0, 0.1], [0, 0.1, 0.7, 0.1], [0.7, 0, 0.7, 1]],
  m: [[0, 0, 0, 1], [0, 0.95, 1.1, 0.95], [0.55, 0.95, 0.55, 0], [1.1, 0.95, 1.1, 0]],
};
const WIDTH = { N: 1.4, M: 1.6, S: 1.3, l: 0.6, i: 0.6, t: 0.95, m: 1.5, ' ': 0.8 };
function name(out) {
  const text = 'Nelson Mandela Stadium';
  const cell = 1.75;
  const width = (c) => (WIDTH[c] ?? 1.1) * cell;
  let u = -[...text].reduce((n, c) => n + width(c), 0) / 2;
  const base = DECK + 18.9;
  for (const c of text) {
    for (const [x0, y0, x1, y1] of GLYPHS[c] ?? []) {
      const place = (x, y) => {
        const a = PI / 2 - (u + x * cell) / 97;
        return at(a, facadeR(PI / 2, base) + 1.1, base + y * cell);
      };
      beam(out, 'frame', place(x0, y0), place(x1, y1), 0.5, 0.4, letter);
    }
    u += width(c);
  }
}

function build(out, level) {
  const [ends, sides] = { master: [10, 27], district: [4, 12], skyline: [2, 6] }[level];
  const dirs = directions(ends, sides);
  roof(out, dirs, level);
  trusses(out, level);
  towers(out, level);
  stands(out, dirs, level);
  deck(out, dirs, level);
  if (level === 'skyline') {
    for (const y of [6.1, 9])
      sheet(out, 'band', dirs, (a) => [facadeR(a, DECK + y) + 0.6, DECK + y - 0.6], (a) => [facadeR(a, DECK + y) + 0.6, DECK + y + 0.7], 1, white);
    return;
  }
  for (const [y, half] of BANDS) {
    if (!half) whiteBand(out, dirs, true, DECK + y, level === 'master');
    else for (const side of [1, -1]) whiteBand(out, windowed(dirs, side, (half * PI) / 180), false, DECK + y, level === 'master');
  }
  posts(out, dirs, level === 'master' ? 1 : 2);
  if (level !== 'master') return;
  railing(out, dirs, (a) => facadeR(a, rimY(a)) - 0.9, rimY, 1.1);
  railing(out, dirs, (a) => deckR(a) - 0.3, () => DECK, 1.1);
  name(out);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 1000 });
