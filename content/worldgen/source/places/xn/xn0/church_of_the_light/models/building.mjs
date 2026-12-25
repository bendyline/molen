/**
 * Church of the Light, Ibaraki: Tadao Ando's chapel of 1989, a box of bare concrete three cubes long.
 * A cross is cut right through its south wall, from floor to ceiling and from side to side; a free wall
 * at 15 degrees slides in through the glazed west side, closes off the entrance and leaves a doorway and
 * a strip of light at its end, and turns the corner in front of the south wall outside. The hall of 1999
 * (the Sunday school) stands beside it, tied to it by low concrete walls.
 *
 * Frame (footprint.json): origin in the middle of the mapped chapel, +Z along its axis to the wall with
 * the cross, which looks south-south-east, +X east. Y = 0 is the ground in front of the cross; the
 * entrance side lies about a metre higher, so the floor of the chapel steps down to the altar.
 * The slits are open: the glass is left out, so that the room is seen through them, as the light is.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { lathe, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  gravel: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  wood: { slot: 'foundation', graph: 'wood_plain', roughness: 0.8 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const OUT = rgb('c9cac8'),
  LOW = rgb('bdbebb'),
  TOP = rgb('d3d3cf'),
  IN = rgb('8f8d86'),
  CEIL = rgb('7f7d76'),
  JOINT = rgb('83847f'),
  POUR = rgb('55565a'),
  JOINT_IN = rgb('6c6a65'),
  HOLE = rgb('6e6f70'),
  HOLE_IN = rgb('4b4a47'),
  ROOF = rgb('8d8676'),
  PLANK = rgb('2f2a27'),
  BENCH = rgb('37312d'),
  STEEL = rgb('3a3d40'),
  GLASS = rgb('333a41'),
  PIPE = rgb('b9bcbe'),
  PAVE = rgb('b2b1ab');

const T = 0.38; // the walls
const HX = 2.95 + T,
  HZ = 8.85 + T;
const FOOT = -2.6;
const ALTAR = 0.05,
  ENTRY = 1.15;
const CEILING = 7.05,
  PARAPET = 7.95;
const ARM = [4.07, 4.26]; // the arms of the cross
const SLIT = 0.1; // half its upright
const FREE = 6.83; // the top of the slanting wall
/** Levels of the formwork: the dark pour joint at the foot of the arms, then a panel each. */
const COURSES = [0.47, 1.37, 2.27, 3.17, 4.07, 4.58, 5.44, 6.3, 7.16, PARAPET];
const POURED = 4.07;

const pick = (detail, ...values) => values[detail];
const quad = quad4;

// ---------------------------------------------------------------------------------- walls

/** A vertical plane from a to b in plan; d stands out to the side that is right of the way a to b turned by a quarter. */
function side(a, b) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L],
    n = [-t[1], t[0]];
  return { L, q: (u, y, d) => [a[0] + t[0] * u + n[0] * d, y, a[1] + t[1] * u + n[1] * d] };
}
/** An upright face looking out (front) or in. */
const flat = (out, slot, S, u0, u1, y0, y1, d, color, front = true) =>
  front
    ? quad(out, slot, S.q(u0, y0, d), S.q(u1, y0, d), S.q(u1, y1, d), S.q(u0, y1, d), color)
    : quad(out, slot, S.q(u1, y0, d), S.q(u0, y0, d), S.q(u0, y1, d), S.q(u1, y1, d), color);
/** A level face between d0 and d1. */
const level = (out, slot, S, u0, u1, d0, d1, y, color, up = true) =>
  up
    ? quad(out, slot, S.q(u0, y, d1), S.q(u1, y, d1), S.q(u1, y, d0), S.q(u0, y, d0), color)
    : quad(out, slot, S.q(u0, y, d0), S.q(u1, y, d0), S.q(u1, y, d1), S.q(u0, y, d1), color);
/** A face across the wall at u, looking on along it or back. */
const across = (out, slot, S, u, d0, d1, y0, y1, color, on = true) =>
  on
    ? quad(out, slot, S.q(u, y0, d1), S.q(u, y0, d0), S.q(u, y1, d0), S.q(u, y1, d1), color)
    : quad(out, slot, S.q(u, y0, d0), S.q(u, y0, d1), S.q(u, y1, d1), S.q(u, y1, d0), color);

