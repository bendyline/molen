/**
 * Illinois State Capitol, Springfield (Cochrane & Garnsey and Piquenard, 1868-1888): a Latin cross of
 * limestone with four pavilions. The north and south ones carry silver mansards behind their pediments, the east
 * one a portico of ten columns between two domed belfries, the west one engaged columns. Over the crossing a battered base
 * carries four porches of six columns, a round drum and a tall zinc dome with 24 ribs, a lantern and a flagstaff.
 *
 * Frame (footprint.json): the dome stands at the origin, +X runs east to the main front and +Z south. Plan and
 * heights are read from the USGS lidar survey of 2017; Y = 0 is the lawn. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  metal: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
};

const STONE = rgb('c9bc9e'),
  PALE = rgb('d2c7ac'),
  RUSTIC = rgb('bfb191'),
  JOINT = rgb('a59878'),
  SHADE = rgb('a2957a'),
  GRANITE = rgb('bbac95');
const ZINC = rgb('b3b8bb'),
  RIBS = rgb('c6cacc'),
  MANSARD = rgb('a9b0b5'),
  SHEET = rgb('9d9f9e'),
  IRON = rgb('5c605b');
const GLASS = rgb('323c3e'),
  SASH = rgb('4a574e'),
  DARK = rgb('4b4a44');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.4, steps);
  const top = head.map(([a, y]) => [u + a, spring + y]);
  return spring - low < 1e-3 ? top : [[u - half, low], ...top, [u + half, low]];
}

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** A solid gable prism on a wall (a small pediment). */
function gable(out, F, u, w, y, rise, d, color = PALE, slot = 'trim', back = -0.05) {
  const a = [u - w, y],
    b = [u + w, y],
    c = [u, y + rise];
  tri(out, slot, F.P(...a, d), F.P(...b, d), F.P(...c, d), color);
  quad4(out, slot, F.P(...b, d), F.P(...b, back), F.P(...c, back), F.P(...c, d), color);
  quad4(out, slot, F.P(...a, back), F.P(...a, d), F.P(...c, d), F.P(...c, back), color);
  quad4(out, slot, F.P(...a, back), F.P(...b, back), F.P(...b, d), F.P(...a, d), color);
}

/** A balustrade: a solid band from afar; plinth, rail, piers and balusters from nearby. */
function balustrade(out, F, a, b, y, Y, d, detail, { pier = 5, color = PALE, slot = 'trim', step = 0.62, thick = 0.4 } = {}) {
  if (detail < 2) return fbox(out, slot, F, a, b, y, Y, d - thick, d, color);
  const h = Y - y;
  fbox(out, slot, F, a, b, y, y + h * 0.2, d - thick, d, color);
  fbox(out, slot, F, a, b, Y - h * 0.18, Y, d - thick, d + 0.06, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / pier));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.3 + ((b - a - 0.6) * i) / n;
    fbox(out, slot, F, u - 0.3, u + 0.3, y, Y + 0.06, d - thick - 0.04, d + 0.08, color);
    if (i === n) break;
    const run = (b - a - 0.6) / n - 0.6,
      m = detail === 3 ? Math.max(1, Math.round(run / step)) : Math.max(1, Math.round(run / 1.5));
    const w = (run / m) * (detail === 3 ? 0.27 : 0.3);
    for (let k = 0; k < m; k++) {
      const c = u + 0.3 + (run * (k + 0.5)) / m;
      flat(out, slot, F, c - w, c + w, y + h * 0.18, Y - h * 0.16, d - thick * 0.3, color);
      quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), color);
      if (detail === 3) {
        quad4(out, slot, F.P(c - w, y + h * 0.18, d - thick * 0.7), F.P(c - w, y + h * 0.18, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.3), F.P(c - w, Y - h * 0.16, d - thick * 0.7), color);
        quad4(out, slot, F.P(c + w, y + h * 0.18, d - thick * 0.3), F.P(c + w, y + h * 0.18, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.7), F.P(c + w, Y - h * 0.16, d - thick * 0.3), color);
      }
    }
  }
}

/** A roof (or any hipped block) from one rectangle at y to a smaller one at Y; either may shrink to a ridge line. */
function hip(out, slot, [x0, z0, x1, z1], y, [a0, b0, a1, b1], Y, color, { top = true, topColor = color, sides = 'nesw' } = {}) {
  const lo = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]],
    hi = [[a0, Y, b0], [a1, Y, b0], [a1, Y, b1], [a0, Y, b1]];
  'nesw'.split('').forEach((s, i) => {
    if (!sides.includes(s)) return;
    const j = (i + 1) % 4,
      p = [lo[j], lo[i], hi[i]];
    if (Math.hypot(hi[i][0] - hi[j][0], hi[i][2] - hi[j][2]) > 1e-3) p.push(hi[j]);
    fan(out, slot, p, color);
  });
  if (top && a1 - a0 > 1e-3 && b1 - b0 > 1e-3) quad4(out, slot, hi[3], hi[2], hi[1], hi[0], topColor);
}

/** A bar h high laid from a to b ([u, y] of its lower edge) on a wall, between depths d0 and d1: a raking cornice. */
function rake(out, slot, F, a, b, h, d0, d1, color) {
  const [p, q] = a[0] < b[0] ? [a, b] : [b, a];
  const v = (c, up, d) => F.P(c[0], c[1] + up, d);
  quad4(out, slot, v(p, 0, d1), v(q, 0, d1), v(q, h, d1), v(p, h, d1), color);
  quad4(out, slot, v(p, h, d1), v(q, h, d1), v(q, h, d0), v(p, h, d0), color);
  quad4(out, slot, v(p, 0, d0), v(q, 0, d0), v(q, 0, d1), v(p, 0, d1), color);
  quad4(out, slot, v(p, 0, d0), v(p, 0, d1), v(p, h, d1), v(p, h, d0), color);
  quad4(out, slot, v(q, 0, d1), v(q, 0, d0), v(q, h, d0), v(q, h, d1), color);
}

/** A pediment standing on a cornice: a tympanum set back and two raking cornices with blocks under them. */
function pediment(out, F, u, w, y, rise, { d = 0, out: o = 1, back = -1, h = 0.8, color = PALE, field = color, blocks = 0, slot = 'trim' }, detail) {
  gable(out, F, u, w - o * 0.4, y, rise * (1 - (o * 0.4) / w), d, field, slot, back);
  for (const s of [-1, 1]) {
    const k = rise / w;
    rake(out, slot, F, [u + s * w, y], [u, y + rise], h, back, d + o, color);
    if (detail > 1) rake(out, slot, F, [u + s * (w - h / k * 0.6), y], [u, y + rise - h * 0.6], h * 0.62, d - 0.05, d + o * 0.45, color);
    if (detail < 3 || !blocks) continue;
    const n = Math.round(w / blocks);
    for (let i = 1; i < n; i++) {
      const c = w - ((w - 0.2) * (i + 0.3)) / n;
      rake(out, slot, F, [u + s * (c + blocks * 0.2), y + rise - k * (c + blocks * 0.2) - 0.26], [u + s * (c - blocks * 0.2), y + rise - k * (c - blocks * 0.2) - 0.26], 0.3, d, d + o * 0.85, color);
    }
  }
}

