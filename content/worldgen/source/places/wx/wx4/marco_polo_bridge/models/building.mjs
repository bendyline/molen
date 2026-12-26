/**
 * Marco Polo Bridge (Lugou Bridge), Beijing: a stone bridge of eleven arches, begun in 1189, over the Yongding river
 * beside the walled town of Wanping. Its long, almost level parapets carry 281 square posts, each with a small seated
 * lion on a lotus cap, and slabs of stone between them.
 *
 * Frame: origin in the middle of the bridge on its centre line, +X along the road to the east (Wanping), +Z downstream;
 * Y = 0 is the level of the water under the arches. The arches widen from 11.4 m at the banks to 13.45 m in the middle,
 * the piers measure 6.75 to 7.9 m (6.5 to 7.9 m published); they add up to the published 212.75 m of the bridge
 * proper and give the even step from arch to arch that the photographs show, about ten posts of the parapet.
 * The posts stand 140 on the upstream and 141 on the downstream side.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam, face, plate, post, sheet, solid, stations, steps, sweep, through } from './span.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  paving: { slot: 'roof', graph: 'stone_ashlar', roughness: 0.95 },
  carved: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  iron: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.3 },
};
const WALL = rgb('a9a195'),
  RING = rgb('b7b0a4'),
  SOFFIT = rgb('6f695f'),
  CORNICE = rgb('8d8578'),
  PLINTH = rgb('b5a898'),
  SLAB = rgb('a89e8d'),
  SLAB_DARK = rgb('8f8574'),
  POSTS = [rgb('857a69'), rgb('776c5d'), rgb('90846f'), rgb('6d6357')],
  ROAD = rgb('a5a19a'),
  KERB = rgb('9a948a'),
  OLD = rgb('aca08f'),
  OLD_DARK = rgb('9b8f7e'),
  MARBLE = rgb('d3ccbf'),
  STELE = rgb('9b978f'),
  IRON = rgb('4a4b4c');

/** The deck ends where the approaches reach the banks. */
const END = 134;
const HALF = 4.65,
  WALL_Z = 4.3,
  RAIL_Z = 4.18;
/** Top of the road: a flat hump, steeper on the approaches. */
const road = through([[-END, 4.2], [-120, 4.86], [-106.4, 5.5], [-55, 6.15], [0, 6.5], [55, 6.15], [106.4, 5.55], [120, 4.86], [END, 4.1]]);

const SPRING = 0.4,
  BED = -8,
  T = 1; // springing, foot of the walls, depth of the arch ring
const SPANS = [11.4, 12.4, 12.9, 13.2, 13.4, 13.45, 13.4, 13.2, 12.9, 12.4, 11.4],
  PIER_WIDTHS = [7.9, 7.5, 7.2, 7, 6.75, 6.75, 7, 7.2, 7.5, 7.9];
/** Arches from the west: middle, half span, and the circle of the inner edge. */
const ARCHES = [];
const PIERS = [];
{
  let x = -(SPANS.reduce((a, b) => a + b, 0) + PIER_WIDTHS.reduce((a, b) => a + b, 0)) / 2;
  SPANS.forEach((span, i) => {
    const c = x + span / 2,
      a = span / 2,
      crown = road(c) - 1.45 - T,
      rise = crown - SPRING,
      r = (a * a + rise * rise) / (2 * rise);
    ARCHES.push({ c, a, r, y: crown - r, crown });
    x += span;
    if (i < PIER_WIDTHS.length) {
      PIERS.push({ x: x + PIER_WIDTHS[i] / 2, half: PIER_WIDTHS[i] / 2 });
      x += PIER_WIDTHS[i];
    }
  });
}
/** Points of an arch from its left foot to its right one, `t` metres outside the inner edge. */
const curve = ({ c, r, y }, t, n) => {
  const q = r + t,
    w = Math.acos(Math.max(-1, (SPRING - y) / q));
  return Array.from({ length: n + 1 }, (_, k) => {
    const v = -w + (2 * w * k) / n;
    return [c + q * Math.sin(v), y + q * Math.cos(v)];
  });
};