function slab(out, slot, S, u0, u1, y0, y1, d0, d1, color, bottom = true) {
  flat(out, slot, S, u0, u1, y0, y1, d1, color);
  flat(out, slot, S, u0, u1, y0, y1, d0, color, false);
  level(out, slot, S, u0, u1, d0, d1, y1, color);
  if (bottom) level(out, slot, S, u0, u1, d0, d1, y0, color, false);
  across(out, slot, S, u1, d0, d1, y0, y1, color);
  across(out, slot, S, u0, d0, d1, y0, y1, color, false);
}
const PLAN = side([0, 0], [1, 0]);
const box = (out, slot, [x0, y0, z0], [x1, y1, z1], color, bottom = true) => slab(out, slot, PLAN, x0, x1, y0, y1, z0, z1, color, bottom);

/**
 * The marks of the formwork on one face: a joint round every panel and six tie holes in it. `span` is the
 * free height of the face, `from` a place on it where a joint stands, `holes` are openings [u0, u1, y0, y1].
 */
function formwork(out, S, u0, u1, [y0, y1], d, from, detail, { front = true, holes = [], inside = false } = {}) {
  if (detail < 2) return;
  const lift = front ? 0.004 : -0.004,
    w = detail === 3 ? 0.007 : 0.011,
    line = inside ? JOINT_IN : JOINT;
  const free = (u, y, pad = 0.05) => holes.every(([a, b, c, e]) => u < a - pad || u > b + pad || y < c - pad || y > e + pad);
  // Runs of a line that miss the openings.
  const runs = (lo, hi, cuts) => {
    const out2 = [];
    let at = lo;
    for (const [a, b] of [...cuts].sort((p, q) => p[0] - q[0])) {
      if (a > at + 0.05) out2.push([at, Math.min(a, hi)]);
      at = Math.max(at, b);
    }
    if (at < hi - 0.05) out2.push([at, hi]);
    return out2.filter(([a, b]) => b > a);
  };
  for (const y of COURSES) {
    if (y < y0 + 0.1 || y > y1 - 0.1) continue;
    const pour = y === POURED,
      h = pour ? 0.016 : w;
    for (const [a, b] of runs(u0, u1, holes.filter(([, , c, e]) => y > c - 0.02 && y < e + 0.02))) flat(out, 'paint', S, a, b, y - h, y + h, d + lift, pour ? POUR : line, front);
  }
  const first = Math.ceil((u0 + 0.12 - from) / 1.8),
    last = Math.floor((u1 - 0.12 - from) / 1.8);
  for (let k = first; k <= last; k++) {
    const u = from + k * 1.8;
    for (const [a, b] of runs(y0, y1, holes.filter(([a1, b1]) => u > a1 - 0.02 && u < b1 + 0.02).map(([, , c, e]) => [c, e]))) flat(out, 'paint', S, u - w * 0.7, u + w * 0.7, a, b, d + lift, line, front);
  }
  if (detail < 3) return;
  const rows = [];
  let below = COURSES[0] - 0.9;
  for (const y of COURSES) {
    const h = y - below;
    if (h > 0.7) rows.push(below + h / 4, below + (h * 3) / 4);
    else if (h > 0.4) rows.push(below + h / 2);
    below = y;
  }
  const r = 0.021;
  for (let k = Math.ceil((u0 + 0.1 - from - 0.3) / 0.6); from + 0.3 + k * 0.6 < u1 - 0.1; k++) {
    const u = from + 0.3 + k * 0.6;
    for (const y of rows) if (y > y0 + 0.08 && y < y1 - 0.08 && free(u, y)) flat(out, 'paint', S, u - r, u + r, y - r, y + r, d + lift, inside ? HOLE_IN : HOLE, front);
  }
}

