/** Mapped main building with an openly documented facade and estimated exterior sections. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
const reference = JSON.parse(fs.readFileSync(new URL('../reference-rights/office-facade.json', import.meta.url)));
export const surfaces = {
  wall: { slot: 'wall', graph: 'stucco', roughness: 0.94, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.78, metallic: 0.25 },
  steel: { slot: 'trim', graph: 'metal_stainless_beadblasted', roughness: 0.63, metallic: 0.6 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98, metallic: 0 },
};
const colors = {
  wall: rgb('dcd9cb'),
  roof: rgb('b8c0bb'),
  steel: rgb('8a9891'),
  foundation: rgb('a6a494'),
};
export const componentEvidence = [];
function face(o, k, p, n, tint = colors[k]) {
  let v = normalFor(...p);
  if (n && v.reduce((s, a, i) => s + a * n[i], 0) < 0) {
    p = [...p].reverse();
    v = normalFor(...p);
  }
  o.addConvexPolygon(k, 'palette:#ffffff', p, v, (q) => [q[0], q[1]], tint);
}
function cap(o, k, r, y, up, tint = colors[k]) {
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
      tint,
    )
  )
    throw Error('Invalid HEAT cap');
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
function prism(o, k, r, y0, y1, tint = colors[k]) {
  const sg = Math.sign(
    r.reduce((s, p, i) => {
      const q = r[(i + 1) % r.length];
      return s + p[0] * q[1] - p[1] * q[0];
    }, 0),
  );
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      top = (p) => (typeof y1 === 'function' ? y1(p) : y1);
    face(
      o,
      k,
      [
        [a[0], y0, a[1]],
        [b[0], y0, b[1]],
        [b[0], top(b), b[1]],
        [a[0], top(a), a[1]],
      ],
      [(b[1] - a[1]) * sg, 0, -(b[0] - a[0]) * sg],
      tint,
    );
  }
  cap(o, k, r, y0, -1, tint);
  cap(o, k, r, y1, 1, tint);
}
const rect = (x0, x1, z0, z1) => [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ],
  box = (o, k, x, z, w, d, y0, y1, tint) =>
    prism(o, k, rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y0, y1, tint),
  strut = (o, k, a, b, w = 0.05, tint = colors[k]) => beam(o, k, a, b, w, w, tint);

const split = (r, mid, keep) => {
  const out = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length],
      ina = keep(a[1] - mid),
      inb = keep(b[1] - mid);
    if (ina) out.push(a);
    if (ina !== inb) {
      const t = (mid - a[1]) / (b[1] - a[1]);
      out.push([a[0] + t * (b[0] - a[0]), mid]);
    }
  }
  return out;
};
// This draft replaces buildHouse in the main building recipe, reusing its mesh helpers.
export function buildHouse(o, _f, lod = 3) {
  componentEvidence.length = 0;

  const r = P.nativeRing;
  const sign = Math.sign(r.reduce((sum, p, i) => {
    const q = r[(i + 1) % r.length];
    return sum + p[0] * q[1] - p[1] * q[0];
  }, 0));
  const wing = r.slice(12, 17);
  const canopy = r.slice(6, 10);
  const office = [...r.slice(16), ...r.slice(0, 7), ...r.slice(9, 13)];
  const wallWhite = rgb('ece9e2');
  const wallPeach = rgb('e7ab86');
  const roofDark = rgb('575f5d');
  const roofPale = rgb('c8cfce');
  const glass = rgb('395059');

  const officeRidgeZ = (r[0][1] + r[6][1]) / 2;
  const officeRoof = (p) => P.eave + (P.ridge - P.eave) *
    Math.max(0, 1 - Math.abs(p[1] - officeRidgeZ) / 6.5);
  const wingRoof = (p) => P.wingEave + (P.wingRidge - P.wingEave) *
    Math.max(0, 1 - Math.abs(p[0] - (r[13][0] + r[14][0]) / 2) / 6);
  const capRoof = (ring, height, axis, ridge, tint) => {
    const oriented = axis === 1 ? ring : ring.map(([x, z]) => [z, x]);
    for (const keep of [(v) => v <= 0, (v) => v >= 0]) {
      const section = split(oriented, ridge, keep);
      if (section.length < 3) continue;
      cap(o, 'roof', axis === 1 ? section : section.map(([z, x]) => [x, z]), height, 1, tint);
    }
  };

  prism(o, 'foundation', r, P.foundationBottom, P.foundationTop);
  cap(o, 'wall', office, P.floor, -1, wallPeach);
  cap(o, 'wall', wing, P.floor, -1, wallWhite);
  capRoof(office, officeRoof, 1, officeRidgeZ, roofDark);
  capRoof(wing, wingRoof, 0, (r[13][0] + r[14][0]) / 2, roofPale);
  prism(o, 'wall', canopy, P.canopyHeight - 0.2, P.canopyHeight, wallWhite);

  let windowBands = 0;
  let windows = 0;
  for (let i = 0; i < r.length; i++) {
    if (i >= 6 && i <= 8) continue;
    const a = r[i];
    const b = r[(i + 1) % r.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / L;
    const dz = (b[1] - a[1]) / L;
    const nx = dz * sign;
    const nz = -dx * sign;
    const norm = [nx, 0, nz];
    const isWing = i >= 12 && i <= 15;
    const height = isWing ? wingRoof : officeRoof;
    const ridge = isWing ? (r[13][0] + r[14][0]) / 2 : officeRidgeZ;
    const axis = isWing ? 0 : 1;
    const pt = (t, y, depth = 0.025) => [a[0] + dx*t + nx*depth, y, a[1] + dz*t + nz*depth];
    const drawWall = (s, t) => {
      const high = (v) => {
        const [x,,z] = pt(v, 0, 0);
        return pt(v, height([x,z]), 0);
      };
      face(o, 'wall', [pt(s, P.floor, 0), pt(t, P.floor, 0), high(t), high(s)], norm,
        isWing ? wallWhite : wallPeach);
    };
    const splitAt = (ridge - a[axis])/(b[axis] - a[axis]) * L;
    if (splitAt > 1e-6 && splitAt < L - 1e-6) {
      drawWall(0, splitAt);
      drawWall(splitAt, L);
    } else drawWall(0, L);

    const panel = (left, right, bottom, top, tint, depth = 0.035) => {
      face(o, 'steel', [pt(left,bottom,depth), pt(right,bottom,depth),
        pt(right,top,depth), pt(left,top,depth)], norm, tint);
    };
    if (isWing) {
      const side = Math.min(0.8, L * 0.12);
      for (const [bottom,top] of [[1.66,2.41],[2.79,3.67]]) {
        panel(side, L-side, bottom, top, glass);
        if (lod >= 1) panel(side, L-side, bottom-0.08, bottom+0.025, roofPale, 0.045);
        if (lod >= 2)
          for (const n of [1/3,2/3]) {
            const s = side+(L-2*side)*n;
            panel(s-0.025,s+0.025,bottom,top,roofPale,0.045);
          }
        windowBands++;
      }
    } else if (i === 0) {
      const center = L * 0.55;
      const y = P.eave * 0.63;
      const radius = Math.min(1.26, L * 0.23);
      const segments = [12,16,24,28][lod];
      face(o, 'steel', Array.from({length:segments}, (_,j) => {
        const turn = j*2*Math.PI/segments;
        return pt(center+radius*Math.cos(turn),y+radius*Math.sin(turn));
      }), norm, glass);
      if (lod >= 1) {
        panel(center-radius,center+radius,y-0.045,y+0.045,roofPale,0.048);
        panel(center-0.042,center+0.042,y-radius,y+radius,roofPale,0.048);
      }
      windows++;
    } else if (lod >= 1 && L >= 4) {
      const width = Math.min(1.6, L * 0.42);
      panel((L-width)/2,(L+width)/2,2.1,3.18,glass);
      windows++;
    }
  }

  // The wings share a footprint boundary and use separate roof heights.
  const closeJoin = (a, b, base) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const length = Math.hypot(dx, dz);
    const normal = [dz * sign / length, 0, -dx * sign / length];
    face(o, 'wall', [
      [a[0], base(a), a[1]],
      [b[0], base(b), b[1]],
      [b[0], officeRoof(b), b[1]],
      [a[0], officeRoof(a), a[1]],
    ], normal, wallPeach);
    return normal;
  };
  closeJoin(r[12], r[16], wingRoof);

  const [a, b] = [r[6], r[9]];
  const doorNormal = closeJoin(a, b, () => P.floor);
  const door = (fraction, height, depth) => [
    a[0] + (b[0] - a[0]) * fraction + doorNormal[0] * depth,
    height,
    a[1] + (b[1] - a[1]) * fraction + doorNormal[2] * depth,
  ];
  const entryPanel = (left, right, tint, depth) => face(o, 'steel', [
    door(left, P.floor + 0.06, depth),
    door(right, P.floor + 0.06, depth),
    door(right, 2.9, depth),
    door(left, 2.9, depth),
  ], doorNormal, tint);
  entryPanel(0.17, 0.83, glass, 0.035);
  entryPanel(0.49, 0.51, roofPale, 0.048);

  // Slender supports sit inside the mapped canopy projection.
  for (const p of [r[7],r[8]]) {
    const inset = r[7] === p ? r[8] : r[7];
    const x = p[0] * 0.9 + inset[0] * 0.1;
    const z = p[1] * 0.88 + r[6][1] * 0.12;
    box(o, 'wall', x, z, 0.24, 0.24, P.floor, P.canopyHeight - 0.2, wallWhite);
  }
  componentEvidence.push({lod, nativeCorners:r.length, wholeBody:true, foundation:true,
    whiteWingWindowBands:windowBands, roundGlazing:true, officeWindows:windows,
    canopy:true, estimatedEntries:1});
}

export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/' + P.cell + '/' + P.model,
  camera = [-32, 11, -41],
  look = [-4, 2.8, -4];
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
  brief:
    'Main office and visitor center of the Pierre Auger Observatory in Malargüe. The mapped plan and an open exterior photograph establish the principal massing, white glazed wing and peach entrance with circular glazing.',
  camera,
  lookAt: look,
  portableGroundY: -0.63,
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stucco',
    'metal_corrugated',
    'metal_stainless_beadblasted',
    'concrete_plain',
  ],
  qaCameras: [
    {
      name: 'white-wing-and-circle-glazing',
      position: [-33, 8, -38],
      lookAt: [-4, 2.6, -4],
    },
    { name: 'rear-volume-and-canopy', position: [40, 14, 47], lookAt: [0, 2.6, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'whole-building-' + reviewLod,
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
  geographicNotes: P.geometryBasis,
  referencePages: [reference.sourceUrl],
  referenceDocuments: ['reference-rights/office-facade.json'],
  sourceLicense:
    'Original procedural geometry under the repository license. Mapped plan from OpenStreetMap contributors under ODbL. Facade observations from Roberto Fiadone’s public-domain 2007 photograph.',
};