function arches(out, detail) {
  const n = [4, 5, 10, 14][detail];
  const top = (x) => road(x) - 0.3;
  for (const s of [-1, 1]) {
    const z = s * WALL_Z,
      wall = (points) => face(out, 'ashlar', points.map(([x, y]) => [x, y, z]), [0, 0, s], WALL);
    let from = -END;
    for (const arch of ARCHES) {
      const inner = curve(arch, 0, n),
        outer = detail === 0 ? inner : curve(arch, T, n);
      const strip = (x0, x1) => {
        const xs = detail === 0 ? [x0, x1] : stations([x0, x1], 16);
        for (let i = 1; i < xs.length; i++) wall([[xs[i - 1], BED], [xs[i], BED], [xs[i], top(xs[i])], [xs[i - 1], top(xs[i - 1])]]);
      };
      // The solid wall from the arch before, over the pier, to the foot of this one; under the ring it ends at its inner edge.
      strip(from, outer[0][0]);
      if (detail > 0) for (const [p, q] of [[outer[0][0], inner[0][0]], [inner[n][0], outer[n][0]]]) wall([[p, BED], [q, BED], [q, SPRING], [p, SPRING]]);
      for (let i = 1; i <= n; i++) wall([outer[i - 1], outer[i], [outer[i][0], top(outer[i][0])], [outer[i - 1][0], top(outer[i - 1][0])]]);
      from = outer[n][0];
      if (detail === 0) continue;
      // The ring of cut stones, a little proud of the wall, with its raised outer edge.
      const zr = s * (WALL_Z + 0.07),
        rim = curve(arch, T - 0.2, n);
      for (let i = 1; i <= n; i++) {
        face(out, 'granite', [[...inner[i - 1], zr], [...inner[i], zr], [...outer[i], zr], [...outer[i - 1], zr]], [0, 0, s], RING);
        if (detail < 2) continue;
        face(out, 'granite', [[...outer[i - 1], zr], [...outer[i], zr], [...outer[i], z], [...outer[i - 1], z]], [(outer[i][0] + outer[i - 1][0]) / 2 - arch.c, (outer[i][1] + outer[i - 1][1]) / 2 - arch.y, 0], RING);
        if (detail === 3) {
          const zb = s * (WALL_Z + 0.16);
          face(out, 'granite', [[...rim[i - 1], zb], [...rim[i], zb], [...outer[i], zb], [...outer[i - 1], zb]], [0, 0, s], RING);
          face(out, 'granite', [[...rim[i - 1], zb], [...rim[i], zb], [...rim[i], zr], [...rim[i - 1], zr]], [arch.c - rim[i][0], arch.y - rim[i][1], 0], CORNICE);
          face(out, 'granite', [[...outer[i - 1], zb], [...outer[i], zb], [...outer[i], zr], [...outer[i - 1], zr]], [outer[i][0] - arch.c, outer[i][1] - arch.y, 0], RING);
        }
      }
    }
    const xs = detail === 0 ? [from, END] : stations([from, END], 16);
    for (let i = 1; i < xs.length; i++) wall([[xs[i - 1], BED], [xs[i], BED], [xs[i], top(xs[i])], [xs[i - 1], top(xs[i - 1])]]);
  }
  // The walls that close the ends, up to the foot of the deck's own end.
  for (const x of [-END, END]) {
    const y = road(x) - (detail < 2 ? 0.32 : 0.55);
    face(out, 'ashlar', [[x, BED, -WALL_Z], [x, BED, WALL_Z], [x, y, WALL_Z], [x, y, -WALL_Z]], [x, 0, 0], WALL);
  }
  // Vaults and the sides of the piers under them.
  for (const arch of ARCHES) {
    const inner = curve(arch, 0, n),
      w = WALL_Z + (detail === 0 ? 0 : 0.07);
    for (let i = 1; i <= n; i++) face(out, 'ashlar', [[...inner[i - 1], -w], [...inner[i - 1], w], [...inner[i], w], [...inner[i], -w]], [arch.c - (inner[i][0] + inner[i - 1][0]) / 2, arch.y - (inner[i][1] + inner[i - 1][1]) / 2, 0], SOFFIT);
    for (const k of [0, n]) face(out, 'ashlar', [[inner[k][0], BED, -w], [inner[k][0], BED, w], [inner[k][0], SPRING, w], [inner[k][0], SPRING, -w]], [arch.c - inner[k][0], 0, 0], SOFFIT);
  }
  if (detail > 1)
    // Heads of water beasts on the key stones of the three middle arches.
    for (const arch of ARCHES.slice(4, 7)) {
      for (const s of [-1, 1]) {
        const y = arch.crown + 0.45,
          at = (dy, hx, hy, out3) => [[arch.c - hx, y + dy - hy, s * (WALL_Z + out3)], [arch.c + hx, y + dy - hy, s * (WALL_Z + out3)], [arch.c + hx, y + dy + hy, s * (WALL_Z + out3)], [arch.c - hx, y + dy + hy, s * (WALL_Z + out3)]];
        solid(out, 'carved', [at(0, 0.5, 0.5, 0.1), at(0, 0.45, 0.42, 0.38), at(-0.1, 0.26, 0.22, 0.6)], MARBLE);
        if (detail === 3) for (const q of [-1, 1]) solid(out, 'carved', [plate(arch.c + q * 0.32, y + 0.36, s * (WALL_Z + 0.32), 0.12, 0.1), plate(arch.c + q * 0.36, y + 0.66, s * (WALL_Z + 0.3), 0.04, 0.05)], MARBLE);
      }
    }
}