/** A concrete wall from d0 (in) to d1 (out) with openings [u0, u1, y0, y1] right through it. */
function pierced(out, S, u0, u1, y0, y1, d0, d1, holes, outer, inner, { ends = false, top = TOP, lining = false } = {}) {
  // A lined opening shows concrete only at its mouth, then the dark frame of the glass.
  const depths = lining ? [['concrete', d1 - 0.09, d1, outer], ['paint', d0, d1 - 0.09, STEEL]] : [['concrete', d0, d1, outer]];
  const cuts = [...new Set([u0, u1, ...holes.flatMap(([a, b]) => [a, b])])].sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i],
      b = cuts[i + 1],
      mid = (a + b) / 2;
    let y = y0;
    const open = holes.filter(([p, q]) => p < mid && q > mid).sort((p, q) => p[2] - q[2]);
    for (const [, , lo, hi] of [...open, [0, 0, y1, y1]]) {
      if (lo > y + 0.001) {
        flat(out, 'concrete', S, a, b, y, lo, d1, outer);
        flat(out, 'concrete', S, a, b, y, lo, d0, inner, false);
      }
      y = hi;
    }
    for (const [, , lo, hi] of open) {
      for (const [slot, p, q, color] of depths) {
        if (lo > y0 + 0.01) level(out, slot, S, a, b, p, q, lo, color);
        if (hi < y1 - 0.01) level(out, slot, S, a, b, p, q, hi, color, false);
      }
    }
  }
  // The cheeks of the openings, where no other opening takes them away.
  for (const [a, b, lo, hi] of holes)
    for (const [u, on] of [[a, true], [b, false]]) {
      let y = lo;
      const past = holes.filter(([p, q]) => (on ? p < u - 0.001 && q >= u - 0.001 : q > u + 0.001 && p <= u + 0.001)).sort((p, q) => p[2] - q[2]);
      for (const [, , c, e] of [...past, [0, 0, hi, hi]]) {
        if (Math.min(c, hi) > y + 0.001) for (const [slot, p, q, color] of depths) across(out, slot, S, u, p, q, y, Math.min(c, hi), color, on);
        y = Math.max(y, e);
      }
    }
  level(out, 'concrete', S, u0, u1, d0, d1, y1, top);
  if (ends) {
    across(out, 'concrete', S, u1, d0, d1, y0, y1, outer);
    across(out, 'concrete', S, u0, d0, d1, y0, y1, outer, false);
  }
}

// ---------------------------------------------------------------------------------- the chapel

const TAN = Math.tan(Math.PI / 12);
/** The east face of the slanting wall in plan. */
const slant = (z) => -2.95 - TAN * (z - 0.3);
const GAP = [-0.16, 4.0]; // the glazed opening in the west wall, along z
const DOOR = [-2.9, -0.9];

