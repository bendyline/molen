/** Rockcliffe's delta-plan museum, visitor addition and separate reserve hangar. */
import { readFileSync } from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  canopyAndPorch,
  entrancePlan,
  heading,
  legSkylight,
  legWindows,
  lobby,
  openPortal,
  roofSkylight,
  wallFrame,
} from './museum-entrance.mjs';
import {
  hangarDoor,
  mirrored,
  officeStrip,
  overhang,
  runwayWall,
  serviceDoors,
} from './museum-runway-side.mjs';
import { buildReserveHangar } from './reserve-hangar.mjs';

const read = (filename) => JSON.parse(readFileSync(new URL('../' + filename, import.meta.url)));
const plan = read('plan-controls.json');
const frame = read('map-frame.json');
const terrain = read('terrain-grid.json');
const reserve = read('reserve-hangar-controls.json');
const section = plan.section;
const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.87, metallic: 0.13 },
  metal: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.88, metallic: 0.09 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.95, metallic: 0 },
  paint: { slot: 'trim', graph: 'metal_painted', roughness: 0.86, metallic: 0.06 },
  glass: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.42, metallic: 0.14 },
};
const tone = Object.fromEntries(
  Object.entries({
    pale: 'c2c8c6',
    gray: 'adb9bb',
    panel: 'b4bdc1',
    joint: '7d888d',
    sill: 'cbd0cd',
    glass: '4f6971',
    darkGlass: '465a60',
    brightGlass: '617b82',
    trim: '8b9a9e',
    stone: 'aead9e',
    roof: 'ccd1cf',
    darkerRoof: 'aeb6b6',
  }).map(([name, hex]) => [name, rgb(hex)]),
);
const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => a.map((n, i) => mix(n, b[i], t));
const xyz = ([x, z], y) => [x, y, z];
const rings = new Map(frame.features.map(({ role, points }) => [role, points]));

function ground([x, z]) {
  const u = (x - terrain.origin[0]) / terrain.stepMeters;
  const v = (z - terrain.origin[1]) / terrain.stepMeters;
  const a = Math.floor(u),
    b = Math.floor(v),
    h = terrain.heightsMeters;
  return (
    mix(mix(h[b][a], h[b][a + 1], u - a), mix(h[b + 1][a], h[b + 1][a + 1], u - a), v - b) -
    terrain.modelDatumElevationMeters
  );
}

const signedArea = (points) =>
  points.reduce((sum, [x, z], i) => {
    const [a, b] = points[(i + 1) % points.length];
    return sum + x * b - a * z;
  }, 0);
const outward = (points) => (signedArea(points) > 0 ? points : points.toReversed());

function topTriangles(ring) {
  const mesh = new MeshBufferBuilder();
  if (
    !mesh.addCap(
      'roof',
      'palette:#ffffff',
      ring,
      [],
      () => 0,
      [0, 1, 0],
      (p) => p,
      tone.roof,
    )
  )
    throw Error('Museum outline could not be triangulated');
  const { indices, positions } = mesh.finalize();
  return Array.from({ length: indices.length / 3 }, (_, i) =>
    Array.from(indices.slice(i * 3, i * 3 + 3), (j) => [positions[3 * j], positions[3 * j + 2]]),
  ).filter((p) => Math.abs(signedArea(p)) > 0.00005);
}
const mainRing = rings.get('main-museum-and-visitor-addition');
const entry = {
  ...section.entranceSide,
  floor: section.mainFloor,
  lowRoof: section.mainFloor + section.mainLowerEave,
};
const { hall } = section;
const plan2d = entrancePlan(entry, mainRing);
/** Where the two legs of the triangular hall meet; the mapped outline steps out beyond it. */
const apex = (() => {
  const [a, b] = plan2d.tip,
    [u, v] = plan2d.west,
    [c, d] = hall.northeastTip;
  const p = hall.eastLegCorner[0] - c,
    q = hall.eastLegCorner[1] - d;
  const s = ((c - a) * q - (d - b) * p) / (u * q - v * p);
  return plan2d.on(s);
})();
plan2d.legLength = Math.hypot(apex[0] - plan2d.tip[0], apex[1] - plan2d.tip[1]);
const behindPortal = [plan2d.westWall[0], mainRing[1][1]];