/** Platforms of the piers: blunt downstream; upstream a sharp cutwater with its iron edge against the ice. */
function piers(out, detail) {
  for (const { x, half } of PIERS) {
    const z0 = WALL_Z - 0.1,
      zd = WALL_Z + 2.4,
      tail = (y, d = 0) => [[x - half - d, y, z0], [x - half - d, y, zd - 0.7], [x - half * 0.82 - d, y, zd + d], [x + half * 0.82 + d, y, zd + d], [x + half + d, y, zd - 0.7], [x + half + d, y, z0]];
    const zu = -(WALL_Z + 4.9),
      nose = (y, k) => [[x + half * k, y, -z0], [x + half * k, y, -(WALL_Z + 0.9 * k)], [x, y, -WALL_Z + (zu + WALL_Z) * k], [x - half * k, y, -(WALL_Z + 0.9 * k)], [x - half * k, y, -z0]];
    if (detail === 0) {
      solid(out, 'granite', [[[x - half, BED, zd], [x + half, BED, zd], [x + half, BED, -WALL_Z], [x, BED, zu], [x - half, BED, -WALL_Z]].map((p) => p), [[x - half, SPRING, zd], [x + half, SPRING, zd], [x + half, SPRING, -WALL_Z], [x, SPRING, zu], [x - half, SPRING, -WALL_Z]]], PLINTH);
      continue;
    }
    if (detail === 3) {
      solid(out, 'ashlar', [tail(BED), tail(SPRING - 0.22)], PLINTH, { top: false });
      solid(out, 'granite', [tail(SPRING - 0.22, 0.06), tail(SPRING, 0.06)], PLINTH);
      solid(out, 'ashlar', [nose(BED, 1), nose(SPRING, 1)], PLINTH);
      // The stepped stones that weigh the cutwater down.
      for (const [y0, y1, k] of [[SPRING, SPRING + 0.4, 0.9], [SPRING + 0.4, SPRING + 0.8, 0.76], [SPRING + 0.8, SPRING + 1.2, 0.62]]) solid(out, 'granite', [nose(y0, k), nose(y1, k)], PLINTH);
    } else {
      solid(out, 'ashlar', [tail(BED), tail(SPRING)], PLINTH);
      solid(out, 'ashlar', detail === 1 ? [nose(BED, 1), nose(SPRING, 1)] : [nose(BED, 1), nose(SPRING, 1), nose(SPRING + 1.2, 0.6)], PLINTH);
    }
    if (detail > 1) solid(out, 'iron', [[[x - 0.16, BED, zu + 0.12], [x + 0.16, BED, zu + 0.12], [x, BED, zu - 0.14]], [[x - 0.16, SPRING + 0.35, zu + 0.12], [x + 0.16, SPRING + 0.35, zu + 0.12], [x, SPRING + 0.35, zu - 0.14]]], IRON);
  }
  // The river wall at both ends.
  for (const e of [-1, 1])
      for (const s of [-1, 1]) {
        const ring = (y, d) => [[e * (107 - d), y, s * WALL_Z], [e * (112 - d), y, s * 30], [e * 116, y, s * 30], [e * 113, y, s * WALL_Z]];
        solid(out, 'ashlar', [ring(BED, 0.6), ring(3.3, 0)], WALL);
      }
}