function chapel(out, detail) {
  const south = side([-HX, HZ], [HX, HZ]),
    north = side([HX, -HZ], [-HX, -HZ]),
    east = side([HX, HZ], [HX, -HZ]),
    west = side([-HX, -HZ], [-HX, HZ]);
  // The cross, in the plane of the south wall: u = x + HX.
  const upright = [HX - SLIT, HX + SLIT, ALTAR, CEILING],
    arms = [
      [T, HX - SLIT, ...ARM],
      [HX + SLIT, 2 * HX - T, ...ARM],
    ];
  // Along the west wall u = z + HZ.
  const glazed = [GAP[0] + HZ, GAP[1] + HZ, ENTRY - 0.1, FREE],
    door = [DOOR[0] + HZ, DOOR[1] + HZ, ENTRY, ENTRY + 2.2];
  if (detail < 2) {
    for (const [S, len] of [[south, 2 * HX], [east, 2 * HZ], [north, 2 * HX], [west, 2 * HZ]]) flat(out, 'concrete', S, 0, len, FOOT, PARAPET, 0, OUT);
    const s = 0.012;
    flat(out, 'glass', south, upright[0], upright[1], 0, CEILING, s, GLASS);
    for (const [a, b, lo, hi] of arms) flat(out, 'glass', south, a, b, lo, hi, s, GLASS);
    flat(out, 'glass', west, glazed[0], glazed[1], glazed[2], glazed[3], s, GLASS);
    for (const S of [south, east, north, west]) {
      const len = S.L;
      if (detail) flat(out, 'concrete', S, T, len - T, 7.5, PARAPET, -T, OUT, false);
      quad(out, 'concrete', S.q(0, PARAPET, 0), S.q(len, PARAPET, 0), S.q(len - T, PARAPET, -T), S.q(T, PARAPET, -T), TOP);
    }
    box(out, 'gravel', [-HX + T, 7.3, -HZ + T], [HX - T, detail ? 7.5 : 7.8, HZ - T], ROOF, false);
    return;
  }
  // The long walls run through to both ends, the end walls stand between them.
  pierced(out, east, 0, 2 * HZ, FOOT, PARAPET, -T, 0, [], OUT, IN, { ends: true });
  pierced(out, west, 0, 2 * HZ, FOOT, PARAPET, -T, 0, [door, glazed], OUT, IN, { ends: true });
  pierced(out, north, T, 2 * HX - T, FOOT, PARAPET, -T, 0, [], OUT, IN);
  pierced(out, south, T, 2 * HX - T, FOOT, PARAPET, -T, 0, [upright, ...arms], OUT, IN, { lining: true });
  formwork(out, south, 0, 2 * HX, [FOOT, PARAPET], 0, HX, detail, { holes: [upright, ...arms] });
  formwork(out, north, 0, 2 * HX, [FOOT, PARAPET], 0, HX, detail);
  formwork(out, east, 0, 2 * HZ, [FOOT, PARAPET], 0, HZ, detail);
  formwork(out, west, 0, 2 * HZ, [FOOT, PARAPET], 0, HZ, detail, { holes: [door, glazed] });
  const room = { front: false, inside: true };
  formwork(out, south, T, 2 * HX - T, [ALTAR, CEILING], -T, HX, detail, { ...room, holes: [upright, ...arms] });
  formwork(out, north, T, 2 * HX - T, [ENTRY, CEILING], -T, HX, detail, room);
  formwork(out, east, T, 2 * HZ - T, [ENTRY, CEILING], -T, HZ, detail, room);
  formwork(out, west, T, 2 * HZ - T, [ENTRY, CEILING], -T, HZ, detail, { ...room, holes: [door, glazed] });
  // The roof slab, given by the builders. It and the corners reach into the walls, so that no light creeps in at the joints.
  const [rx, rz] = [2.95 + 0.24, 8.85 + 0.24];
  box(out, 'gravel', [-rx, CEILING + 0.02, -rz], [rx, 7.5, rz], ROOF, false);
  quad(out, 'concrete', [-rx, CEILING, -rz], [rx, CEILING, -rz], [rx, CEILING, rz], [-rx, CEILING, rz], CEIL);
  for (const x of [-rx, 2.98]) for (const z of [-rz, 8.88]) box(out, 'concrete', [x, -0.3, z], [x + 0.21, CEILING - 0.02, z + 0.21], IN, false);
  // Faces inside the slab and the walls: a shadow is drawn from the far side of what stands in the sun, and a far
  // side that ends at the joint itself lets a line of light through beside it.
  quad(out, 'concrete', [-rx, 7.3, -rz], [rx, 7.3, -rz], [rx, 7.3, rz], [-rx, 7.3, rz], IN);
  for (const [S, parts] of [[south, [[-0.3, ARM[0] - 0.02], [ARM[1] + 0.02, 7.45]]], [west, [[-0.3, 7.45]]]])
    for (const [y0, y1] of parts) for (const u of [0.05, S.L - T - 0.35]) flat(out, 'concrete', S, u, u + T + 0.3, y0, y1, -T / 2, IN, false);
  // Steel frame in the glazed side: posts and the bar at the height of the arms.
  const g = -T / 2;
  for (const u of [glazed[0] + 0.25, (glazed[0] + glazed[1]) / 2, glazed[1] - 0.05]) slab(out, 'paint', west, u - 0.05, u + 0.05, glazed[2], glazed[3], g - 0.06, g + 0.06, STEEL, false);
  slab(out, 'paint', west, glazed[0] + 0.3, glazed[1], ARM[0], ARM[1], g - 0.05, g + 0.05, STEEL);
  // The entrance door, glazed in steel.
  flat(out, 'glass', west, door[0], door[1], door[2], door[3], g + 0.02, GLASS);
  flat(out, 'glass', west, door[0], door[1], door[2], door[3], g - 0.02, GLASS, false);
  for (const u of [door[0] + 0.04, (door[0] + door[1]) / 2, door[1] - 0.04]) slab(out, 'paint', west, u - 0.04, u + 0.04, door[2], door[3], g - 0.04, g + 0.04, STEEL, false);
  slab(out, 'paint', west, door[0], door[1], door[3] - 0.08, door[3], g - 0.04, g + 0.04, STEEL);
}

