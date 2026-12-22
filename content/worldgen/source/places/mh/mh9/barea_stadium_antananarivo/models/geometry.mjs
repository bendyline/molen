import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  shell: { graph: 'concrete_panel', slot: 'wall', roughness: 0.88, metallic: 0 },
  skin: { graph: 'metal_painted', slot: 'wall', roughness: 0.69, metallic: 0.23 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.73, metallic: 0.27 },
  track: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.93, metallic: 0 },
  turf: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.92, metallic: 0 },
  seats: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.77, metallic: 0 },
  glazing: { localRef: 'palette:#ffffff', slot: 'trim', roughness: 0.49, metallic: 0.12 },
};
const concrete = [0.65, 0.65, 0.62];
const pale = [0.92, 0.89, 0.83];
const violet = [0.48, 0.48, 0.47];
const track = [0.56, 0.25, 0.22];
const greenSeats = [0.35, 0.55, 0.37];
const redSeats = [0.62, 0.29, 0.29];
const turf = [0.37, 0.53, 0.32];
const glazing = [0.22, 0.29, 0.28];

// Outer ring projected from the two ordered OSM stadium members in the authored reference.
const perimeter = [
  [66.13, 65.44],
  [72.5, 66.5],
  [76.69, 35.72],
  [101.09, 58.2],
  [117.25, 36.84],
  [126.18, 12.71],
  [126.21, -9.37],
  [121.72, -35.38],
  [108.47, -60.25],
  [91.12, -79.72],
  [72.6, -91.95],
  [51.74, -103.53],
  [25.07, -111.55],
  [-1.32, -116.36],
  [-27.18, -115.53],
  [-54.48, -107.22],
  [-78.16, -96],
  [-100.68, -78.73],
  [-113.43, -59.84],
  [-124.54, -36.52],
  [-126.21, -12.87],
  [-122.41, 10.04],
  [-112.74, 34.16],
  [-84.29, 14.31],
  [-87.94, 42],
  [-82.97, 42.8],
  [-90.72, 49.6],
  [-94.38, 74.44],
  [-75.5, 89.97],
  [-56.46, 100.75],
  [-29.96, 111.31],
  [-7, 115.89],
  [15, 116.36],
  [33.91, 114.23],
  [53.51, 106.42],
  [71.41, 94.61],
  [71.57, 74.44],
];

function face(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), tint);
}

function trackPoint([x, z], radius, y) {
  const angle = Math.atan2(z, x);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const segment = 36.2;
  const t = Math.abs(sin) > 0.001 ? radius / Math.abs(sin) : Infinity;
  const length =
    Math.abs(t * cos) <= segment
      ? t
      : segment * Math.abs(cos) +
        Math.sqrt(Math.max(0, radius * radius - segment * segment * sin * sin));
  return [length * cos, y, length * sin];
}

function deckFace(out, slot, a, b, c, d, tint) {
  face(out, slot, [a, d, c, b], tint);
}

