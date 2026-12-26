/**
 * Uppsala Cathedral: Sweden's brick French-Gothic cathedral with Helgo Zettervall's twin spires of
 * 1893. Two buttressed west towers carry black octagonal needles over brick gables; between them stand
 * the gabled limestone portal, the west rose and an open arcade. Behind runs the nave with sloping brick
 * flyers over green copper aisle roofs, a transept as tall as the nave, a slender black fleche on the
 * crossing and a choir ringed by five polygonal chapels.
 *
 * Frame (footprint.json): the crossing stands at the origin, +X runs to the choir and +Z to the south,
 * so the west front faces -X at x = -58. The plan follows the mapped building and its parts; the heights
 * between the mapped levels are read from the photographs in reference-observations.json.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.1 },
  spire: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.4 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const BRICK = rgb('bb8069'),
  BRICK_DARK = rgb('9a6351'),
  BRICK_PALE = rgb('c58c75'),
  STONE = rgb('cfc6b2'),
  STONE_SHADE = rgb('a59c88'),
  GRANITE = rgb('9b9a96');
const ROOF = rgb('545b5e'),
  SHEET = rgb('4b5255'),
  COPPER = rgb('52675f'),
  PATINA = rgb('6f877d'),
  BLACK = rgb('3b3c39'),
  BLACK_PALE = rgb('4b4c47'),
  STAR = rgb('a9aca4'),
  GOLD = rgb('b39347'),
  DIAL = rgb('262a2e');
const GLASS = rgb('3a444c'),
  DARK = rgb('2a2624'),
  DOOR = rgb('4a2f22');

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** An arched outline from its left foot over the head to its right foot, as [u, y]; rise 0 is a flat head. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  if (rise === 0)
    return [
      [u - half, low],
      [u - half, spring],
      [u + half, spring],
      [u + half, low],
    ];
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.25, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  if (left > u0 + 0.01) flat(out, slot, F, u0, left, y0, y1, d, color);
  if (right < u1 - 0.01) flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

/** The outline filled in. */
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** A closed vertical polygon given in a facade frame, dA nearer the viewer than dB. */
function slab(out, slot, F, ring, dA, dB, color) {
  fan(out, slot, ring.map(([u, y]) => F.P(u, y, dA)), color);
  fan(out, slot, ring.slice().reverse().map(([u, y]) => F.P(u, y, dB)), color);
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    quad4(out, slot, F.P(a[0], a[1], dB), F.P(b[0], b[1], dB), F.P(b[0], b[1], dA), F.P(a[0], a[1], dA), color);
  }
}

/** A star, a cross or a stone knob reduced to one diamond on a wall. */
const diamond = (out, slot, F, u, y, r, d, color) =>
  quad4(out, slot, F.P(u, y - r, d), F.P(u + r, y, d), F.P(u, y + r, d), F.P(u - r, y, d), color);

/** A flat mullion or moulding between two points of a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / length) * (width / 2),
    y = ((b[0] - a[0]) / length) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
}

/** A window: the pane, and from nearby its brick splay, mullions and the tracery in the head. */
function light(out, F, u, low, half, spring, detail, { rise = half * 1.5, lights = 2, stone = false } = {}) {
  const steps = pick(detail, 1, 1, 3, 5);
  const o = arch({ u, half, low, spring, rise }, steps);
  pane(out, 'glass', F, o, detail < 2 ? 0.12 : 0.05, GLASS);
  if (detail < 2) return;
  const wide = arch({ u, half: half + 0.34, low: low - 0.12, spring, rise: rise + 0.45 }, steps);
  reveal(out, stone ? 'stone' : 'brick', F, wide, o, 0.2, 0.2, stone ? STONE : BRICK_DARK);
  if (detail === 3) {
    const rim = arch({ u, half: half + 0.34, low: low - 0.12, spring, rise: rise + 0.45 }, steps);
    for (let i = 0; i + 1 < rim.length; i++)
      quad4(out, stone ? 'stone' : 'brick', F.P(...rim[i], 0), F.P(...rim[i], 0.2), F.P(...rim[i + 1], 0.2), F.P(...rim[i + 1], 0), stone ? STONE : BRICK_DARK);
    fbox(out, 'stone', F, u - half - 0.5, u + half + 0.5, low - 0.4, low - 0.08, 0, 0.42, STONE);
  }
  const step = (2 * half) / lights;
  for (let i = 1; i < lights; i++) {
    const x = u - half + step * i;
    if (detail === 3) fbox(out, 'stone', F, x - 0.08, x + 0.08, low, spring + rise * 0.1, 0.05, 0.17, STONE);
    else flat(out, 'stone', F, x - 0.09, x + 0.09, low, spring + rise * 0.1, 0.15, STONE);
  }
  if (detail < 3) return;
  for (let i = 0; i < lights; i++) {
    const x = u - half + step * (i + 0.5);
    const p = pointedArch(step / 2, step * 0.62, 2);
    for (let k = 0; k + 1 < p.length; k++)
      strip(out, 'stone', F, [x + p[k][0], spring - 0.25 + p[k][1]], [x + p[k + 1][0], spring - 0.25 + p[k + 1][1]], 0.15, 0.13, STONE);
  }
  ringOf(out, F, u, spring + rise * 0.42, half * 0.4, 0.16, 10, 0.13);
  const bars = Math.floor((spring - low) / 1.4);
  for (let i = 1; i <= bars; i++)
    flat(out, 'door', F, u - half, u + half, low + i * 1.4 - 0.04, low + i * 1.4 + 0.04, 0.09, BLACK);
}