/** A wall with round-headed openings through it: its face, the soffits, and nothing behind. */
function arcade(out, slot, F, u0, u1, y0, y1, arches, d, depth, steps, color, inside = color) {
  let at = u0;
  for (const { u, half, spring } of arches) {
    flat(out, slot, F, at, u - half, y0, y1, d, color);
    const p = arch({ u, half, low: y0, spring, round: true }, steps);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], d), F.P(...p[i + 1], d), F.P(p[i + 1][0], y1, d), F.P(p[i][0], y1, d), color);
    reveal(out, slot, F, p, p, d, d - depth, inside);
    at = u + half;
  }
  flat(out, slot, F, at, u1, y0, y1, d, color);
}

/** A flight of steps in front of a wall: from depth d0 (height y1) out to d1 (height y0). */
function flight(out, slot, F, u0, u1, y0, y1, d0, d1, n, color, foot = y0) {
  for (let i = 0; i < n; i++) {
    const y = y1 - ((y1 - y0) * (i + 1)) / (n + 1),
      a = d0 + ((d1 - d0) * i) / n,
      b = d0 + ((d1 - d0) * (i + 1)) / n;
    fbox(out, slot, F, u0, u1, foot, y, a, b, color);
  }
}

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

// Heights over the lawn: the string over the ground floor, the capitals, the eaves and the ridges of the wings.
const FOOT = -1.2,
  STRING = 7.1,
  CAPS = 23.8,
  EAVES = 26.4,
  RIDGE = 31.4;
const PLANE = { n: [-1, 0], s: [1, 0], e: [0, -1], w: [0, 1] };
/** A front looking north, south, east or west, `d` out from the dome, with u = 0 where x (or z) is `c`. */
const face = (side, d, c = 0) => facade({ n: [c, -d], s: [c, d], e: [d, c], w: [-d, c] }[side], PLANE[side]);

/** A window: glass, a stone frame standing proud of the wall, glazing bars, and a sill or a little pediment. */
function win(out, F, u, half, low, top, round, detail, { hood = false, frame = 0.28, bars = true, d = 0.06 } = {}) {
  if (detail < 2) return flat(out, 'glass', F, u - half, u + half, low, round ? top - half * 0.4 : top, 0.12, GLASS);
  const steps = detail === 3 ? 4 : 2;
  const at = (h) => (round ? arch({ u, half: h, low, spring: top - half, round: true }, steps) : [[u - h, low], [u - h, top + h - half], [u + h, top + h - half], [u + h, low]]);
  const o = at(half),
    w = at(half + frame);
  pane(out, 'glass', F, o, d, GLASS);
  band(out, 'trim', F, o, w, d + 0.18, PALE);
  if (detail < 3) return;
  reveal(out, 'trim', F, w, w, 0, d + 0.18, PALE);
  reveal(out, 'trim', F, o, o, d + 0.18, d, SHADE);
  course(out, F, u - half - frame - 0.1, u + half + frame + 0.1, low - 0.28, low, 0.36, PALE);
  if (bars) {
    const crown = round ? top - half : top;
    flat(out, 'glass', F, u - 0.06, u + 0.06, low, top - 0.05, d + 0.06, SASH);
    flat(out, 'glass', F, u - half, u + half, (low + crown) / 2 - 0.07, (low + crown) / 2 + 0.07, d + 0.08, SASH);
    if (round) flat(out, 'glass', F, u - half, u + half, crown - 0.06, crown + 0.06, d + 0.08, SASH);
  }
  if (hood) {
    const W = half + frame + 0.35,
      y = top + frame + 0.45;
    course(out, F, u - W, u + W, y, y + 0.22, 0.45, PALE);
    gable(out, F, u, W, y + 0.22, 0.85, 0.38, PALE);
  }
}

/** A pilaster with its base and its leafy capital. */
function pilaster(out, F, u, half, y, Y, detail, d = 0.32, color = PALE, cap = PALE) {
  if (detail < 2) return flat(out, 'trim', F, u - half, u + half, y, Y, 0.14, color);
  rib(out, 'trim', F, u - half, u + half, y, Y, 0, d, color);
  if (detail < 3) return fbox(out, 'trim', F, u - half - 0.2, u + half + 0.2, Y - 1.4, Y, 0, d + 0.22, cap, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.18, u + half + 0.18, y, y + 0.9, 0, d + 0.18, color);
  fbox(out, 'trim', F, u - half - 0.08, u + half + 0.08, Y - 1.5, Y - 0.85, 0, d + 0.12, cap, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.22, u + half + 0.22, Y - 0.85, Y - 0.25, 0, d + 0.26, cap, { bottom: true });
  fbox(out, 'trim', F, u - half - 0.3, u + half + 0.3, Y - 0.25, Y, 0, d + 0.34, cap, { bottom: true });
}

/** A Corinthian column, cheap enough to stand in rows. */
function corinth(out, [x, z], r, y, Y, detail, color = GRANITE, cap = PALE) {
  const n = [3, 4, 6, 12][detail],
    c = r * 2.5;
  if (detail === 2) {
    lathe(out, 'trim', [x, z], [[y, r * 1.1, r * 1.1], [Y - c, r * 0.9, r * 0.9]], n, color, { capTop: false });
    return lathe(out, 'trim', [x, z], [[Y - c, r * 0.95, r * 0.95], [Y, r * 1.5, r * 1.5]], n, cap, { capBottom: true });
  }
  if (detail < 2) return lathe(out, 'trim', [x, z], [[y, r, r], [Y, r * 0.95, r * 0.95]], n, color);
  abox(out, 'trim', [x - r * 1.35, y, z - r * 1.35], [x + r * 1.35, y + r * 0.45, z + r * 1.35], cap);
  lathe(out, 'trim', [x, z], [[y + r * 0.45, r * 1.28, r * 1.28], [y + r * 0.8, r * 1.02, r * 1.02], [y + (Y - y) * 0.35, r, r], [Y - c, r * 0.86, r * 0.86]], n, color, { capTop: false });
  lathe(out, 'trim', [x, z], [[Y - c, r * 0.95, r * 0.95], [Y - c * 0.55, r * 1.18, r * 1.18], [Y - c * 0.52, r * 1.02, r * 1.02], [Y - c * 0.16, r * 1.5, r * 1.5]], 10, cap, { capBottom: true });
  abox(out, 'trim', [x - r * 1.4, Y - c * 0.16, z - r * 1.4], [x + r * 1.4, Y, z + r * 1.4], cap);
}

