/** Big Air Shougang's permanent ramp and adjacent steelworks cooling towers. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from '../site-reference.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  deck: { graph: 'membrane', slot: 'roof', roughness: 0.78, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.56, metallic: 0.2 },
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.91, metallic: 0 },
  apron: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.13 },
};

const pale = [0.84, 0.87, 0.87];
const steel = [0.43, 0.48, 0.50];
const blue = [0.08, 0.32, 0.55];
const aqua = [0.12, 0.47, 0.52];
const green = [0.23, 0.48, 0.36];
const yellow = [0.62, 0.54, 0.32];
const gray = [0.5, 0.51, 0.48];
const coolingConcrete = [0.54, 0.48, 0.41];
const glass = [0.12, 0.28, 0.35];
const tau = Math.PI * 2;

// The original 164 m venue envelope fixes scale. Intermediate sections are visual estimates.
const approach = [
  [-82, 60.1, 5.2],
  [-73, 60.1, 5.2],
  [-65, 55.9, 5.35],
  [-58, 48.7, 5.55],
  [-52, 40.6, 5.75],
  [-45, 32.2, 5.95],
  [-39, 24.3, 6.15],
  [-33, 18.25, 6.4],
  [-27, 15.0, 6.65],
  [-20, 14.0, 7.0],
  [-13, 14.4, 7.3],
  [-5, 17.25, 7.65],
];
const landing = [
  [1.5, 20.15, 10.4],
  [11, 19.45, 12.9],
  [19, 16.9, 14.4],
  [29, 12.35, 16.1],
  [39, 7.25, 17],
  [49, 3.2, 17],
  [60, 1.17, 16.8],
  [82, 0.34, 16.4],
  [102, 0.32, 17.5],
  [122, 0.31, 18.5],
];
const lowerRibbon = [
  [-65, 47.9, 7.2], [-57, 38.4, 8.3], [-47, 28.7, 8.8],
  [-38, 20.2, 9.2], [-28, 13.45, 9.5], [-20, 11.2, 9.6],
];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function edge([x, y, width], side, depth, extra = 0) {
  const groundClearance = depth > 0 ? Math.min(1, y / 2.2) : 1;
  return [x, y - depth * groundClearance, side * (width + extra)];
}

function run(out, stations, detail) {
  for (let i = 1; i < stations.length; i++) {
    const a = stations[i - 1];
    const b = stations[i];
    panel(out, 'deck', [edge(a, 1, 0), edge(b, 1, 0), edge(b, -1, 0), edge(a, -1, 0)], pale);
    panel(
      out,
      'steel',
      [edge(a, -1, 0.8), edge(b, -1, 0.8), edge(b, 1, 0.8), edge(a, 1, 0.8)],
      steel,
    );
    for (const side of [-1, 1]) {
      const outward = side > 0;
      const face = (upper, lower, slot, tint, overhang = 0) => {
        const vertices = [
          edge(a, side, lower, overhang),
          edge(b, side, lower, overhang),
          edge(b, side, upper, overhang),
          edge(a, side, upper, overhang),
        ];
        panel(out, slot, outward ? vertices : vertices.reverse(), tint);
      };
      face(0, 0.8, 'steel', steel);
      if (a[0] < 61) {
        const color = a[0] < -69 ? blue : a[0] < -30 ? aqua : a[0] < 38 ? green : yellow;
        face(-3.15, 0.03, 'glass', color, 0.07);
        face(0.82, 1.7, 'glass', color, 0.26);
        if (detail) face(-3.28, -3.09, 'steel', pale, 0.09);
      }
    }
  }
}

function spanBracing(out, a, b, detailed) {
  for (const side of [-1, 1]) {
    const lowA = [a[0], a[4], side * a[3]];
    const lowB = [b[0], b[4], side * b[3]];
    const highA = [a[0], a[1], side * a[2]];
    const highB = [b[0], b[1], side * b[2]];
    beam(out, 'steel', lowA, highA, 0.72, 0.72, steel);
    beam(out, 'steel', lowB, highB, 0.72, 0.72, steel);
    beam(out, 'steel', lowA, highB, 0.59, 0.63, steel);
    if (detailed) beam(out, 'steel', lowB, highA, 0.48, 0.5, steel);
  }
}

function supportingRibbon(out) {
  const point = ([x, y, z], side, lower) => [x, y - lower, side * z];
  for (let i = 1; i < lowerRibbon.length; i++) {
    const a = lowerRibbon[i - 1], b = lowerRibbon[i];
    for (const side of [-1, 1]) {
      const p = [point(a, side, 2.1), point(b, side, 2.1), point(b, side, 0), point(a, side, 0)];
      panel(out, 'glass', side > 0 ? p : p.reverse(), i < 3 ? aqua : green);
    }
  }
}

function startTower(out, detailed) {
  for (const x of [-81.7, -74.3])
    for (const z of [-4.22, 4.22]) {
      box(out, 'apron', [x - 0.9, -3.1, z - 0.85], [x + 0.9, 0.4, z + 0.85], gray);
      box(out, 'steel', [x - 0.34, 0.39, z - 0.34], [x + 0.34, 59.7, z + 0.34], steel);
    }
  if (!detailed) return;
  for (let y = 5; y < 57; y += 6.6) {
    box(out, 'steel', [-81.6, y, -4.25], [-74.2, y + 0.28, 4.25], steel);
    for (const side of [-1, 1]) {
      beam(out, 'steel', [-81.7, y, side * 4.19], [-74.3, y + 5.8, side * 4.19], 0.31, 0.36, steel);
    }
  }
  box(out, 'glass', [-80.8, 0.6, -1.9], [-77.5, 54.7, 1.55], glass);
}

function coolingTower(out, { center: [x, z], radius, height, base }, count, rows) {
  const radiusAt = (t) => radius * (0.53 + 0.47 * Math.pow(Math.abs((t - 0.74) / 0.74), 1.64));
  const ring = (t, inset) =>
    Array.from({ length: count }, (_, i) => {
      const theta = (-i / count) * tau;
      const r = radiusAt(t) - inset;
      return [x + r * Math.cos(theta), base + height * t, z + r * Math.sin(theta)];
    });
  for (let step = 1; step <= rows; step++) {
    const a = ring((step - 1) / rows, 0);
    const b = ring(step / rows, 0);
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      panel(
        out,
        'concrete',
        [a[i], a[j], b[j], b[i]],
        coolingConcrete.map((v) => v * (0.93 + (i % 5) * 0.019)),
      );
    }
  }
  const top = ring(1, 0);
  const internal = ring(1, 0.92);
  const below = ring((height - 19) / height, 0.92);
  const foundation = ring(0, 0);
  const foundationBelow = foundation.map(([px, y, pz]) => [px, y - 3.25, pz]);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    panel(out, 'concrete', [top[i], top[j], internal[j], internal[i]], gray);
    panel(out, 'concrete', [internal[i], internal[j], below[j], below[i]], gray);
    panel(out, 'concrete', [foundationBelow[i], foundationBelow[j], foundation[j], foundation[i]], coolingConcrete);
  }
  out.addConvexPolygon('concrete', 'palette:#ffffff', below, [0, 1, 0], (p) => [p[0], p[2]], steel);
}

function stands(out, tiers) {
  const sections = site.layout.stands;
  const point = ([inside, outside], t, y) => [
    inside[0] + (outside[0] - inside[0]) * t,
    y,
    inside[1] + (outside[1] - inside[1]) * t,
  ];
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i];
    for (let step = 0; step < tiers; step++) {
      const t0 = step / tiers, t1 = (step + 1) / tiers;
      const floor = 0.3 + t0 * 6.5;
      const top = 0.3 + t1 * 6.5;
      panel(out, 'apron', [point(a, t0, top), point(b, t0, top), point(b, t1, top), point(a, t1, top)], gray);
      panel(out, 'apron', [point(a, t0, floor), point(b, t0, floor), point(b, t0, top), point(a, t0, top)], pale);
    }
    panel(out, 'apron', [point(a, 1, -2), point(b, 1, -2), point(b, 1, 6.8), point(a, 1, 6.8)], gray);
  }
}

function lighting(out) {
  for (const [x, y, width] of approach.filter((_, index) => index % 2 === 1)) {
    for (const side of [-1, 1]) {
      const z = side * (width + 0.29);
      beam(out, 'steel', [x, y, z], [x + 0.5, y + 7, z], 0.13, 0.13, steel);
      beam(out, 'steel', [x - 0.6, y + 7, z], [x + 1.6, y + 7, z], 0.15, 0.18, pale);
    }
  }
}

// Three estimated bent locations under the landing. Keep the takeoff gap open.
// The low ends pass through both sampled terrain grids at each leg.
function landingSupports(out, sky) {
 for(const [x,y,w,base] of [[1.5,20.15,8,-10],[19,16.9,11,-5],[39,7.25,13,-4]]) {
   if(sky && x===19)continue;
   for(const side of [-1,1]){
    beam(out,'steel',[x,base,side*(w-2)],[x,y-.56,side*w],.92,.92,steel);
    if(!sky)beam(out,'steel',[x,base+1,side*(w-2)],[x,y-1.16,-side*w],.42,.42,steel);
   }
   if(!sky)beam(out,'steel',[x,y-1.07,-w-1],[x,y-1.07,w+1],.82,.85,steel);
 }
}
function venue(out, tier) {
  const master = tier === 'master';
  const sky = tier === 'skyline';
  run(out, sky ? approach.filter((_, i) => [0, 1, 4, 7, 9, 11].includes(i)) : approach, master);
  run(out, sky ? landing.filter((_, i) => [0, 2, 4, 6, 9].includes(i)) : landing, master);
  startTower(out, !sky);
  landingSupports(out, sky);
  supportingRibbon(out);
  spanBracing(out, [-65, 54.7, 5.1, 3.25, -2.35], [-45, 31.0, 5.8, 11.5, -8.5], master);
  if (!sky) spanBracing(out, [-37, 20.9, 6.1, 5.15, -9.7], [-17, 12.1, 7.05, 10.75, -9.7], master);
  stands(out, master ? 8 : sky ? 1 : 3);
  if (!sky) lighting(out);
  for (const tower of site.layout.coolingTowers)
    coolingTower(out, tower, master ? 32 : sky ? 11 : 19, master ? 13 : sky ? 3 : 7);
}

export const buildMaster = outward((out) => venue(out, 'master'), { grade: -7 });
export const buildDistrict = outward((out) => venue(out, 'district'), { grade: -7, maxTriangles: 4000 });
export const buildSkyline = outward((out) => venue(out, 'skyline'), { grade: -7, maxTriangles: 1000 });
