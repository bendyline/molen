/** Cui Kai's layered scarlet steel boxes over a recessed glazed volume. */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  scarlet: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.18 },
  charcoal: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.19 },
  paving: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.91, metallic: 0 },
  stone: { slot: 'wall', graph: 'concrete_panel', roughness: 0.83, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.17 },
};

const reds = ['a5333a', '9e2f36', 'aa373d', '982b32', 'a13138', 'a4353b'].map(rgb);
const blacks = ['302f31', '2c2c2f', '2b2d31', '353236'].map(rgb);
const glass = ['455e63', '52686e', '43595f', '566e70', '3c5058'].map(rgb);
const paving = rgb('9d9891');
const step = rgb('aaa6a0');
const frame = rgb('8f2a30');
const far = rgb('86292f');
/** Red beams and the dark gaps between them, as one colour from above. */
const roofFar = rgb('742b30');
const wall = rgb('696463');
const copper = rgb('b4614c');
const recess = rgb('2a2021');
const seal = rgb('b53a44');
const colors = (tint, i) => tint[i % tint.length];

/**
 * The lattice, measured in an open photo with a fitted camera (reference-rights/open-review.md):
 * red beams run along z in layers one pitch apart in height, black beams along x lie between them.
 * The outline ends in a right-angled nose towards +z whose two sides run at 45 degrees.
 */
const PITCH = 2.4;
const LAYER = 2.45;
const BEAM = 1.2;
const TOP = 50.4;
const NOSE = { x: 11, z: 67.2 };
const LAYERS = 17;
/** Steps by which the ends of a layer stand back from the uppermost layer. */
const setback = (k) => (k < 2 ? 0 : k === 2 ? 1 : 2 * Math.floor((k + 3) / 2) - 3);
/** The uppermost layer has a beam on every step, the others on every second one, by turns. */
const hasBeam = (k, i) => k === 0 || (k % 2 === 1 ? i % 2 === 0 : i % 2 !== 0);
const west = (k) => 47 - 1.1 * setback(k);
const east = (k) => -49 + 1.1 * setback(k);
const nose = (x, k) => NOSE.z - Math.abs(x - NOSE.x) - PITCH * setback(k);
/** The mapped outline is narrower behind: its two wings end 26 metres before the rear wall. */
const rear = (x, k) => (x > -33.4 && x < 30.8 ? -50.1 : -24.4) + 1.4 * setback(k);

const detail = {
  skyline: {
    every: 3,
    step: 7,
    size: 3.2,
    ends: 0,
    solid: true,
    facadeCols: 3,
    rail: false,
    stairs: 6,
    coarse: true,
  },
  district: {
    every: 2,
    step: 3,
    size: 2.05,
    ends: 0,
    solid: true,
    facadeCols: 8,
    rail: false,
    stairs: 18,
  },
  street: {
    every: 1,
    step: 1,
    size: BEAM,
    black: 4.8,
    ends: 1,
    facadeCols: 15,
    rail: true,
    stairs: 72,
  },
  closeup: {
    every: 1,
    step: 1,
    size: BEAM,
    black: 4.8,
    ends: 2,
    facadeCols: 23,
    rail: true,
    stairs: 72,
  },
};

function bar(out, slot, along, a, b, y0, y1, center, width, tint) {
  const p = center - width / 2;
  const q = center + width / 2;
  if (along === 'x') abox(out, slot, [a, y0, p], [b, y1, q], tint);
  else abox(out, slot, [p, y0, a], [q, y1, b], tint);
}

/** Copper frame, dark field and red seal character on the end of a red beam. */
const SEAL = [
  [-0.32, -0.32, 0.32, -0.25],
  [-0.32, 0.25, 0.32, 0.32],
  [-0.32, -0.25, -0.25, 0.25],
  [0.25, -0.25, 0.32, 0.25],
  [-0.17, 0.11, 0.17, 0.17],
  [-0.17, -0.17, -0.11, 0.05],
  [-0.05, -0.17, 0.01, 0.05],
  [0.09, -0.17, 0.15, 0.11],
];
function beamEnd(out, x, y, z, side, level) {
  const h = BEAM / 2,
    F = side > 0 ? facade([x, z], [1, 0]) : facade([x, z], [-1, 0]);
  const plate = (slot, u0, v0, u1, v1, d, color) =>
    quad4(
      out,
      slot,
      F.P(u0, y + v0, d),
      F.P(u1, y + v0, d),
      F.P(u1, y + v1, d),
      F.P(u0, y + v1, d),
      color,
    );
  const w = 0.1;
  if (level < 2) {
    plate('scarlet', -h, -h, h, h, 0.04, copper);
    plate('charcoal', -h + w, -h + w, h - w, h - w, 0.08, recess);
    plate('scarlet', -0.3, -0.3, 0.3, 0.3, 0.12, frame);
    return;
  }
  const d = 0.09,
    square = (r) => [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ],
    [big, small] = [square(h), square(h - w)];
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4,
      at = (q, e) => F.P(q[0], y + q[1], e);
    const strip = (a, b, c, e) => quad4(out, 'scarlet', a, b, c, e, copper);
    strip(at(big[i], d), at(big[n], d), at(small[n], d), at(small[i], d));
    strip(at(big[i], 0), at(big[n], 0), at(big[n], d), at(big[i], d));
    strip(at(small[i], d), at(small[n], d), at(small[n], 0.03), at(small[i], 0.03));
  }
  plate('charcoal', -h + w, -h + w, h - w, h - w, 0.03, recess);
  if (side > 0) for (const [a, b, c, d] of SEAL) plate('scarlet', a, b, c, d, 0.07, seal);
}

