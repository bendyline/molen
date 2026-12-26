/**
 * W Amman: a dark glass tower split from top to bottom by a cleft with pale stone cheeks.
 *
 * Meters. +Z is the east front, +X north, y = 0 the street on the north side. The podium follows the
 * outline of OpenStreetMap way 909380543. The tower front, the cleft, the crown and the leaning lower
 * south edge were measured in an open photograph taken from the east; the other sides repeat its glazing.
 */
import {
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { graph: 'stone_travertine', slot: 'wall', roughness: 0.8, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.15 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.85, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.1 },
};

const C = {
  stone: rgb('dbd0bc'),
  podium: rgb('d3c6ae'),
  coping: rgb('e6decf'),
  roof: rgb('b9b7b0'),
  deck: rgb('cfc8ba'),
  frame: rgb('4a5d69'),
  strip: rgb('5b7481'),
  band: rgb('7c949d'),
  dark: rgb('2c3f50'),
  shop: rgb('2b3238'),
  steel: rgb('c4c8c6'),
  back: rgb('9fb0b4'),
  base: rgb('8f8878'),
  pool: rgb('5fa3b4'),
};
const shade = (c, f) => c.map((v) => Math.min(1, v * f));

const FOOT = -6;
const DECK = 20;
const EAST = 25.8;
const NORTH = 22.5;
const SOUTH = -16;
const BACK = -8;
const TOP = 149.3;
const LEAN = 33.6;
const CLEFT = [-1.3, 10.6];
const DEPTH = 5;
const LOGGIA = 145.3;
const STORY = 3.72;
// Outline of the way, north corner of the east side first.
const OUTLINE = [[22.98, 26.15], [-24.93, 26.15], [-11.59, -23.1], [-5.57, -28], [22.16, -28.8], [22.77, -26.5]];

const crown = (x) => 152.6 - 0.0115 * (x - 5.3) ** 2;
/** Inner edges of the stone cheeks: a narrow slot below, opening like a funnel to the full cleft. */
const innerSouth = (y) => (y < 126.6 ? 2.1 : 2.1 - (3.4 * (y - 126.6)) / (TOP - 126.6));
const innerNorth = (y) => (y < 117 ? 5.1 : 5.1 + (5.5 * (y - 117)) / (TOP - 117));
/** The south edge stands back near the ground and leans out to the full plan. */
const lean = (y) => (y < LEAN ? (LEAN - y) * 0.28 : 0);

/** A glazed face: `at(u, y, d)` gives the point, `windows` the dark panes as spans along u. */
function glazing(out, level, at, spans, y0, y1, windows, lines, plain = 0) {
  const quad = (u0, u1, a, b, d, color) => quad4(out, 'glass', at(u0, a, d), at(u1, a, d), at(u1, b, d), at(u0, b, d), color);
  const [u0, u1] = spans;
  const cut = y0 < LEAN && y1 > LEAN ? [y0, LEAN, y1] : [y0, y1];
  for (let i = 0; i + 1 < cut.length; i++) quad(u0, u1, cut[i], cut[i + 1], 0, C.strip);
  const count = Math.round((y1 - plain - y0) / STORY);
  const story = (y1 - plain - y0) / count;
  const step = level > 1 ? 4 : 1;
  for (let i = 0; i < count; i += step) {
    const a = y0 + i * story;
    const h = story * Math.min(step, count - i);
    if (level < 2) quad(u0, u1, a, a + story * 0.2, 0.05, shade(C.band, 0.94 + ((i * 7) % 5) * 0.03));
    windows.forEach(([w0, w1], k) => {
      quad(w0, w1, a + story * 0.27, a + h - story * 0.06, 0.05, shade(C.dark, 0.85 + ((i * 11 + k * 5) % 7) * 0.06));
    });
  }
  // The top stories have an even grid without dark panes.
  if (plain && level < 2) for (let y = y1 - plain; y < y1 - 0.5; y += plain / 3) quad(u0, u1, y, y + 0.35, 0.05, C.band);
  if (level === 0) for (const u of lines) quad(u - 0.05, u + 0.05, y0, y1, 0.1, C.frame);
}
const lines = (u0, u1, n) => Array.from({ length: n + 1 }, (_, i) => u0 + ((u1 - u0) * i) / n);

/** Alternating wide and narrow panes for the sides that no photograph shows. */
function rhythm(u0, u1, pitch) {
  const n = Math.round((u1 - u0) / pitch);
  const p = (u1 - u0) / n;
  return Array.from({ length: n }, (_, i) => [u0 + i * p + p * 0.12, u0 + i * p + p * (i % 2 ? 0.62 : 0.86)]);
}

