/**
 * Church of St John the Baptist, Parnell: the small weatherboard Catholic church of 1861 (Edward Mahoney) at the corner
 * of Parnell Road and Denby Street, with the wider rear part of 1898, a square gabled bell tower astride the entrance
 * gable, an open entrance porch, a gabled side porch and a lean-to with a veranda at the back.
 *
 * Frame (footprint.json): origin in the middle of the nave, +Z towards Parnell Road (west-south-west), -X is Denby Street;
 * Y = 0 is the ground tile's height at the origin, the pavement at the entrance stands at 0.95 and Denby Street falls to
 * about -0.8 at the back. The plan follows the mapped outline; two photographs from opposite corners were fitted together
 * (residuals of a few pixels) for the nave's narrower walls, the tower, the porches and every height.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { write } from './letters.mjs';
import { DOWN, SIDES, UP, alongOf, arch, bars, block, face, flat, grown, headAt, looking, mix, outOf, pane, pick, range, rod, shift, stairs, strip, stud, stud2, surround, turn, wallTo } from './parts.mjs';

export const surfaces = {
  boards: { slot: 'wall', graph: 'wood_weatherboard', roughness: 0.75 },
  plinth: { slot: 'foundation', graph: 'stucco', roughness: 0.92 },
  iron: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.6 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.65 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};
const WHITE = rgb('eeece6'),
  STONE = rgb('d2ccc1'),
  SASH = rgb('f2f1ed'),
  PLINTH = rgb('cdc5b3'),
  ROOF = rgb('7b9a8c'),
  EDGE = rgb('45685c'),
  PALE = rgb('b9c2bb'),
  GREY = rgb('a9acac'),
  LILAC = rgb('cfc4c4'),
  WOOD = rgb('a2714a'),
  GLASS = rgb('5a656b'),
  LEAD = rgb('8b9497'),
  DARK = rgb('2a2826'),
  FLOOR = rgb('8e6a58'),
  BRICK = rgb('a0705a'),
  SOFFIT = rgb('ddd3c6'),
  CROSS = rgb('3a3c40');

const FOOT = -4, // foot of the plinth
  B = 1.05, // foot of the weatherboards
  AX = 0.3, // the church's own axis
  FZ = 12.3, // entrance front
  JZ = -3.3, // front of the rear part
  EZ = -16.2; // end wall
const NAVE = { half: 4.02, eave: 5.6, ridge: 10, over: 4.32 },
  REAR = { half: 4.97, eave: 5.5, ridge: 11.2, over: 5.4 },
  TOWER = { half: 1.77, eave: 10.8, ridge: 13.2, over: 2.2, back: 8.9, front: 12.24 };
/** Height of a roof's upper side at a distance from its ridge. */
const roofAt = (r, x) => r.ridge - ((r.ridge - r.eave) * Math.abs(x)) / r.over;

/** A gable roof along z over the axis `mid`: corrugated planes, boarded soffits, bargeboards at the ends. */
function roof(out, d, r, z0, z1, { mid = AX, thick = 0.14, barge = 0.32, gutter = true, wide = 0.05 } = {}) {
  const P = (w, y, z) => [mid + w, y, z];
  for (const s of SIDES) {
    const e = s * r.over;
    face(out, 'iron', [P(e, r.eave, z0), P(e, r.eave, z1), P(0, r.ridge, z1), P(0, r.ridge, z0)], UP, ROOF);
    face(out, 'trim', [P(e, r.eave - thick, z0), P(e, r.eave - thick, z1), P(0, r.ridge - thick, z1), P(0, r.ridge - thick, z0)], DOWN, SOFFIT);
    face(out, 'trim', [P(e, r.eave - thick, z0), P(e, r.eave - thick, z1), P(e, r.eave, z1), P(e, r.eave, z0)], [s, 0, 0], WHITE);
    for (const [z, k] of [[z0, -1], [z1, 1]]) {
      // Bargeboard: a deep board under the iron, cut plumb at its foot.
      const o = z + k * wide,
        at = (w, dy, q = o) => P(w * s, roofAt(r, w) + dy, q),
        foot = r.over + 0.02;
      face(out, 'trim', [at(foot, -barge * 1.25), at(foot, -0.03), at(0, -0.03), at(0, -barge * 1.35)], [0, 0, k], STONE);
      face(out, 'trim', [at(foot, 0.02, o + k * 0.01), at(foot, -0.05, o + k * 0.01), at(0, -0.05, o + k * 0.01), at(0, 0.02, o + k * 0.01)], [0, 0, k], EDGE);
      face(out, 'trim', [at(foot, -barge * 1.25), at(foot, -barge * 1.25, z), at(0, -barge * 1.35, z), at(0, -barge * 1.35)], DOWN, STONE);
      face(out, 'iron', [at(foot, 0.02, o + k * 0.01), at(foot, 0.02, z - k * 0.1), at(0, 0.02, z - k * 0.1), at(0, 0.02, o + k * 0.01)], UP, ROOF);
      face(out, 'trim', [at(foot, -barge * 1.25), at(foot, -barge * 1.25, z - k * 0.05), at(foot, 0.02, z - k * 0.05), at(foot, 0.02)], [s, 0, 0], STONE);
      if (d > 0) face(out, 'trim', [at(foot, -barge * 1.25, z), at(foot, -0.02, z), at(0, -0.02, z), at(0, -barge * 1.35, z)], [0, 0, -k], STONE);
    }
    if (gutter && d > 1) {
      const F = s > 0 ? looking.right(mid + r.over) : looking.left(mid - r.over),
        [a, b] = s > 0 ? [-z1, -z0] : [z0, z1];
      stud(out, 'trim', F, a + 0.06, b - 0.06, r.eave - 0.15, r.eave - 0.02, 0, 0.11, WHITE, { bottom: true });
    }
  }
  if (d > 1) for (const s of SIDES) face(out, 'trim', [P(0, r.ridge + 0.05, z0), P(0, r.ridge + 0.05, z1), P(s * 0.16, roofAt(r, 0.16) + 0.02, z1), P(s * 0.16, roofAt(r, 0.16) + 0.02, z0)], UP, EDGE);
}

