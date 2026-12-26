/**
 * SMESCO's hall: a glazed drum, a silver lattice globe and the grey crescent that climbs over it.
 *
 * Heights and radii come from one camera fit to two Commons photographs (Medelam 2024, Nur Cholis
 * 2010), scaled by the 34.9 m radius of the mapped canopy edge; see reference-rights/open-review.md.
 * Angles run from +Z (the forecourt) toward +X (the west wing).
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.73, metallic: 0.16 },
  lattice: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.2 },
  wall: { slot: 'wall', graph: 'concrete_panel', roughness: 0.87, metallic: 0 },
  ground: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.9, metallic: 0 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.31, metallic: 0.16 },
};

const globePanels = ['c9ced1', 'c1c7ca', 'cdd1d3', 'bbc2c6'].map(rgb);
const glazing = ['245170', '2f5b7a', '2d597a', '355f7d'].map(rgb);
const darkGlazing = ['1f3d52', '24465c', '213f55', '294b61'].map(rgb);
const doors = rgb('16252f');
const silver = rgb('bcc3c5');
const band = rgb('d3d7d8');
const seam = rgb('626c72');
const joint = rgb('7f888c');
const louverShade = rgb('3f474b');
const crescentGrey = rgb('a6acae');
const soffit = rgb('aaa79f');
const concrete = rgb('a9a89c');
const steps = rgb('4b4d4e');

const tau = Math.PI * 2;
const rad = Math.PI / 180;
const foundation = -8;
const drum = 25;
const columnRing = 26.4;
const canopyEdge = 34.7;
const canopyFrom = -91 * rad;
const canopyTo = 66 * rad;
/** Sill, canopy underside and top, then the head of the glass, of the white band and of the louvers. */
const sill = 0.75;
const deck = [8.4, 9.1];
const glassHead = 20.6;
const bandHead = 21.9;
const louverHead = 25.5;
const globe = { radius: 21.6, center: 28.4 };
/** Mapped west wall of the hall slice, from its northwest tip to the south. */
const westWall = [
  [40.9, 16.1],
  [37.4, -7.2],
  [35.2, -21.4],
  [33.8, -28.2],
];
const shoulder = 14;
const crescentTop = 52.4;

const detail = {
  skyline: { segments: 16, rings: 5, arc: 8, rows: 1, columnSides: 4, climb: 5 },
  district: { segments: 32, rings: 10, arc: 16, rows: 3, columnSides: 6, climb: 8, cables: true },
  street: {
    segments: 48,
    rings: 22,
    arc: 24,
    rows: 6,
    columnSides: 10,
    climb: 12,
    cables: true,
    seams: true,
  },
  closeup: {
    segments: 72,
    rings: 34,
    arc: 36,
    rows: 8,
    columnSides: 16,
    climb: 20,
    cables: true,
    seams: true,
  },
};

const polar = (angle, y, radius) => [radius * Math.sin(angle), y, radius * Math.cos(angle)];

/** Two crossing families of seams, as even diamonds that shrink toward a plain cap at the crown. */
function globeShell(out, { segments, rings, seams }) {
  const start = Math.asin((louverHead - 0.3 - globe.center) / globe.radius);
  const end = 74 * rad;
  const stretch = (latitude) => Math.log(Math.tan(Math.PI / 4 + latitude / 2));
  const from = stretch(start);
  const latitudeAt = (ring) =>
    2 * Math.atan(Math.exp(from + ((stretch(end) - from) * ring) / rings)) - Math.PI / 2;
  const point = (ring, step, lift = 0) => {
    const latitude = latitudeAt(ring);
    const radius = globe.radius + lift;
    return polar(
      ((step + (ring % 2) / 2) / segments) * tau,
      globe.center + radius * Math.sin(latitude),
      radius * Math.cos(latitude),
    );
  };
  // A flat strip along a seam, clear of the panels by five centimeters.
  const strip = (ring, a, b) => {
    const p = point(ring, a, 0.05);
    const q = point(ring + 1, b, 0.05);
    const next = point(ring, a + 0.09, 0.05);
    const last = point(ring + 1, b + 0.09, 0.05);
    quad4(out, 'lattice', p, next, last, q, seam);
  };
  for (let ring = 0; ring < rings; ring++) {
    const shift = ring % 2;
    for (let step = 0; step < segments; step++) {
      const tint = globePanels[(step * 3 + ring) % globePanels.length];
      const upper = globePanels[(step * 3 + ring + 2) % globePanels.length];
      const a = point(ring, step);
      const b = point(ring, step + 1);
      const over = point(ring + 1, step + shift);
      tri(out, 'roof', a, b, over, tint);
      tri(out, 'roof', b, point(ring + 1, step + shift + 1), over, upper);
      if (!seams) continue;
      strip(ring, step, step + shift);
      strip(ring, step + 1, step + shift);
    }
  }
  const crown = [0, globe.center + globe.radius, 0];
  for (let step = 0; step < segments; step++)
    tri(out, 'roof', point(rings, step), point(rings, step + 1), crown, globePanels[0]);
}