function tower(out, level) {
  const front = (u, y, d) => [u, y, EAST + d];
  // South half of the front. Its outer edge leans, so it is drawn in fractions of the width.
  const half = (u, y, d) => [CLEFT[0] - (CLEFT[0] - u) * (1 - lean(y) / (CLEFT[0] - SOUTH)), y, EAST + d];
  const w = CLEFT[0] - SOUTH;
  const span = (f) => SOUTH + f * w;
  const south = [[span(0.08), span(0.4)], [span(0.5), span(0.83)]];
  if (level < 2) {
    glazing(out, level, half, [SOUTH, CLEFT[0]], DECK, LEAN, south, []);
    glazing(out, level, half, [SOUTH, CLEFT[0]], LEAN, TOP, south, lines(SOUTH, CLEFT[0], 12), 11);
  } else glazing(out, level, half, [SOUTH, CLEFT[0]], DECK, TOP, south, [], 11);
  const v = NORTH - CLEFT[1];
  glazing(out, level, front, [CLEFT[1], NORTH], DECK, TOP - 3.4, [[CLEFT[1], CLEFT[1] + 0.28 * v], [CLEFT[1] + 0.42 * v, CLEFT[1] + 0.86 * v]], lines(CLEFT[1], NORTH, 9), 7.6);
  // The north half ends under the curved crown.
  const cuts = level > 1 ? [CLEFT[1], NORTH] : [CLEFT[1], 14.6, 18.6, NORTH];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    quad4(out, 'glass', [a, TOP - 3.4, EAST], [b, TOP - 3.4, EAST], [b, crown(b) - 0.5, EAST], [a, crown(a) - 0.5, EAST], C.strip);
  }

  // The other three sides: north, west and the leaning south side.
  const north = (u, y, d) => [NORTH + d, y, EAST - u];
  const depth = EAST - BACK;
  glazing(out, level, north, [0, depth], DECK, TOP - 2.6, rhythm(1, depth - 1, level > 1 ? 11 : 4.4), lines(0, depth, 22), 8.4);
  const west = (u, y, d) => [NORTH - u, y, BACK - d];
  const back = SOUTH + (depth * 13.34) / 49.25;
  const across = (y) => NORTH - back - lean(y);
  const westAt = (u, y, d) => west((u / (NORTH - back)) * across(y), y, d);
  const side = (u, y, d) => {
    const t = u / depth;
    return [SOUTH + lean(y) + t * (back - SOUTH) - d * 0.965, y, BACK + (EAST - BACK) * (1 - t) - d * 0.261];
  };
  // Seen from outside, u runs from the west end to the east end on the south side.
  const southAt = (u, y, d) => side(depth - u, y, d);
  for (const [face, length, n] of [[westAt, NORTH - back, 19], [southAt, depth, 22]]) {
    const panes = rhythm(1, length - 1, level > 1 ? 11 : 4.4);
    if (level < 2) {
      glazing(out, level, face, [0, length], DECK, LEAN, panes, []);
      glazing(out, level, face, [0, length], LEAN, TOP, panes, lines(0, length, n), 11);
    } else glazing(out, level, face, [0, length], DECK, TOP, panes, [], 11);
  }

  // The cleft: two splayed stone cheeks and a recessed strip of glass between them.
  const z = EAST - DEPTH;
  const steps = level > 1 ? [DECK, 117, 126.6, TOP] : [DECK, 60, 100, 117, 126.6, 134, 141, LOGGIA, TOP];
  for (let i = 0; i + 1 < steps.length; i++) {
    const [a, b] = [steps[i], steps[i + 1]];
    quad4(out, 'stone', [CLEFT[0], a, EAST], [innerSouth(a), a, z], [innerSouth(b), b, z], [CLEFT[0], b, EAST], C.stone);
    quad4(out, 'stone', [innerNorth(a), a, z], [CLEFT[1], a, EAST], [CLEFT[1], b, EAST], [innerNorth(b), b, z], C.stone);
  }
  const slot = (u, y, d) => [innerSouth(y) + u * (innerNorth(y) - innerSouth(y)), y, z + d];
  const parts = [DECK, 117, 126.6, LOGGIA];
  for (let i = 0; i < 3; i++) glazing(out, level, slot, [0, 1], parts[i], parts[i + 1], [[0.14, 0.86]], []);
  if (level < 2) {
    // Pale edges where the stone meets the front.
    const F = facade([0, EAST], [1, 0]);
    fbox(out, 'metal', F, CLEFT[0] - 0.18, CLEFT[0] + 0.06, DECK, TOP, -0.2, 0.22, C.coping);
    fbox(out, 'metal', F, CLEFT[1] - 0.06, CLEFT[1] + 0.18, DECK, crown(CLEFT[1]) - 0.5, -0.2, 0.22, C.coping);
    fbox(out, 'metal', F, NORTH - 0.3, NORTH + 0.02, DECK, TOP - 2.6, -0.2, 0.2, C.steel);
  }
}

