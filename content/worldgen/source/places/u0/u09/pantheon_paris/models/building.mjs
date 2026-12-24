/**
 * The Panthéon in Paris: Jacques-Germain Soufflot's church of Sainte-Geneviève (1757-1790). A Greek cross
 * of windowless limestone walls under a garland frieze and balustrade, the Corinthian portico with
 * David d'Angers' pediment, slate roofs over the four arms, and the dome: a ring of 32 columns, an attic of
 * sixteen arched windows, the ribbed lead shell and its lantern and cross.
 *
 * Frame (footprint.json): origin under the dome, +X runs to the east end and -X to the portico (rue
 * Soufflot), +Z is south. The plan and the storey heights are the mapped building parts; the dome is
 * measured from a long-lens view from Notre-Dame. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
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
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.92 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.82 },
  lead: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.66, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.7 },
};

const STONE = rgb('d9cba6'),
  PALE = rgb('e0d6bd'),
  DRUM = rgb('d5ccb5'),
  SHADE = rgb('8d8470'),
  DARK = rgb('6d6656'),
  STEP = rgb('b9b2a2');
const SLATE = rgb('4b515a'),
  LEAD = rgb('8b949c'),
  RIB = rgb('78828b'),
  FLASH = rgb('a4a9ab');
const GLASS = rgb('3b444a'),
  BRONZE = rgb('2c3532'),
  GILT = rgb('b08a35'),
  IRON = rgb('3a4040');

const C = [0.2, 0.2]; // the dome's axis
const FLOOR = 2.4; // the portico's floor, above the forecourt
const CAPITALS = 20.3; // underside of the entablature
const CORNICE = 23.8;
const PARAPET = 25.5;
const EAVE = 25.7;
const RIDGE = 32;

const W = facade([-60.4, 0], [0, 1]); // the portico: u is z
const S = facade([0, 39.8], [1, 0]); // u is x
const N = facade([0, -39.8], [-1, 0]); // u is -x
const E = facade([43.9, 0], [0, -1]); // u is -z

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const block = (out, slot, x0, z0, x1, z1, y, Y, color) =>
  abox(out, slot, [x0, y, z0], [x1, Y, z1], color, { bottom: false });
/** A box growing out of a wall: front, ends, top and underside, but no back against the wall. */
function stud(out, slot, F, a, b, y, Y, d0, d1, color, { bottom = true } = {}) {
  const P = F.P;
  quad4(out, slot, P(a, y, d1), P(b, y, d1), P(b, Y, d1), P(a, Y, d1), color);
  quad4(out, slot, P(a, y, d0), P(a, y, d1), P(a, Y, d1), P(a, Y, d0), color);
  quad4(out, slot, P(b, y, d1), P(b, y, d0), P(b, Y, d0), P(b, Y, d1), color);
  quad4(out, slot, P(a, Y, d1), P(b, Y, d1), P(b, Y, d0), P(a, Y, d0), color);
  if (bottom) quad4(out, slot, P(a, y, d0), P(b, y, d0), P(b, y, d1), P(a, y, d1), color);
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const lid = (out, slot, ring, y, color) => fan(out, slot, ring.map(([x, z]) => [x, y, z]), color);

/** Moves a path outward by `d` metres, mitring its corners (rings run counterclockwise from above). */
function offset(path, d, closed = true) {
  const n = path.length;
  const dir = (q, r) => {
    const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    return [(r[0] - q[0]) / l, (r[1] - q[1]) / l];
  };
  return path.map((p, i) => {
    const a = closed || i > 0 ? path[(i + n - 1) % n] : null,
      b = closed || i + 1 < n ? path[(i + 1) % n] : null;
    const u = a ? dir(a, p) : dir(p, b),
      v = b ? dir(p, b) : u;
    const n1 = [-u[1], u[0]],
      n2 = [-v[1], v[0]];
    const k = d / (1 + n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k];
  });
}

/** Sweeps a profile of [outward, y, color?, slot?] along a path, from its foot to its top. */
function sweep(out, slot, path, profile, color, { closed = true } = {}) {
  const rings = profile.map(([d]) => offset(path, d, closed));
  const n = closed ? path.length : path.length - 1;
  for (let k = 0; k + 1 < profile.length; k++) {
    const [, y] = profile[k],
      [, Y, tint = color, own = slot] = profile[k + 1];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % path.length;
      const a = rings[k][i],
        b = rings[k][j],
        c = rings[k + 1][j],
        e = rings[k + 1][i];
      quad4(out, own, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], Y, c[1]], [e[0], Y, e[1]], tint);
    }
  }
}