function ringOf(out, F, u, y, r, d, n, width, color = STONE) {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, 'stone', at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** The great roses: twelve petals about a hub, a ring of sixfoils round them and a stone rim. */
function rose(out, F, u, y, r, d, detail) {
  const n = pick(detail, 8, 12, 24, 36);
  const on = (a, rad) => [u + rad * Math.cos(a), y + rad * Math.sin(a)];
  const turn = (i, of) => (i / of) * 2 * Math.PI + Math.PI / 2;
  fan(out, 'glass', Array.from({ length: n }, (_, i) => F.P(...on(turn(i, n), r), d)), GLASS);
  if (detail === 0) return;
  ringOf(out, F, u, y, r * 1.02, d + 0.2, n, r * 0.13);
  if (detail === 1) {
    for (let i = 0; i < 6; i++) strip(out, 'stone', F, on(turn(i, 6), r * 0.1), on(turn(i, 6), r), d + 0.12, 0.2, STONE);
    return;
  }
  for (let i = 0; i < 12; i++) {
    const a = turn(i, 12),
      half = Math.PI / 12;
    const bar = (p, q, w) => {
      if (detail === 3) beam(out, 'stone', F.P(...p, d + 0.12), F.P(...q, d + 0.12), w, w, STONE);
      else strip(out, 'stone', F, p, q, d + 0.12, w, STONE);
    };
    bar(on(a, r * 0.16), on(a, r * 0.95), r * 0.035);
    bar(on(a - half * 0.95, r * 0.2), on(a - half * 0.95, r * 0.55), r * 0.024);
    bar(on(a, r * 0.52), on(a + half, r * 0.68), r * 0.03);
    bar(on(a + half, r * 0.68), on(a + 2 * half, r * 0.52), r * 0.03);
    if (detail === 3) ringOf(out, F, ...on(a + half, r * 0.83), r * 0.13, d + 0.15, 8, r * 0.035);
  }
  ringOf(out, F, u, y, r * 0.15, d + 0.18, 12, r * 0.06);
}

/** A buttress that steps back with sloped set-offs in green copper sheet. */
function buttress(out, F, u0, u1, steps, detail, banded = false) {
  const list = detail > 1 ? steps : steps.filter((_, i) => i % 2 === 0 || i === steps.length - 1);
  let low = -1.2;
  list.forEach(([high, d], i) => {
    const next = list[i + 1]?.[1] ?? 0,
      top = high + (d - next) * 1.1;
    quad4(out, 'brick', F.P(u0, low, d), F.P(u1, low, d), F.P(u1, high, d), F.P(u0, high, d), BRICK);
    quad4(out, 'brick', F.P(u0, low, 0), F.P(u0, low, d), F.P(u0, high, d), F.P(u0, high, 0), BRICK);
    quad4(out, 'brick', F.P(u1, low, d), F.P(u1, low, 0), F.P(u1, high, 0), F.P(u1, high, d), BRICK);
    tri(out, 'brick', F.P(u0, high, next), F.P(u0, high, d), F.P(u0, top, next), BRICK);
    tri(out, 'brick', F.P(u1, high, d), F.P(u1, high, next), F.P(u1, top, next), BRICK);
    quad4(out, 'stone', F.P(u0, high, d), F.P(u1, high, d), F.P(u1, top, next), F.P(u0, top, next), PATINA);
    if (detail === 3) fbox(out, 'stone', F, u0 - 0.12, u1 + 0.12, high - 0.2, high, 0, d + 0.12, COPPER);
    low = high;
  });
  if (detail > 1) fbox(out, 'stone', F, u0 - 0.2, u1 + 0.2, -1.2, 1.5, 0, list[0][1] + 0.2, GRANITE);
  // The white courses of the towers run round the buttresses too.
  if (banded && detail > 1) for (const [y, d] of [[4.1, list[0][1]], [15.2, list[1][1]]]) fbox(out, 'stone', F, u0 - 0.1, u1 + 0.1, y, y + 0.32, 0, d + 0.1, STONE);
}

/** The choir's fins sweep down in a curve instead of a straight slope. */
function choirFin(out, x, s) {
  const F = facade([x, 0], [0, s]);
  const top = [[17.6, 16.4], [9.6, 18.4], [4.6, 22.6]];
  slab(out, 'brick', F, [[4.6, 15], [17.6, 13.6], ...top], 0.55, -0.55, BRICK);
  for (let i = 0; i + 1 < top.length; i++)
    beam(out, 'stone', F.P(top[i][0], top[i][1] + 0.05, 0), F.P(top[i + 1][0], top[i + 1][1] + 0.05, 0), 1.35, 0.25, COPPER);
}

// ---------------------------------------------------------------------------------- west end

const TOWERS = [-11, 10.95];
const X0 = -58,
  X1 = -42.7,
  TOP = 59.7;
const HALF = 7.45;

function towers(out, detail) {
  const mid = (X0 + X1) / 2,
    wide = (X1 - X0) / 2;
  const steps = pick(detail, 1, 1, 3, 5);
  for (const c of TOWERS) {
    abox(out, 'brick', [X0, -1.2, c - HALF], [X1, TOP, c + HALF], BRICK, { bottom: false });
    const outer = Math.sign(c);
    const faces = [
      { F: facade([X0, c], [0, 1]), w: HALF, side: 'west' },
      { F: facade([X1, c], [0, -1]), w: HALF, side: 'east' },
      { F: facade([mid, c + HALF], [1, 0]), w: wide, side: c > 0 ? 'out' : 'in' },
      { F: facade([mid, c - HALF], [-1, 0]), w: wide, side: c < 0 ? 'out' : 'in' },
    ];
    for (const { F, w, side } of faces) {
      const from = side === 'west' || side === 'out' ? 0 : side === 'east' ? 27 : 40;
      // Bell openings: a deep brick arch over twin lights with an oculus.
      const front = arch({ half: 2.35, low: 43.6, spring: 52, rise: 4.6 }, steps);
      if (detail === 1) pane(out, 'glass', F, arch({ half: 1.7, low: 43.6, spring: 52, rise: 3.6 }, 1), 0.12, DARK);
      else {
        const back = arch({ half: 1.7, low: 43.6, spring: 52, rise: 3.7 }, steps);
        reveal(out, 'brick', F, front, back, 0.12, 0.12, BRICK_DARK);
        pane(out, 'glass', F, back, 0.08, DARK);
        for (const s of [-1, 1]) {
          strip(out, 'stone', F, [s * 1.62, 43.6], [s * 1.62, 51.6], 0.2, 0.2, STONE);
          const p = pointedArch(0.82, 1.2, detail === 3 ? 3 : 2);
          for (let k = 0; k + 1 < p.length; k++)
            strip(out, 'stone', F, [s * 0.85 + p[k][0], 50 + p[k][1]], [s * 0.85 + p[k + 1][0], 50 + p[k + 1][1]], 0.2, 0.2, STONE);
        }
        if (detail === 3) fbox(out, 'stone', F, -0.14, 0.14, 43.6, 50.6, 0.08, 0.32, STONE);
        else flat(out, 'stone', F, -0.14, 0.14, 43.6, 50.6, 0.22, STONE);
        ringOf(out, F, 0, 52.7, 1, 0.2, detail === 3 ? 14 : 8, 0.26);
        // Clocks: the south tower to the west and the south, the north tower to the north.
        if (side === 'out' || (side === 'west' && c > 0)) {
          const n = detail === 3 ? 14 : 8;
          pane(out, 'glass', F, Array.from({ length: n }, (_, i) => [-Math.cos((i / n) * 2 * Math.PI), 52.7 + Math.sin((i / n) * 2 * Math.PI)]), 0.18, DIAL);
          strip(out, 'spire', F, [0, 52.7], [0.32, 53.2], 0.24, 0.14, GOLD);
          strip(out, 'spire', F, [0, 52.7], [-0.66, 53.1], 0.24, 0.1, GOLD);
          if (detail === 3)
            for (let i = 0; i < 12; i++) {
              const t = (i * Math.PI) / 6;
              strip(out, 'spire', F, [0.68 * Math.cos(t), 52.7 + 0.68 * Math.sin(t)], [0.84 * Math.cos(t), 52.7 + 0.84 * Math.sin(t)], 0.24, 0.09, GOLD);
            }
        } else if (detail === 3)
          for (const a of [0, 1, 2, 3]) {
            const t = (a * Math.PI) / 2 + Math.PI / 4;
            ringOf(out, F, 0.45 * Math.cos(t), 52.7 + 0.45 * Math.sin(t), 0.36, 0.18, 6, 0.12);
          }
      }
      // String courses and cornice.
      for (const [y, h, d, color] of [
        [4.1, 0.3, 0.16, STONE],
        [15.2, 0.35, 0.18, STONE],
        [20.3, 0.35, 0.2, COPPER],
        [33, 0.45, 0.22, COPPER],
        [42.4, 0.4, 0.22, COPPER],
      ]) {
        if (y < from) continue;
        if (detail > 1) fbox(out, 'stone', F, -w, w, y, y + h, 0, d, color);
        else flat(out, 'stone', F, -w, w, y, y + 0.6, 0.12, color);
      }
      fbox(out, 'brick', F, -w - 0.35, w + 0.35, 58.6, TOP, -0.3, 0.35, BRICK_DARK, { bottom: true });
      if (detail > 1) {
        // The blind arcade under the bells, and the slits of the middle storey.
        const n = 5,
          s = (2 * (w - 1.9)) / n;
        if (from < 40)
          for (let i = 0; i < n; i++) {
            const u = -(w - 1.9) + s * (i + 0.5);
            pane(out, 'brick', F, arch({ u, half: s * 0.33, low: 34.4, spring: 39.2, rise: 1.2 }, detail === 3 ? 3 : 1), 0.07, BRICK_DARK);
            if (detail === 3) strip(out, 'brick', F, [u + s / 2, 34.2], [u + s / 2, 40.2], 0.12, 0.3, BRICK_PALE);
          }
        if (side === 'west' || side === 'out')
          for (const u of [-1.9, 1.9]) pane(out, 'glass', F, arch({ u, half: 0.36, low: 25.4, spring: 28, rise: 0.6 }, 2), 0.06, DARK);
      }
      if (side === 'west' || side === 'out') {
        light(out, F, 0, 4.5, 1.55, 10.6, detail, { lights: 3, rise: 2.3, stone: true });
        if (detail > 1 && side === 'west') {
          // White stone lines of the old gables over the ground-floor windows, with a cross on top.
          for (const s of [-1, 1]) strip(out, 'stone', F, [s * 1.9, 14], [0, 18.6], 0.26, 0.3, STONE);
          strip(out, 'stone', F, [0, 18.4], [0, 20.3], 0.28, 0.24, STONE);
          strip(out, 'stone', F, [-0.5, 19.6], [0.5, 19.6], 0.3, 0.22, STONE);
        }
      }
      // The gable at the foot of the spire.
      const g = 3.3;
      slab(out, 'brick', F, [[-g, TOP], [g, TOP], [0, 69.2]], 0.05, -2.5, BRICK);
      if (detail > 1) {
        for (const s of [-1, 1]) beam(out, 'stone', F.P(s * (g + 0.2), TOP, -1.2), F.P(0, 69.4, -1.2), 0.3, 2.9, COPPER);
        // A trefoil opening at the foot of the gable.
        for (const [u, y] of [[0, 62.9], [-0.55, 62], [0.55, 62]]) diamond(out, 'glass', F, u, y, 0.55, 0.11, DARK);
      }
    }
    // Buttresses at the corners; the inner pair of the west front frames the portal bay.
    const tall = [
      [9.6, 4.4],
      [15.8, 3.8],
      [22.8, 3],
      [32.4, 2.2],
      [44, 1.4],
      [53, 0.8],
    ];
    const W = facade([X0, 0], [0, 1]);
    for (const [a, b] of c < 0 ? [[-17.4, -14], [-7.7, -4.1]] : [[3.7, 7.2], [13.6, 17.1]]) buttress(out, W, a, b, tall, detail, true);
    const S = facade([0, c + outer * HALF], [outer, 0]);
    for (const [a, b] of [[-57, -53.4], [-47.6, -44.6]])
      buttress(out, S, outer > 0 ? a : -b, outer > 0 ? b : -a, tall.map(([y, d]) => [y, d * 0.82]), detail, true);
    const E = facade([X1, 0], [0, -1]);
    for (const z of [c + outer * 4.6])
      buttress(out, E, -z - 1.4, -z + 1.4, [[42.4, 1.3], [52, 0.7]], detail);
    needle(out, [mid, c], detail);
  }
}

/** Zettervall's spires: a broached octagon in black sheet with stars, a crown of lucarnes and a cross. */
function needle(out, c, detail) {
  const R = Math.PI / 8,
    k = 1 / Math.cos(R);
  const ring = (y, r) => [y, r * k, r * k];
  const at = (y) => (y < 66.4 ? 5.9 - ((y - 59.6) / 6.8) * 0.9 : 5 - ((y - 66.4) / 43.6) * 4.7);
  // The octagon starts as a brick drum between the four gables; copper sheet covers the tower corners beside it.
  lathe(out, 'brick', c, [ring(59.6, at(59.6)), ring(66.4, at(66.4))], 8, BRICK, { rotation: R });
  lathe(out, 'spire', c, [ring(66.4, at(66.4) + (detail > 0 ? 0.12 : 0)), ring(84, at(84)), ring(110, at(110))], 8, BLACK, { rotation: R });
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const p = (x, y, z) => [c[0] + a * x, y, c[1] + b * z];
    const t = [p(7.6, 59.75, 7.4), p(5.9, 59.75, 2.4), p(4, 65.2, 4), p(2.4, 59.75, 5.9)];
    for (const k of [[t[0], t[1], t[2]], [t[0], t[2], t[3]]]) tri(out, 'spire', ...(a * b > 0 ? k.reverse() : k), COPPER);
  }
  beam(out, 'spire', [c[0], 109.5, c[1]], [c[0], 118.7, c[1]], detail > 1 ? 0.3 : 0.45, detail > 1 ? 0.3 : 0.45, BLACK);
  if (detail === 0) return;
  beam(out, 'spire', [c[0], 115.6, c[1] - 1.5], [c[0], 115.6, c[1] + 1.5], 0.3, 0.3, COPPER);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const F = (y) => facade([c[0] + at(y) * Math.cos(a), c[1] + at(y) * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);
    // Lucarnes with little pinnacles half way up.
    if (detail > 1 || i % 2 === 0) {
      const G = F(80.5);
      slab(out, 'spire', G, [[-0.75, 79.2], [0.75, 79.2], [0.75, 82.6], [0, 85.4], [-0.75, 82.6]], 0.55, -1.4, BLACK_PALE);
      if (detail > 1) flat(out, 'glass', G, -0.42, 0.42, 79.8, 82.4, 0.62, DARK);
      if (detail === 3) lathe(out, 'spire', [G.P(0, 0, 0.3)[0], G.P(0, 0, 0.3)[2]], [[85, 0.16, 0.16], [87.2, 0.02, 0.02]], 4, BLACK);
    }
    if (detail > 1) {
      for (const y of [68, 72.5, 90, 95]) {
        if (detail === 2 && y > 80) continue;
        diamond(out, 'stone', F(y - 0.6), 0, y, y > 80 ? 0.32 : 0.48, 0.16, STAR);
      }
      // Rolls on the arrises.
      if (detail === 3) {
        const b = a + R;
        const p = (y) => [c[0] + at(y) * k * Math.cos(b), y, c[1] + at(y) * k * Math.sin(b)];
        beam(out, 'spire', p(66.4), p(109), 0.24, 0.24, BLACK_PALE);
      }
    }
  }
  if (detail > 1)
    lathe(out, 'spire', c, [[109, 0.35, 0.35], [110.6, 0.75, 0.75], [111.6, 0.6, 0.6], [112.6, 0.2, 0.2]], detail === 3 ? 10 : 6, COPPER);
}

