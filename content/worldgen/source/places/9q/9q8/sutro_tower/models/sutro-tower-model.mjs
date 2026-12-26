/**
 * Sutro Tower model (the generator next to this file emits it; the runtime LOD generator imports
 * buildSutroTowerSkyline). Sutro Tower, Mount Sutro, San Francisco (1973): a three-legged
 * 977 ft (297.8 m) TV and radio tower. Its clad legs, painted in bands of aviation orange and
 * white, lean in from a 150 ft triangle at the ground to a 60 ft waist at about 168 m and splay
 * out again to the 100 ft antenna triangle at the 232 m crossarm deck. The decks at about 55, 114
 * and 168 m are clad box girders that flare into the legs, as the legs' siding does; the white
 * deck at 198 m and the crossarm are open trusses. Thin cable crosses fill the faces between
 * them. The crossarm's three girders run along the antenna triangle and reach about 14 m past each
 * leg (the "#" seen from the city), their undersides raked up to the tips, and three lattice masts
 * with orange tops stand on the leg tops, guyed to those tips.
 *
 * Frame: footprint.json (heading 0, so +X is east and +Z south; anchor at the centre of the
 * mapped legs). The legs stand at azimuths 60°, 180° and 300° from +X toward +Z: southeast, west
 * and northeast. Every mapped part this model follows is listed in footprint.json; the
 * transmitter building and the other mapped buildings at the foot stay mapped.
 *
 * Related: generate-sutro-tower.mjs (writes the master), footprint.json (mapped outlines),
 * packages/worldgen/scripts/place-recipe-kit.mjs (rgb), authored-structure-mesh.mjs (beam),
 * content/earth/source/placements/9q/9q8/sutro-tower.json (the placement).
 */