function outside(out, corners, detail) {
  const outer = (point, y, scale) => [point[0] * scale, y, point[1] * scale];
  const facadeHeight = ([x, z]) => (z > 54 && Math.abs(x) < 92 ? 24.5 : 19.1);
  const top = corners.map((p) => outer(p, facadeHeight(p), 0.989));
  for (let i = 0; i < corners.length; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % corners.length];
    const j = (i + 1) % corners.length;
    face(
      out,
      'shell',
      [outer(a, 0, 1), outer(b, 0, 1), outer(b, 6.4, 0.998), outer(a, 6.4, 0.998)],
      concrete,
    );
    face(
      out,
      'glazing',
      [outer(a, 6.4, 0.998), outer(b, 6.4, 0.998), outer(b, 8.3, 0.998), outer(a, 8.3, 0.998)],
      glazing,
    );
    const edgeA = outer(a, 8.3, 0.998);
    const edgeB = outer(b, 8.3, 0.998);
    const fold = [
      (a[0] + b[0]) * 0.509,
      (top[i][1] + top[j][1]) * 0.324 + 3.2,
      (a[1] + b[1]) * 0.509,
    ];
    for (const [a, b, shade] of [
      [edgeA, edgeB, pale],
      [edgeB, top[j], concrete],
      [top[j], top[i], pale],
      [top[i], edgeA, violet],
    ]) {
      const points = [a, b, fold];
      out.addTriangle(
        'skin',
        'palette:#ffffff',
        points,
        normalFor(...points),
        [
          [0, 0],
          [1, 0],
          [0.5, 1],
        ],
        shade,
      );
    }
    if (detail > 0) {
      const inner = outer(a, 0, 0.968);
      const d = normalizePost(a);
      box(
        out,
        'shell',
        [inner[0] - d, 0, inner[2] - d],
        [inner[0] + d, 7.55, inner[2] + d],
        concrete,
      );
    }
  }
  return top;
}

function normalizePost([x, z]) {
  return 0.9 + Math.abs(x + z) * 0.0018;
}

function bowl(out, corners, outsideRing, detail) {
  const rows = [4, 8, 13][detail];
  for (let i = 0; i < corners.length; i++) {
    const j = (i + 1) % corners.length;
    const a = corners[i];
    const b = corners[j];
    const innerA = trackPoint(a, 48.35, 1.45);
    const innerB = trackPoint(b, 48.35, 1.45);
    const point = (outer, inner, t, lift) => [
      inner[0] + (outer[0] - inner[0]) * t,
      inner[1] + (outer[1] - inner[1]) * t + lift,
      inner[2] + (outer[2] - inner[2]) * t,
    ];
    const stepA = (0.5 * (outsideRing[i][1] - 1.45)) / rows;
    const stepB = (0.5 * (outsideRing[j][1] - 1.45)) / rows;
    for (let k = 0; k < rows; k++) {
      const t = (k + 1) / rows;
      const u = k / rows;
      const a0 = point(outsideRing[i], innerA, u, 0);
      const b0 = point(outsideRing[j], innerB, u, 0);
      const a1 = point(outsideRing[i], innerA, t, -stepA);
      const b1 = point(outsideRing[j], innerB, t, -stepB);
      const c =
        i % 10 === 3 || i % 10 === 4 || (i > corners.length * 0.64 && k > rows * 0.74)
          ? redSeats
          : greenSeats;
      deckFace(out, 'seats', a0, b0, b1, a1, c);
      deckFace(
        out,
        'shell',
        a1,
        b1,
        point(outsideRing[j], innerB, t, 0),
        point(outsideRing[i], innerA, t, 0),
        concrete,
      );
    }
  }
}

function oval(out, detail) {
  const r = detail === 0 ? 24 : 48;
  const sweep = Array.from({ length: r }, (_, i) => {
    const a = (-2 * Math.PI * i) / r;
    return [Math.cos(a), Math.sin(a)];
  });
  const trim = [0.84, 0.83, 0.72];
  const top = sweep.map((p) => trackPoint(p, 48.39, 0.92));
  const ground = [0, 0.92, 0];
  for (let i = 0; i < r; i++) {
    const j = (i + 1) % r;
    const points = [ground, top[i], top[j]];
    out.addTriangle(
      'track',
      'palette:#ffffff',
      points,
      [0, 1, 0],
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      track,
    );
    if (detail > 0) {
      const count = detail === 2 ? 8 : 4;
      for (let lane = 0; lane < count; lane++) {
        const dist = 37.1 + (lane * 10.71) / count;
        face(
          out,
          'seats',
          [
            trackPoint(sweep[i], dist, 0.933),
            trackPoint(sweep[j], dist, 0.933),
            trackPoint(sweep[j], dist - 0.055, 0.933),
            trackPoint(sweep[i], dist - 0.055, 0.933),
          ],
          trim,
        );
      }
    }
  }
  const stripes = [4, 8, 12][detail];
  for (let i = 0; i < stripes; i++) {
    const x = -54.5 + (i * 109) / stripes;
    box(
      out,
      'turf',
      [x, 0.93, -35.2],
      [x + 109 / stripes, 0.96, 35.2],
      i % 2 ? turf : [0.4, 0.56, 0.337],
    );
  }
  if (detail > 0) {
    for (const x of [-53.7, 0, 53.7]) {
      box(out, 'seats', [x - 0.08, 0.96, -34.28], [x + 0.08, 0.971, 34.28], trim);
    }
    for (const z of [-34.28, 34.28]) {
      box(out, 'seats', [-53.75, 0.96, z - 0.08], [53.75, 0.971, z + 0.08], trim);
    }
  }
}

