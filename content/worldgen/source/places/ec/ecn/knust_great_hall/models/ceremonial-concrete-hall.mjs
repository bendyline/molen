/**
 * KNUST Great Hall: long concrete bands that float over shaded, set-back storeys. The office block on
 * the east and the auditorium block on the west stand on one walled terrace, joined round an open court.
 */
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.88, metallic: 0 },
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.62, metallic: 0.2 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.12 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.1 },
};

const concrete = rgb('b9ad98');
const pale = rgb('c8bda9');
const white = rgb('e4dfd2');
const shade = rgb('9a8f7c');
const groove = rgb('756b5b');
const pebble = rgb('a19580');
const joint = rgb('87795f');
const coping = rgb('b3b1a8');
const floor = rgb('b0a995');
const sheet = rgb('a9a79c');
const dark = rgb('3a3f3c');
const timber = rgb('6b4a37');
const pane = ['36403f', '3f4a48', '2f3836'].map(rgb);
const frame = rgb('55584f');

// Heights above the terrain at the anchor.
const FOOT = -5;
const DECK = 1.5;
const PLINTH = 2.5;
const SLAB = [4.55, 4.95];
const BAND = [6.2, 9.4];
const FASCIA = [10.75, 12.35];
const FLAT = 12;
const LINK = 10.6;
const RIDGE = 15;

// Plan from OpenStreetMap, seen from above with +X west and +Z north; each ring runs with the outside on its right.
const EAST = [
  [-49.24, 18.53],
  [-33.42, 18.53],
  [-33.42, -13.62],
  [-49.24, -13.62],
];
const MAIN = [
  [-26.44, 18.55],
  [49.06, 18.55],
  [49.06, -13.6],
  [-26.44, -13.6],
];
const COURT = { west: -27.4, east: -33.52, south: -4.68, north: 11.8 };
// The balcony of the foyer on the north side, between the plain band and the solid corner.
const BALCONY = { from: 11.2, to: 46.9 };
const CANOPY = { from: 20.82, to: 35.58, wall: -13.6, front: -19.94, soffit: 4.35, top: 6.9 };

const levels = {
  skyline: { bay: 0, detail: 0 },
  district: { bay: 9, detail: 1 },
  street: { bay: 4.5, detail: 2 },
};

/** The ring moved `s` metres inward; every corner is square. */
function inset(ring, s) {
  return ring.map((p, i) => {
    const before = wallFace(ring[(i + ring.length - 1) % ring.length], p).normal;
    const after = wallFace(p, ring[(i + 1) % ring.length]).normal;
    return [p[0] - s * (before[0] + after[0]), p[1] - s * (before[1] + after[1])];
  });
}

const sides = (ring) => ring.map((p, i) => wallFace(p, ring[(i + 1) % ring.length]));

function ringWall(out, slot, ring, y0, y1, color) {
  for (const F of sides(ring))
    quad4(out, slot, F.P(0, y0), F.P(F.length, y0), F.P(F.length, y1), F.P(0, y1), color);
}

/** Level strip between a ring and its inset, facing up or down. */
function ledge(out, slot, outer, inner, y, up, color) {
  outer.forEach((a, i) => {
    const k = (i + 1) % outer.length;
    const points = [a, outer[k], inner[k], inner[i]].map(([x, z]) => [x, y, z]);
    quad4(out, slot, ...(up ? points : points.reverse()), color);
  });
}

/** Level floor or ceiling over a ring whose cross-section along x is one interval. */
function deck(out, slot, ring, y, up, color) {
  const cuts = [...new Set(ring.map(([x]) => x))].sort((a, b) => a - b);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [x0, x1] = [cuts[i], cuts[i + 1]];
    const mid = (x0 + x1) / 2;
    const zs = ring.flatMap((a, k) => {
      const b = ring[(k + 1) % ring.length];
      return a[0] < mid !== b[0] < mid ? [a[1]] : [];
    });
    const [z0, z1] = [Math.min(...zs), Math.max(...zs)];
    const points = [
      [x0, y, z1],
      [x1, y, z1],
      [x1, y, z0],
      [x0, y, z0],
    ];
    quad4(out, slot, ...(up ? points : points.reverse()), color);
  }
}

