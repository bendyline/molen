/**
 * Hanalei Pier: a narrow concrete approach on square piles, 140 m from the beach to a wider platform under an open
 * timber shed with a gable roof of corrugated metal.
 *
 * Frame: origin in the middle of the mapped pier, +X seaward along its centreline (bearing 261 degrees), +Z to
 * the north. Y = 0 is sea level and the deck lies at Y = 2.15. Plan and spans follow the map and the
 * Historic American Engineering Record (HI-17): approach 12.5 ft wide on bents 15 ft apart, platform 70 ft long,
 * shed 72.5 ft long. Heights and the width of the platform are read from two photographs along the axis, scaled to
 * the mapped width of the roof; the blocks on the piles from a third one from the beach.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { bar, pick, range, revolve } from './dome.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.8 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.55 },
  steel: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const SLAB = rgb('888782'),
  SLAB2 = rgb('807e79'),
  BAND = rgb('7d7b75'),
  GUTTER = rgb('9a8a72'),
  KERB = rgb('6b655c'),
  KERB2 = rgb('544e46'),
  EDGE = rgb('5e564b'),
  BLOCK = rgb('86775f'),
  BLOCK2 = rgb('6e614e'),
  PILE = rgb('4f473c'),
  WET = rgb('38342d'),
  WOOD = rgb('b08a63'),
  WOOD2 = rgb('9a7753'),
  RAFTER = rgb('8b6b4b'),
  ROOF = rgb('5d6764'),
  ROOF2 = rgb('566060'),
  GABLE = rgb('465052'),
  RIB = rgb('3b4446'),
  BARGE = rgb('36403f'),
  WHITE = rgb('dcdcd4'),
  STEEL = rgb('9b9a92'),
  TABLE = rgb('4a3a2c'),
  SIGN = rgb('6b3d2c');

const DECK = 2.15,
  LAND = -70.3,
  SEA = 71,
  STEM = 49.7; // where the platform begins
const HALF = 1.905,
  PLATFORM = 5.05;
const BED = -6;
const shade = (c, k) => c.map((v) => Math.min(1, v * k));
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });
/** Small steady differences between neighbouring parts. */
const vary = (i, k = 0.05) => 1 + k * Math.sin(i * 2.4 + 0.7);