function redBeams(out, options) {
  const { every, step: jump, size, ends } = options;
  for (let k = 0; k < LAYERS; k += every) {
    const y = TOP - LAYER * k - (every > 1 ? (size - BEAM) / 2 : 0);
    for (let i = -25; i <= 15; i++) {
      if (jump === 1 ? !hasBeam(k, i) : (i + 25 + (k / every) * 2) % jump) continue;
      const x = NOSE.x + PITCH * i;
      if (x < east(k) - 0.1 || x > west(k) + 0.1) continue;
      const end = nose(x, k);
      let start = rear(x, k) + ((k * 5 + i * 3 + 90) % 4) * 0.6;
      const museum = y > 13.4 && y < 31 && x > 5.4 && x < 34;
      if (museum) start = Math.max(start, -33.4);
      if (end - start < 4) continue;
      // The upper layers leave the roof court open and only frame it.
      const inner = end - 24;
      const spans =
        y > 35 && x > -23 && x < 27 && inner > 13
          ? [
              [start, 9.5],
              [inner, end],
            ]
          : [[start, end]];
      for (const [a, b] of spans) {
        bar(
          out,
          'scarlet',
          'z',
          a,
          b,
          y - size / 2,
          y + size / 2,
          x,
          size,
          colors(reds, i + 25 + k),
        );
        if (!ends) continue;
        if (b === end) beamEnd(out, x, y, b, 1, ends);
        if (a === start && !museum) beamEnd(out, x, y, a, -1, ends);
      }
    }
  }
}

/** Seen from afar the lattice closes: each layer becomes a dark body a step behind the beam ends. */
function darkLayers(out, options) {
  const inset = 4.2;
  for (let k = 0; k < LAYERS; k += options.every) {
    const y1 = TOP - LAYER * k - (k ? 0 : 1);
    const y0 = TOP - LAYER * (k + options.every);
    const [back, wing] = [rear(0, k) + inset, rear(-40, k) + inset];
    const at = (x) => nose(x, k) - inset;
    // Low down the sides of the nose run into the rear walls of the wings.
    const span = at(NOSE.x) - wing - 2;
    const [e, w] = [Math.max(east(k) + 1.5, NOSE.x - span), Math.min(west(k) - 1.5, NOSE.x + span)];
    const ring = [
      [-32, back],
      [29.4, back],
      [29.4, wing],
      [w, wing],
      [w, at(w)],
      [NOSE.x, at(NOSE.x)],
      [e, at(e)],
      [e, wing],
      [-32, wing],
    ];
    const flat =
      e > -31.9 ? ring.filter((_, i) => i < 7).map(([x, z]) => [Math.max(x, e), z]) : ring;
    const court = [
      [-20, 10],
      [24, 10],
      [24, Math.min(at(24) - 9, 34)],
      [NOSE.x, at(NOSE.x) - 14],
      [-6, at(-6) - 14],
      [-20, 13],
    ];
    const holes = y0 > 33 ? [court] : [];
    // Red beams and dark ones share the height of a layer about equally.
    const mid = (y0 + y1) / 2;
    extrude(out, 'charcoal', flat, y0, mid, blacks[k % 4], { bottom: true, top: false, holes });
    extrude(out, 'scarlet', flat, mid, y1, far, { holes, topSlot: 'charcoal', topColor: roofFar });
  }
}