const bayCount = (length, bay) => Math.max(1, Math.round(length / bay));

/** A set-back storey: dark glass between broad concrete piers. */
function shadedStorey(out, ring, setback, y0, y1, piers, options) {
  const { bay, detail } = options;
  for (const F of sides(inset(ring, setback))) {
    if (F.length < 3) {
      quad4(out, 'wall', F.P(0, y0), F.P(F.length, y0), F.P(F.length, y1), F.P(0, y1), shade);
      continue;
    }
    const bays = bay ? bayCount(F.length, bay) : 1;
    for (let i = 0; i < bays; i++) {
      const [a, b] = [(F.length * i) / bays, (F.length * (i + 1)) / bays];
      quad4(out, 'glass', F.P(a, y0), F.P(b, y0), F.P(b, y1), F.P(a, y1), pane[(i * 2) % 3]);
      if (detail < 2) continue;
      for (const t of [0.36, 0.68]) {
        const u = a + (b - a) * t;
        fbox(out, 'trim', F, u - 0.04, u + 0.04, y0, y1, 0, 0.07, frame);
      }
    }
    if (!bay) continue;
    for (let i = 0; i <= bays; i++) {
      const u = Math.min(F.length - 0.3, Math.max(0.3, (F.length * i) / bays));
      fbox(out, 'wall', F, u - 0.24, u + 0.24, y0, y1, 0, piers, shade);
    }
  }
}

/** Grooves of the boarded band on the office block. */
function boards(out, F) {
  for (let i = 0; i < 8; i++) {
    const y = BAND[0] + 0.32 + i * 0.36;
    // Boards of unequal length leave broken shadow lines.
    const from = i % 3 === 1 ? 0.07 * F.length : 0;
    const to = i % 4 === 2 ? 0.86 * F.length : F.length;
    fbox(out, 'wall', F, from, to, y, y + 0.09, 0, 0.05, groove);
  }
}

/** Upright ribs with groups of white slit windows, `groups` bays of `wide` metres from `margin`. */
function ribbed(out, F, margin, groups, wide, options) {
  const [y0, y1] = BAND;
  for (let g = 0; g < groups; g++) {
    const u = margin + (g + 0.5) * wide;
    // White frame with three slits and a row of small square holes under them.
    fbox(out, 'trim', F, u - 0.95, u + 0.95, y0 + 0.25, y1, 0, 0.05, white);
    for (const t of [-0.42, 0, 0.42]) {
      fbox(out, 'glass', F, u + t - 0.13, u + t + 0.13, y0 + 1.15, y1 - 0.12, 0, 0.085, dark);
      if (options.detail > 1)
        fbox(out, 'glass', F, u + t - 0.1, u + t + 0.1, y0 + 0.62, y0 + 0.82, 0, 0.085, dark);
    }
    if (options.detail < 2) continue;
    for (const t of [-2.3, -1.95, -1.55, -1.25, 1.25, 1.55, 1.95, 2.3])
      fbox(out, 'wall', F, u + t - 0.08, u + t + 0.08, y0, y1, 0, 0.13, pale);
    for (const t of [-0.8, 0.8])
      fbox(out, 'trim', F, u + t - 0.06, u + t + 0.06, y0 + 0.1, y1, 0, 0.17, white);
  }
}

/** Heavy band along one side between u0 and u1: front, top, underside and open ends. */
function bandRun(out, F, u0, u1) {
  const [y0, y1] = BAND;
  const depth = 1.75;
  const a = u0 + (u0 === 0 ? depth : 0);
  const b = u1 - (u1 === F.length ? depth : 0);
  quad4(out, 'wall', F.P(u0, y0), F.P(u1, y0), F.P(u1, y1), F.P(u0, y1), concrete);
  quad4(out, 'wall', F.P(u0, y1), F.P(u1, y1), F.P(b, y1, -depth), F.P(a, y1, -depth), shade);
  quad4(out, 'wall', F.P(a, y0, -depth), F.P(b, y0, -depth), F.P(u1, y0), F.P(u0, y0), shade);
  if (u0 > 0)
    quad4(out, 'wall', F.P(u0, y0, -depth), F.P(u0, y0), F.P(u0, y1), F.P(u0, y1, -depth), shade);
  if (u1 < F.length)
    quad4(out, 'wall', F.P(u1, y0), F.P(u1, y0, -depth), F.P(u1, y1, -depth), F.P(u1, y1), shade);
}