/** A pointed sash window with its casing. `split` are the heights of the sash bars, `lights` the curved bars. */
function windowAt(out, d, F, hole, { casing = 0.155, split = [], lights = 2, sill = true, tint = GLASS } = {}) {
  const steps = pick(d, 1, 2, 3, 5),
    line = arch(hole, steps);
  if (d < 2) {
    pane(out, 'trim', shift(F, 0.02), arch(grown(hole, casing), steps), 0, STONE);
    pane(out, 'glass', shift(F, 0.045), line, 0, tint);
    return;
  }
  strip(out, 'trim', F, line, line, 0.05, -0.12, STONE);
  pane(out, 'glass', F, line, -0.1, tint);
  surround(out, 'trim', F, hole, casing, 0.05, STONE, steps);
  const inner = arch(grown(hole, -0.055), steps);
  strip(out, 'trim', F, line, inner, -0.05, -0.05, SASH);
  strip(out, 'trim', F, inner, inner, -0.05, -0.1, SASH);
  if (sill) {
    stud(out, 'trim', F, hole.u - hole.half - casing - 0.09, hole.u + hole.half + casing + 0.09, hole.low - 0.13, hole.low, 0, 0.13, STONE, { bottom: true });
    stud(out, 'trim', F, hole.u - hole.half, hole.u + hole.half, hole.low, hole.low + 0.07, -0.1, -0.03, SASH);
  } else stud(out, 'trim', F, hole.u - hole.half, hole.u + hole.half, hole.low, hole.low + 0.06, -0.1, -0.03, SASH);
  bars(out, 'trim', F, inner, [], split, 0.07, -0.1, -0.045, SASH);
  if (lights) tracery(out, d, F, hole, lights);
  else if (d === 3) bars(out, 'glass', F, inner, [-0.14, 0.14].map((u) => hole.u + u), range(9).map((i) => mix(hole.low, hole.spring + hole.rise * 0.7, (i + 1) / 10)), 0.018, -0.1, -0.088, LEAD);
}
/** Curved bars: each light's arcs carry on to the head as parallels of its two sides. */
function tracery(out, d, F, hole, n) {
  const { u, half, spring, rise, low } = hole,
    big = arch({ u: 0, half, low: spring, spring, rise }, d === 3 ? 6 : 4),
    m = (big.length - 1) / 2,
    left = big.slice(0, m + 1);
  const head = (x) => headAt(big, x);
  for (const i of range(n - 1)) {
    const foot = -half + (2 * half * (i + 1)) / n;
    stud(out, 'trim', F, u + foot - 0.025, u + foot + 0.025, low, spring, -0.1, -0.05, SASH, { top: false });
    for (const s of SIDES) {
      const path = left.map(([x, y]) => [s * (x + half) + foot, y]).filter(([x, y]) => Math.abs(x) <= half && y <= head(x) + 0.02);
      for (let k = 0; k + 1 < path.length; k++) {
        const [a, b] = [path[k], path[k + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          nx = (-(b[1] - a[1]) / l) * 0.025,
          ny = ((b[0] - a[0]) / l) * 0.025;
        face(out, 'trim', [F.P(u + a[0] - nx, a[1] - ny, -0.052), F.P(u + b[0] - nx, b[1] - ny, -0.052), F.P(u + b[0] + nx, b[1] + ny, -0.052), F.P(u + a[0] + nx, a[1] + ny, -0.052)], outOf(F), SASH);
      }
    }
  }
}

const TALL = (u) => ({ u, half: 0.43, low: 2.0, spring: 4.3, rise: 0.83, kind: 'pointed' });
const SHORT = (u) => ({ u, half: 0.43, low: 2.06, spring: 3.55, rise: 0.83, kind: 'pointed' });
const sideDoor = (u) => ({ u, half: 0.57, low: 1.12, spring: 3.32, rise: 0.95, kind: 'pointed' });

/** A pair of plank doors under a glazed pointed head. */
function doorway(out, d, F, hole, tint) {
  const steps = pick(d, 1, 2, 3, 5),
    line = arch(hole, steps),
    head = { ...hole, low: hole.spring };
  if (d < 2) {
    pane(out, 'trim', shift(F, 0.02), arch(grown(hole, 0.17), steps), 0, STONE);
    flat(out, 'door', F, hole.u - hole.half, hole.u + hole.half, hole.low, hole.spring - 0.1, 0.045, tint);
    pane(out, 'glass', shift(F, 0.045), arch(head, steps), 0, GLASS);
    return;
  }
  strip(out, 'trim', F, line, line, 0.05, -0.14, STONE);
  surround(out, 'trim', F, hole, 0.17, 0.05, STONE, steps);
  pane(out, 'glass', F, arch(head, steps), -0.1, GLASS);
  tracery(out, d, F, head, 3);
  stud(out, 'trim', F, hole.u - hole.half, hole.u + hole.half, hole.spring - 0.12, hole.spring + 0.05, -0.14, 0.02, SASH, { bottom: true });
  flat(out, 'door', F, hole.u - hole.half, hole.u + hole.half, hole.low, hole.spring - 0.12, -0.12, tint);
  stud(out, 'trim', F, hole.u - 0.02, hole.u + 0.02, hole.low, hole.spring - 0.12, -0.12, -0.105, GREY);
  if (d === 3) for (const i of [-3, -2, -1, 1, 2, 3]) stud(out, 'door', F, hole.u + (i * hole.half) / 4 - 0.006, hole.u + (i * hole.half) / 4 + 0.006, hole.low + 0.05, hole.spring - 0.16, -0.12, -0.116, GLASS);
  flat(out, 'plinth', F, hole.u - hole.half, hole.u + hole.half, hole.low - 0.05, hole.low, -0.12, PLINTH);
  quad4(out, 'plinth', F.P(hole.u - hole.half, hole.low, 0.05), F.P(hole.u + hole.half, hole.low, 0.05), F.P(hole.u + hole.half, hole.low, -0.14), F.P(hole.u - hole.half, hole.low, -0.14), PLINTH);
}

/** The timber truss in a gable: king post with a drop, collar and two curved braces. */
function truss(out, d, F, u, top, slope, collar, { w = 0.1, thick = 0.08, drop = 0.35 } = {}) {
  const half = (top - collar) / slope,
    put = (a, b, y, Y) => stud2(out, 'trim', F, a, b, y, Y, thick, SASH, true);
  put(u - w / 2, u + w / 2, collar - drop, top);
  put(u - half, u + half, collar - w / 2, collar + w / 2);
  if (d < 2) return;
  const n = d === 3 ? 5 : 3;
  for (const s of SIDES) {
    const path = range(n + 1).map((i) => { const t = i / n; const a = (t * Math.PI) / 2; return [u + s * (w * 0.5 + half * 0.56 * (1 - Math.cos(a))), collar + (half * 0.42 * slope - w * 0.4) * Math.sin(a)]; });
    for (let i = 0; i < n; i++) rod(out, 'trim', F.P(...path[i], 0), F.P(...path[i + 1], 0), w * 0.55, w * 0.55, SASH);
  }
  if (d === 3) {
    const [x, , z] = F.P(u, 0, 0);
    turn(out, 'trim', [x, z], [[collar - drop - 0.16, 0.02], [collar - drop - 0.1, 0.05], [collar - drop - 0.03, 0.03], [collar - drop, 0.06]], 8, SASH);
  }
}

function nave(out, d) {
  const front = looking.front(FZ),
    fw = [-2.42, 2.42].map((u) => SHORT(AX + u)),
    high = { u: AX, half: 0.42, low: 6.62, spring: 8.02, rise: 0.82, kind: 'pointed' },
    door = { u: AX, half: 0.6, low: 1.12, spring: 3.3, rise: 0.98, kind: 'pointed' };
  const steps = pick(d, 1, 2, 3, 5),
    N = NAVE,
    top = [[AX - N.half, roofAt(N, N.half) - 0.08], [AX, N.ridge - 0.08], [AX + N.half, roofAt(N, N.half) - 0.08]];
  wallTo(out, 'boards', front, B, top, d < 2 ? (d ? [door] : []) : [...fw, high, door], WHITE, { steps });
  for (const w of fw) windowAt(out, d, front, w);
  windowAt(out, d, front, high);
  // Entrance: open leaves folded back against the wall, the pointed light over it with the year.
  if (d === 0) {
    pane(out, 'trim', front, arch(grown(door, 0.17), 1), 0.02, STONE);
    flat(out, 'door', front, door.u - door.half, door.u + door.half, door.low, door.spring, 0.045, DARK);
  } else {
    const line = arch(door, steps),
      head = { ...door, low: door.spring },
      deep = -1.5;
    surround(out, 'trim', front, door, 0.17, 0.05, STONE, steps);
    strip(out, 'trim', front, line, line, 0.05, -0.14, STONE);
    pane(out, 'glass', front, arch(head, steps), -0.1, GLASS);
    stud(out, 'trim', front, door.u - door.half, door.u + door.half, door.spring - 0.1, door.spring + 0.06, -0.16, 0.03, SASH, { bottom: true });
    // Lobby behind the open doors.
    const Y = door.spring - 0.05,
      [a, b] = [door.u - door.half, door.u + door.half];
    flat(out, 'door', front, a, b, door.low, Y, deep, DARK);
    face(out, 'plinth', [front.P(a, door.low, 0.05), front.P(b, door.low, 0.05), front.P(b, door.low, deep), front.P(a, door.low, deep)], UP, FLOOR);
    face(out, 'door', [front.P(a, Y, -0.1), front.P(b, Y, -0.1), front.P(b, Y, deep), front.P(a, Y, deep)], DOWN, DARK);
    face(out, 'door', [front.P(a, door.low, -0.13), front.P(a, door.low, deep), front.P(a, Y, deep), front.P(a, Y, -0.13)], alongOf(front), DARK);
    face(out, 'door', [front.P(b, door.low, -0.13), front.P(b, door.low, deep), front.P(b, Y, deep), front.P(b, Y, -0.13)], alongOf(front, -1), DARK);
    flat(out, 'plinth', front, a, b, door.low - 0.09, door.low, 0.05, BRICK);
    for (const s of SIDES) {
      const [p, q] = [door.u + s * (door.half + 0.03), door.u + s * (door.half + 0.66)].sort((m, n) => m - n);
      stud(out, 'door', front, p, q, door.low + 0.02, door.spring - 0.06, 0, 0.1, LILAC, { bottom: true });
      if (d > 1)
        for (const [y, Y2] of [[door.low + 0.2, 1.82], [2.08, 3.12]]) {
          flat(out, 'door', front, p + 0.1, q - 0.1, y, Y2, 0.106, rgb('bfb3b4'));
          if (d === 3) for (const i of [1, 2, 3]) stud(out, 'door', front, mix(p + 0.1, q - 0.1, i / 4) - 0.006, mix(p + 0.1, q - 0.1, i / 4) + 0.006, y, Y2, 0.106, 0.11, GREY);
        }
      if (d === 3) for (const y of [1.3, 3.05]) stud(out, 'door', front, s > 0 ? q - 0.04 : p, s > 0 ? q : p + 0.04, y - 0.12, y + 0.12, 0.1, 0.13, DARK, { bottom: true });
    }
    if (d > 1) {
      tracery(out, d, front, head, 3);
      if (d === 3) {
        write(out, 'trim', front, 'A.D.', AX, 3.61, 0.085, -0.045, SASH, { w: 0.01 });
        write(out, 'trim', front, '1861', AX, 3.45, 0.11, -0.045, SASH, { w: 0.013 });
      }
    }
  }
  if (d > 0) {
    // The upper boards spring out over the string course; two battens divide the front.
    const y = 5.92,
      half = ((N.ridge - 0.1 - y) * N.over) / (N.ridge - N.eave);
    const [a, b] = [AX - Math.min(half, N.half), AX + Math.min(half, N.half)];
    quad4(out, 'trim', front.P(a, y, 0.11), front.P(b, y, 0.11), front.P(b, y + 0.24, 0.015), front.P(a, y + 0.24, 0.015), WHITE);
    quad4(out, 'trim', front.P(a, y, 0), front.P(b, y, 0), front.P(b, y, 0.11), front.P(a, y, 0.11), STONE);
    for (const u of [AX - 1.8, AX + 1.8]) for (const [p, q] of [[B, y], [y + 0.2, roofAt(N, 1.8) - 0.3]]) stud(out, 'trim', front, u - 0.045, u + 0.045, p, q, 0, 0.045, WHITE);
    for (const s of SIDES) {
      const u = AX + s * (N.half - 0.09);
      stud(out, 'trim', front, u - 0.1, u + 0.1, B - 0.02, y, 0, 0.05, WHITE);
    }
  }
  if (d > 1) {
    // Notice board.
    const u = AX - 3.45,
      F = front;
    face(out, 'trim', [F.P(u - 0.29, 2.62, 0.09), F.P(u + 0.29, 2.62, 0.09), F.P(u + 0.29, 3.52, 0.09), F.P(u, 3.88, 0.09), F.P(u - 0.29, 3.52, 0.09)], outOf(F), SASH);
    stud(out, 'trim', F, u - 0.29, u + 0.29, 2.6, 2.66, 0, 0.12, STONE, { bottom: true });
    for (const s of SIDES) {
      face(out, 'trim', [F.P(u + s * 0.29, 2.62, 0), F.P(u + s * 0.29, 2.62, 0.09), F.P(u + s * 0.29, 3.52, 0.09), F.P(u + s * 0.29, 3.52, 0)], alongOf(F, s), STONE);
      face(out, 'trim', [F.P(u + s * 0.29, 3.52, 0), F.P(u + s * 0.29, 3.52, 0.09), F.P(u, 3.88, 0.09), F.P(u, 3.88, 0)], UP, STONE);
    }
    if (d === 3) {
      ['THE CATHOLIC', 'CHURCH OF', 'SAINT JOHN', 'THE BAPTIST'].forEach((t, i) => write(out, 'door', F, t, u, 3.4 - i * 0.1, 0.055, 0.094, DARK, { w: 0.007 }));
      for (const i of range(4)) flat(out, 'door', F, u - 0.16, u + 0.16, 2.78 + i * 0.05, 2.795 + i * 0.05, 0.094, GREY);
    }
  }
  // Long sides.
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(AX - N.half) : looking.right(AX + N.half),
      at = (z) => (s < 0 ? z : -z),
      [a, b] = s < 0 ? [JZ, FZ] : [-FZ, -JZ],
      Y = roofAt(N, N.half) - 0.08,
      zs = s < 0 ? [6.7, 3.25, -0.2] : [6.65, 3.2, -0.1],
      holes = zs.map((z) => TALL(at(z))),
      dr = sideDoor(at(10.72));
    wallTo(out, 'boards', F, B, [[a, Y], [b, Y]], d > 1 ? [...holes, dr] : [], WHITE, { steps });
    for (const w of holes) windowAt(out, d, F, w, { split: [3.3, 4.2], lights: 0, tint: LEAD });
    doorway(out, d, F, dr, GREY);
    if (d > 0) {
      stud(out, 'trim', F, at(9.2) - 0.045, at(9.2) + 0.045, B, Y - 0.05, 0, 0.045, WHITE);
      const e = at(FZ);
      stud(out, 'trim', F, Math.min(e, e + s * 0.2), Math.max(e, e + s * 0.2), B - 0.02, Y - 0.02, 0, 0.05, WHITE);
      stud(out, 'plinth', F, dr.u - 0.7, dr.u + 0.7, -1, dr.low - 0.02, 0, 0.35, BRICK);
      stud(out, 'plinth', F, dr.u - 0.7, dr.u + 0.7, -1, dr.low - 0.19, 0.35, 0.75, BRICK);
    }
    if (d > 1) {
      const p = at(FZ) + s * 0.32,
        q = p - 0.04;
      stud(out, 'trim', F, q, q + 0.08, B - 0.1, Y - 0.1, 0.02, 0.1, SASH);
    }
  }
  roof(out, d, NAVE, JZ, FZ + 0.27);
}

function tower(out, d) {
  const T = TOWER,
    [x0, x1] = [AX - T.half, AX + T.half],
    steps = pick(d, 1, 2, 3, 5),
    low = roofAt(NAVE, T.half) - 0.4,
    Y = roofAt(T, T.half) - 0.08;
  const front = looking.front(T.front),
    back = looking.back(T.back);
  // The front stands on the nave roof just behind the entrance gable.
  for (const [u, v] of [[x0, Y], [x1, Y]]) face(out, 'boards', [front.P(u, low, 0), front.P(AX, NAVE.ridge - 0.2, 0), front.P(AX, T.ridge - 0.08, 0), front.P(u, v, 0)], outOf(front), WHITE);
  wallTo(out, 'boards', back, low, [[-x1, Y], [-AX, T.ridge - 0.08], [-x0, Y]], [], WHITE);
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(x0) : looking.right(x1),
      [a, b] = s < 0 ? [T.back, T.front] : [-T.front, -T.back],
      w = { u: s < 0 ? 10.68 : -10.68, half: 0.38, low: 8.5, spring: 9.18, rise: 0.7, kind: 'pointed' };
    wallTo(out, 'boards', F, low, [[a, Y], [b, Y]], d > 1 ? [w] : [], WHITE, { steps });
    windowAt(out, d, F, w, { lights: 3, split: [9.14], casing: 0.14 });
    if (d > 0) for (const u of [a, b]) stud(out, 'trim', F, Math.max(a, u - 0.12), Math.min(b, u + 0.12), low, Y, 0, 0.04, WHITE);
    if (d > 1) {
      // Curved brackets under the eaves.
      const n = 7;
      for (const i of range(n)) {
        const u = mix(a + 0.22, b - 0.22, i / (n - 1)),
          e = T.over - T.half - 0.04,
          under = roofAt(T, T.over) - 0.15;
        const prof = d === 3 ? [[0.03, -0.42], [0.08, -0.4], [0.1, -0.24], [0.16, -0.13], [0.26, -0.08], [e, -0.07], [e, 0.02], [0.03, 0.3]] : [[0.03, -0.4], [0.1, -0.2], [e, -0.07], [e, 0.02], [0.03, 0.3]];
        for (const k of SIDES) face(out, 'trim', prof.map(([q, y]) => F.P(u + k * 0.05, under + y, q)), alongOf(F, k), STONE);
        for (let j = 0; j + 1 < prof.length - 1; j++) quad4(out, 'trim', F.P(u - 0.05, under + prof[j][1], prof[j][0]), F.P(u - 0.05, under + prof[j + 1][1], prof[j + 1][0]), F.P(u + 0.05, under + prof[j + 1][1], prof[j + 1][0]), F.P(u + 0.05, under + prof[j][1], prof[j][0]), STONE);
      }
    }
  }
  if (d > 0) {
    for (const [F, m] of [[front, 1], [back, -1]]) for (const s of SIDES) {
      const u = m * AX + s * (T.half - 0.06);
      stud(out, 'trim', F, u - 0.06, u + 0.06, low, Y - 0.05, 0, 0.04, WHITE);
    }
    truss(out, d, looking.front(T.front + 0.3), AX, T.ridge - 0.42, (T.ridge - T.eave) / T.over, 12.02);
  }
  roof(out, d, T, T.back - 0.26, T.front + 0.32);
  // Ringed cross.
  const z = T.front + 0.2;
  if (d > 0) block(out, 'trim', AX - 0.08, z - 0.08, AX + 0.08, z + 0.08, T.ridge - 0.15, 13.5, EDGE);
  const t = d > 1 ? 0.028 : 0.04;
  rod(out, 'trim', [AX, T.ridge - 0.05, z], [AX, 14.85, z], t, t, CROSS);
  rod(out, 'trim', [AX - 0.38, 14.42, z], [AX + 0.38, 14.42, z], t, t, CROSS);
  if (d > 0) {
    const n = pick(d, 4, 6, 10, 16);
    for (const i of range(n)) {
      const p = (k) => [AX + 0.23 * Math.cos((k / n) * Math.PI * 2), 14.42 + 0.23 * Math.sin((k / n) * Math.PI * 2), z];
      rod(out, 'trim', p(i), p(i + 1), t * 0.7, t * 0.7, CROSS);
    }
  }
}

