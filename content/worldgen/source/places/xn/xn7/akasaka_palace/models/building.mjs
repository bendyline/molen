/**
 * Akasaka Palace, Tokyo: the State Guest House, built by Katayama Tokuma as the Crown Prince's palace and
 * finished in 1909. A granite front of two storeys curls forward in quarter rounds to two pedimented end
 * pavilions; in the middle a columned portico stands over a carriage porch between ramps, with copper
 * trophies of armour on its attic and two pavilions beside it that carry star-studded globes and gilt
 * phoenixes. The garden side has open loggias of paired columns over an arcade, and south of it lies the
 * great basin with its bronze fountain. The low roofs are green copper.
 *
 * Frame (footprint.json): +Z is the entrance front, facing a little east of north; +X runs west; the
 * origin is the middle of the main block. Y = 0 is the paved forecourt. The plan follows the mapped outline,
 * drawn in 0.45 m because that outline follows the cornices; the two halves are drawn alike. Heights are
 * scaled from photographs; the fountain's garden lies 1.4 m below the forecourt. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, balustrade, band, column, course, engaged, fan, fbox, flat, frustum, lathe, mirrored, outline, pane, pediment, pick, pierced, quad4, reveal, rgb, sash, shifted, tri, wallFace, walls } from './classic.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'stone_granite', roughness: 0.93 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  green: { slot: 'roof', graph: 'metal_copper', roughness: 0.75 },
  gold: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.35, metallic: 0.55 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
};

const STONE = rgb('cbc6bd'),
  PALE = rgb('d6d1c8'),
  SHADE = rgb('aea9a0'),
  JOINT = rgb('a29d94'),
  PAVE = rgb('b5b0a6'),
  COPPER = rgb('86bfaa'),
  VERDE = rgb('6fae98'),
  FLUE = rgb('474d49'),
  PIPE = rgb('b9633a'),
  GOLD = rgb('dba640'),
  GLASS = rgb('8f99a6'),
  MEAN = rgb('a3a9ae'),
  FRAME = rgb('eeebe2'),
  DARK = rgb('3a3733'),
  BRONZE = rgb('4c5a50'),
  ROSE = rgb('a98672'),
  WATER = rgb('79b8a4');
const LOOK = { stone: STONE, glass: GLASS, frame: FRAME },
  FOOT = -2,
  TABLE = 2.3,
  STRING = 7.75,
  SILL = 8.95,
  CAP = 14.5,
  CORNICE = 15.8,
  PARAPET = 17.2,
  CAP2 = 15.5,
  CORNICE2 = 17.2,
  ATTIC = 19.3;

// ------------------------------------------------------------------------------------ one bay of the front

const upper = {
  rect(out, detail, F, u, u0, u1, top) {
    sash(out, detail, F, { u, half: 0.65, low: 9.1, spring: 11.8, mean: MEAN }, { u: [u0, u1], y: [STRING, top] }, { ...LOOK, bars: [0.7] });
    if (detail < 2) return;
    fbox(out, 'trim', F, u - 1.1, u + 1.1, 12.45, 12.7, 0, 0.32, PALE, { bottom: detail === 3 });
    if (detail < 3) return flat(out, 'trim', F, u - 0.85, u + 0.85, 12.95, 14, 0.06, SHADE);
    for (const s of [-1, 1]) flat(out, 'trim', F, u + s * 0.88 - 0.2, u + s * 0.88 + 0.2, 9, 12.45, 0.07, PALE);
    flat(out, 'trim', F, u - 0.68, u + 0.68, 11.83, 12.45, 0.07, PALE);
    fbox(out, 'trim', F, u - 0.9, u + 0.9, 12.95, 14, 0, 0.07, SHADE);
    for (const s of [-1, 1]) fan(out, 'trim', [[0.08, 13.7], [0.3, 13.2], [0.6, 13.2], [0.78, 13.75], [0.45, 13.5]].map(([x, y]) => F.P(u + s * x, y, 0.14))[s > 0 ? 'slice' : 'reverse'](), PALE);
    fbox(out, 'trim', F, u - 0.2, u + 0.2, 14, 14.55, 0, 0.26, PALE, { bottom: true });
    fbox(out, 'trim', F, u - 0.7, u + 0.7, 8.05, 8.72, 0, 0.08, SHADE);
  },
  arch(out, detail, F, u, u0, u1, top) {
    const half = 0.95,
      low = 9,
      spring = 11.95;
    sash(out, detail, F, { u, half, low, spring, round: true, tall: true, mean: MEAN }, { u: [u0, u1], y: [STRING, top] }, { ...LOOK, depth: 0.5 });
    if (detail < 3) return;
    const inner = outline(u, half, low, spring, 8);
    band(out, 'trim', F, inner, outline(u, half + 0.38, low, spring, 8), 0.14, PALE, true);
    fbox(out, 'trim', F, u - 0.24, u + 0.24, 12.95, 13.75, 0, 0.36, PALE, { bottom: true });
    flat(out, 'trim', F, u - 0.95, u + 0.95, 13.85, 14.4, 0.05, SHADE);
  },
  blank(out, detail, F, u, u0, u1, top) {
    if (detail === 3) flat(out, 'stone', F, u0, u1, STRING, top, 0, STONE);
    if (detail > 1 && u1 - u0 > 1.8) fbox(out, 'trim', F, u - 0.6, u + 0.6, 12.8, 13.8, 0, 0.07, SHADE);
  },
};
const lower = {
  arch(out, detail, F, u, u0, u1) {
    sash(out, detail, F, { u, half: 0.52, low: 4, spring: 5.85, round: true, mean: MEAN }, { u: [u0, u1], y: [FOOT, STRING] }, { ...LOOK, depth: 0.4 });
    if (detail < 3) return;
    fbox(out, 'trim', F, u - 0.78, u + 0.78, 3.72, 4, 0, 0.16, PALE, { bottom: true });
    flat(out, 'glass', F, u - 0.36, u + 0.36, 0.85, 1.5, 0.28, DARK);
    joints(out, F, u0, u1, u, 0.62);
  },
  blank(out, detail, F, u, u0, u1) {
    if (detail < 3) return;
    flat(out, 'stone', F, u0, u1, FOOT, STRING, 0, STONE);
    joints(out, F, u0, u1, null, 0);
  },
};
/** The channelled joints of the ground storey, kept off the window at u. */
function joints(out, F, u0, u1, u, half) {
  for (let i = 0; i < 8; i++) {
    const y = 2.9 + i * 0.6;
    if (u === null || y > 6.45) flat(out, 'trim', F, u0, u1, y, y + 0.08, 0.035, JOINT);
    else {
      flat(out, 'trim', F, u0, u - half, y, y + 0.08, 0.035, JOINT);
      flat(out, 'trim', F, u + half, u1, y, y + 0.08, 0.035, JOINT);
    }
  }
}
/**
 * One side of the building from a to b: `bays` is a list of [upper, lower] kinds, `cols` says which bay edges
 * carry a column ('c'), a pilaster ('p') or nothing ('-').
 */
function front(out, detail, a, b, { bays, cols = '', top = CORNICE, cap = CAP, widths = null, pipes = [] }) {
  const F = wallFace(a, b),
    n = bays.length,
    at = widths ? widths.map((w) => w * F.length) : Array.from({ length: n + 1 }, (_, i) => (F.length * i) / n);
  if (detail < 3) flat(out, 'stone', F, 0, F.length, FOOT, top, 0, STONE);
  if (detail === 2) for (const y of [3.2, 4.4, 5.6, 6.8]) flat(out, 'trim', F, 0, F.length, y, y + 0.12, 0.03, JOINT);
  bays.forEach(([up, low], i) => {
    const u = (at[i] + at[i + 1]) / 2;
    upper[up](out, detail, F, u, at[i], at[i + 1], top);
    lower[low](out, detail, F, u, at[i], at[i + 1]);
  });
  if (detail) [...cols].forEach((c, i) => {
    if (c === '-') return;
    const u = Math.max(0.42, Math.min(F.length - 0.42, at[i]));
    if (detail === 1) flat(out, 'trim', F, u - 0.42, u + 0.42, SILL, cap, 0.1, PALE);
    else engaged(out, detail, F, u, SILL, cap, 0.42, PALE, { base: STRING + 0.15, square: c === 'p' });
  });
  if (detail > 1) for (const u of pipes) {
    const v = u < 0 ? F.length + u : u;
    fbox(out, 'paint', F, v - 0.1, v + 0.1, FOOT, cap - 0.1, 0.05, 0.3, PIPE);
  }
}

// ------------------------------------------------------------------------------------ the plan

/** The curved range between a globe pavilion and an end pavilion. */
function bend(detail) {
  const n = pick(detail, 3, 4, 7, 7);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = ((i / n) * Math.PI) / 2;
    return [28.4 + 14.45 * Math.sin(t), 44 - 15.7 * Math.cos(t)];
  });
}
const R = ['rect', 'arch'],
  A = ['arch', 'arch'],
  N = ['blank', 'arch'],
  B = ['blank', 'blank'];
