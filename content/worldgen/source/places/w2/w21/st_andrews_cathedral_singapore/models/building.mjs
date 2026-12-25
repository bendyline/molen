/**
 * St Andrew's Cathedral, Singapore, 1856-61, by Ronald MacPherson: a plastered Early English church, white from the
 * ground to the cross of its 63.1 m spire, with a slate roof, turreted transepts and a polygonal apse.
 *
 * Frame (footprint.json): origin on the axis of the nave, +Z out of the west front under the tower, +X to the
 * transept that looks at the Padang. The plan follows the mapped outline; heights come from camera positions solved
 * on four photographs against that plan and the published height of the spire.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { facade, quad4, rgb, tri, wallFace } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { alongOf, DOWN, SIDES, UP, arch, bars, block, dash, face, faces, flat, grown, headAt, lid, looking, mould, ngon, outOf, pane, pick, range, rect, shift, stairs, strip, stud, surround, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.85 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.85 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.35 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};
const WALL = rgb('efece4'),
  PALE = rgb('f6f4ee'),
  SHADE = rgb('d9d5ca'),
  DEEP = rgb('c2beb3'),
  SPIRE = rgb('eeeae1'),
  SLATE = rgb('63656b'),
  LEAD = rgb('7f8283'),
  DECK = rgb('8f9192'),
  GLASS = rgb('343b42'),
  DARK = rgb('26282b'),
  LOUVRE = rgb('b9b6ab'),
  IRON = rgb('6c6c6a'),
  OLIVE = rgb('8f8a57'),
  STONE = rgb('b7b2a6');

const ZT = 27.8, // middle of the tower
  B = 5.75, // half the tower to its corner buttresses
  NAVE = 5.6, // half the nave outside
  AISLE = 9.8, // half the church across the aisles
  EAVE = 14.1,
  RIDGE = 21.3,
  AT = 7.0, // aisle cornice
  AP = 8.6, // top of the aisle parapet
  TZ = -7.95, // middle of the transepts
  TW = 4.55, // half a transept
  TE = 8.6,
  TR = 14.9,
  PITCH = 4.19;
const BAYS = range(5).map((k) => 1.1 + PITCH * (4.5 - k)),
  PIERS = [4, 3, 2, 1].map((k) => 1.1 + PITCH * k);

// ------------------------------------------------------------------------------------------------ small parts

/** The bottom of an opening, from depth dA back to dB. */
const ledge = (out, F, line, dA, dB, color) => face(out, 'wall', [F.P(...line[0], dA), F.P(...line.at(-1), dA), F.P(...line.at(-1), dB), F.P(...line[0], dB)], UP, color);
/** A thick outline of an arch: bar tracery. */
function rib(out, F, hole, w, d0, d1, color, steps = 2) {
  const a = arch(hole, steps),
    b = arch({ ...hole, half: hole.half - w, rise: Math.max(0.05, (hole.rise ?? hole.half) - w) }, steps);
  strip(out, 'paint', F, a, b, d1, d1, color);
  strip(out, 'paint', F, b, b, d1, d0, color);
}
/** A slab along a sloping edge from [u, y] to [U, Y], `high` measured upright. */
function rake(out, slot, F, [u, y], [U, Y], high, d0, d1, color, top = color, topSlot = slot) {
  const [a, b] = u < U ? [[u, y], [U, Y]] : [[U, Y], [u, y]];
  quad4(out, slot, F.P(a[0], a[1], d1), F.P(b[0], b[1], d1), F.P(b[0], b[1] + high, d1), F.P(a[0], a[1] + high, d1), color);
  quad4(out, topSlot, F.P(a[0], a[1] + high, d1), F.P(b[0], b[1] + high, d1), F.P(b[0], b[1] + high, d0), F.P(a[0], a[1] + high, d0), top);
  quad4(out, slot, F.P(b[0], b[1], d1), F.P(a[0], a[1], d1), F.P(a[0], a[1], d0), F.P(b[0], b[1], d0), color);
}
/** A gabled head on a buttress or gate: the triangle and the two slopes that run back from it. */
function gablet(out, F, a, b, y, tip, d0, d1, color, top = color) {
  const m = (a + b) / 2;
  face(out, 'wall', [F.P(a, y, d1), F.P(b, y, d1), F.P(m, tip, d1)], outOf(F), color);
  for (const u of [a, b]) face(out, 'trim', [F.P(u, y, d1), F.P(m, tip, d1), F.P(m, tip, d0), F.P(u, y, d0)], UP, top);
}
/** A buttress in stages: rows of [y, depth] from the foot; each change of depth is a sloped weathering. */
function buttress(out, F, u, w, rows, d0, d) {
  const [a, b] = [u - w / 2, u + w / 2];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [y, p] = rows[i],
      [Y, q] = rows[i + 1],
      s = Math.min(Y - 0.1, y + (p - q) * 0);
    const foot = Math.max(y, s),
      break_ = Y - (p - q) * 1.1;
    const put = (y0, y1, e0, e1) => {
      quad4(out, 'wall', F.P(a, y0, e0), F.P(b, y0, e0), F.P(b, y1, e1), F.P(a, y1, e1), e0 === e1 ? WALL : PALE);
      for (const [u, k] of [[a, -1], [b, 1]]) face(out, 'wall', [F.P(u, y0, d0), F.P(u, y0, e0), F.P(u, y1, e1), ...(e1 > d0 + 0.01 ? [F.P(u, y1, d0)] : [])], alongOf(F, k), WALL);
    };
    if (p === q || d < 1) put(foot, Y, p, d < 1 ? q : p);
    else { put(foot, break_, p, p); put(break_, Y, p, q); }
  }
}
/** An octagonal turret: shaft with a ring of gablets and a spirelet with a cross. `strings` are moulded rings. */
function turret(out, at, { foot, neck, gab, tip, r, strings = [], panels = [], stars = [] }, d, color = WALL) {
  const n = pick(d, 4, 4, 8, 8),
    rot = Math.PI / n;
  if (d < 2) return turn(out, 'wall', at, d ? [[foot, r], [neck, r], [neck + 0.1, r * 1.12], [gab, r * 0.86], [tip, 0]] : [[foot, r], [mix2(neck, gab), r], [tip, 0]], n, color, { capTop: false, rotation: rot });
  turn(out, 'wall', at, [[foot, r], [neck, r], [neck + 0.35, r * 1.13]], n, color, { capTop: false, rotation: rot });
  turn(out, 'wall', at, [[neck + 0.35, r * 0.96], [gab, r * 0.8], [tip, 0.07]], n, PALE, { rotation: rot });
  const ring = ngon(at, r * 1.13, 8, rot);
  for (const F of faces(ring)) gablet(out, F, 0, F.length, neck + 0.35, gab, -r * 0.3, 0, color, PALE);
  for (const [y, h, e] of strings) mould(out, 'trim', ngon(at, r, 8, rot), d === 3 ? [[0, y - h / 2], [e, y - h / 4], [e, y + h / 4], [0, y + h / 2]] : [[0, y - h / 2], [e, y], [0, y + h / 2]], PALE);
  if (d === 3) {
    turn(out, 'trim', at, [[tip - 0.12, 0.08], [tip, 0.2], [tip + 0.12, 0.08]], 6, STONE);
    cross(out, facade(at, [0, 1]), 0, tip + 0.1, 0.9, 0, STONE);
    for (const F of faces(ngon(at, r, 8, rot))) {
      for (const [y, Y] of panels) {
        const l = arch({ u: F.length / 2, half: F.length * 0.3, low: y, spring: Y - F.length * 0.45, rise: F.length * 0.45 }, 2);
        pane(out, 'paint', F, l, 0.012, SHADE);
      }
      for (const y of stars) for (const s of SIDES) dash(out, 'paint', F, [F.length / 2 - 0.17 * s, y - 0.3], [F.length / 2 + 0.17 * s, y + 0.3], 0.035, 0.02, PALE);
    }
  } else turn(out, 'trim', at, [[tip - 0.1, 0.12], [tip + 0.9, 0.04]], 4, STONE);
}
/** A flat ring, or a disc when it has no hole, on a facade. */
function circlet(out, F, u, y, R, r, d, color, n = 8) {
  const at = (i, q) => [u + Math.cos((i / n) * Math.PI * 2) * q, y + Math.sin((i / n) * Math.PI * 2) * q];
  if (r === 0) return pane(out, 'paint', F, range(n).map((i) => at(-i, R)), d, color);
  for (const i of range(n)) quad4(out, 'paint', F.P(...at(i, R), d), F.P(...at(i + 1, R), d), F.P(...at(i + 1, r), d), F.P(...at(i, r), d), color);
}
const mix2 = (a, b) => (a + b) / 2;
/** A cross with short arms on a facade's plane. */
function cross(out, F, u, y, h, d, color) {
  stud(out, 'trim', F, u - h * 0.07, u + h * 0.07, y, y + h, d - 0.06, d + 0.06, color);
  stud(out, 'trim', F, u - h * 0.3, u + h * 0.3, y + h * 0.55, y + h * 0.7, d - 0.06, d + 0.06, color, { bottom: true });
}
/** A window of lancet lights under a pierced head, set in a splayed reveal. `hole` is the outer arch. */
function traceried(out, F, hole, { inner = 0.72, deep = 0.5, lights = 3, sill = 0.25, louvre = false, hood = true }, d) {
  const glass = louvre ? LOUVRE : GLASS;
  if (d < 2) return pane(out, 'glass', F, arch({ ...hole, half: hole.half * (d ? 0.85 : 0.8) }, 1), 0.05, louvre ? DEEP : GLASS);
  const steps = d === 3 ? 4 : 2,
    small = { ...hole, half: hole.half * inner, low: hole.low + sill, rise: hole.rise * (inner + 0.06) },
    [a, b] = [arch(hole, steps), arch(small, steps)];
  // The splay, its sloping sill, then the light behind.
  strip(out, 'wall', F, a, b, 0, -deep, PALE);
  face(out, 'wall', [F.P(...a[0], 0), F.P(...a.at(-1), 0), F.P(...b.at(-1), -deep), F.P(...b[0], -deep)], UP, PALE);
  const back = -deep - (d === 3 ? 0.16 : 0.02);
  if (d === 3) { strip(out, 'wall', F, b, b, -deep, back, SHADE); ledge(out, F, b, -deep, back, PALE); }
  pane(out, 'glass', F, b, back, glass);
  const w = d === 3 ? 0.09 : 0.1,
    step = (small.half * 2) / lights,
    y = small.spring;
  if (d === 3 && louvre) for (const i of range(9)) flat(out, 'paint', F, u0(small), u1(small), small.low + 0.2 + ((y - small.low - 0.4) * i) / 9, small.low + 0.26 + ((y - small.low - 0.4) * i) / 9, back + 0.01, DEEP);
  bars(out, 'paint', F, b, range(lights - 1).map((i) => small.u - small.half + step * (i + 1)), d === 3 ? (louvre ? [] : [(small.low + y) / 2]) : [], w, back, back + 0.1, PALE);
  if (d === 3) {
    for (const i of range(lights)) rib(out, F, { u: small.u - small.half + step * (i + 0.5), half: step / 2, low: y - 0.02, spring: y, rise: step * 0.7 }, 0.06, back, back + 0.1, PALE);
    const c = y + small.rise * 0.52,
      r = Math.min(step * 0.62, small.half * 0.42);
    circlet(out, F, small.u, c, r, r * 0.72, back + 0.1, PALE);
    if (louvre) circlet(out, F, small.u, c, r * 0.72, 0, back + 0.02, DARK);
  }
  if (hood) surround(out, 'trim', F, { ...hole, low: hole.spring - 0.05 }, 0.13, 0.12, PALE, steps, { edge: 1 });
}
const u0 = (h) => h.u - h.half,
  u1 = (h) => h.u + h.half;

