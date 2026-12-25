/**
 * Jakarta Cathedral (St Mary of the Assumption), 1899-1901, by Marius Hulswit: a gray neo-Gothic church, brick under
 * plaster scored like ashlar, with two west towers that carry white openwork iron spires to 60 m, a rose window over a
 * gabled portal, green copper roofs hipped bay by bay, and a third iron spire, the Angelus Dei, over the crossing.
 *
 * Frame (footprint.json): origin on the axis at the mapped line of the west front, +Z out of that front, +X to the
 * right of someone facing it (south-south-east). Widths follow the mapped outline; heights come from four photographs whose
 * cameras were solved against that outline and the published 60 m of the spires.
 * The two towers differ as they do on site: round crenellated turrets on the north one, obelisks and clocks on the south one.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, alongOf, arch, bars, block, face, faces, flat, headAt, lid, looking, mix, mould, ngon, outOf, pane, pick, range, rect, rod, shift, stairs, strip, stud, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.9 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  iron: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  wood: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const TOWER = rgb('aaa493'),
  NAVE = rgb('c0b9a8'),
  PALE = rgb('bdb6a4'),
  WEATHER = rgb('8a8474'),
  SHADE = rgb('918a7a'),
  PLINTH = rgb('98a5b5'),
  COPPER = rgb('a6ccb5'),
  COPPER2 = rgb('97c0a8'),
  IRON = rgb('eef0ef'),
  LACE = rgb('d5dadb'),
  WHITE = rgb('e9eaea'),
  GLASS = rgb('343c40'),
  DARK = rgb('2a2d2e'),
  LEAD = rgb('4d5754'),
  SLAT = rgb('46514e'),
  DOOR = rgb('513f38'),
  STONE = rgb('a9a496');

const X = 7.75, // a tower's middle from the axis
  ZT = -4.6,
  DX = 2.95, // its corner piers from its middle
  DZ = 3.3,
  AISLE = 11.45, // the side walls
  EAVE = 17.2,
  RIDGE = 25.3,
  OVER = 0.35,
  Z0 = -8.4, // where the aisles leave the towers
  TZ = -46.7, // middle of the transept
  TH = 6.8,
  TX = 19.5,
  CH = 6.55,
  BAY = 6.13;
const PIERS = [1, 2, 3, 4].map((k) => -9.3 - BAY * k),
  LIGHTS = range(5).map((k) => -9.3 - BAY * (k + 0.5));
const slopeAt = (x) => RIDGE - ((RIDGE - EAVE) * Math.abs(x)) / (AISLE + OVER);
const span2 = (a, b) => [Math.min(a, b), Math.max(a, b)];

// ------------------------------------------------------------------------------------------------ small parts

/** The triangle over a buttress head and the two slopes that run back from it. */
function gablet(out, F, a, b, y, tip, d0, d1, color, top = WEATHER) {
  const m = (a + b) / 2;
  face(out, 'wall', [F.P(a, y, d1), F.P(b, y, d1), F.P(m, tip, d1)], outOf(F), color);
  for (const u of [a, b]) face(out, 'trim', [F.P(u, y, d1), F.P(m, tip, d1), F.P(m, tip, d0), F.P(u, y, d0)], UP, top);
}
/** A sloped set-off from depth e at height y back to depth q at height Y. */
function weathering(out, F, a, b, y, Y, e, q, color, side = color) {
  quad4(out, 'trim', F.P(a, y, e), F.P(b, y, e), F.P(b, Y, q), F.P(a, Y, q), color);
  for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'wall', [F.P(u, y, q), F.P(u, y, e), F.P(u, Y, q)], alongOf(F, k), side);
}
/** A stone cross or finial on a facade's plane, `h` high. */
function cross(out, slot, F, u, y, h, w, color) {
  stud(out, slot, F, u - w, u + w, y, y + h, -w, w, color);
  quad4(out, slot, F.P(u + w, y, -w), F.P(u - w, y, -w), F.P(u - w, y + h, -w), F.P(u + w, y + h, -w), color);
  const [a, b] = [y + h * 0.56, y + h * 0.56 + w * 2.4];
  stud(out, slot, F, u - h * 0.3, u + h * 0.3, a, b, -w, w, color, { bottom: true });
  quad4(out, slot, F.P(u + h * 0.3, a, -w), F.P(u - h * 0.3, a, -w), F.P(u - h * 0.3, b, -w), F.P(u + h * 0.3, b, -w), color);
}
/** A flat ring on a facade, or a disc when it has no hole. */
function circlet(out, slot, F, u, y, R, r, d, color, n = 8) {
  const at = (i, q) => [u + Math.cos((i / n) * Math.PI * 2) * q, y + Math.sin((i / n) * Math.PI * 2) * q];
  if (r === 0) return pane(out, slot, F, range(n).map((i) => at(-i, R)), d, color);
  for (const i of range(n)) quad4(out, slot, F.P(...at(i, R), d), F.P(...at(i + 1, R), d), F.P(...at(i + 1, r), d), F.P(...at(i, r), d), color);
}
/** A pointed window in a reveal, with thin iron bars and rings in its head. */
function light(out, F, hole, d, { deep = 0.4, lights = 3, bands = 3, color = PALE, hood = true } = {}) {
  if (d < 2) return pane(out, 'glass', F, arch({ ...hole, half: hole.half * 0.92 }, 1), 0.04, GLASS);
  const s = d === 3 ? 4 : 2,
    l = arch(hole, s),
    w = (hole.half * 2) / lights;
  strip(out, 'wall', F, l, l, 0, -deep, color);
  face(out, 'trim', [F.P(...l[0], 0), F.P(...l.at(-1), 0), F.P(l.at(-1)[0], hole.low + 0.12, -deep), F.P(l[0][0], hole.low + 0.12, -deep)], UP, WEATHER);
  pane(out, 'glass', F, l, -deep, GLASS);
  bars(out, 'iron', F, l, range(lights - 1).map((i) => hole.u - hole.half + w * (i + 1)), range(d === 3 ? bands : 2).map((i) => mix(hole.low, hole.spring, (i + 1) / (d === 3 ? bands : 2))), d === 3 ? 0.07 : 0.1, -deep, -deep + 0.08, SLAT);
  if (d === 3) {
    if (lights > 1) circlet(out, 'iron', F, hole.u, hole.spring + hole.rise * 0.42, hole.half * 0.46, hole.half * 0.36, -deep + 0.09, SLAT, 10);
    if (hood) surround(out, 'trim', F, { ...hole, low: hole.spring - 0.1 }, 0.16, 0.1, PALE, s, { edge: 1 });
  }
}
/** Merlons round a ring: a coping wall with gaps. `n` merlons a side, or half ones at the corners when `n` is 0. */
function merlons(out, ring, y, Y, thick, n, color) {
  for (const F of faces(ring)) {
    const l = F.length,
      w = l / (n * 2);
    // Half a merlon at each corner, whole ones between.
    const spans = n ? [[0, w * 0.55], ...range(n - 1).map((i) => [w * (2 * i + 1.5), w * (2 * i + 2.5)]), [l - w * 0.55, l]] : [[0, l * 0.3], [l * 0.7, l]];
    for (const [a, b] of spans) {
      stud(out, 'wall', F, a, b, y, Y, -thick, 0, color);
      quad4(out, 'wall', F.P(b, y, -thick), F.P(a, y, -thick), F.P(a, Y, -thick), F.P(b, Y, -thick), color);
    }
  }
}
/** Small blocks under a ledge. */
const dentils = (out, F, a, b, y, Y, dep, step, color, slot = 'trim') => {
  const n = Math.max(2, Math.round((b - a) / step)),
    w = (b - a) / n;
  for (const i of range(n)) stud(out, slot, F, a + w * (i + 0.25), a + w * (i + 0.75), y, Y, 0, dep, color, { bottom: true, top: false });
};
/** Pointed heads hung under a cornice. */
function hanging(out, F, a, b, y, Y, dep, n, color) {
  const w = (b - a) / n,
    J = shift(F, dep),
    heads = range(n).map((k) => ({ u: a + w * (k + 0.5), half: w * 0.36, low: y, spring: y + (Y - y) * 0.25, rise: (Y - y) * 0.5 }));
  wall(out, 'wall', J, a, b, y, Y, heads, color, { steps: 1 });
  for (const h of heads) strip(out, 'wall', J, arch(h, 1), arch(h, 1), 0, -dep, SHADE);
}
/** A buttress up a wall: rows of [foot, head, depth]; `gab` marks the row that ends in a gablet. */
function buttress(out, F, u, w, rows, d, color, gab = -1, tip = 1.05) {
  const [a, b] = [u - w / 2, u + w / 2];
  rows.forEach(([y, Y, e], i) => {
    const next = rows[i + 1],
      q = next ? next[2] : 0,
      Z = next ? next[0] : Y + e * 1.1;
    stud(out, 'wall', F, a, b, i ? rows[i - 1][1] : y, Y, 0, e, color, { top: false });
    if (d === 3 && i === 0 && color === NAVE) stud(out, 'base', F, a - 0.06, b + 0.06, -1.2, 1.1, 0, e + 0.07, PLINTH);
    if (i === gab && d) {
      gablet(out, F, a, b, Y, Y + tip, Math.max(0, q - 0.1), e, color);
      if (d === 3) pane(out, 'wall', F, arch({ u, half: w * 0.24, low: Y - 1.9, spring: Y - 0.35, rise: 0.65 }, 2), e + 0.015, SHADE);
    } else weathering(out, F, a, b, Y, Z, e, q, WEATHER, color);
  });
}