function front(out, detail) {
  const x = -57.4;
  abox(out, 'brick', [x, -1.2, -3.8], [-42.6, 39.4, 3.8], BRICK, { bottom: false });
  const W = facade([x, 0], [0, 1]);
  const steps = pick(detail, 1, 2, 4, 7);
  // The gable of the main portal stands out between the inner buttresses.
  const d = 3.6;
  const mouth = arch({ half: 2.9, low: 0.3, spring: 6.4, rise: 4.2 }, steps),
    deep = arch({ half: 1.65, low: 0.3, spring: 6.4, rise: 2.5 }, steps);
  pierced(out, 'stone', W, [-3.75, 3.75], [-1.2, 11], mouth, d, BRICK);
  const orders = pick(detail, 1, 1, 2, 4);
  for (let i = 0; i < orders; i++) {
    const at = (t) => arch({ half: 2.9 - 1.25 * t, low: 0.3, spring: 6.4, rise: 4.2 - 1.7 * t }, steps);
    if (detail < 3) reveal(out, 'stone', W, at(i / orders), at((i + 1) / orders), d - (2 * i) / orders, d - (2 * (i + 1)) / orders, i % 2 ? STONE_SHADE : STONE);
    else {
      const a = d - (2 * i) / orders;
      reveal(out, 'stone', W, at(i / orders), at((i + 0.6) / orders), a, a - 0.12, STONE);
      reveal(out, 'stone', W, at((i + 0.6) / orders), at((i + 1) / orders), a - 0.12, a - 2 / orders, STONE_SHADE);
    }
  }
  pane(out, 'stone', W, [[-1.65, 5.2], ...deep.slice(1, -1), [1.65, 5.2]], d - 2, STONE);
  flat(out, 'door', W, -1.65, 1.65, 0.3, 5.2, d - 2, DOOR);
  slab(out, 'brick', W, [[-3.75, 11], [3.75, 11], [0, 19.8]], d, 0.1, BRICK);
  if (detail > 1) {
    fbox(out, 'stone', W, -0.2, 0.2, 0.3, 5.2, d - 2, d - 1.7, STONE);
    fbox(out, 'stone', W, -1.65, 1.65, 5, 5.4, d - 2, d - 1.75, STONE);
    for (const s of [-1, 1]) {
      beam(out, 'stone', W.P(s * 3.7, 11, d - 0.1), W.P(0, 20, d - 0.1), 0.5, 0.7, STONE);
      if (detail === 3)
        for (let i = 1; i < 9; i++) {
          const t = i / 9;
          const p = W.P(s * (3.7 * (1 - t) + 0.3), 11 + 9 * t + 0.2, d - 0.1);
          lathe(out, 'stone', [p[0], p[2]], [[p[1] - 0.1, 0.12, 0.12], [p[1] + 0.3, 0.26, 0.26], [p[1] + 0.55, 0.05, 0.05]], 4, STONE);
        }
      reveal(out, 'stone', W, arch({ half: 3.3, low: 0.3, spring: 6.4, rise: 4.75 }, steps), mouth, d + 0.1, d + 0.1, STONE);
    }
    ringOf(out, W, 0, 14.4, 0.62, d + 0.08, 8, 0.24);
    beam(out, 'stone', W.P(0, 19.6, d - 0.1), W.P(0, 22, d - 0.1), 0.24, 0.24, STONE);
    beam(out, 'stone', W.P(-0.6, 21.2, d - 0.1), W.P(0.6, 21.2, d - 0.1), 0.22, 0.22, STONE);
    fbox(out, 'stone', W, -3.7, 3.7, -1.2, 0.3, 0, d + 1.6, GRANITE);
    fbox(out, 'stone', W, -3.7, 3.7, -1.2, 0.15, d + 1.6, d + 2.4, GRANITE);
  }
  // Rose, string course, the open arcade and its gable.
  if (detail > 1)
    reveal(out, 'brick', W, arch({ half: 3.65, low: 26.8, spring: 26.8, round: true }, 8), arch({ half: 3.35, low: 26.8, spring: 26.8, round: true }, 8), 0.1, 0.1, BRICK_DARK);
  rose(out, W, 0, 26.8, 3.1, 0.12, detail);
  fbox(out, 'stone', W, -3.8, 3.8, 32.6, 33.4, 0, 0.6, STONE);
  flat(out, 'glass', W, -3.5, 3.5, 34.4, 39, detail > 1 ? 0.05 : 0.14, DARK);
  if (detail > 0) {
    const n = 4,
      s = 7.2 / n;
    for (let i = 0; i <= n; i++) {
      const u = -3.6 + s * i;
      if (detail === 3) {
        const p = W.P(u, 0, 0.45);
        lathe(out, 'stone', [p[0], p[2]], [[33.4, 0.24, 0.24], [33.8, 0.17, 0.17], [37.2, 0.17, 0.17], [37.6, 0.28, 0.28]], 8, STONE);
      } else flat(out, 'stone', W, u - 0.2, u + 0.2, 33.4, 37.6, 0.4, STONE);
      if (i === n || detail === 1) continue;
      pierced(out, 'stone', W, [u, u + s], [37.4, 39.4], arch({ u: u + s / 2, half: s / 2 - 0.16, low: 37.4, spring: 37.4, rise: 1.2 }, detail === 3 ? 4 : 2), 0.45, STONE);
    }
    fbox(out, 'stone', W, -3.8, 3.8, 39, 39.7, -0.6, 0.7, STONE, { bottom: true });
    if (detail === 3) fbox(out, 'stone', W, -3.6, 3.6, 34.4, 34.6, 0.4, 0.55, STONE);
  }
  slab(out, 'brick', W, [[-3.2, 39.4], [3.2, 39.4], [0, 44.6]], 0.2, -0.9, BRICK);
  gableRoof(out, 'roof', [x + 0.8, 0], [-42.6, 0], 7.2, 39.4, 43.2, ROOF, { overhang: 0, endSlot: 'brick', endColor: BRICK });
  if (detail > 1) {
    for (const s of [-1, 1]) beam(out, 'stone', W.P(s * 3.3, 39.5, -0.3), W.P(0, 44.8, -0.3), 0.35, 1.3, COPPER);
    ringOf(out, W, 0, 41.2, 0.6, 0.28, 8, 0.28);
  }
}