/** A balustrade that is only a solid band until one stands close. */
const rails = (out, F, a, b, y, Y, d, detail, o) => balustrade(out, F, a, b, y, Y, d, detail > 2 ? 3 : 1, o);

/** The entablature round a block: architrave, frieze, and a cornice on blocks. */
function entablature(out, F, a, b, detail, ends = 1) {
  if (detail < 2) return course(out, F, a - ends * 0.9, b + ends * 0.9, 25.5, EAVES, 0.9, PALE);
  if (detail > 2) {
    course(out, F, a - ends * 0.4, b + ends * 0.4, CAPS, CAPS + 0.55, 0.4, PALE);
    course(out, F, a - ends * 0.55, b + ends * 0.55, 25.15, 25.45, 0.55, PALE);
  }
  course(out, F, a - ends * 1.05, b + ends * 1.05, 25.85, EAVES, 1.05, PALE);
  course(out, F, a - ends * 0.5, b + ends * 0.5, 25.45, 25.86, 0.5, SHADE);
  if (detail < 3) return;
  const n = Math.round((b - a) / 1.15);
  for (let i = 0; i <= n; i++) {
    const u = a + ((b - a) * i) / n;
    fbox(out, 'trim', F, u - 0.2, u + 0.2, 25.48, 25.87, 0.48, 0.95, PALE, { bottom: true });
  }
}

/** One storeyed wall: a rusticated ground floor, windows in three rows at `us`, pilasters at `ps`, and the entablature. */
function wall(out, F, a, b, us, ps, detail, { ends = 1, arches = true, half = 0.88, tall = 0 } = {}) {
  if (detail) {
    course(out, F, a - ends * 0.35, b + ends * 0.35, STRING - 0.45, STRING, 0.35, PALE);
    for (const u of us) {
      win(out, F, u, half, 0.9, arches ? 5.2 : 4.7, arches, detail, { frame: 0.36 });
      win(out, F, u, half, 7.7, 12.8, false, detail, { hood: true });
      win(out, F, u, half + tall, 16.9 - tall, 22.2 + tall * 0.5, true, detail);
    }
  }
  if (detail > 1) {
    course(out, F, a, b, 15.25, 15.5, 0.12, PALE);
    fbox(out, 'trim', F, a - ends * 0.12, b + ends * 0.12, FOOT, 0.7, 0, 0.14, RUSTIC);
  }
  if (detail > 2) {
    // The joints of the rusticated ground floor, broken by the windows.
    const marks = [a - ends * 0.02, ...us.flatMap((u) => [u - half - 0.4, u + half + 0.4]), b + ends * 0.02];
    for (let y = 1.6; y < 6.4; y += 0.95) for (let i = 0; i < marks.length; i += 2) flat(out, 'stone', F, marks[i], marks[i + 1], y, y + 0.1, 0.05, JOINT);
  }
  for (const u of ps) pilaster(out, F, u, 0.62, STRING, CAPS, detail);
  entablature(out, F, a, b, detail, ends);
}

/** A block of the building: its bare walls, the ground floor a shade darker. */
function block(out, x0, z0, x1, z1, detail, top = EAVES - 0.05) {
  const p = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  extrude(out, 'stone', p, FOOT, STRING - 0.2, RUSTIC, { top: false, bottom: false });
  extrude(out, 'stone', p, STRING - 0.2, top, STONE, { bottom: false, topSlot: 'metal', topColor: SHEET });
}

const WIDE = 20.3, // half the width of a pavilion
  NARROW = 17.5; // half the width of the links between the pavilions and the crossing

/** A pediment on the eaves, `half` wide at the foot. */
const crown = (out, F, half, detail, back = -4) => pediment(out, F, 0, half, EAVES - 0.02, RIDGE - EAVES - 0.3, { d: 0.05, out: 1, back, h: 0.7, color: PALE, field: STONE, blocks: detail > 2 ? 1.15 : 0 }, detail);

/** The silver mansard over the north and south pavilions, with its stone and its round dormers. */
function mansard(out, side, z0, z1, detail) {
  const s = side === 's' ? 1 : -1;
  // From the wall under the roof up the curve: [height, half width, inset at the ends].
  const curve = [[29.4, 19.3, 0], [31, 19.1, 0.2], [32.9, 18.5, 0.9], [34.5, 17.8, 1.9], [35.6, 17.1, 2.9], [36.05, 16.8, 3.3]];
  const steps = detail > 1 ? curve : detail ? [curve[0], curve[2], curve[5]] : [curve[0], curve[3], curve[5]];
  const at = ([, w, q]) => [-w, Math.min(s * z0, s * z1) + q, w, Math.max(s * z0, s * z1) - q];
  const [a, b, c, d] = at(curve[0]);
  abox(out, 'stone', [a, EAVES - 0.1, b], [c, 29.4, d], STONE, { bottom: false });
  for (let i = 0; i + 1 < steps.length; i++) hip(out, 'metal', at(steps[i]), steps[i][0], at(steps[i + 1]), steps[i + 1][0], MANSARD, { top: i + 2 === steps.length, topColor: SHEET });
  if (detail > 1) {
    const [e, f, g, h] = at(curve[5]);
    abox(out, 'metal', [e - 0.2, 35.85, f - 0.2], [g + 0.2, 36.25, h + 0.2], SHEET, { bottom: true });
  }
  if (!detail) return;
  // The round-headed dormers of the roof's curve.
  const round = (F, u, y) => {
    if (detail < 2) return flat(out, 'glass', F, u - 0.7, u + 0.7, y, y + 2, 0.35, GLASS);
    const o = arch({ u, half: 0.95, low: y - 0.2, spring: y + 1.25, round: true }, detail === 3 ? 3 : 2);
    reveal(out, 'metal', F, o, o, -2.2, 0.3, MANSARD);
    pane(out, 'metal', F, o, 0.3, RIBS);
    pane(out, 'glass', F, arch({ u, half: 0.7, low: y, spring: y + 1.25, round: true }, 3), 0.38, GLASS);
  };
  const front = face(side, z1);
  for (const u of [-11.8, -8.6, -4.4, 0, 4.4, 8.6, 11.8]) round(front, u, 31.9);
  const mid = (s * (z0 + z1)) / 2;
  for (const e of ['e', 'w']) for (const u of [-3.1, 3.1]) round(face(e, 18.95, mid), u, 31.9);
  // Stone dormers over the windows, with a balustrade between them.
  const stone = (F, u) => {
    fbox(out, 'trim', F, u - 1.15, u + 1.15, EAVES - 0.1, 31, -1.6, 0.3, STONE);
    flat(out, 'glass', F, u - 0.62, u + 0.62, 27.5, 30.3, 0.4, GLASS);
    if (detail > 1) {
      if (detail > 2) for (const k of [-1, 1]) rib(out, 'trim', F, u + k * 0.95 - 0.18, u + k * 0.95 + 0.18, EAVES, 30.6, 0.3, 0.5, PALE);
      course(out, F, u - 1.4, u + 1.4, 30.7, 31.05, 0.65, PALE);
    }
    if (detail > 1) gable(out, F, u, 1.4, 31, 1.15, 0.5, PALE, 'trim', -1.6);
  };
  for (const e of ['e', 'w']) {
    const F = face(e, 19.6, mid);
    for (const u of [-6.2, 0, 6.2]) stone(F, u);
    if (detail > 1) for (const [p, q] of [[-9.3, -7.5], [-4.9, -1.3], [1.3, 4.9], [7.5, 9.3]]) rails(out, F, p, q, EAVES, 28.6, 0.1, detail, { pier: 5 });
  }
  for (const u of [-16.9, 16.9]) stone(face(side, z1 + 0.35), u);
}