// ------------------------------------------------------------------------------------------------ ironwork

/** Radius of a profile [[y, apothem], ...] at a height. */
const along = (rows, y) => {
  for (let i = 0; i + 1 < rows.length; i++) if (y <= rows[i + 1][0]) return mix(rows[i][1], rows[i + 1][1], Math.max(0, (y - rows[i][0]) / (rows[i + 1][0] - rows[i][0])));
  return rows.at(-1)[1];
};
/** A three-sided bar for the crosses. */
function thin(out, p, q, r, color = LACE) {
  const v = q.map((c, i) => c - p[i]),
    h = Math.hypot(v[0], v[2]) || 1,
    n = [-v[2] / h, v[0] / h],
    P = (o, i) => [o[0] + n[0] * r * [1, -0.5, -0.5][i], o[1] + r * [0, 0.87, -0.87][i], o[2] + n[1] * r * [1, -0.5, -0.5][i]];
  for (const i of [0, 1, 2]) {
    const j = (i + 1) % 3,
      a = P([0, 0, 0], i).map((c, k) => c + P([0, 0, 0], j)[k]);
    face(out, 'iron', [P(p, i), P(p, j), P(q, j), P(q, i)], a, color);
  }
}
/** An octagonal openwork shaft: posts at the corners, a hoop at every level, a cross in every bay, curled spikes. */
function lattice(out, at, rows, levels, d, { t = 0.075, spikes = true } = {}) {
  const c = 1 / Math.cos(Math.PI / 8),
    ring = (y) => ngon(at, along(rows, y) * c, 8, Math.PI / 8).map(([x, z]) => [x, y, z]);
  for (let i = 0; i + 1 < levels.length; i++) {
    const [lo, hi] = [ring(levels[i]), ring(levels[i + 1])],
      s = t * (0.55 + 0.45 * (along(rows, levels[i]) / rows[0][1]));
    for (const k of range(8)) {
      const n = (k + 1) % 8;
      rod(out, 'iron', lo[k], hi[k], s * 1.25, s * 1.25, IRON);
      if (d === 3) rod(out, 'iron', hi[k], hi[n], s, s, IRON);
      else thin(out, hi[k], hi[n], s, IRON);
      thin(out, lo[k], hi[n], s * 0.72);
      thin(out, lo[n], hi[k], s * 0.72);
      if (d === 3 && spikes) {
        const [x, y, z] = hi[k],
          o = [x - at[0], z - at[1]],
          l = Math.hypot(...o),
          p = (e, h) => [x + (o[0] / l) * e, y + h, z + (o[1] / l) * e];
        for (const dir of SIDES) face(out, 'iron', [p(-0.02, -0.12), p(-0.02, 0.1), p(0.32, 0.2)], [(-o[1] / l) * dir, 0, (o[0] / l) * dir], IRON);
      }
    }
  }
}
/** A west spire from its octagon at 31.4 m to the cross at 60 m. */
function spire(out, at, d) {
  const rows = [[31.4, 1.92], [35, 1.8], [39, 1.6], [43.7, 1.3], [45.4, 1.2], [48.5, 0.98], [53.2, 0.5]],
    c = 1 / Math.cos(Math.PI / 8);
  if (d < 2) {
    turn(out, 'iron', at, d ? [[31.4, 1.92 * c], [43.7, 1.3 * c], [45.4, 2.1], [46.4, 2.1], [46.5, 1.1 * c], [53.2, 0.5], [54.3, 0.75], [55.4, 0.14], [60, 0.05]] : [[31.4, 1.95], [44.2, 1.4], [45.6, 2.0], [46.6, 1.15], [54.5, 0.55], [60, 0]], d ? 8 : 4, rgb('ccd2d4'), { capTop: false, rotation: d ? Math.PI / 8 : Math.PI / 4 });
    if (d) cross(out, 'iron', facade(at, [1, 0]), 0, 55.3, 4.7, 0.06, IRON);
    return;
  }
  const n = d === 3 ? 11 : 5,
    m = d === 3 ? 6 : 3;
  lattice(out, at, rows, range(n + 1).map((i) => mix(31.5, 43.9, i / n)), d, { t: d === 3 ? 0.075 : 0.1 });
  lattice(out, at, rows, range(m + 1).map((i) => mix(45.4, 53.2, i / m)), d, { t: d === 3 ? 0.075 : 0.1 });
  // Gabled openings round the foot.
  if (d === 3) for (const F of faces(ngon(at, 1.98 * c, 8, Math.PI / 8))) {
    const u = F.length / 2,
      h = { u, half: 0.44, low: 31.6, spring: 33.2, rise: 0.75 };
    strip(out, 'iron', F, arch({ ...h, half: 0.6, rise: 1.0 }, 3), arch(h, 3), 0.02, 0.02, IRON);
    for (const s of SIDES) rod(out, 'iron', F.P(u + s * 0.72, 33.0, 0), F.P(u, 35.7, -0.02), 0.07, 0.05, IRON);
  }
  // Gallery on curved brackets.
  const G = 2.02 * c;
  mould(out, 'iron', ngon(at, G, 8, Math.PI / 8), [[-0.75, 45.25], [0, 45.25], [0.06, 45.32], [0.06, 45.45], [0, 45.5], [-0.75, 45.5]], IRON);
  const [low, rail, mid] = [45.5, 46.75, 46.1].map((y) => ngon(at, (y === 45.5 ? 2.02 : 2.12) * c, 8, Math.PI / 8).map(([x, z]) => [x, y, z]));
  for (const k of range(8)) {
    const q = (k + 1) % 8;
    rod(out, 'iron', rail[k], rail[q], 0.06, 0.06, IRON);
    rod(out, 'iron', low[k], [rail[k][0], rail[k][1] + 0.2, rail[k][2]], 0.06, 0.05, IRON);
    const o = [low[k][0] - at[0], low[k][2] - at[1]].map((v) => v / G),
      b = (r, y) => [at[0] + o[0] * r, y, at[1] + o[1] * r];
    rod(out, 'iron', b(1.4, 43.7), b(1.66, 44.5), 0.07, 0.07, IRON);
    rod(out, 'iron', b(1.66, 44.5), b(G, 45.3), 0.07, 0.07, IRON);
    if (d === 3) {
      rod(out, 'iron', mid[k], mid[q], 0.035, 0.035, LACE);
      for (const i of [1, 2]) rod(out, 'iron', low[k].map((v, j) => mix(v, low[q][j], i / 3)), rail[k].map((v, j) => mix(v, rail[q][j], i / 3)), 0.03, 0.03, LACE);
      rod(out, 'iron', b(G, 45.35), b(G + 0.62, 45.75), 0.07, 0.02, IRON);
    }
  }
  // Open crown and cross.
  const curve = [[0.5, 53.2], [0.8, 53.9], [0.72, 54.6], [0.3, 55.1], [0.1, 55.8]],
    e = d === 3 ? 8 : 6;
  for (const k of range(e)) {
    const a = (k / e) * Math.PI * 2,
      p = ([r, y]) => [at[0] + r * Math.cos(a), y, at[1] + r * Math.sin(a)];
    for (let i = 0; i + 1 < curve.length; i++) if (d === 3 || i % 2 === 0) rod(out, 'iron', p(curve[i]), p(curve[d === 3 ? i + 1 : i + 2]), 0.05, 0.05, IRON);
  }
  turn(out, 'iron', at, [[53.2, 0.12], [55.8, 0.11], [60, 0.03]], 5, IRON);
  const F = facade(at, [1, 0]);
  stud(out, 'iron', F, -0.85, 0.85, 58.15, 58.3, -0.06, 0.06, IRON, { bottom: true });
  quad4(out, 'iron', F.P(0.85, 58.15, -0.06), F.P(-0.85, 58.15, -0.06), F.P(-0.85, 58.3, -0.06), F.P(0.85, 58.3, -0.06), IRON);
  if (d === 3) for (const s of SIDES) for (const [u, y, U, Y] of [[0.25, 58.2, 0, 58.75], [0.25, 58.2, 0, 57.7], [0.8, 57.95, 0.8, 58.5]]) rod(out, 'iron', F.P(s * u, y), F.P(s * U, Y), 0.03, 0.03, IRON);
}
/** The Angelus Dei over the crossing: 45 m to the top of its lattice, a cross above. */
function fleche(out, d) {
  const at = [0, TZ],
    rows = [[25, 1.5], [32.4, 1.42], [34.2, 1.25], [40, 0.8], [45.1, 0.3]];
  if (d < 2) {
    turn(out, 'iron', at, [[24.6, 1.6], [32.4, 1.5], [40, 0.82], [45.1, 0.3], [51, 0.03]], d ? 8 : 4, rgb('ccd2d4'), { capTop: false, rotation: Math.PI / 8 });
    if (d) cross(out, 'iron', facade(at, [0, 1]), 0, 45, 6, 0.05, IRON);
    return;
  }
  lattice(out, at, rows, [...(d === 3 ? [25, 28.4, 30.6] : [25, 30.6]), 32.4, ...range(d === 3 ? 8 : 4).map((i) => mix(32.4, 45.1, (i + 1) / (d === 3 ? 8 : 4)))], d, { t: d === 3 ? 0.07 : 0.1 });
  mould(out, 'iron', ngon(at, 2.4, 8, Math.PI / 8), [[-0.9, 30.45], [0, 30.45], [0, 30.62], [-0.9, 30.62]], IRON);
  for (const [x, z] of ngon(at, 2.35, 8, Math.PI / 8)) {
    turn(out, 'iron', [x, z], [[26, 0.08], [30.4, 0.08], [30.8, 0.11], [32.0, 0.1], [32.1, 0.2], [33.2, 0.01]], 4, IRON, { capTop: false });
    if (d === 3) rod(out, 'iron', [x, 28.6, z], [mix(at[0], x, 0.62), 30.4, mix(at[1], z, 0.62)], 0.05, 0.05, IRON);
  }
  const rail = ngon(at, 2.35, 8, Math.PI / 8).map(([x, z]) => [x, 31.6, z]);
  for (const k of range(8)) rod(out, 'iron', rail[k], rail[(k + 1) % 8], 0.05, 0.05, IRON);
  turn(out, 'iron', at, [[45.1, 0.3], [45.5, 0.36], [45.9, 0.12], [51, 0.03]], 5, IRON, { capTop: false });
  cross(out, 'iron', facade(at, [0, 1]), 0, 46.5, 3, 0.05, IRON);
}

