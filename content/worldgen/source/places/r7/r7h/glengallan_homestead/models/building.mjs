/**
 * Glengallan Homestead, near Warwick, Queensland: the two-storey sandstone house of 1867-68 on the slope of Mount
 * Marshall, as restored. A long narrow house under a hipped iron roof, with two-storey verandahs on paired cast iron
 * columns along the front and round both ends, and a plain back with the keyed stones of wings that were never built.
 *
 * Frame (footprint.json): origin in the middle of the mapped outline, +Z to the east-south-east (the entrance front),
 * +X to the north-north-east. Lengths come from camera positions solved together on a photograph of 2015 and one of about
 * 1875, with the mapped outline for scale. Y = 0 is the path at the foot of the front steps.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, SIDES, UP, arch, block, dash, face, flat, grown, looking, mix, mould, offset, outOf, pane, pick, range, rect, rod, shift, spanAt, stairs, strip, stud, surround, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.9 },
  rubble: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.94 },
  dressed: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.5, metallic: 0.3 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.62 },
  timber: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const STONE = rgb('b39d7c'),
  SMOOTH = rgb('bda987'),
  FOOTING = rgb('8f7d66'),
  IRONROOF = rgb('c5cccc'),
  CAP = rgb('d9dcd8'),
  WHITE = rgb('dedbd6'),
  CREAM = rgb('d2c9b4'),
  IRON = rgb('d3d0bd'),
  LINING = rgb('a9a5a6'),
  SKIRT = rgb('d5d6d6'),
  LOUVRE = rgb('3a3432'),
  SLAT = rgb('524a48'),
  CEDAR = rgb('56321f'),
  CEDAR2 = rgb('6b412a'),
  GLASS = rgb('4b5a66'),
  FLOOR = rgb('6d6054'),
  CEILING = rgb('574b41'),
  STEP = rgb('9a8b76'),
  STEEL = rgb('a9b0b3');

const CX = 16.33, // outer face of the end columns
  CZ = 6, // outer face of the front columns
  VE = -5.35, // west end of the verandahs, on the line of the back wall
  WX = 12.71,
  WZ = 2.54,
  MID = (WZ + VE) / 2,
  FOOT = -1.3,
  G = 0.9, // ground floor
  T1 = 4.66, // top of the lower columns
  F1 = 5.62, // first floor
  T2 = 8.15, // top of the upper columns
  EAVE = 10.12,
  RIDGE = 13.52,
  RX = 8.97,
  HALF = 0.325, // half a pair of columns
  THICK = 0.2;
const PATH = [[-CX, VE], [-CX, CZ], [CX, CZ], [CX, VE]];
/** Middles of the column pairs along the front, and along an end from the front corner back. */
const FRONT = [-16.005, -12.32, -8.88, -5.44, -2, 2, 5.44, 8.88, 12.32, 16.005];
const END = [5.675, 2.235, -1.205, -4.645];
const DOORS = [-9.98, -7.1, -4.25, 4.25, 7.1, 9.98];
/** The verandah's three open sides: facade, its pairs in rising u. */
const SIDE = [
  { F: looking.front(CZ), at: FRONT },
  { F: looking.left(-CX), at: END.slice().reverse() },
  { F: looking.right(CX), at: END.map((z) => -z) },
];

/** A closed run of points round an oval with round ends. */
function oval(u, y, Y, half, steps) {
  const cap = (c, a0) => range(steps + 1).map((i) => { const a = a0 + (Math.PI * i) / steps; return [u + half * Math.cos(a), c + half * Math.sin(a)]; });
  const ring = [...cap(Y - half, 0), ...cap(y + half, Math.PI)];
  return [...ring, ring[0]];
}
/** One oval of cast iron, a flat ribbon. */
const link = (out, F, u, y, Y, half, w, d, steps, color) => strip(out, 'paint', F, oval(u, y, Y, half, steps), oval(u, y + w, Y - w, half - w, steps), d, d, color);