const OLD_STRIPS = [[-80, -63], [-42, 44], [66, 82]];
function deck(out, detail) {
  const xs = detail === 0 ? [-END, -106.4, 0, 106.4, END] : stations([-END, -106.4, 0, 106.4, END], [0, 30, 12, 7][detail]);
  const edge = ['granite', CORNICE],
    top = ['paving', ROAD];
  if (detail < 2) sweep(out, xs, (x) => [[x, road(x) - 0.32, -HALF], [x, road(x), -HALF], [x, road(x), HALF], [x, road(x) - 0.32, HALF]], [edge, top, edge, edge], edge);
  else {
    const half = (x) => [[x, road(x) - 0.55, WALL_Z], [x, road(x) - 0.3, WALL_Z + 0.12], [x, road(x) - 0.26, HALF], [x, road(x), HALF]];
    sweep(out, xs, (x) => [...half(x).map(([p, y, z]) => [p, y, -z]), ...half(x).reverse()], [edge, edge, edge, top, edge, edge, edge, null], edge);
    // The sill under the parapet.
    for (const s of [-1, 1]) sweep(out, xs, (x) => [[x, road(x), s * RAIL_Z - 0.26], [x, road(x) + 0.13, s * RAIL_Z - 0.26], [x, road(x) + 0.13, s * RAIL_Z + 0.26], [x, road(x), s * RAIL_Z + 0.26]], [['granite', KERB], ['granite', KERB], ['granite', KERB], null]);
  }
  if (detail === 0) return;
  // Stretches of the old, worn slabs left in the middle of the relaid road.
  for (const [a, b] of OLD_STRIPS) {
    const rows = detail === 3 ? steps(a, b, 2.1) : stations([a, b], detail === 2 ? 8 : 30);
    for (let i = 1; i < rows.length; i++) {
      const [p, q] = [rows[i - 1], rows[i]],
        gap = detail === 3 ? 0.05 : 0,
        cut = detail === 3 ? 0.5 * Math.sin(i * 2.4) : null;
      const block = (z0, z1, k) => {
        const h = 0.02 + (detail === 3 ? 0.025 * ((i * 3 + k) % 3) : 0.01);
        face(out, 'granite', [[p + gap, road(p) + h, z0], [q - gap, road(q) + h, z0], [q - gap, road(q) + h, z1], [p + gap, road(p) + h, z1]], [0, 1, 0], detail === 3 && (i + k) % 3 === 0 ? OLD_DARK : OLD);
      };
      if (cut === null) block(-1.7, 1.7, 0);
      else {
        block(-1.7, cut - 0.05, 0);
        block(cut + 0.05, 1.7, 1);
      }
    }
  }
}

/** Posts of one side: 140 upstream, 141 downstream, the first and last at the ends of the approaches. */
const EDGE = END - 0.75;
const postsOf = (s) => steps(-EDGE, EDGE, (2 * EDGE) / (s < 0 ? 139 : 140));