function blackBeams(out, options) {
  if (options.solid) return darkLayers(out, options);
  const { every, size, black } = options;
  for (let k = 0; k < LAYERS; k += every) {
    const top = TOP - LAYER * k - size / 2 + 0.03 - (every > 1 ? (size - BEAM) / 2 : 0);
    const y1 = top;
    const y0 = top - (every > 1 ? size * 0.85 : LAYER - BEAM + 0.06);
    const turn = k % (2 * every) ? black / 2 : 0;
    for (let z = NOSE.z - PITCH * setback(k) - 7.2 - turn; z > -49; z -= black) {
      // A beam ends where the nose of its layer does, one step behind the red beams.
      const reach = NOSE.z - PITCH * setback(k) - z - PITCH * 1.4;
      const wing = z > -23;
      let a = Math.max(NOSE.x - reach, wing ? east(k) + 1.5 : -32);
      let b = Math.min(NOSE.x + reach, wing ? west(k) - 1.5 : 29.4);
      if (z < rear(0, k) + 1.5) continue;
      const tint = colors(blacks, Math.round(z + 60) + k);
      const put = (p, q) => q - p > 2 && bar(out, 'charcoal', 'x', p, q, y0, y1, z, size, tint);
      if (z < -32.4 && y1 > 13.6 && y0 < 31) {
        put(a, 5.6);
        put(33.8, b);
      } else if (y0 > 33 && z > 9 && NOSE.z - PITCH * setback(k) - z > 21) {
        // The open roof court.
        put(a, Math.max(a, -21));
        put(Math.min(b, 25), b);
      } else put(a, b);
    }
  }
}

function glazing(out, F, length, low, high, options) {
  for (let j = 0; j < options.facadeCols; j++) {
    const u0 = (length * j) / options.facadeCols,
      u1 = (length * (j + 1)) / options.facadeCols;
    quad4(
      out,
      'glass',
      F.P(u0, low, 0.03),
      F.P(u1, low, 0.03),
      F.P(u1, high, 0.03),
      F.P(u0, high, 0.03),
      colors(glass, j),
    );
    if (options.rail && j > 0)
      fbox(out, 'charcoal', F, u0 - 0.078, u0 + 0.078, low, high, 0.04, 0.19, blacks[1]);
  }
  if (options.rail) {
    const h = (high - low) / 3;
    for (const y of [low + h, low + 2 * h]) {
      fbox(out, 'charcoal', F, 0, length, y - 0.07, y + 0.07, 0.06, 0.23, blacks[2]);
    }
  }
}

/** Floor plan with the nose of the lattice, `back` metres behind the uppermost beam ends. */
function plan(x0, x1, z0, back) {
  const at = (x) => NOSE.z - back - Math.abs(x - NOSE.x);
  return [
    [x0, z0],
    [x1, z0],
    [x1, at(x1)],
    [NOSE.x, NOSE.z - back],
    [x0, at(x0)],
  ];
}

function base(out, options) {
  abox(out, 'stone', [-34.6, -20, -42], [39.9, 0.11, 34.0], wall);
  extrude(out, 'charcoal', plan(-27.4, 32.1, -27.2, 34), 0.08, 28.2, blacks[0], { bottom: true });
  extrude(out, 'glass', plan(-22.4, 26.7, -23, 27), 28.1, 36.55, glass[4], {
    topSlot: 'stone',
    topColor: wall,
  });
  if (!options.coarse) {
    for (const [x, z] of [
      [-29, 6],
      [-14, 19],
      [28, 11],
      [32, -12],
      [-27, -19],
    ]) {
      abox(out, 'charcoal', [x - 0.7, 1.8, z - 0.61], [x + 0.7, 34, z + 0.61], blacks[0]);
    }
  }
  extrude(out, 'charcoal', plan(-21.8, 24.8, 10.75, 26), 35.85, 40, blacks[1], { bottom: true });
  extrude(out, 'stone', plan(-17.9, 20.7, 12.75, 28), 39.9, 40.48, wall);
  // Two plant boxes in the gap between the beams. Each occupies
  // four pitches by three and rises one layer above the roof.
  for (const x of [-7.2, 12]) {
    abox(out, 'charcoal', [x - 4.8, 40.43, 16.8], [x + 4.8, 40.48 + LAYER, 24], blacks[0]);
    if (!options.coarse)
      for (const z of [18, 20.4, 22.8])
        abox(out, 'stone', [x - 4.4, 42.91, z - 0.3], [x + 4.4, 43.03, z + 0.3], paving);
  }
  // The theatre lobby occupies twelve bays, with the apron one low
  // step above the ground. Retaining walls reach below the terrain.
  const theatre = facade([-33.6, -16.8], [0, 1]);
  glazing(out, theatre, 28.8, 0.12, 14.4, options);
  abox(out, 'glass', [-33.57, 0.11, -16.8], [-12, 14.42, 12], glass[2]);
  abox(out, 'paving', [-45.6, -20, -14.4], [-33.58, 0.12, 7.2], paving);
  if (!options.coarse) {
    for (const z of [-12, -4.8, 2.4]) {
      abox(out, 'charcoal', [-42.6, 0.1, z - 0.6], [-41.4, 26, z + 0.6], blacks[0]);
    }
    abox(out, 'charcoal', [-43.2, 24.6, -14.4], [-28.8, 26.4, 4.8], blacks[1]);
  }
}