function arch(u, half, low, spring, steps) {
  return [[u - half, low], ...roundArch(half, steps).map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** An arched window with its archivolt, sill and iron grid. */
function arched(out, F, u, y, w, h, detail, { d = 0.05, wide = 0.35, frame = PALE, bars = 3 } = {}) {
  const half = w / 2,
    spring = y + h - half;
  const o = arch(u, half, y, spring, pick(detail, 2, 3, 5, 10));
  pane(out, 'glass', F, o, d, GLASS);
  if (detail < 2) return;
  const O = arch(u, half + wide, y, spring, detail === 3 ? 10 : 5);
  reveal(out, 'trim', F, O, o, d + 0.2, d + 0.2, frame);
  if (detail < 3) return;
  reveal(out, 'trim', F, O, O, d + 0.2, d - 0.2, frame);
  reveal(out, 'trim', F, o, o, d - 0.02, d + 0.2, SHADE);
  stud(out, 'trim', F, u - half - wide - 0.1, u + half + wide + 0.1, y - 0.25, y, d - 0.2, d + 0.32, frame);
  stud(out, 'trim', F, u - 0.22, u + 0.22, spring + half - 0.05, spring + half + 0.6, d, d + 0.32, frame);
  for (let i = 1; i < bars; i++) {
    const p = u - half + (w * i) / bars;
    flat(out, 'glass', F, p - 0.04, p + 0.04, y, spring + half * 0.7, d + 0.06, IRON);
  }
  for (let v = y + 0.7; v < spring + 0.2; v += 0.75) flat(out, 'glass', F, u - half, u + half, v, v + 0.06, d + 0.06, IRON);
}

/** A radial facade on a circle of radius r about the dome's axis, at angle a (0 = east, south positive). */
const radial = (r, a) => facade([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)], [Math.sin(a), -Math.cos(a)]);

/** A wall of revolution with alternating radii: fluting, or the leaves of a capital. */
function starred(out, slot, [cx, cz], layers, sides, color) {
  const at = ([y, r, dip = 0, turn = 0], i) => {
    const a = ((i + turn) / sides) * 2 * Math.PI,
      q = r - (i % 2 ? dip : 0);
    return [cx + q * Math.cos(a), y, cz + q * Math.sin(a)];
  };
  for (let j = 0; j + 1 < layers.length; j++)
    for (let i = 0; i < sides; i++)
      quad4(out, slot, at(layers[j], i), at(layers[j + 1], i), at(layers[j + 1], i + 1), at(layers[j], i + 1), layers[j + 1][4] ?? color);
}

/** A Corinthian column from y to Y, shaft radius r. */
function column(out, [x, z], y, Y, r, detail, { fluted = false, color = PALE, leaf = DRUM } = {}) {
  const h = r * 2.15;
  if (detail === 0) return lathe(out, 'trim', [x, z], [[y, r, r], [Y, r, r]], 4, color, { capTop: false, rotation: Math.PI / 4 });
  if (detail === 1) return lathe(out, 'trim', [x, z], [[y, r * 1.05, r * 1.05], [Y - h, r * 0.86, r * 0.86], [Y, r * 1.3, r * 1.3]], fluted ? 6 : 4, color, { capTop: false });
  if (detail === 2) {
    lathe(out, 'trim', [x, z], [[y, r * 1.35, r * 1.35], [y + r * 0.6, r * 1.02, r * 1.02], [Y - h, r * 0.86, r * 0.86], [Y, r * 1.38, r * 1.38]], fluted ? 8 : 5, color, { capTop: false });
    return;
  }
  const q = r * 1.42;
  block(out, 'trim', x - q, z - q, x + q, z + q, y - 0.02, y + r * 0.35, color);
  const n = fluted ? 14 : 10;
  if (fluted) {
    lathe(out, 'trim', [x, z], [[y + r * 0.35, r * 1.36, r * 1.36], [y + r * 0.58, r * 1.38, r * 1.38], [y + r * 0.7, r * 1.15, r * 1.15], [y + r, r * 1.04, r * 1.04]], 10, color, { capTop: false });
    starred(out, 'trim', [x, z], [[y + r, r, r * 0.09], [y + (Y - y) * 0.4, r * 0.98, r * 0.09], [Y - h, r * 0.86, r * 0.08]], 28, color);
    lathe(out, 'trim', [x, z], [[Y - h, r * 0.86, r * 0.86], [Y - h + 0.08, r * 0.98, r * 0.98], [Y - h + 0.16, r * 0.84, r * 0.84]], 10, color, { capTop: false });
  } else {
    lathe(out, 'trim', [x, z], [[y + r * 0.35, r * 1.36, r * 1.36], [y + r, r * 1.02, r * 1.02], [Y - h, r * 0.85, r * 0.85]], 10, color, { capTop: false });
  }
  // Two tiers of leaves, the volutes under the corners, and the abacus.
  starred(out, 'trim', [x, z], [[Y - h, r * 0.94, 0], [Y - h * 0.68, r * 1.12, r * 0.22, 0], [Y - h * 0.6, r * 0.95, r * 0.05], [Y - h * 0.32, r * 1.24, r * 0.28, 1], [Y - h * 0.13, r * 1.12, 0]], n, leaf);
  const c = r * 1.12;
  if (fluted)
    for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
      beam(out, 'trim', [x + i * c * 0.74, Y - h * 0.36, z + j * c * 0.74], [x + i * c * 0.96, Y - h * 0.12, z + j * c * 0.96], r * 0.36, r * 0.36, leaf);
  abox(out, 'trim', [x - r * 1.28, Y - h * 0.13, z - r * 1.28], [x + r * 1.28, Y, z + r * 1.28], color);
}

// ------------------------------------------------------------------------------------ the cross
/** The south half of the wall line, west to east, and its mirror. */
const HALF = [
  [-46.3, 17.4],
  [-39.2, 17.4],
  [-39.2, 19.1],
  [-35.4, 19.1],
  [-35.4, 18.1],
  [-20.3, 18.1],
  [-17.5, 20.9],
  [-17.5, 34.1],
  [-18.7, 34.1],
  [-18.7, 39.8],
  [-9.8, 39.8],
  [-9.8, 42.4],
  [10.3, 42.4],
  [10.3, 39.8],
  [19.2, 39.8],
  [19.2, 34.1],
  [18.2, 34.1],
  [18.2, 20.9],
  [21, 18.1],
  [34.1, 18.1],
  [34.1, 25.6],
  [43.9, 25.6],
  [43.9, 9.6],
  [48.5, 9.6],
];
const SIMPLE = [
  [-46.3, 17.8],
  [-20.3, 17.8],
  [-17.6, 20.7],
  [-17.6, 34],
  [-18.7, 34],
  [-18.7, 39.8],
  [-9.8, 39.8],
  [-9.8, 42.4],
  [10.3, 42.4],
  [10.3, 39.8],
  [19.2, 39.8],
  [19.2, 34],
  [18.3, 34],
  [18.3, 20.7],
  [21, 17.8],
  [34.1, 17.8],
  [34.1, 25.6],
  [43.9, 25.6],
  [43.9, 9.6],
  [48.5, 9.6],
];
const BLOCK = [
  [-46.3, 17.8],
  [-20.3, 17.8],
  [-18, 21],
  [-18.7, 39.8],
  [19.2, 39.8],
  [18.5, 21],
  [21, 17.8],
  [34.1, 17.8],
  [34.1, 25.6],
  [43.9, 25.6],
  [43.9, 9.6],
  [48.5, 9.6],
];
const whole = (half) => [...half, ...half.slice().reverse().map(([x, z]) => [x, -z])];
const WALL = whole(HALF),
  WALL_FAR = whole(SIMPLE),
  WALL_SKY = whole(BLOCK);

function walls(out, detail) {
  const ring = pick(detail, WALL_SKY, WALL_FAR, WALL, WALL);
  const profile = pick(
    detail,
    [[0, -1.2], [0, CORNICE - 1], [1.2, CORNICE - 0.9], [0, PARAPET]],
    [[0, -1.2], [0, 20.3], [0.2, 20.4], [0.15, 22.3, SHADE], [1.35, 22.9], [1.35, CORNICE], [-0.2, CORNICE + 0.2], [-0.2, PARAPET]],
    [[0.35, -1.2], [0.35, 1.3], [0, 1.6], [0, 17.8], [0.18, 17.9], [0.02, 18.2], [0.02, 20.2], [0.22, 20.3], [0.2, 21.5], [0.1, 21.6], [0.1, 22.2], [0.5, 22.35, SHADE], [1.25, 22.9, DARK], [1.45, CORNICE], [-0.2, CORNICE + 0.25]],
    [[0.35, -1.2], [0.35, 1.2], [0.25, 1.4], [0.08, 1.6], [0, 1.65], [0, 17.75], [0.16, 17.8], [0.18, 18.0], [0.02, 18.1], [0.02, 20.05], [0.2, 20.15], [0.22, 20.3], [0.08, 20.32], [0.08, 20.8], [0.14, 20.82], [0.14, 21.4], [0.32, 21.5], [0.32, 21.65], [0.1, 21.7], [0.1, 22.2], [0.35, 22.3], [0.45, 22.5, SHADE], [0.5, 22.85, SHADE], [1.2, 22.9, DARK], [1.22, 23.35], [1.45, 23.65], [1.48, CORNICE], [-0.2, CORNICE + 0.25]],
  );
  sweep(out, 'stone', ring, profile, STONE);
  // Closed underneath, so no sight line enters the walls from below.
  if (detail) out.addCap('stone', 'palette:#ffffff', offset(ring, profile[0][0]), [], () => -1.2, [0, -1, 0], (p) => p, SHADE);
  if (detail < 2) {
    const top = offset(ring, detail ? -0.2 : 0);
    if (!out.addCap('lead', 'palette:#ffffff', top, [], () => PARAPET, [0, 1, 0], (p) => p, FLASH)) throw new Error('deck');
    return;
  }
  parapet(out, ring, detail);
  roofDeck(out, offset(ring, -0.3), CORNICE + 0.1);
  dressing(out, detail);
}

/** The terrace inside the parapet, with the wells between the arms' roofs and the outer galleries. */
const WELLS = [
  [17.4, 12.3, 41.7, 15.4],
  [-42.7, 12.3, -17.4, 15.2],
  [12.8, 17.8, 15.3, 38.4],
  [-15.4, 17.8, -11.8, 38],
];
function roofDeck(out, ring, y) {
  const holes = WELLS.flatMap(([a, b, c, d]) => [rect(a, b, c, d), rect(a, -d, c, -b)]);
  if (!out.addCap('lead', 'palette:#ffffff', ring, holes.map((h) => h.slice().reverse()), () => y, [0, 1, 0], (p) => p, FLASH)) throw new Error('deck');
  for (const h of holes) {
    lid(out, 'lead', h, 19.5, FLASH);
    const back = h.slice().reverse();
    for (let i = 0; i < 4; i++) {
      const a = back[i],
        b = back[(i + 1) % 4];
      quad4(out, 'stone', [a[0], 19.5, a[1]], [b[0], 19.5, b[1]], [b[0], y, b[1]], [a[0], y, a[1]], STONE);
    }
  }
}

/** The parapet: solid dados and balustrades by turns, with pedestals at the corners. */
function parapet(out, ring, detail) {
  const y = CORNICE + 0.2,
    Y = PARAPET;
  const line = offset(ring, -0.2);
  for (let i = 0; i < line.length; i++) {
    const a = line[i],
      b = line[(i + 1) % line.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const F = facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]);
    const gable = (Math.abs(a[1]) > 41 && Math.abs(b[1]) > 41) || (a[0] > 48 && b[0] > 48);
    if (gable) continue;
    if (L < 7) {
      fbox(out, 'trim', F, -0.02, L + 0.02, y - 0.15, Y, -0.6, 0, PALE);
      continue;
    }
    const n = Math.max(1, Math.round((L - 1.2) / (detail === 3 ? 6.4 : 9))),
      pitch = (L - 1.2) / n;
    fbox(out, 'trim', F, 0, L, y - 0.15, y + 0.3, -0.6, 0.04, PALE);
    fbox(out, 'trim', F, 0, L, Y - 0.25, Y, -0.62, 0.08, PALE, { bottom: true });
    for (let k = 0; k <= n; k++) {
      const c = 0.6 + k * pitch,
        w = k === 0 || k === n ? 0.6 : 1.5;
      fbox(out, 'trim', F, Math.max(0, c - w), Math.min(L, c + w), y + 0.25, Y - 0.2, -0.58, 0.02, PALE);
      if (k === n) break;
      const from = c + (k === 0 ? 0.6 : 1.5),
        to = c + pitch - (k === n - 1 ? 0.6 : 1.5);
      const m = detail === 3 ? Math.max(3, Math.round((to - from) / 0.58)) : 3;
      for (let j = 0; j < m; j++) {
        const u = from + ((to - from) * (j + 0.5)) / m;
        const p = F.P(u, 0, -0.28);
        if (detail === 3) lathe(out, 'trim', [p[0], p[2]], [[y + 0.28, 0.17, 0.17], [Y - 0.22, 0.1, 0.1]], 4, PALE, { capTop: false });
        else slat(out, F, u, 0.32, y + 0.28, Y - 0.22, -0.25, PALE);
      }
    }
  }
}

/** A thin baluster seen from both sides. */
function slat(out, F, u, w, y, Y, d, color) {
  flat(out, 'trim', F, u - w, u + w, y, Y, d, color);
  quad4(out, 'trim', F.P(u + w, y, d - 0.06), F.P(u - w, y, d - 0.06), F.P(u - w, Y, d - 0.06), F.P(u + w, Y, d - 0.06), color);
}

