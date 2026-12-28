/** The stadium's mapped oval footprint and offset raised roof membrane. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  skirt: { graph: 'metal_painted', slot: 'wall', metallic: 0.28, roughness: 0.54 },
  roof: {
    localRef: 'palette:#ffffff',
    name: 'Pale coated roof fabric',
    slot: 'roof',
    metallic: 0.01,
    roughness: 0.72,
  },
  edge: { graph: 'metal_painted', slot: 'trim', metallic: 0.32, roughness: 0.58 },
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.88 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'stadium glazing',
    metallic: 0.15,
    roughness: 0.26,
    slot: 'window',
  },
};
const concrete = [0.57, 0.56, 0.55];
const pale = [0.76, 0.77, 0.73];
const silver = [0.56, 0.63, 0.68];
const membrane = [0.95, 0.95, 0.91];
const seams = [0.34, 0.39, 0.43];
const glazing = [0.13, 0.21, 0.23];
const piers = [0.31, 0.33, 0.34];
const tau = 2 * Math.PI;
const crown = [0.991, 67.59, -15.952];
const outer = [
  [18.63, 100.95],
  [-1.35, 104.21],
  [-19.02, 102.49],
  [-36.19, 97.48],
  [-51.65, 86.31],
  [-62.56, 66.4],
  [-69.14, 51.55],
  [-74.56, 33.49],
  [-76.52, 23.04],
  [-76.81, 6.78],
  [-75.49, -7.25],
  [-71.94, -18.99],
  [-67.67, -32.58],
  [-54.68, -58.86],
  [-38.49, -85.13],
  [-32.7, -93.13],
  [-24.24, -98.72],
  [-14.57, -103.66],
  [-0.87, -109.18],
  [9.52, -110.97],
  [23.69, -108.46],
  [35.31, -104.34],
  [43.65, -99.53],
  [48.73, -93.14],
  [56.21, -77.73],
  [61.12, -59.77],
  [65.56, -42.62],
  [70.08, -19.28],
  [72.54, 10.35],
  [71.18, 28.88],
  [66.95, 47.48],
  [59.98, 65.51],
  [51.02, 78.71],
  [37.6, 92.06],
];
const inner = [
  [35.34, 27.52],
  [42.85, 15.9],
  [48.05, 4.12],
  [50.93, -6.9],
  [52.23, -16.75],
  [52.53, -26.46],
  [50.35, -40.15],
  [47.71, -48.03],
  [42.61, -56.34],
  [37.33, -64.01],
  [29.45, -71.31],
  [20.63, -75.75],
  [11.46, -77.82],
  [2.54, -78.71],
  [-5.81, -77.73],
  [-15.46, -73.92],
  [-25.01, -68.27],
  [-31.53, -61.98],
  [-38.04, -53.1],
  [-43.94, -42.13],
  [-48.21, -31.33],
  [-49.35, -17.85],
  [-49.26, -2.72],
  [-48.02, 6.39],
  [-42.97, 22.13],
  [-36.94, 30.17],
  [-29.3, 38.73],
  [-20.09, 44.78],
  [-7.61, 46.39],
  [4.28, 46.82],
  [18.03, 42.06],
  [27.09, 34.52],
];
const mix = (a, b, t) => a + (b - a) * t;
const shade = (color, factor) => color.map((value) => value * factor);

function radiusAt(ring, cos, sin) {
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i];
    const [u, v] = ring[(i + 1) % ring.length];
    const cross = cos * (v - z) - sin * (u - x);
    if (Math.abs(cross) < 1e-9) continue;
    const distance = (x * v - z * u) / cross;
    const segment = (x * sin - z * cos) / cross;
    if (distance > 0 && segment >= -1e-8 && segment <= 1 + 1e-8) return distance;
  }
  throw new Error('Gocheok roof section does not intersect its documented plan ring');
}

function station(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const facade = radiusAt(outer, c, s);
  const upper = radiusAt(inner, c, s);
  return { c, s, facade, upper };
}

function point({ c, s, facade, upper }, factor, elevation, blend = 0) {
  const r = mix(facade, upper, blend) * factor;
  return [r * c, elevation, r * s];
}
function face(out, slot, points, forward, color) {
  const n = normalFor(...points.slice(0, 3));
  const normalDot = n[0] * forward[0] + n[1] * forward[1] + n[2] * forward[2];
  const p = normalDot < 0 ? [...points].reverse() : points;
  if (p.length === 3) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normalFor(...p),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  } else quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function band(out, slot, a, b, lower, upper, normal, color) {
  face(out, slot, [lower(a), lower(b), upper(b), upper(a)], normal, color);
}

function plaza(out, steps) {
  // Join the main north doors to the first plaza level. The bridge and main plazas are external.
  const toe = 116.25;
  const run = 13.1;
  for (let i = 0; i < steps; i++) {
    const progress = i / (steps - 1);
    const z = toe - run * progress;
    const y = 6.76 + 2.92 * progress;
    const westEdge = 11.4 + 11.7 * progress;
    box(out, 'slab', [-23.85 + 1.9 * progress, 4.7, 89.0], [westEdge, y, z], concrete);
  }
}

function build(out, divisions, steps, detailed) {
  const top = [0, 1, 0];
  const raised = (d) => point(d, 1, 61.3 + 1.4 * d.s, 1);
  const shellCourses = [
    (d) => point(d, 0.964, 16.35 + 1.35 * d.s),
    (d) => point(d, 0.991, 23.67 + 1.55 * d.s),
    (d) => point(d, 0.999, 34.6 + 1.66 * d.s),
    (d) => point(d, 0.985, 42.1 + 1.76 * d.s, 0.14),
    (d) => point(d, 0.998, 50.15 + 1.55 * d.s, 0.42),
    (d) => point(d, 1.0, 56.95 + 1.4 * d.s, 0.73),
    (d) => point(d, 1.0, 59.9 + 1.4 * d.s, 1),
  ];
  const roofRows = detailed ? [0.38, 0.7, 1] : [0.56, 1];
  const roofAt = (d, radius) => {
    const [x, y, z] = raised(d);
    return [mix(crown[0], x, radius), mix(crown[1], y, radius * radius), mix(crown[2], z, radius)];
  };
  for (let i = 0; i < divisions; i++) {
    const a = station((i * tau) / divisions);
    const b = station(((i + 1) * tau) / divisions);
    const normal = [a.c + b.c, 0, a.s + b.s];
    const entrance = a.s > -0.13 || a.c < -0.73;
    const base = (d) => point(d, 0.986, -0.8);
    const deck = (d) => point(d, 0.986, 9.62);
    const front = (d) => point(d, 0.914, 9.62);
    const canopySoffit = (d) => point(d, 0.914, 16.35 + 1.35 * d.s);
    band(out, 'slab', a, b, base, deck, normal, concrete);
    band(out, 'slab', a, b, deck, front, top, pale);
    band(
      out,
      entrance ? 'glass' : 'skirt',
      a,
      b,
      front,
      canopySoffit,
      normal,
      entrance ? glazing : silver,
    );
    band(out, 'slab', a, b, canopySoffit, shellCourses[0], [0, -1, 0], pale);
    if (entrance && detailed) {
      const width = tau / divisions;
      const p = station((i * tau) / divisions + 0.07 * width);
      const q = station((i * tau) / divisions + 0.25 * width);
      const lower = (d) => point(d, 0.917, 9.63);
      const upper = (d) => point(d, 0.917, 16.35 + 1.35 * d.s);
      band(out, 'edge', p, q, lower, upper, normal, i % 5 === 0 ? piers : pale);
    }
    for (let j = 0; j < shellCourses.length - 1; j++) {
      const tint = shade(silver, 0.94 + 0.009 * ((i * 3 + j) % 7) + 0.014 * j);
      band(out, 'skirt', a, b, shellCourses[j], shellCourses[j + 1], normal, tint);
    }
    band(out, 'edge', a, b, shellCourses.at(-1), raised, normal, seams);
    face(out, 'roof', [crown, roofAt(a, roofRows[0]), roofAt(b, roofRows[0])], top, membrane);
    for (let j = 0; j < roofRows.length - 1; j++) {
      const lower = (d) => roofAt(d, roofRows[j]);
      const upper = (d) => roofAt(d, roofRows[j + 1]);
      band(out, 'roof', a, b, lower, upper, top, shade(membrane, 0.98 + 0.006 * ((i + j) % 5)));
    }
    if (!detailed) continue;
    for (const j of [1, 2, 3, 4, 5]) {
      const lower = (d) => {
        const [x, y, z] = shellCourses[j](d);
        return [x * 1.00028, y + 0.14, z * 1.00028];
      };
      const upper = (d) => {
        const [x, y, z] = lower(d);
        return [x * 0.999, y + 0.33, z * 0.999];
      };
      band(out, 'edge', a, b, lower, upper, normal, seams);
    }
  }
  plaza(out, steps);
}

export const buildSkyline = (out) => build(out, 28, 3, false);
export const buildDistrict = (out) => build(out, 64, 8, true);
export const buildMaster = (out) => build(out, 108, 16, true);