function top(out, level) {
  const z = EAST - DEPTH;
  // Flat roof of the south half with a thin projecting edge.
  const back = SOUTH + ((EAST - BACK) * 13.34) / 49.25;
  extrude(out, 'metal', [[SOUTH - 0.8, EAST + 0.7], [CLEFT[0] + 0.1, EAST + 0.7], [CLEFT[0] + 0.1, BACK - 0.5], [back - 0.6, BACK - 0.5]], TOP - 0.05, TOP + 0.35, C.steel, { bottom: true, topSlot: 'roof', topColor: C.roof });
  // Roof between the halves and the open loggia at the head of the cleft.
  quad4(out, 'roof', [CLEFT[0], LOGGIA, z + 0.01], [CLEFT[1], LOGGIA, z + 0.01], [CLEFT[1], LOGGIA, 15], [CLEFT[0], LOGGIA, 15], C.deck);
  for (const [a, b] of [[[CLEFT[0], z], [CLEFT[0], 15]], [[CLEFT[1], 15], [CLEFT[1], z]]])
    quad4(out, 'stone', [a[0], LOGGIA, a[1]], [b[0], LOGGIA, b[1]], [b[0], crown(b[0]) - 0.5, b[1]], [a[0], crown(a[0]) - 0.5, a[1]], C.stone);
  // Plant room under the crown: its back wall closes the loggia, its sides follow the curve.
  const n = level > 1 ? 4 : 10;
  const x0 = -5;
  const xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((NORTH - x0) * i) / n);
  const low = TOP - 4;
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const color = i % 3 === 1 ? C.band : C.back;
    quad4(out, 'glass', [a, low, 15], [b, low, 15], [b, crown(b) - 0.5, 15], [a, crown(a) - 0.5, 15], color);
    quad4(out, 'glass', [b, low, BACK + 0.02], [a, low, BACK + 0.02], [a, crown(a) - 0.5, BACK + 0.02], [b, crown(b) - 0.5, BACK + 0.02], C.strip);
  }
  quad4(out, 'glass', [x0, low, BACK + 0.02], [x0, low, 15], [x0, crown(x0) - 0.5, 15], [x0, crown(x0) - 0.5, BACK + 0.02], C.back);
  quad4(out, 'glass', [NORTH, TOP - 2.6, EAST], [NORTH, TOP - 2.6, BACK], [NORTH, crown(NORTH) - 0.5, BACK], [NORTH, crown(NORTH) - 0.5, EAST], C.strip);
  // Curved crown: a thin arched roof with ribs, projecting on all sides.
  const span = Array.from({ length: n + 1 }, (_, i) => -7.3 + (32.3 * i) / n);
  const [near, far] = [EAST + 1.3, BACK - 1.2];
  for (let i = 0; i < n; i++) {
    const [a, b] = [span[i], span[i + 1]];
    const [p, q] = [crown(a), crown(b)];
    quad4(out, 'metal', [a, p, near], [b, q, near], [b, q, far], [a, p, far], C.steel);
    quad4(out, 'metal', [a, p - 0.45, far], [b, q - 0.45, far], [b, q - 0.45, near], [a, p - 0.45, near], C.steel);
    quad4(out, 'metal', [a, p - 0.45, near], [b, q - 0.45, near], [b, q, near], [a, p, near], C.coping);
    quad4(out, 'metal', [b, q - 0.45, far], [a, p - 0.45, far], [a, p, far], [b, q, far], C.coping);
  }
  for (const [x, flip] of [[-7.3, false], [25, true]]) {
    const y = crown(x);
    const e = [[x, y - 0.45, far], [x, y - 0.45, near], [x, y, near], [x, y, far]];
    quad4(out, 'metal', ...(flip ? [e[1], e[0], e[3], e[2]] : e), C.coping);
  }
  if (level) return;
  for (let x = -6.6; x < 25; x += 1.55) {
    const y = crown(x);
    const F = facade([x, near + 0.12], [1, 0]);
    fbox(out, 'metal', F, -0.11, 0.11, y - 0.05, y + 0.36, far - near - 0.24, 0, C.steel);
  }
  const F = facade([0, z], [1, 0]);
  fbox(out, 'metal', F, innerSouth(LOGGIA) - 0.05, innerNorth(LOGGIA) + 0.05, LOGGIA - 0.35, LOGGIA + 0.1, -0.2, 0.3, C.coping, { bottom: true });
  fbox(out, 'metal', F, CLEFT[0] + 0.1, CLEFT[1] - 0.1, LOGGIA + 1.05, LOGGIA + 1.15, 0, 0.08, C.steel, { bottom: true });
  // Mast and cleaning cradle at the north end of the roof.
  lathe(out, 'metal', [21.6, 22], [[crown(21.6), 0.09, 0.09], [153, 0.06, 0.06]], 5, C.steel);
  fbox(out, 'metal', facade([19, 22.6], [1, 0]), 0, 2.4, crown(19) + 0.1, crown(19) + 1.2, -1, 0, C.steel);
}