// ------------------------------------------------------------------------------------------------ tower and spire

const side = (i, half) => { const [nx, nz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][i]; return facade([nx * half, ZT + nz * half], [nz, -nx]); };

function tower(out, d) {
  const L1 = 8.5, // ledge over the porch
    L2 = 19.7, // ledge under the bells
    L3 = 25.6, // cornice
    IN = 5.35;
  for (const i of range(4)) {
    const rear = i === 2,
      flank = i % 2 === 1,
      F = side(i, B),
      G = side(i, IN),
      low = rear ? 8 : -1.2;
    // Porch, open on three sides.
    const door = { u: 0, half: 2.55, low: 0.05, spring: 3.5, rise: 3.5 };
    if (!rear) {
      wall(out, 'wall', F, -B, B, low, L1, d ? [door] : [], WALL, { steps: pick(d, 1, 1, 3, 6) });
      if (d === 0) pane(out, 'glass', F, arch(door, 1), 0.06, DARK);
      else if (d === 1) pane(out, 'glass', F, arch(door, 1), -0.04, DARK);
      else {
        const s = d === 3 ? 6 : 3,
          l = arch(door, s),
          back = facade(F.P(0, 0, -1.3).filter((_, k) => k !== 1), F.along.map((v) => -v));
        const thin = { ...door, half: 2.2, rise: 3.1 };
        strip(out, 'wall', F, l, arch(thin, s), 0, -0.6, PALE);
        strip(out, 'wall', F, arch(thin, s), arch(thin, s), -0.6, -1.3, SHADE);
        wall(out, 'wall', back, -B + 1.3, B - 1.3, 0.05, 8, [thin], SHADE, { steps: s });
        surround(out, 'trim', F, door, 0.22, 0.14, PALE, s);
        for (const e of SIDES) stud(out, 'trim', F, Math.min(e * 2.55, e * 2.85), Math.max(e * 2.55, e * 2.85), 3.3, 3.55, 0, 0.18, PALE, { bottom: true });
      }
    } else if (d > 1) {
      const W = facade([0, ZT - B + 1.3], [1, 0]), // meets the flanks at the corners of the porch
        gate = { u: 0, half: 1.5, low: 0.05, spring: 2.8, rise: 2.2 };
      wall(out, 'wall', W, -B + 1.3, B - 1.3, 0.05, 8, [gate], SHADE, { steps: 3 });
      strip(out, 'wall', W, arch(gate, 3), arch(gate, 3), 0, -0.3, PALE);
      pane(out, 'glass', W, arch(gate, 3), -0.3, rgb('5a4433'));
    }
    // Stage of the tall lancets between corner buttresses.
    const Y1 = d > 1 ? L1 : L1,
      field = 3.45;
    const openings = rear ? [] : flank ? SIDES.map((e) => ({ u: e * 1.72, half: 1.42, low: 8.9, spring: 13.6, rise: 2.9 })) : [-1, 0, 1].map((k) => ({ u: k * 2.16, half: 0.98, low: 8.9, spring: 13.4, rise: 2.1 }));
    const y0 = rear ? 13.5 : Y1;
    wall(out, 'wall', G, -field, field, y0, L2, d > 1 ? openings : [], WALL, { steps: d === 3 ? 4 : 2 });
    for (const o of openings) {
      if (flank || d < 2) traceried(out, G, o, { inner: 0.62, deep: 0.8, lights: 2, sill: 0.1, louvre: true }, d);
      else {
        const l = arch(o, d === 3 ? 4 : 2);
        strip(out, 'wall', G, l, l, 0, -0.9, PALE);
        ledge(out, G, l, 0, -0.9, PALE);
        pane(out, 'wall', G, l, -0.9, SHADE);
        if (d === 3) pane(out, 'glass', G, arch({ u: o.u, half: 0.42, low: 9.6, spring: 13.2, rise: 0.8 }, 3), -0.88, LOUVRE);
        surround(out, 'trim', G, { ...o, low: 13.35 }, 0.13, 0.13, PALE, 3);
        for (const e of SIDES) stud(out, 'trim', G, o.u + e * 1.08 - 0.16, o.u + e * 1.08 + 0.16, 13.0, 13.35, 0, 0.2, PALE, { bottom: true });
      }
    }
    for (const e of SIDES) {
      const [a, b] = e < 0 ? [-B, -field] : [field, B];
      stud(out, 'wall', F, a, b, y0, L2, IN - B, 0, WALL, { top: false });
      gablet(out, F, a, b, L2, 21.6, -1.6, 0, WALL, PALE);
      if (d === 3) {
        const m = (a + b) / 2;
        for (const q of SIDES) pane(out, 'paint', F, arch({ u: m + q * 0.45, half: 0.27, low: 16.8, spring: 18.1, rise: 0.45 }, 2), 0.012, SHADE);
        circlet(out, F, m, 19.03, 0.42, 0.32, 0.04, PALE);
        circlet(out, F, m, 19.03, 0.16, 0.0, 0.03, DEEP);
        rake(out, 'trim', F, [a, L2 - 0.12], [m, 21.5], 0.16, 0, 0.09, PALE);
        rake(out, 'trim', F, [b, L2 - 0.12], [m, 21.5], 0.16, 0, 0.09, PALE);
      }
    }
    // Hanging arcade and pierced band under the bell stage.
    if (d > 1) {
      const H = shift(G, 0.24),
        n = 7,
        w = (field * 2) / n;
      if (d === 3 && !rear) {
        const heads = range(n).map((k) => ({ u: -field + w * (k + 0.5), half: w * 0.36, low: 17.2, spring: 17.9, rise: 0.62 }));
        wall(out, 'wall', H, -field, field, 17.2, L2, heads, PALE, { steps: 2 });
        for (const h of heads) strip(out, 'wall', H, arch(h, 2), arch(h, 2), 0, -0.24, SHADE);
        for (const k of range(n)) circlet(out, H, -field + w * (k + 0.5), 19.15, 0.22, 0, 0.012, DEEP);
      } else stud(out, 'wall', G, -field, field, 17.7, L2, 0, 0.24, PALE, { bottom: true, top: false });
      stud(out, 'trim', G, -field, field, L2 - 0.12, L2 + 0.1, 0, 0.4, PALE, { bottom: true });
    }
    // Bell stage.
    const K = side(i, 4.9),
      bells = [-1, 0, 1].map((k) => (k ? { u: k * 2.12, half: 0.68, low: L2 + 0.55, spring: 21.9, rise: 1.05 } : { u: 0, half: 0.88, low: L2 + 0.55, spring: 22.3, rise: 1.35 }));
    wall(out, 'wall', K, -4.9, 4.9, L2, L3, d > 1 ? bells : [], WALL, { steps: d === 3 ? 3 : 2 });
    for (const o of bells) {
      if (d < 2) { pane(out, 'glass', K, arch(o, 1), 0.05, DEEP); continue; }
      const l = arch(o, d === 3 ? 3 : 2);
      strip(out, 'wall', K, l, l, 0, -0.9, SHADE);
      pane(out, 'wall', K, l, -0.9, SHADE);
      face(out, 'wall', [K.P(o.u - o.half, o.low, 0), K.P(o.u + o.half, o.low, 0), K.P(o.u + o.half, o.low, -0.9), K.P(o.u - o.half, o.low, -0.9)], UP, PALE);
      if (d === 3) {
        pane(out, 'glass', K, arch({ u: o.u, half: o.half * 0.5, low: o.low + 0.2, spring: o.spring - 0.2, rise: 0.7 }, 2), -0.88, IRON);
        surround(out, 'trim', K, { ...o, low: o.spring - 0.05 }, 0.12, 0.1, PALE, 3);
        if (o.u) for (const e of SIDES) rake(out, 'trim', K, [o.u + e * 1.0, 23.1], [o.u, 24.0], 0.13, 0, 0.1, PALE);
      }
    }
    if (d === 3) {
      const n = 11,
        w = 7.9 / n,
        J = shift(K, 0.2),
        heads = range(n).map((k) => ({ u: -3.95 + w * (k + 0.5), half: w * 0.34, low: 24.25, spring: 24.55, rise: 0.36 }));
      wall(out, 'wall', J, -3.95, 3.95, 24.25, 25.2, heads, PALE, { steps: 1 });
      for (const h of heads) strip(out, 'wall', J, arch(h, 1), arch(h, 1), 0, -0.2, SHADE);
    } else if (d === 2) stud(out, 'wall', K, -3.95, 3.95, 24.45, 25.2, 0, 0.2, SHADE, { bottom: true });
    // Pierced parapet with a gablet in the middle and a pinnacle either side.
    const Q = side(i, 4.72);
    if (d === 3) {
      const R = facade(Q.P(0, 0, -0.25).filter((_, k) => k !== 1), Q.along.map((v) => -v)),
        slots = SIDES.flatMap((e) => [1.2, 1.62, 2.04].map((u) => ({ u: e * u, half: 0.12, low: L3 + 0.45, spring: 27.05, rise: 0.22 })));
      const mid = { u: 0, half: 0.2, low: L3 + 0.6, spring: 27.1, rise: 0.45 };
      wall(out, 'wall', Q, -4.2, 4.2, L3, 27.75, slots.concat(mid), WALL, { steps: 1 });
      wall(out, 'wall', R, -4.2, 4.2, L3, 27.75, slots.concat(mid), SHADE, { steps: 1 });
      for (const h of slots.concat(mid)) { strip(out, 'wall', Q, arch(h, 1), arch(h, 1), 0, -0.25, SHADE); ledge(out, Q, arch(h, 1), 0, -0.25, SHADE); }
      stud(out, 'trim', Q, -4.2, 4.2, 27.7, 27.9, -0.32, 0.08, PALE, { bottom: true });
    } else if (d === 2) stud(out, 'wall', Q, -4.2, 4.2, L3, 27.9, -0.25, 0, WALL);
    else flat(out, 'wall', Q, -4.6, 4.6, L3, 27.8, 0, WALL);
    if (d > 0) {
      const V = shift(Q, 0.1);
      gablet(out, V, -0.75, 0.75, 27.9, 30, -0.4, 0, WALL, PALE);
      if (d > 1) {
        stud(out, 'wall', V, -0.75, 0.75, L3 + (d === 3 ? 2.0 : 0), 27.9, -0.1, 0, WALL, { top: false });
        face(out, 'wall', [V.P(-0.75, 27.9, -0.4), V.P(0.75, 27.9, -0.4), V.P(0, 30, -0.4)], outOf(V, -1), WALL);
      }
      for (const e of SIDES) turret(out, Q.P(e * 2.75, 0, 0.05).filter((_, k) => k !== 1), { foot: L3, neck: d > 1 ? 28.9 : 29.2, gab: 30.2, tip: 32.4, r: 0.46, strings: d === 3 ? [[26, 0.24, 0.1]] : [] }, d === 1 ? 0 : Math.min(d, 2));
    }
    if (d > 1) {
      stud(out, 'trim', side(i, B + 0.2), -B - 0.2, B + 0.2, L1 - 0.28, L1, -1.2, 0.25, LEAD, { bottom: true });
      if (d === 3 && !rear) for (const k of range(20)) stud(out, 'trim', F, -5.3 + k * 0.545, -5.12 + k * 0.545, L1 - 0.75, L1 - 0.28, 0, 0.24, PALE, { bottom: true });
    }
  }
  const sq = (h) => rect(-h, ZT - h, h, ZT + h);
  mould(out, 'trim', sq(4.9), d > 1 ? [[0.2, L3 - 0.4], [0.35, L3 - 0.28], [0.35, L3 - 0.12], [0.1, L3]] : [[0, L3 - 0.4], [0.25, L3]], PALE);
  lid(out, 'lead', sq(5.0), L3, DECK);
  // The walk behind the ledge at the foot of the bell stage.
  lid(out, 'trim', sq(B), L2, PALE);
  if (d > 1) {
    lid(out, 'base', sq(B - 0.02), 0.05, STONE);
    face(out, 'wall', [[-B + 1, 8, ZT - B + 0.4], [B - 1, 8, ZT - B + 0.4], [B - 1, 8, ZT + B - 1], [-B + 1, 8, ZT + B - 1]], DOWN, SHADE);
  } else mould(out, 'trim', sq(B), [[0, L1 - 0.3], [0.2, L1]], LEAD);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const at = [x * 4.85, ZT + z * 4.85];
    turret(out, at, { foot: d > 1 ? 20.4 : 20, neck: 29.4, gab: 31.2, tip: 34.4, r: 1.02, strings: d > 1 ? [[L3 - 0.1, 0.5, 0.16], ...(d === 3 ? [[24.9, 0.24, 0.1]] : [])] : [], panels: [[22.6, 24.6], [27.0, 29.3]] }, d);
    // Diagonal buttresses on the front, clasping ones at the rear.
    if (z > 0) {
      const D = facade([x * B, ZT + B], [0.7071, -0.7071 * x]);
      if (d) {
        const W = 1.7,
          p = d === 1 ? 0 : 0;
        for (const [y, Y, e, q] of [[-1.2, 9.6, 2.2, 11.4], [9.6, 14.4, 1.35, 16.2]]) {
          stud(out, 'wall', D, -W / 2, W / 2, y, Y, -0.9, e + p, WALL, { top: false });
          gablet(out, D, -W / 2, W / 2, Y, q, -0.9, e + p, WALL, PALE);
          if (d === 3) pane(out, 'paint', D, arch({ u: 0, half: 0.42, low: Y - 1.7, spring: Y - 0.3, rise: 0.8 }, 2), e + 0.012, SHADE);
        }
      } else stud(out, 'wall', D, -0.8, 0.8, -1.2, 14.5, -0.9, 1.6, WALL);
    } else buttress(out, x < 0 ? looking.left(-B) : looking.right(B), x < 0 ? ZT - B + 0.9 : -(ZT - B + 0.9), 1.8, d ? [[-1.2, 1.3], [9.4, 1.0], [15.9, 0]] : [[-1.2, 1.5], [17.5, 0]], 0, d);
  }
  // Spire.
  const oct = (h) => h / Math.cos(Math.PI / 8),
    rows = [[L3, 3.5], [39, 2.72], [48.3, 1.55], [58.1, 0.3]].map(([y, h]) => [y, oct(h)]);
  turn(out, 'wall', [0, ZT], rows, d ? 8 : 4, SPIRE, { capTop: false, rotation: d ? Math.PI / 8 : Math.PI / 4 });
  if (d) for (const [y, h] of [[39, 2.72], [48.3, 1.55]]) mould(out, 'trim', ngon([0, ZT], oct(h), 8, Math.PI / 8), d > 1 ? [[0.02, y - 0.3], [0.14, y - 0.12], [0.14, y + 0.12], [-0.06, y + 0.3]] : [[0.04, y - 0.3], [0.1, y + 0.2]], DEEP);
  if (d === 3) for (const [k, F] of faces(ngon([0, ZT], oct(3.5), 8, Math.PI / 8)).entries()) if (k % 2) { const m = F.length / 2; flat(out, 'glass', F, m - 0.2, m + 0.2, 44, 44.6, -1.4, DARK); }
  turn(out, 'trim', [0, ZT], d === 3 ? [[58, 0.34], [58.3, 0.5], [58.6, 0.3], [58.9, 0.1], [61, 0.06]] : [[57.9, 0.4], [58.5, 0.4], [61, 0.05]], d > 1 ? 8 : 3, IRON);
  if (d) cross(out, facade([0, ZT], [1, 0]), 0, 60.4, 2.7, 0, IRON);
}