/** A pair of cast iron columns before their timber lining, foot at y, head at Y, outer face on the facade. */
function pair(out, F, u, y, Y, d) {
  if (d < 2) {
    stud(out, 'paint', F, u - HALF, u + HALF, y, Y, -THICK, 0, IRON, { top: false });
    return flat(out, 'paint', shift(F, 0), u + HALF, u - HALF, y, Y, -THICK, LINING);
  }
  flat(out, 'paint', F, u - HALF + 0.03, u + HALF - 0.03, y, Y, -0.07, LINING);
  flat(out, 'paint', F, u + HALF, u - HALF, y, Y, -THICK, LINING);
  for (const s of SIDES) {
    face(out, 'paint', [[-THICK, y], [0, y], [0, Y], [-THICK, Y]].map(([q, v]) => F.P(u + s * HALF, v, q)), [F.along[0] * s, 0, F.along[1] * s], IRON);
    const c = u + s * 0.195,
      foot = y + 0.2,
      head = Y - 0.1,
      n = Math.round(((head - foot) / 0.81) * 2) / 2;
    stud(out, 'paint', F, c - 0.15, c + 0.15, y, foot - 0.05, -0.07, 0.035, IRON);
    stud(out, 'paint', F, c - 0.15, c + 0.15, head, Y, -0.07, 0.03, IRON, { bottom: true, top: false });
    if (d === 2) {
      flat(out, 'paint', F, c - 0.13, c + 0.13, foot - 0.05, head, 0, IRON);
      for (const i of range(Math.ceil(n))) {
        const a = head - 0.03 - (i + 1) * 0.81,
          low = Math.max(foot, a);
        if (head - 0.03 - i * 0.81 - low > 0.3) flat(out, 'paint', F, c - 0.055, c + 0.055, low + 0.06, head - 0.09 - i * 0.81, 0.005, LINING);
      }
      continue;
    }
    for (const k of SIDES) stud(out, 'paint', F, c + k * 0.115 - 0.017, c + k * 0.115 + 0.017, foot - 0.05, head, -0.05, 0, IRON, { top: false });
    // Ovals hang from the head: whole ones of 0.81 m, a short one at the foot.
    for (const i of range(Math.ceil((head - foot) / 0.81))) {
      const Yi = head - i * 0.81,
        yi = Math.max(foot - 0.02, Yi - 0.81);
      if (Yi - yi < 0.24) {
        flat(out, 'paint', F, c - 0.1, c + 0.1, yi, Yi, -0.012, IRON);
        continue;
      }
      link(out, F, c, yi + 0.035, Yi - 0.035, 0.07, 0.024, -0.012, 3, IRON);
      flat(out, 'paint', F, c - 0.1, c + 0.1, yi - 0.03, yi + 0.045, -0.014, IRON);
      if (Yi - yi > 0.5) {
        flat(out, 'paint', F, c - 0.1, c + 0.1, (yi + Yi) / 2 - 0.035, (yi + Yi) / 2 + 0.035, -0.01, IRON);
      }
    }
  }
}

