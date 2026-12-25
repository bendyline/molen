/**
 * Tugu Pahlawan: a white ten-fluted shaft on a flared green foot, with a gilt flame crown at the
 * bottom of the shaft and a second one under the white cone at its top.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  masonry: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.87 },
  foot: { graph: 'metal_painted', slot: 'foundation', metallic: 0.02, roughness: 0.6 },
  gilt: { graph: 'metal_painted', slot: 'trim', metallic: 0.12, roughness: 0.55 },
};

const white = rgb('f6f4ee'),
  ivory = rgb('eeebe3'),
  green = rgb('285a45'),
  deepGreen = rgb('224d3b'),
  gold = rgb('c99a35'),
  bronze = rgb('a87a28');

const FLUTES = 10,
  STEP = (2 * Math.PI) / FLUTES;
/** Heights and arris radii of the shaft, read off the daylight photographs and scaled to 41.15 m. */
const FOOT_TOP = 4.2,
  SHAFT_TOP = 38.1;
const shaftRadius = (y) => 2.15 - (0.85 * (y - FOOT_TOP)) / (SHAFT_TOP - FOOT_TOP);
/** Concave flute between two sharp arrises; `phase` runs 0..1 across one flute. */
const hollow = (phase) => 1 - 0.115 * Math.sin(Math.PI * phase);
const polar = (angle, radius, y) => [radius * Math.cos(angle), y, radius * Math.sin(angle)];
/** Quad between two angles (a < b) and two heights, seen from outside. */
const skin = (out, slot, lowA, lowB, highB, highA, color) =>
  quad4(out, slot, lowA, highA, highB, lowB, color);

function foot(out) {
  const curve = [
    [-1.2, 5.6],
    [0.55, 5.6],
    [0.8, 4.85],
    [1.25, 4.05],
    [1.95, 3.25],
    [2.95, 2.55],
    [FOOT_TOP, 2.2],
  ];
  for (let i = 0; i < FLUTES; i++) {
    const a = i * STEP,
      b = a + STEP;
    for (let j = 0; j + 1 < curve.length; j++) {
      const [[y, r], [z, s]] = [curve[j], curve[j + 1]];
      skin(
        out,
        'foot',
        polar(a, r, y),
        polar(b, r, y),
        polar(b, s, z),
        polar(a, s, z),
        j === 0 ? deepGreen : green,
      );
    }
  }
}

function shaft(out, parts, rows) {
  const at = (flute, part, y) => {
    const phase = part / parts;
    return polar((flute + phase) * STEP, shaftRadius(y) * hollow(phase), y);
  };
  for (let row = 0; row < rows; row++) {
    const y = FOOT_TOP + ((SHAFT_TOP - FOOT_TOP) * row) / rows,
      z = FOOT_TOP + ((SHAFT_TOP - FOOT_TOP) * (row + 1)) / rows;
    for (let flute = 0; flute < FLUTES; flute++)
      for (let part = 0; part < parts; part++)
        skin(
          out,
          'masonry',
          at(flute, part, y),
          at(flute, part + 1, y),
          at(flute, part + 1, z),
          at(flute, part, z),
          row % 2 ? white : ivory,
        );
  }
  // The flat top round the cone.
  for (let flute = 0; flute < FLUTES; flute++)
    for (let part = 0; part < parts; part++)
      tri(
        out,
        'masonry',
        [0, SHAFT_TOP, 0],
        at(flute, part + 1, SHAFT_TOP),
        at(flute, part, SHAFT_TOP),
        white,
      );
}