const rects = (n) => Array(n).fill(R);
/** Corners of the lower ranges on the +X side, from the globe pavilion round to the garden loggia, with the bays between them. */
function flank(detail) {
  const curve = bend(detail);
  return [
    [[27.9, 28.3], null],
    ...curve.slice(0, -1).map((p, i) => [p, { bays: detail > 1 ? [R] : [R, R], cols: detail > 1 || i ? 'p-' : '' }]),
    [curve.at(-1), null],
    [[42, 44], { bays: [A], cols: 'pp' }],
    [[42, 47.3], { bays: [B], cols: '-p' }],
    [[45, 47.3], { bays: [N], cols: '-p', pipes: [0.9] }],
    [[45, 52], { bays: [B, B, ['arch', 'blank'], B, B], cols: 'pcccc' + 'p', widths: [0, 0.1, 0.32, 0.68, 0.9, 1] }],
    [[54.5, 52], { bays: [N], cols: 'p-', pipes: [-0.9] }],
    [[54.5, 47.3], { bays: [B], cols: '-p' }],
    [[57.5, 47.3], { bays: [A], cols: 'pp' }],
    [[57.5, 43.7], null],
    [[57, 43.7], { bays: rects(8), cols: 'ccccccccc', pipes: [4.6, 18] }],
    [[57, 12.7], { bays: rects(4), cols: '-ppp-' }],
    [[40.2, 12.7], { bays: rects(7), cols: '-pppppp-' }],
    [[40.2, -18.4], { bays: [B] }],
    [[45, -18.4], { bays: [A, R, A], cols: 'pccp', widths: [0, 0.3, 0.7, 1] }],
    [[45, -29.2], { bays: [B, B, A, B, B], cols: 'pccccp', widths: [0, 0.1, 0.33, 0.67, 0.9, 1] }],
    [[34.8, -29.2], null],
    [[34.8, -28.2], null], // the loggia, drawn on its own
    [[9.9, -28.2], null],
  ];
}
/** Draws `draw` as it is and again mirrored in x. */
function both(out, draw) {
  draw(out, 1);
  draw({
    addTriangle: (slot, ref, p, n, uv, ...more) => out.addTriangle(slot, ref, [p[0], p[2], p[1]].map(flip), flip(n), uv, ...more),
    addQuad: (slot, ref, p, n, uv, ...more) => out.addQuad(slot, ref, [p[0], p[3], p[2], p[1]].map(flip), flip(n), uv, ...more),
    addConvexPolygon: (slot, ref, p, n, ...more) => out.addConvexPolygon(slot, ref, p.slice().reverse().map(flip), flip(n), ...more),
    addCap: (slot, ref, p, n, ...more) => out.addCap(slot, ref, p.slice().reverse().map(flip), flip(n), ...more),
  }, -1);
}
const flip = ([x, y, z]) => [-x, y, z];

const mainCornice = (detail, y = CORNICE) => pick(detail, [[0, y - 0.6], [0.6, y - 0.2], [0, y]], [[0, y - 0.7], [0.62, y - 0.3], [0, y + 0.04]], [[0, y - 0.7], [0.6, y - 0.35], [0.66, y], [0, y + 0.04]], [[0, y - 1.05], [0.1, y - 1.02], [0.12, y - 0.68], [0.3, y - 0.5], [0.62, y - 0.42], [0.72, y], [0, y + 0.05]]);
const stringCourse = (detail) => (detail === 3 ? [[0, 7.5], [0.26, 7.62], [0.28, 7.88], [0, 7.95]] : [[0, 7.55], [0.28, 7.8], [0, 7.95]]);
const waterTable = [[0.22, FOOT], [0.22, 2.12], [0, TABLE]];

function ranges(out, detail) {
  const plan = flank(detail),
    path = plan.map(([p]) => p);
  both(out, (o) => {
    // The straight range between the middle and the globe pavilion, then everything round the flank.
    const near = [[9.6, 28.2], [23, 28.2]];
    front(o, detail, ...near, { bays: rects(4), cols: 'pcccp', pipes: [0.75, -0.75] });
    plan.forEach(([p, spec], i) => {
      if (spec) front(o, detail, p, plan[i + 1][0], spec);
      else if (i < plan.length - 2) walls(o, 'stone', [p, plan[i + 1][0]], FOOT, CORNICE, STONE);
    });
    for (const line of [near, path]) {
      course(o, 'trim', line, mainCornice(detail), PALE);
      if (detail > 1) {
        course(o, 'trim', line, stringCourse(detail), PALE);
        course(o, 'stone', line === path ? path.slice(0, -2) : line, waterTable, STONE);
      }
      if (detail > 2) course(o, 'trim', line, [[0, 8.72], [0.13, 8.76], [0.13, 8.92], [0, SILL]], PALE);
    }
    // Balustrades over the ranges, plain parapets over the end pavilions.
    const rail = (a, b, n) => balustrade(o, detail, a, b, CORNICE, PARAPET - CORNICE, n, PALE, { shade: SHADE, back: detail > 1 });
    rail(...near, 4);
    plan.forEach(([p, spec], i) => {
      const q = plan[i + 1]?.[0];
      if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) < 1.2) return;
      if ((i >= path.length - 13 && i <= path.length - 10) || (i >= path.length - 5 && i < path.length - 2)) return;
      rail(p, q, i === path.length - 2 ? 7 : (spec?.bays.length ?? 1));
    });
    for (const line of [[[45, 47.3], [45, 52], [54.5, 52], [54.5, 47.3]], [[45, -18.4], [45, -29.2], [34.8, -29.2], [34.8, -27.4]]]) {
      course(o, 'trim', line, detail > 1 ? [[0, CORNICE], [0, PARAPET - 0.25], [0.1, PARAPET - 0.2], [0.1, PARAPET], [-0.45, PARAPET]] : [[0, CORNICE], [0, PARAPET], [-0.45, PARAPET]], PALE);
      if (detail) course(o, 'trim', shifted(line, -0.45).reverse(), [[0, CORNICE], [0, PARAPET]], SHADE);
    }
    pediment(o, detail, wallFace([45, 52], [54.5, 52]), 4.75, 4.55, CORNICE, 1.95, 0.66, -0.4, PALE, SHADE, ['trim', PALE]);
    pediment(o, detail, wallFace([45, -29.2], [34.8, -29.2]), 5.1, 4.7, CORNICE, 1.95, 0.66, -0.4, PALE, SHADE, ['trim', PALE]);
    canopy(o, detail);
    loggia(o, detail);
    turret(o, detail);
    kiosk(o, detail);
  });
}

/** The glass canopy and door in the front of an end pavilion. */
function canopy(out, detail) {
  if (!detail) return;
  const F = wallFace([45, 52], [54.5, 52]),
    u = 4.75;
  fbox(out, 'stone', F, u - 1.7, u - 0.95, 0, 6.6, 0, 0.5, STONE);
  fbox(out, 'stone', F, u + 0.95, u + 1.7, 0, 6.6, 0, 0.5, STONE);
  flat(out, 'paint', F, u - 0.95, u + 0.95, 1.2, 6.6, 0.08, detail > 1 ? FRAME : MEAN);
  const n = pick(detail, 0, 5, 9, 14),
    rim = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [Math.cos(a) * 3.1, Math.sin(a) * 2.9 + 0.15]; });
  for (let i = 0; i < n; i++) {
    const [a, b] = [rim[i], rim[i + 1]],
      P = ([x, d], y) => F.P(u + x, y, d);
    quad4(out, 'paint', P(b, 7.1), P(a, 7.1), P(a, 7.75), P(b, 7.75), FRAME);
    tri(out, 'glass', P([0, 0.15], 7.45), P(a, 7.6), P(b, 7.6), rgb('cfdcd8'));
    if (detail > 1) tri(out, 'paint', P([0, 0.15], 7.3), P(b, 7.1), P(a, 7.1), FRAME);
    if (detail > 2) quad4(out, 'gold', P([b[0] * 1.02, b[1] * 1.02], 7.62), P([a[0] * 1.02, a[1] * 1.02], 7.62), P([a[0] * 1.02, a[1] * 1.02], 7.76), P([b[0] * 1.02, b[1] * 1.02], 7.76), GOLD);
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    // Iron brackets with their gilt garlands.
    const P = (d, y) => F.P(u + s * 1.6, y, d);
    beam(out, 'paint', P(0.6, 3.6), P(0.6, 7.2), 0.16, 0.16, FRAME);
    beam(out, 'paint', P(0.6, 4.6), P(1.4, 6.3), 0.14, 0.14, FRAME);
    beam(out, 'paint', P(1.4, 6.3), P(2.6, 7.05), 0.14, 0.14, FRAME);
    if (detail > 2) {
      beam(out, 'gold', P(0.72, 4.2), P(0.95, 5.6), 0.3, 0.2, GOLD);
      beam(out, 'gold', P(1.2, 6), P(1.9, 6.4), 0.2, 0.2, GOLD);
      lathe(out, 'gold', [P(0.6, 0)[0], P(0.6, 0)[2]], [[3, 0.02, 0.02], [3.35, 0.16, 0.16], [3.6, 0.06, 0.06]], 6, GOLD);
    }
  }
  if (detail > 2) {
    flat(out, 'glass', F, u - 0.6, u + 0.6, 2.4, 4.7, 0.12, DARK);
    flat(out, 'glass', F, u - 0.6, u + 0.6, 5.3, 6.3, 0.12, DARK);
    for (const y of [2.9, 3.6, 4.2, 5.8]) flat(out, 'gold', F, u - 0.35, u + 0.35, y, y + 0.18, 0.16, GOLD);
  }
  for (let i = 0; i < 4; i++) fbox(out, 'trim', F, u - 1.4 - i * 0.12, u + 1.4 + i * 0.12, FOOT, 1.2 - i * 0.3, 0.05, 1 + i * 0.36, PAVE);
}