/** The cast iron balustrade between two columns: a row of ovals between rails, tied at half height. */
function railing(out, F, a, b, d) {
  const y = F1 + 0.1,
    Y = F1 + 0.86,
    S = shift(F, -0.09);
  if (d === 0) return;
  const pitch = pick(d, 0, 0.44, 0.2, 0.196),
    n = Math.round((b - a) / pitch),
    w = (b - a) / n;
  for (const [p, q] of [[y - 0.015, y + 0.02], [Y - 0.03, Y + 0.015]]) if (d === 3) stud(out, 'paint', S, a, b, p, q, -0.02, 0.02, IRON, { bottom: true }); else flat(out, 'paint', S, a, b, p, q, 0, IRON);
  if (d > 1) flat(out, 'paint', S, a, b, mix(y, Y, 0.5) - 0.022, mix(y, Y, 0.5) + 0.022, -0.004, IRON);
  else flat(out, 'paint', S, a, b, mix(y, Y, 0.5) - 0.04, mix(y, Y, 0.5) + 0.04, 0, IRON);
  for (const i of range(n)) {
    const u = a + (i + 0.5) * w;
    if (d === 3) {
      link(out, S, u, y, Y, w * 0.44, 0.024, 0.006, 4, IRON);
      const m = mix(y, Y, 0.5),
        v = a + i * w;
      if (i) face(out, 'paint', [[0, 0.05], [-0.05, 0], [0, -0.05], [0.05, 0]].map(([p, q]) => S.P(v + p, m + q, 0.01)), outOf(F), IRON);
    } else if (d === 2) for (const k of SIDES) flat(out, 'paint', S, u + k * w * 0.36 - 0.015, u + k * w * 0.36 + 0.015, y, Y, 0.004, IRON);
    else flat(out, 'paint', S, u - 0.05, u + 0.05, y, Y, 0, IRON);
  }
}
/** The fixed louvred frieze between the lower columns, four panels to a bay. */
function louvres(out, F, a, b, d) {
  const y = 3.72,
    Y = T1,
    S = shift(F, -0.1);
  flat(out, 'timber', S, a, b, y, Y, -0.03, LOUVRE);
  if (d < 2) return;
  const n = d === 3 ? 10 : 5,
    h = (Y - y - 0.12) / n;
  for (const i of range(n)) {
    const v = y + 0.07 + i * h;
    if (d === 3) quad4(out, 'timber', S.P(a, v, 0.02), S.P(b, v, 0.02), S.P(b, v + h * 0.55, -0.02), S.P(a, v + h * 0.55, -0.02), SLAT);
    else flat(out, 'timber', S, a, b, v, v + h * 0.45, -0.015, SLAT);
  }
  if (d < 3) return;
  for (const i of range(5)) { const u = mix(a + 0.03, b - 0.03, i / 4); flat(out, 'timber', S, u - 0.03, u + 0.03, y, Y, 0.03, LOUVRE); }
  stud(out, 'timber', S, a, b, y - 0.03, y + 0.05, -0.05, 0.035, LOUVRE, { bottom: true });
}