// ---------------------------------------------------------------------------------- nave, transept, choir

const EAVE = 26.6,
  RIDGE = 36.8,
  AISLE = 13.6,
  LEAN = 19.4;
const NAVE_BAYS = [-39.2, -32.6, -25.9, -19.3, -12.5];
const CHOIR_BAYS = [11.8, 18.3, 24.7];

function lean(out, x0, x1, zOut, zIn, yOut, yIn, color) {
  const s = Math.sign(zOut);
  const p = [[x0, yOut, zOut], [x1, yOut, zOut], [x1, yIn, zIn], [x0, yIn, zIn]];
  quad4(out, 'roof', ...(s > 0 ? p : p.reverse()), color);
  for (const [x, turn] of [[x0, s > 0], [x1, s < 0]]) {
    const t = [[x, yOut, zIn], [x, yOut, zOut], [x, yIn, zIn]];
    tri(out, 'brick', ...(turn ? t : t.reverse()), BRICK);
  }
}

/** One of the sloping brick fins that carry the thrust of the vaults over the aisle roofs. */
function fin(out, x, s, zOut, zIn, yOut, yIn, detail) {
  const F = facade([x, 0], [0, s]);
  const w = 0.62;
  slab(out, 'brick', F, [[zIn, LEAN - 4.5], [zOut, yOut - 3.4], [zOut, yOut], [zIn, yIn]], w, -w, BRICK);
  if (detail > 1) beam(out, 'stone', F.P(zIn, yIn + 0.05, 0), F.P(zOut + 0.2, yOut + 0.05, 0), 1.5, 0.25, COPPER);
}