// ------------------------------------------------------------------------------------------------ west towers

function pier(out, s, ox, oz, d) {
  const at = [s * (X + ox * DX), ZT + oz * DZ],
    h = 0.95;
  const looks = [
    [facade(at, [1, 0]), oz > 0, 1.8, 1.62],
    [s * ox > 0 ? facade(at, [0, -1]) : facade(at, [0, 1]), ox > 0, 1.5, 1.35],
    [facade(at, [-1, 0]), false],
    [s * ox > 0 ? facade(at, [0, 1]) : facade(at, [0, -1]), false],
  ];
  for (const [i, [F, free, e0, e1]] of looks.entries()) {
    if (d === 0) {
      flat(out, 'wall', F, -h, h, i > 1 || oz < 0 ? 15 : -1.2, 28.9, h, TOWER);
      if (free) stud(out, 'wall', F, -1, 1, -1.2, 10, 0, e1, TOWER);
      continue;
    }
    // How far down a side can be seen: the front and the outer side to the ground, the rest from the aisle roof up.
    const n = F.normal,
      foot = n[1] > 0.5 ? (oz > 0 || ox > 0 ? -1.2 : 20) : n[1] < -0.5 ? (oz > 0 ? (ox > 0 ? -1.2 : 20) : 15) : n[0] * s > 0 && ox > 0 ? -1.2 : oz > 0 ? -1.2 : 15;
    flat(out, 'wall', F, -h, h, foot, 24.2, h, TOWER);
    const seen = i === 0 || (i === 1 && ox > 0);
    if (d === 3 && (free || (n[0] * s < -0.5 && ox < 0 && oz > 0) || foot === 15)) {
      // Ribs up the edges, a narrow blind lancet between their heads.
      for (const u of SIDES) {
        const [a, b] = span2(u * h, u * (h - 0.36));
        stud(out, 'wall', F, a, b, Math.max(foot, 10), 22.6, h, h + 0.17, TOWER, { top: false });
        weathering(out, F, a, b, 22.6, 23.3, h + 0.17, h, WEATHER, TOWER);
      }
      pane(out, 'wall', F, arch({ u: 0, half: 0.3, low: 21.2, spring: 23.0, rise: 0.75 }, 2), h + 0.015, SHADE);
    }
    if (free && seen) {
      const G = shift(F, 0);
      buttress(out, G, 0, 2.0, [[-1.2, 3.5, e0], [4.1, 9.5, e1], [10, 10.4, h]], d, TOWER, 1, 1.1);
      if (d > 1) stud(out, 'base', G, -1.05, 1.05, -1.2, 1.15, 0, e0 + 0.07, PLINTH);
    }
    // Shoulders drawn in to the turret.
    const t = s < 0 ? 0.8 : 0.86;
    quad4(out, 'trim', F.P(-h, 24.2, h), F.P(h, 24.2, h), F.P(t, 25.5, t), F.P(-t, 25.5, t), WEATHER);
    flat(out, 'wall', F, -t, t, 25.5, s < 0 ? 28.2 : 29.0, t, TOWER);
    if (d === 3) {
      if (s < 0) flat(out, 'glass', F, -0.07, 0.07, 26.1, 27.6, t + 0.012, DARK);
      else {
        flat(out, 'wall', F, -0.5, 0.5, 26.2, 28.4, t + 0.015, SHADE);
        flat(out, 'wall', F, -0.4, 0.4, 26.35, 28.25, t + 0.03, TOWER);
      }
    }
  }
  const sq = (q) => rect(at[0] - q, at[1] - q, at[0] + q, at[1] + q);
  if (s < 0) {
    // Square stage with merlons, a round turret with more of them, a cone.
    if (d > 1) {
      mould(out, 'trim', sq(0.8), [[0, 27.9], [0.2, 28.25], [0.2, 28.55]], WEATHER);
      lid(out, 'trim', sq(1.0), 28.55, WEATHER);
      merlons(out, sq(1.0), 28.55, 29.15, 0.2, d === 3 ? 2 : 0, TOWER);
    } else mould(out, 'wall', sq(0.8), [[0, 27.9], [0.2, 28.3], [0.2, 29.0]], TOWER, { top: true });
    const n = pick(d, 4, 6, 8, 12);
    turn(out, 'wall', at, d > 1 ? [[28.5, 0.68], [31.9, 0.68], [32.4, 0.9], [33.15, 0.9]] : [[28.9, 0.7], [32.2, 0.7], [32.6, 0.92], [33.6, 0.92]], n, TOWER, { rotation: Math.PI / n });
    turn(out, 'trim', at, [[33.1, 0.6], [36.2, 0.13]], n, WEATHER, { capTop: d < 3, rotation: Math.PI / n });
    if (d === 3) {
      turn(out, 'trim', at, [[36.1, 0.13], [36.3, 0.24], [36.55, 0.24], [36.85, 0.02]], 8, WEATHER);
      for (const [i, F] of faces(ngon(at, 0.9, 12, Math.PI / 12)).entries()) if (i % 2) stud2(out, F, 33.15, 33.8);
      for (const [i, F] of faces(ngon(at, 0.68, 12, Math.PI / 12)).entries()) if (i % 3 === 1) flat(out, 'glass', F, F.length / 2 - 0.06, F.length / 2 + 0.06, 29.9, 31.5, 0.012, DARK);
    } else if (d === 2) for (const [i, F] of faces(ngon(at, 0.9, 8, Math.PI / 8)).entries()) if (i % 2) stud2(out, F, 33.15, 33.8);
  } else {
    // A capped square stage and an obelisk with a niche on each face.
    if (d > 1) mould(out, 'trim', sq(0.86), [[0, 28.9], [0.1, 29.0], [0.1, 29.2], [-0.2, 29.55]], WEATHER);
    turn(out, 'wall', at, [[d > 1 ? 29.5 : 29.0, 0.66 * 1.414], [35.3, 0.12 * 1.414]], 4, WEATHER, { capTop: d < 3, rotation: Math.PI / 4 });
    if (d === 3) turn(out, 'trim', at, [[35.2, 0.14], [35.35, 0.26], [35.6, 0.26], [35.85, 0.05]], 6, WEATHER);
    if (d > 1) for (const F of faces(sq(0.66))) {
      const u = F.length / 2;
      gablet(out, F, u - 0.5, u + 0.5, 31.0, 32.0, -0.4, -0.02, TOWER);
      stud(out, 'wall', F, u - 0.5, u + 0.5, 29.5, 31.0, -0.4, -0.02, TOWER, { top: false });
      if (d === 3) pane(out, 'wall', F, arch({ u, half: 0.24, low: 29.75, spring: 30.7, rise: 0.55 }, 2), 0, SHADE);
    }
  }
}
/** One merlon as wide as a facet of a round turret. */
function stud2(out, F, y, Y) {
  stud(out, 'wall', F, 0, F.length, y, Y, -0.24, 0, TOWER);
  quad4(out, 'wall', F.P(F.length, y, -0.24), F.P(0, y, -0.24), F.P(0, Y, -0.24), F.P(F.length, Y, -0.24), TOWER);
}