// ------------------------------------------------------------------------------------------------ nave, aisles, chancel

/** Roof height over x. */
const roofAt = (x) => RIDGE - ((RIDGE - EAVE) * Math.abs(x)) / (NAVE + 0.3);

function nave(out, d) {
  const z0 = -26.4,
    z1 = ZT - B + 0.1;
  for (const s of SIDES) {
    const F = s < 0 ? looking.left(-NAVE) : looking.right(NAVE),
      U = (z) => (s < 0 ? z : -z),
      [a, b] = s < 0 ? [z0, z1] : [-z1, -z0];
    const zs = [...BAYS, -1, -14.7].concat(-23),
      light = (z) => (z === -23 ? { u: U(z), half: 1.6, low: 9.2, spring: 11, rise: 1.9 } : { u: U(z), half: 1.15, low: 8.95, spring: 11, rise: 1.65 });
    wall(out, 'wall', F, a, b, d > 1 ? 7.8 : AP - 1, EAVE, d > 1 ? zs.map(light) : [], WALL, { steps: d === 3 ? 4 : 2 });
    for (const z of zs) traceried(out, F, light(z), { inner: 0.7, deep: 0.42 }, d);
    face(out, 'slate', [[s * (NAVE + 0.3), EAVE, z0], [s * (NAVE + 0.3), EAVE, z1], [0, RIDGE, z1], [0, RIDGE, z0]], UP, SLATE);
    if (d > 1) {
      stud(out, 'trim', F, a, b, EAVE - 0.45, EAVE - 0.02, 0, 0.3, PALE, { bottom: true });
      for (const z of [...PIERS, 1.1, -17.2]) {
        const u = U(z);
        if (d === 3) {
          stud(out, 'trim', F, u - 0.24, u + 0.24, 12.3, 13.0, 0, 0.22, PALE, { bottom: true, top: false });
          gablet(out, F, u - 0.24, u + 0.24, 13.0, 13.55, 0, 0.22, PALE);
          stud(out, 'trim', F, u - 1.95, u - 1.85, 8.5, EAVE - 0.4, 0, 0.1, SHADE);
        } else flat(out, 'trim', F, u - 0.22, u + 0.22, 12.3, 13.4, 0.03, PALE);
      }
    }
  }
  if (d > 1) stud(out, 'lead', facade([-0.22, 0], [1, 0]), 0, 0.44, RIDGE - 0.12, RIDGE + 0.1, z0, z1, LEAD);
  // Two coped gables: one east of the crossing, one at the end of the chancel.
  for (const [z, Z] of [[-20.9, -19.2], [-27.3, -25.6]]) {
    const F = looking.front(Z),
      R = looking.back(z),
      w = NAVE + 0.55,
      top = (x) => roofAt(x) + 0.95;
    for (const [G, end] of [[F, false], [R, z < -25]]) {
      const low = end ? -1.2 : 13.6;
      if (end) {
        face(out, 'wall', [G.P(-NAVE, low, 0), G.P(NAVE, low, 0), G.P(NAVE, 13.6, 0), G.P(-NAVE, 13.6, 0)], outOf(G), WALL);
        // The side walls go on under the gable from the last window to its end.
        for (const s of SIDES) face(out, 'wall', [[s * NAVE, 7.8, z], [s * NAVE, 7.8, -26.4], [s * NAVE, 13.6, -26.4], [s * NAVE, 13.6, z]], [s, 0, 0], WALL);
      }
      face(out, 'wall', [G.P(-w, 13.6, 0), G.P(w, 13.6, 0), G.P(w, top(w), 0), G.P(0, top(0), 0), G.P(-w, top(w), 0)], outOf(G), WALL);
    }
    for (const s of SIDES) {
      face(out, 'lead', [[s * w, top(w), z], [s * w, top(w), Z], [0, top(0), Z], [0, top(0), z]], UP, LEAD);
      face(out, 'wall', [[s * w, 13.6, z], [s * w, 13.6, Z], [s * w, top(w), Z], [s * w, top(w), z]], [s, 0, 0], WALL);
      if (d > 1) face(out, 'wall', [[s * w, 13.6, z], [s * w, 13.6, Z], [s * (NAVE - 0.1), 13.6, Z], [s * (NAVE - 0.1), 13.6, z]], DOWN, SHADE);
    }
    if (d) { block(out, 'trim', -0.45, z + 0.3, 0.45, Z - 0.3, top(0) - 0.4, top(0) + 0.15, PALE); cross(out, facade([0, (z + Z) / 2], [0, 1]), 0, top(0) + 0.1, 1.2, 0, STONE); }
  }
}