/** The northeast tip toward the runway is the same open portal, seen in a mirror. */
const runway = section.runwaySide;
const mirror = ([x, z]) => [-x, z];
const northPlan = (() => {
  const tip = mirror(hall.northeastTip);
  const west = heading(tip, mirror(apex));
  const on = (s) => [tip[0] + west[0] * s, tip[1] + west[1] * s];
  return {
    tip,
    west,
    on,
    westWall: on(runway.wallAt),
    westLength: runway.wallAt,
    legLength: Math.hypot(-apex[0] - tip[0], apex[1] - tip[1]),
  };
})();
const northEntry = { ...entry, floor: runway.portalFloor, wallGlass: runway.wallGlass };
const northWall = mirror(northPlan.westWall);
const behindNorthPortal = [northWall[0], mainRing[1][1]];
/** A plan point as metres along the runway leg from its tip and metres out of its wall. */
const alongRunway = ([x, z]) => {
  const [u, v] = [-northPlan.west[0], northPlan.west[1]];
  const p = x - hall.northeastTip[0],
    q = z - hall.northeastTip[1];
  return [p * u + q * v, -p * v + q * u];
};

/** The low wing without the open tips, the porch, the lobby and the office strip. */
const lowWing = [
  behindNorthPortal,
  mainRing[1],
  behindPortal,
  plan2d.westWall,
  ...[
    [entry.porch.to, entry.porch.back],
    [entry.porch.from + 0.14, entry.porch.back],
    [entry.porch.from + 0.14, -3],
    [7, -3],
    [7, -7.2],
  ].map(([a, b]) => plan2d.at(a, -b)),
  ...mainRing.slice(11, 21),
  northWall,
];
/** Corners on the walls of the hall itself, which deltaHall draws from the ground to the roof. */
const onHall = [behindNorthPortal, mainRing[1], behindPortal, plan2d.westWall, mainRing[20], northWall];
const service = rings.get('adjacent-attached-service-hangar');
/** The larger service hangar is the far rectangle of its mapped outline; a low link joins the two. */
const lowService = [...service.slice(0, 6), ...service.slice(10)];
const largeService = service.slice(6, 10);
const parts = [
  ['main-museum-and-visitor-addition', section.mainFloor, section.mainLowerEave, lowWing, onHall],
  [
    'low-service-hangar',
    section.serviceFloor,
    section.serviceEave,
    lowService,
    [service[5], service[10]],
    runway.lowServiceEdge,
  ],
  [
    'large-service-hangar',
    section.serviceFloor,
    runway.largeServiceEave,
    largeService,
    [],
    runway.largeServiceEdge,
  ],
  [
    'mapped-auditorium-part',
    section.mainFloor,
    section.auditoriumTop - section.mainFloor,
    rings.get('mapped-auditorium-part'),
  ],
  [
    'north-block',
    section.mainFloor,
    section.northBlock.top - section.mainFloor,
    section.northBlock.points,
  ],
].map(([role, floor, eave, own, drawnElsewhere = [], roofEdge = 0]) => {
  const ring = outward(own);
  return { role, ring, floor, eave, drawnElsewhere, roofEdge, top: topTriangles(ring) };
});