/** Decks, fascia, ceilings and roof of the verandah: profiles swept round its three open sides. */
function verandah(out, d) {
  const open = { closed: false },
    IN = -3.62,
    sweep = (rows, path = PATH) => mould(out, 'paint', path, rows, WHITE, open);
  sweep([[-0.06, FOOT], [-0.06, 0.64, FOOTING, 'rubble'], [0, 0.64, SKIRT], [0, G, SKIRT], [IN, G, FLOOR, 'timber']]);
  if (d < 2) sweep([[IN, 5.1], [-0.3, 5.1, CEILING, 'timber'], [-0.3, T1, WHITE], [0, T1, WHITE], [0, 5.36, WHITE], [0.13, 5.56, CREAM], [0.13, F1, CREAM], [IN, F1, FLOOR, 'timber']]);
  else
    sweep([[IN, 5.1], [-0.3, 5.1, CEILING, 'timber'], [-0.3, T1, WHITE], [0, T1, WHITE], [0.03, T1 + 0.02, CREAM], [0.03, T1 + 0.09, CREAM], [0, T1 + 0.11, CREAM], ...(d === 3 ? [[0, 5.06, WHITE], [0.008, 5.065, CREAM]] : []), [d === 3 ? 0.008 : 0, 5.36, WHITE], [0.05, 5.4, CREAM], [0.05, 5.46, CREAM], [0.13, 5.52, CREAM], [0.16, 5.57, CREAM], [0.16, F1, LINING], [IN, F1, FLOOR, 'timber']]);
  const back = PATH.map(([x, z]) => [x, z === VE ? VE - 0.2 : z]),
    eave = [[IN, 9.44], [-0.3, 8.42, CEILING, 'timber'], [-0.3, T2, WHITE], [0, T2, WHITE]];
  if (d > 1) eave.push([0, 8.28, WHITE], [0.03, 8.31, CREAM], [0.09, 8.35, CREAM], [0.12, 8.46, CREAM]);
  sweep([...eave, [0.12, 8.5, CREAM], [IN, 9.55, IRONROOF, 'roof']], back);
  for (const s of SIDES) {
    // The ends of the sweeps on the line of the back wall.
    const x = (o) => s * (CX + o),
      shut = (pts, z, slot, color) => face(out, slot, pts.map(([o, y]) => [x(o), y, z]), [0, 0, -1], color);
    shut([[0, T1], [-0.3, T1], [-0.3, F1], [0, F1]], VE, 'paint', WHITE);
    shut([[-0.3, 5.1], [IN, 5.1], [IN, F1], [-0.3, F1]], VE, 'paint', WHITE);
    shut([[-0.06, FOOT], [IN, FOOT], [IN, G], [-0.06, G]], VE, 'rubble', FOOTING);
    shut([[0.12, 8.5], [0, T2], [-0.3, T2], [IN, 9.44], [IN, 9.55]], VE - 0.2, 'paint', WHITE);
    if (d > 1) {
      rod(out, 'roof', [x(0.13), 8.52, CZ + 0.13], [s * (WX - 0.05), 9.56, WZ + 0.1], 0.07, 0.07, CAP);
      // A scrolled leaf on the corner of the gutter.
      const c = [s * (CX + 0.05), CZ + 0.05],
        k = Math.SQRT1_2;
      face(out, 'paint', [[-0.16, 0], [0.16, 0], [0.12, 0.14], [0, 0.22], [-0.12, 0.14]].map(([u, y]) => [c[0] + u * k * s, 8.5 + y, c[1] - u * k]), [s, 0, 1], CREAM);
    }
  }
  if (d === 3) {
    // Rafters under the upper verandah roof.
    const F = looking.front(0);
    for (const i of range(27)) { const u = -11.7 + i * 0.9; quad4(out, 'timber', F.P(u, 8.36, CZ - 0.3), F.P(u + 0.07, 8.36, CZ - 0.3), F.P(u + 0.07, 9.32, WZ), F.P(u, 9.32, WZ), LOUVRE); }
    for (const s of SIDES) for (const i of range(8)) { const z = -4.9 + i * 0.95; face(out, 'timber', [[CX - 0.3, 8.36, z], [CX - 0.3, 8.36, z + 0.07], [WX, 9.32, z + 0.07], [WX, 9.32, z]].map(([x, y, q]) => [s * x, y, q]), DOWN, LOUVRE); }
  }
}