/** A lean-to: outer wall, parapet and lead roof, between two z on one side. */
function aisle(out, s, z0, z1, d, { windows = [], buttresses = [], porch } = {}) {
  const F = s < 0 ? looking.left(-AISLE) : looking.right(AISLE),
    U = (z) => (s < 0 ? z : -z),
    [a, b] = s < 0 ? [z0, z1] : [-z1, -z0];
  const holes = windows.map((z) => ({ u: U(z), half: 1.42, low: 1.9, spring: 4.4, rise: 1.9 }));
  if (porch !== undefined) holes.push({ u: U(porch), half: 1.65, low: 0.1, spring: 3.1, rise: 2.5 });
  wall(out, 'wall', F, a, b, -1.2, d > 1 ? AT : AP, d > 1 ? holes : [], WALL, { steps: d === 3 ? 4 : 2 });
  for (const h of holes) {
    if (h.half === 1.65) {
      if (d < 2) { pane(out, 'glass', F, arch(h, 1), 0.05, DEEP); continue; }
      const l = arch(h, d === 3 ? 4 : 2),
        door = { u: h.u, half: 0.75, low: 0.4, spring: 2.6, rise: 0.95 };
      strip(out, 'wall', F, l, l, 0, -1.1, PALE);
      wall(out, 'wall', shift(F, -1.1), h.u - 1.7, h.u + 1.7, 0.1, 5.7, [door], WALL, { steps: 3 });
      pane(out, 'paint', shift(F, -1.35), arch(door, 3), 0, SHADE);
      strip(out, 'wall', shift(F, -1.1), arch(door, 3), arch(door, 3), 0, -0.25, PALE);
      ledge(out, shift(F, -1.1), arch(door, 3), 0, -0.25, STONE);
      face(out, 'base', [F.P(h.u - 1.65, 0.12, 0), F.P(h.u + 1.65, 0.12, 0), F.P(h.u + 1.65, 0.12, -1.1), F.P(h.u - 1.65, 0.12, -1.1)], UP, STONE);
      surround(out, 'trim', F, h, 0.16, 0.14, PALE, d === 3 ? 4 : 2);
      for (const e of SIDES) rake(out, 'trim', F, [h.u + e * 2.05, 4.6], [h.u, 7.1], 0.24, 0, 0.3, PALE);
      stairs(out, 'base', F, h.u - 1.2, h.u + 1.2, -0.05, 0.12, 0, 0.7, 2, rgb('8a5b4a'), -0.6);
    } else traceried(out, F, h, { inner: 0.74, deep: 0.45 }, d);
  }
  for (const z of buttresses) buttress(out, F, U(z), 0.95, d ? [[-1.2, 1.65], [2.6, 1.05], [5.3, 0.65], [6.8, 0]] : [[-1.2, 1.5], [7.6, 0]], 0, d);
  // The parapet is a blind arcade under a coping.
  if (d > 1) {
    stud(out, 'trim', F, a, b, AT - 0.12, AT + 0.14, 0, 0.26, PALE, { bottom: true });
    flat(out, 'wall', F, a, b, AT + 0.14, AP - 0.2, 0, d === 3 ? SHADE : rgb('dfdbd1'));
    stud(out, 'trim', F, a, b, AP - 0.2, AP, -0.3, 0.18, LEAD, { bottom: true });
    if (d === 3) {
      const n = Math.round((b - a) / 0.52),
        w = (b - a) / n;
      for (const i of range(n + 1)) stud(out, 'paint', F, Math.max(a, a + w * i - 0.1), Math.min(b, a + w * i + 0.1), AT + 0.14, AP - 0.2, 0, 0.09, PALE, { top: false });
    }
    flat(out, 'wall', facade(F.P(0, 0, -0.3).filter((_, k) => k !== 1), F.along.map((v) => -v)), -b, -a, AP - 1, AP, 0, SHADE);
  }
  face(out, 'lead', [[s * (AISLE - 0.05), d > 1 ? AP - 0.9 : AP - 0.02, z0], [s * (AISLE - 0.05), d > 1 ? AP - 0.9 : AP - 0.02, z1], [s * NAVE, 8.8, z1], [s * NAVE, 8.8, z0]], UP, DECK);
}
/** The aisle roof goes on past the rooms in the corners to the transept, and the transept's wall over it. */
function valley(out, s, d) {
  const low = d > 1 ? AP - 0.9 : AP - 0.02;
  for (const [z0, z1, z, e] of [[TZ + TW, 1.1, TZ + TW, 1], [-17.95, TZ - TW, TZ - TW, -1]]) {
    face(out, 'lead', [[s * AISLE, low, z0], [s * AISLE, low, z1], [s * NAVE, 8.8, z1], [s * NAVE, 8.8, z0]], UP, DECK);
    face(out, 'wall', [[s * NAVE, 7.6, z], [s * AISLE, 7.6, z], [s * AISLE, 8.9, z], [s * NAVE, 8.9, z]], [0, 0, e], WALL);
  }
}
/** An end wall of an aisle, raked from the nave down to the parapet. */
function aisleEnd(out, s, z, look, d) {
  const F = look > 0 ? looking.front(z) : looking.back(z),
    u = (x) => (look > 0 ? x : -x);
  face(out, 'wall', [F.P(u(s * NAVE), -1.2, 0), F.P(u(s * AISLE), -1.2, 0), F.P(u(s * AISLE), AP, 0), F.P(u(s * NAVE), 11.6, 0)], outOf(F), WALL);
  if (d) {
    const G = look > 0 ? looking.back(z - 0.7) : looking.front(z + 0.7),
      v = (x) => (look > 0 ? -x : x);
    face(out, 'wall', [G.P(v(s * NAVE), 7.6, 0), G.P(v(s * AISLE), 7.6, 0), G.P(v(s * AISLE), AP, 0), G.P(v(s * NAVE), 11.6, 0)], outOf(G), WALL);
    face(out, 'trim', [F.P(u(s * NAVE), 11.6, 0), F.P(u(s * AISLE), AP, 0), F.P(u(s * AISLE), AP, -0.7), F.P(u(s * NAVE), 11.6, -0.7)], UP, PALE);
  }
}
const pinnacle = (out, at, d, foot = AP) => {
  if (d > 1) block(out, 'wall', at[0] - 0.75, at[1] - 0.75, at[0] + 0.75, at[1] + 0.75, AP - 1, foot + 0.9, WALL);
  turret(out, at, { foot: foot + (d > 1 ? 0.9 : 0), neck: 12.0, gab: 12.7, tip: 15.4, r: 0.52, strings: d > 1 ? [[foot + 1.05, 0.3, 0.12], [12.1, 0.24, 0.12]] : [], panels: [[10.2, 11.8]] }, d);
};
/** A flying buttress: a lead-topped wing on a half arch from the chancel wall to a pinnacle. */
function flyer(out, s, z, d) {
  const n = d === 3 ? 6 : 3,
    [x0, x1] = [NAVE - 0.05, AISLE - 0.5],
    top = (t) => 13.2 - 2.9 * t,
    low = (t) => 9.4 + 2.5 * Math.sqrt(1 - t * t * 0.999);
  const P = (t, y, k) => [s * (x0 + (x1 - x0) * t), y, z + k * 0.6];
  for (const i of range(n)) {
    const [t, T] = [i / n, (i + 1) / n];
    for (const k of SIDES) face(out, 'wall', [P(t, Math.min(low(t), top(t) - 0.3), k), P(T, Math.min(low(T), top(T) - 0.3), k), P(T, top(T), k), P(t, top(t), k)], [0, 0, k], WALL);
    face(out, 'wall', [P(t, Math.min(low(t), top(t) - 0.3), 1), P(T, Math.min(low(T), top(T) - 0.3), 1), P(T, Math.min(low(T), top(T) - 0.3), -1), P(t, Math.min(low(t), top(t) - 0.3), -1)], DOWN, SHADE);
  }
  const e = 1.25;
  face(out, 'lead', [P(0, top(0) + 0.06, e), P(1, top(1) + 0.06, e), P(1, top(1) + 0.06, -e), P(0, top(0) + 0.06, -e)], UP, LEAD);
}