/** Foyer balcony: a low slotted parapet before tall glass. */
function balcony(out, F, u0, u1, options) {
  const { bay, detail } = options;
  const [y0, y1] = BAND;
  const back = -1.75;
  quad4(out, 'glass', F.P(u0, y0, back), F.P(u1, y0, back), F.P(u1, y1, back), F.P(u0, y1, back), pane[1]);
  fbox(out, 'wall', F, u0, u1, y0 - 0.1, y0 + 0.5, back, 0, concrete, { bottom: true });
  fbox(out, 'wall', F, u0, u1, y0 + 0.75, y0 + 1.3, -0.3, 0, concrete, { bottom: true });
  if (!detail) return;
  const bays = bayCount(u1 - u0, bay);
  for (let i = 0; i <= bays; i++) {
    const u = u0 + 0.3 + ((u1 - u0 - 0.6) * i) / bays;
    fbox(out, 'wall', F, u - 0.2, u + 0.2, y0 + 0.5, y1, back, back + 0.7, pale);
    fbox(out, 'wall', F, u - 0.15, u + 0.15, y0 + 0.5, y0 + 0.75, -0.3, -0.02, concrete);
    if (detail < 2 || i === bays) continue;
    const span = (u1 - u0 - 0.6) / bays;
    for (const t of [0.35, 0.65])
      fbox(out, 'trim', F, u + span * t - 0.05, u + span * t + 0.05, y0 + 0.5, y1, back, back + 0.08, white);
  }
  if (detail > 1) fbox(out, 'trim', F, u0, u1, 8.3, 8.5, back, back + 0.11, white);
}

/** One block of floating bands; `office` has the boarded band, the other ribs, plain walls and the balcony. */
function block(out, ring, office, options) {
  const { bay, detail } = options;
  // Set-back ground floor under the thin sun slab.
  shadedStorey(out, ring, 2.6, DECK, SLAB[0], 1.1, options);
  const back = inset(ring, 2.6);
  ringWall(out, 'wall', ring, SLAB[0], SLAB[1], pale);
  ledge(out, 'wall', ring, back, SLAB[0], false, shade);
  ledge(out, 'wall', ring, back, SLAB[1], true, pale);
  // Low strip of windows, the heavy band, and the upper strip.
  shadedStorey(out, ring, 1.7, SLAB[1], BAND[0], 0.7, options);
  shadedStorey(out, ring, 1.7, BAND[1], FASCIA[0], 0.5, options);
  ringWall(out, 'wall', ring, FASCIA[0], FASCIA[1], concrete);
  ledge(out, 'wall', ring, inset(ring, 1.8), FASCIA[0], false, shade);
  for (const F of sides(ring)) {
    const foyer = !office && F.normal[1] > 0.5;
    if (foyer) {
      const [u0, u1] = [BALCONY.from - F.origin[0], BALCONY.to - F.origin[0]];
      bandRun(out, F, 0, u0);
      bandRun(out, F, u1, F.length);
      balcony(out, F, u0, u1, options);
    } else bandRun(out, F, 0, F.length);
    if (!detail) continue;
    const beams = bayCount(F.length, bay);
    if (detail > 1) {
      // Beam ends under the roof edge.
      for (let i = 0; i < beams; i++) {
        const u = ((i + 0.5) * F.length) / beams;
        fbox(out, 'wall', F, u - 0.2, u + 0.2, FASCIA[0] - 0.5, FASCIA[0] + 0.02, -1.7, -0.06, pale, {
          bottom: true,
        });
      }
      if (office) boards(out, F);
      else if (F.normal[0] < 0.5 && !(F.normal[1] > 0.5))
        for (let i = 1; i < beams / 2; i++) {
          const u = (i * F.length) / beams;
          fbox(out, 'wall', F, u * 1.2 - 0.03 + F.length * 0.36, u * 1.2 + 0.03 + F.length * 0.36, BAND[0], BAND[1], 0, 0.035, shade);
        }
    }
    if (office) continue;
    if (F.normal[0] > 0.5) ribbed(out, F, 3.4, 6, (F.length - 6.8) / 6, options);
    if (F.normal[1] < -0.5) ribbed(out, F, 3.4, 4, 5, options);
  }
  // Roof edge and metal roof behind it.
  if (!detail) {
    deck(out, 'roof', ring, FASCIA[1], true, sheet);
    return;
  }
  const inner = inset(ring, 0.35);
  ledge(out, 'wall', ring, inner, FASCIA[1], true, pale);
  for (const F of sides(inner))
    quad4(
      out,
      'wall',
      F.P(F.length, FLAT),
      F.P(0, FLAT),
      F.P(0, FASCIA[1]),
      F.P(F.length, FASCIA[1]),
      shade,
    );
  deck(out, 'roof', inner, FLAT, true, sheet);
}