/** Glazed cedar doors or a narrow sash in an arched opening. */
function doors(out, F, h, d, { leaves = 2, deep = 0.2, side = 0, panel = 0.9 } = {}) {
  const steps = d === 3 ? 4 : 2,
    line = arch(h, steps);
  if (d < 2) return pane(out, 'timber', F, arch(h, 2), 0.03, CEDAR);
  strip(out, 'wall', F, line, line, 0, -deep, SMOOTH);
  pane(out, 'timber', F, line, -deep, CEDAR);
  const put = (a, b, y, Y, q, color, slot = 'glass') => flat(out, slot, F, a, b, y, Y, -deep + q, color),
    a = h.u - h.half,
    b = h.u + h.half,
    pr = side || 0.07;
  // The fanlight over the transom.
  const fan = arch({ ...h, half: h.half - 0.09, low: h.spring + 0.05, spring: h.spring + 0.05, rise: (h.rise ?? h.half) - 0.13 }, steps);
  if (leaves) pane(out, 'glass', F, fan, -deep + 0.012, GLASS);
  if (d === 3 && leaves) stud(out, 'timber', F, a, b, h.spring - 0.05, h.spring + 0.05, -deep, -deep + 0.06, CEDAR2, { bottom: true });
  const low = h.low + panel;
  if (!leaves) {
    // A sash: two panes under the arch, a timber panel below in the bays.
    const sash = arch({ ...h, half: h.half - 0.06, low: mix(low, h.spring, 0.52) + 0.025, rise: h.half - 0.06 }, steps);
    pane(out, 'glass', F, sash, -deep + 0.015, GLASS);
    put(a + 0.06, b - 0.06, low, mix(low, h.spring, 0.52) - 0.025, 0.012, GLASS);
    return;
  }
  const w = (b - a - 2 * pr) / leaves;
  for (const i of range(leaves)) {
    const c = a + pr + (i + 0.5) * w,
      half = w / 2 - 0.085,
      g = { u: c, half, low, spring: h.spring - 0.17 - half, kind: 'round' };
    pane(out, 'glass', F, arch(g, steps), -deep + 0.02, GLASS);
    if (d === 3) {
      strip(out, 'timber', F, arch(grown(g, 0.03), steps), arch(g, steps), -deep + 0.03, -deep + 0.03, CEDAR2);
      put(c - half, c + half, h.low + 0.16, low - 0.14, 0.02, CEDAR2, 'timber');
      if (i) put(a + pr + i * w - 0.025, a + pr + i * w + 0.025, h.low, h.spring - 0.05, 0.035, CEDAR2, 'timber');
    }
  }
  if (side)
    for (const s of SIDES) {
      const c = h.u + s * (h.half - side / 2),
        half = side / 2 - 0.09,
        g = { u: c, half, low, spring: h.spring - 0.17 - half, kind: 'round' };
      pane(out, 'glass', F, arch(g, steps), -deep + 0.02, GLASS);
      if (d === 3) { put(c - half, c + half, h.low + 0.16, low - 0.14, 0.02, CEDAR2, 'timber'); stud(out, 'timber', F, h.u + s * (h.half - side) - 0.05, h.u + s * (h.half - side) + 0.05, h.low, h.spring, -deep, -deep + 0.08, CEDAR2, { top: false }); }
    }
}
/** The dressed ring of an arch with its projecting keystone. */
function header(out, F, h, d, big = 1) {
  if (d < 3) return;
  surround(out, 'dressed', F, { ...h, low: h.spring }, 0.2, 0.012, SMOOTH, 4, { edge: 0 });
  const y = h.spring + (h.rise ?? h.half);
  face(out, 'dressed', [[-0.08 * big, y - 0.03], [0.08 * big, y - 0.03], [0.13 * big, y + 0.32 * big], [-0.13 * big, y + 0.32 * big]].map(([u, v]) => F.P(h.u + u, v, 0.07)), outOf(F), SMOOTH);
  for (const s of SIDES) face(out, 'dressed', [[0.08, y - 0.03, 0], [0.08, y - 0.03, 0.07], [0.13, y + 0.32 * big, 0.07], [0.13, y + 0.32 * big, 0]].map(([u, v, q]) => F.P(h.u + s * u * big, v, q)), [F.along[0] * s, 0, F.along[1] * s], SMOOTH);
  face(out, 'dressed', [[-0.08 * big, 0], [0.08 * big, 0], [0.08 * big, 0.07], [-0.08 * big, 0.07]].map(([u, q]) => F.P(h.u + u, y - 0.03, q)), DOWN, SMOOTH);
}

