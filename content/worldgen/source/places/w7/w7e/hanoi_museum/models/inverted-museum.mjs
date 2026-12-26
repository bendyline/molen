/**
 * Hanoi Museum: three hanging gallery storeys, each wider than the one below, over a recessed glass
 * ground floor, with a louvered metal brim round the roof. Bay counts, panel rhythm, the brim and the
 * entrance portal follow open photographs of 2010; the three storeys and the brim stand on the four
 * mapped squares.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  fan,
  fbox,
  outwardRing,
  quad4,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0.02 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.08 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.13 },
};
const color = {
  panel: rgb('c3c5bf'),
  lattice: rgb('e0e1db'),
  behind: rgb('8f9492'),
  steel: rgb('848c91'),
  slot: rgb('474e52'),
  edge: rgb('9aa0a2'),
  soffit: rgb('77756f'),
  brim: rgb('9ba2a5'),
  glass: rgb('2f4046'),
  lobby: rgb('52666b'),
  door: rgb('6f858a'),
  stone: rgb('b0aba0'),
  riser: rgb('9c978c'),
  roof: rgb('b3b5af'),
  farRoof: rgb('8f918b'),
  skylight: rgb('5d7378'),
};

/** Mapped outlines: the lowest gallery (way 208255133), the next two, and the brim. */
export const galleryOutlines = [
  [
    [-28.9953, -29.9681],
    [29.2623, -29.9681],
    [29.197, 29.2924],
    [-29.0606, 29.2924],
  ],
  [
    [-37.6809, -36.9641],
    [36.5184, -36.7],
    [36.3063, 37.89],
    [-38.0623, 37.8473],
  ],
  [
    [-47.4467, -47.5941],
    [46.7056, -46.8046],
    [45.7988, 47.9599],
    [-48.1322, 47.3397],
  ],
  [
    [-54.2307, -55.2408],
    [53.9096, -53.9273],
    [53.8589, 56.2321],
    [-56.0137, 55.3479],
  ],
];
const rings = galleryOutlines.map(outwardRing);
const entranceLevel = 1.34;
const siteBase = -4.7;
/** Undersides of the three galleries, and the roof: a storey of 7.3 m, as the photographs scale. */
const storeys = [6.5, 13.8, 21.1, 28.4];
const bayCounts = [7, 9, 11];
/** The ground floor stands about as far inside the lowest gallery as each gallery steps out. */
const lobbyShare = 0.73;
const top = 30.7;

const at = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** White diagonal lattice on one panel: strips of both directions, clipped to the panel. */
function lattice(out, wall, u0, u1, y0, y1) {
  const pitch = 1.23;
  const half = 0.13;
  const rise = y1 - y0;
  for (const lean of [1, -1]) {
    for (let start = u0 - rise + pitch / 2; start < u1; start += pitch) {
      // Along the strip u = start + s, y = y0 + s (or y1 - s); keep the part inside the panel.
      const s0 = Math.max(0, u0 + half - start);
      const s1 = Math.min(rise, u1 - half - start);
      if (s1 - s0 < 0.4) continue;
      const p = (s, side) =>
        wall.P(start + s + side * half, lean > 0 ? y0 + s : y1 - s, lean > 0 ? 0.16 : 0.2);
      const strip = [p(s0, -1), p(s0, 1), p(s1, 1), p(s1, -1)];
      quad4(out, 'trim', ...(lean > 0 ? strip : strip.reverse()), color.lattice);
    }
  }
}

function gallery(out, index, tier) {
  const ring = rings[index];
  const low = storeys[index];
  const high = storeys[index + 1];
  // The flat underside; the storey below covers its middle.
  fan(out, 'trim', [...ring].reverse().map((p) => at(p, low)), color.soffit);
  for (let side = 0; side < 4; side++) {
    const wall = wallFace(ring[side], ring[(side + 1) % 4]);
    const bay = wall.length / bayCounts[index];
    const strip = (u0, u1, y0, y1, d, tint, slot = 'trim') =>
      quad4(out, slot, wall.P(u0, y0, d), wall.P(u1, y0, d), wall.P(u1, y1, d), wall.P(u0, y1, d), tint);
    strip(0, wall.length, low, high, 0, color.steel);
    if (tier === 'skyline') strip(0, wall.length, low, low + 0.5, 0.1, color.edge);
    else fbox(out, 'trim', wall, 0, wall.length, low, low + 0.45, 0, 0.18, color.edge, { bottom: true });
    for (let k = 0; k < bayCounts[index]; k++) {
      const u0 = k * bay + 0.45;
      const u1 = (k + 1) * bay - 0.45;
      const y0 = low + 0.62;
      const y1 = high - 0.55;
      if (tier === 'master') {
        strip(u0, u1, y0, y1, 0.12, color.behind);
        lattice(out, wall, u0, u1, y0, y1);
        for (const [a, b, c, d] of [
          [u0, u1, y0, y0 + 0.16],
          [u0, u1, y1 - 0.16, y1],
          [u0, u0 + 0.13, y0 + 0.16, y1 - 0.16],
          [u1 - 0.13, u1, y0 + 0.16, y1 - 0.16],
        ])
          strip(a, b, c, d, 0.24, color.lattice);
      } else strip(u0, u1, y0, y1, 0.14, color.panel);
      // The dark slot between two panels, one pale fin on each side of it.
      if (tier !== 'skyline' && k > 0)
        strip(k * bay - 0.16, k * bay + 0.16, low + 0.45, high, 0.06, color.slot);
    }
  }
}