function drumWall(out, { segments, rows, seams }) {
  const turn = (step) => (step / segments) * tau;
  lathe(
    out,
    'ground',
    [0, 0],
    [
      [foundation, drum + 0.2, drum + 0.2],
      [sill, drum + 0.2, drum + 0.2],
    ],
    segments,
    concrete,
  );
  const pane = (step, y0, y1, color) =>
    quad4(
      out,
      'glass',
      polar(turn(step), y0, drum),
      polar(turn(step + 1), y0, drum),
      polar(turn(step + 1), y1, drum),
      polar(turn(step), y1, drum),
      color,
    );
  const lowRows = Math.max(1, Math.round(rows / 2));
  for (let step = 0; step < segments; step++) {
    for (let row = 0; row < lowRows; row++)
      pane(
        step,
        sill + ((deck[0] - sill) * row) / lowRows,
        sill + ((deck[0] - sill) * (row + 1)) / lowRows,
        darkGlazing[(step + row * 2) % 4],
      );
    for (let row = 0; row < rows; row++)
      pane(
        step,
        deck[0] + ((glassHead - deck[0]) * row) / rows,
        deck[0] + ((glassHead - deck[0]) * (row + 1)) / rows,
        glazing[(step + row * 2) % 4],
      );
    if (!seams) continue;
    for (let row = 1; row < rows; row++) {
      const y = deck[0] + ((glassHead - deck[0]) * row) / rows;
      beam(
        out,
        'lattice',
        polar(turn(step), y, drum + 0.05),
        polar(turn(step + 1), y, drum + 0.05),
        0.12,
        0.1,
        joint,
      );
    }
    beam(
      out,
      'lattice',
      polar(turn(step), sill, drum + 0.05),
      polar(turn(step), glassHead, drum + 0.05),
      0.1,
      0.1,
      joint,
    );
  }
  // White band, shaded cone behind the louvers, then the ledge that meets the globe.
  const ring = (layers, color, slot = 'lattice') =>
    lathe(
      out,
      slot,
      [0, 0],
      layers.map(([y, r]) => [y, r, r]),
      segments,
      color,
      { capTop: false },
    );
  ring(
    [
      [glassHead, drum],
      [glassHead, drum + 0.35],
      [bandHead, drum + 0.35],
    ],
    band,
  );
  if (segments <= 16) {
    ring(
      [
        [bandHead, drum + 0.35],
        [louverHead, 24.7],
        [louverHead, 20.9],
      ],
      silver,
    );
    return;
  }
  ring(
    [
      [bandHead, drum + 0.35],
      [bandHead, 24.4],
      [louverHead - 0.2, 24.1],
      [louverHead - 0.2, 20.9],
    ],
    louverShade,
  );
  const blades = segments <= 32 ? 3 : 6;
  const pitch = (louverHead - bandHead) / blades;
  for (let blade = 0; blade < blades; blade++) {
    const y = bandHead + pitch * (blade + 0.38);
    const r = drum + 0.25 - blade * (0.6 / blades);
    ring(
      [
        [y, 24],
        [y, r],
        [y + pitch * 0.62, r],
        [y + pitch * 0.62, 24],
      ],
      silver,
    );
  }
}