/** A garland hung between two knots. */
function garland(out, F, u, w, detail, y = 19.75, d = 0.02) {
  const half = w / 2;
  const q = (k) => [u - half + w * k, y - 0.75 * Math.sin(k * Math.PI) - 0.05];
  const n = detail === 3 ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const a = q(i / n),
      b = q((i + 1) / n);
    if (detail === 3) {
      const p = (c, e, k) => F.P(c[0], c[1] + e, d + k);
      quad4(out, 'trim', p(a, -0.24, 0.12), p(b, -0.24, 0.12), p(b, 0, 0.32), p(a, 0, 0.32), SHADE);
      quad4(out, 'trim', p(a, 0, 0.32), p(b, 0, 0.32), p(b, 0.2, 0.1), p(a, 0.2, 0.1), DRUM);
    } else quad4(out, 'trim', F.P(a[0], a[1] - 0.24, d + 0.12), F.P(b[0], b[1] - 0.24, d + 0.12), F.P(b[0], b[1] + 0.24, d + 0.12), F.P(a[0], a[1] + 0.24, d + 0.12), SHADE);
  }
  for (const e of [-1, 1]) {
    const c = u + e * half;
    if (detail === 3) {
      stud(out, 'trim', F, c - 0.2, c + 0.2, y - 1.45, y - 0.2, d, d + 0.24, SHADE, { bottom: false });
      stud(out, 'trim', F, c - 0.32, c + 0.32, y - 0.25, y + 0.22, d, d + 0.34, SHADE);
    } else flat(out, 'trim', F, c - 0.2, c + 0.2, y - 1.45, y + 0.2, d + 0.12, SHADE);
  }
}

/** A flat pilaster with its fluted necking in the garland band. */
function pilaster(out, F, u0, u1, detail, d = 0.35) {
  stud(out, 'stone', F, u0, u1, 1.4, 20.2, 0, d, STONE, { bottom: false });
  if (detail < 3) return flat(out, 'trim', F, u0, u1, 18.1, 20, d + 0.12, DRUM);
  stud(out, 'trim', F, u0 - 0.06, u1 + 0.06, 17.75, 18.05, 0, d + 0.12, PALE);
  stud(out, 'trim', F, u0 - 0.06, u1 + 0.06, 20.0, 20.3, 0, d + 0.12, PALE);
  const n = Math.round((u1 - u0) / 0.42);
  for (let i = 0; i < n; i++) {
    const c = u0 + ((u1 - u0) * (i + 0.5)) / n;
    stud(out, 'trim', F, c - 0.11, c + 0.11, 18.05, 20.0, d, d + 0.1, PALE, { bottom: false });
  }
}

/** Garlands, pilasters, doors and windows of the outer walls. */
function dressing(out, detail) {
  for (const side of [1, -1]) {
    const along = (x0, z0, x1, z1) => {
      // Facade between two plan points seen from outside, for the south side; mirrored for the north.
      const [a, b] = side > 0 ? [[x0, z0], [x1, z1]] : [[x1, -z1], [x0, -z0]];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { L, ...facade(a, [(b[0] - a[0]) / L, (b[1] - a[1]) / L]) };
    };
    const row = (F, u0, u1, n) => {
      for (let i = 0; i < n; i++) garland(out, F, u0 + ((u1 - u0) * (i + 0.5)) / n, 2.5, detail);
    };
    // Nave flank, chamfers, transept flanks, choir flank.
    const flank = along(-35.4, 18.1, -20.3, 18.1);
    row(flank, 0.6, flank.L - 0.3, 4);
    for (const [a, b, c, d] of [[-20.3, 18.1, -17.5, 20.9], [18.2, 20.9, 21, 18.1]]) garland(out, along(a, b, c, d), 1.98, 2.3, detail);
    for (const [a, b, c, d] of [[-17.5, 20.9, -17.5, 34.1], [18.2, 34.1, 18.2, 20.9]]) {
      const F = along(a, b, c, d);
      row(F, 0.3, F.L - 0.3, 4);
    }
    const choir = along(21, 18.1, 34.1, 18.1);
    row(choir, 0.3, choir.L - 0.3, 4);
    const west = along(-46.3, 17.4, -39.2, 17.4);
    row(west, 0.5, west.L - 0.3, 2);
    const strip = along(-39.2, 19.1, -35.4, 19.1);
    pilaster(out, strip, 0.3, strip.L - 0.3, detail, 0.14);
    // The transept end: pilasters, doors in the recessed bays, the pedimented centre.
    const wing = side > 0 ? S : N;
    const u = (x) => side * x;
    const span = (x0, x1) => (side > 0 ? [x0, x1] : [-x1, -x0]);
    for (const [x0, x1] of [[-18.6, -14.9], [-11.3, -9.9], [10.4, 11.8], [15.4, 19.1]]) pilaster(out, wing, ...span(x0, x1), detail);
    const centre = { P: (a, y, d) => wing.P(a, y, d + 2.6) };
    for (const [x0, x1] of [[-9.7, -7.3], [7.8, 10.2]]) pilaster(out, centre, ...span(x0, x1), detail);
    for (let i = 0; i < 4; i++) garland(out, centre, u(-5.5 + i * 3.85), 2.6, detail);
    for (const x of [-13.1, 13.6]) {
      door(out, wing, u(x), 0.3, 1.7, 5.2, detail);
      garland(out, wing, u(x), 1.7, detail);
    }
    for (const [a, b, c, d] of [[-18.7, 34.1, -18.7, 39.8], [19.2, 39.8, 19.2, 34.1]]) {
      const F = along(a, b, c, d);
      pilaster(out, F, 0.25, F.L - 0.25, detail, 0.14);
    }
    // The choir's towers: a tall arched window on two faces, a blind arch with its grille to the east.
    const tower = along(34.1, 25.6, 43.9, 25.6);
    arched(out, tower, tower.L / 2, 9.6, 2.1, 5, detail);
    garland(out, tower, tower.L / 2, 2.6, detail);
    const back = along(43.9, 25.6, 43.9, 17);
    arched(out, back, back.L / 2, 9.6, 2.1, 5, detail);
    arched(out, back, back.L / 2, 1.8, 1.9, 5.4, detail, { frame: STONE, bars: 5 });
    garland(out, back, back.L / 2, 2.6, detail);
    const inner = along(34.1, 18.1, 34.1, 25.6);
    row(inner, 0.4, inner.L - 0.4, 2);
    const shoulder = along(43.9, 16.4, 43.9, 9.6);
    garland(out, shoulder, shoulder.L / 2, 2.6, detail);
  }
  const apse = facade([48.5, 0], [0, -1]);
  for (const e of [-1, 1]) for (const [a, b] of [[7.6, 9.4], [5.2, 6.9]]) pilaster(out, apse, ...(e > 0 ? [a, b] : [-b, -a]), detail, 0.25);
  for (const u of [-3.5, 0, 3.5]) {
    arched(out, apse, u, 11.4, 1.8, 4.8, detail);
    garland(out, apse, u, 2.2, detail);
  }
}

/** A bronze door in a moulded stone case. */
function door(out, F, u, y, w, h, detail, { d = 0.04, hood = true } = {}) {
  const half = w / 2;
  flat(out, 'door', F, u - half, u + half, y, y + h, d + 0.04, BRONZE);
  if (detail < 2) return;
  const k = 0.18 + w * 0.1;
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [u - half - k, u - half] : [u + half, u + half + k];
    stud(out, 'trim', F, a, b, y, y + h, 0, d + 0.28, PALE);
  }
  stud(out, 'trim', F, u - half - k, u + half + k, y + h, y + h + k, 0, d + 0.28, PALE);
  if (hood) {
    stud(out, 'trim', F, u - half - k, u + half + k, y + h + k, y + h + k + w * 0.28, 0, d + 0.12, DRUM);
    stud(out, 'trim', F, u - half - k * 1.8, u + half + k * 1.8, y + h + k + w * 0.28, y + h + k + w * 0.4, 0, d + 0.6, PALE);
  }
  if (detail < 3) return;
  const rows = Math.round(h / 1.5);
  for (const e of [-1, 1])
    for (let i = 0; i < rows; i++) {
      const c = u + (e * w) / 4,
        v = y + (h * (i + 0.5)) / rows;
      stud(out, 'door', F, c - w * 0.19, c + w * 0.19, v - (h / rows) * 0.38, v + (h / rows) * 0.38, d + 0.04, d + 0.12, rgb('3a4642'));
    }
}