function apse(out, d) {
  const ring = [[-4.6, -27], [-4.6, -31.9], [-1.9, -34.6], [1.9, -34.6], [4.6, -31.9], [4.6, -27]],
    H = 13.1;
  const walls = [0, 1, 2, 3, 4].map((i) => wallFace(ring[i], ring[i + 1]));
  // The ring runs round the east end with its outside on the normal side only when turned.
  const outward_ = walls[2].normal[1] < 0 ? walls : [0, 1, 2, 3, 4].map((i) => wallFace(ring[i + 1], ring[i]));
  outward_.forEach((F, i) => {
    const u = F.length / 2 + (i === 0 || i === 4 ? (F.P(0, 0, 0)[2] > F.P(F.length, 0, 0)[2] ? 0.35 : -0.35) : 0),
      hole = { u, half: 1.12, low: 2.7, spring: 9.3, rise: 1.9 };
    wall(out, 'wall', F, 0, F.length, -1.2, H - 0.6, d > 1 ? [hole] : [], WALL, { steps: d === 3 ? 4 : 2 });
    traceried(out, F, hole, { inner: 0.72, deep: 0.45, lights: 2 }, d);
    if (d === 3) for (const y of [4.4, 5.9, 7.4]) flat(out, 'paint', F, u - 0.8, u + 0.8, y, y + 0.07, -0.5, PALE);
  });
  const open = d > 1 ? [[0, H - 0.7], [0.18, H - 0.55], [0.18, H - 0.3], [0.42, H - 0.1], [0.42, H]] : [[0, H - 0.6], [0.3, H]];
  mould(out, 'trim', ring.slice().reverse(), open, PALE, { closed: false });
  const out_ = ring.map(([x, z]) => [x * 1.09, z < -33 ? z - 0.42 : z - (z < -30 ? 0.18 : 0)]);
  for (let i = 0; i < 5; i++) face(out, 'lead', [[out_[i][0], H, out_[i][1]], [out_[i + 1][0], H, out_[i + 1][1]], [0, 15.7, -27.4]], UP, rgb('d3d0c8'));
  if (d) {
    for (const i of [1, 2, 3, 4]) {
      const [x, z] = ring[i],
        c = [x, z + 30],
        l = Math.hypot(...c),
        n = [c[0] / l, c[1] / l];
      buttress(out, facade([x, z], [n[1], -n[0]]), 0, 0.95, [[-1.2, 1.5], [2.8, 1.15], [7.6, 0.75], [11.6, 0.1]], -0.3, d);
    }
    cross(out, facade([0, -27.6], [0, 1]), 0, 15.5, 0.9, 0, STONE);
  }
}