function lift(out, options) {
  // Three by four bays reached from the high street.
  const floor = 14.85;
  abox(out, 'stone', [-33.6, -20, 28.8], [-24, floor, 40.8], wall);
  abox(out, 'paving', [-36, floor - 0.6, 31.2], [-33.5, floor, 39.6], paving);
  abox(out, 'charcoal', [-31.2, floor, 31.2], [-24, 24, 40.8], blacks[0]);
  glazing(out, facade([-31.2, 31.2], [0, 1]), 9.6, floor, 23.95, options);
  glazing(out, facade([-31.2, 40.8], [1, 0]), 7.2, floor, 23.95, options);
  abox(out, 'charcoal', [-31.8, 23.98, 30.6], [-23.4, 24.6, 41.4], blacks[1]);
  for (const z of [33.6, 38.4]) {
    abox(out, 'stone', [-31.45, floor, z - 1.2], [-31.21, floor + 3, z + 1.2], step);
    abox(
      out,
      'glass',
      [-31.55, floor + 0.05, z - 0.97],
      [-31.43, floor + 2.45, z + 0.97],
      glass[0],
    );
    abox(
      out,
      'charcoal',
      [-31.6, floor + 0.06, z - 0.05],
      [-31.54, floor + 2.45, z + 0.05],
      blacks[0],
    );
  }
}

function museum(out, options) {
  // Four nominal 3.5 m storeys to the fifth floor. The plinth under
  // the stair supports the entire flight over the terrain depression.
  const floor = 14,
    toe = 1.06,
    start = -73,
    end = -48;
  abox(out, 'stone', [7.2, -20, end], [31.2, floor, -33.6], wall);
  abox(out, 'scarlet', [7.2, floor, -47.95], [9.6, 30, -33.6], frame);
  abox(out, 'scarlet', [28.8, floor, -47.95], [31.2, 30, -33.6], frame);
  abox(out, 'scarlet', [9.6, 27.6, -47.95], [28.8, 30, -33.6], reds[0]);
  abox(out, 'charcoal', [9.59, floor, -36], [28.81, 27.65, -33.6], blacks[0]);
  glazing(out, facade([28.8, -36], [-1, 0]), 19.2, floor + 0.03, 27.58, options);
  abox(out, 'paving', [9.6, -20, -77], [28.8, toe, start], paving);
  for (let i = 0; i < options.stairs; i++) {
    const t = i / options.stairs,
      u = (i + 1) / options.stairs;
    abox(
      out,
      'paving',
      [9.6, -20, start + (end - start) * t],
      [28.8, toe + (floor - toe) * u, start + (end - start) * u],
      i % 2 ? step : paving,
    );
  }
  if (options.rail)
    for (const x of [9.85, 19.2, 28.55]) {
      beam(
        out,
        'charcoal',
        [x, toe + 1.12, start],
        [x, floor + 1.12, end],
        0.095,
        0.095,
        blacks[1],
      );
      for (let i = 0; i < 12; i++) {
        const t = i / 12,
          z = start + (end - start) * t;
        const y = toe + (floor - toe) * t;
        abox(
          out,
          'charcoal',
          [x - 0.05, y - 0.05, z - 0.05],
          [x + 0.05, y + 1.17, z + 0.05],
          blacks[1],
        );
      }
    }
}

function lowerCourt(out, options) {
  abox(out, 'paving', [39.8, -20, -24], [46.8, -16.12, -9.6], paving);
  abox(out, 'stone', [39.8, -20, -24.2], [46.8, -12, -23.4], wall);
  glazing(out, facade([39.9, -9.6], [0, -1]), 13.8, -16.1, -9, options);
}

function build(out, options) {
  base(out, options);
  redBeams(out, options);
  blackBeams(out, options);
  if (!options.coarse) lift(out, options);
  museum(out, options);
  if (!options.coarse) lowerCourt(out, options);
}

export const buildSkyline = layered(
  outward((out) => build(out, detail.skyline), { grade: -20, maxTriangles: 1000 }),
);
export const buildDistrict = layered(outward((out) => build(out, detail.district), { grade: -20 }));
export const buildStreet = layered(outward((out) => build(out, detail.street), { grade: -20 }));
export const buildCloseup = layered(outward((out) => build(out, detail.closeup), { grade: -20 }));