// ------------------------------------------------------------------------------------ pediments
/** A gable over the entablature: tympanum, raking cornice, roof behind it. F faces outward, half its width. */
function pediment(out, F, half, y, Y, depth, detail, { proud = 1.35, sunk = 0.4 } = {}) {
  const P = F.P,
    H = half + proud,
    t = pick(detail, 0, 0.9, 1.15, 1.15);
  if (detail === 0) {
    tri(out, 'stone', P(-H, y, proud), P(H, y, proud), P(0, Y, proud), STONE);
    for (const e of [-1, 1]) {
      const a = [P(0, Y, proud), P(e * H, y, proud), P(e * H, y, -depth), P(0, Y, -depth)];
      quad4(out, 'lead', ...(e > 0 ? a : a.reverse()), FLASH);
    }
    tri(out, 'stone', P(H, y, -depth), P(-H, y, -depth), P(0, Y, -depth), STONE);
    return;
  }
  // The field, set back between the cornices.
  const lean = t / ((Y - y) / H);
  tri(out, 'stone', P(-H + lean, y, -sunk), P(H - lean, y, -sunk), P(0, Y - t, -sunk), STONE);
  for (const e of [-1, 1]) {
    const flip = (a) => (e > 0 ? a : a.slice().reverse());
    const steps = detail === 1 ? [[0, proud], [1, proud]] : [[0, proud * 0.35], [0.35, proud * 0.45], [0.4, proud * 0.9], [0.8, proud], [1, proud * 1.05]];
    // Raking cornice, from its inner edge (0) to its top (1).
    const at = (k, u01, d) => {
      const top = [0, Y - t * (1 - k)],
        low = [H - lean * (1 - k), y];
      return P(e * (top[0] + (low[0] - top[0]) * u01), top[1] + (low[1] - top[1]) * u01, d);
    };
    quad4(out, 'trim', ...flip([at(0, 0, -sunk), at(0, 0, steps[0][1]), at(0, 1, steps[0][1]), at(0, 1, -sunk)].reverse()), SHADE);
    for (let i = 0; i + 1 < steps.length; i++) {
      const [k, d] = steps[i],
        [K, D] = steps[i + 1];
      quad4(out, 'trim', ...flip([at(k, 1, d), at(K, 1, D), at(K, 0, D), at(k, 0, d)]), i === 1 ? SHADE : PALE);
    }
    const last = steps.at(-1)[1];
    quad4(out, 'lead', ...flip([P(0, Y, last), P(e * H, y, last), P(e * H, y, -depth), P(0, Y, -depth)]), FLASH);
    if (detail === 3) {
      const n = Math.round(H / 1.15);
      for (let i = 1; i < n; i++) {
        const v = i / n,
          a = at(0.36, v, proud * 0.42),
          b = at(0.36, v, proud * 0.88);
        beam(out, 'trim', a, b, 0.4, 0.3, PALE);
      }
    }
  }
  tri(out, 'stone', P(H, y, -depth), P(-H, y, -depth), P(0, Y, -depth), STONE);
}

/** Modillions under a level cornice. */
function modillions(out, F, u0, u1, d, detail, step = 1.05) {
  if (detail < 3) return;
  const n = Math.round((u1 - u0) / step);
  for (let i = 0; i <= n; i++) {
    const c = u0 + ((u1 - u0) * i) / n;
    stud(out, 'trim', F, c - 0.2, c + 0.2, 22.58, 22.92, d + 0.4, d + 1.12, PALE);
  }
}

// ------------------------------------------------------------------------------------ the portico
const COLUMNS = [
  ...[-16.7, -10.4, -3.6, 3.6, 10.4, 16.7].map((z) => [-59.2, z]),
  ...[-19.5, -16.7, -10.4, 10.4, 16.7, 19.5].map((z) => [-56.2, z]),
  ...[-19.5, -16.7, 16.7, 19.5].map((z) => [-50.4, z]),
  ...[-16.7, -10.4, 10.4, 16.7].map((z) => [-47.5, z]),
];
/** The entablature's outline: the pedimented front stands before the wider wings. */
const PORCH = [
  [-46.3, 20.7],
  [-46.3, -20.7],
  [-57.6, -20.7],
  [-57.6, -18],
  [-60.4, -18],
  [-60.4, 18],
  [-57.6, 18],
  [-57.6, 20.7],
];

function portico(out, detail) {
  // The steps on three sides.
  const path = [
    [-46.3, -21],
    [-60.7, -21],
    [-60.7, 21],
    [-46.3, 21],
  ];
  const n = pick(detail, 1, 3, 7, 14),
    run = 5.9;
  const stairs = [[run, -1.2]];
  for (let i = 0; i < n; i++) {
    const y = (FLOOR * (i + 1)) / n;
    stairs.push([run * (1 - i / n), y], [run * (1 - (i + 1) / n), y]);
  }
  if (detail === 0) sweep(out, 'trim', path, [[run, 0.1], [0, FLOOR]], STEP, { closed: false });
  else sweep(out, 'trim', path, stairs, STEP, { closed: false });
  lid(out, 'trim', rect(-60.7, -21, -46.3, 21), FLOOR, STEP);
  if (detail)
    for (const e of [-1, 1]) {
      const z = (a) => e * a;
      block(out, 'trim', -46.4, Math.min(z(20.9), z(27.2)), -45.5, Math.max(z(20.9), z(27.2)), -1.2, FLOOR + 0.25, STONE);
      block(out, 'trim', -46.4, Math.min(z(17), z(21)), -45.5, Math.max(z(17), z(21)), -1.2, FLOOR, STONE);
    }
  const shown = detail ? COLUMNS : COLUMNS.filter((c, i) => i < 6 || i === 6 || i === 11);
  for (const c of shown) column(out, c, FLOOR, CAPITALS, 0.86, detail, { fluted: true });

  const profile = pick(
    detail,
    [[0, CAPITALS], [0, 22.3], [1.2, 22.9], [1.3, CORNICE]],
    [[0, CAPITALS], [0, 22.3], [1.2, 22.9, SHADE], [1.35, CORNICE], [-0.2, CORNICE + 0.2]],
    [[0, CAPITALS], [0.08, 21.2], [0.25, 21.35], [0.02, 21.5], [0.02, 22.3], [0.4, 22.45, SHADE], [1.2, 22.9, DARK], [1.4, CORNICE], [-0.2, CORNICE + 0.2]],
    [[0, CAPITALS], [0, 20.7], [0.07, 20.72], [0.07, 21.15], [0.25, 21.25], [0.27, 21.4], [0.02, 21.45], [0.02, 22.25], [0.3, 22.35], [0.4, 22.55, SHADE], [0.42, 22.88, SHADE], [1.15, 22.92, DARK], [1.18, 23.35], [1.4, 23.65], [1.42, CORNICE], [-0.2, CORNICE + 0.2]],
  );
  sweep(out, 'trim', PORCH, profile, PALE);
  const top = offset(PORCH, detail ? -0.2 : 1.3);
  extrude(out, 'lead', top, CORNICE - 0.5, detail ? CORNICE + 0.2 : CORNICE, FLASH);
  pediment(out, W, 18, CORNICE, 31.1, 2.8, detail);
  if (detail) for (const e of [-1, 1]) {
    // Stepped attics beside the pediment.
    const z = (a, b) => [Math.min(e * a, e * b), Math.max(e * a, e * b)];
    const [a, b] = z(16.5, 20.3),
      [c, d] = z(14.6, 18.6);
    block(out, 'trim', -57.4, a, -46.4, b, CORNICE, PARAPET, PALE);
    block(out, 'trim', -56.8, c, -46.4, d, PARAPET - 0.1, 27, PALE);
    if (detail > 1) {
      block(out, 'trim', -57.6, a - 0.15, -46.4, b + 0.15, PARAPET - 0.28, PARAPET + 0.02, PALE);
      block(out, 'trim', -57, c - 0.15, -46.4, d + 0.15, 26.75, 27.02, PALE);
    }
  }
  porchInside(out, detail);
  if (!detail) return;
  modillions(out, W, -18, 18, 0, detail);
  for (const e of [-1, 1]) {
    const F = facade([-57.6, 0], [0, 1]);
    modillions(out, F, e > 0 ? 19.3 : -20.7, e > 0 ? 20.7 : -19.3, 0, detail);
    const side = e > 0 ? facade([0, 20.7], [1, 0]) : facade([0, -20.7], [-1, 0]);
    modillions(out, side, e > 0 ? -57.6 : 46.4, e > 0 ? -46.4 : 57.6, 0, detail);
  }
  inscription(out, detail);
  sculptures(out, detail);
}