// ------------------------------------------------------------------------------------------------ transepts

function transept(out, s, d) {
  const X = s < 0 ? 32.1 : 30.0,
    F = s < 0 ? looking.left(-X) : looking.right(X),
    c = s < 0 ? TZ : -TZ,
    w = 4.2,
    tip = 15.6,
    slope = (tip - 9) / w,
    k = 2.35,
    yk = tip - slope * k;
  const great = { u: c, half: 2.05, low: 3.75, spring: 7.9, rise: 3.5 },
    cellar = { u: c, half: 1.75, low: 0.9, spring: 2.4, kind: 'flat' };
  wall(out, 'wall', F, c - k, c + k, -1.2, yk, d > 1 ? [great, cellar] : [], WALL, { steps: d === 3 ? 6 : 3 });
  face(out, 'wall', [F.P(c - k, yk, 0), F.P(c + k, yk, 0), F.P(c, tip, 0)], outOf(F), WALL);
  for (const e of SIDES) face(out, 'wall', [F.P(c + e * k, -1.2, 0), F.P(c + e * w, -1.2, 0), F.P(c + e * w, 9, 0), F.P(c + e * k, yk, 0)], outOf(F), WALL);
  if (d > 1) {
    traceried(out, F, great, { inner: 0.86, deep: 0.45, lights: 6, sill: 0.15 }, d);
    const g = arch(cellar);
    strip(out, 'wall', F, g, g, 0, -0.2, SHADE);
    ledge(out, F, g, 0, -0.2, PALE);
    pane(out, 'glass', F, g, -0.2, GLASS, 'flat');
    if (d === 3) {
      bars(out, 'paint', F, g, range(7).map((i) => c - 1.75 + 0.4375 * (i + 1)), [1.27, 1.65, 2.03], 0.05, -0.2, -0.14, PALE);
      stud(out, 'trim', F, c - 2.1, c + 2.1, 3.5, 3.7, 0, 0.14, PALE, { bottom: true });
      // Arms of the diocese over the window.
      circlet(out, F, c, 12.75, 0.62, 0, 0.09, SHADE);
      stud(out, 'trim', F, c - 0.7, c + 0.7, 11.95, 12.12, 0, 0.16, SHADE, { bottom: true });
      for (const e of SIDES) rake(out, 'trim', F, [c + e * 3.7, 8.7], [c, 14.55], 0.12, 0, 0.07, PALE);
    }
  } else {
    traceried(out, F, great, {}, d);
    if (d) pane(out, 'glass', F, arch(cellar), 0.05, GLASS, 'flat');
  }
  for (const e of SIDES) rake(out, 'trim', F, [c + e * w, 8.8], [c, tip - 0.2], 0.5, -0.7, 0.12, PALE);
  face(out, 'wall', [F.P(c - w, 8.8, -0.7), F.P(c + w, 8.8, -0.7), F.P(c, tip + 0.2, -0.7)], outOf(F, -1), WALL);
  for (const e of SIDES)
    turret(out, [s * (X - 0.75), TZ + e * 5.0], { foot: -1.2, neck: 15.7, gab: 18.2, tip: 24.7, r: 1.27, strings: d > 1 ? [[9.4, 0.36, 0.16], [8.1, 0.36, 0.16]] : [], panels: [[4.6, 7.6], [9.9, 15.6], [0.2, 4.2]], stars: [1.4, 5.6, 11.2, 13.4] }, d);
  // Roof, and the side walls over the lean-to blocks.
  const inner = NAVE - 1.6,
    e0 = TW + 0.25;
  for (const e of SIDES) face(out, 'slate', [[s * (X - 0.6), TE, TZ + e * e0], [s * (NAVE - 0.1), TE, TZ + e * e0], [s * inner, TR, TZ], [s * (X - 0.6), TR, TZ]], UP, SLATE);
  if (d > 1) stud(out, 'lead', looking.front(TZ), Math.min(s * inner, s * (X - 0.6)), Math.max(s * inner, s * (X - 0.6)), TR - 0.12, TR + 0.08, -0.2, 0.2, LEAD);
  for (const e of SIDES) {
    const G = e > 0 ? looking.front(TZ + TW) : looking.back(TZ - TW),
      u = (x) => (e > 0 ? s * x : -s * x),
      [a, b] = [Math.min(u(AISLE), u(X - 0.7)), Math.max(u(AISLE), u(X - 0.7))],
      span = X - 0.7 - 20.4;
    const holes = [0, 1, 2].map((i) => ({ u: u(20.4 + 1.2 + ((span - 3.1) * (i + 0.35)) / 2.35), half: 0.98, low: 4.9, spring: 6.55, rise: 0.98, kind: 'round' }));
    wall(out, 'wall', G, a, b, -1.2, TE - 0.1, d > 1 ? holes : [], WALL, { steps: d === 3 ? 4 : 2 });
    for (const h of holes) {
      const l = arch(h, d > 1 ? (d === 3 ? 4 : 2) : 1);
      if (d < 2) { if (d) pane(out, 'glass', G, l, 0.05, GLASS); continue; }
      strip(out, 'wall', G, l, l, 0, -0.35, SHADE);
      ledge(out, G, l, 0, -0.35, PALE);
      pane(out, 'glass', G, l, -0.35, GLASS);
      if (d === 3) bars(out, 'paint', G, l, [-0.58, -0.2, 0.2, 0.58].map((q) => h.u + q), [5.45, 6.0, 6.55, 7.0], 0.06, -0.35, -0.28, PALE);
      surround(out, 'trim', G, h, 0.16, 0.06, PALE, d === 3 ? 4 : 2);
    }
    if (d > 1) {
      stud(out, 'trim', G, a, b, TE - 0.35, TE - 0.05, 0, 0.3, PALE, { bottom: true });
      const [p, q] = [Math.min(u(20.4), u(X - 1.9)), Math.max(u(20.4), u(X - 1.9))];
      stud(out, 'wall', G, p, q, 3.5, 4.5, 0, 0.45, PALE, { bottom: true });
      if (s < 0 && e > 0) {
        face(out, 'paint', [G.P(p, 3.55, 0.3), G.P(q, 3.55, 0.3), G.P(q, 3.0, 2.9), G.P(p, 3.0, 2.9)], UP, OLIVE);
        face(out, 'paint', [G.P(p, 3.47, 0.3), G.P(q, 3.47, 0.3), G.P(q, 2.92, 2.9), G.P(p, 2.92, 2.9)], DOWN, SHADE);
        for (const v of [p + 0.3, (p + q) / 2, q - 0.3]) stud(out, 'paint', G, v - 0.05, v + 0.05, -0.2, 3.0, 2.7, 2.8, IRON, { top: false });
        flat(out, 'glass', G, p + 0.6, q - 0.6, 0.1, 2.8, 0.03, DARK);
      }
    }
  }
  for (const e of SIDES) block2(out, s, e, d);
}