/** A small seated lion; `s` is its side of the bridge, it looks at the road. */
function lion(out, x, y, z, s, k, color, detail) {
  const at = (dx, dy, dz) => [x + dx * 1, y + dy, z - s * dz]; // dz toward the road
  const slab = (dy, hx, d0, d1) => [at(-hx, dy, d0), at(hx, dy, d0), at(hx, dy, d1), at(-hx, dy, d1)];
  if (detail === 2) {
    solid(out, 'carved', [slab(0, 0.15, -0.17, 0.16), slab(0.24, 0.12, -0.08, 0.14)], color);
    solid(out, 'carved', [slab(0.22, 0.13, -0.08, 0.17), slab(0.44, 0.1, -0.05, 0.13)], color);
    return;
  }
  const lean = (k % 3) - 1;
  // Haunches, the back that rises to the neck, and the chest.
  solid(out, 'carved', [slab(0, 0.145, -0.185, 0.05), slab(0.12, 0.155, -0.18, 0.09), slab(0.28, 0.11, -0.07, 0.125)], color);
  for (const q of [-1, 1]) beam(out, 'carved', at(q * 0.09, 0, 0.16), at(q * 0.09, 0.2, 0.1), 0.08, 0.08, color, { sides: 3 });
  // Head with its mane, the muzzle turned a little to one side or the other.
  const hx = lean * 0.03,
    head = (dy, r, d) => Array.from({ length: 6 }, (_, i) => at(hx + r * Math.cos((Math.PI * i) / 3), dy, d + r * Math.sin((Math.PI * i) / 3)));
  solid(out, 'carved', [head(0.19, 0.13, 0.03), head(0.3, 0.165, 0.04), head(0.42, 0.145, 0.04), head(0.49, 0.08, 0.03)], color);
  solid(out, 'carved', [slab(0.25, 0.085, 0.1, 0.215), slab(0.34, 0.09, 0.1, 0.235), slab(0.38, 0.07, 0.1, 0.18)].map((ring) => ring.map(([a, b, c]) => [a + hx * 2, b, c])), color, { bottom: true });
  // A cub at the paw of every third one.
  if (k % 3 === 0) solid(out, 'carved', [slab(0, 0.05, 0.12, 0.2).map(([a, b, c]) => [a + 0.13, b, c]), slab(0.15, 0.04, 0.13, 0.19).map(([a, b, c]) => [a + 0.13, b, c])], color);
}