function porchInside(out, detail) {
  const B = facade([-46.3, 0], [0, 1]);
  // The wall behind the columns, and the ceiling with the barrel vault over its middle bays.
  flat(out, 'stone', B, -20.7, 20.7, detail ? FLOOR - 0.2 : 0, CAPITALS + 0.1, 0, detail ? STONE : SHADE);
  const vault = 8.9;
  if (detail < 2) {
    quad4(out, 'trim', [-60.4, CAPITALS, -18], [-46.3, CAPITALS, -18], [-46.3, CAPITALS, 18], [-60.4, CAPITALS, 18], SHADE);
    if (detail === 0) return;
    for (const e of [-1, 1]) quad4(out, 'trim', ...[[-57.6, CAPITALS, e * 18], [-46.3, CAPITALS, e * 18], [-46.3, CAPITALS, e * 20.7], [-57.6, CAPITALS, e * 20.7]][e > 0 ? 'slice' : 'reverse'](), SHADE);
    door(out, B, 0, FLOOR, 4, 7.9, detail);
    for (const u of [-13.4, 13.4]) door(out, B, u, FLOOR, 2.5, 5.9, detail);
    return;
  }
  const down = (x0, z0, x1, z1, y, color) => quad4(out, 'trim', [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color);
  down(-60.4, -18, -55.2, 18, CAPITALS, PALE);
  down(-55.2, -18, -46.3, -vault, CAPITALS, PALE);
  down(-55.2, vault, -46.3, 18, CAPITALS, PALE);
  down(-57.6, -20.7, -46.3, -18, CAPITALS, PALE);
  down(-57.6, 18, -46.3, 20.7, CAPITALS, PALE);
  const n = detail === 3 ? 12 : 6,
    lift = 2.8;
  const v = (i) => [-vault * Math.cos((i / n) * Math.PI), CAPITALS + lift * Math.sin((i / n) * Math.PI)];
  const V = facade([-55.2, 0], [0, -1]);
  for (let i = 0; i < n; i++) {
    const [a, y] = v(i),
      [b, Y] = v(i + 1);
    quad4(out, 'trim', [-55.2, y, a], [-46.3, y, a], [-46.3, Y, b], [-55.2, Y, b], i % 2 ? DRUM : PALE);
    // Lunettes at its two ends.
    quad4(out, 'stone', B.P(a, CAPITALS - 0.01, 0), B.P(b, CAPITALS - 0.01, 0), B.P(b, Y, 0), B.P(a, y, 0), STONE);
    quad4(out, 'stone', V.P(-b, CAPITALS - 0.01, 0), V.P(-a, CAPITALS - 0.01, 0), V.P(-a, y, 0), V.P(-b, Y, 0), PALE);
  }
  if (detail === 3) {
    // Coffers of the side bays, and of the strip behind the front columns.
    for (const [x0, z0, x1, z1] of [[-59.9, -16, -58.4, -11.2], [-59.9, -9.6, -58.4, -4.4], [-59.9, -2.8, -58.4, 2.8], [-59.9, 4.4, -58.4, 9.6], [-59.9, 11.2, -58.4, 16], [-54.8, -16, -48.4, -11.2], [-54.8, 11.2, -48.4, 16]]) {
      down(x0, z0, x1, z1, CAPITALS - 0.06, SHADE);
      down(x0 + 0.4, z0 + 0.5, x1 - 0.4, z1 - 0.5, CAPITALS - 0.12, DRUM);
    }
  }
  door(out, B, 0, FLOOR, 4, 7.9, detail);
  for (const u of [-13.4, 13.4]) door(out, B, u, FLOOR, 2.5, 5.9, detail);
  stud(out, 'trim', B, -20.6, 20.6, 17.1, 17.35, 0, 0.16, PALE);
  for (const [u, w] of [[-13.4, 3.4], [-7.1, 4], [0, 6.2], [7.1, 4], [13.4, 3.4]]) {
    // Reliefs in their frames, and the garlands over them.
    stud(out, 'trim', B, u - w / 2 - 0.25, u + w / 2 + 0.25, 13.05, 16.75, 0, 0.1, PALE);
    flat(out, 'trim', B, u - w / 2, u + w / 2, 13.3, 16.5, 0.16, DRUM);
    garland(out, B, u, w * 0.8, detail, 19.4, 0);
    if (detail < 3) continue;
    const m = Math.round(w / 0.85);
    for (let i = 0; i < m; i++) {
      const c = u - w / 2 + (w * (i + 0.5)) / m,
        h = 2.1 + 0.7 * Math.abs(Math.sin(i * 2.4 + u));
      const p = B.P(c, 0, 0.14);
      lathe(out, 'trim', [p[0], p[2]], [[13.35, 0.16, 0.34], [13.35 + h * 0.5, 0.2, 0.3], [13.35 + h * 0.8, 0.18, 0.36], [13.35 + h * 0.84, 0.1, 0.12], [13.35 + h, 0.14, 0.16]], 6, DRUM);
    }
  }
  for (const u of [-7.1, 7.1]) flat(out, 'trim', B, u - 2.4, u + 2.4, 10.7, 11.6, 0.12, FLASH);
}

const GLYPHS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]],
  C: [[0.95, 0.8, 0.55, 1], [0.55, 1, 0.05, 0.6], [0.05, 0.6, 0.05, 0.4], [0.05, 0.4, 0.55, 0], [0.55, 0, 0.95, 0.2]],
  D: [[0.08, 0, 0.08, 1], [0.08, 1, 0.6, 1], [0.6, 1, 0.95, 0.6], [0.95, 0.6, 0.95, 0.4], [0.95, 0.4, 0.6, 0], [0.6, 0, 0.08, 0]],
  E: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.95], [0.1, 0.5, 0.7, 0.5], [0.1, 0.05, 0.85, 0.05]],
  G: [[0.95, 0.8, 0.55, 1], [0.55, 1, 0.05, 0.6], [0.05, 0.6, 0.05, 0.4], [0.05, 0.4, 0.55, 0], [0.55, 0, 0.92, 0.15], [0.92, 0.15, 0.92, 0.45]],
  H: [[0.1, 0, 0.1, 1], [0.9, 0, 0.9, 1], [0.1, 0.52, 0.9, 0.52]],
  I: [[0.5, 0, 0.5, 1]],
  L: [[0.1, 0, 0.1, 1], [0.1, 0.05, 0.85, 0.05]],
  M: [[0.08, 0, 0.14, 1], [0.14, 1, 0.5, 0.15], [0.5, 0.15, 0.86, 1], [0.86, 1, 0.92, 0]],
  N: [[0.1, 0, 0.1, 1], [0.1, 1, 0.9, 0], [0.9, 0, 0.9, 1]],
  O: [[0.5, 1, 0.05, 0.62], [0.05, 0.62, 0.05, 0.38], [0.05, 0.38, 0.5, 0], [0.5, 0, 0.95, 0.38], [0.95, 0.38, 0.95, 0.62], [0.95, 0.62, 0.5, 1]],
  P: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.85], [0.85, 0.85, 0.85, 0.55], [0.85, 0.55, 0.1, 0.45]],
  R: [[0.1, 0, 0.1, 1], [0.1, 0.95, 0.85, 0.85], [0.85, 0.85, 0.85, 0.6], [0.85, 0.6, 0.1, 0.48], [0.45, 0.5, 0.95, 0]],
  S: [[0.88, 0.85, 0.5, 1], [0.5, 1, 0.12, 0.75], [0.12, 0.75, 0.88, 0.28], [0.88, 0.28, 0.5, 0], [0.5, 0, 0.1, 0.15]],
  T: [[0.5, 0, 0.5, 1], [0.05, 0.95, 0.95, 0.95]],
  U: [[0.1, 1, 0.1, 0.3], [0.1, 0.3, 0.5, 0], [0.5, 0, 0.9, 0.3], [0.9, 0.3, 0.9, 1]],
  X: [[0.05, 0, 0.95, 1], [0.05, 1, 0.95, 0]],
};
/** AUX GRANDS HOMMES LA PATRIE RECONNAISSANTE, in gilt letters on the frieze. */
function inscription(out, detail) {
  const words = 'AUX GRANDS HOMMES  LA PATRIE RECONNAISSANTE',
    from = -13.6,
    to = 13.6,
    y = 21.56,
    h = 0.6;
  if (detail === 1) return flat(out, 'trim', W, from, to, y, y + h, 0.13, rgb('b89e62'));
  const pitch = (to - from) / words.length,
    w = 0.055,
    d = 0.09;
  [...words].forEach((letter, i) => {
    if (letter === ' ') return;
    const wide = letter === 'I' ? 0.5 : pitch * 0.8,
      u = from + pitch * (i + 0.5) - wide / 2;
    for (const [a, b, c, e] of GLYPHS[letter]) {
      const p = [u + a * wide, y + b * h],
        q = [u + c * wide, y + e * h];
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]),
        nx = (-(q[1] - p[1]) / L) * w,
        ny = ((q[0] - p[0]) / L) * w;
      quad4(out, 'trim', W.P(p[0] - nx, p[1] - ny, d), W.P(q[0] - nx, q[1] - ny, d), W.P(q[0] + nx, q[1] + ny, d), W.P(p[0] + nx, p[1] + ny, d), GILT);
    }
  });
  for (const e of [-1, 1]) flat(out, 'trim', W, e > 0 ? 14.1 : -17.7, e > 0 ? 17.7 : -14.1, 21.52, 22.2, 0.09, SHADE);
}

/** David d'Angers' pediment: the Nation hands out wreaths between Liberty and History. */
function sculptures(out, detail) {
  const y = CORNICE + 0.05,
    H = 18 + 1.35;
  const room = (u) => (31.1 - CORNICE) * (1 - Math.abs(u) / H) - 1.5;
  if (detail === 1) {
    for (const [a, b] of [[-12.5, -7.5], [-7.5, -2], [2, 7.5], [7.5, 12.5]]) {
      const h = room(Math.max(Math.abs(a), Math.abs(b))) * 0.95;
      flat(out, 'trim', W, a, b, y, y + h, -0.25, PALE);
    }
    fbox(out, 'trim', W, -0.9, 0.9, y, y + 4.9, -0.4, 0.2, PALE);
    return;
  }
  const n = detail === 3 ? 8 : 5;
  const at = (u, d) => {
    const p = W.P(u, 0, d);
    return [p[0], p[2]];
  };
  const figure = (u, h, d, fat = 1) => {
    const c = at(u, d),
      r = h * 0.16 * fat;
    lathe(out, 'trim', c, detail === 3 ? [[y, r, r * 1.25], [y + h * 0.5, r * 0.85, r], [y + h * 0.76, r * 0.95, r * 1.3], [y + h * 0.83, h * 0.05, h * 0.05], [y + h * 0.88, h * 0.075, h * 0.075], [y + h * 0.96, h * 0.07, h * 0.07], [y + h, 0, 0]] : [[y, r, r * 1.25], [y + h * 0.78, r, r * 1.3], [y + h, h * 0.05, h * 0.05]], n, PALE);
  };
  const arm = (u, h, d, lean) => detail === 3 && beam(out, 'trim', W.P(u, y + h * 0.7, d), W.P(u + lean * h * 0.28, y + h * 0.62, d + 0.35), h * 0.07, h * 0.07, PALE);
  // The Nation on her altar.
  fbox(out, 'trim', W, -2.1, 2.1, y, y + 1.1, -0.4, 0.55, PALE);
  const c = at(0, 0);
  lathe(out, 'trim', c, [[y + 1.1, 0.75, 0.95], [y + 2.6, 0.6, 0.7], [y + 3.9, 0.62, 0.95], [y + 4.2, 0.24, 0.24], [y + 4.45, 0.36, 0.36], [y + 4.8, 0.34, 0.34], [y + 5, 0, 0]], n + 1, PALE);
  for (const e of [-1, 1]) {
    beam(out, 'trim', W.P(e * 0.6, y + 3.8, 0.05), W.P(e * 2.1, y + 3.65, 0.3), 0.34, 0.34, PALE);
    // Liberty and History seated at her feet, then the great men and the soldiers, down to the corners.
    const seat = at(e * 3, 0.1);
    lathe(out, 'trim', seat, [[y, 0.9, 1.3], [y + 1.3, 0.75, 1], [y + 2.6, 0.45, 0.6], [y + 2.9, 0.2, 0.2], [y + 3.25, 0.26, 0.26], [y + 3.5, 0.1, 0.1]], n, PALE);
    const line = detail === 3 ? [4.3, 5.1, 5.9, 6.8, 7.6, 8.4, 9.2, 10] : [4.6, 6, 7.4, 8.8];
    line.forEach((u, i) => figure(e * u, Math.min(4.1, room(u)) * (i % 3 === 1 ? 0.86 : 0.98), i % 2 ? -0.2 : 0.15));
    line.forEach((u, i) => arm(e * u, Math.min(4.1, room(u)), i % 2 ? -0.1 : 0.25, i % 3 ? -e : e));
    const low = detail === 3 ? [10.9, 11.8, 12.6] : [10.2, 11.9];
    low.forEach((u) => figure(e * u, Math.max(0.8, room(u) * 0.95), 0.05, 1.7));
    if (detail === 3) for (const u of [13.6, 14.4]) beam(out, 'trim', W.P(e * (u - 0.5), y + 0.3, 0), W.P(e * (u + 0.5), y + 0.22, 0), 0.4, 0.4, PALE);
  }
}