/** The two-storey rooms in the corners between transept, nave and chancel. */
function block2(out, s, e, d) {
  const x0 = AISLE,
    x1 = s < 0 ? 20.4 : 19.2,
    z0 = e > 0 ? TZ + TW : -17.95,
    z1 = e > 0 ? 1.1 : TZ - TW,
    H = 9.0,
    [a, b] = [Math.min(s * x0, s * x1), Math.max(s * x0, s * x1)];
  const ring = rect(a, z0, b, z1);
  for (const F of faces(ring)) {
    const [nx, nz] = F.normal,
      hidden = nx * s < -0.5 || nz * e < -0.5,
      l = F.length;
    if (hidden) { flat(out, 'wall', F, 0, l, 7.6, H, 0, WALL); continue; }
    const n = Math.abs(nx) > 0.5 ? 1 : 2,
      w = Math.abs(nx) > 0.5 ? 2.3 : 1.9,
      cols = range(n).map((i) => (l * (i + 0.5)) / n);
    const holes = cols.flatMap((u) => [[3.75, 4.85], [6.25, 7.45], ...(n > 1 && e < 0 ? [[1.0, 2.4]] : [])].map(([y, Y]) => ({ u, half: w / 2, low: y, spring: Y, kind: 'flat' })));
    wall(out, 'wall', F, 0, l, -1.2, H, d > 1 ? holes : [], WALL);
    for (const h of holes) {
      const g = arch(h);
      if (d < 2) { if (d) pane(out, 'glass', F, g, 0.05, GLASS, 'flat'); continue; }
      strip(out, 'wall', F, g, g, 0, -0.18, SHADE);
      ledge(out, F, g, 0, -0.18, PALE);
      pane(out, 'glass', F, g, -0.18, GLASS, 'flat');
      if (d === 3) {
        bars(out, 'paint', F, g, range(5).map((i) => h.u - h.half + ((i + 1) * h.half) / 3), [h.low + 0.4, h.low + 0.78], 0.05, -0.18, -0.12, PALE);
        stud(out, 'trim', F, h.u - h.half - 0.14, h.u + h.half + 0.14, h.low - 0.14, h.low, 0, 0.12, PALE, { bottom: true });
        stud(out, 'trim', F, h.u - h.half - 0.14, h.u + h.half + 0.14, h.spring + 0.06, h.spring + 0.2, 0, 0.14, PALE, { bottom: true });
      }
    }
  }
  if (d > 1) mould(out, 'trim', ring, [[0, H - 0.75], [0.14, H - 0.65], [0.14, H - 0.45], [0, H - 0.4]], PALE);
  mould(out, 'trim', ring, d > 1 ? [[0, H - 0.16], [0.16, H - 0.1], [0.16, H + 0.06], [-0.3, H + 0.1]] : [[0.05, H - 0.2], [0.05, H]], PALE);
  const m = [(a + b) / 2, (z0 + z1) / 2],
    t = (Math.min(b - a, z1 - z0) / 2) * 0.98;
  const wide = b - a > z1 - z0,
    p = wide ? [[a + t, m[1]], [b - t, m[1]]] : [[m[0], z0 + t], [m[0], z1 - t]];
  const C = [[a, z0], [b, z0], [b, z1], [a, z1]].map(([x, z]) => [x, H + 0.02, z]),
    [P, Q] = p.map(([x, z]) => [x, H + 0.85, z]);
  const parts = wide ? [[C[0], C[1], Q, P], [C[2], C[3], P, Q], [C[1], C[2], Q], [C[3], C[0], P]] : [[C[1], C[2], Q, P], [C[3], C[0], P, Q], [C[0], C[1], P], [C[2], C[3], Q]];
  for (const q of parts) face(out, 'lead', q, UP, DECK);
  if (d) {
    // Corner buttresses with banded heads.
    const F = s < 0 ? looking.left(-x1) : looking.right(x1),
      G = e > 0 ? looking.front(z1) : looking.back(z0);
    const zc = e > 0 ? z1 - 0.55 : z0 + 0.55,
      xc = s * (x1 - 0.65);
    buttress(out, F, s < 0 ? zc : -zc, 1.1, [[-1.2, 0.9], [4.2, 0.6], [7.9, 0]], 0, d);
    buttress(out, G, e > 0 ? xc : -xc, 1.1, [[-1.2, 1.5], [4.2, 0.8], [7.9, 0]], 0, d);
  }
}

