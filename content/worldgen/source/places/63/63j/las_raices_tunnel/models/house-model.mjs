/** Complete original single bore and both portals. Original field/frame/sections are fixed inputs. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import fs from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const P = JSON.parse(fs.readFileSync(new URL('../plan-controls.json', import.meta.url)));
const terrain = JSON.parse(fs.readFileSync(new URL('../terrain-grid.json', import.meta.url)));
const apronLength = 10, cutHalfWidth = 2.49, roadHalfWidth = 2.5;
// The pocket ends only where the original surface is above the entire modeled barrel.
const coverLengths = [32, 26];
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  road: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.98, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.18 },
  red: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.75, metallic: 0 },
  bank: { slot: 'trim', localRef: 'palette:#fefefe', roughness: 1, metallic: 0 },
};
const C = {
  concrete: rgb('a39b8d'),
  lining: rgb('6e6c60'),
  road: rgb('535657'),
  eastApron: rgb('9c9b91'),
  yellow: rgb('cdab4a'),
  pale: rgb('d9d0b8'),
  metal: rgb('4c5353'),
  red: rgb('c13014'),
  bank: rgb('aaa59a'),
};
const sub = (a, b) => a.map((v, k) => v - b[k]);
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0);
export const componentEvidence = [];
function face(o, k, q, n, color = C[k]) {
  q = q.map((p) => p.map(Math.fround));
  for (let j = 1; j < q.length - 1; j++) {
    let t = [q[0], q[j], q[j + 1]],
      cr = cross(sub(t[1], t[0]), sub(t[2], t[0]));
    if (Math.hypot(...cr) < 1e-8) continue;
    if (n && dot(cr, n) < 0) t = [t[0], t[2], t[1]];
    o.addTriangle(
      k,
      'palette:#ffffff',
      t,
      normalFor(...t),
      t.map((p) => [p[0] + p[2], p[1]]),
      color,
    );
  }
}
export function station(s) {
  s = Math.max(0, Math.min(P.routeLength, s));
  let i = 0;
  while (i < P.stations.length - 2 && P.stations[i + 1] < s) i++;
  const a = P.nativeRoute[i],
    b = P.nativeRoute[i + 1],
    t = (s - P.stations[i]) / (P.stations[i + 1] - P.stations[i]);
  const T = [b[0] - a[0], b[1] - a[1]],
    L = Math.hypot(...T),
    V = T.map((v) => v / L);
  return {
    x: a[0] + (b[0] - a[0]) * t,
    z: a[1] + (b[1] - a[1]) * t,
    y: P.portals[0].floor + ((P.portals[1].floor - P.portals[0].floor) * s) / P.routeLength,
    V,
    N: [-V[1], V[0]],
    s,
  };
}
const pt = (f, z, y) => [f.x + f.N[0] * z, f.y + y, f.z + f.N[1] * z];
function groundAt(x, z) {
  const col = (x - terrain.origin[0]) / terrain.stepMeters;
  const row = (z - terrain.origin[1]) / terrain.stepMeters;
  const i = Math.floor(col), j = Math.floor(row), u = col - i, v = row - j;
  const [near, far] = terrain.heightsMeters.slice(j, j + 2);
  return (near[i] * (1 - u) + near[i + 1] * u) * (1 - v) +
    (far[i] * (1 - u) + far[i + 1] * u) * v - terrain.modelDatumElevationMeters;
}
const offset = (f, distance) => ({ ...f, x: f.x + f.V[0] * distance, z: f.z + f.V[1] * distance });
function profile(n, half, height, bottom = 0) {
  const spring = height - half,
    q = [
      [-half, bottom],
      [-half, spring],
    ];
  for (let i = 1; i < n; i++) {
    const a = Math.PI - (Math.PI * i) / n;
    q.push([half * Math.cos(a), spring + half * Math.sin(a)]);
  }
  q.push([half, spring], [half, bottom]);
  return q;
}
function shell(o, frames, inner, outer, caps = true) {
  const N = inner.length;
  for (const [profile, inward] of [
    [outer, false],
    [inner, true],
  ]) {
    for (let k = 1; k < frames.length; k++)
      for (let j = 0; j < N; j++) {
        if (inward && j === N - 1) continue; // The paved deck owns the floor surface.
        const i = (j + 1) % N,
          a = profile[j],
          b = profile[i],
          dz = -(b[1] - a[1]),
          dy = b[0] - a[0],
          f = frames[k - 1],
          v = inward ? -1 : 1;
        face(
          o,
          'concrete',
          [pt(f, ...a), pt(f, ...b), pt(frames[k], ...b), pt(frames[k], ...a)],
          [f.N[0] * dz * v, dy * v, f.N[1] * dz * v],
          inward ? C.lining : C.concrete,
        );
      }
  }
  if (caps)
    for (const [f, v] of [
      [frames[0], -1],
      [frames.at(-1), 1],
    ])
      for (let j = 0; j < N; j++) {
        const i = (j + 1) % N;
        face(
          o,
          'concrete',
          [pt(f, ...outer[j]), pt(f, ...outer[i]), pt(f, ...inner[i]), pt(f, ...inner[j])],
          [v * f.V[0], 0, v * f.V[1]],
        );
      }
}
function prism(o, k, a, b, half, y0, y1, backY0 = y0, color = C[k]) {
  const q = [
    pt(a, -half, y0),
    pt(a, half, y0),
    pt(a, half, y1),
    pt(a, -half, y1),
    pt(b, -half, backY0),
    pt(b, half, backY0),
    pt(b, half, y1),
    pt(b, -half, y1),
  ];
  const center = [0, 1, 2].map((k) => q.reduce((s, p) => s + p[k], 0) / 8);
  for (const ids of [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
    [0, 1, 5, 4],
    [3, 2, 6, 7],
    [0, 3, 7, 4],
    [1, 2, 6, 5],
  ]) {
    const points = ids.map((i) => q[i]),
      normal = [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / 4 - center[k]);
    face(o, k, points, normal, color);
  }
}
function box(o, k, center, size) {
  const a = {
      x: center[0] - size[0] / 2,
      y: center[1] - size[1] / 2,
      z: center[2],
      V: [1, 0],
      N: [0, 1],
    },
    b = { ...a, x: center[0] + size[0] / 2 };
  prism(o, k, a, b, size[2] / 2, 0, size[1]);
}
function portalPocket(k) {
  const { outward } = P.portals[k];
  const lip = station(k ? P.routeLength : 0);
  const apron = offset(lip, outward * apronLength);
  apron.y = groundAt(apron.x, apron.z) + 0.06;
  const end = station(k ? P.routeLength - coverLengths[k] : coverLengths[k]);
  const ring = [pt(apron, -cutHalfWidth, 0), pt(end, -cutHalfWidth, 0),
    pt(end, cutHalfWidth, 0), pt(apron, cutHalfWidth, 0)].map(([x, , z]) => [x, z]);
  return { lip, apron, ring };
}
const pockets = P.portals.map((_, i) => portalPocket(i));

function shoulderCover(o, k, lod) {
  const end = coverLengths[k];
  const crossSection = [-1, -0.6, -0.33, 0, 0.33, 0.6, 1];
  const segments = lod === 0 ? [0, 8, 16, 24, end, end + 1.25] : [0, 2.2, 5, 8, 12, 16, 20, 24, end, end + 1.25];
  const cover = segments.map((distance) => {
    const f = station(k ? P.routeLength - distance : distance);
    const width = 8 - (8 - 3.25) * Math.min(1, distance / end);
    return crossSection.map((part) => {
      const lane = part * width;
      const [x, , z] = pt(f, lane, 0);
      const measured = groundAt(x, z);
      // Loosen the near-mouth hill profile over the barrel and meet the source surface at the sides.
      const shoulderHeight = f.y + 6.75 * Math.max(0, 1 - (Math.abs(lane) / 6.25) ** 2);
      const height = Math.abs(part) === 1 ? measured - 0.12 : Math.max(measured - 0.12, shoulderHeight);
      return [x, height, z];
    });
  });
  for (let i = 1; i < cover.length; i++) {
    for (let j = 1; j < crossSection.length; j++) {
      face(o, 'bank', [cover[i - 1][j - 1], cover[i - 1][j], cover[i][j], cover[i][j - 1]], [0, 1, 0]);
    }
  }
}
function apronShoulders(o, lip, apron, outward) {
  // A graded strip meets the independent terrain on each side of the paved approach.
  for (const side of [-1, 1]) {
    const rows = [0, 0.5, 1].map((t) => {
      const f = offset(lip, t * outward * apronLength);
      f.y += t * (apron.y - lip.y);
      const pavedEdge = pt(f, side * (roadHalfWidth - 0.02), -0.015);
      const [x, , z] = pt(f, side * 4.5, 0);
      return [pavedEdge, [x, groundAt(x, z) - 0.075, z]];
    });
    for (let i = 1; i < rows.length; i++) {
      face(o, 'bank', [...rows[i - 1], ...rows[i].slice().reverse()], [0, 1, 0]);
    }
  }
}
function terminal(o, k, lod, inner) {
  const p = P.portals[k],
    s = k ? P.routeLength : 0,
    into = k ? -1 : 1,
    f = station(s),
    back = station(s + into * p.headwallDepth),
    n = [4, 8, 16, 24][lod];
  const outer = profile(n, p.headwallWidth / 2, p.headwallHeight, -0.45);
  shell(o, k ? [back, f] : [f, back], inner, outer);
  prism(o, 'road', f, back, P.tunnel.baseWidth / 2, -P.tunnel.deckThickness, 0);
  for (const side of [-1, 1]) {
    // Integral splayed wing walls are estimated; the ground remains the original independent field.
    const a = { ...f, x: f.x + f.V[0] * p.outward * 0.05, z: f.z + f.V[1] * p.outward * 0.05 },
      b = {
        ...f,
        x: f.x + f.V[0] * p.outward * p.wingwallLength,
        z: f.z + f.V[1] * p.outward * p.wingwallLength,
      };
    a.x += f.N[0] * side * (p.headwallWidth / 2 - 0.25);
    a.z += f.N[1] * side * (p.headwallWidth / 2 - 0.25);
    b.x += f.N[0] * side * (p.headwallWidth / 2 + p.wingwallSpread);
    b.z += f.N[1] * side * (p.headwallWidth / 2 + p.wingwallSpread);
    const embed = (profile) => Math.min(-0.4, groundAt(profile.x, profile.z) - profile.y - 0.5);
    prism(o, 'concrete', a, b, 0.25, embed(a), 3.3, embed(b));
  }
  const { apron } = pockets[k];
  prism(o, 'road', f, apron, roadHalfWidth, -0.22, 0, -0.22, k ? C.eastApron : C.road);
  apronShoulders(o, f, apron, p.outward);
  if (k === 0) {
    const edge = (distance, side, width) => {
      const profile = offset(f, p.outward * distance);
      profile.y += (apron.y - f.y) * distance / apronLength;
      return pt(profile, side * width, 0.018);
    };
    const spans = lod === 0 ? [[0.35, 6.65]] : [[0.35, 2.45], [2.45, 4.55], [4.55, 6.65]];
    for (const [i, [start, end]] of spans.entries()) {
      for (const side of [-1, 1]) {
        face(o, 'road', [edge(start, side, 2.32), edge(end, side, 2.32), edge(end, side, 2.47), edge(start, side, 2.47)], [0, 1, 0], i === 1 ? C.pale : C.yellow);
      }
    }
  }
  shoulderCover(o, k, lod);
  const pole = pt(f, 3.35, 1.8);
  pole[0] += f.V[0] * p.outward * p.signalOffset;
  pole[2] += f.V[1] * p.outward * p.signalOffset;
  pole[1] = groundAt(pole[0], pole[2]) + 1.75;
  box(o, 'metal', pole, [0.14, 3.6, 0.14]);
  const head = [pole[0], pole[1] + 1.7, pole[2]];
  box(o, 'metal', head, [0.26, 0.95, 0.42]);
  const red = [
    head[0] + f.V[0] * p.outward * 0.15,
    head[1] + 0.24,
    head[2] + f.V[1] * p.outward * 0.15,
  ];
  box(o, 'red', red, [0.07, 0.22, 0.22]);
  if (lod > 0) {
    const lamp = [head[0], head[1] - 0.24, head[2]];
    box(o, 'metal', lamp, [0.32, 0.23, 0.5]);
  }
  componentEvidence.push({
    kind: 'complete-terminal',
    id: p.id,
    center: p.center,
    floor: p.floor,
    trueOpenMouth: true,
    wingwalls: 2,
    signal: true,
  });
}
export function buildHouse(o, _frame, lod = 3) {
  componentEvidence.length = 0;
  const n = [4, 8, 16, 24][lod],
    h = P.tunnel.baseWidth / 2,
    inner = profile(n, h, P.tunnel.height),
    outer = profile(
      n,
      h + P.tunnel.linerThickness,
      P.tunnel.height + P.tunnel.linerThickness,
      -0.35,
    );
  const first = P.portals[0].headwallDepth,
    last = P.routeLength - P.portals[1].headwallDepth;
  const maxStep = [Infinity, 200, 80, 32][lod],
    ss = [first, last, ...P.stations.filter((s) => s > first && s < last)];
  if (Number.isFinite(maxStep)) for (let s = first + maxStep; s < last; s += maxStep) ss.push(s);
  ss.sort((a, b) => a - b);
  const unique = ss.filter((s, i) => !i || s - ss[i - 1] > 0.01),
    frames = unique.map(station);
  shell(o, frames, inner, outer, false);
  for (let i = 1; i < frames.length; i++)
    prism(o, 'road', frames[i - 1], frames[i], h, -P.tunnel.deckThickness, 0);
  componentEvidence.push({
    kind: 'whole-continuous-single-bore',
    stations: frames.length,
    from: 0,
    to: P.routeLength,
    trueThroughPassage: true,
    height: P.tunnel.height,
    baseWidth: P.tunnel.baseWidth,
  });
  terminal(o, 0, lod, inner);
  terminal(o, 1, lod, inner);
}
export const houseSkyline = (o, f) => buildHouse(o, f, 0),
  houseDistrict = (o, f) => buildHouse(o, f, 1),
  houseStreet = (o, f) => buildHouse(o, f, 2),
  houseCloseup = (o, f) => buildHouse(o, f, 3);
const root = 'content/worldgen/source/places/63/63j/las_raices_tunnel',
  mid = station(P.routeLength / 2),
  overview = [0, mid.y + 2800, 4000],
  overviewLook = [0, mid.y, 0];
const portalViews = P.portals.flatMap((p, k) => {
  const { lip } = pockets[k];
  const view = (name, distance, across, rise, target = 0) => ({
    name: `${p.id}-${name}`,
    position: pt(offset(lip, p.outward * distance), across, rise),
    lookAt: pt(offset(lip, -p.outward * target), 0, 2.6),
  });
  return [view('portal-approach', 25, 7, 6), view('open-bore', 16, 0, 3, 18),
    view('slope-and-headwall', 58, 27, 23)];
});
const [primaryView] = portalViews;
export const houseModel = {
  id: 'las_raices_tunnel',
  key: 'las_raices_tunnel',
  cell: '63/63j',
  title: 'Las Raíces Tunnel — complete existing bore and both portals',
  recipe: 'house-model.mjs',
  surfaces,
  build: buildHouse,
  category: 'transport',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-002.PROGRESS.md',
  brief:
    'Complete original single-bore road tunnel with both open portal headwalls, retaining wings and traffic signals. The deck joins the two graded aprons through the entire mapped bore. Published section dimensions and map alignment are retained, and the portal finishes follow licensed 2020 daylight photographs.',
  camera: primaryView.position,
  lookAt: primaryView.lookAt,
  portableGroundY: Math.min(...pockets.map(({ apron }) => apron.y)) - 1,
  groundCutout: {
    outline: pockets[0].ring,
    additionalOutlines: [pockets[1].ring],
    basis: 'Two narrow model-space portal openings over the original mapped bore. Their limits run from the estimated apron toes to the point where the original 64 m Terrarium terrain clears the top of the liner. The terrain grid and the placement transform remain independent of the mask.',
  },
  mediumFiContext: {
    scale: 0.5,
    groundY: 0,
    far: 24000,
    cameraYaw: -1.5,
    focus: { center: [pockets[0].lip.x, pockets[0].lip.y - 2, pockets[0].lip.z] },
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: ['concrete_plain', 'metal_painted'],
  qaCameras: [
    ...portalViews,
    { name: 'whole-original-single-bore-both-portals', position: overview, lookAt: overviewLook },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `northwest-mouth-${reviewLod}`,
    position: primaryView.position,
    lookAt: primaryView.lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `${root}/models/house-model.mjs`,
    level: 'skyline',
    export: 'houseSkyline',
    errorMeters: 0.8,
    surfaces,
    authoredLevels: {
      district: { export: 'houseDistrict', errorMeters: 0.3, surfaces },
      street: { export: 'houseStreet', errorMeters: 0.08, surfaces },
      closeup: { export: 'houseCloseup', errorMeters: 0, surfaces },
    },
  },
  limitations: [
    'The Ministry reports a 4,528 m bore, 5.9 m total height, 4.75 m base width and 4.2 m clearance. The frozen Protomaps alignment measures 4,552.335 m and retains both original endpoint positions. The underground grade is a linear estimate between the original two model floors.',
    'Portal geometry, wingwalls, grade, edge markings and hill cover are visual estimates. Each short apron slopes from the fixed mouth floor to the original grid sample 10 m outward. Each local terrain opening extends inward only to where the coarse original grid rises above the bore. The model supplies the graded deck and a shaped shoulder over the near-mouth barrel. The original terrain values and far mountainside are preserved.',
    'The daylight photographs inform the west masonry, darker asphalt and yellow edge markings, the pale east approach and red signal accents. No photographic measurements or imagery assets are part of the model.',
    'The open Terrarium raster provides approximate terrain context. Terrain at the road cut and portal heights are not surveyed, and the asset is a preview of the 2020 single-bore phase.',
  ],
  sourceLicense:
    'Original procedural geometry. OpenStreetMap contributors, ODbL 1.0, via Protomaps and versioned route and approach ways. SRTM / Tilezen Terrarium elevations. Portal palette observations from two Creative Commons Attribution-Share Alike 4.0 International daylight photos by Aeveraal. Ministry reports used for written construction facts only. See reference-rights/open-review-2026-12-17.txt.',
};