// ------------------------------------------------------------------------------------ roofs
/** A hipped slate roof over one arm, running out from the dome's base along [ax, az]. */
function armRoof(out, axis, from, eave, ridge, detail, { half = 12 } = {}) {
  const at = (s, t, y) => (axis === 'x' ? [s, y, t] : [t, y, s]);
  const e = Math.sign(eave - from) * (axis === 'x' ? 1 : -1);
  const put = (slot, color, ...p) => quad4(out, slot, ...(e > 0 ? p : p.reverse()), color);
  for (const side of [1, -1]) {
    const p = [at(from, side * half, EAVE), at(eave, side * half, EAVE), at(ridge, 0, RIDGE), at(from, 0, RIDGE)];
    put('slate', SLATE, ...(side > 0 ? p : p.reverse()));
    // The clerestory wall under the eaves.
    const g = detail > 1 ? 19.5 : CORNICE;
    const w = [at(from, side * (half - 0.1), g), at(eave, side * (half - 0.1), g), at(eave, side * (half - 0.1), EAVE + 0.1), at(from, side * (half - 0.1), EAVE + 0.1)];
    if (detail) put('stone', STONE, ...(side > 0 ? w : w.reverse()));
    if (detail < 2) continue;
    const F = side > 0 ? 1 : -1;
    const q = [at(from, side * (half + 0.15), EAVE - 0.3), at(eave, side * (half + 0.15), EAVE - 0.3), at(eave, side * (half + 0.15), EAVE + 0.05), at(from, side * (half + 0.15), EAVE + 0.05)];
    put('lead', FLASH, ...(F > 0 ? q : q.reverse()));
    if (detail < 3) continue;
    const len = Math.abs(ridge - from),
      s = Math.sign(ridge - from);
    for (let i = 0; i < Math.round(len / 5); i++)
      for (const [t, k] of [[0.34, 0], [0.68, 0.5]]) {
        const c = from + s * (3 + (i + k) * 5);
        const y = EAVE + (RIDGE - EAVE) * t,
          z = side * half * (1 - t);
        const [a, , b] = at(c, z, 0);
        abox(out, 'lead', [a - 0.35, y - 0.3, b - 0.35], [a + 0.35, y + 0.45, b + 0.35], FLASH, { bottom: false });
      }
  }
  const hip = [at(eave, half, EAVE), at(eave, -half, EAVE), at(ridge, 0, RIDGE)];
  tri(out, 'slate', ...(e > 0 ? hip : hip.reverse()), SLATE);
  if (detail) {
    const g = detail > 1 ? 19.5 : CORNICE;
    const w = [at(eave, half - 0.1, g), at(eave, -half + 0.1, g), at(eave, -half + 0.1, EAVE + 0.1), at(eave, half - 0.1, EAVE + 0.1)];
    put('stone', STONE, ...w);
  }
  if (detail > 1) {
    beam(out, 'lead', at(from, 0, RIDGE + 0.05), at(ridge, 0, RIDGE + 0.05), 0.4, 0.3, FLASH);
    for (const side of [1, -1]) beam(out, 'lead', at(ridge, 0, RIDGE + 0.05), at(eave, side * half, EAVE + 0.05), 0.3, 0.25, FLASH);
  }
}
function roofs(out, detail) {
  armRoof(out, 'x', -16.5, -57.5, -53, detail);
  armRoof(out, 'x', 16.5, 44, 37.5, detail);
  armRoof(out, 'z', 16.5, 35.2, 29.5, detail);
  armRoof(out, 'z', -16.5, -35.2, -29.5, detail);
  pediment(out, { P: (a, y, d) => S.P(a + 0.25, y, d + 2.6) }, 10.05, CORNICE, 29.4, 2.9, detail);
  pediment(out, { P: (a, y, d) => N.P(a - 0.25, y, d + 2.6) }, 10.05, CORNICE, 29.4, 2.9, detail);
  pediment(out, facade([48.5, 0], [0, -1]), 9.6, CORNICE, 28.6, 4.4, detail);
  for (const e of [-1, 1]) {
    const [a, b] = e > 0 ? [18.2, 24.6] : [-24.6, -18.2];
    if (detail) block(out, 'trim', 35.3, a, 42.9, b, CORNICE, 27, PALE);
    if (detail > 1) {
      block(out, 'trim', 35, a - 0.3, 43.2, b + 0.3, 26.7, 27.02, PALE);
      const p = [39.1, 27.8, (a + b) / 2];
      const r = rect(35.2, a - 0.1, 43, b + 0.1);
      for (let i = 0; i < 4; i++) tri(out, 'lead', [r[i][0], 27, r[i][1]], [r[(i + 1) % 4][0], 27, r[(i + 1) % 4][1]], p, LEAD);
    }
  }
}

/** The low gallery wrapped round the east end. */
function eastGallery(out, detail) {
  const ring = rect(43, -15.9, 51.4, 15.9);
  const Y = 9.4;
  if (detail < 2) {
    if (detail) sweep(out, 'stone', ring, [[0, -1.2], [0, Y - 1.4], [0.4, Y - 1], [0.4, Y]], STONE);
    else sweep(out, 'stone', ring, [[0, -1.2], [0, Y]], STONE);
  } else {
    sweep(out, 'stone', ring, [[0.12, -1.2], [0.12, 1.9], [0, 2], [0, Y - 1.9], [0.1, Y - 1.8], [0.1, Y - 1.1], [0.45, Y - 0.8, SHADE], [0.6, Y - 0.35], [0.6, Y]], STONE);
    const F = facade([51.4, 0], [0, -1]);
    const n = 13;
    for (let i = 0; i < n; i++) {
      const u = -14.4 + (28.8 * i) / (n - 1);
      const p = F.P(u, 0, 0.12);
      lathe(out, 'trim', [p[0], p[2]], [[2, 0.48, 0.48], [Y - 2.3, 0.4, 0.4], [Y - 1.9, 0.6, 0.6]], detail === 3 ? 10 : 6, PALE, { capTop: false });
      if (i + 1 < n) flat(out, 'glass', F, u + 0.55, u + 28.8 / (n - 1) - 0.55, 2.6, Y - 2.4, 0.06, rgb('4a4d49'));
    }
    for (const e of [-1, 1]) {
      const G = e > 0 ? facade([0, 15.9], [1, 0]) : facade([0, -15.9], [-1, 0]);
      door(out, G, e * 47.8, 0.6, 1.8, 4.6, detail);
      for (const x of [44.9, 50.6]) stud(out, 'trim', G, e * x - 0.5, e * x + 0.5, 2, Y - 1.9, 0, 0.2, PALE);
    }
  }
  // Its lead lean-to roof.
  const r = offset(ring, detail > 1 ? 0.6 : 0.4 * Math.sign(detail));
  const [sw, se, ne, nw] = r;
  const top = (z) => [46.7, 11, z];
  quad4(out, 'lead', [se[0], Y, se[1]], [ne[0], Y, ne[1]], top(-12.5), top(12.5), LEAD);
  quad4(out, 'lead', [sw[0], Y, sw[1]], [se[0], Y, se[1]], top(12.5), [43, 11, 12.5], LEAD);
  quad4(out, 'lead', [ne[0], Y, ne[1]], [nw[0], Y, nw[1]], [43, 11, -12.5], top(-12.5), LEAD);
  quad4(out, 'lead', [43, 11, 12.5], top(12.5), top(-12.5), [43, 11, -12.5], LEAD);
}