function build(out, d) {
  tower(out, d);
  nave(out, d);
  for (const s of SIDES) {
    aisle(out, s, 1.1, ZT - B - 0.2, d, { windows: BAYS, buttresses: PIERS });
    aisle(out, s, -28.6, -17.95, d, { windows: [-19.9], buttresses: [], porch: -25.35 });
    valley(out, s, d);
    aisleEnd(out, s, ZT - B - 0.2, 1, d);
    aisleEnd(out, s, -28.6, -1, d);
    const F = s < 0 ? looking.left(-AISLE) : looking.right(AISLE);
    for (const z of [-22.6, -28.1]) {
      const u = s < 0 ? z : -z,
        w = z < -25 ? (d ? 1.5 : 1) : 1.9;
      if (d) {
        buttress(out, F, u, w, [[-1.2, 1.55], [2.6, 1.25], [5.4, 1.0], [7.2, 0.9]], 0, d);
        gablet(out, F, u - w / 2, u + w / 2, 7.2, 8.7, -0.4, 0.9, WALL, PALE);
      } else buttress(out, F, u, w, [[-1.2, 1.6], [8.6, 0]], 0, 0);
      pinnacle(out, [s * (AISLE - 0.35), z], d);
      if (d) flyer(out, s, z + (z < -25 ? 0.6 : 0), d);
    }
    if (d) buttress(out, looking.back(-28.6), s < 0 ? AISLE - 0.75 : -(AISLE - 0.75), 1.5, [[-1.2, 1.5], [2.6, 1.1], [6.6, 0]], 0, d);
    pinnacle(out, [s * (AISLE - 0.75), ZT - B - 1.1], d);
    transept(out, s, d);
  }
  apse(out, d);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['base', 'wall', 'trim', 'paint', 'glass', 'slate', 'lead'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