/** The south pavilion: a flat pedimented front with three tall lights in the middle. */
function south(out, detail) {
  block(out, -WIDE, 36.4, WIDE, 56.2, detail);
  const F = face('s', 56.2);
  wall(out, F, -WIDE, WIDE, [-16.9, -10, 10, 16.9], [-19.6, -14.45, -12.35, -7.4, 7.4, 12.35, 14.45, 19.6], detail);
  for (const u of [-2.6, 0, 2.6]) {
    win(out, F, u, 0.95, 0.4, 5.4, true, detail, { frame: 0.3 });
    win(out, F, u, 0.95, 8.6, 14.3, true, detail, { frame: 0.32 });
    win(out, F, u, 0.95, 17.3, 22.6, true, detail, { frame: 0.32 });
  }
  if (detail > 1) for (const u of [-5.3, 5.3]) fbox(out, 'trim', F, u - 0.85, u + 0.85, 10.8, 13.6, 0, 0.22, PALE, { bottom: true });
  crown(out, F, 16, detail);
  if (detail > 1) flat(out, 'glass', F, -0.7, 0.7, 27.7, 29.2, 0.14, GLASS);
  sides(out, 's', 46.3, detail);
  mansard(out, 's', 36.9, 55.1, detail);
  if (detail) flight(out, 'trim', F, -4.8, 4.8, -0.6, 0.5, 0, 2.4, detail > 1 ? 4 : 1, PALE, FOOT);
}

/** The two return walls of the north or south pavilion: three bays between broad pilasters. */
function sides(out, side, mid, detail) {
  for (const e of ['e', 'w']) {
    const F = face(e, WIDE, side === 's' ? mid : -mid);
    wall(out, F, -9.9, 9.9, [-6.2, 0, 6.2], [-9.2, -3.1, 3.1, 9.2], detail);
  }
}

/** A portico of eight columns, paired at the corners, on an arcaded ground floor, with one more at each side. */
function portico(out, side, d0, d1, detail) {
  const F = face(side, 0),
    H = 15.2,
    front = d1 - 0.5,
    box = (slot, a, b, y, Y, p, q, color, bottom = true) => fbox(out, slot, F, a, b, y, Y, p, q, color, { bottom });
  const cols = [-14.35, -12.5, -7.55, -2.5, 2.5, 7.55, 12.5, 14.35];
  if (detail === 1) {
    box('stone', -H, H, FOOT, STRING, d0, d1, RUSTIC, false);
    for (const u of [-10, -5, 0, 5, 10]) flat(out, 'glass', face(side, d1), u - 1.35, u + 1.35, 0.2, 5, 0.12, DARK);
  } else if (detail) {
    // The arcade, its floor over it, and the way in behind.
    const A = face(side, d1),
      steps = detail > 2 ? 5 : 3;
    arcade(out, 'stone', A, -H, H, FOOT, STRING - 0.4, [-10, -5, 0, 5, 10].map((u) => ({ u, half: 1.45, spring: 3.9 })), 0, 1.1, steps, RUSTIC, JOINT);
    for (const k of [-1, 1]) {
      const m = (d0 + d1) / 2,
        S = { n: k > 0 ? 'w' : 'e', e: k > 0 ? 'n' : 's' }[side],
        c = side === 'n' ? -m : m;
      const G = face(S, H, c),
        L = (d1 - d0) / 2;
      arcade(out, 'stone', G, -L, L, FOOT, STRING - 0.4, [{ u: 0, half: 1.45, spring: 3.9 }], 0, 1.1, steps, RUSTIC, JOINT);
    }
    box('trim', -H - 0.35, H + 0.35, STRING - 0.45, STRING, d0, d1 + 0.35, PALE);
    box('stone', -H + 1.1, H - 1.1, FOOT, 0.35, d0, d1 - 1.1, RUSTIC, false);
  }
  if (detail) {
    if (detail < 3) box('trim', -H, H, STRING - 0.1, 8.4, front - 1.95, d1 + 0.05, PALE, false);
    else for (const u of cols) box('trim', u - 0.98, u + 0.98, STRING, 8.4, front - 1.95, d1 + 0.05, PALE, false);
    if (detail > 2)
      for (let i = 1; i + 2 < cols.length; i++) balustrade(out, face(side, d1 - 0.25), cols[i] + 0.95, cols[i + 1] - 0.95, STRING, 8.35, 0, detail, { pier: 9 });
    for (const u of cols) corinth(out, xz(side, u, front - 0.95), 0.73, 8.4, CAPS, detail);
    for (const u of [-14.35, 14.35]) {
      box('trim', u - 0.95, u + 0.95, STRING, 8.4, d0, d0 + 1.95, PALE, false);
      corinth(out, xz(side, u, d0 + 1), 0.73, 8.4, CAPS, detail);
    }
  } else box('trim', -H, H, FOOT, CAPS, d0, d1 - 0.5, SHADE, false);
  // The entablature's beam and the ceiling.
  box('stone', -H, H, CAPS, EAVES - 0.05, d0, d1 - 0.35, STONE);
  const A = face(side, d1 - 0.35);
  entablature(out, A, -H, H, detail);
  if (detail) for (const k of [-1, 1]) {
    const S = { n: k > 0 ? 'w' : 'e', e: k > 0 ? 'n' : 's' }[side],
      m = (d0 + d1 - 0.35) / 2;
    entablature(out, face(S, H, side === 'n' ? -m : m), -(d1 - 0.35 - d0) / 2, (d1 - 0.35 - d0) / 2, detail, 0);
  }
  crown(out, A, H + 0.95, detail, d0 - d1 - 3);
  if (detail) flight(out, 'trim', face(side, d1), -13, 13, -0.6, 0.35, 0, 2.6, detail > 1 ? 4 : 1, PALE, FOOT);
}
/** Where u along and d out from the dome lie in plan. */
const xz = (side, u, d) => { const p = face(side, d).P(u, 0, 0); return [p[0], p[2]]; };