/** The open porch over the entrance: a boarded gable roof on braces. */
function porch(out, d) {
  const R = { over: 1.85, eave: 3.7, ridge: 5.45 },
    z1 = FZ + 1.42,
    F = looking.front(z1 - 0.02);
  roof(out, d, R, FZ, z1, { barge: 0.17, thick: 0.09, wide: 0.04, gutter: false });
  if (d === 0) return;
  truss(out, d, F, AX, R.ridge - 0.25, (R.ridge - R.eave) / R.over, 4.72, { w: 0.09, drop: 0.3 });
  const wall = looking.front(FZ);
  stud2(out, 'trim', F, AX - 0.045, AX + 0.045, R.ridge - 0.1, R.ridge + 0.2, 0.09, STONE);
  for (const s of SIDES) {
    const u = AX + s * 1.5,
      y = roofAt(R, 1.5) - 0.12;
    stud(out, 'trim', wall, u - 0.055, u + 0.055, 1.02, y, 0, 0.09, STONE);
    // Plate and brace.
    stud2(out, 'trim', s > 0 ? looking.right(u) : looking.left(u), ...(s > 0 ? [-z1 + 0.05, -FZ] : [FZ, z1 - 0.05]), y - 0.1, y, 0.1, STONE, true);
    rod(out, 'trim', [u, 2.55, FZ + 0.06], [u, y - 0.08, z1 - 0.3], 0.06, 0.06, STONE);
    if (d > 1) stud(out, 'trim', wall, u + s * 0.2 - 0.04, u + s * 0.2 + 0.04, 0.95, y - 0.1, 0.02, 0.1, SASH);
    if (d === 3) for (const i of range(3)) {
      const z = FZ + 0.3 + i * 0.36,
        p = [AX + s * 0.1, roofAt(R, 0.1) - 0.13, z],
        q = [AX + s * 1.5, roofAt(R, 1.5) - 0.13, z];
      rod(out, 'trim', p, q, 0.035, 0.035, SOFFIT);
    }
  }
}