/**
 * South of the nave the flyers are thin and curved: each springs from a brick pier that stands on the aisle, and between
 * the piers the wall of the inner aisle shows over the roof of the outer one, with a hollow copper coping.
 */
const SOUTH = { z: 11.4, low: 15.3, high: 17.2 };
function curvedFin(out, x, detail) {
  const F = facade([x, 0], [0, 1]);
  const z = SOUTH.z;
  abox(out, 'brick', [x - 1.05, 13, z - 1.5], [x + 1.05, 18.7, z + 0.75], BRICK, { bottom: false });
  const cap = [[x - 1.25, z - 1.7], [x + 1.25, z - 1.7], [x + 1.25, z + 0.95], [x - 1.25, z + 0.95]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [cap[i], cap[(i + 1) % 4]];
    tri(out, 'roof', [b[0], 18.7, b[1]], [a[0], 18.7, a[1]], [x, 19.4, z - 0.4], PATINA);
  }
  const top = [[z - 1.4, 18.8], [z - 3.6, 20.1], [z - 5.4, 22], [4.7, 24]];
  slab(out, 'brick', F, [[4.7, 18], [z - 1.4, 16.4], ...top], 0.32, -0.32, BRICK);
  if (detail > 1)
    for (let i = 0; i + 1 < top.length; i++)
      beam(out, 'roof', F.P(top[i][0], top[i][1] + 0.05, 0), F.P(top[i + 1][0], top[i + 1][1] + 0.05, 0), 0.85, 0.22, PATINA);
}

const bays = (edges) => edges.slice(1).map((b, i) => (edges[i] + b) / 2);

function nave(out, detail) {
  const x0 = -42.8,
    x1 = -5.5;
  abox(out, 'brick', [x0, -1.2, -5.3], [x1, EAVE, 4.7], BRICK, { bottom: false });
  gableRoof(out, 'roof', [x0, -0.3], [x1 + 5, -0.3], 10, EAVE, RIDGE, ROOF, { overhang: 0.25, endSlot: 'brick', endColor: BRICK });
  for (const s of [-1, 1]) {
    const zOut = s > 0 ? 18.1 : -18.2,
      zIn = s > 0 ? 4.7 : -5.3;
    abox(out, 'brick', [x0, -1.2, Math.min(zOut, zIn)], [x1, AISLE, Math.max(zOut, zIn)], BRICK, { bottom: false });
    if (s < 0 || detail === 0) lean(out, x0, x1, zOut + s * 0.35, zIn, AISLE - 0.1, LEAN, SHEET);
    else {
      lean(out, x0, x1, zOut + 0.35, SOUTH.z, AISLE - 0.1, SOUTH.low, SHEET);
      abox(out, 'brick', [x0, AISLE - 0.1, zIn], [x1, SOUTH.high, SOUTH.z], BRICK, { bottom: false });
      lean(out, x0, x1, SOUTH.z + 0.1, zIn, SOUTH.high, LEAN, SHEET);
      if (detail > 1)
        for (const [a, b] of [x0 + 0.1, ...NAVE_BAYS].map((x, i, all) => [x, all[i + 1] ?? x1])) {
          // The coping rises to the pier at each end of its bay.
          const at = (t) => [a + (b - a) * t, SOUTH.high + 0.05 + 1.1 * (2 * t - 1) ** 2];
          const n = 4;
          for (let i = 0; i < n; i++) {
            const [p, q] = [at(i / n), at((i + 1) / n)];
            slab(out, 'brick', facade([0, SOUTH.z], [1, 0]), [[p[0], SOUTH.high - 0.1], [q[0], SOUTH.high - 0.1], q, p], 0.05, -0.45, BRICK);
            beam(out, 'roof', [p[0], p[1] + 0.05, SOUTH.z - 0.2], [q[0], q[1] + 0.05, SOUTH.z - 0.2], 0.75, 0.16, PATINA);
          }
        }
    }
    const F = facade([0, zOut], [s, 0]),
      H = facade([0, zIn], [s, 0]);
    if (detail > 0) fbox(out, 'brick', F, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, AISLE - 0.9, AISLE - 0.1, 0, 0.3, BRICK_DARK);
    if (detail > 1) fbox(out, 'stone', F, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, -1.2, 1.4, 0, 0.25, GRANITE);
    for (const x of NAVE_BAYS) {
      if (detail > 0) buttress(out, F, x * s - 1, x * s + 1, detail > 1 ? [[6, 1.6], [12.6, 1.2]] : [[12.6, 1.5]], detail);
      if (detail > 0 && s > 0) curvedFin(out, x, detail);
      else if (detail > 0) fin(out, x, s, Math.abs(zOut) - 0.4, Math.abs(zIn), AISLE + 1.2, 23.6, detail);
    }
    for (const x of bays([-42.6, ...NAVE_BAYS, -6.4])) {
      light(out, F, x * s, 3.6, 1.35, 8.6, detail, { lights: 3 });
      light(out, H, x * s, 20.6, 1.15, 23.2, detail, { lights: 2 });
    }
    if (detail > 1) fbox(out, 'brick', H, s > 0 ? x0 : -x1, s > 0 ? x1 : -x0, EAVE - 0.7, EAVE, 0, 0.35, BRICK_DARK);
  }
}