/** The panel between two piers: blind arcade, a pair of windows, a tall blind arch, a pointed frieze. */
function panel(out, F, w, d) {
  const ground = { u: 0, half: 1.2, low: 2.3, spring: 3.9, rise: 1.7 },
    tall = { u: 0, half: 1.28, low: 12.4, spring: 16.3, rise: 2.0 },
    pair = SIDES.map((s) => ({ u: s * 0.62, half: 0.42, low: 8.05, spring: 11.3, kind: 'flat' }));
  if (d < 2) {
    flat(out, 'wall', F, -w, w, -1.2, 20.4, 0, TOWER);
    if (d) {
      pane(out, 'wall', F, arch(tall, 1), 0.03, SHADE);
      flat(out, 'glass', F, -1.04, 1.04, 8.05, 11.3, 0.03, GLASS);
      pane(out, 'glass', F, arch({ ...ground, half: 0.9, rise: 1.2 }, 1), 0.03, GLASS);
    }
    return;
  }
  const s = d === 3 ? 4 : 2;
  wall(out, 'wall', F, -w, w, -1.2, 7.6, [ground], TOWER, { steps: s });
  wall(out, 'wall', F, -w, w, 7.6, 11.9, pair, TOWER);
  wall(out, 'wall', F, -w, w, 11.9, 20.4, [tall], TOWER, { steps: s });
  stud(out, 'base', F, -w, w, -1.2, 1.1, 0, 0.12, PLINTH);
  for (const [h, deep] of [[ground, 0.35], [tall, 0.3]]) {
    const l = arch(h, s);
    strip(out, 'wall', F, l, l, 0, -deep, PALE);
    face(out, 'trim', [F.P(...l[0], 0), F.P(...l.at(-1), 0), F.P(...l.at(-1), -deep), F.P(...l[0], -deep)], UP, WEATHER);
    const back = shift(F, -deep),
      small = h === ground ? [-0.68, 0, 0.68].map((u) => ({ u, half: 0.23, low: 2.6, spring: u ? 4.0 : 4.5, rise: 0.42 })) : SIDES.map((e) => ({ u: e * 0.6, half: 0.4, low: 12.8, spring: 15.4, rise: 0.75 }));
    pane(out, 'wall', back, l, 0, TOWER);
    for (const o of small) {
      if (h === ground) pane(out, 'glass', back, arch(o, 2), 0.015, GLASS);
      else {
        if (d === 3) pane(out, 'wall', back, arch(o, 2), 0.012, SHADE);
        flat(out, 'glass', back, o.u - 0.09, o.u + 0.09, 13.0, 15.7, 0.025, DARK);
      }
      if (d === 3) surround(out, 'trim', back, o, 0.09, 0.05, PALE, 2);
    }
    if (d === 3) surround(out, 'trim', F, { ...h, low: h.spring - 0.1 }, 0.2, 0.1, PALE, s);
  }
  if (d === 3) stud(out, 'trim', F, -1.5, 1.5, 2.05, 2.3, 0, 0.16, PALE, { bottom: true });
  for (const o of pair) {
    const l = arch(o);
    strip(out, 'wall', F, l, l, 0, -0.3, PALE);
    pane(out, 'glass', F, l, -0.3, GLASS, 'flat');
    if (d === 3) bars(out, 'iron', F, l, [o.u - 0.14, o.u + 0.14], range(5).map((i) => 8.6 + i * 0.55), 0.04, -0.3, -0.25, SLAT);
  }
  weathering(out, F, -w, w, 7.62, 8.0, 0.42, 0.02, rgb('c3beb0'), TOWER);
  stud(out, 'trim', F, -w, w, 7.4, 7.62, 0, 0.42, WEATHER, { bottom: true, top: false });
  stud(out, 'trim', F, -1.35, 1.35, 11.45, 11.7, 0, 0.26, rgb('c3beb0'), { bottom: true });
  if (d === 3) {
    dentils(out, F, -w, w, 7.0, 7.4, 0.24, 0.42, PALE);
    hanging(out, F, -w, w, 18.75, 19.75, 0.16, w > 2.1 ? 6 : 5, PALE);
  }
}

function belfry(out, s, d) {
  const at = [s * X, ZT],
    c = 1 / Math.cos(Math.PI / 8),
    R = 2.35,
    n = d ? 8 : 4,
    ring = ngon(at, d ? R * c : R * 1.3, n, Math.PI / n),
    top = s < 0 ? 31.7 : 31.45;
  for (const [i, F] of faces(ring).entries()) {
    const l = F.length,
      u = l / 2,
      open = n === 8 && (Math.abs(F.normal[0]) > 0.9 || Math.abs(F.normal[1]) > 0.9),
      bells = [{ u, half: 0.45, low: 22.2, spring: 24.0, kind: 'flat' }, { u, half: 0.45, low: 24.5, spring: 27.2, rise: 1.15 }];
    if (d < 2) {
      flat(out, 'wall', F, 0, l, 20.4, top, 0, TOWER);
      if (d && open) pane(out, 'glass', F, arch({ ...bells[1], low: 22.2 }, 1), 0.03, DARK);
      if (d && open && s > 0) circlet(out, 'iron', F, u, 29.6, 0.5, 0, 0.04, WHITE, 6);
      continue;
    }
    wall(out, 'wall', F, 0, l, 20.4, top, open ? bells : [], TOWER, { steps: d === 3 ? 3 : 2 });
    if (!open) {
      // A short arched wing to the pier at the corner.
      const Q = F.P(u, 0, 0),
        W = facade([Q[0], Q[2]], F.normal),
        poly = [[-0.1, 23.6], [0.35, 24.9], [1.4, 25.6], [1.4, 26.9], [-0.1, 27.4]];
      for (const k of SIDES) face(out, 'wall', poly.map(([a, y]) => W.P(a, y, k * 0.2)), outOf(W, k), TOWER);
      for (const [p, q, dir] of [[poly[0], poly[1], DOWN], [poly[1], poly[2], DOWN], [poly[4], poly[3], UP]]) face(out, 'trim', [W.P(...p, 0.2), W.P(...q, 0.2), W.P(...q, -0.2), W.P(...p, -0.2)], dir, WEATHER);
      if (i < 0) continue;
    }
    if (!open) continue;
    for (const o of bells) {
      const g = arch(o, d === 3 ? 3 : 2);
      strip(out, 'wall', F, g, g, 0, -0.35, SHADE);
      pane(out, 'glass', F, g, -0.35, DARK, o.kind);
      if (d === 3) for (let y = o.low + 0.25; y < o.spring + 0.5; y += 0.52) face(out, 'iron', [F.P(o.u - 0.45 + (y > o.spring ? 0.12 : 0), y, -0.05), F.P(o.u + 0.45 - (y > o.spring ? 0.12 : 0), y, -0.05), F.P(o.u + 0.45, y + 0.26, -0.33), F.P(o.u - 0.45, y + 0.26, -0.33)], UP, SLAT);
    }
    if (s > 0) {
      circlet(out, 'iron', F, u, 29.6, 0.46, 0, 0.05, WHITE, d === 3 ? 16 : 8);
      if (d === 3) {
        circlet(out, 'iron', F, u, 29.6, 0.56, 0.45, 0.08, rgb('3b3e3f'), 16);
        flat(out, 'iron', F, u - 0.025, u + 0.025, 29.55, 29.95, 0.065, DARK);
        flat(out, 'iron', F, u - 0.02, u + 0.24, 29.57, 29.62, 0.065, DARK);
        for (const k of [-0.36, 0, 0.36]) stud(out, 'trim', F, u + k - 0.07, u + k + 0.07, 28.62, 28.9, 0, 0.08, SHADE, { bottom: true });
      }
    } else if (d === 3) dentils(out, F, u - 0.5, u + 0.5, 28.9, 29.3, 0.1, 0.25, SHADE);
  }
  if (s > 0) mould(out, 'trim', ring, d > 1 ? [[0, 31.0], [0.2, 31.2], [0.2, 31.5], [-0.2, 31.62]] : [[0, 31.0], [0.2, 31.5]], WEATHER, { top: true });
  else if (d > 1) {
    mould(out, 'trim', ring, [[0, 30.5], [0.18, 30.8], [0.18, 31.65]], TOWER);
    lid(out, 'trim', ngon(at, (R + 0.18) * c, 8, Math.PI / 8), 31.65, WEATHER);
    merlons(out, ngon(at, (R + 0.18) * c, 8, Math.PI / 8), 31.65, 32.5, 0.28, d === 3 ? 2 : 0, TOWER);
  } else mould(out, 'trim', ring, [[0, 30.5], [0.18, 30.9], [0.18, 32.3]], TOWER, { top: true });
}

