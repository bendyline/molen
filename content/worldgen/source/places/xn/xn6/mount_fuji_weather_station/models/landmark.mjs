import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from '../station-plan.json' with { type: 'json' };

export const surfaces = {
  grate: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.72 },
  glazing: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.45 },
  panel: { slot: 'wall', graph: 'metal_standing_seam', roughness: 0.86 },
  base: { slot: 'foundation', graph: 'stone_basalt_raw', roughness: 0.98 },
  deck: { slot: 'roof', graph: 'concrete_plain', roughness: 0.91 },
};
const rust = rgb('8b5b50');
const lightRust = rgb('9f6e5d');
const darkRust = rgb('6c5049');
const silver = rgb('a5a8ab');
const aluminum = rgb('c1c7c7');
const rim = rgb('58575a');
const darkSteel = rgb('555650');
const coal = rgb('484751');
const footing = rgb('685b57');
const pane = rgb('576b74');
const solar = rgb('365a7d');
const sensor = rgb('e2ded4');

const footprint = fit.buildings.find(({ osmWay }) => osmWay === 146162672).ring;
const a = footprint[0],
  b = footprint[1];
const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
const X = [(b[0] - a[0]) / width, (b[1] - a[1]) / width];
const Z = [-X[1], X[0]];
const P = (x, y, z) => [a[0] + x * X[0] + z * Z[0], y, a[1] + x * X[1] + z * Z[1]];
const F = { P };
const box = (out, slot, lo, hi, tint) =>
  fbox(out, slot, F, lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], tint, { bottom: true });

function lowBuildings(out, detail) {
  for (const { osmWay, ring, stockVertexElevations } of fit.buildings) {
    if (osmWay === 146162672) continue;
    const elevations = stockVertexElevations.map((y) => y - fit.datum);
    const floor = Math.max(...elevations) - (osmWay === 146162664 ? 0.75 : 1.1);
    const roof = floor + (osmWay === 146162664 ? 2.65 : 2.15);
    const points = ring.toReversed();
    loft(
      out,
      'base',
      [Math.min(...elevations) - 0.32, floor].map((y) => points.map(([x, z]) => [x, y, z])),
      footing,
    );
    loft(
      out,
      'panel',
      [floor, roof].map((y) => points.map(([x, z]) => [x, y, z])),
      osmWay === 146162664 ? silver : darkRust,
    );
    loft(
      out,
      'deck',
      [roof, roof + 0.12].map((y) => points.map(([x, z]) => [x, y, z])),
      coal,
    );
    if (detail === 0) continue;
    const side = wallFace(points[1], points[2]);
    fbox(out, 'grate', side, 0.45, 1.6, floor + 0.03, floor + 2.02, 0.01, 0.09, aluminum);
    fbox(out, 'panel', side, 0.54, 1.51, floor + 0.12, floor + 1.92, 0.087, 0.11, darkSteel);
    if (detail < 2) continue;
    for (let x = 0.22; x < side.length - 0.19; x += 0.3) {
      if (x > 0.41 && x < 1.64) continue;
      fbox(out, 'panel', side, x, x + 0.018, floor + 0.06, roof - 0.04, 0.008, 0.034, aluminum);
    }
  }
}

function accessLinks(out, detail) {
  // The mapped footprints are separate. The operator's exterior plan shows the narrow links.
  const links = [
    { start: [-8.95, -11.1], end: [-3.57, -2.0], floor: 1.73, length: 2.55, roof: 4.3 },
    { start: [-10.25, -22.8], end: [-10.25, -20.1], floor: -1.53, length: 2.13, roof: 0.58 },
  ];
  for (const { start, end, floor, length, roof } of links) {
    const along = [end[0] - start[0], end[1] - start[1]];
    const F = facade(start, along);
    const span = Math.hypot(...along);
    const half = length / 2;
    fbox(out, 'panel', F, 0, span, floor, roof, -half, half, darkRust, { bottom: true });
    fbox(out, 'deck', F, 0.05, span - 0.04, roof, roof + 0.1, -half - 0.04, half + 0.04, coal);
    if (detail === 0 || span < 4) continue;
    const [u, U] = [3.06, 4.27];
    fbox(out, 'grate', F, u, U, floor + 1.07, floor + 1.89, half, half + 0.047, aluminum);
    fbox(
      out,
      'glazing',
      F,
      u + 0.082,
      U - 0.082,
      floor + 1.145,
      floor + 1.815,
      half + 0.04,
      half + 0.068,
      pane,
    );
  }
}