/** Where the floor stands at z: seven steps down from the entrance to the altar. */
const STEPS = 7,
  STEP0 = -4.9,
  RUN = 1.5;
const floorAt = (z) => ENTRY - ((ENTRY - ALTAR) / STEPS) * Math.max(0, Math.min(STEPS, Math.floor((z - STEP0) / RUN) + 1));

function interior(out, detail) {
  if (detail < 2) return;
  const x0 = -2.95,
    x1 = 2.95;
  let z = -8.85;
  for (let i = 0; i <= STEPS; i++) {
    const next = i === STEPS ? 8.85 : STEP0 + RUN * i,
      y = ENTRY - ((ENTRY - ALTAR) / STEPS) * i;
    quad(out, 'wood', [x0, y, next], [x1, y, next], [x1, y, z], [x0, y, z], PLANK);
    if (i < STEPS) quad(out, 'wood', [x0, y - (ENTRY - ALTAR) / STEPS, next], [x1, y - (ENTRY - ALTAR) / STEPS, next], [x1, y, next], [x0, y, next], PLANK);
    z = next;
  }
  // Two blocks of benches made of scaffolding planks.
  for (let i = 0; i < 12; i++) {
    const zb = 5.3 - i * 0.98,
      y = floorAt(zb + 0.2);
    for (const [a, b] of [[0.45, 2.6], [Math.max(-2.6, slant(zb) + 0.45), -0.5]]) {
      if (b - a < 0.8) continue;
      box(out, 'wood', [a, y + 0.4, zb - 0.16], [b, y + 0.45, zb + 0.18], BENCH);
      box(out, 'wood', [a, y + 0.66, zb - 0.24], [b, y + 0.84, zb - 0.19], BENCH);
      for (const x of detail === 3 ? [a + 0.06, (a + b) / 2, b - 0.06] : [a + 0.06, b - 0.06]) box(out, 'wood', [x - 0.03, y, zb - 0.22], [x + 0.03, y + (detail === 3 ? 0.4 : 0.7), zb + (detail === 3 ? 0.16 : -0.14)], BENCH, false);
      if (detail === 3) for (const x of [a + 0.06, (a + b) / 2, b - 0.06]) box(out, 'wood', [x - 0.03, y + 0.4, zb - 0.24], [x + 0.03, y + 0.82, zb - 0.16], BENCH, false);
    }
  }
  // Before the cross: the reading desk, the low table and the chairs with their tall backs.
  box(out, 'wood', [-1.6, ALTAR, 7.0], [-0.5, ALTAR + 0.72, 7.6], BENCH, false);
  box(out, 'wood', [0.7, ALTAR + 0.42, 7.2], [2.75, ALTAR + 0.5, 7.7], BENCH);
  for (const x of [0.76, 2.69]) box(out, 'wood', [x - 0.04, ALTAR, 7.24], [x + 0.04, ALTAR + 0.42, 7.66], BENCH, false);
  for (const x of [-2.15, -1.0, 1.45]) {
    box(out, 'wood', [x - 0.22, ALTAR + 0.4, 8.0], [x + 0.22, ALTAR + 0.46, 8.45], BENCH);
    box(out, 'wood', [x - 0.22, ALTAR, 8.42], [x + 0.22, ALTAR + 1.22, 8.47], BENCH, false);
  }
  // The organ of 2005 against the north wall.
  const oz = -8.0;
  for (const [a, b, top] of [[-0.1, 0.62, 3.95], [0.62, 2.14, 4.4], [2.14, 2.8, 3.95]]) {
    box(out, 'wood', [a, ENTRY, -8.8], [b, ENTRY + 1.55, oz + 0.05], PLANK);
    box(out, 'wood', [a, ENTRY + 1.55, -8.8], [b, ENTRY + top, oz - 0.25], rgb('1d1a19'));
    for (const x of [a, b - 0.08]) box(out, 'wood', [x, ENTRY + 1.55, oz - 0.25], [x + 0.08, ENTRY + top, oz + 0.05], PLANK, false);
    box(out, 'wood', [a, ENTRY + top - 0.22, oz - 0.25], [b, ENTRY + top, oz + 0.06], PLANK);
    if (detail < 3) continue;
    const n = b - a > 1 ? 13 : 6;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) / n,
        rise = n === 13 ? 1 - Math.abs(s - 0.5) * 1.3 : a < 0.5 ? s : 1 - s;
      lathe(out, 'paint', [a + 0.12 + (b - a - 0.24) * s, oz - 0.1], [[ENTRY + 1.6, 0.012, 0.012], [ENTRY + 1.85, 0.045, 0.045], [ENTRY + 1.95 + rise * (top - 2.5), 0.045, 0.045]], 5, PIPE, { capTop: true });
    }
  }
}