import { readFileSync } from 'node:fs';
import {
  beam,
  normalFor,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const REF = 'palette:#ffffff';
const deg = Math.PI / 180;

const col = {
  orange: rgb('b9563c'), // aviation orange on the siding, weathered toward brick
  truss: rgb('a8412c'), // the same paint on the open crossarm, darker between its members
  white: rgb('dcdad2'),
  brace: rgb('b4b7b5'), // face bracing: bare cable
  lattice: rgb('8e9496'), // galvanized mast lattice
  grating: rgb('64686a'), // deck walkways seen from below
  dish: rgb('d6d6d0'),
  concrete: rgb('a5a297'),
  beacon: rgb('b3322a'),
};

const painted = { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 };
export const surfaces = {
  paint: painted,
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.3 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
};

const frame = JSON.parse(readFileSync(new URL('../footprint.json', import.meta.url), 'utf8'));
const feature = (id) => frame.features.find((f) => f.id === id);

// Published leg triangles (Wikipedia): 150 ft at the base, 60 ft at the waist, 100 ft for the
// antennas, as circumradii. The mapped legs and decks put the waist at the waist deck and the
// antenna triangle at the crossarm deck.
const SQRT3 = Math.sqrt(3);
const R_BASE = 45.72 / SQRT3;
const R_WAIST = 18.288 / SQRT3;
const R_TOP = 30.48 / SQRT3;
const Y_WAIST = 167.75;
const Y_ARM = 230.25;
const Y_DECK_TOP = 232.25;
const Y_MAST_TOP = 297.8;
const Y_RADOME = 281.5;
/** Leg azimuths (radians from +X toward +Z): southeast, west, northeast (footprint.json). */
const LEGS = [60, 180, 300].map((a) => a * deg);
/** Mapped truss decks [bottom, top] (OSM parts 52776576423866, …865, …864, …863). */
const DECKS = [
  [53, 57],
  [112.5, 116.5],
  [165.75, 169.75],
  [196.25, 200.25],
];
/** The crossarm deck (OSM part 52776576423867) and how far its girders run past each leg. */
const ARM = [228.25, Y_DECK_TOP];
const ARM_REACH = 14.4;
/**
 * Paint band edges, read off two open photographs between the mapped deck heights (about 2 m):
 * white from the ground to just under the first deck, then orange round each clad deck and the
 * crossarm, and white between them.
 */
const BANDS = [46, 76, 110, 138, 162, 188, 212];
const LEG_SIDE = 3.3; // mapped leg sections: triangles 3.3 m on a side, flat face inward
const GIRDER_WIDTH = 1.9; // mapped deck rings: 1.9 m between outer and inner triangles
const ARM_WIDTH = 2.8; // the crossarm trusses are about two thirds as wide as deep (photographs)
const ARM_RAKE = 3.4; // how far the lower chord stops short of each tip (photographs)
const CLAD_DECKS = 3; // the lowest three decks are sided boxes, the fourth an open truss

const bandColor = (y) =>
  BANDS.filter((edge) => edge <= y).length % 2 === 0 ? col.white : col.orange;

/** Distance of a leg's centreline from the tower axis at height y. */
export function legRadius(y) {
  if (y <= Y_WAIST) return R_BASE + ((R_WAIST - R_BASE) * y) / Y_WAIST;
  if (y <= Y_ARM) return R_WAIST + ((R_TOP - R_WAIST) * (y - Y_WAIST)) / (Y_ARM - Y_WAIST);
  return R_TOP;
}
const legPoint = (phi, y) => {
  const r = legRadius(y);
  return [r * Math.cos(phi), y, r * Math.sin(phi)];
};

// Ground under each leg foot, relative to the anchor: the mapped 0–26 m leg parts, in leg order.
const FOOT_PARTS = ['35185722917014', '35185722917013', '35185722917015'];
const footGround = LEGS.map((phi, i) => {
  const piece = feature(FOOT_PARTS[i]).pieces[0];
  const [x, z] = piece.outline
    .reduce((s, p) => [s[0] + p[0], s[1] + p[1]], [0, 0])
    .map((v) => v / piece.outline.length);
  const off = Math.hypot(x - R_BASE * Math.cos(phi), z - R_BASE * Math.sin(phi));
  if (off > 1.5) throw new Error(`leg ${FOOT_PARTS[i]} is ${off.toFixed(2)} m off its mapped part`);
  return Math.max(...piece.groundAtVertices);
});
const PIER_HEIGHT = 1.1;
const pierTop = (i) => footGround[i] + PIER_HEIGHT;

// ---------------------------------------------------------------------------------------------
// Face helpers. Every closed shape here is convex, so a face is turned to point away from the
// shape's centre: no winding bookkeeping in the recipes below.

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const mean = (points) =>
  points.reduce((s, p) => s.map((v, i) => v + p[i]), [0, 0, 0]).map((v) => v / points.length);

function face(out, slot, points, color, centre) {
  let p = points;
  if (dot(normalFor(p[0], p[1], p[2]), sub(mean(p), centre)) < 0) p = [...p].reverse();
  const n = normalFor(p[0], p[1], p[2]);
  if (!n.every(Number.isFinite)) return;
  if (p.length === 3)
    out.addTriangle(
      slot,
      REF,
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else if (p.length === 4)
    out.addQuad(
      slot,
      REF,
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      color,
    );
  else out.addConvexPolygon(slot, REF, p, n, () => [0, 0], color);
}

/**
 * A prism through horizontal rings of equal length (any convex section). `colors[j]` paints the
 * band between ring j and j + 1; caps are optional.
 */
function stack(out, slot, rings, colors, { top = true, bottom = false } = {}) {
  for (let j = 0; j + 1 < rings.length; j++) {
    const lower = rings[j],
      upper = rings[j + 1];
    const centre = mean([...lower, ...upper]);
    for (let i = 0; i < lower.length; i++) {
      const k = (i + 1) % lower.length;
      face(out, slot, [lower[i], lower[k], upper[k], upper[i]], colors[j], centre);
    }
  }
  const inside = mean([...rings[0], ...rings.at(-1)]);
  if (top) face(out, slot, rings.at(-1), colors.at(-1), inside);
  if (bottom) face(out, slot, rings[0], colors[0], inside);
}

/** Horizontal regular polygon of `sides` around [x, y, z]. */
const ring = (c, radius, sides, rotation = 0) =>
  Array.from({ length: sides }, (_, i) => {
    const a = rotation + (i / sides) * Math.PI * 2;
    return [c[0] + radius * Math.cos(a), c[1], c[2] + radius * Math.sin(a)];
  });

/** A leg's section at height y: a triangle with its flat face toward the axis. */
function legSection(phi, y, side = LEG_SIDE) {
  const c = legPoint(phi, y);
  const h = (side * SQRT3) / 2;
  const u = [Math.cos(phi), Math.sin(phi)],
    t = [-Math.sin(phi), Math.cos(phi)];
  const at = (radial, across) => [
    c[0] + u[0] * radial + t[0] * across,
    y,
    c[2] + u[1] * radial + t[1] * across,
  ];
  return [at((2 * h) / 3, 0), at(-h / 3, side / 2), at(-h / 3, -side / 2)];
}

/** A drum (cylinder) of `sides` around an arbitrary axis from a to b. */
function drum(out, slot, a, b, radius, sides, color) {
  const axis = normalize(sub(b, a));
  const across = normalize(
    Math.abs(axis[1]) < 0.9
      ? [axis[2], 0, -axis[0]]
      : [1, 0, 0].map((v, i) => v - axis[i] * axis[0]),
  );
  const other = [
    axis[1] * across[2] - axis[2] * across[1],
    axis[2] * across[0] - axis[0] * across[2],
    axis[0] * across[1] - axis[1] * across[0],
  ];
  const around = (c) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (i / sides) * Math.PI * 2;
      return c.map((v, k) => v + radius * (Math.cos(t) * across[k] + Math.sin(t) * other[k]));
    });
  const ra = around(a),
    rb = around(b);
  const centre = mean([a, b]);
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    face(out, slot, [ra[i], ra[k], rb[k], rb[i]], color, centre);
  }
  face(out, slot, ra, color, centre);
  face(out, slot, rb, color, centre);
}