/** The gabled porch on the long side away from Denby Street. */
function sidePorch(out, d) {
  const x0 = AX + NAVE.half,
    x1 = x0 + 1.02,
    zc = 6.65,
    h = 1.1,
    R = { over: 1.36, eave: 3.5, ridge: 5.2 },
    at = (w) => roofAt(R, w),
    steps = pick(d, 1, 2, 3, 5);
  const F = looking.right(x1),
    win = { u: -zc, half: 0.27, low: 2.9, spring: 3.72, rise: 0.52, kind: 'pointed' };
  wallTo(out, 'boards', F, FOOT, [[-zc - h, at(h) - 0.06], [-zc, R.ridge - 0.06], [-zc + h, at(h) - 0.06]], d > 1 ? [win] : [], WHITE, { steps });
  windowAt(out, d, F, win, { lights: 2, casing: 0.1 });
  for (const s of SIDES) {
    const G = s > 0 ? looking.front(zc + h) : looking.back(zc - h),
      [a, b] = s > 0 ? [x0, x1] : [-x1, -x0];
    flat(out, 'boards', G, a, b, FOOT, at(h) - 0.02, 0, WHITE);
    if (s > 0) {
      flat(out, 'door', G, a + 0.1, b - 0.12, 1.1, 3.1, 0.03, GREY);
      if (d > 1) frameLine(out, G, a + 0.02, b - 0.04, 1.1, 3.18);
    }
    face(out, 'iron', [[x0 - 0.05, R.eave, zc + s * R.over], [x1 + 0.22, R.eave, zc + s * R.over], [x1 + 0.22, R.ridge, zc], [x0 - 0.05, R.ridge, zc]], UP, ROOF);
    face(out, 'trim', [[x0 - 0.05, R.eave - 0.08, zc + s * R.over], [x1 + 0.22, R.eave - 0.08, zc + s * R.over], [x1 + 0.22, R.ridge - 0.08, zc], [x0 - 0.05, R.ridge - 0.08, zc]], DOWN, SOFFIT);
    face(out, 'trim', [[x0, R.eave - 0.08, zc + s * R.over], [x1 + 0.22, R.eave - 0.08, zc + s * R.over], [x1 + 0.22, R.eave, zc + s * R.over], [x0, R.eave, zc + s * R.over]], [0, 0, s], WHITE);
    const e = R.over + 0.02,
      q = (w, dy, x) => [x, at(w) + dy, zc + s * w];
    face(out, 'trim', [q(e, -0.24, x1 + 0.26), q(e, 0.02, x1 + 0.26), q(0, 0.02, x1 + 0.26), q(0, -0.26, x1 + 0.26)], [1, 0, 0], STONE);
    face(out, 'trim', [q(e, -0.24, x1 + 0.26), q(e, -0.24, x1 + 0.2), q(0, -0.26, x1 + 0.2), q(0, -0.26, x1 + 0.26)], DOWN, STONE);
    face(out, 'trim', [q(e, -0.24, x1 + 0.2), q(e, 0.02, x1 + 0.2), q(0, 0.02, x1 + 0.2), q(0, -0.26, x1 + 0.2)], [-1, 0, 0], STONE);
    face(out, 'trim', [q(e, 0.02, x1 + 0.26), q(e, 0.02, x1 + 0.16), q(0, 0.02, x1 + 0.16), q(0, 0.02, x1 + 0.26)], UP, EDGE);
    face(out, 'trim', [q(e, -0.24, x1 + 0.26), q(e, -0.24, x1 + 0.2), q(e, 0.02, x1 + 0.2), q(e, 0.02, x1 + 0.26)], [0, 0, s], STONE);
  }
  if (d > 1) truss(out, d, looking.right(x1 + 0.2), -zc, R.ridge - 0.24, (R.ridge - R.eave) / R.over, 4.72, { w: 0.07, thick: 0.05, drop: 0.12 });
  if (d > 0) rod(out, 'trim', [x1 + 0.2, R.ridge - 0.1, zc], [x1 + 0.2, R.ridge + 0.5, zc], 0.05, 0.015, STONE);
}
/** A plain casing round a door. */
function frameLine(out, F, a, b, y, Y) {
  stud(out, 'trim', F, a, a + 0.1, y, Y, 0, 0.05, STONE);
  stud(out, 'trim', F, b - 0.1, b, y, Y, 0, 0.05, STONE);
  stud(out, 'trim', F, a, b, Y - 0.08, Y + 0.02, 0, 0.055, STONE, { bottom: true });
}