function tower(out, s, d) {
  const c = s * X;
  // Front, outer side, rear, inner side.
  const outer = s < 0 ? facade([c - 3.4, ZT], [0, 1]) : facade([c + 3.4, ZT], [0, -1]),
    inner = s < 0 ? facade([c + 3.4, ZT], [0, -1]) : facade([c - 3.4, ZT], [0, 1]),
    front = facade([c, ZT + 3.7], [1, 0]),
    rear = facade([c, ZT - 3.7], [-1, 0]);
  panel(out, front, 2.02, d);
  panel(out, outer, 2.37, d);
  flat(out, 'wall', inner, -2.37, 2.37, 15, 20.4, 0, TOWER);
  flat(out, 'wall', rear, -2.02, 2.02, 15, 20.4, 0, TOWER);
  for (const [F, w] of [[front, 2.02], [outer, 2.37], [inner, 2.37], [rear, 2.02]]) {
    if (d < 2) { stud(out, 'trim', F, -w, w, 20.0, 22.1, -0.3, 0.25, TOWER); continue; }
    stud(out, 'trim', F, -w, w, 20.1, 20.5, 0, 0.3, WEATHER, { bottom: true });
    const back = (y, Y, a, b) => quad4(out, 'wall', F.P(b, y, -0.25), F.P(a, y, -0.25), F.P(a, Y, -0.25), F.P(b, Y, -0.25), TOWER);
    if (s < 0) {
      stud(out, 'wall', F, -w, w, 20.5, 21.6, -0.25, 0.1, TOWER);
      back(20.4, 21.6, -w, w);
      const n = d === 3 ? 4 : 3,
        q = (2 * w) / n;
      for (const i of range(n)) { const a = -w + q * (i + 0.2), b = a + q * 0.6; stud(out, 'wall', F, a, b, 21.6, 22.3, -0.25, 0.1, TOWER); back(21.6, 22.3, a, b); }
    } else {
      const n = d === 3 ? 5 : 3,
        q = (2 * w) / n,
        slots = range(n).map((i) => ({ u: -w + q * (i + 0.5), half: q * 0.27, low: 20.85, spring: 21.3, rise: 0.4 })),
        B = facade([F.P(0, 0, -0.2)[0], F.P(0, 0, -0.2)[2]], F.along.map((v) => -v));
      for (const G of [shift(F, 0.05), B]) wall(out, 'wall', G, -w, w, 20.5, 22.0, slots, TOWER, { steps: 1 });
      if (d === 3) for (const o of slots) strip(out, 'wall', F, arch(o, 1), arch(o, 1), 0.05, -0.2, SHADE);
      stud(out, 'trim', F, -w, w, 21.95, 22.15, -0.25, 0.12, WEATHER, { bottom: true });
    }
  }
  lid(out, 'copper', rect(c - 3.4, ZT - 3.7, c + 3.4, ZT + 3.7), d < 2 ? 22 : 20.6, SHADE);
  for (const ox of SIDES) for (const oz of SIDES) pier(out, s, ox, oz, d);
  belfry(out, s, d);
  spire(out, [c, ZT], d);
}

// ------------------------------------------------------------------------------------------------ the middle of the front

function rose(out, F, y, R, d) {
  const n = d === 3 ? 24 : pick(d, 6, 8, 16),
    at = (i, q, m = n) => [Math.cos((i / m) * Math.PI * 2) * q, y + Math.sin((i / m) * Math.PI * 2) * q];
  if (d < 2) return circlet(out, 'glass', F, 0, y, R, 0, 0.04, GLASS, n);
  circlet(out, 'glass', F, 0, y, R, 0, -0.45, GLASS, n);
  for (const i of range(n)) quad4(out, 'wall', F.P(...at(i, R + 0.4), 0), F.P(...at(i + 1, R + 0.4), 0), F.P(...at(i + 1, R), -0.45), F.P(...at(i, R), -0.45), i % 2 && d === 3 ? PALE : TOWER);
  circlet(out, 'trim', F, 0, y, R + 0.55, R + 0.4, 0.06, PALE, n);
  const G = shift(F, -0.4);
  if (d === 3) {
    circlet(out, 'iron', G, 0, y, 0.42, 0.33, 0.02, SLAT, 12);
    for (const i of range(12)) {
      const a = (i / 12) * Math.PI * 2;
      circlet(out, 'iron', G, Math.cos(a) * 1.55, y + Math.sin(a) * 1.55, 0.43, 0.35, 0.02, SLAT, 8);
      if (i % 2) circlet(out, 'iron', G, Math.cos(a) * 0.78, y + Math.sin(a) * 0.78, 0.42, 0.34, 0.03, SLAT, 8);
      const p = [Math.cos(a + 0.26), Math.sin(a + 0.26)];
      rod(out, 'iron', G.P(p[0] * 1.1, y + p[1] * 1.1, 0), G.P(p[0] * R, y + p[1] * R, 0), 0.035, 0.035, SLAT);
    }
    circlet(out, 'iron', G, 0, y, 1.2, 1.13, 0.01, SLAT, 24);
  } else for (const i of range(6)) rod(out, 'iron', G.P(...at(i, R, 12), 0), G.P(...at(i + 6, R, 12), 0), 0.05, 0.05, SLAT);
}

function middle(out, d) {
  const W = 3.95,
    F = looking.front(-1.9),
    E = looking.front(0.3);
  // Wall of the bay with the rose.
  if (d < 2) {
    flat(out, 'wall', F, -W, W, -1.2, 19.6, 0, TOWER);
    rose(out, F, 13.7, 2.1, d);
  } else {
    const hole = range(d === 3 ? 25 : 17).map((i, _, a) => { const t = Math.PI - (i / (a.length - 1)) * Math.PI; return [Math.cos(t) * 2.5, Math.sin(t) * 2.5]; });
    // The wall round the circle: above and below its middle.
    flat(out, 'wall', F, -W, -2.5, 9, 17.2, 0, TOWER);
    flat(out, 'wall', F, 2.5, W, 9, 17.2, 0, TOWER);
    for (let i = 0; i + 1 < hole.length; i++) {
      const [[a, p], [b, q]] = [hole[i], hole[i + 1]];
      quad4(out, 'wall', F.P(a, 13.7 + p, 0), F.P(b, 13.7 + q, 0), F.P(b, 17.2, 0), F.P(a, 17.2, 0), TOWER);
      quad4(out, 'wall', F.P(a, 9, 0), F.P(b, 9, 0), F.P(b, 13.7 - q, 0), F.P(a, 13.7 - p, 0), TOWER);
    }
    rose(out, F, 13.7, 2.1, d);
    if (d === 3) hanging(out, F, -W, W, 16.2, 17.2, 0.14, 10, PALE);
  }
  // Corbels, cornice and pierced balustrade; the crow-stepped gable stands behind them.
  if (d > 1) {
    stud(out, 'wall', F, -W, W, 17.2, 18.2, 0, 0.14, TOWER, { top: false });
    if (d === 3) dentils(out, F, -W, W, 17.35, 17.95, 0.42, 0.62, PALE);
    stud(out, 'trim', F, -W, W, 17.95, 18.25, 0, 0.6, WEATHER, { bottom: true });
    const n = d === 3 ? 9 : 5,
      q = (2 * W) / n,
      slots = range(n).map((i) => ({ u: -W + q * (i + 0.5), half: q * 0.26, low: 18.55, spring: 19.0, rise: 0.4 })),
      G = shift(F, 0.4),
      B = facade([0, -1.75], [-1, 0]);
    for (const K of [G, B]) wall(out, 'wall', K, -W, W, 18.25, 19.65, slots, TOWER, { steps: 1 });
    if (d === 3) for (const o of slots) strip(out, 'wall', G, arch(o, 1), arch(o, 1), 0, -0.25, SHADE);
    stud(out, 'trim', G, -W, W, 19.6, 19.85, -0.32, 0.08, PALE, { bottom: true });
    face(out, 'copper', [[-W, 18.25, -1.8], [W, 18.25, -1.8], [W, 18.25, -3.1], [-W, 18.25, -3.1]], UP, SHADE);
  } else stud(out, 'trim', F, -W, W, 17.2, 19.8, 0, 0.45, PALE);
  const V = looking.front(-2.9),
    foot = 18.2,
    tip = 25.9,
    half = 4.35;
  face(out, 'wall', [V.P(-half, foot, 0), V.P(half, foot, 0), V.P(0, tip, 0)], outOf(V), TOWER);
  // The end of the nave roof between the towers, wider than the gable before it.
  const K = looking.front(-3.34);
  face(out, 'wall', [[-4.95, 18], [4.95, 18], [4.95, slopeAt(4.95)], [0, RIDGE], [-4.95, slopeAt(4.95)]].map(([u, y]) => K.P(u, y, 0)), outOf(K), WEATHER);
  for (const s of SIDES) {
    const [a, b] = [[s * half, foot], [0, tip]];
    face(out, 'trim', [V.P(a[0], a[1] + 0.3, 0.12), V.P(b[0], b[1] + 0.3, 0.12), V.P(b[0], b[1] + 0.3, -0.6), V.P(a[0], a[1] + 0.3, -0.6)], UP, WEATHER);
    face(out, 'trim', [V.P(a[0], a[1] - 0.25, 0.12), V.P(b[0], b[1] - 0.25, 0.12), V.P(b[0], b[1] + 0.3, 0.12), V.P(a[0], a[1] + 0.3, 0.12)], outOf(V), WEATHER);
    face(out, 'trim', [V.P(a[0], a[1] - 0.5, -0.6), V.P(b[0], b[1] - 0.5, -0.6), V.P(b[0], b[1] + 0.3, -0.6), V.P(a[0], a[1] + 0.3, -0.6)], outOf(V, -1), WEATHER);
  }
  block(out, 'trim', -0.4, -3.4, 0.4, -2.75, tip - 0.3, tip + 0.35, WEATHER);
  if (d) cross(out, 'iron', facade([0, -3.05], [1, 0]), 0, tip + 0.35, 1.95, 0.06, WHITE);
  if (d > 1) {
    for (const [u, y, h] of [[0, 22.4, 1.5], [-1.05, 21.2, 1.1], [1.05, 21.2, 1.1], ...(d === 3 ? [[-2.05, 20.0, 0.9], [2.05, 20.0, 0.9]] : [])]) {
      const o = { u, half: u ? 0.3 : 0.42, low: y, spring: y + h, rise: 0.55 };
      pane(out, 'wall', V, arch(o, 2), 0.015, SHADE);
      if (d === 3) surround(out, 'trim', V, o, 0.07, 0.05, PALE, 2);
    }
    flat(out, 'glass', V, -0.42, 0.42, 20.0, 21.2, 0.02, rgb('4e6156'));
  }
  portal(out, E, F, W, d);
}