const HOLE = (u, floor, half = 0.59) => ({ u, half, low: floor, spring: floor + 3.11 - half, kind: 'round' });
/** The four walls: arched doors in the front and the ends, the back with its stair window and keyed stones. */
function walls(out, d) {
  const top = 9.84,
    steps = d === 3 ? 4 : 2;
  const put = (F, a, b, lower, upper, own = {}) => {
    if (d < 2) flat(out, 'wall', F, a, b, FOOT, top, 0, STONE);
    else {
      flat(out, 'wall', F, a, b, FOOT, G, 0, STONE);
      wall(out, 'wall', F, a, b, G, F1, lower, STONE, { steps });
      wall(out, 'wall', F, a, b, F1, top, upper, STONE, { steps });
    }
    if (d) for (const h of [...lower, ...upper]) { doors(out, F, h, d, h.fit ?? {}); header(out, F, h, d, h.big); }
    return own;
  };
  const entry = { u: 0, half: 1.2, low: G, spring: 3.07, kind: 'round', fit: { side: 0.48 }, big: 1.3 },
    over = { u: 0, half: 0.73, low: F1, spring: 8.0, kind: 'round' };
  put(looking.front(WZ), -WX, WX, [...DOORS.map((u) => HOLE(u, G)), entry], [...DOORS.map((u) => HOLE(u, F1)), over]);
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(-WX) : looking.right(WX),
      u = (z) => (s < 0 ? z : -z),
      [a, b] = s < 0 ? [VE, WZ] : [-WZ, -VE];
    put(F, a, b, [], [0.08, -2.88].map((z) => HOLE(u(z), F1, 0.56)));
    bay(out, s, d);
  }
  const B = looking.back(VE),
    plain = { leaves: 1 };
  put(B, -WX, WX,
    [{ ...HOLE(-11.2, G, 0.55), fit: plain }, { u: 0, half: 0.55, low: G, spring: 2.95, kind: 'round', fit: plain }, { ...HOLE(11.2, G, 0.55), fit: plain }],
    [{ u: 0, half: 0.62, low: F1 + 0.1, spring: 8.1, kind: 'round', fit: { leaves: 0, panel: 0.1 } }, ...[-1.9, 1.9].map((u) => ({ u, half: 0.42, low: F1 + 0.75, spring: 8.1, kind: 'round', fit: { leaves: 0, panel: 0.1 } }))]);
  // Keyed stones left for the wings.
  for (const s of SIDES) {
    const n = 25,
      h = (top - 0.25) / n;
    if (d < 2) stud(out, 'wall', B, s < 0 ? -WX : WX - 0.4, s < 0 ? -WX + 0.4 : WX, FOOT, top - 0.2, 0, 0.14, STONE);
    else for (const i of range(n)) if (i % 2) { const w = i % 4 === 1 ? 0.55 : 0.4; stud(out, 'wall', B, s < 0 ? -WX : WX - w, s < 0 ? -WX + w : WX, i * h, (i + 1) * h, 0, i % 4 === 1 ? 0.3 : 0.22, STONE, { bottom: true }); }
  }
  if (d) for (const [u, n] of [[-11.2, 5], [0, 5], [11.2, 5]]) stairs(out, 'rubble', B, u - 0.95, u + 0.95, 0, G, 0, n * 0.32, n, FOOTING, FOOT);
}
/** The canted sandstone bay under the first floor of an end verandah: a door between two narrow sashes. */
function bay(out, s, d) {
  const pts = [[WX, -3.5], [13.3, -3.5], [14.2, -2.4], [14.2, -0.4], [13.3, 0.7], [WX, 0.7]].map(([x, z]) => [s * x, z]);
  if (s > 0) pts.reverse();
  range(5).forEach((i) => {
    const F = wallFace(pts[i], pts[i + 1]),
      m = F.length / 2,
      hole = i === 2 ? { u: m, half: 0.59, low: G, spring: 3.35, kind: 'round' } : i % 2 ? { u: m, half: 0.28, low: G, spring: 3.4, kind: 'round', fit: { leaves: 0, deep: 0.14 } } : null;
    if (d < 2 || !hole) flat(out, 'wall', F, 0, F.length, G, 5.1, 0, SMOOTH);
    else wall(out, 'wall', F, 0, F.length, G, 5.1, [hole], SMOOTH, { steps: d === 3 ? 4 : 2 });
    if (d && hole) { doors(out, F, hole, d, hole.fit ?? {}); header(out, F, hole, d, i === 2 ? 1 : 0.7); }
  });
}