/** A garden loggia: paired columns over an arcade of seven bays, both with a deep gallery behind. */
function loggia(out, detail) {
  const F = wallFace([34.8, -28.2], [9.9, -28.2]),
    L = F.length,
    n = 7,
    w = L / n,
    deep = 3.2;
  const room = (y, Y, floor) => {
    flat(out, 'stone', F, 0, L, y, Y, -deep, floor === 2 ? SHADE : rgb('9d988f'));
    quad4(out, 'trim', F.P(0, y, 0), F.P(L, y, 0), F.P(L, y, -deep), F.P(0, y, -deep), PAVE);
    quad4(out, 'trim', F.P(0, Y, -deep), F.P(L, Y, -deep), F.P(L, Y, 0), F.P(0, Y, 0), PALE);
    quad4(out, 'stone', F.P(0, y, 0), F.P(0, y, -deep), F.P(0, Y, -deep), F.P(0, Y, 0), SHADE);
    quad4(out, 'stone', F.P(L, y, -deep), F.P(L, y, 0), F.P(L, Y, 0), F.P(L, Y, -deep), SHADE);
  };
  if (!detail) return walls(out, 'stone', [[34.8, -28.2], [9.9, -28.2]], FOOT, CORNICE, SHADE);
  room(SILL - 1, CAP, 2);
  if (detail > 1) room(2.1, 7, 1);
  else flat(out, 'stone', F, 0, L, FOOT, 7.95, 0, STONE);
  const steps = pick(detail, 0, 0, 4, 10),
    half = 1.08,
    spring = 5.35;
  for (let i = 0; i < n; i++) {
    const u = w * (i + 0.5),
      hole = outline(u, half, 2.1, spring, steps);
    if (detail === 1) {
      flat(out, 'stone', F, u - half, u + half, 2.1, 6.2, 0.06, rgb('8b877f'));
      flat(out, 'glass', F, u - 0.65, u + 0.65, 9.1, 11.8, 0.08 - deep, MEAN);
      continue;
    }
    pierced(out, 'stone', F, [w * i, w * (i + 1)], [FOOT, 7.95], hole, 0, STONE);
    reveal(out, 'stone', F, hole, 0, -0.7, SHADE, false);
    if (detail === 3) {
      band(out, 'trim', F, hole, outline(u, half + 0.32, 2.1, spring, steps), 0.05, PALE);
      for (let k = 1; k < 8; k++) {
        const y = 2.3 + k * 0.6;
        if (y > 6.6) flat(out, 'trim', F, w * i, w * (i + 1), y, y + 0.08, 0.03, JOINT);
        else for (const s of [-1, 1]) flat(out, 'trim', F, Math.min(u + s * (half + 0.34), u + (s * w) / 2), Math.max(u + s * (half + 0.34), u + (s * w) / 2), y, y + 0.08, 0.03, JOINT);
      }
    }
    // Windows at the back of the galleries.
    const G = { ...F, P: (a, y, d) => F.P(a, y, d - deep) };
    flat(out, 'glass', G, u - 0.65, u + 0.65, 9.1, 11.8, 0.08, detail === 3 ? GLASS : MEAN);
    flat(out, 'glass', G, u - 0.55, u + 0.55, 3.2, 6.1, 0.08, detail === 3 ? GLASS : MEAN);
    if (detail === 3) {
      for (const x of [-0.65, 0, 0.65]) flat(out, 'paint', G, u + x - 0.06, u + x + 0.06, 9.1, 11.8, 0.12, FRAME);
      for (const y of [9.1, 10.95, 11.72]) flat(out, 'paint', G, u - 0.7, u + 0.7, y, y + 0.1, 0.12, FRAME);
      fbox(out, 'trim', G, u - 1, u + 1, 12.3, 12.55, 0, 0.25, PALE, { bottom: true });
    }
  }
  // The storey above: a pedestal wall with balusters between the pairs, the columns, the architrave.
  balustrade(out, detail, [34.8, -28.2], [9.9, -28.2], 7.95, 1, n, PALE, { post: 0.85, shade: SHADE, per: 6 });
  if (detail === 1) for (let i = 0; i <= n; i++) fbox(out, 'trim', F, Math.max(0, w * i - 0.65), Math.min(L, w * i + 0.65), SILL, CAP, -0.6, -0.05, PALE);
  else for (let i = 0; i <= n; i++) for (const s of i === 0 ? [1] : i === n ? [-1] : [-1, 1]) {
    const p = F.P(w * i + s * 0.46, 0, -0.35);
    column(out, detail, p[0], p[2], SILL, CAP, 0.33, PALE);
  }
  flat(out, 'trim', F, 0, L, CAP, CORNICE, 0, PALE);
  // Stairs down from the middle arch to the garden.
  if (detail) stairs(out, detail, F, w * 3.5, 1.4, 2.1, 3.4);
}
/** A straight flight from a wall out into the garden, with stone cheeks. */
function stairs(out, detail, F, u, half, h, run, d0 = 0.1) {
  const n = pick(detail, 1, 1, 4, 12);
  for (let i = 0; i < n; i++) fbox(out, 'trim', F, u - half, u + half, FOOT, h - (h * i) / n, d0 + (run * i) / n, d0 + (run * (i + 1)) / n, PAVE);
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    const [a, b] = [u + s * half, u + s * (half + 0.4)].sort((p, q) => p - q),
      P = (x, y, d) => F.P(x, y, d);
    quad4(out, 'trim', P(a, h + 0.75, d0), P(a, 0.75, d0 + run), P(b, 0.75, d0 + run), P(b, h + 0.75, d0), PALE);
    quad4(out, 'trim', P(b, FOOT, d0 + run), P(b, FOOT, d0), P(b, h + 0.75, d0), P(b, 0.75, d0 + run), PALE);
    quad4(out, 'trim', P(a, FOOT, d0), P(a, FOOT, d0 + run), P(a, 0.75, d0 + run), P(a, h + 0.75, d0), PALE);
    fbox(out, 'trim', F, a - 0.08, b + 0.08, FOOT, 1, d0 + run, d0 + run + 0.6, PALE);
  }
}

/** The round stair tower where the flank meets the rear of the front range. */
function turret(out, detail) {
  const c = [58.7, 13.4],
    r = 2.9,
    n = pick(detail, 6, 8, 14, 24);
  lathe(out, 'stone', c, [[FOOT, r, r], [CORNICE - 0.6, r, r]], n, STONE, { capTop: false });
  lathe(out, 'trim', c, [[CORNICE - 0.6, r, r], [CORNICE - 0.2, r + 0.55, r + 0.55], [CORNICE, r + 0.55, r + 0.55], [CORNICE + 0.01, r, r]], n, PALE, { capTop: false });
  lathe(out, 'copper', c, [[CORNICE, r, r], [CORNICE + 0.9, r, r], [CORNICE + 1.7, r * 0.75, r * 0.75], [CORNICE + 2.2, 0.35, 0.35]], n, rgb('b9d3c8'));
  if (detail < 2) return;
  lathe(out, 'trim', c, [[7.55, r, r], [7.7, r + 0.25, r + 0.25], [7.9, r + 0.25, r + 0.25], [7.95, r, r]], n, PALE, { capTop: false });
  for (const a of [-0.9, 0.05, 1]) {
    const d = [Math.cos(a), Math.sin(a)],
      F = wallFace([c[0] + d[0] * r + d[1] * 0.6, c[1] + d[1] * r - d[0] * 0.6], [c[0] + d[0] * r - d[1] * 0.6, c[1] + d[1] * r + d[0] * 0.6]);
    const G = F.normal[0] * d[0] + F.normal[1] * d[1] > 0 ? F : wallFace([c[0] + d[0] * r - d[1] * 0.6, c[1] + d[1] * r + d[0] * 0.6], [c[0] + d[0] * r + d[1] * 0.6, c[1] + d[1] * r - d[0] * 0.6]);
    for (const [y, Y] of [[9.1, 12], [3.8, 6.2]]) flat(out, 'glass', G, 0.1, 1.1, y, Y, 0.1, MEAN);
  }
}
/** The square block with an iron crest between the rear range and the garden pavilion. */
function kiosk(out, detail) {
  const line = [[40.2, -12.6], [46.1, -12.6], [46.1, -17.4], [41.2, -17.4]];
  walls(out, 'stone', line, FOOT, 18, STONE, true);
  course(out, 'trim', line, mainCornice(Math.min(detail, 2), 18), PALE);
  course(out, 'trim', line, [[0, 18], [0, 18.9], [-0.4, 18.9], [-0.4, 18]], PALE);
  for (const [x, z] of [[40.2, -13], [41.2, -17.4]]) quad4(out, 'trim', [x, 18, z], [x, 18, z + 0.4], [x, 18.9, z + 0.4], [x, 18.9, z], PALE);
  quad4(out, 'trim', ...line.toReversed().map(([x, z]) => [x, 18, z]), SHADE);
  if (detail < 2) return;
  course(out, 'trim', line, stringCourse(detail), PALE);
  for (const [a, b] of [[line[0], line[1]], [line[1], line[2]], [line[2], line[3]]]) {
    const F = wallFace(a, b);
    flat(out, 'glass', F, F.length / 2 - 0.6, F.length / 2 + 0.6, 9.1, 12, 0.08, MEAN);
    fbox(out, 'paint', F, 0.2, F.length - 0.2, 18.9, 19.5, -0.3, -0.2, rgb('7a4633'));
  }
}

// ------------------------------------------------------------------------------------ the middle of the front