/** The gabled portal, its arch in orders, and the arcade that runs behind it. */
function portal(out, E, F, W, d) {
  const outer = { u: 0, half: 2.75, low: 0.3, spring: 3.0, rise: 3.9 },
    door = { u: 0, half: 1.3, low: 0.3, spring: 3.3, rise: 2.1 },
    GB = 3.65,
    GF = 3.15,
    TIP = 10.4;
  const outline = [[-GB, GF], [0, TIP], [GB, GF]];
  if (d < 2) {
    flat(out, 'wall', E, -GB, GB, -1.2, GF, 0, TOWER);
    face(out, 'wall', outline.map(([u, y]) => E.P(u, y, 0)), outOf(E), TOWER);
    for (const s of SIDES) {
      face(out, 'trim', [E.P(s * GB, GF, 0), E.P(0, TIP, 0), E.P(0, TIP, -2.2), E.P(s * GB, GF, -2.2)], UP, WEATHER);
    }
    pane(out, d ? 'wood' : 'glass', E, arch({ ...door, half: 1.6, rise: 2.6 }, 1), 0.04, d ? DOOR : DARK);
    return;
  }
  const s = d === 3 ? 6 : 3,
    line = arch(outer, s);
  // Face of the gable round the outer arch.
  for (const e of SIDES) {
    const [a, b] = span2(e * GB, e * 2.75);
    flat(out, 'wall', E, a, b, -1.2, GF, 0, TOWER);
    flat(out, 'wall', E, a, b, GF, GF + ((GB - 2.75) * (TIP - GF)) / GB, 0, TOWER);
  }
  const roofAt = (u) => TIP - ((TIP - GF) * Math.abs(u)) / GB;
  for (const e of SIDES) face(out, 'wall', [E.P(e * GB, GF, 0), E.P(e * 2.75, GF, 0), E.P(e * 2.75, roofAt(2.75), 0)], outOf(E), TOWER);
  const head = line.slice(1, -1);
  for (let i = 0; i + 1 < head.length; i++) quad4(out, 'wall', E.P(...head[i], 0), E.P(...head[i + 1], 0), E.P(head[i + 1][0], roofAt(head[i + 1][0]), 0), E.P(head[i][0], roofAt(head[i][0]), 0), TOWER);
  for (const e of SIDES) {
    // Coping, back to the wall.
    face(out, 'trim', [E.P(e * (GB + 0.15), GF, 0.14), E.P(0, TIP + 0.25, 0.14), E.P(0, TIP + 0.25, -2.2), E.P(e * (GB + 0.15), GF, -2.2)], UP, WEATHER);
    face(out, 'trim', [E.P(e * (GB + 0.15), GF, 0.14), E.P(0, TIP + 0.25, 0.14), E.P(0, TIP - 0.15, 0.14), E.P(e * (GB - 0.05), GF, 0.14)], outOf(E), PALE);
    face(out, 'wall', [E.P(e * GB, -1.2, 0), E.P(e * GB, GF, 0), E.P(e * GB, GF, -2.2), E.P(e * GB, -1.2, -2.2)], [e, 0, 0], TOWER);
  }
  // Orders stepping in to the doors.
  const n = d === 3 ? 4 : 2,
    step = range(n + 1).map((i) => ({ u: 0, half: mix(outer.half, door.half, i / n), low: 0.3, spring: mix(outer.spring, door.spring, i / n), rise: mix(outer.rise, door.rise, i / n) })),
    deep = 1.5 / n;
  for (const i of range(n)) {
    const [a, b] = [arch(step[i], s), arch(step[i + 1], s)];
    strip(out, 'wall', E, a, a, -deep * i, -deep * (i + 1), i % 2 ? TOWER : PALE);
    strip(out, 'wall', E, a, b, -deep * (i + 1), -deep * (i + 1), i % 2 ? PALE : TOWER);
    if (d === 3) for (const e of SIDES) {
      const u = e * mix(step[i].half, step[i + 1].half, 0.45),
        [x, , z] = E.P(u, 0, -deep * (i + 1) + 0.15);
      turn(out, 'iron', [x, z], [[0.95, 0.15], [1.1, 0.09], [2.7, 0.08], [2.8, 0.09], [3.0, 0.17]], 8, WHITE);
      stud(out, 'base', E, u - 0.18, u + 0.18, 0.2, 0.96, -deep * (i + 1), -deep * (i + 1) + 0.33, PLINTH);
    }
  }
  const D = shift(E, -1.5),
    l = arch(door, s);
  pane(out, 'glass', D, [[-1.3, 3.05], ...l.slice(1, -1).map(([u, y]) => [u, Math.max(3.05, y)]), [1.3, 3.05]], -0.12, DARK);
  strip(out, 'wall', D, l, l, 0, -0.14, SHADE);
  for (const e of SIDES) {
    const [a, b] = span2(e * 0.14, e * 1.3);
    flat(out, 'wood', D, a, b, 0.3, 3.0, -0.1, DOOR);
    if (d === 3) {
      for (const y of [0.9, 2.2]) flat(out, 'iron', D, a + 0.1, b - 0.1, y, y + 0.06, -0.08, DARK);
      circlet(out, 'iron', D, e * 0.62, 4.15, 0.36, 0.29, -0.1, SLAT, 8);
      rod(out, 'iron', D.P(e * 0.62, 3.1, -0.1), D.P(e * 0.62, 3.8, -0.1), 0.03, 0.03, SLAT);
    }
  }
  stud(out, 'trim', D, -1.3, 1.3, 3.0, 3.22, -0.12, 0.05, PALE, { bottom: true });
  stud(out, 'trim', D, -0.14, 0.14, 0.3, 3.2, -0.12, 0.12, STONE);
  // Our Lady on the middle post, under a canopy.
  const [mx, , mz] = E.P(0, 0, -1.25);
  if (d === 3) {
    turn(out, 'iron', [mx, mz], [[0.95, 0.14], [1.05, 0.1], [2.7, 0.09], [2.95, 0.2], [3.1, 0.2]], 8, WHITE);
    turn(out, 'iron', [mx, mz], [[3.1, 0.2], [3.5, 0.19], [4.0, 0.15], [4.25, 0.17], [4.42, 0.06], [4.5, 0.1], [4.68, 0.09], [4.76, 0.02]], 8, WHITE);
    turn(out, 'trim', [mx, mz], [[4.95, 0.16], [5.0, 0.27], [5.3, 0.27], [5.35, 0.2], [6.1, 0.02]], 6, PALE, { capBottom: true });
  } else turn(out, 'iron', [mx, mz], [[3.1, 0.2], [4.3, 0.15], [4.75, 0.05]], 5, WHITE);
  face(out, 'base', [E.P(-2.75, 0.3, 0), E.P(2.75, 0.3, 0), E.P(2.75, 0.3, -1.62), E.P(-2.75, 0.3, -1.62)], UP, STONE);
  stairs(out, 'base', E, -2.75, 2.75, 0, 0.3, 0.05, 0.75, 2, STONE, -0.6);
  for (const e of SIDES) stud(out, 'base', E, ...span2(e * 2.78, e * (GB + 0.06)), -1.2, 1.1, 0, 0.1, PLINTH);
  for (const [u, y, h] of [[0, 8.1, 0.9], [-0.62, 7.6, 0.65], [0.62, 7.6, 0.65]]) pane(out, 'wall', E, arch({ u, half: 0.19, low: y - 0.1, spring: y + h - 0.35, rise: 0.35 }, 2), 0.015, SHADE);
  if (d === 3) stud(out, 'trim', E, -1.65, 1.65, 7.12, 7.24, 0, 0.08, PALE, { bottom: true });
  turn(out, 'trim', E.P(0, 0, -0.1).filter((_, k) => k !== 1), [[TIP + 0.1, 0.1], [10.9, 0.12], [11.05, 0.36], [11.25, 0.3], [11.4, 0.12], [11.85, 0.05]], d === 3 ? 8 : 5, PALE);
  // Arcade either side of the gable, under a sloping ledge.
  const A = looking.front(-1.0),
    lights = SIDES.flatMap((e) => [2.0, 2.68, 3.36].map((u) => ({ u: e * u, half: 0.25, low: 7.0, spring: 8.6, rise: 0.55 })));
  for (const e of SIDES) {
    const [a, b] = span2(e * 1.2, e * W);
    wall(out, 'wall', A, a, b, 3, 9.6, lights.filter((o) => o.u * e > 0), TOWER, { steps: 2 });
    weathering(out, A, a, b, 9.6, 10.4, 0.2, -0.9, rgb('b9b5a8'), TOWER);
    stud(out, 'trim', A, a, b, 9.4, 9.6, 0, 0.2, WEATHER, { bottom: true, top: false });
    stud(out, 'trim', A, a, b, 6.75, 6.95, 0, 0.2, PALE, { bottom: true });
  }
  for (const o of lights) {
    const g = arch(o, 2);
    strip(out, 'wall', A, g, g, 0, -0.5, PALE);
    pane(out, 'glass', A, g, -0.5, DARK);
  }
  if (d === 3) for (const e of SIDES) for (const u of [2.34, 3.02]) turn(out, 'trim', A.P(e * u, 0, 0.08).filter((_, k) => k !== 1), [[4.6, 0.09], [8.4, 0.08], [8.65, 0.15]], 6, PALE);
}