function transept(out, detail) {
  const x0 = -5.8,
    x1 = 5.2,
    mid = -0.3;
  abox(out, 'brick', [x0, -1.2, -23], [x1, EAVE, 23], BRICK, { bottom: false });
  gableRoof(out, 'roof', [mid, -22.6], [mid, 22.6], 11, EAVE, RIDGE, ROOF, { overhang: 0.2, endSlot: 'brick', endColor: BRICK });
  const steps = pick(detail, 1, 2, 4, 7);
  for (const s of [-1, 1]) {
    const F = facade([mid, s * 23], [s, 0]);
    // The brick gable stands a little above the roof.
    slab(out, 'brick', F, [[-5.5, EAVE], [5.5, EAVE], [0, 37.6]], 0.05, -0.9, BRICK);
    if (detail > 0) for (const e of [-1, 1]) beam(out, 'roof', F.P(e * 5.7, EAVE, -0.4), F.P(0, 37.8, -0.4), 0.4, 1.3, COPPER);
    if (s > 0) {
      rose(out, F, 0, 30.4, 1.4, 0.12, detail > 1 ? 1 : 0);
      if (detail > 1) for (const [u, y] of [[-2, 28.4], [2, 28.4], [0, 33.6]]) diamond(out, 'stone', F, u, y, 0.4, 0.12, STONE);
    } else {
      // North: a tall window of three lights between two small lancets, on a white course.
      light(out, F, 0, 29.3, 1.2, 32.4, detail, { lights: 3, rise: 1.8, stone: true });
      if (detail > 0) for (const e of [-1, 1]) light(out, F, e * 2.75, 29.2, 0.34, 30.4, Math.min(detail, 2), { lights: 1, rise: 0.6 });
      if (detail > 1) fbox(out, 'stone', F, -4.2, 4.2, 28.6, 28.85, 0, 0.16, STONE);
    }
  }
  if (detail > 1) abox(out, 'stone', [x0 - 0.15, 18.2, -22.9], [x1 + 0.15, 18.55, 22.9], PATINA);
  // South: a tall recessed arch holds the window and, below it, the limestone portal.
  const S = facade([mid, 23], [1, 0]);
  const big = arch({ half: 3.3, low: 0.3, spring: 16.6, rise: 5.6 }, steps);
  const G = facade([mid, 24.6], [1, 0]);
  pierced(out, 'brick', G, [-4.2, 4.2], [-1.2, EAVE - 1.2], big, 0, BRICK);
  fbox(out, 'brick', G, -4.2, 4.2, EAVE - 1.3, EAVE - 0.6, -1.6, 0.25, BRICK_DARK, { bottom: true });
  reveal(out, 'brick', G, big, arch({ half: 2.8, low: 0.3, spring: 16.6, rise: 4.9 }, steps), 0, -1.55, BRICK_DARK);
  light(out, S, 0, 8.6, 2.1, 16.6, detail, { lights: 4, rise: 3.6, stone: true });
  // North: the limestone front with the portal gable and the great rose.
  const NN = facade([mid, -24.3], [-1, 0]);
  fbox(out, 'stone', NN, -4.6, 4.6, -1.2, 23.4, -1.4, 0, STONE_SHADE, { bottom: false });
  rose(out, NN, 0, 18, 3.85, 0.12, detail);
  for (const [F, w, y, apex, top, gable] of [
    [S, 2.9, 4.2, 3.2, 7.8, 0],
    [NN, 3.4, 4.1, 3.6, 7.9, 12.8],
  ]) {
    if (detail === 0) continue;
    const hole = (t) => arch({ half: w * 0.92 - (w * 0.92 - 1.5) * t, low: 0.35, spring: y, rise: apex - 1.4 * t }, steps);
    const d = 1.1;
    pierced(out, 'stone', F, [-w, w], [-1.2, top], hole(0), d, STONE);
    const orders = pick(detail, 1, 1, 3, 5);
    for (let i = 0; i < orders; i++) {
      const a = d - (0.95 * i) / orders,
        b = d - (0.95 * (i + 1)) / orders;
      reveal(out, 'stone', F, hole(i / orders), hole((i + 0.55) / orders), a, a - 0.04, i % 2 ? STONE : STONE_SHADE);
      reveal(out, 'stone', F, hole((i + 0.55) / orders), hole((i + 1) / orders), a - 0.04, b, STONE);
    }
    pane(out, 'stone', F, [[-1.5, 3.7], ...hole(1).slice(1, -1), [1.5, 3.7]], 0.15, STONE);
    flat(out, 'door', F, -1.5, 1.5, 0.35, 3.7, 0.15, DOOR);
    for (const e of [-1, 1]) quad4(out, 'stone', ...(e < 0 ? [F.P(-w, -1.2, 0), F.P(-w, -1.2, d), F.P(-w, top, d), F.P(-w, top, 0)] : [F.P(w, -1.2, d), F.P(w, -1.2, 0), F.P(w, top, 0), F.P(w, top, d)]), STONE);
    if (gable) {
      slab(out, 'stone', F, [[-w, top], [w, top], [0, gable]], d, 0.02, STONE);
      if (detail > 1) {
        ringOf(out, F, 0, 9.5, 0.95, d + 0.08, 10, 0.26);
        for (const e of [-1, 1]) beam(out, 'stone', F.P(e * (w + 0.1), top - 0.1, d), F.P(0, gable + 0.3, d), 0.35, 0.35, STONE);
      }
    } else fbox(out, 'stone', F, -w - 0.1, w + 0.1, top, top + 0.4, 0, d + 0.15, STONE);
    if (detail > 1) {
      fbox(out, 'stone', F, -0.2, 0.2, 0.35, 3.7, 0.15, 0.45, STONE);
      fbox(out, 'stone', F, -w - 0.12, w + 0.12, -1.2, 0.33, 0, d + 1.4, GRANITE);
    }
  }
  // North buttresses stand square, the southern ones at 45 degrees.
  for (const [a, b] of [[-7.8, -4.7], [3.6, 6.7]]) {
    const F = facade([0, -23], [-1, 0]);
    fbox(out, 'brick', F, -b, -a, -1.2, 28, -2, 4.1, BRICK, { bottom: false });
    fbox(out, 'brick', F, -b - 0.2, -a + 0.2, 27.3, 28.2, -2, 4.3, BRICK_DARK, { bottom: true });
    if (detail > 0) extrude(out, 'roof', [[a - 0.1, -27.2], [b + 0.1, -27.2], [b + 0.1, -21], [a - 0.1, -21]], 28.2, 28.6, COPPER);
    if (detail > 1) {
      fbox(out, 'stone', F, -b - 0.2, -a + 0.2, 3.3, 3.6, -0.5, 4.3, STONE);
      fbox(out, 'stone', F, -b - 0.3, -a + 0.3, -1.2, 1.6, -0.5, 4.4, GRANITE);
      fbox(out, 'stone', F, -b - 0.12, -a + 0.12, 14.2, 14.6, -0.5, 4.3, PATINA);
    }
  }
  for (const s of [-1, 1]) {
    const c = [mid + s * 6.6, 23];
    const turn = (r, y, Y, color, slot = 'brick') =>
      extrude(out, slot, [[c[0], c[1] - r], [c[0] + r, c[1]], [c[0], c[1] + r], [c[0] - r, c[1]]], y, Y, color, { bottom: y > 0 });
    turn(3.5, -1.2, 27, BRICK);
    turn(3.75, 26.4, 27.4, BRICK_DARK);
    if (detail > 0) turn(3.5, 27.4, 27.9, COPPER, 'roof');
    if (detail > 1) {
      turn(3.8, -1.19, 1.6, GRANITE, 'stone');
      turn(3.68, 3.9, 4.2, STONE, 'stone');
      turn(3.72, 14.4, 14.8, PATINA, 'stone');
    }
  }
}