// ------------------------------------------------------------------------------------ the dome
const DOME = [
  [60.3, 12],
  [62.3, 11.75],
  [64.2, 11.15],
  [66, 10.35],
  [67.8, 9.25],
  [69.4, 7.95],
  [70.8, 6.6],
  [72.2, 5.2],
  [73.7, 4],
];
const ring = (y, r) => [y, r, r];

function base(out, detail) {
  // The square stage with cut corners, its weathering, the round stylobate.
  const c = 12,
    h = 17.1;
  const oct = [
    [-c, h],
    [c, h],
    [h, c],
    [h, -c],
    [c, -h],
    [-c, -h],
    [-h, -c],
    [-h, c],
  ].map(([x, z]) => [x + C[0], z + C[1]]);
  sweep(out, 'stone', oct, pick(detail, [[0, CORNICE], [0, 34.6]], [[0, CORNICE], [0, 33.2], [0.4, 33.4], [0.5, 34]], [[0, 19.5], [0, 33.1], [0.35, 33.3], [0.6, 33.7], [0.6, 34]], [[0, 19.5], [0, 33], [0.18, 33.1], [0.25, 33.35], [0.55, 33.55], [0.62, 33.95], [0.5, 34]]), DRUM);
  const top = offset(oct, detail ? 0.5 : 0);
  const n = pick(detail, 10, 24, 32, 64);
  if (detail === 0) lid(out, 'lead', top, 34.6, FLASH);
  else {
    // From the eight-sided cornice up to the circle.
    const circle = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      return [C[0] + 16.7 * Math.cos(a), 35.1, C[1] + 16.7 * Math.sin(a)];
    });
    const edge = circle.map(([x, , z]) => {
      const dx = x - C[0],
        dz = z - C[1];
      const s = Math.min((h + 0.5) / Math.max(Math.abs(dx), Math.abs(dz)), (h + c + 0.7) / (Math.abs(dx) + Math.abs(dz)));
      return [C[0] + dx * s, 34, C[1] + dz * s];
    });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad4(out, 'lead', edge[j], edge[i], circle[i], circle[j], FLASH);
    }
  }
  lathe(out, 'stone', C, pick(detail, [ring(34.6, 16.8), ring(37.2, 17)], [ring(34, 16.8), ring(37.2, 17)], [ring(34.4, 16.75), ring(36.8, 16.75), ring(36.9, 17.1), ring(37.2, 17.1)], [ring(34.4, 16.75), ring(36.7, 16.75), ring(36.8, 16.95), ring(36.9, 17.1), ring(37.15, 17.12), ring(37.2, 17)]), n, DRUM);
  if (!detail) return;
  // The stair blocks on the diagonals, each with its door and flight down to the roofs.
  for (let q = 0; q < 4; q++) {
    const F = radial(20.2, Math.PI / 4 + (q * Math.PI) / 2);
    fbox(out, 'stone', F, -3.3, 3.3, detail > 1 ? 19.6 : CORNICE, 34.1, -3.5, 1.5, DRUM);
    if (detail > 1) fbox(out, 'stone', F, -3.65, 3.65, 33.4, 34.15, -3.4, 1.85, DRUM, { bottom: true });
    flat(out, 'door', F, -0.75, 0.75, 29.2, 32, 1.56, rgb('2b2a28'));
    if (detail < 2) continue;
    for (const e of [-1, 1]) {
      const a = [F.P(e * 1.3, 29.2, 1.5), F.P(e * 1.3, 25.2, 5.4), F.P(e * 1.3, 24, 5.4), F.P(e * 1.3, 24, 1.5)];
      fan(out, 'stone', e > 0 ? a : a.reverse(), DRUM);
    }
    const m = detail === 3 ? 10 : 4;
    for (let i = 0; i < m; i++) {
      const y0 = 29.2 - (4 * i) / m,
        d0 = 1.5 + (3.9 * i) / m,
        d1 = d0 + 3.9 / m;
      quad4(out, 'trim', F.P(-1.3, y0, d1), F.P(1.3, y0, d1), F.P(1.3, y0, d0), F.P(-1.3, y0, d0), STEP);
      quad4(out, 'trim', F.P(-1.3, y0 - 4 / m - (i === m - 1 ? 1.2 : 0), d1), F.P(1.3, y0 - 4 / m - (i === m - 1 ? 1.2 : 0), d1), F.P(1.3, y0, d1), F.P(-1.3, y0, d1), STEP);
    }
  }
}

function drum(out, detail) {
  const LOW = 37.2,
    CAP = 48.6;
  const n = pick(detail, 10, 16, 32, 64);
  lathe(out, 'stone', C, [ring(LOW, 12.6), ring(CAP, 12.6)], detail === 3 ? 48 : detail === 2 ? 24 : detail ? 12 : 8, detail ? DRUM : SHADE, { capTop: false });
  const inner = (r0, r1, y, color, slot, up) => {
    for (let i = 0; i < n; i++) {
      const p = (r, k) => [C[0] + r * Math.cos((k / n) * 2 * Math.PI), y, C[1] + r * Math.sin((k / n) * 2 * Math.PI)];
      const q = [p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)];
      quad4(out, slot, ...(up ? q.reverse() : q), color);
    }
  };
  inner(12.3, 17, LOW, DRUM, 'stone', true);
  if (detail) inner(12.3, 16.9, CAP, SHADE, 'trim', false);
  // Tall windows, three to a quarter, and the four masses that stiffen the drum.
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8;
    if (k % 4 === 2) {
      if (detail) fbox(out, 'stone', radial(12, a), -2.3, 2.3, LOW, CAP, 0, 3.1, DRUM);
      if (detail === 3) for (const e of [-1, 1]) stud(out, 'trim', radial(12, a), e * 1.5 - 0.55, e * 1.5 + 0.55, LOW, CAP, 3.1, 3.4, PALE);
    } else if (detail) {
      const F = radial(12.6, a);
      flat(out, 'glass', F, -1.35, 1.35, 38.3, 46.6, 0.1, GLASS);
      if (detail < 2) continue;
      const f = detail === 3 ? stud : (o, s, G, p, q, y, Y, d0, d1, col) => flat(o, s, G, p, q, y, Y, d1, col);
      f(out, 'trim', F, -1.7, -1.35, 38.1, 46.9, -0.15, 0.24, PALE);
      f(out, 'trim', F, 1.35, 1.7, 38.1, 46.9, -0.15, 0.24, PALE);
      f(out, 'trim', F, -1.35, 1.35, 46.55, 46.9, -0.15, 0.24, PALE);
      if (detail < 3) continue;
      for (const u of [-0.45, 0.45]) flat(out, 'glass', F, u - 0.05, u + 0.05, 38.3, 46.6, 0.15, IRON);
      for (let y = 39.3; y < 46.4; y += 1.05) flat(out, 'glass', F, -1.35, 1.35, y, y + 0.08, 0.15, IRON);
    }
  }
  // The 32 columns.
  for (let k = 0; k < 32; k++) {
    const a = ((k + 0.5) / 32) * 2 * Math.PI;
    if (detail === 0) {
      if (k % 2) continue;
      flat(out, 'trim', radial(16.3, a), -0.75, 0.75, LOW, CAP, 0, PALE);
      continue;
    }
    column(out, [C[0] + 16.05 * Math.cos(a), C[1] + 16.05 * Math.sin(a)], LOW, CAP, 0.57, detail, { color: PALE });
  }
  const crown = pick(
    detail,
    [ring(CAP, 16.6), ring(50, 16.7), ring(50.5, 17.7), ring(53, 16.6), ring(53, 12.2)],
    [ring(CAP, 16.6), ring(50, 16.7), ring(50.1, 17.7), ring(50.6, 17.7), ring(50.9, 16.8), ring(53, 16.8), ring(52.2, 12.2)],
    [ring(CAP, 16.6), ring(49.4, 16.65), ring(49.5, 16.85), ring(49.95, 16.8), ring(50.1, 17.4), ring(50.55, 17.7), ring(50.65, 16.95), ring(51.6, 16.95)],
    [ring(CAP, 16.6), ring(49.05, 16.6), ring(49.08, 16.68), ring(49.4, 16.68), ring(49.5, 16.85), ring(49.55, 16.62), ring(49.95, 16.62), ring(50.02, 16.85), ring(50.12, 17.4), ring(50.35, 17.45), ring(50.5, 17.7), ring(50.6, 17.72), ring(50.68, 16.95), ring(51.6, 16.95)],
  );
  lathe(out, 'trim', C, crown, n, DRUM, { capTop: false });
  if (detail < 2) {
    if (detail === 0) inner(12, 16.6, CAP + 0.02, SHADE, 'trim', false);
    return;
  }
  if (detail === 3)
    for (let k = 0; k < 96; k++) stud(out, 'trim', radial(16.85, (k / 96) * 2 * Math.PI), -0.17, 0.17, 49.98, 50.2, 0, 0.42, PALE);
  // Balustrade: 32 dados with openings between them.
  lathe(out, 'trim', C, [ring(52.7, 16.95), ring(52.75, 17.05), ring(53, 17.05), ring(53, 16.35), ring(52.7, 16.4), ring(52.7, 16.95)], n, PALE, { capTop: false });
  lathe(out, 'trim', C, [ring(51.6, 16.95), ring(51.6, 16.4), ring(51.4, 16.3), ring(51.9, 12.2)], n, DRUM, { capTop: false });
  for (let k = 0; k < 32; k++) {
    const F = radial(16.85, ((k + 0.5) / 32) * 2 * Math.PI);
    fbox(out, 'trim', F, -0.85, 0.85, 51.55, 52.75, -0.45, 0.02, PALE);
    const G = radial(16.85, (k / 32) * 2 * Math.PI);
    const m = detail === 3 ? 5 : 2;
    for (let j = 0; j < m; j++) {
      const u = -0.78 + (1.56 * (j + 0.5)) / m,
        p = G.P(u, 0, -0.2);
      if (detail === 3) lathe(out, 'trim', [p[0], p[2]], [[51.58, 0.09, 0.09], [51.95, 0.14, 0.14], [52.72, 0.08, 0.08]], 4, PALE, { capTop: false });
      else slat(out, G, u, 0.18, 51.58, 52.72, -0.2, PALE);
    }
  }
}