function forecourt(out, { arc, cables, seams, columnSides }) {
  const at = (i, y, r) => polar(canopyFrom + ((canopyTo - canopyFrom) * i) / arc, y, r);
  const treads = [
    [0, sill / 3, 31.2],
    [sill / 3, (sill * 2) / 3, 30.6],
    [(sill * 2) / 3, sill, 30],
  ];
  for (let i = 0; i < arc; i++) {
    for (const [index, [lo, hi, r]] of treads.entries()) {
      const inner = treads[index + 1]?.[2] ?? drum;
      quad4(out, 'ground', at(i, lo, r), at(i + 1, lo, r), at(i + 1, hi, r), at(i, hi, r), steps);
      quad4(
        out,
        'ground',
        at(i, hi, r),
        at(i + 1, hi, r),
        at(i + 1, hi, inner),
        at(i, hi, inner),
        steps,
      );
    }
    // The canopy: a thin round plate with a rounded silver lip.
    const plate = [
      [deck[1], drum],
      [deck[1], canopyEdge - 0.5],
      [deck[1] - 0.25, canopyEdge],
      [deck[0] + 0.2, canopyEdge],
      [deck[0], canopyEdge - 0.6],
      [deck[0], drum],
    ];
    for (let k = 0; k + 1 < plate.length; k++) {
      const [y0, r0] = plate[k];
      const [y1, r1] = plate[k + 1];
      const under = k === 4;
      quad4(
        out,
        under ? 'wall' : 'roof',
        at(i, y1, r1),
        at(i + 1, y1, r1),
        at(i + 1, y0, r0),
        at(i, y0, r0),
        under ? soffit : silver,
      );
    }
    if (seams && i % 2 === 0)
      beam(
        out,
        'wall',
        at(i, deck[0] - 0.12, drum + 0.1),
        at(i, deck[0] + 0.02, canopyEdge - 0.7),
        0.5,
        0.3,
        soffit,
      );
  }
  for (const i of [0, arc]) {
    const [a, b, c, d] = [
      at(i, deck[0], drum),
      at(i, deck[0], canopyEdge - 0.6),
      at(i, deck[1], canopyEdge - 0.5),
      at(i, deck[1], drum),
    ];
    if (i) quad4(out, 'roof', b, a, d, c, silver);
    else quad4(out, 'roof', a, b, c, d, silver);
    const [e, f, g, h] = [
      at(i, foundation, drum),
      at(i, foundation, 31.2),
      at(i, sill / 3, 31.2),
      at(i, sill / 3, drum),
    ];
    if (i) quad4(out, 'ground', f, e, h, g, steps);
    else quad4(out, 'ground', e, f, g, h, steps);
  }
  for (let i = 0; i < arc; i++)
    quad4(
      out,
      'ground',
      at(i, foundation, 31.2),
      at(i + 1, foundation, 31.2),
      at(i + 1, 0, 31.2),
      at(i, 0, 31.2),
      steps,
    );
  // Round columns every 30 degrees: concrete below the canopy, silver sleeves above, thin masts on top.
  for (let bay = 0; bay < 7; bay++) {
    const a = (-105 + 30 * bay) * rad;
    const [x, , z] = polar(a, 0, columnRing);
    if (a > canopyFrom && a < canopyTo)
      lathe(
        out,
        'wall',
        [x, z],
        [
          [sill, 0.8, 0.8],
          [deck[0], 0.8, 0.8],
        ],
        columnSides,
        concrete,
        { capTop: false },
      );
    lathe(
      out,
      'lattice',
      [x, z],
      [
        [deck[1], 0.85, 0.85],
        [22.2, 0.85, 0.85],
        [22.2, 0.34, 0.34],
        [27.1, 0.34, 0.34],
      ],
      columnSides,
      silver,
    );
    if (!cables || a < canopyFrom || a > canopyTo) continue;
    for (const [spread, reach] of [
      [-0.2, 33.4],
      [-0.07, 33.8],
      [0.07, 33.8],
      [0.2, 33.4],
    ])
      if (a + spread < canopyTo)
        beam(
          out,
          'lattice',
          polar(a, 15.6, columnRing + 0.8),
          polar(a + spread, deck[1] - 0.05, reach),
          0.14,
          0.14,
          silver,
        );
  }
  // Portals: the two mapped entrances and the one the 2024 photograph shows in the next bay east.
  if (!cables) return;
  for (const a of [-60 * rad, -30 * rad, 30 * rad]) {
    const out1 = [Math.sin(a), Math.cos(a)];
    const side = [out1[1], -out1[0]];
    const box = (u0, u1, d0, d1) =>
      [
        [u0, d0],
        [u1, d0],
        [u1, d1],
        [u0, d1],
      ].map(([u, d]) => [out1[0] * d + side[0] * u, out1[1] * d + side[1] * u]);
    extrude(out, 'glass', box(-3.4, 3.4, drum - 0.6, drum + 0.55), sill, 3.75, doors);
    for (const u of [-3.65, 3.4])
      extrude(out, 'lattice', box(u, u + 0.25, drum - 0.6, drum + 0.8), sill, 3.75, band);
    extrude(out, 'lattice', box(-3.65, 3.65, drum - 0.6, drum + 0.8), 3.79, 4.15, band, {
      bottom: true,
    });
  }
}