function laboratory(out, section, detail) {
  const { u, U, v, V, bottom, floor, top, barrel, tint } = section;
  box(out, 'base', [u, bottom, v], [U, floor + 0.02, V], footing);
  box(out, 'panel', [u, floor, v], [U, top - 0.01, V], tint);
  if (barrel) {
    const segments = detail >= 2 ? 12 : 6;
    const profile = Array.from({ length: segments + 1 }, (_, index) => {
      const offset = index / segments;
      return [u + (U - u) * offset, top + 0.94 * Math.sin(Math.PI * offset)];
    });
    loft(
      out,
      'panel',
      [V, v].map((z) => profile.map(([x, y]) => P(x, y, z))),
      silver,
    );
    if (detail >= 2)
      for (const [index, [x, y]] of profile.entries()) {
        if (!index || index === segments) continue;
        beam(out, 'panel', P(x, y + 0.017, v), P(x, y + 0.017, V), 0.035, 0.035, aluminum);
      }
  } else {
    box(out, 'deck', [u - 0.08, top - 0.04, v - 0.06], [U + 0.08, top + 0.145, V + 0.06], coal);
  }
  if (detail === 0) return;
  for (let z = v + 1.15; z + 0.86 < V - 0.4; z += 1.96) {
    box(out, 'grate', [U - 0.012, top - 1.53, z], [U + 0.046, top - 0.71, z + 0.87], aluminum);
    box(out, 'glazing', [U + 0.044, top - 1.4, z + 0.08], [U + 0.065, top - 0.8, z + 0.78], coal);
    if (detail >= 2)
      box(
        out,
        'grate',
        [U + 0.063, top - 1.409, z + 0.425],
        [U + 0.078, top - 0.79, z + 0.472],
        darkSteel,
      );
  }
  if (detail < 2) return;
  for (let z = v + 0.29; z < V - 0.16; z += detail === 3 ? 0.34 : 0.69) {
    box(out, 'panel', [u - 0.024, floor + 0.02, z], [u - 0.002, top - 0.05, z + 0.024], silver);
  }
}

function radarTower(out, detail) {
  const cx = width * 0.5,
    cz = 5.28,
    faces = detail === 0 ? 12 : 16;
  const point = (radius, y, angle) =>
    P(cx + radius * Math.cos(angle), y, cz - radius * Math.sin(angle));
  const at = (radius, y, index) => point(radius, y, (Math.PI * (index + 0.5) * 2) / faces);
  const rings = (values) =>
    values.map(([radius, y]) => Array.from({ length: faces }, (_, i) => at(radius, y, i)));
  const [lower, upper] = rings([
    [4.48, 1.92],
    [4.5, 7.43],
  ]);
  const copperSheets = [rust, rust, lightRust, rust, darkRust, rust];
  for (let i = 0; i < faces; i++) {
    const j = (i + 1) % faces;
    quad4(
      out,
      'panel',
      lower[i],
      lower[j],
      upper[j],
      upper[i],
      copperSheets[i % copperSheets.length],
    );
  }
  loft(
    out,
    'deck',
    rings([
      [4.5, 7.41],
      [4.58, 7.68],
    ]),
    aluminum,
  );
  loft(
    out,
    'panel',
    rings([
      [4.58, 7.67],
      [4.51, 8.64],
    ]),
    rim,
  );
  const lip = rings([
    [4.51, 8.64],
    [4.57, 8.71],
  ]);
  loft(out, 'deck', lip, coal);
  if (detail === 0) return;
  for (let i = 0; i < faces; i++) {
    beam(out, 'panel', at(4.49, 2.24, i), at(4.517, 7.39, i), 0.045, 0.042, darkRust);
    if (i % 4 === 1) {
      const a0 = (Math.PI * (i + 0.82) * 2) / faces;
      const a1 = (Math.PI * (i + 1.13) * 2) / faces;
      quad4(
        out,
        'grate',
        point(4.457, 5.18, a0),
        point(4.457, 5.18, a1),
        point(4.457, 5.96, a1),
        point(4.457, 5.96, a0),
        silver,
      );
      quad4(
        out,
        'glazing',
        point(4.465, 5.3, a0 + 0.009),
        point(4.465, 5.3, a1 - 0.009),
        point(4.465, 5.86, a1 - 0.009),
        point(4.465, 5.86, a0 + 0.009),
        pane,
      );
    }
    if (detail >= 2) {
      const angle = (Math.PI * (i + 0.99) * 2) / faces;
      beam(
        out,
        'panel',
        point(4.43, 6.98, angle),
        point(4.43, 7.31, angle),
        0.105,
        0.045,
        lightRust,
      );
    }
  }
}