// ---------------------------------------------------------------------------------- the free walls

/** The slanting wall, its return before the south wall, and the low walls of the way in. */
function freeWalls(out, detail) {
  const z0 = -8.62,
    z1 = 11.35,
    t = 0.3;
  // From south to north, so that its face looks east.
  const S = side([slant(z1), z1], [slant(z0), z0]);
  const at = (z) => (z1 - z) / Math.cos(Math.PI / 12);
  const doorway = [at(-6.18), at(-7.83), ENTRY, ENTRY + 5.25];
  const door = [Math.min(doorway[0], doorway[1]), Math.max(doorway[0], doorway[1]), doorway[2], doorway[3]];
  if (detail < 2) {
    // Outside the chapel only.
    const end = at(0.9 + (detail ? 0 : 0.1));
    slab(out, 'concrete', S, 0, end, FOOT, FREE, -t, 0, OUT, false);
  } else {
    pierced(out, S, 0, S.L, FOOT, FREE, -t, 0, [door], OUT, OUT, { ends: true });
    const inside = at(0.3);
    formwork(out, S, 0, inside - 0.4, [FOOT, FREE], 0, 0.3, detail);
    formwork(out, S, inside, S.L, [ENTRY, FREE], 0, 0.3, detail, { holes: [door], inside: true });
    formwork(out, S, 0, inside - 0.4, [FOOT, FREE], -t, 0.3, detail, { front: false });
    formwork(out, S, inside + 1.6, S.L, [ENTRY, FREE], -t, 0.3, detail, { front: false, holes: [door], inside: true });
  }
  // The return, in front of the west end of the cross wall.
  const R = side([slant(z1) - 0.2, z1], [-2.25, z1]);
  slab(out, 'concrete', R, 0, R.L, FOOT, FREE, -t, 0, OUT, false);
  if (detail > 1) for (const [d, front] of [[0, true], [-t, false]]) formwork(out, R, 0, R.L, [FOOT, FREE], d, R.L, detail, { front });
  if (!detail) return;
  // The low garden wall that goes on before the cross.
  const G = side([-2.25, z1 - 0.05], [3.4, z1 - 0.05]);
  slab(out, 'concrete', G, 0, G.L, FOOT, 0.95, -0.2, 0, LOW, false);
  if (detail > 1) formwork(out, G, 0, G.L, [FOOT, 0.95], 0, 0, detail);
  // The low wall beside the slanting one, and the paved way between them.
  const west = (z) => slant(z) - 1.3;
  const K = side([west(10.2), 10.2], [west(0.6), 0.6]);
  slab(out, 'concrete', K, 0, K.L, FOOT, 2.3, -0.25, 0, LOW, false);
  if (detail > 1) for (const [d, front] of [[0, true], [-0.25, false]]) formwork(out, K, 0, K.L, [FOOT, 2.3], d, 0, detail, { front });
  quad(out, 'concrete', [west(10.2), 1.1, 10.2], [slant(10.2) - t, 1.1, 10.2], [slant(0.6) - t, 1.1, 0.6], [west(0.6), 1.1, 0.6], PAVE);
  quad(out, 'concrete', [west(10.2), FOOT, 10.2], [slant(10.2) - t, FOOT, 10.2], [slant(10.2) - t, 1.1, 10.2], [west(10.2), 1.1, 10.2], LOW);
}