function north(out, detail) {
  block(out, -WIDE, -57.2, WIDE, -36.6, detail);
  const F = face('n', 57.2);
  wall(out, F, -WIDE, WIDE, [-17.6, -10, -5, 0, 5, 10, 17.6], [-19.6, 19.6, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5], detail > 2 ? 2 : detail);
  portico(out, 'n', 57.2, 63.5, detail);
  sides(out, 'n', 46.9, detail);
  mansard(out, 'n', 37, 55.7, detail);
}

/** The low roof and the pierced parapet over a wing: a gable along the axis from d0 out to d1. */
function roof(out, axis, d0, d1, half) {
  const [a, b] = d0 < d1 ? [d0, d1] : [d1, d0],
    y = EAVES + 0.75;
  if (axis === 'x') {
    abox(out, 'metal', [a, EAVES - 0.1, -half], [b, y, half], SHEET, { bottom: false });
    hip(out, 'metal', [a, -half, b, half], y, [a, 0, b, 0], RIDGE, SHEET);
  } else {
    abox(out, 'metal', [-half, EAVES - 0.1, a], [half, y, b], SHEET, { bottom: false });
    hip(out, 'metal', [-half, a, half, b], y, [0, a, 0, b], RIDGE, SHEET);
  }
}

/** A square belfry over a corner of the east pavilion: eight piers under a cornice, and a swelling silver dome. */
function belfry(out, x, z, detail) {
  const at = (h, y, Y, slot, color, bottom = true) => abox(out, slot, [x - h, y, z - h], [x + h, Y, z + h], color, { bottom });
  at(3.9, EAVES - 0.1, 29.8, 'stone', STONE, false);
  if (detail) {
    if (detail > 1) at(4.05, 29.3, 29.8, 'trim', PALE);
    for (const a of [-1, 1]) for (const b of [-1, 1]) abox(out, 'trim', [x + a * 2.9 - 0.62, 29.7, z + b * 2.9 - 0.62], [x + a * 2.9 + 0.62, 33.3, z + b * 2.9 + 0.62], STONE, { bottom: false });
    if (detail > 2) for (const k of [-0.95, 0.95]) for (const b of [-3, 3]) for (const [p, q] of [[x + k, z + b], [x + b, z + k]]) lathe(out, 'trim', [p, q], [[29.7, 0.3, 0.3], [33.3, 0.28, 0.28]], 8, PALE);
    at(1.1, 29.7, 33.4, 'stone', SHADE, false);
  } else at(3.4, 29.7, 33.4, 'stone', SHADE, false);
  if (detail > 1) at(3.6, 33.25, 33.9, 'trim', STONE);
  at(4.15, detail > 1 ? 33.9 : 33.3, 34.3, 'trim', PALE);
  if (detail) at(3.4, 34.2, 35.3, 'trim', STONE, false);
  const swell = [[35.2, 3.25], [36.2, 3.35], [37.4, 3.1], [38.4, 2.5], [39.2, 1.6], [39.7, 0.75]];
  const steps = detail > 1 ? swell : [[34.2, 3.25], swell[2], swell[5]];
  for (let i = 0; i + 1 < steps.length; i++) {
    const [y, r] = steps[i],
      [Y, R] = steps[i + 1];
    hip(out, 'metal', [x - r, z - r, x + r, z + r], y, [x - R, z - R, x + R, z + R], Y, ZINC, { top: i + 2 === steps.length });
  }
  if (detail) lathe(out, 'metal', [x, z], [[39.6, 0.55, 0.55], [40, 0.22, 0.22], [40.9, 0.36, 0.36], [41.4, 0.14, 0.14], [43.2, 0.05, 0.05]], detail > 2 ? 8 : 4, RIBS);
}

function east(out, detail) {
  block(out, 29.2, -WIDE, 38, WIDE, detail);
  const F = face('e', 38);
  wall(out, F, -WIDE, WIDE, [-17.7, -10, -5, 0, 5, 10, 17.7], [-19.6, 19.6, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5], detail > 2 ? 2 : detail);
  portico(out, 'e', 38, 44, detail);
  for (const s of ['n', 's']) wall(out, face(s, WIDE, 33.6), -4.4, 4.4, [-1.9, 1.9], [-3.8, 0, 3.8], detail);
  for (const z of [-16.1, 16.1]) belfry(out, 33.8, z, detail);
  roof(out, 'x', 17, 42, 15.6);
}

/** The west front: eight engaged columns, paired at the ends, under a pediment, and balustrades at the corners. */
function west(out, detail) {
  block(out, -46.4, -WIDE, -29.2, WIDE, detail);
  const F = face('w', 46.4),
    us = [-10, -5, 0, 5, 10];
  wall(out, F, -WIDE, WIDE, [-17.7, ...us, 17.7], [-19.6, 19.6], detail);
  for (const u of [-14.35, -12.5, -7.55, -2.5, 2.5, 7.55, 12.5, 14.35]) {
    if (detail < 2) flat(out, 'trim', F, u - 0.65, u + 0.65, STRING, CAPS, 0.4, GRANITE);
    else {
      fbox(out, 'trim', F, u - 0.95, u + 0.95, STRING, 8.4, 0, 1.1, PALE);
      corinth(out, xz('w', u, 46.6), 0.7, 8.4, CAPS, detail === 3 ? 3 : 2);
    }
  }
  if (detail > 1) fbox(out, 'trim', F, -15.4, 15.4, CAPS, 25.5, 0, 1.1, STONE, { bottom: true });
  crown(out, face('w', 46.7), 16, detail, -4);
  for (const s of ['n', 's']) {
    const G = face(s, WIDE, -37.8);
    wall(out, G, -8.6, 8.6, [-5, 0, 5], [-7.7, -2.5, 2.5, 7.7], detail);
    if (detail) rails(out, G, -8.6, 8.6, EAVES, 29.2, 0.2, detail, { pier: 4.3 });
    const k = s === 'n' ? 1 : -1;
    if (detail) rails(out, F, k > 0 ? -WIDE : 16.2, k > 0 ? -16.2 : WIDE, EAVES, 29.2, 0.2, detail, { pier: 4.3 });
  }
  roof(out, 'x', -44, -17, 18.6);
  if (detail) flight(out, 'trim', F, -12.5, 12.5, -0.6, 0.35, 0, 2.6, detail > 1 ? 4 : 1, PALE, FOOT);
}