function instrumentation(out, detail) {
  if (detail === 0) return;
  const mast = [6.1, 1.95, 20.1];
  const postHeight = 3.42;
  const corners = [
    [-0.51, -0.4],
    [0.51, -0.4],
    [0.51, 0.4],
    [-0.51, 0.4],
  ];
  for (const [i, [x, z]] of corners.entries()) {
    const next = corners[(i + 1) % corners.length];
    const origin = [mast[0] + x, mast[1], mast[2] + z];
    const top = [origin[0], mast[1] + postHeight, origin[2]];
    beam(out, 'grate', P(...origin), P(...top), 0.08, 0.09, darkSteel);
    for (const height of [0.9, 2.03, 2.82]) {
      const joint = P(top[0], mast[1] + height, top[2]);
      beam(
        out,
        'grate',
        joint,
        P(mast[0] + next[0], mast[1] + height, mast[2] + next[1]),
        0.07,
        0.08,
        darkSteel,
      );
      if (detail >= 2)
        beam(
          out,
          'grate',
          joint,
          P(mast[0] + next[0], mast[1] + height + 0.7, mast[2] + next[1]),
          0.048,
          0.05,
          darkSteel,
        );
    }
  }
  const panel = (u, v, y) => [
    P(u, y, v),
    P(u + 1.18, y + 0.46, v),
    P(u + 1.18, y + 0.46, v - 2.1),
    P(u, y, v - 2.1),
  ];
  for (const v of [15.7, 12.9, 10.1]) {
    const points = panel(6.54, v, 5.41);
    quad4(out, 'glazing', ...points, solar);
    for (const along of [v - 0.17, v - 1.92]) {
      beam(out, 'grate', P(7.68, 4.72, along), P(7.68, 5.87, along), 0.04, 0.04, darkSteel);
      beam(out, 'grate', P(6.58, 5.07, along), P(6.58, 5.44, along), 0.04, 0.04, darkSteel);
    }
    if (detail < 2) continue;
    for (let i = 0; i < points.length; i++)
      beam(out, 'grate', points[i], points[(i + 1) % points.length], 0.043, 0.041, silver);
    for (let gap = 0.27; gap < 2; gap += 0.32)
      beam(out, 'grate', P(6.54, 5.42, v - gap), P(7.72, 5.88, v - gap), 0.012, 0.013, silver);
  }
  for (const [x, z, y] of [
    [4.17, 5.12, 8.72],
    [2.16, 8.5, 8.72],
    [6.4, 33.4, -4.1],
  ]) {
    beam(out, 'grate', P(x, y, z), P(x, y + 0.91, z), 0.063, 0.062, darkSteel);
    box(out, 'grate', [x - 0.12, y + 0.89, z - 0.12], [x + 0.12, y + 1.04, z + 0.12], sensor);
  }
}

const sections = [
  { u: 0.05, U: 8.4, v: 3.15, V: 9.25, bottom: -0.85, floor: 1.53, top: 4.75, tint: darkRust },
  {
    u: 0.04,
    U: 8.43,
    v: 9.24,
    V: 18.48,
    bottom: -4.1,
    floor: -0.9,
    top: 4.56,
    barrel: true,
    tint: silver,
  },
  {
    u: 0.07,
    U: 8.52,
    v: 18.46,
    V: 32.94,
    bottom: -9.52,
    floor: -5.48,
    top: 1.95,
    barrel: true,
    tint: aluminum,
  },
  { u: 0.04, U: 25.77, v: 32.92, V: 41.86, bottom: -13.0, floor: -9.0, top: -4.15, tint: rust },
];

function station(out, detail) {
  lowBuildings(out, detail);
  accessLinks(out, detail);
  for (const section of sections) laboratory(out, section, detail);
  radarTower(out, detail);
  instrumentation(out, detail);
}

export const buildSkyline = (out) => station(out, 0);
export const buildDistrict = (out) => station(out, 1);
export const buildStreet = (out) => station(out, 2);
export const buildCloseup = (out) => station(out, 3);
export const buildMaster = buildCloseup;