/** The hipped iron roof with its boxed eaves, cappings and two chimney stacks on the back wall. */
function roof(out, d) {
  const ring = rect(-13.13, VE - 0.42, 13.13, WZ + 0.42),
    body = rect(-WX, VE, WX, WZ),
    p = [-RX, RIDGE, MID],
    q = [RX, RIDGE, MID],
    [D, C, B, A] = ring.map(([x, z]) => [x, EAVE, z]);
  face(out, 'roof', [D, C, q, p], UP, IRONROOF);
  face(out, 'roof', [A, B, q, p], UP, IRONROOF);
  face(out, 'roof', [A, D, p], UP, IRONROOF);
  face(out, 'roof', [B, C, q], UP, IRONROOF);
  mould(out, 'paint', body, d > 1 ? [[0, 9.84], [0.32, 9.84], [0.32, 9.96], [0.35, 9.98], [0.42, 10.01], [0.45, 10.14], [0.4, 10.14]] : [[0, 9.84], [0.36, 9.84], [0.42, EAVE]], WHITE);
  if (d > 1) {
    rod(out, 'roof', [-RX, RIDGE + 0.02, MID], [RX, RIDGE + 0.02, MID], 0.1, 0.1, CAP);
    for (const [e, r] of [[A, p], [D, p], [B, q], [C, q]]) {
      rod(out, 'roof', [e[0], e[1] + 0.03, e[2]], [r[0], r[1] + 0.02, r[2]], 0.09, 0.09, CAP);
      const k = Math.SQRT1_2,
        [i, j] = [Math.sign(e[0]), Math.sign(e[2] - MID)];
      face(out, 'paint', [[-0.16, 0], [0.16, 0], [0.12, 0.14], [0, 0.22], [-0.12, 0.14]].map(([u, y]) => [e[0] + u * k * i, EAVE + y, e[2] - u * k * j]), [i, 0, j], CREAM);
    }
  }
  for (const s of SIDES) {
    const [x, z] = [s * 7.34, -4.98],
      put = (a, b, y, Y, c, slot = 'dressed') => block(out, slot, x - a, z - b, x + a, z + b, y, Y, c, { bottom: d > 1 });
    if (d === 0) { put(0.4, 0.3, 9.9, 14.35, SMOOTH); continue; }
    put(0.4, 0.3, 9.9, 11.7, STONE, 'wall');
    put(0.36, 0.27, 11.7, 13.72, SMOOTH);
    put(0.42, 0.32, 13.72, 13.84, SMOOTH);
    put(0.47, 0.37, 13.84, 13.98, SMOOTH);
    // Curved capping stones either side of the flue.
    if (d < 2) { put(0.36, 0.26, 13.98, 14.32, SMOOTH); continue; }
    for (const k of SIDES) {
      const n = d === 3 ? 6 : 3,
        arc = range(n + 1).map((i) => { const a = (Math.PI * i) / n; return [x + k * 0.23 - 0.17 * Math.cos(a), 13.98 + 0.36 * Math.sin(a)]; });
      for (const [e, dir] of [[0.3, 1], [-0.3, -1]]) face(out, 'dressed', arc.map(([u, y]) => [u, y, z + e]), [0, 0, dir], SMOOTH);
      for (const i of range(n)) face(out, 'dressed', [[...arc[i], z - 0.3], [...arc[i], z + 0.3], [...arc[i + 1], z + 0.3], [...arc[i + 1], z - 0.3]], [(arc[i][0] + arc[i + 1][0]) / 2 - (x + k * 0.23), 0.4, 0], SMOOTH);
    }
  }
}