// ------------------------------------------------------------------------------------------------ nave, transept, choir

/** The frieze under an eave: a stepped band carried on corbels, and the gutter over it. */
function eaves(out, F, a, b, d, us, color = NAVE) {
  if (d < 2) return;
  stud(out, 'wall', F, a, b, 16.3, EAVE - 0.12, 0, 0.2, color, { bottom: true, top: false });
  for (const u of us) {
    stud(out, 'wall', F, u - 0.28, u + 0.28, 15.3, 16.3, 0, 0.2, color, { top: false });
    if (d === 3) stud(out, 'trim', F, u - 0.17, u + 0.17, 15.05, 15.3, 0, 0.15, PALE, { bottom: true });
  }
  if (d === 3) stud(out, 'wall', F, a, b, 16.62, 16.85, 0.2, 0.28, PALE, { bottom: true });
  stud(out, 'copper', F, a, b, EAVE - 0.14, EAVE + 0.04, 0, OVER + 0.04, LEAD, { bottom: true });
}

function chapel(out, s, z, d) {
  const at = [s * 12.0, z],
    c = 1 / Math.cos(Math.PI / 8),
    R = 2.1,
    H = 5.5,
    keep = ([x]) => s * x > AISLE - 0.4,
    ring = ngon(at, R * c, 8, Math.PI / 8);
  for (const F of faces(ring)) {
    if (F.normal[0] * s < -0.1) continue;
    const l = F.length,
      o = { u: l / 2, half: 0.36, low: 1.9, spring: 3.7, rise: 0.75 };
    wall(out, 'wall', F, 0, l, -1.2, H, d > 1 ? [o] : [], NAVE, { steps: 2 });
    if (d) light(out, F, o, d, { deep: 0.25, lights: 1, bands: 3 });
    if (d > 1) {
      stud(out, 'base', F, -0.06, l + 0.06, -1.2, 1.1, 0, 0.14, PLINTH);
      if (d === 3) dentils(out, F, 0.15, l - 0.15, H - 0.75, H - 0.4, 0.1, 0.26, PALE);
      if (d === 3) for (const u of [0.14, l - 0.14]) stud(out, 'wall', F, u - 0.14, u + 0.14, 1.1, 3.4, 0, 0.16, NAVE);
    }
  }
  const eave = ngon(at, (R + 0.35) * c, 8, Math.PI / 8).map(([x, q]) => [x, H, q]);
  for (const k of range(8)) {
    const [a, b] = [eave[k], eave[(k + 1) % 8]];
    // The slopes behind run into the wall: their tops still stand clear of it.
    face(out, 'copper', [a, b, [at[0], 9.0, at[1]]], UP, k % 2 ? COPPER : COPPER2);
    if (!keep(a) && !keep(b)) continue;
    if (d > 1) {
      face(out, 'copper', [a, b, [b[0], H - 0.2, b[2]], [a[0], H - 0.2, a[2]]], [(a[0] + b[0]) / 2 - at[0], 0, (a[2] + b[2]) / 2 - at[1]], LEAD);
      face(out, 'copper', [[a[0], H - 0.2, a[2]], [b[0], H - 0.2, b[2]], [at[0], H - 0.2, at[1]]], DOWN, SHADE);
    }
    if (d === 3) rod(out, 'copper', a, [at[0], 9.0, at[1]], 0.05, 0.04, COPPER2);
  }
  if (d > 1) turn(out, 'iron', at, [[8.9, 0.13], [9.15, 0.05], [9.3, 0.13], [9.42, 0.04], [9.9, 0.02]], 5, LEAD);
}

function sides(out, s, d) {
  const F = s < 0 ? looking.left(-AISLE) : looking.right(AISLE),
    U = (z) => (s < 0 ? z : -z),
    end = TZ + TH,
    [a, b] = span2(U(Z0), U(end)),
    holes = LIGHTS.map((z) => ({ u: U(z), half: 1.2, low: 7.7, spring: 12.2, rise: 2.2 }));
  wall(out, 'wall', F, a, b, -1.2, EAVE, d > 1 ? holes : [], NAVE, { steps: d === 3 ? 4 : 2 });
  for (const h of holes) light(out, F, h, d, { bands: 4 });
  if (d > 1) {
    stud(out, 'base', F, a, b, -1.2, 1.1, 0, 0.14, PLINTH);
    stud(out, 'trim', F, a, b, 7.0, 7.2, 0, 0.14, PALE, { bottom: true });
    eaves(out, F, a, b, d, LIGHTS.flatMap((z) => [-1.5, 0, 1.5].map((q) => U(z) + q)));
  }
  if (d) for (const z of PIERS) buttress(out, F, U(z), 1.05, [[-1.2, 4.3, 1.45], [4.8, 8.9, 1.2], [9.4, 13.8, 0.75]], d, NAVE, 1, 1.0);
  if (d === 3) for (const z of PIERS) {
    const [x, , q] = F.P(U(z) + 0.75, 0, 0.14);
    turn(out, 'iron', [x, q], [[0.1, 0.07], [16.6, 0.07]], 5, LEAD, { capTop: false });
  }
  for (const z of [PIERS[1] + 0.2, PIERS[3] + 0.2]) if (d) chapel(out, s, z, d);
  // The roof: one slope from ridge to eave, and over every aisle bay a hipped cross roof with a finial.
  const e = s * (AISLE + OVER);
  face(out, 'copper', [[e, EAVE, Z0 + 0.1], [e, EAVE, end - 0.4], [0, RIDGE, TZ], [0, RIDGE, Z0 + 0.1]], UP, COPPER);
  face(out, 'copper', [[s * 4.45, slopeAt(4.45), Z0 + 0.1], [0, RIDGE, Z0 + 0.1], [0, RIDGE, -3.3], [s * 4.45, slopeAt(4.45), -3.3]], UP, COPPER);
  if (d) for (const z of LIGHTS) {
    const top = 23.1,
      px = s * 8.7,
      bx = s * ((RIDGE - top) / (RIDGE - EAVE)) * (AISLE + OVER),
      [p, q] = [z + BAY / 2, z - BAY / 2];
    face(out, 'copper', [[e, EAVE + 0.03, p], [e, EAVE + 0.03, q], [px, top, z]], UP, COPPER);
    for (const w of [p, q]) {
      face(out, 'copper', [[e, EAVE + 0.03, w], [px, top, z], [bx, top, z]], UP, w === p ? COPPER2 : COPPER);
      if (d === 3) rod(out, 'copper', [e, EAVE + 0.04, w], [px, top + 0.02, z], 0.07, 0.07, COPPER2);
    }
    if (d > 1) turn(out, 'iron', [px, z], d === 3 ? [[top - 0.1, 0.16], [top + 0.25, 0.06], [top + 0.55, 0.16], [top + 0.7, 0.05], [top + 1.25, 0.02]] : [[top - 0.1, 0.14], [top + 1.2, 0.03]], 5, LEAD);
  }
}

