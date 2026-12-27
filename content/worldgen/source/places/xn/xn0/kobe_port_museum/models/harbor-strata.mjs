import { outwardLevels } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
/** Raised concrete strata, actual approach cuts and roof terraces at Kobe Port Museum. */
import {
  beam,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import shape from './footprint-controls.mjs';

export const surfaces = {
  strata: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.86 },
  sill: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  recess: { graph: 'concrete_plain', slot: 'trim', metallic: 0, roughness: 0.9 },
  roof: { graph: 'membrane', slot: 'roof', metallic: 0, roughness: 0.88 },
  metal: { graph: 'metal_painted', slot: 'trim', metallic: 0.2, roughness: 0.55 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'glazing inside erosion slots',
    slot: 'window',
    metallic: 0.12,
    roughness: 0.34,
  },
  plant: {
    localRef: 'palette:#ffffff',
    name: 'planted roof terraces',
    slot: 'roof',
    metallic: 0,
    roughness: 0.97,
  },
  silhouette: {
    localRef: 'palette:#ffffff',
    name: 'tinted concrete silhouette',
    slot: 'wall',
    metallic: 0,
    roughness: 0.91,
  },
};
const tau = 2 * Math.PI;
const tone = {
  sand: rgb('999a93'),
  rock: rgb('858784'),
  pale: rgb('babab4'),
  warm: rgb('9c9d93'),
  recess: rgb('777c76'),
  shade: rgb('656963'),
  deep: rgb('393e40'),
  door: rgb('5e737b'),
  glass: rgb('455f67'),
  sill: rgb('bfc1b8'),
  roof: rgb('818784'),
  rail: rgb('4f5757'),
  grass: rgb('78865c'),
  plant: rgb('647e48'),
  newLeaf: rgb('7d9056'),
  wood: rgb('6f6754'),
  black: rgb('353d3d'),
  aqua: rgb('3d8193'),
  marker: rgb('d8e0da'),
};
const aggregate = [tone.sand, tone.rock, tone.warm, tone.rock];
const crests = [
  [0, 17.45],
  [0.56, 17.5],
  [1.15, 18.0],
  [1.49, 18.87],
  [1.85, 18.4],
  [2.25, 19.4],
  [2.51, 19.25],
  [2.7, 17.0],
  [2.91, 15.75],
  [3.1, 13.93],
  [3.36, 13.67],
  [3.64, 15.88],
  [3.91, 19.72],
  [4.2, 20.3],
  [4.53, 18.38],
  [4.87, 17.1],
  [5.15, 16.95],
  [5.6, 18.45],
  [tau, 17.45],
];
const openings = [
  { name: 'cave', low: 2.18, high: 2.56, sill: 0.079, head: [9.02, 10.27, 9.05], depth: 7.8 },
  { name: 'west food hall', low: 2.91, high: 3.25, sill: 0.1, head: [3.7, 3.8, 4.68], depth: 0.56 },
  { name: 'west glazing', low: 3.43, high: 3.77, sill: 0.08, head: [4.4, 4.45, 3.1], depth: 0.63 },
  { name: 'north stair', low: 4.53, high: 4.71, sill: 0.1, head: [4.92, 6.53, 5.95], depth: 10.55 },
  { name: 'south', low: 1.37, high: 1.75, sill: 0.12, head: [3.55, 4.19, 3.69], depth: 0.51 },
  {
    name: 'east service',
    low: 0.021,
    high: 0.18,
    sill: 0.13,
    head: [3.4, 3.55, 3.38],
    depth: 0.43,
  },
];
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const tint = (values, t) => values.map((v) => v * t);
const angle = ([x, z]) => (Math.atan2(z, x) + tau) % tau;
const cross = ([a, b], [c, d]) => a * d - b * c;

function radius(a) {
  const ray = [Math.cos(a), Math.sin(a)];
  let nearest = Infinity;
  for (let i = 0; i < shape.outline.length; i++) {
    const p = shape.outline[i],
      q = shape.outline[(i + 1) % shape.outline.length];
    const edge = [q[0] - p[0], q[1] - p[1]];
    const denominator = cross(ray, edge);
    const t = cross(p, edge) / denominator,
      u = cross(p, ray) / denominator;
    if (t > 0 && u >= -1e-7 && u <= 1 + 1e-7) nearest = Math.min(nearest, t);
  }
  return ray.map((n) => n * nearest);
}

