/**
 * The southern gate of Mahdist Omdurman as an open photograph of February 2013 shows it: one
 * thick wall of rust-red rubble with sloping ends, a wide low arch with a ring of clay bricks, a
 * flat earthen dome over the arch and a small stone with a marble tablet in front.
 */
import { abox, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { graph: 'stone_drywall', slot: 'wall', metallic: 0, roughness: 0.95 },
  arch: { graph: 'brick', slot: 'trim', metallic: 0, roughness: 0.94 },
  footing: { graph: 'plaster_lime', slot: 'roof', metallic: 0, roughness: 0.96 },
  plaque: { graph: 'stone_marble', slot: 'trim', metallic: 0, roughness: 0.6 },
};
const rust = rgb('94634a'),
  clay = rgb('a9724c'),
  earth = rgb('c79a68'),
  tan = rgb('b18356'),
  marble = rgb('e9e6dc');
const tint = (c, k) => c.map((v) => v * k);

/** Wall: base and crest half lengths, crest height, half depth at ground and crest. */
const BASE = 6.05,
  CREST = 5.25,
  TOP = 3.9,
  DEPTH0 = 1.2,
  DEPTH1 = 1.0,
  FOOT = -0.9;
/** Arch: half width, springing height, rise of the flattened curve, width of the brick ring. */
const HALF = 1.35,
  SPRING = 2.18,
  RISE = 0.98,
  RING = 0.55;

const halfLength = (y) => BASE + ((CREST - BASE) * y) / TOP;
const halfDepth = (y) => DEPTH0 + ((DEPTH1 - DEPTH0) * y) / TOP;
/** The crest is worn: a few centimeters up and down along the wall. */
const WEAR = [-0.1, 0.02, -0.05, 0.04, 0, 0.05, -0.02, 0.03, -0.06, 0.02, -0.08];
function crest(x) {
  const t = ((x + CREST) / (2 * CREST)) * (WEAR.length - 1);
  const i = Math.max(0, Math.min(WEAR.length - 2, Math.floor(t)));
  return TOP + WEAR[i] + (WEAR[i + 1] - WEAR[i]) * Math.max(0, Math.min(1, t - i));
}
const at = (x, y, side, proud = 0) => [x, y, side * (halfDepth(y) + proud)];
/** A quad on the front (side 1) or back (side -1) of the wall, corners [x, y] counterclockwise from the front. */
function face(out, slot, side, [a, b, c, d], color, proud = 0) {
  const p = [a, b, c, d].map(([x, y]) => at(x, y, side, proud));
  if (side > 0) quad4(out, slot, ...p, color);
  else quad4(out, slot, p[1], p[0], p[3], p[2], color);
}