/** The wall line of the choir and its chapels, from the north side round the east to the south. */
const CHEVET = [
  [6.3, -21.4], [30.9, -21.4], [35.6, -19.1], [36.3, -16.8], [40.7, -16.9], [44.6, -13.2], [44.8, -8.7], [47, -6.6],
  [50.8, -6.6], [54.4, -2.7], [54.4, 2.7], [51.1, 6.3], [47.1, 6.4], [45.3, 8.3], [45.3, 12.6], [41.5, 16.5], [37.4, 16.7],
  [36.3, 19.1], [32.3, 21.2], [6.9, 21.1],
];
const CHAPELS = [
  { c: [38.2, -10.3], ring: [[35.6, -16.8], [40.7, -16.9], [44.6, -13.2], [44.8, -7.8], [40.9, -3.9], [35.8, -3.7], [31.7, -7.3], [31.7, -12.4]] },
  { c: [47.6, 0], ring: [[45, -6.6], [50.8, -6.6], [54.4, -2.7], [54.4, 2.7], [51.1, 6.3], [45.6, 6.4], [41.3, 2.7], [41.2, -2.7]] },
  { c: [38.8, 9.8], ring: [[36, 3.3], [40.9, 3.2], [45.3, 7], [45.3, 12.6], [41.5, 16.5], [36.6, 16.5], [32.5, 12.5], [32.5, 7.1]] },
];
const APSE = [[30.4, -5], [33.4, -2.6], [33.4, 2.2], [30.4, 4.7]];

function choir(out, detail) {
  const top = 14.4;
  extrude(out, 'brick', CHEVET, -1.2, top, BRICK, { topSlot: 'roof', topColor: SHEET });
  // Upper choir with its polygonal end and hipped roof.
  const high = [[5, -5], ...APSE, [5, 4.7]];
  extrude(out, 'brick', high, -1.2, EAVE, BRICK);
  const ridge = [30, RIDGE, -0.15];
  const e = (p, g = 0.3) => [p[0] + (p[0] > 32 ? g : 0), EAVE - 0.05, p[1] + Math.sign(p[1]) * g];
  quad4(out, 'roof', [-0.5, EAVE - 0.05, 5], e(APSE[3]), ridge, [-0.5, RIDGE, -0.15], ROOF);
  quad4(out, 'roof', e(APSE[0]), [-0.5, EAVE - 0.05, -5.3], [-0.5, RIDGE, -0.15], ridge, ROOF);
  for (let i = 0; i < 3; i++) tri(out, 'roof', e(APSE[i + 1]), e(APSE[i]), ridge, ROOF);
  // Lean-to roofs of the choir aisles and the ambulatory.
  lean(out, 5.2, 30.9, 21.4, 4.7, top - 0.05, LEAN, SHEET);
  lean(out, 5.2, 30.9, -21.7, -5, top - 0.05, LEAN, SHEET);
  const outer = [[30.9, -21.6], [36.2, -18], [44.6, -10], [47, -3], [47, 3], [45, 10], [37.4, 17.6], [30.9, 21.4]],
    inner = [[30.9, -4.6], [30.9, -4.6], [33.4, -2.6], [33.4, -2.6], [33.4, 2.2], [33.4, 2.2], [30.9, 4.3], [30.9, 4.3]];
  for (let i = 0; i + 1 < outer.length; i++) {
    const [a, b, c, d] = [outer[i + 1], outer[i], inner[i], inner[i + 1]];
    if (Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.01) tri(out, 'roof', [a[0], top, a[1]], [b[0], top, b[1]], [c[0], LEAN, c[1]], SHEET);
    else {
      tri(out, 'roof', [a[0], top, a[1]], [b[0], top, b[1]], [c[0], LEAN, c[1]], SHEET);
      tri(out, 'roof', [a[0], top, a[1]], [c[0], LEAN, c[1]], [d[0], LEAN, d[1]], SHEET);
    }
  }
  for (const { c, ring } of CHAPELS)
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        b = ring[(i + 1) % ring.length];
      const grow = (p) => [c[0] + (p[0] - c[0]) * 1.05, top + 0.05, c[1] + (p[1] - c[1]) * 1.05];
      tri(out, 'roof', grow(b), grow(a), [c[0], 18.6, c[1]], COPPER);
    }
  // Windows and buttresses follow the mapped wall.
  for (let i = 0; i + 1 < CHEVET.length; i++) {
    const F = wallFace(CHEVET[i + 1], CHEVET[i]);
    if (detail > 0) fbox(out, 'brick', F, -0.1, F.length + 0.1, top - 0.8, top + 0.1, -0.2, 0.3, BRICK_DARK, { bottom: true });
    if (detail > 1) {
      fbox(out, 'stone', F, 0, F.length, -1.2, 1.6, 0, 0.28, GRANITE);
      fbox(out, 'stone', F, 0, F.length, 3.6, 3.9, 0, 0.18, STONE);
    }
    if (F.length > 20 || F.length < 4) continue;
    light(out, F, F.length / 2, 4.4, F.length > 5 ? 1.35 : 1.05, 9.6, detail, { lights: 3 });
  }
  const s3 = detail > 1 ? [[4, 2.5], [9.4, 2], [13.4, 1.5]] : [[13.4, 2.1]];
  for (const s of [-1, 1]) {
    const z = s > 0 ? 21.15 : -21.4;
    const F = facade([0, z], [s, 0]),
      H = facade([0, s > 0 ? 4.7 : -5], [s, 0]);
    for (const x of CHOIR_BAYS) {
      if (detail > 0) buttress(out, F, x * s - 1.1, x * s + 1.1, s3, detail);
      if (detail > 1)
        choirFin(out, x, s);
    }
    for (const x of bays([7.2, ...CHOIR_BAYS, 30.6])) {
      light(out, F, x * s, 4.4, 1.35, 9.6, detail, { lights: 3 });
      light(out, H, x * s, 20.8, 1.2, 23.3, detail, { lights: 3 });
    }
    if (detail > 1) fbox(out, 'brick', H, s > 0 ? 5 : -30.4, s > 0 ? 30.4 : -5, EAVE - 0.7, EAVE - 0.06, 0, 0.32, BRICK_DARK);
  }
  for (let i = 0; i < 3; i++) {
    const F = wallFace(APSE[i + 1], APSE[i]);
    light(out, F, F.length / 2, 20.8, 1, 23.3, detail, { lights: 2 });
    if (detail > 1) fbox(out, 'brick', F, 0, F.length, EAVE - 0.7, EAVE - 0.06, 0, 0.32, BRICK_DARK);
  }
  if (detail > 0)
    for (const [x, z, a] of [
      [31.8, -21.2, -1.2], [36.7, -17.9, -0.35], [41.2, -17, -1.2], [44.7, -13.6, -0.45], [45.6, -7.9, 0], [51.2, -6.7, -1.2], [54.4, -3.1, -0.45],
      [54.4, 2.4, 0.45], [51.4, 6.4, 1.2], [45.9, 7.6, 0], [45.3, 12.9, 0.45], [41.8, 16.4, 1.15], [37.1, 17.6, 0.3], [32.2, 21.2, 1.2],
    ]) {
      const F = facade([x, z], [Math.sin(a), -Math.cos(a)]);
      buttress(out, F, -1.05, 1.05, s3.map(([y, d]) => [y, d * 0.95]), detail === 3 ? 3 : detail);
      fbox(out, 'brick', F, -1.05, 1.05, 10, 13.4, -1.2, 0.05, BRICK, { bottom: true });
    }
  // The copper angel on the end of the ridge.
  if (detail > 0) {
    lathe(out, 'spire', [30, -0.15], [[36, 0.9, 0.9], [38, 0.35, 0.35], [40, 0.5, 0.5], [41.4, 0.42, 0.42], [42, 0.1, 0.1]], detail === 3 ? 8 : 4, COPPER);
    if (detail > 1)
      for (const s of [-1, 1]) quad4(out, 'spire', [29.8, 40.2, -0.15], [29.4, 40.4, -0.15 + s * 0.7], [29.4, 42.4, -0.15 + s * 0.8], [29.8, 41.4, -0.15], COPPER);
  }
}