/** The gilt band round the bottom of the shaft; tall flames on the arrises, low ones between. */
function lowerFlames(out, tier) {
  const base = FOOT_TOP - 0.02,
    band = 4.85,
    stand = 0.09;
  const at = (angle, y) => {
    const phase = (((angle / STEP) % 1) + 1) % 1;
    return polar(angle, shaftRadius(Math.max(y, FOOT_TOP)) * hollow(phase) + stand, y);
  };
  const parts = tier === 0 ? 2 : 4;
  for (let flute = 0; flute < FLUTES; flute++) {
    for (let part = 0; part < parts; part++) {
      const a = (flute + part / parts) * STEP,
        b = (flute + (part + 1) / parts) * STEP;
      const [lowA, lowB, highB, highA] = [at(a, base), at(b, base), at(b, band), at(a, band)];
      skin(out, 'gilt', lowA, lowB, highB, highA, tier > 1 && part % 2 ? bronze : gold);
      // Top of the band back to the shaft.
      const inner = (angle) => {
        const phase = (((angle / STEP) % 1) + 1) % 1;
        return polar(angle, shaftRadius(band) * hollow(phase) - 0.02, band);
      };
      if (tier > 1) quad4(out, 'gilt', highA, inner(a), inner(b), highB, gold);
    }
    const center = flute * STEP;
    const flame = (middle, half, top, color) => {
      const tip = at(middle, top);
      tri(out, 'gilt', at(middle - half, band), tip, at(middle, band), color);
      tri(out, 'gilt', at(middle, band), tip, at(middle + half, band), color);
    };
    flame(center, 0.26 * STEP, 6.75, gold);
    if (tier > 0) {
      flame(center + 0.36 * STEP, 0.1 * STEP, 5.6, gold);
      flame(center + 0.5 * STEP, 0.09 * STEP, 5.95, gold);
      flame(center + 0.64 * STEP, 0.1 * STEP, 5.6, gold);
    }
  }
}

/** The upper crown: a scalloped gilt ring with a spike up and a long one down on every arris. */
function upperFlames(out, tier) {
  const stand = 0.1,
    parts = [2, 4, 8][tier];
  const outline = (phase) => {
    const near = Math.abs(1 - 2 * phase); // 1 on the arris, 0 in the middle of the flute
    const spike = Math.max(0, (near - 0.5) / 0.5);
    return [37.45 - 0.75 * spike - 0.1 * near, 37.95 + 0.1 * near + 0.72 * spike];
  };
  const at = (flute, phase, y, off) =>
    polar((flute + phase) * STEP, shaftRadius(37.6) * hollow(phase) + off, y);
  for (let flute = 0; flute < FLUTES; flute++)
    for (let part = 0; part < parts; part++) {
      const p = part / parts,
        q = (part + 1) / parts;
      const [lowP, highP] = outline(p),
        [lowQ, highQ] = outline(q);
      const [a, b, c, d] = [
        at(flute, p, lowP, stand),
        at(flute, q, lowQ, stand),
        at(flute, q, highQ, stand),
        at(flute, p, highP, stand),
      ];
      skin(out, 'gilt', a, b, c, d, gold);
      // The side toward the cone shows above the flat top of the shaft.
      const [e, f, g, h] = [
        at(flute, p, SHAFT_TOP - 0.4, stand - 0.08),
        at(flute, q, SHAFT_TOP - 0.4, stand - 0.08),
        at(flute, q, Math.max(highQ, SHAFT_TOP - 0.3), stand - 0.08),
        at(flute, p, Math.max(highP, SHAFT_TOP - 0.3), stand - 0.08),
      ];
      quad4(out, 'gilt', e, f, g, h, bronze);
      if (tier > 0) quad4(out, 'gilt', d, h, g, c, gold);
    }
}

function lathe(out, rings, sides) {
  for (let j = 0; j + 1 < rings.length; j++) {
    const [y, r] = rings[j],
      [z, s, slot, color] = rings[j + 1];
    for (let i = 0; i < sides; i++) {
      const a = (2 * Math.PI * i) / sides,
        b = (2 * Math.PI * (i + 1)) / sides;
      if (s < 1e-6) tri(out, slot, polar(a, r, y), [0, z, 0], polar(b, r, y), color);
      else skin(out, slot, polar(a, r, y), polar(b, r, y), polar(b, s, z), polar(a, s, z), color);
    }
  }
}

function tip(out, sides) {
  lathe(
    out,
    [
      [SHAFT_TOP, 1.04],
      [39.05, 0.94, 'masonry', ivory],
      [40.4, 0.33, 'masonry', white],
      [40.4, 0.37, 'gilt', bronze],
      [41.15, 0.0, 'gilt', bronze],
    ],
    sides,
  );
}

function build(out, tier) {
  foot(out);
  shaft(out, [2, 4, 6][tier], [2, 6, 11][tier]);
  lowerFlames(out, tier);
  upperFlames(out, tier);
  tip(out, [10, 20, 40][tier]);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