function portico(out, detail) {
  const z = 30.6,
    mid = 6.05;
  const high = [[-9.6, 20], [-9.6, z], [-mid - 0.15, z], [-mid - 0.15, z + 0.95], [mid + 0.15, z + 0.95], [mid + 0.15, z], [9.6, z], [9.6, 20]];
  for (const [a, b] of [[[-9.6, 24], [-9.6, z]], [[9.6, z], [9.6, 24]]]) walls(out, 'stone', [a, b], FOOT, CORNICE2, STONE);
  for (const [a, b, cols] of [[[-9.6, z], [-mid, z], 'pp'], [[mid, z], [9.6, z], 'pp']]) {
    const F = wallFace(a, b);
    if (detail === 3) {
      flat(out, 'stone', F, 0, F.length, FOOT, CORNICE2, 0, STONE);
      joints(out, F, 0, F.length, null, 0);
      // Trophies of arms in low relief.
      const u = F.length / 2;
      for (const [x, y, h] of [[-0.35, 10.4, 2.6], [0.05, 10, 3], [0.4, 10.5, 2.4], [-0.1, 10.8, 1.1]]) fan(out, 'trim', [[0, 0], [0.22, h * 0.3], [0.16, h * 0.8], [-0.02, h], [-0.2, h * 0.7], [-0.2, h * 0.25]].map(([p, q]) => F.P(u + x + p, y + q, 0.1 + Math.abs(x) * 0.1)), PALE);
      flat(out, 'trim', F, 0.95, F.length - 0.95, 14.1, 15.1, 0.06, SHADE);
    } else flat(out, 'stone', F, 0, F.length, FOOT, CORNICE2, 0, STONE);
    if (detail === 2) for (const y of [3.2, 4.4, 5.6, 6.8]) flat(out, 'trim', F, 0, F.length, y, y + 0.12, 0.03, JOINT);
    if (detail > 1) for (const u of [0.42, F.length - 0.42]) engaged(out, detail, F, u, SILL, CAP2, 0.42, PALE, { base: STRING + 0.15, square: true });
  }
  // Behind the columns: a shallow recess with three arched windows over the doors.
  const back = wallFace([-mid, z - 1.4], [mid, z - 1.4]),
    wall = wallFace([-mid, z], [mid, z]);
  if (!detail) walls(out, 'stone', [[-mid, z], [mid, z]], FOOT, CORNICE2, SHADE);
  else {
    flat(out, 'stone', wall, 0, 2 * mid, FOOT, 8, 0, STONE);
    quad4(out, 'trim', wall.P(0, 8, 0), wall.P(2 * mid, 8, 0), wall.P(2 * mid, 8, -1.4), wall.P(0, 8, -1.4), PAVE);
    quad4(out, 'trim', wall.P(0, CAP2, -1.4), wall.P(2 * mid, CAP2, -1.4), wall.P(2 * mid, CAP2, 0.95), wall.P(0, CAP2, 0.95), PALE);
    for (const [u, p, q] of [[0, 0, -1.4], [2 * mid, -1.4, 0]]) quad4(out, 'stone', wall.P(u, 8, p), wall.P(u, 8, q), wall.P(u, CAP2, q), wall.P(u, CAP2, p), SHADE);
    const w = (2 * mid) / 3;
    for (let i = 0; i < 3; i++) {
      const u = w * (i + 0.5) + (i - 1) * -0.39;
      if (detail < 3) { if (!i) flat(out, 'stone', back, 0, 2 * mid, 8, CAP2, 0, STONE); }
      sash(out, detail, back, { u, half: 1, low: 9, spring: 12, round: true, tall: true, mean: MEAN }, { u: [i ? w * i + (i === 1 ? 0.2 : -0.2) : 0, i === 2 ? 2 * mid : w * (i + 1) + (i ? -0.2 : 0.2)], y: [8, CAP2] }, { ...LOOK, depth: 0.35 });
      if (detail === 3) {
        band(out, 'trim', back, outline(u, 1, 9, 12, 8), outline(u, 1.4, 9, 12, 8), 0.12, PALE, true);
        fbox(out, 'trim', back, u - 0.24, u + 0.24, 13, 13.8, 0, 0.35, PALE, { bottom: true });
      }
      // The three bronze doors under the porch.
      flat(out, 'glass', wall, u - 1, u + 1, 2, 6.6, 0.08, DARK);
      if (detail > 1) {
        for (const s of [-1, 1]) fbox(out, 'trim', wall, u + s * 1.15 - 0.15, u + s * 1.15 + 0.15, 2, 6.75, 0, 0.35, PALE);
        flat(out, 'gold', wall, u - 0.05, u + 0.05, 2.2, 5.2, 0.12, GOLD);
        for (const s of [-1, 1]) flat(out, 'gold', wall, u + s * 0.5 - 0.16, u + s * 0.5 + 0.16, 3.7, 4.1, 0.12, GOLD);
        flat(out, 'paint', wall, u - 1, u + 1, 5.3, 5.5, 0.12, rgb('6d675f'));
      }
    }
    for (const x of [-5.46, -1.82, 1.82, 5.46]) detail === 1 ? abox(out, 'trim', [x - 0.42, 8, z], [x + 0.42, CAP2, z + 0.8], PALE, { bottom: false }) : column(out, detail, x, z + 0.42, SILL, CAP2, 0.43, PALE);
  }
  flat(out, 'trim', wallFace([-mid - 0.15, z + 0.95], [mid + 0.15, z + 0.95]), 0, 2 * mid + 0.3, CAP2, CORNICE2, 0, PALE);
  for (const s of [-1, 1]) {
    const F = s < 0 ? wallFace([-mid - 0.15, z], [-mid - 0.15, z + 0.95]) : wallFace([mid + 0.15, z + 0.95], [mid + 0.15, z]);
    flat(out, 'trim', F, 0, 0.95, CAP2, CORNICE2, 0, PALE);
  }
  course(out, 'trim', high, mainCornice(detail, CORNICE2), PALE);
  if (detail > 1) for (const l of [[[-9.6, 28], [-9.6, z], [-6.6, z]], [[6.6, z], [9.6, z], [9.6, 28]]]) {
    course(out, 'trim', l, stringCourse(detail), PALE);
    course(out, 'stone', l, waterTable, STONE);
  }
  pediment(out, detail, wallFace([-mid - 0.15, z + 0.95], [mid + 0.15, z + 0.95]), mid + 0.15, 6.85, CORNICE2, 2.55, 0.68, -2.6, PALE, SHADE, ['trim', PALE]);
  dentils(out, detail, wallFace([-mid - 0.15, z + 0.95], [mid + 0.15, z + 0.95]), CORNICE2 - 0.52);
  // The attic with its copper trophies.
  attic(out, detail, [-9.2, 21, 9.2, 30.2]);
  for (const s of [-1, 1]) {
    abox(out, 'trim', [s * 7.45 - 1.75, CORNICE2, 27], [s * 7.45 + 1.75, ATTIC + 0.45, 30.35], PALE, { bottom: false });
    trophy(out, detail, s * 7.45, ATTIC + 0.45, 28.9);
  }
}
/** The blocks under a cornice. */
function dentils(out, detail, F, y) {
  if (detail < 3) return;
  const n = Math.round(F.length / 0.62);
  for (let i = 0; i < n; i++) fbox(out, 'trim', F, (F.length * (i + 0.28)) / n, (F.length * (i + 0.72)) / n, y - 0.02, y + 0.16, 0.2, 0.58, PALE, { bottom: true });
}
function attic(out, detail, [x0, z0, x1, z1]) {
  abox(out, 'stone', [x0, CORNICE2, z0], [x1, ATTIC - 0.25, z1], STONE, { bottom: false });
  if (detail) abox(out, 'trim', [x0 - 0.18, ATTIC - 0.25, z0 - 0.18], [x1 + 0.18, ATTIC, z1 + 0.18], PALE, { bottom: detail > 1 });
}
/** A cuirass and helmet among flags and spears, in green copper. */
function trophy(out, detail, x, y, z) {
  const n = pick(detail, 4, 5, 7, 12);
  lathe(out, 'green', [x, z], detail > 1 ? [[y, 1.5, 1.15], [y + 0.45, 1.25, 0.95], [y + 0.7, 0.62, 0.5], [y + 1.2, 0.72, 0.55], [y + 1.75, 0.6, 0.45], [y + 1.95, 0.3, 0.3], [y + 2.3, 0.42, 0.42], [y + 2.6, 0.24, 0.24], [y + 2.9, 0, 0]] : [[y, 1.5, 1.1], [y + 1.7, 0.6, 0.5], [y + 2.8, 0, 0]], n, VERDE, { capTop: false });
  if (detail < 2) return;
  for (const [a, h, w] of [[-1.25, 1.2, 0.45], [-0.95, 1.9, 0.4], [0.95, 1.9, 0.4], [1.25, 1.2, 0.45], [-1.6, 0.7, 0.4], [1.6, 0.7, 0.4]]) {
    const p = [[a * 0.55, 0.3], [a * 0.55 + w * 0.5, 0.35], [a + w * 0.45, h * 0.75], [a * 1.08, h + 0.25], [a - w * 0.45, h * 0.7]].sort((q, r) => Math.atan2(q[1] - 0.8, q[0] - a * 0.8) - Math.atan2(r[1] - 0.8, r[0] - a * 0.8)).map(([u, v]) => [x + u, y + v]);
    fan(out, 'green', p.map(([u, v]) => [u, v, z + 0.22]), VERDE);
    fan(out, 'green', p.slice().reverse().map(([u, v]) => [u, v, z + 0.08]), VERDE);
  }
}