// ---------------------------------------------------------------------------------------------
// Parts.

/** The clad legs, banded orange and white, from their piers to the crossarm deck. */
function legs(out, side = LEG_SIDE) {
  LEGS.forEach((phi, i) => {
    const base = pierTop(i) - 0.4;
    const levels = [base, ...BANDS, Y_WAIST, Y_ARM, Y_DECK_TOP]
      .filter((y, k, all) => y >= base && all.indexOf(y) === k)
      .sort((a, b) => a - b);
    const rings = levels.map((y) => legSection(phi, y, side));
    const colors = levels.slice(0, -1).map((y, k) => bandColor((y + levels[k + 1]) / 2));
    stack(out, 'paint', rings, colors, { bottom: false });
  });
}

/** Concrete piers the legs stand in, proud of the hillside. */
function piers(out) {
  LEGS.forEach((phi, i) => {
    const c = legPoint(phi, 0);
    const foot = (y) => ring([c[0], y, c[2]], 3.6, 3, phi);
    stack(out, 'concrete', [foot(footGround[i] - 2.5), foot(pierTop(i))], [col.concrete]);
  });
}

/**
 * A Warren truss girder from a to b ([x, z] on its centreline) between heights y0 and y1: top
 * and bottom chords on both faces, diagonals between them and a walkway on the bottom chords.
 */
function girder(
  out,
  a,
  b,
  y0,
  y1,
  color,
  { width = GIRDER_WIDTH, chord = 0.7, web = 0.45, bay = 4.5, rake = 0 } = {},
) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [-d[1], d[0]];
  const bays = Math.max(2, Math.round(length / bay));
  const yb = y0 + chord / 2,
    yt = y1 - chord / 2;
  for (const s of [-1, 1]) {
    const o = (s * (width - chord)) / 2;
    // `rake` stops the lower chord short of both ends; an end post climbs from there to the tip.
    const inset = rake / length;
    const at = (t, y) => {
      const u = y === yb ? Math.min(1 - inset, Math.max(inset, t)) : t;
      return [a[0] + d[0] * length * u + n[0] * o, y, a[1] + d[1] * length * u + n[1] * o];
    };
    beam(out, 'steel', at(0, yb), at(1, yb), chord, chord, color);
    beam(out, 'steel', at(0, yt), at(1, yt), chord, chord, color);
    if (rake > 0) for (const t of [0, 1]) beam(out, 'steel', at(t, yb), at(t, yt), web, web, color);
    for (let k = 0; k < bays; k++) {
      const t0 = k / bays,
        t1 = (k + 1) / bays;
      if (k % 2 === 0) beam(out, 'steel', at(t0, yb), at(t1, yt), web, web, color);
      else beam(out, 'steel', at(t0, yt), at(t1, yb), web, web, color);
    }
  }
  const mid = (t) => [a[0] + d[0] * length * t, y0 + 0.12, a[1] + d[1] * length * t];
  const end = rake / length;
  beam(out, 'steel', mid(end), mid(1 - end), width - chord, 0.24, col.grating);
}

/**
 * A clad box girder between two legs, its top and bottom edges flaring into both of them. The flare
 * rows are [distance from the leg's centreline, rise above and drop below the box].
 */