function rear(out, d) {
  const R = REAR,
    steps = pick(d, 1, 2, 3, 5),
    [x0, x1] = [AX - R.half, AX + R.half],
    Y = roofAt(R, R.half) - 0.08,
    front = looking.front(JZ);
  // The gable over the nave roof is sheeted, the returns beside the nave are boarded.
  const cut = 5.35;
  for (const s of SIDES) {
    const [a, b] = s < 0 ? [x0, AX - NAVE.half + 0.05] : [AX + NAVE.half - 0.05, x1],
      door = { u: x0 + 0.47, half: 0.36, low: 1.12, spring: 2.6, rise: 0.66, kind: 'pointed' };
    wallTo(out, 'boards', front, s < 0 ? B : FOOT + 5, [[a, cut], [b, cut]], s < 0 && d > 1 ? [door] : [], WHITE, { steps });
    if (s < 0) {
      if (d < 2) pane(out, 'door', shift(front, 0.03), arch(door, Math.max(1, steps)), 0, GREY);
      else {
        const line = arch(door, steps);
        strip(out, 'trim', front, line, line, 0.04, -0.1, STONE);
        surround(out, 'trim', front, door, 0.1, 0.04, STONE, steps);
        pane(out, 'door', front, line, -0.08, GREY);
        flat(out, 'plinth', front, door.u - door.half, door.u + door.half, door.low - 0.08, door.low, 0, PLINTH);
        quad4(out, 'plinth', front.P(door.u - door.half, door.low, 0.05), front.P(door.u + door.half, door.low, 0.05), front.P(door.u + door.half, door.low, -0.1), front.P(door.u - door.half, door.low, -0.1), PLINTH);
      }
    }
  }
  wallTo(out, 'iron', front, cut, [[x0, Y], [AX, R.ridge - 0.1], [x1, Y]].map(([u, y]) => [u, Math.max(y, cut + 0.01)]), [], PALE);
  wallTo(out, 'boards', looking.back(EZ), B, [[-x1, Y], [-AX, R.ridge - 0.1], [-x0, Y]], [], WHITE);
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(x0) : looking.right(x1),
      at = (z) => (s < 0 ? z : -z),
      [a, b] = s < 0 ? [EZ, JZ] : [-JZ, -EZ],
      holes = (s < 0 ? [-6.45, -10, -13.5] : [-6.35]).map((z) => TALL(at(z)));
    const dr = { u: at(-4.35), half: 0.45, low: 1.12, spring: 3.2, kind: 'flat' };
    wallTo(out, 'boards', F, B, [[a, Y], [b, Y]], d > 1 ? (s > 0 ? [...holes, dr] : holes) : [], WHITE, { steps });
    for (const w of holes) windowAt(out, d, F, w, { split: [3.3, 4.2], lights: 0, tint: LEAD });
    if (s > 0) {
      const line = arch(dr);
      if (d > 1) {
        strip(out, 'trim', F, line, line, 0, -0.1, WHITE);
        pane(out, 'door', F, line, -0.08, WOOD, 'flat');
        frameLine(out, F, dr.u - 0.55, dr.u + 0.55, dr.low, dr.spring + 0.08);
        flat(out, 'plinth', F, dr.u - 0.45, dr.u + 0.45, 1, dr.low, 0.01, PLINTH);
        quad4(out, 'plinth', F.P(dr.u - 0.45, dr.low, 0.01), F.P(dr.u + 0.45, dr.low, 0.01), F.P(dr.u + 0.45, dr.low, -0.1), F.P(dr.u - 0.45, dr.low, -0.1), PLINTH);
      } else pane(out, 'door', F, line, 0.03, WOOD, 'flat');
    }
    if (d > 0) for (const u of [a, b]) stud(out, 'trim', F, Math.max(a, u - 0.14), Math.min(b, u + 0.14), B - 0.02, Y - 0.02, 0, 0.045, WHITE);
  }
  if (d > 0) for (const s of SIDES) stud(out, 'trim', front, AX + s * (R.half - 0.06) - 0.06, AX + s * (R.half - 0.06) + 0.06, B, Y - 0.05, 0, 0.045, WHITE);
  roof(out, d, REAR, EZ - 0.25, JZ + 0.35);
  canopy(out, d);
}
/** The lean-to hood on the return beside the nave, over the door to Denby Street. */
function canopy(out, d) {
  const [xa, xb] = [AX - NAVE.half, AX - REAR.half - 0.32],
    [ya, yb] = [4.55, 3.35],
    [z0, z1] = [JZ, JZ + 1.28];
  const P = (x, y, z) => [x, y, z];
  face(out, 'iron', [P(xa, ya, z0), P(xa, ya, z1), P(xb, yb, z1), P(xb, yb, z0)], UP, ROOF);
  face(out, 'trim', [P(xa, ya - 0.08, z0), P(xa, ya - 0.08, z1), P(xb, yb - 0.08, z1), P(xb, yb - 0.08, z0)], DOWN, SOFFIT);
  face(out, 'trim', [P(xb, yb - 0.1, z0), P(xb, yb - 0.1, z1), P(xb, yb, z1), P(xb, yb, z0)], [-1, 0, 0], STONE);
  for (const [z, k] of [[z1, 1], [z1 - 0.06, -1]]) face(out, 'trim', [P(xa, ya - 0.24, z), P(xa, ya, z), P(xb, yb, z), P(xb, yb - 0.24, z)], [0, 0, k], STONE);
  face(out, 'trim', [P(xa, ya - 0.24, z1), P(xa, ya - 0.24, z1 - 0.06), P(xb, yb - 0.24, z1 - 0.06), P(xb, yb - 0.24, z1)], DOWN, STONE);
  face(out, 'trim', [P(xb, yb - 0.24, z1), P(xb, yb - 0.24, z1 - 0.06), P(xb, yb, z1 - 0.06), P(xb, yb, z1)], [-1, 0, 0], STONE);
  // The end of the hood behind the wider wall's corner.
  face(out, 'trim', [P(xa, ya - 0.08, z0), P(xa, ya, z0), P(xb, yb, z0), P(xb, yb - 0.08, z0)], [0, 0, -1], STONE);
  if (d === 0) return;
  stud(out, 'trim', looking.left(xa), z1 - 0.12, z1, 2.7, ya, 0, 0.05, STONE);
  rod(out, 'trim', [xa - 0.04, 2.85, z1 - 0.08], [mix(xa, xb, 0.62), mix(ya, yb, 0.62) - 0.15, z1 - 0.08], 0.055, 0.055, STONE);
  block(out, 'plinth', AX - REAR.half + 0.02, z0 - 0.02, xa, z0 + 0.75, FOOT, 1.08, PLINTH);
}

