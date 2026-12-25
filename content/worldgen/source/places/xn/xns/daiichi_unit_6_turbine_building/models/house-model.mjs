/** Unit 6 turbine building: mapped outline, published dimensions, hall and lower roofs from open photos. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.85, metallic: 0.25 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.68, metallic: 0.35 },
};
const colors = {
    wall: rgb('dfe0db'),
    panel: rgb('a2aaae'),
    roof: rgb('d2d6d2'),
    foundation: rgb('b3bcb2'),
    steel: rgb('aab3b0'),
    rib: rgb('eaebe6'),
    joint: rgb('c3c8c4'),
  },
  rect = (x0, x1, z0, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
export const componentEvidence = [];
function face(o, k, p, n, tint = colors[k]) {
  let v = normalFor(...p);
  if (n && v.reduce((s, a, i) => s + a * n[i], 0) < 0) {
    p = [...p].reverse();
    v = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, v, (q) => [q[0], q[1]], tint);
}
function cap(o, k, r, y, up, tint) {
  const b = new MeshBufferBuilder();
  if (
    !b.addCap(
      k,
      'palette:#ffffff',
      r,
      [],
      (p) => (typeof y === 'function' ? y(p) : y),
      [0, up, 0],
      (p) => p,
      tint ?? colors[k],
    )
  )
    throw Error('Invalid warehouse cap');
  const m = b.finalize();
  for (let i = 0; i < m.indices.length; i += 3)
    face(
      o,
      k,
      Array.from(m.indices.slice(i, i + 3)).map((j) =>
        Array.from(m.positions.slice(j * 3, j * 3 + 3)),
      ),
      [0, up, 0],
      tint,
    );
}
function prism(o, k, r, y0, y1, tint) {
  const sg = Math.sign(
      r.reduce((s, p, i) => {
        const q = r[(i + 1) % r.length];
        return s + p[0] * q[1] - p[1] * q[0];
      }, 0),
    ),
    top = (p) => (typeof y1 === 'function' ? y1(p) : y1);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    face(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], top(b), b[1]],
        [a[0], top(a), a[1]],
      ],
      [(b[1] - a[1]) * sg, 0, (a[0] - b[0]) * sg],
      tint,
    );
  }
  cap(o, k, r, y0, -1, tint);
  cap(o, k, r, y1, 1, tint);
}
const box = (o, k, x, z, w, d, y0, y1, t) =>
    prism(o, k, rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y0, y1, t),
  strut = (o, k, a, b, w = 0.07, t) => beam(o, k, a, b, w, w, t ?? colors[k]);

/** West and east roof edge at one z, so that the seams stop at the notched corners. */
function roofSpan(ring, z) {
  const xs = ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length];
    return a[1] > z === b[1] > z ? [] : [a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1])];
  });
  return [Math.min(...xs), Math.max(...xs)];
}

/** True where a wall runs north to south; those walls carry the ribs. */
const isLongWall = (a, b) => Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);

/** Position along one wall of a ring, with distance d outside it. */
function wallFrame(ring, i) {
  const a = ring[i],
    b = ring[(i + 1) % ring.length],
    turn = Math.sign(
      ring.reduce((s, p, j) => {
        const q = ring[(j + 1) % ring.length];
        return s + p[0] * q[1] - p[1] * q[0];
      }, 0),
    ),
    length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    u = [(b[0] - a[0]) / length, (b[1] - a[1]) / length],
    n = [u[1] * turn, -u[0] * turn];
  return {
    a,
    b,
    length,
    n,
    at: (t, y, d) => [a[0] + u[0] * t + n[0] * d, y, a[1] + u[1] * t + n[1] * d],
  };
}

function wallPatch(o, k, w, t0, t1, y0, y1, d, tint) {
  face(
    o,
    k,
    [w.at(t0, y0, d), w.at(t1, y0, d), w.at(t1, y1, d), w.at(t0, y1, d)],
    [w.n[0], 0, w.n[1]],
    tint,
  );
}

/** Grey wall field with white ribs in front, as on the long sides of the hall. */
function ribbedWall(o, w, y0, y1) {
  if (w.length > 4) wallPatch(o, 'wall', w, 0.9, w.length - 0.9, y0, y1 - 1.1, 0.12, colors.panel);
  const count = Math.max(1, Math.round(w.length / P.ribSpacing)),
    half = 0.6,
    out = 0.5;
  let ribs = 0;
  for (let j = 1; j < count; j++) {
    const t = (w.length * j) / count;
    wallPatch(o, 'wall', w, t - half, t + half, y0, y1 - 0.4, out, colors.rib);
    for (const s of [-1, 1])
      face(
        o,
        'wall',
        [
          w.at(t + s * half, y0, 0),
          w.at(t + s * half, y0, out),
          w.at(t + s * half, y1 - 0.4, out),
          w.at(t + s * half, y1 - 0.4, 0),
        ],
        [(w.b[0] - w.a[0]) * s, 0, (w.b[1] - w.a[1]) * s],
        colors.rib,
      );
    ribs++;
  }
  return ribs;
}