/** The recessed ground floor and the portal of four columns before the middle bays of each side. */
function lobby(out, tier) {
  const ring = rings[0].map((p) => p.map((v) => v * lobbyShare));
  for (let side = 0; side < 4; side++) {
    const wall = wallFace(ring[side], ring[(side + 1) % 4]);
    const strip = (u0, u1, y0, y1, d, tint) =>
      quad4(out, 'glass', wall.P(u0, y0, d), wall.P(u1, y0, d), wall.P(u1, y1, d), wall.P(u0, y1, d), tint);
    strip(0, wall.length, entranceLevel, storeys[0], 0, color.glass);
    const middle = wall.length / 2;
    strip(middle - 4.2, middle + 4.2, entranceLevel, 5.6, 0.1, color.lobby);
    if (tier !== 'skyline') {
      const panes = tier === 'master' ? 20 : 10;
      for (let k = 0; k <= panes; k++) {
        const u = Math.min(wall.length - 0.12, Math.max(0.12, (k * wall.length) / panes));
        fbox(out, 'trim', wall, u - 0.06, u + 0.06, entranceLevel, storeys[0], 0, 0.16, color.steel);
      }
      strip(middle - 1.7, middle + 1.7, entranceLevel, 4.1, 0.2, color.door);
    }
    const front = wallFace(rings[0][side], rings[0][(side + 1) % 4]);
    const bay = front.length / bayCounts[0];
    for (const k of tier === 'skyline' ? [2, 5] : [2, 3, 4, 5]) {
      const wide = k === 2 || k === 5 ? 0.62 : 0.42;
      fbox(out, 'trim', front, k * bay - wide, k * bay + wide, entranceLevel, storeys[1], 0.18, 1, color.steel);
    }
  }
}

/** The sloping brim of metal louvers, open to the sky, from the roof edge to the mapped outline. */
function brim(out, tier) {
  const inner = rings[2];
  const outer = rings[3];
  const from = storeys[3] - 0.1;
  const to = top - 0.3;
  for (let side = 0; side < 4; side++) {
    const next = (side + 1) % 4;
    const p = (u, t) => {
      const [x, z] = mix(mix(inner[side], inner[next], u), mix(outer[side], outer[next], u), t);
      return [x, from + (to - from) * t, z];
    };
    const rail = (t, deep) => beam(out, 'trim', p(0, t), p(1, t), 0.36, deep, color.brim);
    rail(1, 0.6);
    if (tier !== 'skyline') rail(0.5, 0.42);
    const slats = { master: 12, district: 6, skyline: 3 }[tier];
    for (let k = 0; k < slats; k++) {
      const [a, b] = [(k + 0.22) / slats, (k + 0.78) / slats];
      quad4(out, 'trim', p(0, a), p(0, b), p(1, b), p(1, a), color.brim);
    }
    beam(out, 'trim', p(0, 0), p(0, 1), 0.34, 0.5, color.brim);
    const rafters = { master: bayCounts[2] * 2, district: bayCounts[2], skyline: 0 }[tier];
    for (let k = 1; k < rafters; k++)
      beam(out, 'trim', p(k / rafters, 0), p(k / rafters, 1), 0.14, 0.34, color.steel);
  }
}