function dome(out, detail) {
  const n = pick(detail, 10, 24, 32, 64);
  lathe(out, 'stone', C, pick(
    detail,
    [ring(52.9, 12.4), ring(59, 12.4), ring(60, 13)],
    [ring(51.7, 12.4), ring(58.8, 12.4), ring(59.3, 12.9), ring(60, 13), ring(60.3, 12.1)],
    [ring(51.7, 12.55), ring(53, 12.55), ring(53.1, 12.4), ring(58.6, 12.4), ring(58.7, 12.55), ring(59.2, 12.6), ring(59.5, 13), ring(60, 13.05), ring(60.3, 12.1)],
    [ring(51.7, 12.55), ring(53, 12.55), ring(53.15, 12.4), ring(58.5, 12.4), ring(58.55, 12.52), ring(58.8, 12.52), ring(58.85, 12.45), ring(59.2, 12.45), ring(59.35, 12.65), ring(59.45, 12.98), ring(59.8, 13), ring(59.95, 13.1), ring(60.05, 13.1), ring(60.3, 12.1)],
  ), n, DRUM, { capTop: false });
  if (detail)
    for (let k = 0; k < 16; k++) {
      const F = radial(12.4, (k / 16) * 2 * Math.PI);
      if (detail === 1) flat(out, 'glass', F, -0.95, 0.95, 54.2, 57.6, 0.12, GLASS);
      else arched(out, F, 0, 54.1, 1.9, 3.6, detail, { d: 0.1, wide: 0.3 });
      if (detail === 3) {
        stud(out, 'trim', F, -1.5, 1.5, 58, 58.25, -0.1, 0.24, PALE);
        stud(out, 'trim', radial(12.4, ((k + 0.5) / 16) * 2 * Math.PI), -0.65, 0.65, 53.1, 58.5, -0.1, 0.12, DRUM, { bottom: false });
      }
    }
  const shell = detail < 2 ? DOME.filter((_, i) => i % 2 === 0) : DOME;
  lathe(out, 'lead', C, shell.map(([y, r]) => ring(y, r)), detail === 3 ? 64 : n, LEAD, { capTop: true });
  if (detail > 0) {
    // Sixteen broad ribs, alternating with the panels.
    const slim = detail === 1 ? shell : DOME;
    for (let k = 0; k < 16; k++) {
      const a = ((k + 0.5) / 16) * 2 * Math.PI;
      for (let i = 0; i + 1 < slim.length; i++) {
        const [y, r] = slim[i],
          [Y, R] = slim[i + 1];
        const lift = detail === 3 ? 0.14 : 0.1;
        const F = radial(0, a);
        const w = 0.62 * (r / 12) + 0.12,
          v = 0.62 * (R / 12) + 0.12;
        quad4(out, 'lead', F.P(-w, y, r + lift), F.P(w, y, r + lift), F.P(v, Y, R + lift), F.P(-v, Y, R + lift), RIB);
        if (detail < 3) continue;
        quad4(out, 'lead', F.P(-w, y, r - 0.06), F.P(-w, y, r + lift), F.P(-v, Y, R + lift), F.P(-v, Y, R - 0.06), RIB);
        quad4(out, 'lead', F.P(w, y, r + lift), F.P(w, y, r - 0.06), F.P(v, Y, R - 0.06), F.P(v, Y, R + lift), RIB);
      }
    }
    if (detail > 1) lathe(out, 'lead', C, [ring(60.25, 12.3), ring(60.7, 12.25), ring(60.75, 11.9)], n, RIB, { capTop: false });
  }
}

function lantern(out, detail) {
  const n = pick(detail, 6, 8, 16, 32);
  if (detail < 2) {
    lathe(out, 'trim', C, detail ? [ring(73.5, 4.2), ring(74.2, 3.3), ring(76, 3.8), ring(76.4, 3.8), ring(76.4, 2.6), ring(82, 2.6), ring(82.4, 3.2), ring(83, 3.2)] : [ring(73.6, 3.6), ring(76.2, 3.7), ring(76.3, 2.7), ring(83, 3)], n, DRUM);
    lathe(out, 'lead', C, [ring(83, 2.7), ring(84.6, 1.9), ring(85.6, 0.7), ring(88, 0.4), ring(88.6, 0)], detail ? 8 : 5, LEAD);
    if (detail) for (let k = 0; k < 8; k++) flat(out, 'glass', radial(2.42, (k * Math.PI) / 4 + Math.PI / 8), -0.6, 0.6, 77.4, 81, 0.12, rgb('a9b3b4'));
  } else {
    lathe(out, 'lead', C, [ring(73.6, 4.2), ring(74, 4.2), ring(74.2, 3.5)], n, RIB, { capTop: false });
    lathe(out, 'trim', C, [ring(74, 3.3), ring(75.6, 3.35), ring(75.7, 3.85), ring(76.2, 3.95), ring(76.3, 3.85), ring(76.3, 2.7), ring(77.1, 2.7), ring(77.2, 2.5), ring(81.6, 2.5), ring(81.7, 2.75), ring(82.3, 2.75), ring(82.5, 3.15), ring(83, 3.25), ring(83.1, 2.9)], n, DRUM, { capTop: false });
    for (let k = 0; k < 8; k++) {
      const F = radial(2.5, (k * Math.PI) / 4);
      const o = arch(0, 0.55, 77.6, 80.6, detail === 3 ? 6 : 3);
      pane(out, 'glass', F, o, 0.12, rgb('b9c3c5'));
      if (detail === 3) {
        const O = arch(0, 0.72, 77.6, 80.6, 6);
        reveal(out, 'trim', F, O, o, 0.24, 0.24, PALE);
        reveal(out, 'trim', F, O, O, 0.24, -0.1, PALE);
        flat(out, 'glass', F, -0.04, 0.04, 77.6, 81.1, 0.18, IRON);
        for (let y = 78.2; y < 80.9; y += 0.55) flat(out, 'glass', F, -0.55, 0.55, y, y + 0.06, 0.18, IRON);
      }
      // An engaged column on each angle, and the consoles under the gallery.
      const G = radial(2.55, ((k + 0.5) * Math.PI) / 4);
      const p = G.P(0, 0, 0.05);
      if (detail === 3) column(out, [p[0], p[2]], 77.15, 81.7, 0.24, 2, { color: PALE });
      else flat(out, 'trim', G, -0.3, 0.3, 77.2, 81.7, 0.14, PALE);
    }
    const m = detail === 3 ? 16 : 8;
    for (let k = 0; k < m; k++) stud(out, 'trim', radial(3.3, ((k + 0.5) / m) * 2 * Math.PI), -0.22, 0.22, 74.7, 75.7, 0, 0.5, PALE);
    // Iron railing of the gallery.
    const q = detail === 3 ? 32 : 16;
    lathe(out, 'door', C, [ring(77.2, 3.82), ring(77.3, 3.82), ring(77.3, 3.74), ring(77.2, 3.74), ring(77.2, 3.82)], q, IRON, { capTop: false });
    if (detail === 3) for (let k = 0; k < 32; k++) fbox(out, 'door', radial(3.78, (k / 32) * 2 * Math.PI), -0.05, 0.05, 76.3, 77.22, -0.05, 0.05, IRON);
    lathe(out, 'lead', C, [ring(83.05, 2.85), ring(83.7, 2.6), ring(84.4, 2.05), ring(84.9, 1.4), ring(85, 0.95), ring(85.9, 0.75), ring(86.1, 0.9), ring(86.3, 0.5), ring(86.9, 0.3), ring(87.2, 0.55), ring(87.6, 0.65), ring(88, 0.45), ring(88.2, 0.18)], detail === 3 ? 16 : 8, LEAD);
  }
  // The cross, broadside to the portico.
  const w = detail > 1 ? 0.13 : 0.2;
  abox(out, detail > 1 ? 'door' : 'lead', [C[0] - w, 88, C[1] - w], [C[0] + w, 91.2, C[1] + w], IRON);
  abox(out, detail > 1 ? 'door' : 'lead', [C[0] - w, 89.9, C[1] - 1], [C[0] + w, 90.2, C[1] + 1], IRON);
}

export const parts = { walls, portico, roofs, eastGallery, base, drum, dome, lantern };
function build(out, detail) {
  for (const part of Object.values(parts)) part(out, detail);
}
const at = (detail) => (out) => build(out, detail);
export const raw = { skyline: at(0), district: at(1), street: at(2), closeup: at(3) };
const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'slate', 'lead', 'trim', 'glass', 'door'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