function crest(a) {
  const b = crests.findIndex(([k]) => k >= a);
  if (b === 0) return crests[0][1];
  const [u, v] = [crests[b - 1], crests[b]];
  return u[1] + ((v[1] - u[1]) * (a - u[0])) / (v[0] - u[0]);
}

function envelope(a, y) {
  const [x, z] = radius(a);
  const reduction = Math.max(0, y - 9.3) * 0.0052;
  return [x * (1 - reduction) - 0.2 * reduction, y, z * (1 - reduction)];
}

function face(out, slot, points, intent, color) {
  let n = normalFor(...points.slice(0, 3));
  if (n.reduce((t, x, i) => t + x * intent[i], 0) < 0) {
    points = points.slice().reverse();
    n = normalFor(...points.slice(0, 3));
  }
  if (points.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      n,
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, slot, points, n, color);
}

function headAt(feature, a) {
  const u = (a - feature.low) / (feature.high - feature.low);
  const [a0, a1, a2] = feature.head;
  return u < 0.5 ? a0 + (a1 - a0) * u * 2 : a1 + (a2 - a1) * (u - 0.5) * 2;
}

function wallSpan(out, a, b, left, right, slot, color) {
  const normal = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
  const corners = [
    envelope(a, left[0]),
    envelope(b, right[0]),
    envelope(b, right[1]),
    envelope(a, left[1]),
  ];
  if (left[1] - left[0] < 0.008) corners.pop();
  else if (right[1] - right[0] < 0.008) corners.splice(2, 1);
  if (corners.length >= 3) face(out, slot, corners, normal, color);
}

function aperture(out, feature, a, b, detail) {
  const vector = [
    Math.cos((feature.low + feature.high) / 2),
    0,
    Math.sin((feature.low + feature.high) / 2),
  ];
  const front = (theta, y) => envelope(theta, y);
  const inset = (theta, y) => {
    const [x, , z] = front(theta, y);
    return [x - feature.depth * vector[0], y, z - feature.depth * vector[2]];
  };
  const [fa, fb] = [headAt(feature, a), headAt(feature, b)];
  const bottom = feature.sill;
  face(
    out,
    'recess',
    [front(a, fa), front(b, fb), inset(b, fb - 0.33), inset(a, fa - 0.33)],
    [0, -1, 0],
    tone.recess,
  );
  face(
    out,
    'sill',
    [front(a, bottom), front(b, bottom), inset(b, bottom), inset(a, bottom)],
    [0, 1, 0],
    tone.sill,
  );
  if (Math.abs(a - feature.low) < 1e-6)
    face(
      out,
      'recess',
      [front(a, bottom), front(a, fa), inset(a, fa - 0.33), inset(a, bottom)],
      [-vector[2], 0, vector[0]],
      tone.recess,
    );
  if (Math.abs(b - feature.high) < 1e-6)
    face(
      out,
      'recess',
      [front(b, bottom), front(b, fb), inset(b, fb - 0.33), inset(b, bottom)],
      [vector[2], 0, -vector[0]],
      tone.recess,
    );
  if (feature.name === 'cave' || feature.name === 'north stair') return;
  face(
    out,
    'glass',
    [inset(a, bottom), inset(b, bottom), inset(b, fb - 0.33), inset(a, fa - 0.33)],
    vector,
    tone.glass,
  );
  if (detail > 1) beam(out, 'metal', inset(a, bottom), inset(a, fa - 0.33), 0.088, 0.1, tone.rail);
}