/** The carriage porch before the doors, its balcony, the steps and the ramps that climb to both sides. */
function porch(out, detail) {
  const z0 = 30.6,
    z1 = 38.7,
    deck = 2;
  abox(out, 'trim', [-6.4, FOOT, z0], [6.4, deck, z1 + 0.2], PAVE, { bottom: false });
  abox(out, 'trim', [-6.3, 6.8, z0], [6.3, 7.95, z1], PALE);
  for (const x of [-5.45, -1.8, 1.8, 5.45]) {
    abox(out, 'stone', [x - 0.8, deck, z1 - 1.6], [x + 0.8, 6.8, z1], STONE, { bottom: false });
    if (detail === 3) {
      abox(out, 'trim', [x - 0.92, deck, z1 - 1.72], [x + 0.92, deck + 1, z1 + 0.12], PALE, { bottom: false });
      for (let i = 0; i < 6; i++) {
        const y = 3.4 + i * 0.55;
        fbox(out, 'trim', wallFace([x - 0.8, z1], [x + 0.8, z1]), 0, 1.6, y, y + 0.08, 0.01, 0.035, JOINT);
      }
    }
  }
  if (detail) for (const s of [-1, 1]) abox(out, 'stone', [s * 5.45 - 0.8, deck, z0], [s * 5.45 + 0.8, 6.8, z0 + 0.9], STONE, { bottom: false });
  const edge = [[-6.3, z0], [-6.3, z1], [6.3, z1], [6.3, z0]];
  if (detail > 1) course(out, 'trim', edge, [[0, 7.55], [0.35, 7.8], [0.35, 7.98], [0, 8]], PALE);
  balustrade(out, detail, edge[0], edge[1], 7.95, 1.15, 2, PALE, { shade: SHADE, post: 0.7 });
  balustrade(out, detail, edge[2], edge[3], 7.95, 1.15, 2, PALE, { shade: SHADE, post: 0.7 });
  balustrade(out, detail, edge[1], edge[2], 7.95, 1.15, 3, PALE, { shade: SHADE, post: 0.8, per: 6 });
  if (!detail) return;
  // Steps to the landing, the landing itself and the last steps to the forecourt.
  const F = wallFace([-5.2, z1 + 0.2], [5.2, z1 + 0.2]),
    n = pick(detail, 0, 1, 4, 9),
    land = 0.45;
  for (let i = 0; i < n; i++) fbox(out, 'trim', F, 0, 10.4, FOOT, deck - ((deck - land) * (i + (detail > 1 ? 1 : 0.5))) / (n + (detail > 1 ? 0 : 1)), (3.2 * i) / n, (3.2 * (i + 1)) / n, PAVE);
  for (const s of [-1, 1]) abox(out, 'trim', [s * 5.8 - 0.62, FOOT, z1 + 0.2], [s * 5.8 + 0.62, 1.95, z1 + 3.1], PALE, { bottom: false });
  const m = pick(detail, 0, 1, 3, 3);
  for (let i = 0; i < m; i++) fbox(out, 'trim', wallFace([-4.7, 46.6], [4.7, 46.6]), 0, 9.4, FOOT, land - (land * i) / m, 0.5 + 0.36 * i, 0.5 + 0.36 * (i + 1), PAVE);
  const k = pick(detail, 0, 4, 7, 12),
    lines = [[[22.3, 48.6], [21, 44.6], [18.2, 40.4], [14.2, 36.4], [10, 33.4], [6.4, 31.9]], [[9.2, 48.4], [11.1, 45.6], [11.3, 42.6], [10.1, 40.2], [8.4, 38.9], [6.4, 38.6]]];
  const on = (line, t) => { const v = t * (line.length - 1), i = Math.min(line.length - 2, Math.floor(v)); return line[i].map((p, j) => p + (line[i + 1][j] - p) * (v - i)); };
  const [outer, inner] = lines.map((line) => Array.from({ length: k + 1 }, (_, i) => on(line, i / k))),
    walled = [[outer, shifted(outer, -0.45), 1], [inner, shifted(inner, 0.45), -1]];
  // The landing fills the ring wall from side to side and runs forward to the last steps.
  const brink = 47.1,
    LAND = rgb('c4bfb5'),
    first = inner.findIndex(([, z]) => z <= brink),
    [near0, near1] = [inner[first - 1], inner[first]],
    cut = [near0[0] + ((near1[0] - near0[0]) * (near0[1] - brink)) / (near0[1] - near1[1]), brink],
    side = [cut, ...inner.slice(first)],
    level = ([x, z]) => [x, land, z];
  fan(out, 'trim', [...side, ...side.map(([x, z]) => [-x, z]).reverse()].map(level), LAND);
  const wedge = [...inner.slice(0, first), cut, [9.2, brink]];
  fan(out, 'trim', wedge.map(level), LAND);
  fan(out, 'trim', wedge.map(([x, z]) => [-x, z]).reverse().map(level), LAND);
  for (const s of [-1, 1]) abox(out, 'trim', [Math.min(s * 4.6, s * 9.2), FOOT, brink], [Math.max(s * 4.6, s * 9.2), land, 48.7], LAND, { bottom: false });
  both(out, (o) => {
    const rise = (t) => 0.1 + (deck - 0.12) * Math.min(1, t * 1.12);
    for (let i = 0; i < k; i++) {
      const [t, T] = [i / k, (i + 1) / k],
        [a, b, c, d] = [outer[i], outer[i + 1], inner[i + 1], inner[i]];
      quad4(o, 'trim', [a[0], rise(t), a[1]], [b[0], rise(T), b[1]], [c[0], rise(T), c[1]], [d[0], rise(t), d[1]], PAVE);
      for (const [path, back, s] of walled) {
        const y = Math.max(s < 0 ? 0.95 : 0, rise(t) + 0.5),
          Y = Math.max(s < 0 ? 0.95 : 0, rise(T) + 0.5),
          at = ([x, z], h) => [x, h, z],
          [p, q, P, Q] = [path[i], path[i + 1], back[i], back[i + 1]],
          face = (turned, ...ring) => quad4(o, 'trim', ...(turned ? ring.reverse() : ring), PALE);
        face(s < 0, at(p, FOOT), at(q, FOOT), at(q, Y), at(p, y));
        face(s < 0, at(p, y), at(q, Y), at(Q, Y), at(P, y));
        face(s > 0, at(P, FOOT), at(Q, FOOT), at(Q, Y), at(P, y));
      }
    }
    // The low wall goes on round the landing to the lamp beside the steps.
    const near = [[9.2, 48.4], [8.4, 48.62], [7.4, 48.7], [5.9, 48.5]],
      rim = [[9.57, 48.65], [8.5, 49.06], [7.4, 49.15], [5.9, 48.95]],
      up = ([x, z], y) => [x, y, z];
    for (let i = 0; i < 3; i++) {
      const [p, q, P, Q] = [near[i], near[i + 1], rim[i], rim[i + 1]];
      quad4(o, 'trim', up(p, FOOT), up(q, FOOT), up(q, 0.95), up(p, 0.95), PALE);
      quad4(o, 'trim', up(Q, 0.95), up(P, 0.95), up(p, 0.95), up(q, 0.95), PALE);
      quad4(o, 'trim', up(Q, FOOT), up(P, FOOT), up(P, 0.95), up(Q, 0.95), PALE);
    }
    for (const x of [5.45, 23]) lamp(o, detail, x, 48.2);
  });
}
/** A stone lamp standard with four copper lanterns. */
function lamp(out, detail, x, z) {
  abox(out, 'trim', [x - 0.68, FOOT, z - 0.68], [x + 0.68, 0.95, z + 0.68], PALE, { bottom: false });
  if (detail < 2) return abox(out, 'trim', [x - 0.4, 0.95, z - 0.4], [x + 0.4, 5.4, z + 0.4], PALE, { bottom: false });
  lathe(out, 'trim', [x, z], [[0.95, 0.72, 0.72], [1.3, 0.62, 0.62], [1.5, 0.48, 0.48]], 4, PALE, { capTop: false, rotation: Math.PI / 4 });
  abox(out, 'trim', [x - 0.36, 1.4, z - 0.36], [x + 0.36, 4.35, z + 0.36], PALE, { bottom: false });
  const lantern = (a, y, b) => lathe(out, 'paint', [a, b], detail === 3 ? [[y - 0.3, 0.04, 0.04], [y, 0.14, 0.14], [y + 0.5, 0.26, 0.26], [y + 0.56, 0.3, 0.3], [y + 0.78, 0.1, 0.1], [y + 0.95, 0, 0]] : [[y - 0.2, 0.05, 0.05], [y + 0.5, 0.28, 0.28], [y + 0.9, 0, 0]], detail === 3 ? 6 : 4, rgb('a3a88f'), { capTop: false });
  lathe(out, 'green', [x, z], [[4.35, 0.42, 0.42], [4.55, 0.2, 0.2], [5, 0.12, 0.12]], 6, VERDE, { capTop: false });
  lantern(x, 5, z);
  for (const [a, b] of [[0.95, 0], [-0.95, 0], [0, 0.95], [0, -0.95]]) {
    beam(out, 'green', [x + a * 0.3, 3.5, z + b * 0.3], [x + a, 3.85, z + b], 0.12, 0.12, VERDE);
    lantern(x + a, 4, z + b);
  }
}

// ------------------------------------------------------------------------------------ globes, garden middle