/** The links between the crossing and the pavilions, with their rows of tall arched windows. */
function links(out, detail) {
  block(out, -NARROW, -36.7, NARROW, 36.5, detail);
  block(out, -29.3, -NARROW, 29.3, NARROW, detail);
  const low = detail > 1 ? 27.85 : 27.6;
  for (const s of ['e', 'w'])
    for (const c of [-27.1, 27]) {
      const F = face(s, NARROW, c),
        us = [-7.3, -3.65, 0, 3.65, 7.3];
      wall(out, F, -9.4, 9.4, us, [], detail, { ends: 0, arches: false, half: 0.95, tall: 0.15 });
      if (detail > 2) for (const u of [-9.1, -5.48, -1.83, 1.83, 5.48, 9.1]) rib(out, 'trim', F, u - 0.28, u + 0.28, 15.5, 21.4, 0, 0.3, PALE);
      if (detail) fbox(out, 'trim', F, -9.5, 9.5, EAVES - 0.05, low, 0.1, 0.45, PALE);
    }
  for (const s of ['n', 's'])
    for (const c of [-23.4, 23.4]) {
      const F = face(s, NARROW, c);
      wall(out, F, -5.9, 5.9, [-3.7, 0, 3.7], [], detail, { ends: 0, arches: false, half: 0.95, tall: 0.15 });
      if (detail > 2) for (const u of [-5.5, -1.85, 1.85, 5.5]) rib(out, 'trim', F, u - 0.28, u + 0.28, 15.5, 21.4, 0, 0.3, PALE);
      if (detail) fbox(out, 'trim', F, -5.95, 5.95, EAVES - 0.05, low, 0.1, 0.45, PALE);
    }
  roof(out, 'z', -37.2, 37.2, 16.6);
}

// ---- The tower over the crossing.
/** The plan of its lower stages: a cross with its inner corners cut off, `e` metres outside the columns' line. */
function cross(e, w = 8.6, b = 16.2, k = 12.7) {
  const W = w + e,
    B = b + e,
    K = k + 0.414 * e;
  const q = [[B, W], [K, W], [W, K], [W, B]];
  return outwardRing([...q, ...q.map(([x, z]) => [x, z]).reverse().map(([x, z]) => [-x, z]), ...q.map(([x, z]) => [-x, -z]), ...q.slice().reverse().map(([x, z]) => [x, -z])]);
}
/** The battered faces between two of those plans. */
function batter(out, slot, a, y, b, Y, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const f = wallFace(a[i], a[j]);
    const p = [f.P(0, y, 0), f.P(f.length, y, 0)];
    fan(out, slot, [p[0], p[1], [b[j][0], Y, b[j][1]], [b[i][0], Y, b[i][1]]], color);
  }
}

const polar = (a, r) => [r * Math.cos(a), r * Math.sin(a)];
/** A flat front square to the direction `a` (radians from east towards south), r from the axis. */
const tangent = (a, r) => { const [x, z] = polar(a, r); return facade([x, z], [Math.sin(a), -Math.cos(a)]); };

function porches(out, detail) {
  if (!detail) {
    extrude(out, 'stone', cross(2.5), EAVES, 30.6, STONE, { bottom: false });
    batter(out, 'stone', cross(2.4), 30.6, cross(0.7), 36.2, STONE);
    extrude(out, 'stone', cross(0.7), 36.1, 36.2, PALE, { bottom: false });
    extrude(out, 'stone', cross(0, 8, 12.9, 12.3), 36.1, 52.6, STONE, { bottom: false, top: false });
    for (const s of ['n', 's', 'e', 'w']) for (const u of [-6.9, 6.9]) flat(out, 'trim', face(s, 0), u - 1.4, u + 1.4, 36, 52.6, 16, PALE);
    return extrude(out, 'metal', cross(0.9), 52.4, 57.4, IRON, { bottom: true, topColor: SHEET });
  }
  // Plinth, battered base, and the podium of the columns.
  extrude(out, 'stone', cross(2.6), EAVES, 30.6, STONE, { bottom: false });
  if (detail > 1) extrude(out, 'trim', cross(2.8), 30.2, 30.7, PALE, { bottom: true });
  const n = detail > 2 ? 6 : 1;
  for (let i = 0; i < n; i++) {
    const e = (t) => 2.4 - 1.75 * t,
      y = (t) => 30.6 + 5 * t;
    batter(out, 'stone', cross(e(i / n)), y(i / n), cross(e((i + 1) / n) + (n > 1 ? 0.12 : 0)), y((i + 1) / n), STONE);
    if (n > 1 && i) extrude(out, 'stone', cross(e(i / n) + 0.12), y(i / n) - 0.02, y(i / n) + 0.02, SHADE, { bottom: true });
  }
  if (detail > 1) extrude(out, 'trim', cross(0.75), 35.6, 36.2, PALE, { bottom: true });
  else extrude(out, 'trim', cross(0.65), 35.5, 36.2, PALE, { bottom: false });
  // The core behind the columns.
  extrude(out, 'stone', cross(0, 8, 12.9, 12.3), 36.1, 52.6, STONE, { bottom: false, top: false });
    for (const s of ['n', 's', 'e', 'w']) {
      const F = face(s, 0);
      const cols = [-7.75, -6, -2.05, 2.05, 6, 7.75];
      if (detail < 3) fbox(out, 'trim', F, -8.6, 8.6, 36.1, 38.2, 14.55, 16.25, PALE);
      for (const u of cols) {
        if (detail > 2) fbox(out, 'trim', F, u - 0.85, u + 0.85, 36.1, 38.2, 14.55, 16.25, PALE);
        corinth(out, xz(s, u, 15.4), 0.62, 38.2, 52.35, detail);
      }
      if (detail > 2) {
        for (const [a, b] of [[-5.1, -2.95], [-1.15, 1.15], [2.95, 5.1]]) balustrade(out, F, a, b, 36.2, 37.9, 15.9, detail, { pier: 9 });
        for (const u of [-7.6, -5.7, -1.9, 1.9, 5.7, 7.6]) pilaster(out, face(s, 12.9), u * 0.97, 0.4, 36.2, 52.35, detail, 0.3);
      }
      for (const u of [-3.75, 0, 3.75]) {
        win(out, face(s, 12.9), u, 0.95, 39.2, 46.4, true, detail);
        if (detail > 1) disc(out, face(s, 12.9), u, 49, 0.85, detail);
      }
    }
  // The cut corners between the porches, each with one window and a round light over it.
  for (let i = 0; i < 4; i++) {
    const F = tangent(Math.PI / 4 + (i * Math.PI) / 2, (12.3 + 8) / Math.SQRT2);
    if (!detail) continue;
    win(out, F, 0, 0.95, 40, 47, true, detail);
    if (detail < 2) continue;
    disc(out, F, 0, 49.8, 0.85, detail);
    for (const u of [-2.45, 2.45]) pilaster(out, F, u, 0.4, 36.2, 52.35, detail, 0.35);
    for (const u of [-1.45, 1.45]) rib(out, 'trim', F, u - 0.2, u + 0.2, 40, 45.6, 0, 0.35, PALE);
  }
  // The iron entablature and the balustrade over it.
  extrude(out, 'metal', cross(0.05), 52.35, 55, IRON, { bottom: true, top: false });
  if (detail > 2) {
    extrude(out, 'metal', cross(0.2), 52.35, 53.1, IRON, { bottom: true });
    extrude(out, 'metal', cross(0.6), 54.4, 54.9, IRON, { bottom: true });
  }
  extrude(out, 'metal', cross(1.25), 55.3, 56.2, IRON, { bottom: true, topColor: SHEET });
  if (detail < 2) return extrude(out, 'metal', cross(0.55), 56.1, 57.7, ZINC, { bottom: false, topColor: SHEET });
  extrude(out, 'metal', cross(0.75), 54.9, 55.35, IRON, { bottom: true });
  const rail = cross(0.55);
  for (let i = 0; i < rail.length; i++) {
    const f = wallFace(rail[i], rail[(i + 1) % rail.length]);
    rails(out, f, 0, f.length, 56.2, 58.2, 0, detail, { pier: 4.6, color: ZINC, slot: 'metal', thick: 0.36 });
  }
  if (detail > 2)
    for (let i = 0, r = cross(0.05); i < r.length; i++) {
      const f = wallFace(r[i], r[(i + 1) % r.length]),
        m = Math.max(1, Math.round(f.length / 1.3));
      for (let k = 0; k < m; k++) fbox(out, 'metal', f, (f.length * (k + 0.5)) / m - 0.22, (f.length * (k + 0.5)) / m + 0.22, 53.6, 55.32, 0, 0.95, IRON, { bottom: true });
    }
}