function strata(out, detail) {
  const n = [0, 29, 48, 68][detail];
  const candidates = [
    ...(n ? Array.from({ length: n + 1 }, (_, i) => (tau * i) / n) : []),
    ...crests.map((c) => c[0]),
    ...shape.outline.map(angle),
    ...openings.flatMap((x) => [x.low, (x.low + x.high) / 2, x.high]),
  ].sort((a, b) => a - b);
  const samples = candidates.filter((x, i) => i === 0 || x - candidates[i - 1] > 0.00001);
  const fields =
    detail === 0 ? [-0.64, 0.095, 9.6, 22.0] : [-0.64, 0.095, 5.31, 10.56, 15.43, 22.0];
  for (let i = 0; i < samples.length - 1; i++) {
    const a = samples[i],
      b = samples[i + 1];
    const middle = (a + b) / 2;
    const open = openings.find((w) => w.low < middle && middle < w.high);
    for (let row = 0; row < fields.length - 1; row++) {
      const y = fields[row];
      const h = fields[row + 1];
      const ha = crest(a),
        hb = crest(b);
      const minA = open && row > 0 ? Math.max(y, headAt(open, a)) : y;
      const minB = open && row > 0 ? Math.max(y, headAt(open, b)) : y;
      const maxA = Math.max(y, Math.min(h, ha));
      const maxB = Math.max(y, Math.min(h, hb));
      if (Math.max(maxA - minA, maxB - minB) < 0.015) continue;
      const color =
        row === 0 ? tone.sill : tint(aggregate[row - 1], 0.89 + ((i + row) % 5) * 0.042);
      wallSpan(
        out,
        a,
        b,
        [Math.min(maxA, minA), maxA],
        [Math.min(maxB, minB), maxB],
        row === 0 ? 'sill' : 'strata',
        color,
      );
      if (
        detail > 1 &&
        row > 1 &&
        maxA - minA > 0.55 &&
        maxB - minB > 0.55 &&
        Math.min(ha, hb) > y + 0.2 &&
        !open
      ) {
        const normal = [Math.cos(middle), 0, Math.sin(middle)];
        const push = ([x, y, z]) => [x + normal[0] * 0.037, y, z + normal[2] * 0.037];
        face(
          out,
          'recess',
          [
            push(envelope(a, y)),
            push(envelope(b, y)),
            push(envelope(b, y + 0.097)),
            push(envelope(a, y + 0.097)),
          ],
          normal,
          tint(tone.recess, 1.19),
        );
      }
    }
    if (open) aperture(out, open, a, b, detail);
    const rim = (t, y, s) => {
      const [x, , z] = envelope(t, y);
      return [x * s, y, z * s];
    };
    const y0 = crest(a),
      y1 = crest(b);
    const t0 = Math.min(16.45, y0 - 0.52),
      t1 = Math.min(16.45, y1 - 0.52);
    const center = [0, 16.23, -1];
    const r0 = rim(a, t0, 0.87),
      r1 = rim(b, t1, 0.87);
    const in0 = rim(a, 16.23, 0.67),
      in1 = rim(b, 16.23, 0.67);
    if (detail === 0) {
      face(
        out,
        'recess',
        [rim(a, y0, 1), rim(b, y1, 1), r1, r0],
        [-Math.cos(middle), 0, -Math.sin(middle)],
        tone.recess,
      );
    } else {
      face(
        out,
        'strata',
        [rim(a, y0, 1), rim(b, y1, 1), rim(b, y1 - 0.12, 0.956), rim(a, y0 - 0.12, 0.956)],
        [0, 1, 0],
        tone.pale,
      );
      face(
        out,
        'recess',
        [rim(a, y0 - 0.12, 0.956), rim(b, y1 - 0.12, 0.956), r1, r0],
        [-Math.cos(middle), 0, -Math.sin(middle)],
        tone.recess,
      );
    }
    face(
      out,
      'plant',
      [r0, r1, in1, in0],
      [0, 1, 0],
      tint(tone.grass, 0.89 + ((i + 2) % 5) * 0.036),
    );
    face(out, 'roof', [in0, in1, center], [0, 1, 0], tone.roof);
  }
}

function outdoorStair(out, detail, { start, end, width, rise }) {
  const n = [6, 11, 21, 29][detail];
  const route = [end[0] - start[0], end[1] - start[1]];
  const length = Math.hypot(...route);
  const N = [-route[1] / length, route[0] / length];
  const point = (t, s, y) => [
    start[0] + route[0] * t + N[0] * s,
    y,
    start[1] + route[1] * t + N[1] * s,
  ];
  for (let i = 0; i < n; i++) {
    const a = i / n,
      b = (i + 1) / n,
      step = 0.1 + rise * b;
    const p = point(a, -width / 2, step),
      q = point(a, width / 2, step),
      r = point(b, width / 2, step),
      s = point(b, -width / 2, step);
    face(out, 'sill', [p, q, r, s], [0, 1, 0], tint(tone.sill, 0.9 + 0.04 * (i % 3)));
    face(
      out,
      'sill',
      [point(a, -width / 2, step - rise / n), point(a, width / 2, step - rise / n), q, p],
      [-route[0], 0, -route[1]],
      tone.recess,
    );
  }
  if (detail > 0)
    for (const side of [-1, 1]) {
      const w = side * (width / 2 - 0.075);
      beam(out, 'metal', point(0, w, 1), point(1, w, rise + 1), 0.055, 0.06, tone.rail);
      for (const t of [0.03, 0.26, 0.51, 0.75, 0.98])
        beam(
          out,
          'metal',
          point(t, w, 0.12 + rise * t),
          point(t, w, 1 + rise * t),
          0.07,
          0.07,
          tone.rail,
        );
    }
}

