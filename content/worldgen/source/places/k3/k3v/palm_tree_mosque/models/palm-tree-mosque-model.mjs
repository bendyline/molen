/** The converted Cape Georgian house and its lowered Long Street entrance. */
import fs from 'node:fs';
import {
  beamPath,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B as box,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  profile,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const read = (name) =>
  JSON.parse(fs.readFileSync(new URL('../' + name + '.json', import.meta.url)));
const plan = read('plan-controls');
const { outline } = read('map-frame').geometry;
const d = plan.dimensions;
const endZ = outline[0][1];
// Long Street runs along the northwest wall, from outline point 1 to outline point 2.
const [[streetWest, streetWestZ], [streetEast, streetEastZ]] = outline.slice(1, 3);
const center = (streetWest + streetEast) / 2;
const span = streetEast - streetWest;
const streetWall = (x) =>
  streetWestZ + ((streetEastZ - streetWestZ) * (x - streetWest)) / (streetEast - streetWest);
/** Boxes on a wall: x along it, y from its bottom, `out` from the wall to the middle of the box. */
const onWall =
  (out, wall, side) =>
  (slot, x, y, proud, width, height, thickness, tint) =>
    box(out, slot, x, y, wall(x) + side * proud, width, height, thickness, tint);
const colors = Object.fromEntries(
  Object.entries({
    green: '55634f',
    white: 'e4e6df',
    sign: 'dfe8dc',
    signInk: '3f8a6d',
    bars: '8c9290',
    base: 'a39c8b',
    roof: '79776d',
    frame: '4a574b',
    glass: '485453',
    door: '475247',
    dark: '343a34',
    bark: '6d5b47',
    leaf: '4f6650',
    lightLeaf: '607653',
    oldLeaf: '81836a',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const c = colors;
const surfaces = {
  walls: { slot: 'wall', graph: 'plaster_lime', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.96 },
  roofs: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.89, metallic: 0.09 },
  dark: { slot: 'window', localRef: 'palette:#fffffe', roughness: 0.91 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
  soft: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.93, doubleSided: true },
};
const up = [0, 1, 0];

function face(out, slot, points, direction, tint) {
  let normal = normalFor(...points);
  if (normal.reduce((sum, n, i) => sum + n * direction[i], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  if (points.length === 4) quad(out, slot, points, normal, tint);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint,
    );
}

function mass(out, ring, bottom, top, tint, cap = 'roofs') {
  const area = ring.reduce((sum, [x, z], i) => {
    const [nx, nz] = ring[(i + 1) % ring.length];
    return sum + x * nz - nx * z;
  }, 0);
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [nx, nz] = ring[(i + 1) % ring.length];
    face(
      out,
      'walls',
      [
        [x, bottom, z],
        [nx, bottom, nz],
        [nx, top, nz],
        [x, top, z],
      ],
      [(nz - z) * Math.sign(area), 0, (x - nx) * Math.sign(area)],
      tint,
    );
  }
  const idx = earcut(ring.flat());
  for (let i = 0; i < idx.length; i += 3) {
    const corners = idx.slice(i, i + 3).map((j) => ring[j]);
    face(
      out,
      cap,
      corners.map(([x, z]) => [x, top, z]),
      up,
      c.roof,
    );
    face(
      out,
      'stone',
      corners.map(([x, z]) => [x, bottom, z]),
      [0, -1, 0],
      c.base,
    );
  }
}

/** White plaster surround with the low curved head of the Cape windows. */
function surround(out, wall, side, x, bottom, width, height, rise, detail) {
  const half = width / 2;
  const head = detail > 0 && rise > 0;
  const top = bottom + height;
  const ring = [
    [-half, bottom],
    [half, bottom],
    [half, top],
    ...(head
      ? [
          [half * 0.62, top + rise * 0.3],
          [half * 0.34, top + rise],
          [-half * 0.34, top + rise],
          [-half * 0.62, top + rise * 0.3],
        ]
      : []),
    [-half, top],
  ];
  const at = ([u, y], proud) => [x + u, y, wall(x) + side * proud];
  for (let i = 1; i < ring.length - 1; i++)
    face(out, 'walls', [ring[0], ring[i], ring[i + 1]].map((p) => at(p, 0.06)), [0, 0, side], c.white);
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    face(
      out,
      'walls',
      [at(a, -0.04), at(b, -0.04), at(b, 0.06), at(a, 0.06)],
      [b[1] - a[1], a[0] - b[0], 0],
      c.white,
    );
  }
}

function sash(out, wall, side, x, bottom, width, height, rise, detail) {
  const put = onWall(out, wall, side);
  surround(out, wall, side, x, bottom - 0.17, width + 0.46, height + 0.36, rise, detail);
  put('dark', x, bottom, 0.055, width, height, 0.05, c.glass);
  put('stone', x, bottom - 0.2, 0.1, width + 0.5, 0.08, 0.2, c.white);
  if (detail < 1) return;
  put('wood', x, bottom + height * 0.48, 0.095, width, 0.075, 0.06, c.white);
  const bars = detail === 1 ? 1 : 4;
  for (let i = 1; i <= bars; i++)
    put(
      'wood',
      x + width * (i / (bars + 1) - 0.5),
      bottom + 0.02,
      0.09,
      0.032,
      height - 0.04,
      0.04,
      c.white,
    );
  const rails = detail === 3 ? 7 : 3;
  for (let i = 1; i <= rails; i++) {
    if (i * 2 === rails + 1) continue;
    put('wood', x, bottom + (height * i) / (rails + 1), 0.09, width - 0.04, 0.028, 0.036, c.white);
  }
  for (const hand of [-1, 1])
    put('wood', x + hand * (width / 2 - 0.025), bottom, 0.1, 0.055, height, 0.06, c.white);
}

function mainFront(out, detail) {
  const put = onWall(out, streetWall, -1);
  put('walls', center, d.roofY, -0.17, span, d.mainParapetY - d.roofY, 0.34, c.green);
  put('stone', center, d.roofY + 0.05, 0.05, span, 0.1, 0.16, c.white);
  const upper = d.upperWindow;
  const lower = d.lowerWindow;
  for (const x of d.bayX)
    sash(out, streetWall, -1, x, upper.sillY, upper.width, upper.height, 0.17, detail);
  for (const x of [d.bayX[0], d.bayX[2]])
    sash(out, streetWall, -1, x, lower.sillY, lower.width, lower.height, 0, detail);
  const [, x] = d.bayX;
  const door = d.door;
  surround(out, streetWall, -1, x, -0.3, door.width + 0.6, door.headY + 0.3, 0, detail);
  put('walls', x, door.headY - 0.12, 0.09, door.width + 0.7, 0.16, 0.18, c.white);
  put('stone', x, -0.25, 0.14, door.width + 0.1, 0.25 + door.thresholdY, 0.28, c.base);
  put('wood', x, door.thresholdY, 0.055, door.width, door.height, 0.05, c.door);
  put('soft', x, door.height + 0.12, 0.075, door.width - 0.02, 0.44, 0.04, c.sign);
  if (detail < 1) return;
  put('dark', x, door.height * 0.5, 0.075, door.width - 0.3, door.height * 0.42, 0.04, c.glass);
  if (detail < 2) return;
  put('soft', x, door.height + 0.34, 0.096, door.width * 0.6, 0.05, 0.012, c.signInk);
  put('soft', x, door.height + 0.22, 0.096, door.width * 0.45, 0.03, 0.012, c.signInk);
  // The steel gate before the door; seen from the street its bars fall from left to right.
  const half = door.width / 2;
  const z = streetWall(x) - 0.15;
  const bar = (a, b) =>
    beamPath(out, 'wood', [[x - a[0], a[1], z], [x - b[0], b[1], z]], 0.035, 0.03, c.bars);
  const [low, high] = [door.thresholdY + 0.05, door.height];
  bar([-half, low], [-half, high]);
  bar([half, low], [half, high]);
  bar([-half, low], [half, low]);
  bar([-half, high], [half, high]);
  const step = detail === 2 ? 0.5 : 0.25;
  for (let y = low + step; y < high + door.width; y += step) {
    const from = y > high ? [-half + (y - high), high] : [-half, y];
    const end = y - door.width;
    const to = end < low ? [-half + (y - low), low] : [half, end];
    if (to[0] - from[0] > 0.05) bar(from, to);
  }
}

/** Plain windows to the yard; no open picture shows this side. */
function rear(out, detail) {
  if (detail < 1) return;
  const main = (outline[3][1] + outline[4][1]) / 2;
  const low = (outline[9][1] + outline[10][1]) / 2;
  sash(out, () => main, 1, (outline[3][0] + outline[4][0]) / 2, 4.05, 0.95, 1.6, 0, detail);
  sash(out, () => low, 1, (outline[9][0] + outline[10][0]) / 2, 0.9, 0.95, 1.6, 0, detail);
}

function palm(out, detail) {
  const { x, fromWall, crownY, spread } = d.palm;
  const z = streetWall(x) - fromWall;
  const barkTint = detail > 0 ? c.bark : c.oldLeaf;
  profile(
    out,
    [
      [-0.6, 0.6, 0.6],
      [0.35, 0.53, 0.53, 'soft', barkTint],
      [1.6, 0.44, 0.44, 'soft', barkTint],
      [crownY - 1.1, 0.4, 0.4, 'soft', barkTint],
      [crownY - 0.35, 0.6, 0.6, 'soft', barkTint],
      [crownY + 0.35, 0.28, 0.28, 'soft', barkTint],
    ],
    detail <= 1 ? 6 : 11,
    [x, z],
  );
  const fronds = [9, 15, 27, 36][detail];
  const segments = [2, 3, 5, 7][detail];
  for (let i = 0; i < fronds; i++) {
    const angle = i * 2.3999632297;
    const u = [Math.cos(angle), 0, Math.sin(angle)];
    const side = [-u[2], 0, u[0]];
    const tier = i % 3;
    const length = spread * (0.86 + (i % 5) * 0.035) * [0.84, 1, 0.92][tier];
    const [rise, drop] = [
      [3.3, 1.6],
      [2.1, 2.9],
      [0.7, 4.0],
    ][tier];
    const edge = (t, sign) => {
      const width = (0.03 + 0.4 * Math.sin(Math.PI * Math.sqrt(t))) * sign;
      const y = crownY + rise * Math.sin(t * Math.PI * 0.75) - drop * t * t;
      return [x + u[0] * length * t + side[0] * width, y, z + u[2] * length * t + side[2] * width];
    };
    for (let j = 0; j < segments; j++) {
      const start = j / segments;
      const end = (j + 1) / segments;
      face(
        out,
        'soft',
        [edge(start, -1), edge(end, -1), edge(end, 1), edge(start, 1)],
        up,
        tier === 2 ? c.oldLeaf : j % 2 ? c.leaf : c.lightLeaf,
      );
    }
    if (detail >= 2)
      beamPath(
        out,
        'soft',
        Array.from({ length: segments + 1 }, (_, j) => edge(j / segments, 0)),
        0.045,
        0.05,
        c.lightLeaf,
      );
  }
}

const high = [outline[0], ...outline.slice(1, 7), [-1.087, endZ]];
function draw(out, detail) {
  mass(out, outline, d.foundationY, d.returnHeight, c.green);
  mass(out, high, d.returnHeight - 0.03, d.roofY, c.green);
  mainFront(out, detail);
  rear(out, detail);
  palm(out, detail);
}

export const skyline = (out) => draw(out, 0);
export const district = (out) => draw(out, 1);
export const street = (out) => draw(out, 2);
export const closeup = (out) => draw(out, 3);

const id = plan.model;
const slug = id.replaceAll('_', '-');
const camera = [13, 9, -36];
const lookAt = [-1, 4, -8];
const module =
  'content/worldgen/source/places/' + plan.cell + '/' + id + '/models/' + slug + '-model.mjs';

export const model = {
  id,
  key: id,
  title: plan.title,
  cell: plan.cell,
  recipe: slug + '-model.mjs',
  surfaces,
  build: closeup,
  wikidataId: 'Q7128085',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'geographic-preview',
  orientationPolicy: 'mapped-footprint',
  groundContactBasis: plan.sectionBasis,
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'A Cape Georgian house turned mosque: a dark green front on Long Street with a plain parapet, white window surrounds, a door at pavement level and one tall date palm.',
  camera,
  lookAt,
  sunDirection: [40, 104, -70],
  recipeDependencies: ['generate-motat-building.mjs', 'polygon-triangulation.mjs'],
  embeddedCanonicalGraphs: ['plaster_lime', 'stone_limestone', 'metal_standing_seam', 'wood_plain'],
  mediumFiContext: {
    scale: 1,
    cameraYaw: 2.8,
    groundY: 0,
    focus: { center: lookAt },
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  qaCameras: [
    { name: 'long-street-front-and-palm', position: [6, 2.2, -29], lookAt: [-1, 4.6, -11] },
    { name: 'door-sashes-and-surrounds', position: [3.5, 1.9, -18.5], lookAt: [0.6, 2.9, -11.2] },
    { name: 'mapped-rear-and-roof', position: [21, 17, 15], lookAt: [-1, 4.3, -2] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: slug + '-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module,
    level: 'skyline',
    export: 'skyline',
    errorMeters: 0.38,
    surfaces,
    authoredLevels: {
      district: { export: 'district', errorMeters: 0.15, surfaces },
      street: { export: 'street', errorMeters: 0.062, surfaces },
      closeup: { export: 'closeup', errorMeters: 0.021, surfaces },
    },
  },
  limitations: plan.limitations,
  sourceDocuments: plan.requiredSourceDocuments,
  sourceLicense:
    'Original architectural geometry based on open photographs of 1915 to 2018 (Arthur Elliott, public domain; Janek Szymanowski and Discott, CC BY-SA 3.0; Reem Al-Kashif, CC BY-SA 4.0), local heritage accounts, the surveyed plan and original terrain.',
};