function wall(out, tier) {
  const steps = [6, 12, 20][tier];
  const curve = (half, rise) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = Math.PI - (Math.PI * i) / steps;
      return [half * Math.cos(a), SPRING + rise * Math.sin(a)];
    });
  const inner = curve(HALF, RISE),
    outer = curve(HALF + RING, RISE + RING);
  const edge = HALF + RING;
  const cuts = [2, 3, 4][tier];
  for (const side of [1, -1]) {
    // Rubble left and right of the arch, in vertical strips up to the worn crest.
    for (const s of [-1, 1])
      for (let i = 0; i < cuts; i++) {
        const t0 = i / cuts,
          t1 = (i + 1) / cuts;
        const foot = (t) => s * (edge + (halfLength(FOOT) - edge) * t);
        const head = (t) => s * (edge + (CREST - edge) * t);
        const q = [
          [foot(t0), FOOT],
          [foot(t1), FOOT],
          [head(t1), crest(head(t1))],
          [head(t0), crest(head(t0))],
        ];
        face(out, 'brick', side, s > 0 ? q : [q[1], q[0], q[3], q[2]], tint(rust, 0.96 + 0.04 * (i % 2)));
      }
    // Rubble over the brick ring.
    for (let i = 0; i < steps; i++) {
      const [a, b] = [outer[i], outer[i + 1]];
      face(out, 'brick', side, [a, b, [b[0], crest(b[0])], [a[0], crest(a[0])]], rust);
    }
    // The ring and its jambs stand 4 cm proud.
    for (let i = 0; i < steps; i++)
      face(
        out,
        'arch',
        side,
        [inner[i], inner[i + 1], outer[i + 1], outer[i]],
        tint(clay, tier === 2 && i % 2 ? 0.93 : 1),
        0.04,
      );
    for (const s of [-1, 1]) {
      const [near, far] = s > 0 ? [HALF, edge] : [-edge, -HALF];
      face(
        out,
        'arch',
        side,
        [
          [near, FOOT],
          [far, FOOT],
          [far, SPRING],
          [near, SPRING],
        ],
        tint(clay, 0.94),
        0.04,
      );
      // Edge of the proud jamb.
      if (tier > 0) {
        const p = [at(s * edge, FOOT, side), at(s * edge, SPRING, side), at(s * edge, SPRING, side, 0.04), at(s * edge, FOOT, side, 0.04)];
        quad4(out, 'arch', ...(s * side > 0 ? p.reverse() : p), clay);
      }
    }
    if (tier > 0)
      for (let i = 0; i < steps; i++) {
        const [a, b] = [outer[i], outer[i + 1]];
        const p = [at(...a, side, 0.04), at(...b, side, 0.04), at(...b, side), at(...a, side)];
        quad4(out, 'arch', ...(side > 0 ? p : p.reverse()), clay);
      }
  }
  // Passage: jambs and vault, in the shade.
  for (let i = 0; i < steps; i++) {
    const [a, b] = [inner[i], inner[i + 1]];
    quad4(out, 'arch', at(...b, 1, 0.04), at(...a, 1, 0.04), at(...a, -1, 0.04), at(...b, -1, 0.04), tint(clay, 0.8));
  }
  for (const s of [-1, 1]) {
    const p = [at(s * HALF, FOOT, 1, 0.04), at(s * HALF, SPRING, 1, 0.04), at(s * HALF, SPRING, -1, 0.04), at(s * HALF, FOOT, -1, 0.04)];
    quad4(out, 'arch', ...(s > 0 ? p.reverse() : p), tint(clay, 0.82));
  }
  // Sloping ends and the top.
  for (const s of [-1, 1]) {
    const y = crest(s * CREST);
    const p = [
      at(s * halfLength(FOOT), FOOT, 1),
      at(s * halfLength(FOOT), FOOT, -1),
      at(s * CREST, y, -1),
      at(s * CREST, y, 1),
    ];
    quad4(out, 'brick', ...(s > 0 ? p : p.reverse()), tint(rust, 0.97));
  }
  // The top uses the same cuts as the faces, so that the worn crest stays closed.
  const flank = Array.from({ length: cuts }, (_, i) => edge + ((CREST - edge) * (i + 1)) / cuts);
  const stations = [...flank.map((x) => -x).reverse(), ...outer.map((p) => p[0]), ...flank];
  for (let i = 0; i + 1 < stations.length; i++) {
    const [a, b] = [stations[i], stations[i + 1]];
    quad4(out, 'footing', at(a, crest(a), 1), at(b, crest(b), 1), at(b, crest(b), -1), at(a, crest(a), -1), tint(earth, 0.8));
  }
}

/** The flat dome over the arch: a pale rim, darker toward the middle. */
function dome(out, tier) {
  const n = [10, 18, 28][tier],
    rows = [2, 3, 5][tier];
  const point = (i, j) => {
    const a = (2 * Math.PI * i) / n,
      r = Math.cos((Math.PI * j) / (2 * rows));
    return [1.72 * r * Math.cos(a), TOP - 0.12 + 0.6 * Math.sin((Math.PI * j) / (2 * rows)), 0.94 * r * Math.sin(a)];
  };
  for (let j = 0; j < rows; j++) {
    const color = j === 0 ? tint(earth, 1.08) : tint(earth, 0.86);
    for (let i = 0; i < n; i++)
      if (j === rows - 1) tri(out, 'footing', point(i + 1, j), point(i, j), point(i, j + 1), color);
      else quad4(out, 'footing', point(i + 1, j), point(i, j), point(i, j + 1), point(i + 1, j + 1), color);
  }
}

/** The tablet stone in front of the right half. */
function tablet(out, tier) {
  if (tier === 0) return;
  abox(out, 'footing', [1.0, FOOT, 4.1], [2.45, 0.12, 4.95], tan);
  abox(out, 'footing', [1.14, 0.12, 4.25], [2.3, 1.12, 4.8], tan);
  abox(out, 'plaque', [1.43, 0.2, 4.78], [2.01, 1.06, 4.84], marble);
}

function build(out, tier) {
  wall(out, tier);
  dome(out, tier);
  tablet(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