/** A pavilion beside the middle that carries a globe of stars between four gilt phoenixes. */
function globePavilion(out, detail) {
  const c = [25.45, 27.4],
    [x0, x1, z] = [23, 27.9, 30];
  front(out, detail, [x0, z], [x1, z], { bays: [A], cols: 'pp', top: CORNICE2, cap: CAP2 });
  walls(out, 'stone', [[x0, 26], [x0, z]], FOOT, CORNICE2, STONE);
  walls(out, 'stone', [[x1, z], [x1, 26]], FOOT, CORNICE2, STONE);
  const line = [[x0, 24.8], [x0, z], [x1, z], [x1, 24.8]];
  course(out, 'trim', [[x1, 24.8], [x0, 24.8]], [[0, CORNICE], [0, CORNICE2]], STONE);
  course(out, 'trim', line, mainCornice(detail, CORNICE2), PALE);
  if (detail > 1) {
    course(out, 'trim', line, stringCourse(detail), PALE);
    course(out, 'stone', line, waterTable, STONE);
    const F = wallFace([x0, z], [x1, z]);
    fbox(out, 'trim', F, 1.15, 3.75, 7.75, 8, 0, 0.8, PALE, { bottom: true });
    balustrade(out, detail, F.P(1.15, 0, 0.8).filter((_, i) => i !== 1), F.P(3.75, 0, 0.8).filter((_, i) => i !== 1), 8, 0.9, 1, PALE, { shade: SHADE });
    dentils(out, detail, F, CORNICE2 - 0.52);
  }
  abox(out, 'trim', [c[0] - 2.25, CORNICE2, 25], [c[0] + 2.25, 18.6, 29.7], PALE, { bottom: false });
  const y = 21.05,
    r = 1.6;
  sphere(out, 'green', [c[0], y, c[1]], [r, r, r], rgb('83bfb0'), pick(detail, 5, 7, 10, 18), pick(detail, 3, 4, 6, 10));
  lathe(out, 'trim', c, [[18.6, 2, 2], [19.5, 1.35, 1.35], [19.9, 1.1, 1.1]], detail > 2 ? 12 : 6, SHADE, { capTop: false });
  if (!detail) return;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2,
      [sx, sz] = [Math.sin(a), Math.cos(a)],
      F = wallFace([c[0] + sx * 1.95 - sz * 1.2, c[1] + sz * 1.95 + sx * 1.2], [c[0] + sx * 1.95 + sz * 1.2, c[1] + sz * 1.95 - sx * 1.2]);
    // A carved roundel on each side.
    const m = pick(detail, 0, 5, 7, 12),
      disc = (q, d, h) => Array.from({ length: m }, (_, i) => F.P(1.2 + q * Math.cos((i / m) * 2 * Math.PI), h + q * Math.sin((i / m) * 2 * Math.PI), d));
    fan(out, 'trim', disc(0.95, 0.1, 19.4), PALE);
    if (detail > 2) fan(out, 'trim', disc(0.62, 0.2, 19.5), SHADE);
    if (detail > 1) {
      const rim = disc(0.95, 0.1, 19.4), hind = disc(0.95, -0.7, 19.4);
      for (let i = 0; i < m; i++) quad4(out, 'trim', hind[i], hind[(i + 1) % m], rim[(i + 1) % m], rim[i], PALE);
    }
    phoenix(out, detail, c, a + Math.PI / 4);
  }
  if (detail > 2) for (let i = 0; i < 26; i++) {
    // Gilt stars over the globe.
    const v = 0.05 + (i % 13) / 13.5,
      h = Math.asin(v),
      a = i * 2.399,
      n = [Math.cos(h) * Math.cos(a), Math.sin(h), Math.cos(h) * Math.sin(a)],
      e = [-Math.sin(a), 0, Math.cos(a)],
      u = [n[1] * e[2] - n[2] * e[1], n[2] * e[0] - n[0] * e[2], n[0] * e[1] - n[1] * e[0]],
      at = (p, q, d) => [c[0] + n[0] * (r + d) + e[0] * p + u[0] * q, y + n[1] * (r + d) + e[1] * p + u[1] * q, c[1] + n[2] * (r + d) + e[2] * p + u[2] * q];
    for (let j = 0; j < 4; j++) {
      const b = (j * Math.PI) / 2,
        d = b + Math.PI / 2;
      tri(out, 'gold', at(0, 0, 0.16), at(0.17 * Math.cos(d), 0.17 * Math.sin(d), 0.01), at(0.17 * Math.cos(b), 0.17 * Math.sin(b), 0.01), GOLD);
    }
  }
}
/** A gilt phoenix standing at a corner, its wings laid back against the globe. */
function phoenix(out, detail, c, a) {
  const d = [Math.sin(a), Math.cos(a)],
    e = [d[1], -d[0]],
    P = (f, s, y) => [c[0] + d[0] * f + e[0] * s, y, c[1] + d[1] * f + e[1] * s];
  if (detail < 2) return beam(out, 'gold', P(1.7, 0, 19.3), P(3.2, 0, 19.8), 0.5, 0.5, GOLD);
  beam(out, 'gold', P(1.9, 0, 19), P(2.6, 0, 19.35), 0.3, 0.4, GOLD);
  beam(out, 'gold', P(2.5, 0, 19.2), P(3.05, 0, 19.75), 0.46, 0.5, GOLD);
  beam(out, 'gold', P(2.95, 0, 19.55), P(3.25, 0, 20.5), 0.2, 0.2, GOLD);
  beam(out, 'gold', P(3.2, 0, 20.45), P(3.6, 0, 20.4), 0.16, 0.2, GOLD);
  for (const s of [-1, 1]) {
    const wing = [P(2.7, s * 0.2, 19.6), P(2.5, s * 0.5, 19.95), P(1.75, s * 1.05, 20.45), P(1.45, s * 1.35, 20.7), P(1.7, s * 1.1, 19.95), P(2.1, s * 0.55, 19.2)];
    fan(out, 'gold', wing, GOLD);
    fan(out, 'gold', wing.map((p) => [p[0], p[1] - 0.05, p[2]]).reverse(), GOLD);
    if (detail > 2) beam(out, 'gold', P(2.35, s * 0.16, 18.6), P(2.45, s * 0.16, 19.2), 0.1, 0.1, GOLD);
  }
}

function gardenMiddle(out, detail) {
  const z = -29.7,
    w = 9.9;
  front(out, detail, [w, z], [-w, z], { bays: [B, B, A, A, A, B, B], cols: 'p-cccc-p', widths: [0, 0.1, 0.2, 0.4, 0.6, 0.8, 0.9, 1], top: CORNICE2, cap: CAP2 });
  const line = [[w, -20], [w, z], [-w, z], [-w, -20]];
  walls(out, 'stone', line.slice(0, 2), FOOT, CORNICE2, STONE);
  walls(out, 'stone', line.slice(2), FOOT, CORNICE2, STONE);
  course(out, 'trim', line, mainCornice(detail, CORNICE2), PALE);
  if (detail > 1) {
    course(out, 'trim', line, stringCourse(detail), PALE);
    course(out, 'stone', line, waterTable, STONE);
  }
  const F = wallFace([w, z], [-w, z]);
  pediment(out, detail, F, w, 6.6, CORNICE2, 2.55, 0.66, -0.5, PALE, SHADE, ['trim', PALE]);
  attic(out, detail, [-9.5, -29.3, 9.5, -19]);
  // The balcony over the garden door and the double stair before it.
  if (!detail) return;
  fbox(out, 'stone', F, w - 3.3, w + 3.3, FOOT, 7.95, 0, 1.9, STONE);
  const G = { ...F, P: (u, y, d) => F.P(u, y, d + 1.9) };
  flat(out, 'glass', G, w - 1.1, w + 1.1, 2.1, 6.2, 0.05, DARK);
  if (detail > 1) for (const s of [-1, 1]) fbox(out, 'trim', G, w + s * 1.8 - 0.5, w + s * 1.8 + 0.5, 2.1, 7.4, 0, 0.35, PALE);
  balustrade(out, detail, G.P(w - 3.3, 0, 0).filter((_, i) => i !== 1), G.P(w + 3.3, 0, 0).filter((_, i) => i !== 1), 7.95, 1, 1, PALE, { shade: SHADE });
  fbox(out, 'trim', G, w - 2.6, w + 2.6, FOOT, 2.1, 0, 3.4, PAVE);
  if (detail < 2) return;
  balustrade(out, detail, G.P(w - 2.6, 0, 3.4).filter((_, i) => i !== 1), G.P(w + 2.6, 0, 3.4).filter((_, i) => i !== 1), 2.1, 0.95, 1, PALE, { shade: SHADE });
  for (const s of [-1, 1]) {
    const a = G.P(w + s * 2.6, 0, s > 0 ? 3.4 : 1.4),
      b = G.P(w + s * 2.6, 0, s > 0 ? 1.4 : 3.4);
    stairs(out, detail, wallFace([a[0], a[2]], [b[0], b[2]]), 1, 0.95, 2.1, 3.8, 0);
  }
}

// ------------------------------------------------------------------------------------ roofs and courts