/** The crescent: quarter arcs from the mapped west wall to one point above the crown. */
function crescent(out, { climb, seams }) {
  const [tipX, tipZ] = westWall[0];
  const reach = Math.hypot(tipX, tipZ);
  const peak = [(-3 * tipX) / reach, crescentTop, (-3 * tipZ) / reach];
  const rib = ([x, z], t) => {
    const run = Math.cos((t * Math.PI) / 2);
    return [
      peak[0] + (x - peak[0]) * run,
      shoulder + (crescentTop - shoulder) * Math.sin((t * Math.PI) / 2),
      peak[2] + (z - peak[2]) * run,
    ];
  };
  for (let i = 0; i + 1 < westWall.length; i++) {
    const [a, b] = [westWall[i], westWall[i + 1]];
    quad4(
      out,
      'wall',
      [b[0], foundation, b[1]],
      [a[0], foundation, a[1]],
      [a[0], shoulder, a[1]],
      [b[0], shoulder, b[1]],
      concrete,
    );
    for (let k = 0; k < climb; k++) {
      const [p, q, r, s] = [
        rib(b, k / climb),
        rib(a, k / climb),
        rib(a, (k + 1) / climb),
        rib(b, (k + 1) / climb),
      ];
      tri(out, 'roof', p, q, r, crescentGrey);
      if (k + 1 < climb) tri(out, 'roof', p, r, s, crescentGrey);
    }
  }
  // Flat faces at both ends, from the arc down to the globe and the drum.
  const inside = (y) => {
    if (y <= louverHead) return drum - 0.6;
    const h = y - globe.center;
    return h < globe.radius ? Math.max(0, Math.sqrt(globe.radius ** 2 - h * h) - 0.6) : 0;
  };
  for (const [index, end] of [westWall[0], westWall.at(-1)].entries()) {
    const long = Math.hypot(...end);
    const near = (y) => [(end[0] / long) * inside(y), y, (end[1] / long) * inside(y)];
    const face = (a, b, c, d, slot, color) => {
      if (index) quad4(out, slot, b, a, d, c, color);
      else quad4(out, slot, a, b, c, d, color);
    };
    face(
      near(foundation),
      [end[0], foundation, end[1]],
      [end[0], shoulder, end[1]],
      near(shoulder),
      'wall',
      concrete,
    );
    for (let k = 0; k < climb; k++) {
      const [lo, hi] = [rib(end, k / climb), rib(end, (k + 1) / climb)];
      if (k + 1 < climb) face(near(lo[1]), lo, hi, near(hi[1]), 'roof', crescentGrey);
      else if (index) tri(out, 'roof', lo, near(lo[1]), hi, crescentGrey);
      else tri(out, 'roof', near(lo[1]), lo, hi, crescentGrey);
      if (!seams || k % 2 || index || k + 1 >= climb) continue;
      const lift = [-end[1] / long, end[0] / long].map((v) => v * 0.04);
      const raise = ([x, y, z]) => [x + lift[0], y, z + lift[1]];
      beam(out, 'lattice', raise(near(lo[1] + 0.01)), raise(lo), 0.09, 0.09, joint);
    }
  }
}

/** The mapped ground behind the drum, a plain block at canopy height: no open photograph shows it. */
function rearBlock(out) {
  extrude(
    out,
    'wall',
    [
      [33.8, -28.2],
      [29.2, -44.2],
      [18.4, -40.7],
      [9.6, -37.3],
      [-1, -34.6],
      [-14.3, -31.5],
      [-8, -20],
      [0, -20],
      [20, -18.4],
    ],
    foundation,
    deck[1] - 0.3,
    concrete,
    { topSlot: 'roof', topColor: silver },
  );
}

/** The end of the glazed promenade, whose roof meets the drum at the head of its glass. */
function promenadeEnd(out, { rows }) {
  const ring = [
    [-14.5, -31.3],
    [-8.2, -20],
    [-20, -5],
    [-24.4, -3.8],
    [-34.1, -2],
  ];
  const floors = Math.max(1, Math.round(rows / 2));
  extrude(out, 'ground', ring, foundation, sill, concrete, { top: false });
  for (let floor = 0; floor < floors; floor++) {
    const y = (k) => sill + ((glassHead - 0.7 - sill) * k) / floors;
    extrude(out, 'glass', ring, y(floor), y(floor + 1), glazing[floor % 4], { top: false });
  }
  extrude(out, 'roof', ring, glassHead - 0.7, glassHead + 0.4, band);
}

const build = (tier) =>
  outward((out) => {
    const options = detail[tier];
    globeShell(out, options);
    drumWall(out, options);
    forecourt(out, options);
    crescent(out, options);
    rearBlock(out);
    promenadeEnd(out, options);
  });

export const buildSkyline = build('skyline');
export const buildDistrict = build('district');
export const buildStreet = build('street');
export const buildCloseup = build('closeup');