function entry(out, detail) {
  const start = envelope(2.38, 0);
  const edge = radius(2.38);
  const bridgeX = start[0] + 8.2;
  const mid = edge[1] - 1.65;
  const xx = bridgeX - 0.08;
  box(out, 'sill', [bridgeX, -0.1, mid - 4.0], [bridgeX + 1.3, 0.14, mid + 4.1], tone.sill);
  if (detail > 0)
    box(
      out,
      'sill',
      [bridgeX - 6.8, -0.13, mid - 4.25],
      [bridgeX + 12.33, 0.081, mid + 5.28],
      tone.sill,
    );
  outdoorStair(out, detail, {
    start: [bridgeX + 0.2, mid + 1.45],
    end: [bridgeX + 11.9, mid + 0.7],
    width: 4.45,
    rise: 4.87,
  });
  // Separate the shaded entry corridor from the adjoining occupied interior.
  box(
    out,
    'recess',
    [bridgeX + 12, -0.13, mid - 10.6],
    [bridgeX + 12.27, 10.54, mid + 11.7],
    tone.deep,
  );
  box(
    out,
    'recess',
    [bridgeX - 4.8, -0.16, mid + 5.1],
    [bridgeX + 12.1, 10.45, mid + 5.28],
    tone.shade,
  );
  box(
    out,
    'recess',
    [bridgeX - 6.6, -0.16, mid - 4.32],
    [bridgeX + 12.1, 10.45, mid - 4.15],
    tone.recess,
  );
  box(
    out,
    'recess',
    [bridgeX - 3.7, 8.99, mid - 4.2],
    [bridgeX + 12.1, 9.5, mid + 5.27],
    tone.shade,
  );
  box(out, 'recess', [bridgeX, 5.16, mid - 4.1], [bridgeX + 4.9, 5.58, mid + 5.08], tone.pale);
  box(out, 'glass', [xx, 5.54, mid - 3.84], [xx + 0.34, 9.03, mid + 5.0], tone.glass);
  if (detail > 0)
    for (const offset of [-3.7, -1.46, 0.75, 2.96, 4.96])
      box(
        out,
        'metal',
        [xx - 0.065, 5.53, mid + offset - 0.045],
        [xx + 0.11, 9.05, mid + offset + 0.045],
        tone.black,
      );
  box(
    out,
    'glass',
    [bridgeX - 4.45, 0.14, mid - 4.145],
    [bridgeX + 0.37, 3.6, mid - 3.98],
    tone.door,
  );
  box(
    out,
    'metal',
    [bridgeX - 4.52, 3.48, mid - 4.19],
    [bridgeX + 0.43, 3.68, mid - 3.9],
    tone.black,
  );
  if (detail > 0)
    for (const x of [bridgeX - 4.4, bridgeX - 3.22, bridgeX - 2.06, bridgeX - 0.89, bridgeX + 0.36])
      box(out, 'metal', [x - 0.05, 0.14, mid - 4.19], [x + 0.05, 3.57, mid - 3.94], tone.rail);
  const north = radius(4.61);
  const nx = north[0],
    nz = north[1];
  outdoorStair(out, detail, {
    start: [nx + 0.08, nz + 0.8],
    end: [nx + 0.44, nz + 13.8],
    width: 3.67,
    rise: 5.05,
  });
  box(
    out,
    'recess',
    [north[0] - 2.7, -0.03, north[1] - 0.56],
    [north[0] + 2.64, 0.13, north[1] + 1.0],
    tone.sill,
  );
  if (detail > 0)
    box(out, 'sill', [nx - 2.6, -0.16, nz + 0.88], [nx + 2.67, 0.081, nz + 15.72], tone.sill);
  box(out, 'recess', [nx - 2.6, -0.14, nz + 9.0], [nx - 2.38, 9.2, nz + 15.72], tone.recess);
  box(out, 'recess', [nx + 2.47, -0.14, nz + 9.0], [nx + 2.68, 9.2, nz + 15.72], tone.shade);
  box(out, 'recess', [nx - 2.65, 8.12, nz + 9.1], [nx + 2.7, 9.24, nz + 15.8], tone.shade);
  box(out, 'sill', [nx - 2.2, 4.93, nz + 13.67], [nx + 2.43, 5.16, nz + 15.75], tone.sill);
  box(out, 'recess', [nx - 6.7, -0.16, nz + 15.67], [nx + 5.96, 10.04, nz + 15.91], tone.deep);
  if (detail > 0)
    box(out, 'glass', [nx - 1.73, 5.16, nz + 15.59], [nx + 1.86, 7.72, nz + 15.67], tone.door);
}