const FLARE = [
  [1, 2.2],
  [1.9, 1.1],
  [2.8, 0.4],
  [3.8, 0],
];
function cladGirder(out, a, b, y0, y1, color) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const n = [-d[1], d[0]];
  const stations = [
    ...FLARE,
    ...FLARE.map(([s, rise]) => [length - s, rise]).reverse(),
  ];
  const section = ([s, rise]) =>
    [
      [-1, y0 - rise],
      [1, y0 - rise],
      [1, y1 + rise],
      [-1, y1 + rise],
    ].map(([side, y]) => [
      a[0] + d[0] * s + (n[0] * side * GIRDER_WIDTH) / 2,
      y,
      a[1] + d[1] * s + (n[1] * side * GIRDER_WIDTH) / 2,
    ]);
  stack(out, 'paint', stations.map(section), Array(stations.length - 1).fill(color), {
    top: false,
  });
}

const legXZ = (i, y) => {
  const p = legPoint(LEGS[i % 3], y);
  return [p[0], p[2]];
};

/** The four decks along the sides of the leg triangle: three clad boxes, then the open truss. */
function decks(out, bay = 4.5) {
  DECKS.forEach(([y0, y1], k) => {
    const y = (y0 + y1) / 2;
    for (let i = 0; i < 3; i++)
      if (k < CLAD_DECKS) cladGirder(out, legXZ(i, y), legXZ(i + 1, y), y0, y1, bandColor(y));
      else girder(out, legXZ(i, y), legXZ(i + 1, y), y0, y1, bandColor(y), { bay });
  });
}

/** Where a crossarm girder along leg i → i + 1 ends, past each leg. */
function armEnds(i) {
  const a = legXZ(i, Y_ARM),
    b = legXZ(i + 1, Y_ARM);
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return [
    [a[0] - d[0] * ARM_REACH, a[1] - d[1] * ARM_REACH],
    [b[0] + d[0] * ARM_REACH, b[1] + d[1] * ARM_REACH],
  ];
}

/** The crossarm deck: three girders along the antenna triangle, reaching past every leg. */
function crossarms(out, bay = 4.2) {
  for (let i = 0; i < 3; i++) {
    const [a, b] = armEnds(i);
    girder(out, a, b, ARM[0], ARM[1], col.truss, { width: ARM_WIDTH, bay, rake: ARM_RAKE });
  }
}

/** The cable crosses in each face of the tower between the decks. */
function bracing(out, width = 0.26) {
  const panels = [
    [Math.max(...footGround) + PIER_HEIGHT + 1.5, DECKS[0][0]],
    [DECKS[0][1], DECKS[1][0]],
    [DECKS[1][1], DECKS[2][0]],
    [DECKS[2][1], DECKS[3][0]],
    [DECKS[3][1], ARM[0]],
  ];
  for (let i = 0; i < 3; i++)
    for (const [ya, yb] of panels) {
      const j = (i + 1) % 3;
      beam(out, 'steel', legPoint(LEGS[i], ya), legPoint(LEGS[j], yb), width, width, col.brace);
      beam(out, 'steel', legPoint(LEGS[j], ya), legPoint(LEGS[i], yb), width, width, col.brace);
    }
}

/**
 * The three antenna masts on the leg tops: triangular lattice (three chords, a zigzag on each
 * face) to the orange radome, a red beacon on top. `lattice: false` draws the lattice as a
 * solid prism, for levels seen from too far to resolve its members.
 */
function masts(out, { lattice = true } = {}) {
  const side = 2.0,
    radius = side / SQRT3,
    bay = 3.5;
  for (const phi of LEGS) {
    const c = legPoint(phi, Y_DECK_TOP);
    const corners = (y) => ring([c[0], y, c[2]], radius, 3, phi);
    const lo = corners(Y_DECK_TOP),
      hi = corners(Y_RADOME);
    if (lattice)
      for (let k = 0; k < 3; k++) beam(out, 'steel', lo[k], hi[k], 0.45, 0.45, col.lattice);
    else stack(out, 'steel', [lo, hi], [col.lattice], { top: false });
    const bays = lattice ? Math.round((Y_RADOME - Y_DECK_TOP) / bay) : 0;
    for (let k = 0; k < 3 && bays > 0; k++) {
      const m = (k + 1) % 3;
      for (let s = 0; s < bays; s++) {
        const y0 = Y_DECK_TOP + ((Y_RADOME - Y_DECK_TOP) * s) / bays,
          y1 = Y_DECK_TOP + ((Y_RADOME - Y_DECK_TOP) * (s + 1)) / bays;
        const [p, q] = s % 2 === 0 ? [k, m] : [m, k];
        beam(out, 'steel', corners(y0)[p], corners(y1)[q], 0.32, 0.32, col.lattice);
      }
    }
    stack(
      out,
      'paint',
      [ring([c[0], Y_RADOME, c[2]], 0.95, 10), ring([c[0], Y_MAST_TOP - 0.9, c[2]], 0.95, 10)],
      [col.orange],
      { bottom: true },
    );
    stack(
      out,
      'paint',
      [ring([c[0], Y_MAST_TOP - 0.9, c[2]], 0.5, 8), ring([c[0], Y_MAST_TOP, c[2]], 0.5, 8)],
      [col.beacon],
    );
  }
}