const COURTS = [[-22.5, -3.2, -7.3, 15.2], [8.2, -3.5, 23.2, 14.7]];
function roofs(out, detail) {
  const y = CORNICE + 0.1,
    f = (a, b, Y, more) => frustum(out, 'copper', a, y, b, Y, COPPER, more);
  // The front range, wide behind the bends and narrower along the courts.
  f([-26, 16.6, 26, 27.8], [-22, 21.8, 22, 21.8], 18.9);
  both(out, (o) => {
    frustum(o, 'copper', [24, 13.1, 56.6, 26.4], y, [30, 19.8, 51, 19.8], 19.4, COPPER);
    frustum(o, 'copper', [44.9, 14, 56.6, 48], y, [50.8, 20, 50.8, 44], 19.1, COPPER);
    frustum(o, 'copper', [45.5, 38, 54, 51.5], y, [48.8, 43, 51.7, 49.2], 19.5, COPPER);
    frustum(o, 'copper', [24.6, -10, 39.8, 20], y, [32.4, -4, 32.4, 18], 19.5, COPPER);
    frustum(o, 'copper', [35.3, -28.7, 44.6, -18.6], y, [40.6, -24.2, 41.4, -22.9], 20.7, COPPER);
    // Level gutters from the feet of the roofs to the parapets.
    if (detail) for (const [x0, z0, x1, z1] of [[42, 44, 57.5, 47.3], [45, 47.3, 54.5, 52], [44.9, 12.7, 57, 44], [40.2, 12.7, 44.9, 14], [39, -18.4, 40.2, 12.7], [34.8, -29.2, 45, -18.4], [9.9, -28.2, 34.8, -27], [9.6, 26, 27.9, 28.2]]) quad4(o, 'trim', [x0, CORNICE, z1], [x1, CORNICE, z1], [x1, CORNICE, z0], [x0, CORNICE, z0], SHADE);
    // The lean-to behind the bend, and the light well it leaves.
    const p = bend(Math.max(1, Math.min(2, detail)));
    for (let i = 0; i + 1 < p.length; i++) {
      const q = (k) => { const v = [p[k][0] - 28.4, p[k][1] - 44], l = Math.hypot(...v); return [28.4 + v[0] * (1 + 4.4 / l), 44 + v[1] * (1 + 4.4 / l)]; },
        [a, b, c, d] = [p[i], p[i + 1], q(i + 1), q(i)];
      quad4(o, 'copper', [a[0], y - 0.05, a[1]], [b[0], y - 0.05, b[1]], [c[0], y + 1.2, c[1]], [d[0], y + 1.2, d[1]], COPPER);
      quad4(o, 'stone', [d[0], 0, d[1]], [c[0], 0, c[1]], [c[0], y + 1.2, c[1]], [d[0], y + 1.2, d[1]], SHADE);
    }
    quad4(o, 'stone', [30, 0, 26.4], [45, 0, 26.4], [45, y, 26.4], [30, y, 26.4], SHADE);
    quad4(o, 'stone', [44.9, 0, 26], [44.9, 0, 44], [44.9, y, 44], [44.9, y, 26], SHADE);
  });
  f([-39.7, -27.8, 39.7, -4.6], [-31, -17.5, 31, -15], 21.6);
  f([-6.4, -8, 7.2, 20], [0.2, -8, 0.6, 20], 18.9);
  // Flat gutters round the courts.
  for (const [x0, z0, x1, z1] of COURTS) for (const [a, b, c, d] of [[x0 - 2.6, z0 - 1.6, x0, z1 + 2.2], [x1, z0 - 1.6, x1 + 1.6, z1 + 2.2], [x0, z0 - 1.6, x1, z0], [x0, z1, x1, z1 + 2.2]]) quad4(out, 'trim', [a, y + 0.02, d], [c, y + 0.02, d], [c, y + 0.02, b], [a, y + 0.02, b], SHADE);
  // The raised roofs over the two middles; the front one carries a copper crest.
  frustum(out, 'copper', [-8.2, 15, 8.2, 29], ATTIC - 1.4, [-4.6, 21.3, 4.6, 26], 22.4, COPPER, { topColor: VERDE });
  frustum(out, 'copper', [-9.3, -29, 9.3, -11], ATTIC - 1.6, [-3.8, -21.5, 3.8, -17.5], 23, COPPER);
  if (detail) {
    abox(out, 'green', [-4.7, 22.3, 21.2], [4.7, 22.55, 26.1], VERDE, { bottom: false });
    for (const [a, b] of [[[-4.5, 25.9], [4.5, 25.9]], [[4.5, 25.9], [4.5, 21.4]], [[4.5, 21.4], [-4.5, 21.4]], [[-4.5, 21.4], [-4.5, 25.9]]]) {
      const F = wallFace(a, b);
      fbox(out, 'green', F, 0, F.length, 22.55, detail > 2 ? 22.7 : 23.25, -0.1, 0, VERDE);
      if (detail < 3) continue;
      fbox(out, 'green', F, 0, F.length, 23.15, 23.28, -0.1, 0, VERDE, { bottom: true });
      const n = Math.round(F.length / 0.5);
      for (let i = 0; i < n; i++) fbox(out, 'green', F, 0.5 * i + 0.15, 0.5 * i + 0.33, 22.7, 23.15, -0.06, -0.02, VERDE);
      for (let i = 1; i < n / 2; i++) lathe(out, 'green', [F.P(i, 0, -0.05)[0], F.P(i, 0, -0.05)[2]], [[23.28, 0.1, 0.1], [23.42, 0.12, 0.12], [23.6, 0, 0]], 4, VERDE, { capTop: false });
    }
    for (const x of [-4.5, 4.5]) for (const z of [21.4, 25.9]) lathe(out, 'green', [x, z], [[22.5, 0.2, 0.2], [23.3, 0.2, 0.2], [23.5, 0.1, 0.1], [23.8, 0.2, 0.2], [24.3, 0, 0]], detail > 2 ? 6 : 4, VERDE, { capTop: false });
  }
  if (!detail) return;
  // Chimneys: dark flues with a spreading cap; those in the open roof stand on a copper foot.
  for (const [x, z, Y, w] of [[-27.4, -24.8, 22.7, 0.68], [-16.6, -24.8, 22.7, 0.68], [16.6, -24.8, 22.7, 0.68], [27.2, -24.8, 22.7, 0.68], [-10, -17, 23.6, 0.6], [10, -17, 23.6, 0.6], [-42.2, -17, 22.4, 0.68], [42.2, -17, 22.4, 0.68], [-13.4, 24.4, 22, 0.52], [13.4, 24.4, 22, 0.52], [-52.5, 17, 21.4, 0.6], [52.5, 17, 21.4, 0.6]]) {
    const foot = z > 20 ? 18.9 : 19.7;
    abox(out, 'green', [x - w - 0.1, 16, z - w - 0.1], [x + w + 0.1, foot, z + w + 0.1], COPPER, { bottom: false });
    abox(out, 'paint', [x - w, foot, z - w], [x + w, Y - 0.75, z + w], FLUE, { bottom: false });
    if (detail > 1) {
      abox(out, 'paint', [x - w - 0.1, Y - 0.75, z - w - 0.1], [x + w + 0.1, Y - 0.35, z + w + 0.1], FLUE);
      abox(out, 'paint', [x - w - 0.24, Y - 0.35, z - w - 0.24], [x + w + 0.24, Y - 0.18, z + w + 0.24], FLUE);
    }
    if (detail > 2) for (const s of [-0.36, 0.36]) abox(out, 'paint', [x + s * w - 0.2, Y - 0.18, z - 0.3], [x + s * w + 0.2, Y + 0.12, z + 0.3], FLUE, { bottom: false });
  }
  if (detail > 2) for (const [x, z, s, y1] of [[-40.8, -26.9, -1, 17.4], [-29.4, -26, -1, 17.1], [-22, -26, -1, 17.1], [-14.6, -26, -1, 17.1], [14.6, -26, -1, 17.1], [22, -26, -1, 17.1], [29.4, -26, -1, 17.1], [40.8, -26.9, -1, 17.4], [-5.6, 27.4, 1, 18.9], [5.6, 27.4, 1, 18.9], [-5.8, -26.8, -1, 19.2], [5.8, -26.8, -1, 19.2]]) {
    // Round-headed dormers.
    const F = s > 0 ? wallFace([x - 0.5, z], [x + 0.5, z]) : wallFace([x + 0.5, z], [x - 0.5, z]),
      o = outline(0.5, 0.5, y1, y1 + 0.45, 6);
    reveal(out, 'green', F, o, -2.2, 0, VERDE, false);
    pane(out, 'glass', F, outline(0.5, 0.46, y1, y1 + 0.42, 6), -0.05, DARK);
  }
}
function courts(out, detail) {
  for (const [x0, z0, x1, z1] of COURTS) {
    const ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
      y = CORNICE + 0.1;
    for (let i = 0; i < 4; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % 4]);
      flat(out, 'stone', F, 0, F.length, 0, y, 0, SHADE);
      const n = Math.round(F.length / 3.7);
      if (detail) for (let k = 0; k < n; k++) for (const [a, b] of detail > 1 ? [[3.8, 6.2], [9.1, 11.8]] : [[9.1, 11.8]]) flat(out, 'glass', F, (F.length * (k + 0.5)) / n - 0.65, (F.length * (k + 0.5)) / n + 0.65, a, b, 0.07, MEAN);
    }
    quad4(out, 'trim', [x0, 0.05, z1], [x1, 0.05, z1], [x1, 0.05, z0], [x0, 0.05, z0], rgb('7f8a72'));
    if (!detail) continue;
    // White trusses span the court at the eaves.
    const m = (x0 + x1) / 2;
    abox(out, 'paint', [m - 0.35, y - 0.9, z0], [m + 0.35, y - 0.3, z1], FRAME);
    for (const t of [0.36, 0.66]) abox(out, 'paint', [x0, y - 0.9, z0 + (z1 - z0) * t - 0.3], [x1, y - 0.35, z0 + (z1 - z0) * t + 0.3], FRAME);
  }
}
/** The low gallery that shuts off the small court on the east side. */
function eastGallery(out, detail) {
  const top = 7.9,
    line = [[-55.4, -16.2], [-55.4, -19.2], [-59.4, -19.2], [-59.4, 10.8], [-55.6, 10.8], [-55.6, -12.4], [-44.6, -12.4]];
  const north = [[-44.6, -16.2], [-55.4, -16.2]];
  for (const l of [north, line]) {
    walls(out, 'stone', l, FOOT, top, STONE);
    course(out, 'trim', l, [[0, top - 0.3], [0.3, top], [0, top + 0.05]], PALE);
    course(out, 'trim', l, [[0, top], [0, top + 1], [-0.35, top + 1], [-0.35, top]], PALE);
  }
  abox(out, 'trim', [-59.3, top - 0.4, -19], [-55.7, top + 0.1, 10.7], PAVE);
  abox(out, 'trim', [-55.7, top - 0.4, -16.1], [-44.6, top + 0.1, -12.5], PAVE);
  if (!detail) return;
  const F = wallFace([-59.4, -19.2], [-59.4, 10.8]);
  for (let i = 0; i < 9; i++) pane(out, 'glass', F, outline(F.length * ((i + 0.5) / 9), 0.6, 3.6, 5.6, pick(detail, 0, 0, 4, 8)), 0.06, MEAN);
  const S = wallFace([-44.6, -16.2], [-55.4, -16.2]);
  for (const u of [2.5, 5.4, 8.3]) pane(out, 'glass', S, outline(u, 0.6, 3.6, 5.6, pick(detail, 0, 0, 4, 8)), 0.06, MEAN);
}