function summit(out, detail) {
  box(out, 'roof', [-6.3, 16.19, -19.8], [10.8, 20.72, 12.5], tone.roof);
  box(out, 'metal', [-6.5, 20.52, -19.9], [10.94, 21.52, 12.64], tone.pale);
  box(out, 'roof', [-4.4, 20.79, -12.8], [8.9, 22.9, 4.55], tone.roof);
  box(out, 'recess', [-7.4, 16.18, 14.5], [8.75, 16.52, 25.5], tone.sill);
  box(out, 'recess', [-11.85, 14.72, -1.6], [-6.15, 15.14, 7.45], tone.sill);
  box(out, 'recess', [-7.95, 17.22, 20.36], [7.37, 17.48, 25.83], tone.sill);
  box(out, 'recess', [-5.8, 16.59, 24.98], [-0.97, 17.49, 27.21], tone.sill);
  if (detail === 0) return;
  const bars = detail > 1 ? 19 : 10;
  for (let j = 0; j < bars; j++) {
    const z = -19.68 + (j * 32.16) / (bars - 1);
    box(out, 'metal', [-6.61, 17.14, z - 0.07], [-6.3, 20.6, z + 0.09], tone.warm);
  }
  for (const [x0, x1, z] of [
    [-8, 7.4, 25.82],
    [-8, 8.8, 21.56],
  ]) {
    beam(out, 'metal', [x0, 18.46, z], [x1, 18.46, z], 0.085, 0.075, tone.rail);
    for (let i = 0; i <= (detail > 1 ? 13 : 6); i++) {
      const x = x0 + ((x1 - x0) * i) / (detail > 1 ? 13 : 6);
      beam(out, 'metal', [x, 17.48, z], [x, 18.46, z], 0.06, 0.06, tone.rail);
    }
  }
  const trees = [
    [-10.5, -22.4, 17.0, 2.55],
    [-13.2, -17.4, 17.1, 2.4],
    [-12.8, -11.7, 16.75, 2.2],
    [-14.4, -6.35, 16.0, 1.9],
    [-15.9, -1.6, 14.13, 2.75],
    [-14.5, 3, 14.6, 2.75],
    [-14.5, 8.4, 15.0, 2.6],
    [-12.95, 12.1, 16.1, 2.8],
    [-8.55, 20.6, 16.85, 2.7],
    [-6.2, 24.36, 17.1, 2.8],
    [0, 23.0, 17.35, 2.5],
    [9.15, 20.5, 17.15, 2.65],
    [11.15, 13.0, 16.75, 2.35],
    [12.2, -10.5, 16.7, 2.7],
  ];
  for (const [i, [x, z, y, h]] of trees.entries()) {
    if (detail === 1 && i % 2) continue;
    beam(out, 'metal', [x, y - 0.18, z], [x + 0.13, y + h * 0.71, z + 0.07], 0.095, 0.1, tone.wood);
    sphere(
      out,
      'plant',
      [x + 0.14, y + h * 0.77, z + 0.08],
      [h * 0.24, h * 0.36, h * 0.23],
      i % 3 ? tone.plant : tone.newLeaf,
      detail > 1 ? 7 : 5,
      4,
    );
  }
}

function build(out, detail) {
  strata(out, detail);
  entry(out, detail);
  summit(out, detail);
}
export const { buildSkyline, buildDistrict, buildStreet, buildMaster } = outwardLevels({
buildSkyline: (out) =>
  build(
    {
      addTriangle: (_slot, ...args) => out.addTriangle('silhouette', ...args),
      addQuad: (_slot, ...args) => out.addQuad('silhouette', ...args),
    },
    0,
  ),
buildDistrict: (out) => build(out, 1),
buildStreet: (out) => build(out, 2),
buildMaster: (out) => build(out, 3),
});