/** Guy cables from each mast to the crossarm tips beside it, as a few thick strands. */
function guys(out) {
  for (let i = 0; i < 3; i++) {
    const c = legPoint(LEGS[i], Y_DECK_TOP);
    // Leg i is the start of girder i and the end of girder i - 1.
    const tips = [armEnds(i)[0], armEnds((i + 2) % 3)[1]];
    for (const [x, z] of tips)
      for (const y of [258, Y_RADOME - 1])
        beam(out, 'steel', [c[0], y, c[2]], [x, ARM[1], z], 0.3, 0.3, col.lattice);
  }
}

/** Microwave drum dishes on the outer face of the lower decks. */
function dishes(out) {
  for (const [[y0, y1], radius] of [
    [DECKS[0], 1.3],
    [DECKS[1], 1.2],
    [DECKS[2], 0.9],
  ]) {
    const y = (y0 + y1) / 2 + 0.6;
    for (let i = 0; i < 3; i++) {
      const a = legXZ(i, y0 + 2),
        b = legXZ(i + 1, y0 + 2);
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const outward = normalize([mid[0], 0, mid[1]]);
      for (const t of [0.3, 0.7]) {
        const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        const back = [
          p[0] + outward[0] * (GIRDER_WIDTH / 2),
          y,
          p[1] + outward[2] * (GIRDER_WIDTH / 2),
        ];
        const front = [back[0] + outward[0] * 0.9, y, back[2] + outward[2] * 0.9];
        drum(out, 'steel', back, front, radius, 10, t < 0.5 ? col.dish : col.orange);
      }
    }
  }
}

export function buildSutroTower(out) {
  piers(out);
  legs(out);
  bracing(out);
  decks(out);
  crossarms(out);
  masts(out);
  guys(out);
  dishes(out);
}

/**
 * District level (≤ 4,000 triangles). Derived levels simplify positions only, which merged each
 * leg's paint bands into one color; this one keeps the master's banded legs, clad decks, piers and
 * bracing, draws the open trusses with half the diagonals and the masts as solid prisms, and drops
 * the guys and dishes.
 */
export function buildSutroTowerDistrict(out) {
  piers(out);
  legs(out);
  bracing(out);
  decks(out, 9);
  crossarms(out, 8.5);
  masts(out, { lattice: false });
}

/**
 * Skyline level (≤ 1,000 triangles, one palette material): the banded hourglass legs, the decks
 * and the crossarm "#" as solid bands, and the masts with their orange tops.
 */
export function buildSutroTowerSkyline(out) {
  legs(out, 4);
  for (const [y0, y1] of DECKS) {
    const y = (y0 + y1) / 2;
    for (let i = 0; i < 3; i++) {
      const [ax, az] = legXZ(i, y),
        [bx, bz] = legXZ(i + 1, y);
      beam(out, 'paint', [ax, y, az], [bx, y, bz], 2.4, y1 - y0, bandColor(y));
    }
  }
  for (let i = 0; i < 3; i++) {
    const [a, b] = armEnds(i);
    const y = (ARM[0] + ARM[1]) / 2;
    beam(out, 'paint', [a[0], y, a[1]], [b[0], y, b[1]], 2.4, ARM[1] - ARM[0] - 1, col.truss);
  }
  for (const phi of LEGS) {
    const c = legPoint(phi, Y_DECK_TOP);
    stack(
      out,
      'paint',
      [ring([c[0], Y_DECK_TOP, c[2]], 1.4, 3, phi), ring([c[0], Y_RADOME, c[2]], 1.4, 3, phi)],
      [col.lattice],
      { top: false },
    );
    stack(
      out,
      'paint',
      [ring([c[0], Y_RADOME, c[2]], 1.2, 6), ring([c[0], Y_MAST_TOP, c[2]], 1.2, 6)],
      [col.orange],
      { bottom: true },
    );
  }
}