function transept(out, s, d) {
  const F = s < 0 ? looking.left(-TX) : looking.right(TX),
    c = s < 0 ? TZ : -TZ,
    half = TH;
  const mid = { u: c, half: 1.25, low: 7.6, spring: 12.8, rise: 2.4 },
    flank = SIDES.map((e) => ({ u: c + e * 3.5, half: 0.8, low: 7.6, spring: 11.4, rise: 1.5 }));
  wall(out, 'wall', F, c - half, c + half, -1.2, EAVE, d > 1 ? [mid, ...flank] : [], NAVE, { steps: d === 3 ? 4 : 2 });
  light(out, F, mid, d, { bands: 4 });
  for (const h of flank) light(out, F, h, d, { bands: 4, lights: 2 });
  // Gable with a raised coping and a stump of a finial.
  const tip = 26.4,
    G = s < 0 ? looking.right(-TX + 0.6) : looking.left(TX - 0.6),
    g = s < 0 ? -TZ : TZ,
    top = EAVE + 0.55;
  face(out, 'wall', [F.P(c - half, EAVE, 0), F.P(c + half, EAVE, 0), F.P(c + half, top, 0), F.P(c, tip, 0), F.P(c - half, top, 0)], outOf(F), NAVE);
  face(out, 'wall', [G.P(g - half, EAVE, 0), G.P(g + half, EAVE, 0), G.P(g + half, top, 0), G.P(g, tip, 0), G.P(g - half, top, 0)], outOf(G), NAVE);
  for (const e of SIDES) {
    face(out, 'trim', [F.P(c + e * (half + 0.12), top + 0.05, 0.12), F.P(c, tip + 0.15, 0.12), F.P(c, tip + 0.15, -0.7), F.P(c + e * (half + 0.12), top + 0.05, -0.7)], UP, PALE);
    if (d > 1) face(out, 'trim', [F.P(c + e * (half + 0.12), top - 0.3, 0.12), F.P(c, tip - 0.25, 0.12), F.P(c, tip + 0.15, 0.12), F.P(c + e * (half + 0.12), top + 0.05, 0.12)], outOf(F), PALE);
    const E = e > 0 ? looking.front(TZ + half) : looking.back(TZ - half),
      ue = e > 0 ? s : -s;
    face(out, 'wall', [E.P(ue * TX, EAVE, 0), E.P(ue * (TX - 0.6), EAVE, 0), E.P(ue * (TX - 0.6), top, 0), E.P(ue * TX, top, 0)], outOf(E), NAVE);
    // Side walls, each with one window, and their buttresses.
    const u = (x) => ue * x,
      from = e > 0 ? AISLE - 0.3 : CH - 0.1, // the choir behind is narrower than the nave
      [a, b] = span2(u(from), u(TX)),
      h = { u: u(15.2), half: 1.1, low: 7.7, spring: 12.2, rise: 2.0 };
    wall(out, 'wall', E, a, b, -1.2, EAVE, d > 1 ? [h] : [], NAVE, { steps: d === 3 ? 4 : 2 });
    light(out, E, h, d, { bands: 4 });
    if (d > 1) {
      stud(out, 'base', E, a, b, -1.2, 1.1, 0, 0.14, PLINTH);
      stud(out, 'trim', E, a, b, 7.0, 7.2, 0, 0.14, PALE, { bottom: true });
      eaves(out, E, ...span2(u(from), u(TX - 0.7)), d, [...(e > 0 ? [] : [7.7, 9.3, 10.9]), 12.6, 14.3, 16.0, 17.7].map(u));
    }
    const rows = d ? [[-1.2, 4.3, 1.3], [4.8, 8.6, 1.1], [9.1, 14.4, 0.7]] : [[-1.2, 14.4, 0.9]];
    buttress(out, F, c + e * (half - 0.55), 1.1, rows, d, NAVE, d ? 1 : -1, 1.0);
    buttress(out, E, u(TX - 0.55), 1.1, rows.map(([y, Y, q]) => [y, Y, q * 0.8]), d, NAVE, d ? 1 : -1, 1.0);
    // Roof slope.
    face(out, 'copper', [[s * (TX - 0.55), EAVE, TZ + e * (half + OVER)], [0, EAVE, TZ + e * (half + OVER)], [0, RIDGE, TZ], [s * (TX - 0.55), RIDGE, TZ]], UP, e > 0 ? COPPER : COPPER2);
    if (d === 3 && e > 0) {
      // A small gabled dormer low on the west slope.
      const y = 20.2,
        zd = TZ + (half + OVER) * (1 - (y - EAVE) / (RIDGE - EAVE)) + 0.5,
        K = looking.front(zd);
      stud(out, 'copper', K, s * 13.6 - 0.3, s * 13.6 + 0.3, y - 0.6, y + 0.35, -1.3, 0, LEAD, { top: false });
      gablet(out, K, s * 13.6 - 0.36, s * 13.6 + 0.36, y + 0.35, y + 0.95, -1.6, 0.03, LEAD, LEAD);
    }
  }
  if (d) block(out, 'trim', ...(s < 0 ? [-TX - 0.12, TZ - 0.4, -TX + 0.7, TZ + 0.4] : [TX - 0.7, TZ - 0.4, TX + 0.12, TZ + 0.4]), tip - 0.4, tip + 0.85, PALE);
  if (d > 1) {
    stud(out, 'base', F, c - half, c + half, -1.2, 1.1, 0, 0.14, PLINTH);
    stud(out, 'trim', F, c - half, c + half, 6.9, 7.1, 0, 0.14, PALE, { bottom: true });
    stud(out, 'wall', F, c - 4.9, c + 4.9, 17.4, 18.3, 0, 0.2, NAVE, { bottom: true });
    if (d === 3) dentils(out, F, c - 4.9, c + 4.9, 16.8, 17.4, 0.18, 0.7, PALE);
    for (const [u, y, h] of [[0, 21.2, 1.8], [-1.7, 20.0, 1.4], [1.7, 20.0, 1.4], ...(d === 3 ? [[-3.2, 19.0, 0.9], [3.2, 19.0, 0.9]] : [])]) {
      const o = { u: c + u, half: 0.36, low: y, spring: y + h, rise: 0.6 };
      pane(out, u ? 'wall' : 'glass', F, arch(o, 2), 0.015, u ? SHADE : GLASS);
      if (d === 3) surround(out, 'trim', F, o, 0.09, 0.07, PALE, 2);
    }
  }
}

function choir(out, d) {
  const ring = [[-CH, -52], [-CH, -61.6], [-2.9, -66.3], [2.9, -66.3], [CH, -61.6], [CH, -52]],
    c = -58.6;
  for (let i = 0; i < 5; i++) {
    let F = wallFace(ring[i], ring[i + 1]);
    const m = F.P(F.length / 2, 0, 1);
    if (Math.hypot(m[0], m[2] - c) < Math.hypot((ring[i][0] + ring[i + 1][0]) / 2, (ring[i][1] + ring[i + 1][1]) / 2 - c)) F = wallFace(ring[i + 1], ring[i]);
    const l = F.length,
      h = { u: l / 2 + (i === 0 || i === 4 ? (F.P(0, 0, 0)[2] > F.P(l, 0, 0)[2] ? 0.8 : -0.8) : 0), half: 1.0, low: 7.7, spring: 12.2, rise: 1.9 };
    wall(out, 'wall', F, 0, l, -1.2, EAVE, d > 1 ? [h] : [], NAVE, { steps: d === 3 ? 4 : 2 });
    light(out, F, h, d, { bands: 4, lights: 2 });
    if (d > 1) {
      stud(out, 'base', F, 0, l, -1.2, 1.1, 0, 0.14, PLINTH);
      eaves(out, F, 0, l, d, [l * 0.25, l * 0.75]);
    }
  }
  const o = ring.map(([x, z]) => [x * 1.055, EAVE, z < -60 ? z - 0.3 : z]),
    peak = [0, RIDGE, -60.6];
  for (const [a, b] of [[o[1], o[2]], [o[2], o[3]], [o[3], o[4]]]) face(out, 'copper', [a, b, peak], UP, COPPER);
  for (const b of [o[1], o[4]]) face(out, 'copper', [[b[0], EAVE, TZ], b, peak, [0, RIDGE, TZ]], UP, COPPER2);
  if (d) for (const i of [1, 2, 3, 4]) {
    const [x, z] = ring[i],
      v = [x, z + 59.5],
      l = Math.hypot(...v),
      n = [v[0] / l, v[1] / l];
    buttress(out, facade([x - n[0] * 0.3, z - n[1] * 0.3], [n[1], -n[0]]), 0, 1.0, [[-1.2, 4.3, 1.2], [4.8, 9, 1.0], [9.5, 13.8, 0.7]], d, NAVE, 1, 1.0);
  }
}

function build(out, d) {
  for (const s of SIDES) {
    tower(out, s, d);
    sides(out, s, d);
    transept(out, s, d);
  }
  middle(out, d);
  choir(out, d);
  fleche(out, d);
  if (d > 1) stud(out, 'copper', facade([-0.16, 0], [1, 0]), 0, 0.32, RIDGE - 0.1, RIDGE + 0.12, -60.6, -3.3, LEAD);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['base', 'copper', 'wall', 'trim', 'glass', 'wood', 'iron'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