/** A flat strip of deck from x0 to x1. */
const strip = (out, x0, x1, z0, z1, y, color) => quad4(out, 'deck', [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);

/** The prism that braces a block to the beam beside it; `s` is the way from the block. */
function knee(out, x0, x1, y0, y1, z, s, reach, color) {
  const [a, b, c] = [[y0, z], [y1, z], [y1, z + s * reach]];
  const P = (x, p) => [x, p[0], p[1]];
  if (s > 0) {
    quad4(out, 'concrete', P(x0, a), P(x1, a), P(x1, c), P(x0, c), color);
    tri(out, 'concrete', P(x1, a), P(x1, b), P(x1, c), color);
    tri(out, 'concrete', P(x0, a), P(x0, c), P(x0, b), color);
  } else {
    quad4(out, 'concrete', P(x1, a), P(x0, a), P(x0, c), P(x1, c), color);
    tri(out, 'concrete', P(x1, a), P(x1, c), P(x1, b), color);
    tri(out, 'concrete', P(x0, a), P(x0, b), P(x0, c), color);
  }
}

/** One bent: heavy blocks on square piles, tied by a beam under the deck. */
function bent(out, detail, x, zs, { under, foot, half, wide, seed }) {
  const c = shade(BLOCK, vary(seed)),
    edge = zs.at(-1) + wide;
  if (!detail) {
    // From afar the blocks and the piles under them read as one leg.
    for (const z of [zs[0], zs.at(-1)]) box(out, 'concrete', x - half * 0.9, x + half * 0.9, BED, under, z - wide * 0.9, z + wide * 0.9, BLOCK2, false);
    return;
  }
  box(out, 'concrete', x - 0.22, x + 0.22, under - 0.36, under, -edge, edge, BLOCK2);
  zs.forEach((z, i) => {
    box(out, 'concrete', x - half, x + half, foot, under, z - wide, z + wide, shade(c, vary(seed * 3 + i, 0.06)));
    box(out, 'concrete', x - 0.178, x + 0.178, BED, detail > 1 ? 0.35 : foot, z - 0.178, z + 0.178, detail > 1 ? WET : PILE, false);
    if (detail > 1) box(out, 'concrete', x - 0.178, x + 0.178, 0.35, foot, z - 0.178, z + 0.178, PILE, false);
    if (detail < 2) return;
    if (z > zs[0]) knee(out, x - 0.22, x + 0.22, under - 0.76, under - 0.36, z - wide, -1, 0.4, BLOCK2);
    if (i + 1 < zs.length) knee(out, x - 0.22, x + 0.22, under - 0.76, under - 0.36, z + wide, 1, 0.4, BLOCK2);
  });
}

/** The approach: slab, kerbs with a sandy gutter, cast bays and the bents under them. */
function approach(out, detail) {
  const under = DECK - 0.2,
    kerb = 0.3;
  for (const s of [-1, 1]) {
    // Outer face of the slab, one with the kerb.
    const [z0, z1] = s < 0 ? [-HALF, -HALF + kerb] : [HALF - kerb, HALF];
    const n = pick(detail, 1, 4, 15, 30);
    for (const i of range(n)) {
      const [a, b] = [LAND + ((STEM - LAND) * i) / n, LAND + ((STEM - LAND) * (i + 1)) / n];
      const k = vary(i + s);
      strip(out, a, b, z0, z1, DECK + 0.3, shade(KERB, k));
      const [o, q] = s < 0 ? [z0, z1] : [z1, z0];
      const face = (z, y0, y1, outwards, color) => (outwards > 0 ? quad4(out, 'concrete', [a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], color) : quad4(out, 'concrete', [b, y0, z], [a, y0, z], [a, y1, z], [b, y1, z], color));
      face(o, under, DECK + 0.3, s, shade(EDGE, k));
      face(q, DECK, DECK + 0.3, -s, shade(KERB2, k));
    }
    quad4(out, 'concrete', ...(s < 0 ? [[LAND, DECK, z0], [LAND, DECK, z1]] : [[LAND, DECK, z0], [LAND, DECK, z1]]), [LAND, DECK + 0.3, z1], [LAND, DECK + 0.3, z0], KERB2);
    quad4(out, 'concrete', [STEM, DECK, z1], [STEM, DECK, z0], [STEM, DECK + 0.3, z0], [STEM, DECK + 0.3, z1], KERB2);
  }
  const inner = HALF - kerb;
  if (detail < 2) strip(out, LAND, STEM, -inner, inner, DECK, SLAB);
  else {
    const gutter = 0.16,
      core = inner - gutter;
    const bays = range(Math.ceil((STEM - LAND) / 4.572) + 1).map((i) => Math.max(LAND, STEM - i * 4.572));
    for (const i of range(bays.length - 1)) {
      const [b, a] = [bays[i], bays[i + 1]];
      if (b - a < 0.05) continue;
      const m = Math.min(b, a + 0.62);
      for (const s of [-1, 1]) strip(out, a, b, s < 0 ? -inner : core, s < 0 ? -core : inner, DECK, shade(GUTTER, vary(i * 2 + s, 0.1)));
      const joint = detail > 2 ? 0.05 : 0;
      if (joint) strip(out, a, a + joint, -core, core, DECK, KERB2);
      strip(out, a + joint, m, -core, core, DECK, shade(BAND, vary(i, 0.06)));
      if (b > m) strip(out, m, b, -core, core, DECK, shade(i % 3 ? SLAB : SLAB2, vary(i * 5)));
    }
  }
  quad4(out, 'concrete', [LAND, under, -HALF], [STEM, under, -HALF], [STEM, under, HALF], [LAND, under, HALF], BLOCK2);
  // On the beach the first part of the deck lies on fill between walls.
  const fill = -45;
  box(out, 'concrete', LAND, fill, -1.5, under, -HALF + 0.02, HALF - 0.02, EDGE);
  quad4(out, 'concrete', [LAND, under, -HALF], [LAND, under, HALF], [LAND, DECK, HALF], [LAND, DECK, -HALF], EDGE);
  const count = Math.floor((STEM - 2.6 - fill) / 4.572);
  for (const i of range(count + 1)) bent(out, detail, STEM - 2.9 - i * 4.572, [-1.27, 1.27], { under, foot: 0.5, half: 0.28, wide: 0.45, seed: i });
}

const POSTS = range(8).map((i) => 50.15 + i * 2.95);

/** The platform: a deeper slab with a low kerb on close-set bents, a ladder and a white marker post. */
function platform(out, detail) {
  const under = DECK - 0.5;
  box(out, 'concrete', STEM, SEA, under, DECK - 0.01, -PLATFORM, PLATFORM, EDGE);
  if (detail < 2) strip(out, STEM, SEA, -PLATFORM, PLATFORM, DECK, SLAB2);
  else
    for (const i of range(7)) {
      const [a, b] = [STEM + ((SEA - STEM) * i) / 7, STEM + ((SEA - STEM) * (i + 1)) / 7];
      for (const j of range(3)) strip(out, a, b, -PLATFORM + (j * 2 * PLATFORM) / 3, -PLATFORM + ((j + 1) * 2 * PLATFORM) / 3, DECK, shade(SLAB2, vary(i * 3 + j, 0.06)));
    }
  POSTS.forEach((x, i) => {
    if (!detail && i % 2) return;
    bent(out, detail, x + 0.2, [-4.65, -1.55, 1.55, 4.65], { under, foot: 0.48, half: 0.5, wide: 0.4, seed: i + 40 });
  });
  if (!detail) return;
  for (const z of [-4.65, 4.65]) box(out, 'concrete', POSTS[0], POSTS[7], under - 0.4, under, z - 0.2, z + 0.2, BLOCK2);
  for (const s of [-1, 1]) box(out, 'concrete', STEM, SEA, DECK - 0.02, DECK + 0.24, s < 0 ? -PLATFORM : PLATFORM - 0.28, s < 0 ? -PLATFORM + 0.28 : PLATFORM, KERB2, false);
  box(out, 'concrete', SEA - 0.28, SEA, DECK - 0.02, DECK + 0.24, -PLATFORM + 0.28, PLATFORM - 0.28, KERB2, false);
  // Marker post beside the north-east corner.
  const at = [51.4, PLATFORM + 0.22],
    n = pick(detail, 6, 6, 8, 14);
  revolve(out, 'steel', [[BED, 0.12], [0.9, 0.12], [DECK + 1.05, 0.12]], n, WHITE, { at });
  revolve(out, 'steel', [[DECK + 1.05, 0.12], [DECK + 1.05, 0.21], [DECK + 1.17, 0.21], [DECK + 1.3, 0.13], [DECK + 1.36, 0]], n, WHITE, { at });
  if (detail < 2) return;
  // Ladder on the landward face.
  const x = STEM - 0.16;
  for (const z of [3.6, 4.2]) bar(out, 'steel', [x, -1.2, z], [x, DECK + 0.02, z], 0.035, STEEL);
  for (const i of range(9)) bar(out, 'steel', [x, -0.6 + i * 0.32, 3.6], [x, -0.6 + i * 0.32, 4.2], 0.028, STEEL, 3);
  // Picnic table.
  const t = [61.5, 0.2],
    plankBox = (dx0, dx1, y0, y1, z0, z1) => box(out, 'timber', t[0] + dx0, t[0] + dx1, DECK + y0, DECK + y1, t[1] + z0, t[1] + z1, TABLE);
  plankBox(-0.38, 0.38, 0.7, 0.76, -0.95, 0.95);
  for (const s of [-1, 1]) {
    plankBox(s * 0.72 - 0.14, s * 0.72 + 0.14, 0.41, 0.46, -0.95, 0.95);
    const z = t[1] + s * 0.65,
      y = DECK;
    bar(out, 'timber', [t[0] - 0.75, y + 0.38, z], [t[0] + 0.75, y + 0.38, z], 0.045, TABLE);
    for (const k of [-1, 1]) bar(out, 'timber', [t[0] + k * 0.72, y + 0.01, z], [t[0] + k * 0.28, y + 0.7, z], 0.045, TABLE);
  }
}

const EAVE = DECK + 2.32,
  RIDGE = DECK + 5.05,
  OVER = 5.3,
  WALL = 4.65; // half the distance between the rows of posts
const ROOF_X = [49.4, 71.4];
/** Underside of the roof at a distance z from the ridge. */
const slope = (z) => RIDGE - ((RIDGE - EAVE) * Math.abs(z)) / OVER;

/** The shed: posts with knee braces, tie beams and rafters, closed gables and a corrugated roof. */
function shed(out, detail) {
  const plate = DECK + 2.34;
  const t = detail ? 0.1 : 0.12;
  POSTS.forEach((x, i) => {
    if (!detail && i % 2 && i < 7) return;
    for (const s of [-1, 1]) {
      const z = s * WALL;
      box(out, 'timber', x - t, x + t, DECK, plate, z - t, z + t, shade(WOOD, vary(i * 2 + s)), false);
      if (!detail) continue;
      // Knees across the shed and along it.
      bar(out, 'timber', [x, DECK + 1.36, z], [x, DECK + 2.2, z - s * 0.84], 0.075, WOOD2);
      for (const k of [-1, 1]) if ((i || k > 0) && (i < 7 || k < 0)) bar(out, 'timber', [x, DECK + 1.5, z], [x + k * 0.86, plate, z], 0.06, WOOD2);
      if (detail > 1) box(out, 'concrete', x - 0.17, x + 0.17, DECK, DECK + 0.27, z - 0.17, z + 0.17, KERB, false);
    }
    if (!detail) return;
    box(out, 'timber', x - 0.06, x + 0.06, DECK + 2.1, DECK + 2.34, -WALL - 0.2, WALL + 0.2, WOOD2);
    if (detail < 2) return;
    // Truss: rafters, king post and struts.
    for (const s of [-1, 1]) {
      bar(out, 'timber', [x, slope(OVER) + 0.02, s * (OVER - 0.2)], [x, RIDGE - 0.16, 0], 0.08, RAFTER);
      bar(out, 'timber', [x, DECK + 2.34, s * 0.12], [x, slope(2.3) - 0.14, s * 2.3], 0.055, RAFTER);
    }
    bar(out, 'timber', [x, DECK + 2.34, 0], [x, RIDGE - 0.14, 0], 0.07, RAFTER);
  });
  for (const s of [-1, 1]) box(out, 'timber', ROOF_X[0] + 0.25, ROOF_X[1] - 0.25, plate - 0.02, plate + 0.2, s * WALL - 0.08, s * WALL + 0.08, WOOD2);
  // Roof: two sheets with a fold every half metre up close, dark timber seen from below.
  const [x0, x1] = ROOF_X,
    n = pick(detail, 1, 4, 11, 22),
    thick = 0.09;
  for (const s of [-1, 1]) {
    for (const i of range(n)) {
      const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
      const rows = detail > 1 ? [0, 0.5, 1] : [0, 1];
      for (const j of range(rows.length - 1)) {
        const at = (x, f, up) => [x, slope(OVER * f) + up, s * OVER * f];
        const [p, q] = [rows[j], rows[j + 1]];
        const tint = shade((i + j) % 2 ? ROOF : ROOF2, vary(i * 7 + j * 3 + s, 0.05));
        const top = [at(a, q, thick), at(b, q, thick), at(b, p, thick), at(a, p, thick)];
        quad4(out, 'roof', ...(s > 0 ? top : top.reverse()), tint);
      }
      const low = [[b, EAVE, s * OVER], [a, EAVE, s * OVER], [a, RIDGE, 0], [b, RIDGE, 0]];
      quad4(out, 'timber', ...(s > 0 ? low : low.reverse()), RAFTER);
    }
    // Eaves board and barge boards.
    const e = [[x0, EAVE - 0.02, s * OVER], [x1, EAVE - 0.02, s * OVER], [x1, EAVE + thick, s * OVER], [x0, EAVE + thick, s * OVER]];
    quad4(out, 'roof', ...(s > 0 ? e : e.reverse()), BARGE);
    for (const [x, d] of [[x0, -1], [x1, 1]]) {
      const p = [[x, EAVE - 0.1, s * OVER], [x, RIDGE - 0.1, 0], [x, RIDGE + thick, 0], [x, EAVE + thick, s * OVER]];
      quad4(out, 'roof', ...(s * d > 0 ? p : p.reverse()), BARGE);
      if (detail < 2) continue;
      const i = p.map(([, y, z]) => [x - d * 0.05, y, z]);
      quad4(out, 'timber', ...(s * d > 0 ? i.reverse() : i), RAFTER);
    }
    if (detail === 3)
      for (const f of [0.12, 0.34, 0.56, 0.78, 0.96]) {
        const z = s * OVER * f,
          y = slope(z) - 0.05;
        bar(out, 'timber', [x0 + 0.06, y, z], [x1 - 0.06, y, z], 0.045, RAFTER);
      }
  }
  if (detail > 1) for (const s of [-1, 1]) {
    const c = [[x0 - 0.02, RIDGE + thick - 0.07, s * 0.26], [x1 + 0.02, RIDGE + thick - 0.07, s * 0.26], [x1 + 0.02, RIDGE + thick + 0.07, 0], [x0 - 0.02, RIDGE + thick + 0.07, 0]];
    quad4(out, 'roof', ...(s > 0 ? c : c.reverse()), BARGE);
  }
  // Closed gables of ribbed sheet, level along the bottom.
  const foot = DECK + 2.08;
  for (const [x, d] of [[x0 + 0.22, -1], [x1 - 0.22, 1]]) {
    const cols = pick(detail, 2, 2, 16, 40),
      edge = OVER - 0.12;
    for (const i of range(cols)) {
      const [a, b] = [-edge + (2 * edge * i) / cols, -edge + (2 * edge * (i + 1)) / cols];
      const p = [[x, foot, a], [x, foot, b], [x, slope(b), b], [x, slope(a), a]];
      quad4(out, 'roof', ...(d < 0 ? p : p.slice().reverse()), i % 2 ? GABLE : shade(GABLE, 0.94));
      const q = p.map(([, y, z]) => [x - d * 0.04, y, z]);
      quad4(out, 'timber', ...(d < 0 ? q.reverse() : q), RAFTER);
      if (detail === 3 && i) bar(out, 'roof', [x + d * 0.012, foot + 0.02, a], [x + d * 0.012, slope(a) - 0.08, a], 0.018, RIB, 3);
    }
    const u = [[x, foot, -edge], [x - d * 0.04, foot, -edge], [x - d * 0.04, foot, edge], [x, foot, edge]];
    quad4(out, 'roof', ...(d > 0 ? u : u.reverse()), GABLE);
  }
  if (detail < 2) return;
  // Notice boards on the landward corner posts.
  box(out, 'timber', 49.86, 49.92, DECK + 1.72, DECK + 2.14, WALL + 0.02, WALL + 0.62, SIGN);
  box(out, 'steel', 49.86, 49.92, DECK + 1.1, DECK + 1.5, WALL + 0.02, WALL + 0.42, WHITE);
}

function draw(out, detail) {
  approach(out, detail);
  platform(out, detail);
  shed(out, detail);
}

const level = (detail, maxTriangles) => layered(outward((out) => draw(out, detail), { maxTriangles }), { over: ['concrete', 'deck', 'timber', 'roof', 'steel'] });
export const buildSkyline = level(0, 1000);
export const buildDistrict = level(1, 4000);
export const buildStreet = level(2, 16000);
export const buildCloseup = level(3, 64000);