/** The flat roof and four sloping roof lights turned round the middle, after the architects' text. */
function roof(out, tier) {
  const y = storeys[3];
  // The far level has no membrane texture, which darkens the roof in the nearer ones.
  const deck = tier === 'skyline' ? color.farRoof : color.roof;
  fan(out, 'roof', rings[2].map((p) => at(p, y)), deck);
  const turn = (x, h, z, i) => [[x, h, z], [z, h, -x], [-x, h, -z], [-z, h, x]][i];
  for (let i = 0; i < 4; i++) {
    const [x0, x1, low, high] = [-4.2, 27, 4.6, -4.2];
    const ridge = 30.4;
    const q = (x, h, z) => turn(x, h, z, i);
    quad4(out, 'roof', q(x0, y, low), q(x1, y, low), q(x1, ridge, high), q(x0, ridge, high), deck);
    quad4(out, 'glass', q(x1, y, high), q(x0, y, high), q(x0, ridge, high), q(x1, ridge, high), color.skylight);
    fan(out, 'roof', [q(x1, y, low), q(x1, y, high), q(x1, ridge, high)], deck);
    if (tier === 'skyline') continue;
    const bars = tier === 'master' ? 12 : 6;
    for (let k = 1; k < bars; k++) {
      const x = x0 + ((x1 - x0) * k) / bars;
      quad4(
        out,
        'trim',
        q(x + 0.07, y, high - 0.05),
        q(x - 0.07, y, high - 0.05),
        q(x - 0.07, ridge, high - 0.05),
        q(x + 0.07, ridge, high - 0.05),
        color.steel,
      );
    }
  }
  box(out, 'wall', [-4.3, y, -4.3], [4.3, top, 4.3], color.panel);
}

/** Stairs as wide as the portal on every side, each going down until it ends below the ground there. */
const flights = [
  { axis: 1, sign: 1, edge: 29.2924, steps: 15 },
  { axis: 1, sign: -1, edge: 29.9681, steps: 10 },
  { axis: 0, sign: 1, edge: 29.23, steps: 20 },
  { axis: 0, sign: -1, edge: 29.03, steps: 6 },
];
const rise = 0.17;
const tread = 0.36;
const stairHalf = 12.5;
export const stairOutlines = flights.map(({ axis, sign, edge, steps }) =>
  [
    [-stairHalf, edge],
    [stairHalf, edge],
    [stairHalf, edge + steps * tread],
    [-stairHalf, edge + steps * tread],
  ].map(([u, d]) => (axis === 1 ? [u, sign * d] : [sign * d, u])),
);
function site(out, tier) {
  const ring = rings[0];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % 4]];
    quad4(out, 'ground', at(a, siteBase), at(b, siteBase), at(b, entranceLevel), at(a, entranceLevel), color.stone);
  }
  fan(out, 'ground', ring.map((p) => at(p, entranceLevel)), color.stone);
  for (const { axis, sign, edge, steps } of flights) {
    const wall = wallFace(
      ...(axis === 1
        ? [[-sign * stairHalf, sign * edge], [sign * stairHalf, sign * edge]]
        : [[sign * edge, sign * stairHalf], [sign * edge, -sign * stairHalf]]),
    );
    const width = 2 * stairHalf;
    // Far away a flight is a few broad steps.
    const count = tier === 'skyline' ? Math.min(3, steps) : steps;
    const [r, t] = [(rise * steps) / count, (tread * steps) / count];
    for (let k = 0; k < count; k++) {
      const y = entranceLevel - r * (k + 1);
      const [d0, d1] = [k * t, (k + 1) * t];
      const riserTop = y + r;
      quad4(out, 'ground', wall.P(0, y, d1), wall.P(width, y, d1), wall.P(width, y, d0), wall.P(0, y, d0), color.stone);
      if (k > 0)
        quad4(out, 'ground', wall.P(0, y, d0), wall.P(width, y, d0), wall.P(width, riserTop, d0), wall.P(0, riserTop, d0), color.riser);
      quad4(out, 'ground', wall.P(0, siteBase, d0), wall.P(0, siteBase, d1), wall.P(0, y, d1), wall.P(0, y, d0), color.stone);
      quad4(out, 'ground', wall.P(width, siteBase, d1), wall.P(width, siteBase, d0), wall.P(width, y, d0), wall.P(width, y, d1), color.stone);
    }
  }
}

function museum(out, tier) {
  for (const index of [0, 1, 2]) gallery(out, index, tier);
  lobby(out, tier);
  brim(out, tier);
  roof(out, tier);
  site(out, tier);
}
export const buildMaster = outward((out) => museum(out, 'master'), { grade: -3 });
export const buildDistrict = outward((out) => museum(out, 'district'), { grade: -3 });
export const buildSkyline = outward((out) => museum(out, 'skyline'), { grade: -3 });