/** Shallow four-sided metal roof over a rectangle, ridge along its longer side. */
function hipRoof(out, x0, x1, z0, z1, y0, y1, color) {
  const [dx, dz] = [x1 - x0, z1 - z0];
  const run = Math.min(dx, dz) / 2;
  const a = dx > dz ? [x0 + run, (z0 + z1) / 2] : [(x0 + x1) / 2, z0 + run];
  const b = dx > dz ? [x1 - run, (z0 + z1) / 2] : [(x0 + x1) / 2, z1 - run];
  const A = [a[0], y1, a[1]];
  const B = [b[0], y1, b[1]];
  const at = (x, z) => [x, y0, z];
  const [sw, se, ne, nw] = [at(x0, z1), at(x1, z1), at(x1, z0), at(x0, z0)];
  if (dx > dz) {
    quad4(out, 'roof', sw, se, B, A, color);
    quad4(out, 'roof', ne, nw, A, B, color);
    tri(out, 'roof', se, ne, B, color);
    tri(out, 'roof', nw, sw, A, color);
  } else {
    quad4(out, 'roof', se, ne, A, B, color);
    quad4(out, 'roof', nw, sw, B, A, color);
    tri(out, 'roof', sw, se, B, color);
    tri(out, 'roof', ne, nw, A, color);
  }
}