/** A round light with its frame. */
function disc(out, F, u, y, r, detail) {
  const n = detail > 2 ? 14 : 8;
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(u + r * Math.cos((i / n) * 6.28318), y + r * Math.sin((i / n) * 6.28318), 0.08)), GLASS);
  if (detail > 2) ring(out, F, u, y, r + 0.12, 0.2, n, 0.36, PALE);
}

/** Where the paired pilasters of the round drum stand, and the single ones of its wide bays, in degrees from east. */
const PAIRS = [27.5, 62.5, 117.5, 152.5, 207.5, 242.5, 297.5, 332.5];
const SINGLES = [-9.2, 9.2].flatMap((a) => [0, 90, 180, 270].map((b) => a + b));
const rad = (d) => (d * Math.PI) / 180;

function drum(out, detail) {
  if (!detail) {
    lathe(out, 'stone', [0, 0], [[57, 12.7, 12.7], [66, 12.7, 12.7]], 8, STONE, { capTop: false });
    lathe(out, 'metal', [0, 0], [[65.9, 13.2, 13.2], [68.2, 14.3, 14.3], [68.7, 14.3, 14.3]], 8, IRON);
    return lathe(out, 'metal', [0, 0], [[68.6, 13.1, 13.1], [73, 13.4, 13.4]], 8, ZINC);
  }
  const n = [8, 12, 24, 48][detail];
  lathe(out, 'stone', [0, 0], [[56, 12.6, 12.6], [66, 12.6, 12.6]], n, STONE, { capTop: false });
  const iron = detail > 2 ? [[65.9, 13.15, 13.15], [66.7, 13.15, 13.15], [66.75, 13, 13], [67.6, 13, 13], [67.7, 13.6, 13.6], [68, 14.25, 14.25], [68.7, 14.3, 14.3]] : [[65.9, 13.1, 13.1], [67.6, 13.1, 13.1], [68, 14.25, 14.25], [68.7, 14.3, 14.3]];
  lathe(out, 'metal', [0, 0], iron, n, IRON, { capBottom: true });
  // The attic with its square lights, and the ledge the dome springs from.
  lathe(out, 'metal', [0, 0], [[68.6, 13, 13], [72.3, 12.9, 12.9], [72.4, 13.35, 13.35], [73, 13.4, 13.4]], n, ZINC);
  if (!detail) return;
  const wide = [-18, 0, 18].flatMap((a) => [0, 90, 180, 270].map((b) => a + b)),
    twin = [-4.6, 4.6].flatMap((a) => [45, 135, 225, 315].map((b) => a + b));
  for (const a of wide) {
    win(out, tangent(rad(a), 12.62), 0, 1.0, 58.2, 64.2, true, detail, { frame: 0.26 });
    if (detail > 1) flat(out, 'glass', tangent(rad(a), 13), -0.95, 0.95, 69.9, 71.6, 0.1, GLASS);
  }
  for (const a of twin) {
    win(out, tangent(rad(a), 12.62), 0, 0.78, 58.2, 64.2, true, detail, { frame: 0.2, bars: detail > 2 });
    if (detail > 1) flat(out, 'glass', tangent(rad(a), 13), -0.75, 0.75, 69.9, 71.6, 0.1, GLASS);
  }
  if (detail < 2) return;
  for (const p of PAIRS) for (const k of [-2.6, 2.6]) pilaster(out, tangent(rad(p + k), 12.5), 0, 0.42, 56.2, 65.95, detail, 0.5, STONE, IRON);
  for (const p of SINGLES) pilaster(out, tangent(rad(p), 12.5), 0, 0.36, 56.2, 65.95, detail, 0.4, STONE, IRON);
  for (const p of [...PAIRS, ...SINGLES]) fbox(out, 'metal', tangent(rad(p), 12.9), PAIRS.includes(p) ? -1 : -0.45, PAIRS.includes(p) ? 1 : 0.45, 68.65, 72.35, 0, 0.4, ZINC);
  if (detail > 2)
    for (let i = 0; i < 64; i++) fbox(out, 'metal', tangent((i / 64) * 2 * Math.PI, 13), -0.18, 0.18, 67.2, 68, 0, 1.05, IRON, { bottom: true });
}