function mainStand(out, detail) {
  const left = -72;
  const right = 58;
  const runs = [3, 7, 13][detail];
  for (let i = 0; i < runs; i++) {
    const a = left + ((right - left) * i) / runs;
    const b = left + ((right - left) * (i + 1)) / runs;
    const camber = (x) => 3.3 * (1 - (x / 74) ** 2);
    const back = (x) => 105 - 0.0041 * x * x;
    const coords = (x, n, front) =>
      front ? [x, 33 + camber(x) + n, 57] : [x, 37.4 + camber(x) + n, back(x)];
    for (const [n, tint] of [
      [0, pale],
      [-0.48, violet],
    ]) {
      const roof = [
        coords(a, n, true),
        coords(b, n, true),
        coords(b, n, false),
        coords(a, n, false),
      ];
      face(out, 'roof', n === 0 ? roof.reverse() : roof, tint);
    }
    face(
      out,
      'skin',
      [coords(a, 0, true), coords(b, 0, true), coords(b, -0.48, true), coords(a, -0.48, true)],
      pale,
    );
    if (detail > 0 || i % 2 === 0) {
      beam(
        out,
        'shell',
        [a, 23.78, back(a) - 1.15],
        coords(a, -0.48, true),
        0.28,
        detail === 2 ? 0.51 : 0.42,
        concrete,
      );
      beam(out, 'shell', [a, 23.9, back(a) - 1.15], coords(a, -0.48, false), 0.48, 0.53, concrete);
    }
  }
  for (const [x, z] of [
    [-91, -76],
    [89, -70],
    [-95, 63],
    [80, 83],
  ]) {
    const ring = (y, r) => [
      [x - r, y, z + r],
      [x + r, y, z + r],
      [x + r, y, z - r],
      [x - r, y, z - r],
    ];
    loft(out, 'skin', [ring(0, 0.7), ring(39.6, 0.28), ring(44, 0.26)], concrete);
    box(out, 'skin', [x - 2.63, 42.2, z - 0.34], [x + 2.63, 44.5, z + 0.34], concrete);
    if (detail > 0) {
      for (const n of [-1.93, -0.91, 0.11, 1.13, 2.15]) {
        box(out, 'roof', [x + n - 0.38, 42.51, z - 0.36], [x + n + 0.38, 44.18, z + 0.36], pale);
      }
    }
  }
}

function stadium(out, detail) {
  const corners = detail === 0 ? perimeter.filter((_, i) => i % 2 === 0) : perimeter;
  const outerRing = outside(out, corners, detail);
  // End concourses extend past the seating rake on both sides of the main stand.
  const concourse = (p) => p === perimeter[2] || p === perimeter[23];
  bowl(
    out,
    corners.filter((p) => !concourse(p)),
    outerRing.filter((_, i) => !concourse(corners[i])),
    detail,
  );
  oval(out, detail);
  mainStand(out, detail);
}

export const buildSkyline = outward((out) => stadium(out, 0));
export const buildDistrict = outward((out) => stadium(out, 1));
export const buildMaster = outward((out) => stadium(out, 2));
