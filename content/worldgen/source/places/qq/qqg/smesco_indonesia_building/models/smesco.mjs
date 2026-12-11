/** SMESCO's silver crown, circular glazing and suspended forecourt canopy. */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  extrude,
  lathe,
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

const crownPanels = ['d9dbd8', 'd1d4d3', 'd8dbdc', 'cbd1d1'].map(rgb);
const facadeGlass = ['245170', '2f5b7a', '2d597a', '355f7d'].map(rgb);
const doors = rgb('244354');
const silver = rgb('bcc3c5');
const seam = rgb('909a9f');
const louverBacking = rgb('555d60');
const concrete = rgb('a9a89c');
const stair = rgb('777977');
const tau = Math.PI * 2;
const spring = 15.6;
const facadeRadiusX = 27.2;
const facadeRadiusZ = 26.3;
const detail = {
  skyline: { segments: 16, rings: 5, arc: 10, curtainRows: 2, cables: false, seams: false },
  district: { segments: 24, rings: 7, arc: 16, curtainRows: 3, cables: true, seams: false },
  street: { segments: 36, rings: 10, arc: 24, curtainRows: 6, cables: true, seams: true },
  closeup: { segments: 48, rings: 15, arc: 32, curtainRows: 8, cables: true, seams: true },
};
const foundationDepth = 8;

function polar(angle, y, radiusX, radiusZ) {
  return [radiusX * Math.sin(angle), y, radiusZ * Math.cos(angle)];
}

function quad(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}

function crown(out, { segments, rings, seams }) {
  const point = (ring, step, lift = 0) => {
    const latitude = (ring / rings) * (Math.PI / 2);
    const drift = 1.6 * Math.sin(latitude);
    const a = ((step + (ring % 2) / 2) / segments) * tau;
    const [x, y, z] = polar(
      a,
      spring + 15.4 * Math.sin(latitude) + lift,
      25.3 * Math.cos(latitude),
      24.6 * Math.cos(latitude),
    );
    return [x + drift, y, z - drift * 0.33];
  };
  for (let ring = 0; ring < rings; ring++) {
    for (let step = 0; step < segments; step++) {
      const a = point(ring, step);
      const b = point(ring, step + 1);
      const c = point(ring + 1, step + 1);
      const d = point(ring + 1, step);
      const tint = crownPanels[(step + 3 * ring) % crownPanels.length];
      if (ring === rings - 1) {
        tri(out, 'roof', a, b, d, tint);
        continue;
      }
      if (ring % 2 === 0) {
        tri(out, 'roof', a, b, d, tint);
        tri(out, 'roof', b, c, d, tint);
      } else {
        quad(out, 'roof', a, b, c, d, tint);
      }
      if (!seams) continue;
      const p0 = point(ring, step, 0.02);
      const p1 = point(ring, step + 1, 0.02);
      const q0 = point(ring + 1, step, 0.02);
      const q1 = point(ring + 1, step + 1, 0.02);
      beam(out, 'lattice', p0, q0, 0.045, 0.032, seam);
      if (ring % 2 === 0) beam(out, 'lattice', p1, q0, 0.045, 0.032, seam);
      else beam(out, 'lattice', p0, q1, 0.045, 0.032, seam);
    }
  }
}

function circularFacade(out, { segments, curtainRows, seams }) {
  lathe(
    out,
    'ground',
    [0, 0],
    [
      [-foundationDepth, 26.7, 25.8],
      [0.57, 28.1, 27.2],
    ],
    segments,
    concrete,
  );
  lathe(
    out,
    'wall',
    [0, 0],
    [
      [0.57, facadeRadiusX, facadeRadiusZ],
      [4.45, facadeRadiusX, facadeRadiusZ],
    ],
    segments,
    concrete,
    { capTop: false },
  );
  for (let step = 0; step < segments; step++) {
    const from = (step / segments) * tau;
    const to = ((step + 1) / segments) * tau;
    for (let row = 0; row < curtainRows; row++) {
      const lo = 4.45 + (7.2 * row) / curtainRows;
      const hi = 4.45 + (7.2 * (row + 1)) / curtainRows;
      const point = (angle, y) => polar(angle, y, facadeRadiusX, facadeRadiusZ);
      quad(
        out,
        'glass',
        point(from, lo),
        point(to, lo),
        point(to, hi),
        point(from, hi),
        facadeGlass[(step + row * 2) % facadeGlass.length],
      );
      if (seams && row > 0) {
        beam(
          out,
          'lattice',
          polar(from, lo, facadeRadiusX + 0.055, facadeRadiusZ + 0.055),
          polar(to, lo, facadeRadiusX + 0.055, facadeRadiusZ + 0.055),
          0.062,
          0.058,
          seam,
        );
      }
    }
    if (seams) {
      const point = (y) => polar(from, y, facadeRadiusX + 0.06, facadeRadiusZ + 0.06);
      beam(out, 'lattice', point(4.45), point(11.65), 0.083, 0.069, seam);
    }
  }
  lathe(
    out,
    'lattice',
    [0, 0],
    [
      [11.65, 27.2, 26.3],
      [15.6, 25.3, 24.6],
    ],
    segments,
    louverBacking,
    { capTop: false },
  );
  for (const y of [11.75, 12.43, 13.13, 13.83, 14.53, 15.23]) {
    const rx = 27.35 - ((y - 11.65) / 3.95) * 1.9;
    const rz = rx - 0.85;
    lathe(
      out,
      'lattice',
      [0, 0],
      [
        [y, rx, rz],
        [y + 0.27, rx - 0.09, rz - 0.09],
      ],
      segments,
      silver,
      { capTop: false },
    );
  }
}

