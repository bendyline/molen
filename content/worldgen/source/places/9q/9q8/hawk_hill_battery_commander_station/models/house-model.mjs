/** Approximate 2013 visible exterior of the FA792 cut-and-cover shelter. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96, metallic: 0 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  soil: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99, metallic: 0 },
  rock: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.98, metallic: 0 },
  recess: { slot: 'trim', graph: 'metal_painted', roughness: 0.96, metallic: 0.06 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.93, metallic: 0.12 },
};

const palette = {
  concrete: rgb('a49f8f'),
  foundation: rgb('958f80'),
  roof: rgb('beb8a4'),
  soil: rgb('a29873'),
  rock: rgb('827e72'),
  recess: rgb('2f2d28'),
  iron: rgb('655748'),
};
const resolutions = [6, 10, 14, 18];

function face(out, surface, points, wanted) {
  let normal = normalFor(...points);
  if (normal.reduce((sum, v, i) => sum + v * wanted[i], 0) < 0) {
    points = [...points].reverse();
    normal = normalFor(...points);
  }
  out.addConvexPolygon(surface, 'palette:#ffffff', points, normal,
    ([x, y, z]) => Math.abs(normal[1]) > 0.6 ? [x, z] : [x + z, y], palette[surface]);
}

function atY([x, z], y) {
  return [x, y, z];
}

function bodyRing(arcSegments) {
  const r = P.halfWidthMeters;
  const arc = Array.from({ length: arcSegments + 1 }, (_, i) => {
    const t = Math.PI * i / arcSegments;
    return [r * Math.cos(t), P.chordZ + P.frontDepthMeters * Math.sin(t)];
  });
  return [...arc, [-r * 0.94, P.shortRearClosure + 0.30], [-r * 0.77, P.shortRearClosure],
    [r * 0.77, P.shortRearClosure], [r * 0.94, P.shortRearClosure + 0.30]];
}

function scaleRing(ring, scaleX, scaleZ) {
  return ring.map(([x, z]) => [x * scaleX, z * scaleZ]);
}

function side(out, surface, lower, upper, y0, y1, i) {
  const j = (i + 1) % lower.length;
  const [x, z] = lower[i], [u, v] = lower[j];
  face(out, surface,
    [atY(lower[i], y0), atY(lower[j], y0), atY(upper[j], y1), atY(upper[i], y1)],
    [v - z, 0, x - u]);
}

function cap(out, surface, ring, y, up) {
  face(out, surface, ring.map((point) => atY(point, y)), [0, up, 0]);
}

function panelPoint(a, b, t, y) {
  return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
}

function addSeam(out, outer, inner, y, up, i) {
  const j = i + 1;
  face(out, 'concrete', [
    atY(outer[i], y), atY(outer[j], y), atY(inner[j], y), atY(inner[i], y),
  ], [0, up, 0]);
}

function addScreenDetails(out, inner, arc, lod) {
  const y0 = P.sillY, y1 = P.slitTopY;
  if (lod === 0) return;
  for (let i = 0; i < arc; i++) {
    const a = inner[i], b = inner[i + 1];
    const normalLength = Math.hypot(b[1] - a[1], b[0] - a[0]);
    const offset = [((b[1] - a[1]) / normalLength) * 0.026, ((a[0] - b[0]) / normalLength) * 0.026];
    const frontA = [a[0] + offset[0], a[1] + offset[1]];
    const frontB = [b[0] + offset[0], b[1] + offset[1]];
    beam(out, 'iron', panelPoint(frontA, frontB, 0, y0 + 0.045),
      panelPoint(frontA, frontB, 1, y0 + 0.045), 0.045, 0.045, palette.iron);
    if (i % 2 === 0 || lod > 1) {
      beam(out, 'iron', panelPoint(frontA, frontB, 0.46, y0),
        panelPoint(frontA, frontB, 0.46, y1), 0.052, 0.044, palette.iron);
    }
    if (lod === 3 && i % 2 === 0) {
      beam(out, 'iron', panelPoint(frontA, frontB, 0.05, y1 - 0.03),
        panelPoint(frontA, frontB, 0.48, y0 + 0.05), 0.014, 0.014, palette.iron);
    }
  }
}

function soilRock(out, [x, z], silhouette, index, tiers) {
  const points = Array.from({ length: 5 }, (_, i) => {
    const angle = 2 * Math.PI * i / 5 + (index % 3) * 0.17;
    return [x + Math.cos(angle) * silhouette[0], z + Math.sin(angle) * silhouette[1]];
  });
  const top = points.map(([a, b]) => [x + (a - x) * 0.58, z + (b - z) * 0.60]);
  const ground = roofHeightAt([x, z], tiers);
  const bottom = Math.min(...points.map((point) => roofHeightAt(point, tiers))) - 0.055;
  for (let i = 0; i < points.length; i++) {
    side(out, 'rock', points, top, bottom, ground + silhouette[2], i);
  }
  cap(out, 'rock', points, bottom, -1);
  cap(out, 'rock', top, ground + silhouette[2], 1);
}

function roofHeightAt(point, tiers) {
  function triangleY(a, b, c) {
    const [x, z] = point;
    const det = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
    if (Math.abs(det) < 1e-7) return undefined;
    const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / det;
    const v = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / det;
    if (Math.min(u, v, 1 - u - v) < -1e-6) return undefined;
    return u * a[1] + v * b[1] + (1 - u - v) * c[1];
  }
  for (let i = 1; i < tiers.length; i++) {
    const [lower, low] = tiers[i - 1], [upper, high] = tiers[i];
    for (let j = 0; j < lower.length; j++) {
      const k = (j + 1) % lower.length;
      const a = atY(lower[j], low), b = atY(lower[k], low);
      const c = atY(upper[k], high), d = atY(upper[j], high);
      const y = triangleY(a, b, c) ?? triangleY(a, c, d);
      if (y !== undefined) return y;
    }
  }
  const [top, y] = tiers.at(-1);
  for (let i = 2; i < top.length; i++) {
    if (triangleY(atY(top[0], y), atY(top[i - 1], y), atY(top[i], y)) !== undefined) return y;
  }
  throw new Error('Residual roof stone lies outside the estimated crown');
}

function addResidualCover(out, tiers) {
  const rim = [
    [0.36, -1.09], [0.66, -1.48], [1.20, -1.61], [1.62, -1.35],
    [2.18, -1.30], [2.36, -0.75], [2.14, -0.32], [1.79, 0.12],
    [1.32, 0.23], [0.73, -0.17], [0.76, -0.60],
  ];
  const center = [1.45, -0.73];
  const middle = rim.map(([x, z]) => [0.66 * x + 0.34 * center[0], 0.66 * z + 0.34 * center[1]]);
  const seating = rim.map((point) => atY(point, roofHeightAt(point, tiers) - 0.07));
  const slope = middle.map((point, i) => atY(point, roofHeightAt(point, tiers) + (i % 3) * 0.025 + 0.08));
  const crown = atY(center, roofHeightAt(center, tiers) + 0.16);
  for (let i = 0; i < rim.length; i++) {
    const j = (i + 1) % rim.length;
    face(out, 'soil', [seating[i], seating[j], slope[j]], [0, 1, 0]);
    face(out, 'soil', [seating[i], slope[j], slope[i]], [0, 1, 0]);
    face(out, 'soil', [slope[i], slope[j], crown], [0, 1, 0]);
  }
}

export const componentEvidence = [];
export function buildHouse(out, _frame, lod = 3) {
  const arc = resolutions[lod];
  const shell = bodyRing(arc);
  const inset = scaleRing(shell, 0.964, 0.959);
  const eaves = scaleRing(shell, 1.074, 1.084);
  const lowerLip = scaleRing(shell, 1.015, 1.03);
  for (let i = 0; i < shell.length; i++) {
    side(out, 'foundation', shell, shell, P.foundationBottom, P.floor, i);
    side(out, 'concrete', shell, shell, P.floor, P.sillY, i);
    if (i < arc) {
      side(out, 'recess', inset, inset, P.sillY, P.slitTopY, i);
      addSeam(out, shell, inset, P.sillY, 1, i);
      addSeam(out, shell, inset, P.slitTopY, -1, i);
    } else {
      side(out, 'concrete', shell, shell, P.sillY, P.slitTopY, i);
    }
    side(out, 'concrete', shell, lowerLip, P.slitTopY, P.lipBottomY, i);
    side(out, 'roof', lowerLip, eaves, P.lipBottomY, P.lipTopY, i);
  }
  for (const i of [0, arc]) {
    const wanted = [0, 0, 1];
    face(out, 'concrete', [atY(shell[i], P.sillY), atY(inset[i], P.sillY),
      atY(inset[i], P.slitTopY), atY(shell[i], P.slitTopY)], wanted);
  }
  cap(out, 'foundation', shell, P.foundationBottom, -1);
  addScreenDetails(out, inset, arc, lod);
  const tiers = [
    [eaves, P.lipTopY],
    [scaleRing(shell, 0.87, 0.86), P.crownLowerY],
    [scaleRing(shell, 0.58, 0.54), P.crownShoulderY],
    [scaleRing(shell, 0.19, 0.21), P.crownTopY],
  ];
  for (let band = 1; band < tiers.length; band++) {
    const [before, y0] = tiers[band - 1], [after, y1] = tiers[band];
    for (let i = 0; i < before.length; i++) {
      side(out, 'roof', before, after, y0, y1, i);
    }
  }
  cap(out, 'roof', tiers.at(-1)[0], P.crownTopY, 1);
  addResidualCover(out, tiers);
  const rockCount = [3, 5, 7, 9][lod];
  for (const [index, rock] of P.estimatedBankSideRocks.slice(0, rockCount).entries()) {
    const [x, z, width, depth, height] = rock;
    soilRock(out, [x, z], [width, depth, height], index, tiers);
  }
  componentEvidence.push({
    lod, exteriorOnly: true, completeVisibleBody: true, closedUnmodelledRear: true,
    roundedFrontSegments: arc, visibleScreen: true, shallowConcreteCrown: true,
    residualBankSideStones: rockCount, hiddenUndergroundGeometryInferred: false,
    formalHistoricMeasurements: false,
  });
}

export const houseSkyline = (builder, frame) => buildHouse(builder, frame, 0);
export const houseDistrict = (builder, frame) => buildHouse(builder, frame, 1);
export const houseStreet = (builder, frame) => buildHouse(builder, frame, 2);
export const houseCloseup = (builder, frame) => buildHouse(builder, frame, 3);

const module = 'content/worldgen/source/places/9q/9q8/hawk_hill_battery_commander_station/models/house-model.mjs';
const camera = [10, 5, 11];
const lookAt = [0, 1.42, 0];
export const houseModel = {
  id: P.model,
  key: P.model,
  cell: P.cell,
  title: P.title,
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief: P.limitations.join(' '),
  camera,
  lookAt,
  portableGroundY: 0,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['concrete_plain', 'stone_sandstone_raw', 'stone_basalt_raw', 'metal_painted'],
  qaCameras: [
    { name: 'curved-exposed-wall-screen-and-crown', position: camera, lookAt },
    { name: 'opposite-crown-and-rear-envelope', position: [-10, 6, -10], lookAt },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-station-' + reviewLod, position: camera, lookAt, reviewLod,
  })),
  runtimeLodOverlay: {
    module, level: 'skyline', export: 'houseSkyline', errorMeters: 0.30, surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.13, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.06, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.02, surfaces },
    },
  },
  limitations: P.limitations,
  sourceLicense: 'Original exterior geometry under repository license. Dated USDA public-domain orthophotos, National Park Service public-domain credited originals and licensed survey context. OpenStreetMap contributors under ODbL 1.0. Visible envelope, grade, materials and connections remain approximate.',
};