function mappedLowWing(out, { role, ring, floor, eave, top, drawnElsewhere, roofEdge }, lod) {
  const museum = role === 'main-museum-and-visitor-addition';
  // The auditorium and the block north of it stand on the museum's own outline: only what rises
  // above the museum roof is drawn, so that no two walls lie in one plane.
  const raised = role === 'mapped-auditorium-part' || role === 'north-block';
  const foot = raised ? section.mainFloor + section.mainLowerEave : floor + 0.22;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (drawnElsewhere.includes(a) && drawnElsewhere.includes(b)) continue;
    const cut = (p) => Math.min(floor - 0.36, ground(p) - 1.5);
    const upper = floor + eave;
    if (!raised)
      face(
        out,
        'concrete',
        [xyz(b, cut(b)), xyz(a, cut(a)), xyz(a, foot), xyz(b, foot)],
        tone.stone,
      );
    face(
      out,
      museum ? 'concrete' : 'metal',
      [xyz(b, foot), xyz(a, foot), xyz(a, upper), xyz(b, upper)],
      tone.pale,
    );
    const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (lod === 0 || length < 2.8) continue;
    const side = transform(out, -Math.atan2(b[1] - a[1], b[0] - a[0]), [a[0], 0, a[1]]);
    if (roofEdge > 0) {
      // Seen from outside, the wall runs from b to a.
      const before = ring[(i + ring.length - 1) % ring.length];
      const turn =
        (a[0] - before[0]) * (b[1] - a[1]) - (a[1] - before[1]) * (b[0] - a[0]);
      const wall = wallFrame(out, b, heading(b, a));
      overhang(wall, turn > 1 ? length + 0.35 : length, upper, roofEdge, 0.35);
    } else
      box(
        side,
        'paint',
        [0.08, upper - 0.38, -0.22],
        [length - 0.08, upper - 0.19, 0.16],
        tone.sill,
      );
  }
  for (const f of top)
    triangle(
      out,
      'roof',
      f.map((p) => xyz(p, floor + eave)),
      tone.darkerRoof,
    );
}

const hallTop = section.mainFloor + section.deltaAirsideEave;
const deltaBase = section.mainFloor + section.mainLowerEave - 0.2;
const deck = topTriangles(
  outward([
    plan2d.on(entry.chamfer),
    [plan2d.tip[0] + entry.chamfer, plan2d.tip[1]],
    [hall.northeastTip[0] - entry.chamfer, hall.northeastTip[1]],
    mirror(northPlan.on(entry.chamfer)),
    apex,
  ]),
);
const footOf = (points) => Math.min(...points.map(ground)) - 1.5;

/** Wall toward the reserve hangar: panels and one large sliding door, no windows. */
function longWall(out, lod) {
  const z = plan2d.tip[1];
  const [x1, x2] = [plan2d.westWall[0], northWall[0]];
  const foot = footOf([x1, 0, 60, 110, x2].map((x) => [x, z]));
  const flat = (slot, a, b, y1, y2, depth, tint) =>
    face(
      out,
      slot,
      [
        [a, y1, z + depth],
        [b, y1, z + depth],
        [b, y2, z + depth],
        [a, y2, z + depth],
      ],
      tint,
    );
  flat('paint', x1, x2, foot, hallTop, 0, tone.panel);
  flat('paint', x1, x2, hallTop - 0.23, hallTop + 0.055, 0.18, tone.sill);
  hangarDoor(out, runway, z, lod);
  if (lod === 0) return;
  const line = lod > 1 ? 0.045 : 0.08;
  for (const y of [entry.upperJoint, entry.lowerJoint])
    flat('paint', x1, x2, y - line, y + line, 0.035, tone.joint);
  if (lod < 2) return;
  const { from, to } = runway.hangarDoor;
  for (let y = entry.lowerJoint - entry.pierRow; y > 0; y -= entry.pierRow)
    for (const [a, b] of [
      [x1, from - 0.4],
      [to + 0.4, x2],
    ])
      flat('paint', a, b, y - line, y + line, 0.035, tone.joint);
}

function deltaHall(out, lod) {
  const leg = [northWall, apex];
  const foot = footOf([...leg, between(...leg, 0.5)]);
  for (const [a, b, y] of [
    [...leg, foot],
    [apex, plan2d.westWall, deltaBase],
  ])
    face(out, 'paint', [xyz(a, y), xyz(b, y), xyz(b, hallTop), xyz(a, hallTop)], tone.panel);
  for (const f of deck)
    triangle(
      out,
      'roof',
      f.map((p) => xyz(p, hallTop)),
      tone.roof,
    );
  openPortal(out, plan2d, entry, { ground, top: hallTop, lod });
  legWindows(out, plan2d, entry, lod);
  legSkylight(out, plan2d, entry, lod);
  roofSkylight(out, entry.roofSkylight, hallTop);
  longWall(out, lod);
  const north = mirrored(out, 0);
  openPortal(north, northPlan, northEntry, { ground: (p) => ground(mirror(p)), top: hallTop, lod });
  legWindows(north, northPlan, northEntry, lod);
}