function doorway(o, w, lod) {
  const t = w.length * 0.52,
    half = w.length > 30 ? 1.75 : 0.85,
    top = P.floor + (w.length > 30 ? 4.3 : 2.8);
  wallPatch(o, 'steel', w, t - half, t + half, P.floor + 0.05, top, 0.14, rgb('566d64'));
  if (lod < 1) return;
  for (const s of [-1, 1])
    strut(o, 'steel', w.at(t + s * half, P.floor, 0.17), w.at(t + s * half, top + 0.15, 0.17), 0.13);
  strut(o, 'steel', w.at(t - half, top + 0.15, 0.17), w.at(t + half, top + 0.15, 0.17), 0.13);
}

/** Roof edge and faint joints of one outside wall. */
function trim(o, w, y0, y1, lod, joints) {
  if (lod >= 1) strut(o, 'steel', w.at(0, y1, 0.055), w.at(w.length, y1, 0.055), 0.16);
  if (lod < 2 || !joints) return 0;
  const count = Math.round(w.length / P.ribSpacing);
  for (let j = 1; j < count; j++) {
    const t = (w.length * j) / count;
    strut(o, 'steel', w.at(t, y0 + 0.1, 0.055), w.at(t, y1 - 0.1, 0.055), 0.04, colors.joint);
  }
  return Math.max(0, count - 1);
}

export function buildHouse(o, _f, lod = 3) {
  componentEvidence.length = 0;
  let entries = 0,
    panels = 0,
    ribs = 0;
  prism(o, 'foundation', P.nativeRing, P.foundationBottom, P.floor);
  // The wall that a lower part shares with the hall is the last side of the west ring and the first of the east ring.
  for (const [ring, top, shared] of [
    [P.westRing, P.lowerRoof, P.westRing.length - 1],
    [P.eastRing, P.eastRoof, 0],
  ]) {
    prism(o, 'wall', ring, P.floor, top - 0.16);
    prism(o, 'roof', ring, top - 0.16, top);
    for (let i = 0; i < ring.length; i++) {
      if (i === shared) continue;
      const w = wallFrame(ring, i);
      panels += trim(o, w, P.floor, top, lod, true);
      if (w.length > 12 && (ring === P.eastRing || !isLongWall(w.a, w.b))) {
        doorway(o, w, lod);
        entries++;
      }
    }
  }
  const middle = P.hallRing.reduce((s, p) => s + p[0], 0) / P.hallRing.length;
  prism(o, 'wall', P.hallRing, P.floor, P.mainRoof - 0.16);
  prism(o, 'roof', P.hallRing, P.mainRoof - 0.16, P.mainRoof);
  for (let i = 0; i < P.hallRing.length; i++) {
    const w = wallFrame(P.hallRing, i);
    if (isLongWall(w.a, w.b)) {
      const low = w.a[0] < middle ? P.lowerRoof : w.length > 20 ? P.eastRoof : P.floor;
      ribs += ribbedWall(o, w, low, P.mainRoof);
      trim(o, w, low, P.mainRoof, lod, false);
    } else {
      panels += trim(o, w, P.floor, P.mainRoof, lod, true);
      // The other end stands against the neighbouring turbine building.
      if (w.length > 12 && w.a[1] > 0 === (P.unit === 5)) {
        doorway(o, w, lod);
        entries++;
      }
    }
  }
  for (const [x, z] of P.ventCenters) {
    box(o, 'steel', x, z, 2.2, 2.2, P.mainRoof, P.mainRoof + 0.6);
    if (lod >= 2) box(o, 'roof', x, z, 2.5, 2.5, P.mainRoof + 0.6, P.mainRoof + 0.72);
  }
  if (lod === 3) {
    const z0 = Math.min(...P.hallRing.map((p) => p[1])),
      z1 = Math.max(...P.hallRing.map((p) => p[1]));
    for (let z = z0 + 5.4; z < z1 - 0.4; z += 5.4) {
      const [x0, x1] = roofSpan(P.hallRing, z);
      strut(
        o,
        'roof',
        [x0 + 0.4, P.mainRoof + 0.025, z],
        [x1 - 0.4, P.mainRoof + 0.025, z],
        0.05,
        rgb('b9bfbb'),
      );
    }
  }
  componentEvidence.push({
    lod,
    nativeCorners: P.nativeRing.length,
    mainControls: P.hallRing.length,
    wholeBody: true,
    allWalls: true,
    fullClosedRoof: true,
    foundation: true,
    closedEntries: entries,
    mainHighHall: true,
    wholeLowerServiceVolumes: true,
    roofVentHousings: P.ventCenters.length,
    hallRibs: ribs,
    facadePanelJoints: panels,
    notWholePlantProxy: true,
  });
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [145, 85, 170],
  look = [0, 11, 0];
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
  brief: P.brief,
  camera,
  lookAt: look,
  portableGroundY: -0.15,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['metal_painted', 'concrete_plain'],
  qaCameras: [
    { name: 'whole-east-mainhall-and-service-volumes', position: [145, 85, 170], lookAt: look },
    { name: 'whole-west-service-volumes-and-rear', position: [-145, 85, -170], lookAt: look },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-turbine-building-' + reviewLod,
    position: camera,
    lookAt: look,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: root + '/models/house-model.mjs',
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.2,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.12, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.04, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0.001, surfaces },
    },
  },
  limitations: P.limitations,
  geographicNotes: P.geographicNotes,
  sourceLicense: P.sourceLicense,
};