/** Front steps with their cheeks and rail, plinths under the columns, pipes. */
function site(out, d) {
  const F = looking.front(CZ);
  const W = 2.3;
  if (d < 2) face(out, 'dressed', [[-W, 0, CZ + 1.6], [W, 0, CZ + 1.6], [W, G - 0.1, CZ], [-W, G - 0.1, CZ]], UP, STEP);
  else {
    stairs(out, 'dressed', F, -W, W, 0, G - 0.17, 0, 1.6, 4, STEP, FOOT);
    for (const s of SIDES) {
      const [a, b] = s < 0 ? [-W - 0.28, -W] : [W, W + 0.28],
        x = [a, b],
        prof = [[0, FOOT], [1.62, FOOT], [1.62, 0.12], [0.1, G - 0.02], [0, G - 0.02]];
      for (const [u, k] of [[x[0], -1], [x[1], 1]]) face(out, 'dressed', prof.map(([q, y]) => F.P(u, y, q)), [k, 0, 0], STEP);
      for (const i of [1, 2, 3]) quad4(out, 'dressed', F.P(a, prof[i][1], prof[i][0]), F.P(b, prof[i][1], prof[i][0]), F.P(b, prof[i + 1][1], prof[i + 1][0]), F.P(a, prof[i + 1][1], prof[i + 1][0]), STEP);
    }
    const rail = [[-0.15, G + 0.95], [0.05, G + 0.95], [1.35, G + 0.13], [1.35, 0.1]].map(([q, y]) => F.P(0.35, y, q));
    range(3).forEach((i) => rod(out, 'paint', rail[i], rail[i + 1], 0.024, 0.024, STEEL));
    rod(out, 'paint', F.P(0.35, G, -0.1), F.P(0.35, G + 0.95, -0.1), 0.024, 0.024, STEEL);
  }
  if (d === 0) return;
  for (const { F: S, at } of SIDE)
    at.forEach((u, i) => {
      const [a, b] = [Math.max(u - 0.4, S === SIDE[0].F ? -CX - 0.06 : at[0] - 0.4), u + 0.4];
      if (d > 1) stud(out, 'dressed', S, a, b, FOOT, G + 0.004, -0.06, 0.05, FOOTING);
      else flat(out, 'dressed', S, a, b, FOOT, G, 0.02, FOOTING);
      if (d < 3 || i + 1 >= at.length) return;
      const m = (u + at[i + 1]) / 2;
      flat(out, 'timber', S, m - 0.14, m + 0.14, 0.74, 0.8, 0.008, LOUVRE);
    });
  if (d > 1)
    for (const s of SIDES) {
      const x = s * (CX + 0.17);
      rod(out, 'paint', [x, 8.3, VE - 0.1], [x, F1 - 0.1, VE - 0.1], 0.045, 0.045, CREAM);
      rod(out, 'paint', [x, F1 - 0.1, VE - 0.1], [x, FOOT, VE - 0.1], 0.045, 0.045, CREAM);
      rod(out, 'paint', [s * (CX - 0.12), 5.4, CZ + 0.09], [s * (CX - 0.12), FOOT, CZ + 0.09], 0.04, 0.04, CREAM);
    }
}

function build(out, d) {
  walls(out, d);
  roof(out, d);
  verandah(out, d);
  for (const { F, at } of SIDE)
    at.forEach((u, i) => {
      if (d === 0) pair(out, F, u, G, T2, d);
      else { pair(out, F, u, G, T1, d); pair(out, F, u, F1, T2, d); }
      if (i + 1 >= at.length || !d) return;
      const [a, b] = [u + HALF, at[i + 1] - HALF];
      railing(out, F, a, b, d);
      louvres(out, F, a, b, d);
    });
  if (d) for (const s of SIDES) railing(out, looking.back(VE + 0.3), ...(s < 0 ? [-CX + THICK, -WX] : [WX, CX - THICK]), d);
  site(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['wall', 'rubble', 'dressed', 'roof', 'paint', 'timber', 'glass'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