/** Walled terrace under everything, open at the entrance steps. */
function terrace(out, options) {
  const { detail } = options;
  const outline = [
    [-49.24, 18.53],
    [-34.46, 18.53],
    [-34.46, 17.68],
    [-25.42, 17.68],
    [-25.42, 18.55],
    MAIN[1],
    MAIN[2],
    MAIN[3],
    [-26.44, -12.82],
    [-33.42, -12.82],
    [-33.42, -13.62],
    [-49.24, -13.62],
  ];
  for (const F of sides(outline)) {
    // The north side lies level with the lawn; the others have a parapet of exposed pebble slabs.
    const top = F.normal[1] > 0.5 ? DECK : PLINTH;
    const run = F.length;
    quad4(out, 'ground', F.P(0, FOOT), F.P(run, FOOT), F.P(run, top), F.P(0, top), pebble);
    if (top === DECK) continue;
    quad4(
      out,
      'ground',
      F.P(run, DECK, -0.35),
      F.P(0, DECK, -0.35),
      F.P(0, top, -0.35),
      F.P(run, top, -0.35),
      pebble,
    );
    if (F.normal[0] > 0.5 || F.normal[0] < -0.5) {
      // Ends of the side parapets toward the open north front.
      const [u, d0, d1] = F.normal[0] > 0.5 ? [0, -0.35, 0] : [run, 0, -0.35];
      quad4(out, 'ground', F.P(u, DECK, d0), F.P(u, DECK, d1), F.P(u, top, d1), F.P(u, top, d0), pebble);
    }
    fbox(out, 'wall', F, 0, run, top, top + 0.14, -0.38, detail ? 0.06 : 0, coping);
    if (detail < 2) continue;
    const slabs = bayCount(run, 1.8);
    for (let i = 1; i < slabs; i++) {
      const u = (run * i) / slabs;
      fbox(out, 'ground', F, u - 0.03, u + 0.03, FOOT + 1, top, 0, 0.035, joint);
    }
  }
  // Floors under both blocks and the link, leaving the court to its own paving.
  deck(out, 'ground', EAST, DECK, true, floor);
  deck(out, 'ground', MAIN, DECK, true, floor);
  const { west, east, south, north } = COURT;
  const link = (x0, x1, z0, z1, y, slot, color) =>
    quad4(out, slot, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  link(-33.42, -26.44, -12.82, 17.68, DECK, 'ground', floor);
  // The two ends of the link close the court.
  for (const [z0, z1, face] of [
    [-12.4, south, -1],
    [north, 17.2, 1],
  ]) {
    const F = face < 0 ? facade([-26.6, z0], [-1, 0]) : facade([-33.3, z1], [1, 0]);
    const G = face < 0 ? facade([east, z1], [1, 0]) : facade([west, z0], [-1, 0]);
    const length = west - east;
    quad4(out, 'wall', F.P(-2.8, DECK), F.P(10.2, DECK), F.P(10.2, LINK), F.P(-2.8, LINK), concrete);
    quad4(out, 'wall', G.P(-3.4, DECK), G.P(length + 3.4, DECK), G.P(length + 3.4, LINK), G.P(-3.4, LINK), concrete);
    link(-37, -23.8, z0, z1, LINK, 'roof', sheet);
    if (!detail) continue;
    for (const y of [DECK + 1, SLAB[1] + 0.4, BAND[0] + 1.6])
      for (let i = 0; i < 3; i++) {
        fbox(out, 'glass', F, 0.9 + i * 2, 2.1 + i * 2, y, y + 1.3, 0, 0.05, pane[i]);
        fbox(out, 'glass', G, 0.6 + i * 1.8, 1.8 + i * 1.8, y, y + 1.3, 0, 0.05, pane[i]);
      }
  }
}

/** Timber doors and glass of the north front, one group to a bay. */
function northDoors(out, options) {
  if (options.detail < 2) return;
  const F = facade([MAIN[0][0] + 2.6, MAIN[0][1] - 2.6], [1, 0]);
  const length = BALCONY.from - F.origin[0];
  const bays = bayCount(length, options.bay);
  for (let i = 0; i < bays; i++) {
    const u = (length * (i + 0.12)) / bays;
    const wide = (length * 0.76) / bays / 4;
    for (const k of [0, 1, 2, 3])
      if ((i + k) % 3)
        fbox(out, 'trim', F, u + k * wide + 0.05, u + (k + 1) * wide - 0.05, DECK, 4.2, 0, 0.12, timber);
  }
}

/** Covered drive on the south side: a flat roof on broad piers; the mapped service road runs beneath. */
function coveredDrive(out, options) {
  const { from, to, wall, front, soffit, top } = CANOPY;
  abox(out, 'wall', [from, soffit, front], [to, top, wall - 0.02], concrete);
  if (options.detail) abox(out, 'roof', [from + 0.4, top - 0.02, front + 0.4], [to - 0.4, top + 0.05, wall - 0.4], sheet, { bottom: false });
  for (const x of [from + 0.9, (from + to) / 2, to - 0.9])
    abox(out, 'wall', [x - 0.65, FOOT, front + 0.25], [x + 0.65, soffit, front + 0.75], pale, { bottom: false });
}

function build(out, options) {
  terrace(out, options);
  block(out, EAST, true, options);
  block(out, MAIN, false, options);
  northDoors(out, options);
  coveredDrive(out, options);
  if (!options.detail) return hipRoof(out, -25, 43, -12.2, 17.2, FASCIA[1], RIDGE, sheet);
  hipRoof(out, -48.3, -34.4, -12.7, 17.6, FLAT + 0.04, FASCIA[1] + 0.35, sheet);
  hipRoof(out, -25.5, 42.8, -12.6, 17.6, FLAT + 0.04, RIDGE, sheet);
}

export const buildMaster = (out) => build(out, levels.street);
export const buildDistrict = (out) => build(out, levels.district);
export const buildSkyline = (out) => build(out, levels.skyline);