// ---------------------------------------------------------------------------------- the hall of 1999

/** The hall's own corner and axes: a runs east along its north wall, b south. */
const NE = [-5.9, -0.4],
  AX = [0.8877, 0.4605],
  BX = [-0.4605, 0.8877];
const plan = (a, b) => [NE[0] + AX[0] * a + BX[0] * b, NE[1] + AX[1] * a + BX[1] * b];
const HALL = 7.0; // top of its walls

function hallBlock(out, [a0, b0, a1, b1], top, roof, detail, holes = {}) {
  const c = [plan(a0, b1), plan(a1, b1), plan(a1, b0), plan(a0, b0)];
  const t = 0.3;
  for (let i = 0; i < 4; i++) {
    const S = side(c[i], c[(i + 1) % 4]),
      open = holes[i] ?? [];
    if (detail < 2 || !open.length) flat(out, 'concrete', S, 0, S.L, FOOT, top, 0, OUT);
    else {
      pierced(out, S, 0, S.L, FOOT, top, -t, 0, open, OUT, IN);
      for (const [a, b, lo, hi] of open) flat(out, 'glass', S, a, b, lo, hi, -0.2, GLASS);
    }
    if (detail < 2) for (const [a, b, lo, hi] of open) flat(out, 'glass', S, a, b, lo, hi, 0.012, GLASS);
    formwork(out, S, 0, S.L, [FOOT, top], 0, 0, detail, { holes: open });
    if (detail < 2 || !open.length) quad(out, 'concrete', S.q(0, top, 0), S.q(S.L, top, 0), S.q(S.L - t, top, -t), S.q(t, top, -t), TOP);
    if (detail) flat(out, 'concrete', S, t, S.L - t, roof, top, -t, OUT, false);
  }
  const r = [plan(a0 + t, b1 - t), plan(a1 - t, b1 - t), plan(a1 - t, b0 + t), plan(a0 + t, b0 + t)].map(([x, z]) => [x, detail ? roof : top - 0.06, z]);
  quad(out, 'gravel', ...r, ROOF);
}

function hall(out, detail) {
  const slit = (u, w = 0.24) => [u, u + w, ENTRY, HALL - 0.75];
  // The west part, the groove between them, the east part; walls in the order south, east, north, west.
  hallBlock(out, [-14.67, 0, -6.1, 6.05], HALL, HALL - 0.45, detail, { 0: [slit(2.0)] });
  hallBlock(out, [-5.2, 0, 0, 6.05], HALL, HALL - 0.45, detail, { 0: [slit(3.9)] });
  hallBlock(out, [-6.1, 0.35, -5.2, 5.6], HALL - 0.7, HALL - 0.9, detail);
  hallBlock(out, [-14.67, -2.2, -9.0, 0], 3.9, 3.6, detail);
  if (!detail) return;
  // Walls that tie it to the chapel: its north wall goes on to the slanting way, another runs to the chapel.
  const N = side(plan(1.75, 0.3), plan(0, 0.3));
  for (const [S, top] of [[N, 2.3], [side(plan(0, 0), plan(0, -4.95)), POURED]]) {
    slab(out, 'concrete', S, 0, S.L, FOOT, top, S === N ? 0 : -0.3, S === N ? 0.3 : 0, OUT, false);
    if (detail > 1) for (const [d, front] of S === N ? [[0.3, true], [0, false]] : [[0, true], [-0.3, false]]) formwork(out, S, 0, S.L, [FOOT, top], d, 0, detail, { front });
  }
}

function build(out, detail) {
  chapel(out, detail);
  interior(out, detail);
  freeWalls(out, detail);
  hall(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['gravel', 'concrete', 'wood', 'glass', 'paint'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