/** The lean-to behind, with its veranda on the yard. */
function annex(out, d) {
  const [x0, x1, z0, z1] = [AX + REAR.half, 10.6, -16.13, -8.9],
    [ya, yb] = [5.25, 3.8],
    front = looking.front(z1),
    end = x1 + 0.3,
    low = (x) => mix(ya, yb, (x - x0) / (end - x0));
  wallTo(out, 'boards', front, B, [[x0, ya - 0.06], [x1, low(x1) - 0.06]], [], WHITE);
  wallTo(out, 'boards', looking.back(z0), B, [[-x1, low(x1) - 0.06], [-x0, ya - 0.06]], [], WHITE);
  flat(out, 'boards', looking.right(x1), -z1, -z0, B, low(x1) - 0.06, 0, WHITE);
  const [a, b] = [z0 - 0.25, z1 + 0.25];
  face(out, 'iron', [[x0 - 0.1, ya, a], [x0 - 0.1, ya, b], [end, yb, b], [end, yb, a]], UP, ROOF);
  face(out, 'trim', [[x0, ya - 0.1, a], [x0, ya - 0.1, b], [end, yb - 0.1, b], [end, yb - 0.1, a]], DOWN, SOFFIT);
  face(out, 'trim', [[end, yb - 0.16, a], [end, yb - 0.16, b], [end, yb, b], [end, yb, a]], [1, 0, 0], WHITE);
  for (const [z, k] of [[a, -1], [b, 1]]) face(out, 'trim', [[x0, ya - 0.2, z], [x0, ya, z], [end, yb, z], [end, yb - 0.2, z]], [0, 0, k], WHITE);
  if (d > 0) for (const [z, k] of [[a, 1], [b, -1]]) face(out, 'trim', [[x0, ya - 0.2, z], [x0, ya - 0.05, z], [end, yb - 0.05, z], [end, yb - 0.2, z]], [0, 0, k], WHITE);
  // Veranda.
  const e = -6.85,
    ey = 3.5,
    ty = 4.12,
    vx = x0 + 0.12,
    vr = x1 + 0.25,
    hip = vx + 0.85;
  face(out, 'iron', [[vx, ey, e], [vr, ey, e], [vr, ty, z1], [hip, ty, z1]], UP, ROOF);
  face(out, 'iron', [[vx, ey, e], [hip, ty, z1], [vx, ey, z1]], UP, ROOF);
  face(out, 'trim', [[vx, ey - 0.12, e], [vr, ey - 0.12, e], [vr, ey - 0.12, z1], [vx, ey - 0.12, z1]], DOWN, SOFFIT);
  face(out, 'trim', [[vx, ey - 0.12, e], [vr, ey - 0.12, e], [vr, ey, e], [vx, ey, e]], [0, 0, 1], WHITE);
  face(out, 'trim', [[vx, ey - 0.12, e], [vx, ey - 0.12, z1], [vx, ey, z1], [vx, ey, e]], [-1, 0, 0], WHITE);
  face(out, 'trim', [[vr, ey - 0.12, e], [vr, ey - 0.12, z1], [vr, ty, z1], [vr, ey, e]], [1, 0, 0], WHITE);
  block(out, 'plinth', x0 + 0.5, z1, x1, e - 0.2, FOOT, 1.12, PLINTH);
  const zp = e - 0.35,
    posts = [6.05, 7.9, 9.7, 10.52],
    r = 0.055;
  for (const x of posts) {
    if (d < 3) block(out, 'trim', x - r, zp - r, x + r, zp + r, 1.1, ey - 0.1, SASH, { top: false });
    else {
      block(out, 'trim', x - r, zp - r, x + r, zp + r, 1.1, 2.75, SASH);
      turn(out, 'trim', [x, zp], [[2.75, 0.045], [2.8, 0.08], [2.86, 0.045], [3.38, 0.045]], 8, SASH, { capTop: false });
    }
    if (d > 1 && x < 10) for (const s of SIDES) {
      if (x + s * 0.4 < vx + 0.1) continue;
      const n = d === 3 ? 4 : 2,
        p = (t) => [x + s * 0.42 * (1 - Math.cos((t * Math.PI) / 2)), 2.95 + 0.42 * Math.sin((t * Math.PI) / 2), zp];
      for (const i of range(n)) rod(out, 'trim', p(i / n), p((i + 1) / n), 0.03, 0.03, SASH);
    }
  }
  stud2(out, 'trim', looking.front(zp), posts[0] - r, x1, ey - 0.24, ey - 0.1, 0.08, WHITE, true);
  if (d > 0) {
    flat(out, 'door', front, 6.72, 7.62, 1.12, 3.15, 0.03, DARK);
    if (d > 1) frameLine(out, front, 6.62, 7.72, 1.12, 3.23);
    const F = looking.front(zp),
      [u0, u1] = [posts[1] + r, x1 - 0.05];
    stud2(out, 'trim', F, u0, u1, 1.98, 2.05, 0.06, SASH, true);
    stud2(out, 'trim', F, u0, u1, 1.24, 1.3, 0.05, SASH, true);
    if (d > 1) for (const i of range(d === 3 ? 17 : 9)) {
      const u = mix(u0, u1, (i + 0.5) / (d === 3 ? 17 : 9));
      stud2(out, 'trim', F, u - 0.018, u + 0.018, 1.3, 1.98, 0.036, SASH);
    }
    stairs(out, 'plinth', looking.front(e - 0.2), posts[0] + 0.1, posts[1] - 0.1, 0.8, 1.12, 0, 0.3, 1, PLINTH);
  }
}