/** The fleche over the crossing: two open stages behind pinnacled posts, a needle and the weathercock. */
function fleche(out, detail) {
  const c = [-0.2, -0.3],
    R = Math.PI / 8;
  const go = (list, color = BLACK, sides = 8) =>
    lathe(out, 'spire', c, list.map(([y, r]) => [y, r, r]), sides, color, { rotation: R });
  go([[30, 3.1], [38.6, 2.9], [38.8, 3.2], [39.4, 3.2]], BLACK_PALE);
  if (detail < 2) go([[39.4, 2.5], [47.6, 2.3], [47.8, 2.8], [48.6, 2], [57, 1.2], [73, 0.12]]);
  else {
    go([[39.4, 1.7], [47.4, 1.6], [47.6, 2.7], [48.2, 2.7], [49, 1.9], [57, 1.25], [57.3, 1.5], [57.8, 1.1], [73.4, 0.12]]);
    for (let i = 0; i < 8; i++) {
      const a = R + (i * Math.PI) / 4;
      const p = [c[0] + 2.65 * Math.cos(a), c[1] + 2.65 * Math.sin(a)];
      lathe(out, 'spire', p, [[39.4, 0.36, 0.36], [48.4, 0.3, 0.3], [48.6, 0.42, 0.42], [52.4, 0.03, 0.03]], detail === 3 ? 6 : 4, BLACK_PALE);
      const b = a + R;
      const F = facade([c[0] + 2.4 * Math.cos(b), c[1] + 2.4 * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
      fan(out, 'spire', [F.P(-0.9, 46.8, 0.15), F.P(0.9, 46.8, 0.15), F.P(0, 50, 0)], BLACK_PALE);
      fan(out, 'spire', [F.P(0.9, 46.8, -0.05), F.P(-0.9, 46.8, -0.05), F.P(0, 50, -0.1)], BLACK_PALE);
      if (detail === 3) {
        fbox(out, 'spire', F, -0.8, 0.8, 42.9, 43.2, -0.1, 0.1, BLACK_PALE, { bottom: true });
        const G = facade([c[0] + 1.35 * Math.cos(b), c[1] + 1.35 * Math.sin(b)], [Math.sin(b), -Math.cos(b)]);
        slab(out, 'spire', G, [[-0.3, 56], [0.3, 56], [0, 59.4]], 0.3, -0.5, BLACK_PALE);
      }
    }
  }
  beam(out, 'spire', [c[0], 72.6, c[1]], [c[0], 77, c[1]], 0.22, 0.22, BLACK);
  if (detail > 1) {
    lathe(out, 'spire', c, [[73, 0.2, 0.2], [73.6, 0.5, 0.5], [74.2, 0.2, 0.2]], 6, COPPER);
    fbox(out, 'spire', facade([c[0], c[1] + 0.08], [1, 0]), -0.6, 0.6, 76.4, 77.3, -0.16, 0, COPPER, { bottom: true });
  }
}

/** From kilometers away: the pair of towers with their needles, the long roof cross and the fleche. */
function skyline(out) {
  const box = (lo, hi, slot = 'brick', color = BRICK) => abox(out, slot, lo, hi, color, { bottom: false });
  const mid = (X0 + X1) / 2;
  for (const c of TOWERS) {
    box([X0, -1.2, c - HALF], [X1, TOP, c + HALF]);
    box([X0 - 1.8, -1.2, c - HALF + 0.3], [X1 - 0.5, 30, c + HALF - 0.3]);
    for (const F of [facade([X0, c], [0, 1]), facade([X1, c], [0, -1]), facade([mid, c + HALF], [1, 0]), facade([mid, c - HALF], [-1, 0])]) {
      pane(out, 'glass', F, arch({ half: 1.8, low: 43.6, spring: 52, rise: 3.7 }, 1), 0.12, DARK);
      flat(out, 'stone', F, -7.4, 7.4, 42.2, 42.9, 0.12, COPPER);
      tri(out, 'brick', F.P(-3.4, TOP, 0), F.P(3.4, TOP, 0), F.P(0, 69.2, 0), BRICK);
    }
    needle(out, [mid, c], 0);
  }
  box([-57.4, -1.2, -3.8], [-42.6, 41, 3.8]);
  const W = facade([-57.4, 0], [0, 1]);
  rose(out, W, 0, 26.8, 3.2, 0.12, 0);
  pane(out, 'stone', W, arch({ half: 3.2, low: 0, spring: 6.4, rise: 9 }, 1), 0.12, STONE);
  flat(out, 'glass', W, -3.5, 3.5, 34.4, 39, 0.12, DARK);
  nave(out, 0);
  transept(out, 0);
  choir(out, 0);
  fleche(out, 0);
}

function build(out, detail) {
  towers(out, detail);
  front(out, detail);
  nave(out, detail);
  transept(out, detail);
  choir(out, detail);
  fleche(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), {
    over: ['brick', 'roof', 'spire', 'stone', 'door', 'glass'],
  });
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