function parapets(out, detail) {
  for (const s of [-1, 1]) {
    const z = s * RAIL_Z;
    const xs = detail === 0 ? [-END + 0.6, -106.4, 0, 106.4, END - 0.6] : stations([-END + 0.6, -106.4, 0, 106.4, END - 0.6], [0, 30, 14, 7][detail]);
    if (detail < 3) {
      const look = ['granite', SLAB],
        h = detail === 0 ? 1.05 : 0.86,
        t = detail === 0 ? 0.16 : 0.12;
      sweep(out, xs, (x) => [[x, road(x), z - t], [x, road(x) + h, z - t], [x, road(x) + h, z + t], [x, road(x), z + t]], [look, look, look, null]);
      if (detail === 2)
        // The shadow of the opening under the top rail.
        sweep(out, xs, (x) => [[x, road(x) + 0.5, z - 0.135], [x, road(x) + 0.64, z - 0.135], [x, road(x) + 0.64, z + 0.135], [x, road(x) + 0.5, z + 0.135]], [['granite', SLAB_DARK], null, ['granite', SLAB_DARK], null]);
    }
    if (detail === 0) continue;
    const ps = postsOf(s);
    ps.forEach((x, k) => {
      const y = road(x),
        color = POSTS[(k * 7 + (s > 0 ? 2 : 0) + (k % 5)) % 4],
        w = 0.17;
      if (detail === 1) {
        // One slim dark stone for post and lion.
        solid(out, 'carved', [[[x - 0.2, y, z - 0.2], [x + 0.2, y, z - 0.2], [x, y, z + 0.24]], [[x - 0.15, y + 1.45, z - 0.15], [x + 0.15, y + 1.45, z - 0.15], [x, y + 1.45, z + 0.18]]], color, { top: false });
        return;
      }
      if (detail === 2) solid(out, 'carved', [plate(x, y + 0.1, z, w, w), plate(x, y + 0.98, z, w + 0.02, w + 0.02)], color);
      else {
        solid(out, 'carved', [plate(x, y + 0.1, z, w, w), plate(x, y + 0.74, z, w, w)], color, { top: false });
        solid(out, 'carved', [plate(x, y + 0.74, z, w + 0.015, w + 0.015), plate(x, y + 0.82, z, w - 0.01, w - 0.01), plate(x, y + 0.88, z, w + 0.03, w + 0.03), plate(x, y + 0.98, z, w + 0.03, w + 0.03)], color);
      }
      lion(out, x, y + 0.97, z, s, k, color, detail);
      if (detail < 3 || k === ps.length - 1) return;
      // The slab to the next post: a carved lower half, a gap with two cloud brackets, a round-shouldered rail.
      const x0 = x + w - 0.01,
        x1 = ps[k + 1] - w + 0.01,
        bar = (h0, h1, t, color2) => {
          for (const q of [-1, 1]) face(out, 'granite', [[x0, road(x0) + h0, z + q * t], [x1, road(x1) + h0, z + q * t], [x1, road(x1) + h1, z + q * t], [x0, road(x0) + h1, z + q * t]], [0, 0, q], color2);
        },
        lid = (h, t, up, color2) => face(out, 'granite', [[x0, road(x0) + h, z - t], [x1, road(x1) + h, z - t], [x1, road(x1) + h, z + t], [x0, road(x0) + h, z + t]], [0, up, 0], color2);
      bar(0.13, 0.48, 0.1, SLAB);
      lid(0.48, 0.1, 1, SLAB_DARK);
      bar(0.48, 0.64, 0.05, SLAB_DARK);
      bar(0.64, 0.84, 0.12, SLAB);
      lid(0.64, 0.12, -1, SLAB_DARK);
      lid(0.84, 0.12, 1, SLAB);
      for (const f of [0.14, 0.86]) {
        const c = x0 + (x1 - x0) * f,
          b = road(c),
          front = z - s * 0.11;
        face(out, 'granite', [[c - 0.1, b + 0.47, front], [c + 0.1, b + 0.47, front], [c + 0.13, b + 0.65, front], [c - 0.13, b + 0.65, front]], [0, 0, -s], SLAB);
      }
    });
  }
}

/** The iron barriers that keep visitors off the parapets. */
function barriers(out, detail) {
  if (detail < 2) return;
  const E = 128;
  for (const s of [-1, 1]) {
    const z = s * 3.15,
      xs = steps(-E, E, detail === 3 ? 2.8 : 8);
    for (let i = 0; i < xs.length; i++) {
      const [x, y] = [xs[i], road(xs[i])];
      if (detail === 3) {
        beam(out, 'iron', [x, y, z], [x, y + 1.02, z], 0.07, 0.07, IRON, { sides: 3 });
        solid(out, 'iron', [plate(x, y, z, 0.2, 0.2), plate(x, y + 0.14, z, 0.05, 0.05)], IRON, { top: false });
      } else sheet(out, 'iron', [[x - 0.05, y, z], [x + 0.05, y, z], [x + 0.05, y + 1, z], [x - 0.05, y + 1, z]], IRON);
      if (!i) continue;
      const p = xs[i - 1],
        at = (t, h) => [p + (x - p) * t, road(p + (x - p) * t) + h, z];
      for (const [h, t] of detail === 3 ? [[0.94, 0.06], [0.7, 0.04], [0.14, 0.04]] : [[0.94, 0.07], [0.14, 0.05]]) beam(out, 'iron', at(0, h), at(1, h), 0.05, t, IRON, { sides: 2 });
      if (detail === 3) for (const t of [0.33, 0.67]) sheet(out, 'iron', [at(t - 0.012, 0.14), at(t + 0.012, 0.14), at(t + 0.012, 0.94), at(t - 0.012, 0.94)], IRON);
    }
  }
}