/** Runway side below the windows: panelled wall, office strip and the doors of the hangars. */
function runwaySide(out, lod) {
  const direction = heading(hall.northeastTip, apex);
  const leg = wallFrame(out, hall.northeastTip, direction);
  const [from, to] = [mainRing[23], mainRing[22]].map(alongRunway);
  const strip = {
    ...runway.strip,
    from: from[0],
    to: to[0],
    width: [from[1], to[1]],
  };
  const groundOn = (s, d) =>
    ground([
      hall.northeastTip[0] + direction[0] * s - direction[1] * d,
      hall.northeastTip[1] + direction[1] * s + direction[0] * d,
    ]);
  runwayWall(leg, runway, lod);
  officeStrip(leg, { strip }, { ground: groundOn, apex: northPlan.legLength }, lod);
  if (lod === 0) return;
  serviceDoors(out, { from: service[0], to: service[12] }, runway.lowServiceDoors, lod);
  serviceDoors(out, { from: service[9], to: service[8] }, runway.largeServiceDoors, lod);
}

function build(out, lod) {
  for (const part of parts) mappedLowWing(out, part, lod);
  deltaHall(out, lod);
  runwaySide(out, lod);
  lobby(out, plan2d, entry, { ground, lod });
  canopyAndPorch(out, plan2d, entry, { ground, lod });
  buildReserveHangar(
    out,
    {
      ring: rings.get('reserve-hangar'),
      floor: section.reserveFloor,
      ground,
      controls: reserve,
    },
    lod,
  );
}

export const museumSkyline = (out) => build(out, 0);
export const museumDistrict = (out) => build(out, 1);
export const museumStreet = (out) => build(out, 2);
export const museumCloseup = (out) => build(out, 3);
const camera = [218, 150, 247],
  lookAt = [10, 5, -39];
const recipe = 'canada-aviation-and-space-museum-model.mjs';
export const museumModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs'],
  surfaces,
  category: 'landmark',
  build: museumCloseup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Canada Aviation and Space Museum at Rockcliffe Airport in April 2024, with its delta exhibition hangar, low visitor and theater addition and separate curved-roof aircraft reserve hangar.',
  camera,
  lookAt,
  sunDirection: [-57, 62, 88],
  mediumFiContext: {
    scale: 1,
    groundY: -1.43,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'metal_standing_seam',
    'metal_corrugated',
    'concrete_panel',
    'metal_painted',
  ],
  qaCameras: [
    { name: 'airside-delta-clerestory', position: [190, 9, -118], lookAt: [104, 7, -76] },
    { name: 'lobby-and-auditorium', position: [-129, 6, -80], lookAt: [-54, 6.5, -56] },
    { name: 'open-portal-and-entrance', position: [-157, 5, -75], lookAt: [-58, 9, -46] },
    { name: 'reserve-hangar-aircraft-doors', position: [-22, 9, 2], lookAt: [-62, 8, 50] },
    { name: 'long-wall-and-hangar-door', position: [40, 16, 38], lookAt: [84, 7, -14] },
    { name: 'reserve-hangar-raked-curtain-wall', position: [-158, 6, 22], lookAt: [-108, 8, 60] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'ottawa-museum-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'museumSkyline',
    errorMeters: 0.49,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'museumDistrict', 0.22],
        ['street', 'museumStreet', 0.09],
        ['closeup', 'museumCloseup', 0.034],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license. Used Qualla photos are creator-released Public domain or CC0; further Commons photographs (CC0, CC BY 2.0, CC BY-SA 3.0 and 4.0) served as reference only. Native OpenStreetMap geometry under ODbL 1.0.',
};