/** Stone podium on the mapped outline: shops at the street, three stone stories with long slots above. */
function podium(out, level) {
  extrude(out, 'base', OUTLINE, FOOT, 0.4, C.base);
  extrude(out, 'stone', OUTLINE, 0.4, DECK + 1.1, C.podium, { top: false });
  const inner = [[22.4, 25.6], [-24.1, 25.6], [-11.1, -22.6], [-5.2, -27.4], [21.6, -28.2], [22.2, -26.4]];
  extrude(out, 'roof', inner, DECK - 1, DECK, C.deck);
  extrude(out, 'metal', OUTLINE, DECK + 1.1, DECK + 1.35, C.coping, { holes: [inner], bottom: false });
  extrude(out, 'stone', inner, DECK, DECK + 1.1, C.podium, { top: false });
  if (level > 1) {
    for (const [i, j] of [[0, 1], [5, 0], [1, 2], [3, 4]]) {
      const F = side(OUTLINE[i], OUTLINE[j]);
      quad4(out, 'glass', F.at(1, 1, 0.06), F.at(F.length - 1, 1, 0.06), F.at(F.length - 1, 4.4, 0.06), F.at(1, 4.4, 0.06), C.shop);
    }
    return;
  }
  for (const [i, j] of [[0, 1], [1, 2], [3, 4], [5, 0]]) {
    const F = side(OUTLINE[i], OUTLINE[j]);
    const n = Math.max(2, Math.round(F.length / 6));
    const p = (F.length - 1.6) / n;
    for (let k = 0; k < n; k++) {
      const u = 0.8 + k * p + 0.45;
      pane(out, F, u, u + p - 0.9, 0.5, 4.5, C.shop, level);
    }
    // Slots of changing length, like the bedding of cut rock.
    for (let s = 0; s < 3; s++) {
      let u = 1.4 + ((s * 5 + i * 3) % 4);
      for (let k = 0; u < F.length - 4; k++) {
        const l = 4 + ((k * 7 + s * 5 + i) % 5) * 1.7;
        const e = Math.min(F.length - 1.4, u + l);
        pane(out, F, u, e, 6.8 + s * 4.5, 9.4 + s * 4.5, C.dark, level);
        u = e + 1.5 + ((k + s) % 3) * 1.1;
      }
    }
  }
  // Canopy toward the mapped driveway on the avenue and a pool on the western deck.
  const N = side(OUTLINE[5], OUTLINE[0]);
  fbox(out, 'metal', N, 6, 19, 4.9, 5.3, 0, 2.4, C.steel, { bottom: true });
  extrude(out, 'glass', [[2, -13], [16, -13], [16, -20], [2, -20]], DECK - 0.1, DECK + 0.12, C.pool);
}
/** A wall of the podium seen from outside, with u from its left end. */
function side(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  // The outline runs so that the outside lies on the left; walk it backwards to have u to the right.
  const F = facade(b, [-dx, -dz]);
  const n = [dz, -dx];
  const s = n[0] * (a[0] - 4) + n[1] * a[1] > 0 ? 1 : -1;
  return { ...F, length, at: (u, y, d) => [b[0] - dx * u + n[0] * s * d, y, b[1] - dz * u + n[1] * s * d] };
}
function pane(out, F, u0, u1, y0, y1, color, level) {
  quad4(out, 'glass', F.at(u0, y0, 0.05), F.at(u1, y0, 0.05), F.at(u1, y1, 0.05), F.at(u0, y1, 0.05), color);
  if (level) return;
  fbox(out, 'stone', F, u0 - 0.12, u1 + 0.12, y1, y1 + 0.22, 0, 0.28, C.coping, { bottom: true });
  fbox(out, 'stone', F, u0 - 0.12, u1 + 0.12, y0 - 0.22, y0, 0, 0.28, C.coping, { bottom: true });
}

function hotel(out, level) {
  podium(out, level);
  tower(out, level);
  top(out, level);
}
const over = ['base', 'stone', 'roof', 'metal', 'glass'];
const finish = (build) => layered(outward(build), { over, grade: 0 });
export const buildMaster = finish((out) => hotel(out, 0));
export const buildStreet = buildMaster;
export const buildDistrict = finish((out) => hotel(out, 1));
export const buildSkyline = finish((out) => hotel(out, 3));