/** Four memorial stones: [x, z, height, on a tortoise, in an open frame of four columns]. */
const STONES = [[-126, -13, 5.5, true, false], [-117.5, -13.5, 3.79, false, true], [121, -12.5, 4.52, false, true], [129.5, -14, 5.78, true, false]];
/** Ornamental columns, memorial stones, and the animals that lean on the ends of the parapets. */
function furniture(out, detail) {
  if (detail === 0) {
    for (const [x, z, h] of STONES) abox(out, 'carved', [x - 0.9, 0, z - 0.9], [x + 0.9, road(x) + h + 0.4, z + 0.9], STELE);
    return;
  }
  const n = detail === 3 ? 8 : 4;
  for (const e of [-1, 1]) {
    const g = road(e * END) - 0.05;
    for (const s of [-1, 1]) {
      const [x, z] = [e * 132.4, s * 6.6];
      solid(out, 'carved', [plate(x, g - 3, z, 0.62, 0.62), plate(x, g + 0.3, z, 0.62, 0.62), plate(x, g + 0.34, z, 0.46, 0.46), plate(x, g + 0.6, z, 0.46, 0.46), plate(x, g + 0.64, z, 0.58, 0.58), plate(x, g + 0.95, z, 0.58, 0.58)].slice(detail === 1 ? 4 : 0), MARBLE);
      post(out, 'carved', [x, z], g + 0.95, g + 3.95, 0.23, n, MARBLE, { r1: 0.19 });
      if (detail > 1) {
        // The cloud board, the disc and the lion on it.
        solid(out, 'carved', [[[x - 0.7, g + 3.1, z - 0.06], [x + 0.55, g + 3.1, z - 0.06], [x + 0.55, g + 3.1, z + 0.06], [x - 0.7, g + 3.1, z + 0.06]], [[x - 0.45, g + 3.5, z - 0.06], [x + 0.75, g + 3.5, z - 0.06], [x + 0.75, g + 3.5, z + 0.06], [x - 0.45, g + 3.5, z + 0.06]]], MARBLE, { bottom: true });
        lathe(out, 'carved', [x, z], [[g + 3.92, 0.2, 0.2], [g + 4.02, 0.4, 0.4], [g + 4.14, 0.4, 0.4], [g + 4.2, 0.22, 0.22]], n, MARBLE);
        lion(out, x, g + 4.18, z, s, 1, MARBLE, 2);
      }
    }
  }
  for (const [x, z, h, tortoise, framed] of STONES) {
    const g = road(x) - 0.1,
      base = framed ? 0.95 : 0.35,
      half = framed ? 2.15 : 1.35;
    solid(out, 'granite', [plate(x, BED + 4, z, half, half), plate(x, g + base, z, half, half)], PLINTH);
    let y = g + base;
    if (tortoise) {
      solid(out, 'carved', [plate(x, y, z, 0.75, 1.5), plate(x, y + 0.45, z, 0.8, 1.45), plate(x, y + 0.85, z, 0.45, 0.9)], MARBLE);
      if (detail > 1) solid(out, 'carved', [[[x - 0.22, y + 0.3, z + 1.3], [x + 0.22, y + 0.3, z + 1.3], [x + 0.22, y + 0.75, z + 1.3], [x - 0.22, y + 0.75, z + 1.3]], [[x - 0.2, y + 0.45, z + 2], [x + 0.2, y + 0.45, z + 2], [x + 0.2, y + 0.85, z + 2], [x - 0.2, y + 0.85, z + 2]]], MARBLE);
      y += 0.8;
    } else {
      solid(out, 'carved', [plate(x, y, z, 0.95, 0.42), plate(x, y + 0.6, z, 0.95, 0.42)], STELE);
      y += 0.55;
    }
    const top = g + base + h - 0.15,
      cap = tortoise ? 1.2 : 0.62;
    abox(out, 'carved', [x - 0.62, y, z - 0.19], [x + 0.62, top - cap, z + 0.19], STELE);
    abox(out, 'carved', [x - (tortoise ? 0.68 : 0.8), top - cap, z - 0.24], [x + (tortoise ? 0.68 : 0.8), top, z + 0.24], STELE, { bottom: true });
    if (!framed) continue;
    const c = 1.75,
      f = g + base;
    for (const [p, q] of [[-c, -c], [c, -c], [c, c], [-c, c]]) {
      if (detail === 3) {
        // A dragon winds up each column.
        post(out, 'carved', [x + p, z + q], f, f + 4.1, 0.2, 8, MARBLE);
        for (let k = 0; k < 14; k++) {
          const a = k * 0.9,
            b = a + 0.9,
            on = (w, u) => [x + p + 0.21 * Math.cos(w), f + 0.4 + u * 0.24, z + q + 0.21 * Math.sin(w)];
          beam(out, 'carved', on(a, k), on(b, k + 1), 0.09, 0.1, MARBLE, { sides: 3 });
        }
      } else post(out, 'carved', [x + p, z + q], f, f + 4.1, 0.22, 4, MARBLE);
      if (detail > 1) abox(out, 'carved', [x + p - 0.34, f + 3.95, z + q - 0.34], [x + p + 0.34, f + 4.55, z + q + 0.34], MARBLE, { bottom: true });
    }
    for (const d of [-c, c]) {
      abox(out, 'carved', [x - c, f + 3.75, z + d - 0.14], [x + c, f + 4.4, z + d + 0.14], MARBLE, { bottom: true });
      abox(out, 'carved', [x + d - 0.14, f + 3.75, z - c], [x + d + 0.14, f + 4.4, z + c], MARBLE, { bottom: true });
      if (detail > 1) {
        abox(out, 'carved', [x - c, f, z + d - 0.08], [x + c, f + 0.75, z + d + 0.08], MARBLE);
        abox(out, 'carved', [x + d - 0.08, f, z - c], [x + d + 0.08, f + 0.75, z + c], MARBLE);
      }
    }
  }
  if (detail < 2) return;
  for (const s of [-1, 1]) {
    // East: crouching lions; west: elephants. Both push their heads against the last post.
    const z = s * RAIL_Z,
      beast = (e, hy, hx, r, color) => {
        const x = e * (END - 0.55),
          y = road(e * END) + 0.02,
          at = (d, h, w, t) => [[x + e * d, y + h - t, z - w], [x + e * d, y + h - t, z + w], [x + e * d, y + h + t, z + w], [x + e * d, y + h + t, z - w]];
        solid(out, 'carved', [at(0.1, hy * 0.62, r * 0.55, hy * 0.3), at(0.45, hy * 0.6, r, hy * 0.38), at(hx * 0.7, hy * 0.45, r, hy * 0.42), at(hx, hy * 0.3, r * 0.6, hy * 0.28)], color, { bottom: true });
        for (const q of [-1, 1]) for (const d of [0.4, hx - 0.35]) abox(out, 'carved', [Math.min(x + e * d - 0.16, x + e * d + 0.16), y - 0.1, z + q * r * 0.7 - 0.1], [Math.max(x + e * d - 0.16, x + e * d + 0.16), y + hy * 0.35, z + q * r * 0.7 + 0.1], color);
      };
    beast(1, 0.9, 1.73, 0.3, POSTS[0]);
    beast(-1, 1.1, 1.9, 0.36, MARBLE);
  }
}

function build(out, detail) {
  arches(out, detail);
  piers(out, detail);
  deck(out, detail);
  parapets(out, detail);
  barriers(out, detail);
  furniture(out, detail);
}
/** For the placement record and its checks. */
export const frame = { END, HALF, road, ARCHES, PIERS, posts: postsOf(-1).length + postsOf(1).length };
export const parts = { arches, piers, deck, parapets, barriers, furniture };
const LIMITS = [1000, 4000, 16000, 64000];
const levels = [0, 1, 2, 3].map((detail) => layered(outward((out) => build(out, detail), { maxTriangles: LIMITS[detail] }), { over: ['ashlar', 'granite', 'paving', 'carved', 'iron'] }));
export const [buildSkyline, buildDistrict, buildStreet, buildCloseup] = levels;