// ------------------------------------------------------------------------------------ the fountain

/** `out`, drawn `d` metres lower: the garden lies below the forecourt. */
function lowered(out, d) {
  const down = ([x, y, z]) => [x, y - d, z];
  return {
    addTriangle: (slot, ref, p, ...more) => out.addTriangle(slot, ref, p.map(down), ...more),
    addQuad: (slot, ref, p, ...more) => out.addQuad(slot, ref, p.map(down), ...more),
    addConvexPolygon: (slot, ref, p, ...more) => out.addConvexPolygon(slot, ref, p.map(down), ...more),
    addCap: (slot, ref, p, ...more) => out.addCap(slot, ref, p.map(down), ...more),
  };
}
/** The basin south of the palace: four lobes of pale stone, granite steps, bronze griffins and three tiers of bowls. */
function fountain(above, detail) {
  const out = lowered(above, 1.4);
  const c = [-0.6, -87.6],
    n = pick(detail, 12, 16, 40, 72);
  const lobe = (k) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI,
      w = 1 + 0.085 * Math.cos(4 * a);
    return [c[0] + Math.cos(a) * (16.6 + k) * w, c[1] - Math.sin(a) * (12.6 + k) * w];
  });
  const [outer, inner] = [lobe(1.3), lobe(0.4)],
    wall = (A, B, y, Y, color) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; quad4(out, 'trim', [A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], Y, B[j][1]], [B[i][0], Y, B[i][1]], color); } };
  wall(outer, outer, -1.5, 0.55, PALE);
  wall(outer, inner, 0.55, 0.6, PALE);
  wall(inner.slice().reverse(), inner.slice().reverse(), 0.1, 0.6, PALE);
  fan(out, 'glass', inner.map(([x, z]) => [x, 0.3, z]), WATER);
  const m = pick(detail, 8, 8, 8, 16),
    turn = Math.PI / 8,
    L = (slot, rows, color, k = m, o = {}) => lathe(out, slot, c, rows, k, color, { rotation: turn, ...o });
  L('trim', [[0.2, 5.5, 5.5], [1.1, 5.5, 5.5], [1.15, 3.2, 3.2], [2.4, 2.9, 2.9], [2.5, 2.1, 2.1], [3.2, 2, 2]], ROSE, 8);
  L('green', detail > 1 ? [[3.2, 1.5, 1.5], [3.9, 0.7, 0.7], [4.8, 0.55, 0.55], [5.1, 1.2, 1.2], [5.45, 2.3, 2.3], [5.6, 2.35, 2.35]] : [[3.2, 1, 1], [5, 0.6, 0.6], [5.6, 2.3, 2.3]], BRONZE);
  L('green', detail > 1 ? [[5.6, 0.6, 0.6], [6.4, 0.45, 0.45], [7.6, 0.6, 0.6], [8.9, 0.3, 0.3], [9.5, 0.45, 0.45], [9.8, 1.1, 1.1], [9.95, 1.2, 1.2]] : [[5.6, 0.5, 0.5], [9.5, 0.4, 0.4], [9.95, 1.2, 1.2]], BRONZE);
  if (detail < 2) return;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2 + Math.PI / 4,
      d = [Math.cos(a), Math.sin(a)],
      p = (r, s = 0) => [c[0] + d[0] * r - d[1] * s, c[1] + d[1] * r + d[0] * s];
    // Four side bowls and, on blocks in the water, four winged griffins.
    lathe(out, 'green', p(2.2), [[2.5, 0.4, 0.4], [4.2, 0.22, 0.22], [4.7, 0.3, 0.3], [5, 1.1, 1.1], [5.1, 1.15, 1.15]], detail > 2 ? 10 : 5, BRONZE);
    const g = p(6.6);
    lathe(out, 'trim', g, [[0.2, 1.3, 1.3], [1.2, 1.3, 1.3]], 4, ROSE, { rotation: a });
    const P = (r, s, y) => { const q = p(r, s); return [q[0], y, q[1]]; },
      fine = detail > 2;
    // The griffin sits facing outward, its wings raised behind the head.
    sphere(out, 'green', P(6.1, 0, 1.6), [0.62, 0.52, 0.62], BRONZE, fine ? 10 : 5, fine ? 6 : 3);
    sphere(out, 'green', P(6.75, 0, 2.05), [0.46, 0.68, 0.46], BRONZE, fine ? 10 : 5, fine ? 6 : 3);
    lathe(out, 'green', p(6.95), [[2.4, 0.3, 0.3], [2.75, 0.2, 0.2], [2.95, 0.25, 0.25], [3.15, 0.16, 0.16], [3.25, 0, 0]], fine ? 8 : 4, BRONZE, { capTop: false });
    beam(out, 'green', P(7.05, 0, 2.98), P(7.45, 0, 2.86), 0.16, 0.18, BRONZE);
    for (const s of [-1, 1]) {
      beam(out, 'green', P(7.1, s * 0.26, 1.15), P(6.95, s * 0.26, 2), 0.2, 0.2, BRONZE);
      if (fine) beam(out, 'green', P(6.3, s * 0.45, 1.3), P(6.95, s * 0.45, 1.27), 0.26, 0.24, BRONZE);
      const wing = [P(6.75, s * 0.35, 2.2), P(6.6, s * 0.75, 2.95), P(6.15, s * 1.1, 3.6), P(5.85, s * 1.05, 3.45), P(5.7, s * 0.8, 2.75), P(6, s * 0.4, 2)];
      if (s < 0) wing.reverse();
      fan(out, 'green', wing, BRONZE);
      fan(out, 'green', wing.map((q) => [q[0], q[1] - 0.06, q[2]]).reverse(), BRONZE);
    }
    if (!fine) continue;
    // A small bronze figure on each side bowl.
    lathe(out, 'green', p(2.2), [[5.1, 0.24, 0.24], [5.45, 0.14, 0.14], [5.7, 0.26, 0.26], [6.05, 0.2, 0.2], [6.2, 0.1, 0.1], [6.35, 0.16, 0.16], [6.5, 0, 0]], 8, BRONZE, { capTop: false });
    for (const s of [-1, 1]) beam(out, 'green', P(2.25, s * 0.2, 5.8), P(2.4, s * 0.5, 6.15), 0.12, 0.14, BRONZE);
  }
}

// ------------------------------------------------------------------------------------ the levels

function build(out, detail) {
  ranges(out, detail);
  portico(out, detail);
  porch(out, detail);
  both(out, (o) => globePavilion(o, detail));
  gardenMiddle(out, detail);
  roofs(out, detail);
  courts(out, detail);
  eastGallery(out, detail);
  fountain(out, detail);
}

/** From kilometres away: plain walls under the roofs, the globes and trophies as single shapes. */
function skyline(out) {
  const box = (lo, hi, color = STONE) => abox(out, 'stone', lo, hi, color, { bottom: false }),
    T = 16.9;
  both(out, (o) => {
    const p = [[9.6, 28.2], [28, 28.2], ...bend(0).slice(1), [42.4, 47.3], [45, 47.3], [45, 52], [54.5, 52], [54.5, 47.3], [57, 47.3], [57, 12.7], [40.2, 12.7], [40.2, -12.6], [45, -12.6], [45, -28.8], [9.9, -28.8]];
    course(o, 'stone', p, [[0, FOOT], [0, T]], STONE);
    course(o, 'trim', p, [[0, T], [-0.5, T]], PALE);
    frustum(o, 'copper', [24, 13.1, 56.6, 27.6], 16, [30, 19.8, 51, 19.8], 19.4, COPPER);
    frustum(o, 'copper', [45.4, 20, 56.6, 51.5], 16, [50.8, 26, 50.8, 46], 19.5, COPPER);
    frustum(o, 'copper', [24.6, -10, 39.8, 20], 16, [32.4, -4, 32.4, 18], 19.5, COPPER);
    lathe(o, 'stone', [58.7, 13.4], [[FOOT, 2.9, 2.9], [16, 3.2, 3.2], [18, 0.3, 0.3]], 5, STONE);
    abox(o, 'stone', [23, FOOT, 25], [27.9, 17.8, 30], STONE, { bottom: false });
    sphere(o, 'green', [25.45, 20.2, 27.4], [2, 1.9, 2], rgb('9cb68c'), 5, 3);
    lathe(o, 'green', [7.45, 28.9], [[19.3, 1.5, 1.1], [22.4, 0.2, 0.2]], 4, VERDE);
  });
  frustum(out, 'copper', [-26, 16.6, 26, 27.8], 16, [-22, 21.8, 22, 21.8], 18.9, COPPER);
  frustum(out, 'copper', [-44.2, -28, 44.2, -4.6], 16, [-31, -17.5, 31, -15], 21.6, COPPER);
  frustum(out, 'copper', [-6.4, -8, 7.2, 20], 16, [0.2, -8, 0.6, 20], 18.9, COPPER);
  box([-9.6, FOOT, 20], [9.6, 19.3, 30.8]);
  box([-9.9, FOOT, -29.7], [9.9, 19.3, -19]);
  box([-6.3, FOOT, 30.6], [6.3, 9, 38.7], SHADE);
  frustum(out, 'copper', [-8.2, 15, 8.2, 29], 18, [-4.6, 21.3, 4.6, 26], 23, COPPER, { topColor: VERDE });
  frustum(out, 'copper', [-9.3, -29, 9.3, -11], 18, [-3.8, -21.5, 3.8, -17.5], 23, COPPER);
  courts(out, 0);
  box([-59.4, FOOT, -19.2], [-55.5, 8.7, 10.8]);
  box([-55.5, FOOT, -16.2], [-44.6, 8.7, -12.4]);
  fountain(out, 0);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stone', 'trim', 'copper', 'green', 'glass', 'paint', 'gold'] });
export const raw = { skyline, district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