function plinth(out, d) {
  const n = NAVE.half - 0.05,
    r = REAR.half - 0.05;
  const ring = [[AX - n, FZ - 0.05], [AX + n, FZ - 0.05], [AX + n, JZ - 0.05], [AX + r, JZ - 0.05], [AX + r, EZ + 0.05], [AX - r, EZ + 0.05], [AX - r, JZ - 0.05], [AX - n, JZ - 0.05]];
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, 'plinth', [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], B + 0.01, b[1]], [a[0], B + 0.01, a[1]], PLINTH);
  }
  const [x0, x1, z0, z1] = [AX + r, 10.55, -16.08, -8.95];
  for (const [p, q] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]]]) quad4(out, 'plinth', [p[0], FOOT, p[1]], [q[0], FOOT, q[1]], [q[0], B + 0.01, q[1]], [p[0], B + 0.01, p[1]], PLINTH);
  if (d === 0) return;
  // The lowest board stands out over the plinth.
  for (const [F, a, b] of [[looking.front(FZ), AX - NAVE.half, AX + NAVE.half], [looking.left(AX - NAVE.half), JZ, FZ], [looking.right(AX + NAVE.half), -FZ, -JZ], [looking.left(AX - REAR.half), EZ, JZ], [looking.right(AX + REAR.half), -JZ, -z1], [looking.back(EZ), -AX - REAR.half, REAR.half - AX], [looking.front(z1 + 0.05), AX + REAR.half, 10.6], [looking.right(10.6), -z1 - 0.05, -z0 + 0.05], [looking.back(z0 - 0.05), -10.6, -AX - REAR.half]]) {
    const gaps = F.normal[1] > 0.9 && F.P(0, 0, 0)[2] > 12 ? [[a, AX - 0.65], [AX + 0.65, b]] : [[a, b]];
    for (const [p, q] of gaps) stud(out, 'trim', F, p, q, B - 0.06, B + 0.05, -0.06, 0.03, WHITE, { bottom: true });
  }
}

function draw(out, d) {
  plinth(out, d);
  nave(out, d);
  tower(out, d);
  porch(out, d);
  sidePorch(out, d);
  rear(out, d);
  annex(out, d);
}

const level = (d, maxTriangles) => layered(outward((out) => draw(out, d), { maxTriangles }), { over: ['plinth', 'boards', 'iron', 'trim', 'door', 'glass'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