const SHELL = [[73, 12.15], [75.4, 11.7], [77.2, 11.25], [79, 10.75], [80.6, 10.15], [82.1, 9.45], [83.5, 8.65], [84.7, 7.85], [85.8, 6.95], [86.8, 5.95], [87.6, 5.1], [88.3, 4.2]];
function dome(out, detail) {
  const n = [8, 12, 24, 48][detail];
  const shell = detail > 1 ? SHELL : detail ? SHELL.filter((_, i) => i % 3 === 0 || i === 11) : [SHELL[0], SHELL[3], SHELL[7], SHELL[11]];
  lathe(out, 'metal', [0, 0], shell.map(([y, r]) => [y, r, r]), n, ZINC);
  if (detail > 1) {
    // Pairs of ribs over the paired pilasters and two more over each wide bay.
    const ribs = [...PAIRS.flatMap((p) => [p - 2.4, p + 2.4]), ...SINGLES];
    const top = SHELL.slice(1);
    for (const p of ribs)
      for (let i = 0; i + 1 < top.length; i++) {
        const q = [i, i + 1].flatMap((k) => [-1, 1].map((s) => {
          const [y, r] = top[k],
            w = 0.17 + 0.08 * (r / 12);
          return [tangent(rad(p), r).P(s * w, y, 0.2), tangent(rad(p), r).P(s * w, y, -0.12)];
        }));
        const [a, b, c, d] = q;
        quad4(out, 'metal', a[0], b[0], d[0], c[0], RIBS);
        if (detail < 3) continue;
        quad4(out, 'metal', a[1], a[0], c[0], c[1], RIBS);
        quad4(out, 'metal', b[0], b[1], d[1], d[0], RIBS);
      }
    if (detail > 2) lathe(out, 'metal', [0, 0], [[75.15, 11.7, 11.7], [75.2, 11.95, 11.95], [75.45, 11.9, 11.9], [75.5, 11.6, 11.6]], 48, RIBS, { capTop: false });
  }
  if (!detail) {
    lathe(out, 'metal', [0, 0], [[88, 3.6, 3.6], [90, 3.3, 3.3], [92.3, 4.2, 4.2]], 6, IRON);
    lathe(out, 'metal', [0, 0], [[92.2, 2.4, 2.4], [100.2, 2.4, 2.4], [102.4, 0.6, 0.6], [106.8, 0.5, 0.5]], 6, SHEET);
    return lathe(out, 'metal', [0, 0], [[106.7, 0.14, 0.14], [116.9, 0.09, 0.09]], 3, ZINC);
  }
  // The lantern: a flaring gallery, eight columns, a little dome, a ball and the flagstaff.
  const m = [4, 6, 10, 20][detail];
  lathe(out, 'metal', [0, 0], [[88, 4.3, 4.3], [88.9, 3.5, 3.5], [90.2, 3.2, 3.2], [91.3, 4.3, 4.3], [92.3, 4.5, 4.5]], m, IRON);
  lathe(out, 'metal', [0, 0], detail ? [[92.2, 2.75, 2.75], [94.4, 2.6, 2.6]] : [[92.2, 2.4, 2.4], [99, 2.2, 2.2]], m, SHEET);
  if (detail) {
    lathe(out, 'metal', [0, 0], detail > 1 ? [[94.3, 1.2, 1.2], [98.8, 1.2, 1.2]] : [[94.3, 1.9, 1.9], [98.8, 1.9, 1.9]], detail > 1 ? 10 : 6, detail > 1 ? DARK : SHEET, { capTop: false });
    if (detail > 1) for (let i = 0; i < 8; i++) lathe(out, 'metal', polar((i + 0.5) * (Math.PI / 4), 2.1), [[94.3, 0.3, 0.3], [98.8, 0.27, 0.27]], detail > 2 ? 8 : 4, ZINC);
    if (detail > 2) {
      const rim = Array.from({ length: m }, (_, i) => polar((i / m) * 2 * Math.PI, 4.35));
      for (let i = 0; i < m; i++) {
        const f = wallFace(...outwardRing(rim).slice(i).concat(outwardRing(rim)).slice(0, 2));
        flat(out, 'metal', f, 0, f.length, 93.2, 93.4, 0, IRON);
        flat(out, 'metal', f, 0, 0.12, 92.3, 93.3, 0, IRON);
      }
    }
  }
  lathe(out, 'metal', [0, 0], [[98.6, 2.35, 2.35], [99.5, 2.4, 2.4], [100, 3.05, 3.05], [100.3, 3, 3]], m, IRON, { capBottom: true });
  lathe(out, 'metal', [0, 0], detail > 1 ? [[100.2, 2.35, 2.35], [101, 2.1, 2.1], [101.8, 1.55, 1.55], [102.4, 0.75, 0.75], [103.2, 0.42, 0.42], [103.9, 0.55, 0.55], [104.4, 0.3, 0.3], [105, 0.32, 0.32]] : [[100.2, 2.35, 2.35], [101.8, 1.55, 1.55], [102.6, 0.5, 0.5], [105, 0.32, 0.32]], m, RIBS, { capTop: false });
  ball(out, 'metal', [0, 105.75, 0], [0.92, 0.92, 0.92], [4, 4, 8, 14][detail], [3, 4, 6, 9][detail], RIBS);
  lathe(out, 'metal', [0, 0], [[106.5, 0.3, 0.3], [107.8, 0.3, 0.3], [107.9, 0.1, 0.1], [116.9, 0.07, 0.07]], detail > 2 ? 8 : 4, ZINC);
}

function skyline(out) {
  for (const [x0, z0, x1, z1, y] of [[-WIDE - 0.6, -57.8, WIDE + 0.6, -36.4, EAVES], [-WIDE - 0.6, 36.2, WIDE + 0.6, 56.9, EAVES], [-47.2, -WIDE - 0.6, -29, WIDE + 0.6, EAVES], [29, -WIDE - 0.6, 38.5, WIDE + 0.6, EAVES], [-29.5, -18, 29.5, 18, EAVES], [-18, -37, 18, 37, EAVES]])
    extrude(out, 'stone', [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], FOOT, y, STONE, { bottom: false, topSlot: 'metal', topColor: SHEET });
  for (const [side, d0, d1] of [['n', 57.2, 63.5], ['e', 38, 44]]) portico(out, side, d0, d1, 0);
  for (const [side, d] of [['s', 56.2], ['w', 46.7]]) crown(out, face(side, d), 16, 0);
  mansard(out, 'n', 37, 55.7, 0);
  mansard(out, 's', 36.9, 55.1, 0);
  roof(out, 'x', -44, 42, 16.5);
  roof(out, 'z', -37.2, 37.2, 16.6);
  for (const z of [-16.1, 16.1]) belfry(out, 33.8, z, 0);
  porches(out, 0);
  drum(out, 0);
  dome(out, 0);
}

function build(out, detail) {
  links(out, detail);
  south(out, detail);
  north(out, detail);
  west(out, detail);
  east(out, detail);
  porches(out, detail);
  drum(out, detail);
  dome(out, detail);
}

const OVER = ['stone', 'trim', 'metal', 'glass'];

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