function frontArc(out, { arc, cables, seams }) {
  const start = -1.34;
  const end = 1.03;
  const angle = (i) => start + ((end - start) * i) / arc;
  const at = (a, y, rx) => polar(a, y, rx, rx - 0.85);
  for (let i = 0; i < arc; i++) {
    const a = angle(i);
    const b = angle(i + 1);
    for (const [rise, radius] of [
      [0.17, 31.2],
      [0.34, 30.7],
      [0.57, 30.2],
    ]) {
      const begin = rise === 0.17 ? 0 : rise - (rise === 0.57 ? 0.23 : 0.17);
      quad(
        out,
        'ground',
        at(a, begin, radius),
        at(b, begin, radius),
        at(b, rise, radius),
        at(a, rise, radius),
        stair,
      );
      quad(
        out,
        'ground',
        at(a, rise, 27.12),
        at(a, rise, radius),
        at(b, rise, radius),
        at(b, rise, 27.12),
        stair,
      );
    }
    quad(
      out,
      'glass',
      at(a, 0.57, 27.4),
      at(b, 0.57, 27.4),
      at(b, 4.45, 27.4),
      at(a, 4.45, 27.4),
      i % 5 === 0 ? doors : facadeGlass[i % facadeGlass.length],
    );
    quad(
      out,
      'roof',
      at(a, 4.72, 27),
      at(a, 4.4, 34.05),
      at(b, 4.4, 34.05),
      at(b, 4.72, 27),
      silver,
    );
    quad(
      out,
      'wall',
      at(b, 4.4, 27),
      at(b, 4.12, 34.05),
      at(a, 4.12, 34.05),
      at(a, 4.4, 27),
      concrete,
    );
    quad(
      out,
      'lattice',
      at(a, 4.12, 34.05),
      at(b, 4.12, 34.05),
      at(b, 4.4, 34.05),
      at(a, 4.4, 34.05),
      silver,
    );
    if (seams) {
      beam(out, 'lattice', at(a, 0.58, 27.46), at(a, 4.42, 27.46), 0.11, 0.1, silver);
      beam(out, 'lattice', at(a, 4.35, 27.34), at(a, 4.08, 34.02), 0.17, 0.12, seam);
    }
  }
  for (const a of [-1.19, -0.77, -0.35, 0.07, 0.49, 0.91]) {
    const [x, , z] = at(a, 0, 28.1);
    lathe(
      out,
      'lattice',
      [x, z],
      [
        [0.57, 0.57, 0.57],
        [12.85, 0.57, 0.57],
        [12.85, 0.36, 0.36],
        [16.65, 0.36, 0.36],
      ],
      seams ? 10 : 5,
      silver,
    );
    if (!cables) continue;
    for (const sign of [-1, 1]) {
      beam(
        out,
        'lattice',
        at(a, 8.38, 28.67),
        at(a + sign * 0.13, 4.46, 33.82),
        0.076,
        0.076,
        silver,
      );
    }
  }
}

function serviceWing(out, { seams }) {
  const stage = [
    [14, -27],
    [29, -34],
    [38, -19],
    [45, 9],
    [43, 15],
    [27, 13],
    [22, -6],
  ];
  extrude(out, 'wall', stage, -foundationDepth, 8.7, concrete, { top: false });
  for (let i = 0; i < stage.length; i++) {
    const [x0, z0] = stage[i];
    const [x1, z1] = stage[(i + 1) % stage.length];
    tri(out, 'roof', [32, 8.7, -9], [x1, 8.7, z1], [x0, 8.7, z0], silver);
  }
  // The west elevation has an exposed raking rib carried down to the low wing.
  const spine = [
    [44, 9.1, 12],
    [39, 16.9, 10],
    [30, 24.3, 7],
    [17, 28.4, 4],
    [5, 30.5, 1],
  ];
  beamPath(out, 'roof', spine, 1.7, 0.72, silver);
  if (seams) {
    beamPath(
      out,
      'lattice',
      [
        [41, 8.71, -12],
        [31, 17.4, -8],
        [21, 24.5, -2],
        [12, 27.4, 1],
      ],
      0.48,
      0.41,
      silver,
    );
  }
}

function build(out, tier) {
  const options = detail[tier];
  crown(out, options);
  circularFacade(out, options);
  frontArc(out, options);
  serviceWing(out, options);
}

export const buildSkyline = (out) => build(out, 'skyline');
export const buildDistrict = (out) => build(out, 'district');
export const buildStreet = (out) => build(out, 'street');
export const buildCloseup = (out) => build(out, 'closeup');
