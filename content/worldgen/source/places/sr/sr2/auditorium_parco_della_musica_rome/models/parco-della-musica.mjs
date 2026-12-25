/**
 * Auditorium Parco della Musica, Rome: three lead-clad concert halls on orange plaster hulls round an
 * open-air theatre of brick rows with travertine seats, with the glazed foyer under its front edge.
 * +X points to the Santa Cecilia hall, -X to the Petrassi hall, +Z to the Sinopoli hall; the theatre
 * opens to -Z and its middle is the origin; y = 0 is the paved square. The outlines of the halls are
 * those of OpenStreetMap (ODbL); heights and shell edges are measured in open photographs (see
 * reference-rights/open-review.md).
 */
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  trimBlock,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: surface('wall', 'brick_longformat', 0.86),
  pale: surface('trim', 'stone_limestone', 0.8),
  lead: surface('roof', 'metal_painted', 0.62, 0.12),
  hull: surface('wall', 'plaster_lime', 0.9),
  step: surface('foundation', 'concrete_plain', 0.9),
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.1 },
  lawn: { localRef: 'palette:#ffffff', slot: 'wall', roughness: 1, metallic: 0 },
};
const c = palette({
  lead: '9b9fa2',
  leadBrown: '8a8078',
  roof: 'b9bcba',
  joint: '55585a',
  rim: '6a5040',
  hull: 'c96a42',
  hullLow: 'b85c3a',
  brick: 'b0644a',
  brickDark: '93523f',
  stone: 'd9d2c4',
  paving: 'cfc8ba',
  strut: 'b7aa98',
  steel: '7d858a',
  frame: '4a4038',
  glass: '5f6a68',
  glow: '9a7552',
  lawn: '6d8443',
  stair: '9d9486',
});
const FOOT = -3;

// Outlines in the frame of the theatre, metres, from OpenStreetMap ways 27536313, 27536311, 27536312
const HALLS = [
  {
    // Santa Cecilia, the largest, east of the theatre
    ring: [
      [60.4, 41],
      [53.1, 39.1],
      [47.7, 36.8],
      [42.2, 33],
      [36.1, 24.7],
      [34.2, 15.8],
      [32.5, 5.3],
      [32.5, 0],
      [33.7, -9.8],
      [36.3, -22.6],
      [41, -28.8],
      [46.8, -33.5],
      [53.1, -36.5],
      [60.1, -38.2],
      [67.7, -38.3],
      [76.2, -37.3],
      [89.9, -35],
      [102, -32.8],
      [112, -29.6],
      [117.8, -26.7],
      [122.1, -19.8],
      [125.4, -10.4],
      [126.4, -3],
      [126.4, 4.2],
      [124.3, 17.4],
      [121.5, 24.5],
      [117.1, 30.3],
      [109.9, 34],
      [104.2, 36],
      [67.8, 40.8],
    ],
    axis: [1, 0],
    nose: [32.4, 1],
    long: 94,
    rim: [30, 28.3, 26.3, 24.8, 22.6, 23.2],
    crest: 35.2,
    front: { half: 23, low: 16.6 },
    side: [13.4, 15.6, 17.6],
    bank: [18, 5, 12, 4, 2.2, 1.2, 4.5, 1.2],
  },
  {
    // Sinopoli, south of the theatre
    ring: [
      [-26.5, 52.8],
      [-25.2, 43.7],
      [-22.7, 37.5],
      [-19.4, 33.7],
      [-14, 30.6],
      [-7.6, 29.2],
      [-0.1, 28.7],
      [8.3, 30],
      [15.7, 33.3],
      [19.4, 36.5],
      [22.5, 41],
      [23.8, 46.2],
      [23.7, 60.3],
      [23.6, 71.5],
      [22.5, 85],
      [20.8, 91.4],
      [17.9, 96.7],
      [12.6, 100.5],
      [6.7, 102.9],
      [-3.3, 103.7],
      [-9.7, 102.6],
      [-16.9, 99.8],
      [-21.5, 95.8],
      [-24.2, 91.2],
      [-26, 81.5],
    ],
    axis: [0, 1],
    nose: [-1.3, 28.6],
    long: 75,
    rim: [26.3, 24.6, 23.2, 21.6, 19.4, 20.4],
    crest: 32.8,
    front: { half: 15.4, low: 13.9 },
    side: [13, 15.2, 16.4],
    bank: [1.5, 1.2, 1.5, 3, 0.4, 0.4, 0.4, 4.5],
  },
  {
    // Petrassi, the smallest, west of the theatre
    ring: [
      [-36.4, 13.9],
      [-38.6, 16.1],
      [-43.7, 18.9],
      [-50.1, 20.1],
      [-62.1, 20],
      [-78.1, 19.7],
      [-86.9, 16.3],
      [-90.2, 12.5],
      [-92.2, 8.1],
      [-93.3, 2.5],
      [-93.3, -4.9],
      [-92, -11.7],
      [-87.1, -19.2],
      [-82, -21.4],
      [-49.7, -21.3],
      [-44.8, -20.6],
      [-40, -18.3],
      [-36.1, -12],
      [-36.3, -0.4],
    ],
    axis: [-1, 0],
    nose: [-36.1, -0.6],
    long: 57,
    rim: [25, 23.6, 22.2, 20.7, 18.8, 19.6],
    crest: 30.8,
    front: { half: 12.6, low: 13.4 },
    side: [12.7, 14.6, 15.8],
    bank: [3, 5, 3, 1.8, 1.2, 1.2, 1.2, 1.5],
  },
];
const PODIUM = 9.3;

const ease = (t) => t * t * (3 - 2 * t);
/** Values at given places along the hall (0 to 1), joined by smooth steps. */
function keyed(places, values, t) {
  let i = 0;
  while (i < places.length - 2 && t > places[i + 1]) i++;
  const k = Math.max(0, Math.min(1, (t - places[i]) / (places[i + 1] - places[i])));
  return mix(values[i], values[i + 1], ease(k));
}
const noise = (a, b) => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const tint = (rgb, k) => rgb.map((v) => v * k);
const blend = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

/** The outline as an even, rounded ring that starts at the nose, with its inward normals. */
function outlineOf(hall) {
  const { ring, nose } = hall;
  const dense = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    for (let k = 0; k < n; k++) dense.push([mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]);
  });
  let points = dense;
  for (let pass = 0; pass < 14; pass++)
    points = points.map((p, i) => {
      const a = points[(i + points.length - 1) % points.length];
      const b = points[(i + 1) % points.length];
      return [0, 1].map((k) => (a[k] + 2 * p[k] + b[k]) / 4);
    });
  let start = 0;
  points.forEach((p, i) => {
    const d = (q) => Math.hypot(q[0] - nose[0], q[1] - nose[1]);
    if (d(p) < d(points[start])) start = i;
  });
  points = [...points.slice(start), ...points.slice(0, start)];
  const run = [0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    run.push(run[i] + Math.hypot(q[0] - p[0], q[1] - p[1]));
  });
  const total = run[points.length];
  const mid = [0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
  /** Point at the distance `s` along the ring, moved `inset` toward the inside. */
  const at = (s, inset = 0) => {
    const d = ((s % total) + total) % total;
    let lo = 0;
    let hi = points.length;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (run[m] <= d) lo = m;
      else hi = m;
    }
    const get = (i) => points[(i + points.length) % points.length];
    const t = (d - run[lo]) / (run[lo + 1] - run[lo]);
    const p = [0, 1].map((k) => mix(get(lo)[k], get(lo + 1)[k], t));
    const run1 = [0, 1].map((k) => get(lo + 3)[k] - get(lo - 2)[k]);
    const size = Math.hypot(...run1);
    let n = [-run1[1] / size, run1[0] / size];
    if ((mid[0] - p[0]) * n[0] + (mid[1] - p[1]) * n[1] < 0) n = n.map((v) => -v);
    return [p[0] + n[0] * inset, p[1] + n[1] * inset];
  };
  return { at, total };
}

const tiers = [
  { around: 20, up: 1, roof: [1, 0.6], seams: false },
  { around: 40, up: 3, roof: [1, 0.84, 0.5], seams: false },
  { around: 96, up: 6, roof: [1, 0.93, 0.84, 0.72, 0.56, 0.38, 0.19], seams: true },
];

/** Pushes a point of the planted bank out of the plan of the theatre, behind its rear wall. */
function clearOfTheatre([x, z]) {
  const angle = (Math.atan2(x - CX, z - CZ) * 180) / Math.PI;
  if (Math.abs(angle) > 92) return [x, z];
  const edgeAt = facet(BACK + 0.9, angle);
  return Math.hypot(x - CX, z - CZ) < Math.hypot(edgeAt[0] - CX, edgeAt[1] - CZ) ? edgeAt : [x, z];
}

function hallModel(out, hall, lod) {
  const tier = tiers[lod];
  const { at, total } = outlineOf(hall);
  const along = (p) =>
    ((p[0] - hall.nose[0]) * hall.axis[0] + (p[1] - hall.nose[1]) * hall.axis[1]) / hall.long;
  const across = (p) =>
    (p[0] - hall.nose[0]) * -hall.axis[1] + (p[1] - hall.nose[1]) * hall.axis[0];
  const rimAt = (t) => keyed([0, 0.1, 0.24, 0.5, 0.86, 1], hall.rim, t);
  const RIM = 1.3;
  const PEAK = 0.31;

  // Roof: the middle line rises from the nose to the seam and falls to the tail
  const middle = (t) => {
    const end = t < PEAK ? rimAt(0) : rimAt(1);
    const k = t < PEAK ? (PEAK - t) / PEAK : (t - PEAK) / (1 - PEAK);
    return hall.crest - (hall.crest - end) * Math.max(0, k) ** 1.75;
  };
  const cols = tier.around;
  const rim = Array.from({ length: cols }, (_, i) => at((total * (i + 0.5)) / cols, RIM));
  const fine = Array.from({ length: 160 }, (_, i) => at((total * i) / 160, RIM));
  const widths = fine.map((p) => [along(p), Math.abs(across(p))]).sort((a, b) => a[0] - b[0]);
  const halfAt = (t) => {
    let best = 0.5;
    for (const [side, w] of widths) if (Math.abs(side - t) < 0.045 && w > best) best = w;
    return best;
  };
  const spine = (t) => {
    const s = 0.24 + 0.46 * ease(Math.max(0, Math.min(1, t)));
    return [0, 1].map((k) => hall.nose[k] + hall.axis[k] * s * hall.long);
  };
  const height = (p, edgeY, k) => {
    const t = Math.max(0, Math.min(1, along(p)));
    const w = Math.max(halfAt(t), Math.abs(across(p)));
    const v = k === 1 ? 1 : Math.abs(across(p)) / w;
    const top = Math.max(middle(t), edgeY);
    return top - (top - edgeY) * Math.max(v ** 2.2, k ** 5);
  };
  const rings = tier.roof.map((k) =>
    rim.map((p) => {
      const s = spine(along(p));
      const q = [mix(s[0], p[0], k), mix(s[1], p[1], k)];
      return [q[0], height(q, rimAt(Math.max(0, Math.min(1, along(p)))) + 0.35, k), q[1]];
    }),
  );
  const crown = rim.map((p) => {
    const s = spine(along(p));
    return [s[0], middle(along(s)), s[1]];
  });
  rings.push(crown);
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < cols; i++) {
      const n = (i + 1) % cols;
      const [a, b, d, e] = [rings[j][i], rings[j][n], rings[j + 1][n], rings[j + 1][i]];
      const color = lod ? tint(c.roof, 0.96 + 0.07 * noise(i, j + hall.long)) : c.roof;
      const far = Math.hypot(d[0] - e[0], d[2] - e[2]) < 0.02;
      face(out, 'lead', [a, b, d], up, color);
      if (!far) face(out, 'lead', [a, d, e], up, color);
    }
  // Brown edge of the roof shell
  const lip = lod ? 0.75 : 0.4;
  for (let i = 0; i < cols; i++) {
    const n = (i + 1) % cols;
    const [a, b] = [rings[0][i], rings[0][n]];
    const low = (p) => [p[0], p[1] - lip, p[2]];
    const m = [a[0] - crown[i][0], 0, a[2] - crown[i][2]];
    face(out, 'lead', [a, b, low(b), low(a)], m, c.rim);
  }
  // Seam where the front shell of the roof meets the rear one
  if (tier.seams) {
    const path = [];
    for (let k = -10; k <= 10; k++) {
      const v = k / 10;
      const s = [0, 1].map((x) => hall.nose[x] + hall.axis[x] * PEAK * hall.long);
      const w = halfAt(PEAK) * v;
      const p = [s[0] - hall.axis[1] * w, s[1] + hall.axis[0] * w];
      const edgeY = rimAt(PEAK) + 0.35;
      const top = middle(PEAK);
      path.push([p[0], top - (top - edgeY) * Math.abs(v) ** 2.2 + 0.1, p[1]]);
    }
    beamPath(out, 'lead', path, 0.55, 0.16, c.joint);
  }

  // Lead walls: a front panel between two open slits and one long shell round the rest
  const { half, low } = hall.front;
  const sideLow = (p) => keyed([0, 0.18, 0.5, 1], [hall.side[0], ...hall.side], along(p));
  const tucked = (v, tuck) =>
    v > 0.62 ? RIM * ((v - 0.62) / 0.38) ** 2 : tuck * ((0.62 - v) / 0.62) ** 2;
  const wallPoint = (s, v, front) => {
    const p = at(s);
    const top = rimAt(Math.max(0, Math.min(1, along(p)))) - 0.12;
    const bottom = front ? low : sideLow(p);
    const q = at(s, tucked(v, front ? 3.6 : 2.3) + (front ? 0 : 0.12));
    return [q[0], mix(bottom, top, v), q[1]];
  };
  const shell = (from, to, columns, front) => {
    for (let j = 0; j < tier.up; j++)
      for (let i = 0; i < columns; i++) {
        const s = (v, k) => mix(from(v), to(v), k / columns);
        const [v0, v1] = [j / tier.up, (j + 1) / tier.up];
        const quad = [
          wallPoint(s(v0, i), v0, front),
          wallPoint(s(v0, i + 1), v0, front),
          wallPoint(s(v1, i + 1), v1, front),
          wallPoint(s(v1, i), v1, front),
        ];
        const center = at(s(v0, i + 0.5), 8);
        const out2 = [quad[0][0] - center[0], 0, quad[0][2] - center[1]];
        const tone = tint(c.lead, 0.94 + 0.11 * noise(i + (front ? 0 : 500), j * 3 + hall.long));
        const old = noise(i * 1.7, hall.long) > 0.86 ? blend(tone, c.leadBrown, 0.45) : tone;
        face(out, 'lead', [quad[0], quad[1], quad[2]], out2, lod ? old : c.lead);
        face(out, 'lead', [quad[0], quad[2], quad[3]], out2, lod ? old : c.lead);
      }
  };
  const gap = (v) => (lod ? 2.1 * Math.max(0, 1 - v / 0.78) ** 0.6 : 0);
  const cut = (v) => half + 1.1 * (1 - v);
  const step = total / tier.around;
  shell(
    (v) => -cut(v),
    (v) => cut(v),
    Math.max(3, Math.round((2 * half) / step)),
    true,
  );
  shell(
    (v) => cut(v) + gap(v),
    (v) => total - cut(v) - gap(v),
    Math.round((total - 2 * half) / step),
    false,
  );

  // Hull of orange plaster under the shells, down to the terrace
  const hullCols = [10, 24, 36][lod];
  /** How much of the deep overhang at the nose the hull has at `s`; none past the slits. */
  const frontShare = (s) =>
    Math.min(s, total - s) > half - 0.5 ? 0 : Math.max(0, 1 - along(at(s)) / 0.2);
  const hull = (s, k) => {
    const p = at(s);
    const t = along(p);
    const front = frontShare(s);
    const isFront = Math.min(s, total - s) < half;
    const topY = (isFront ? low : sideLow(p)) + 0.5;
    const lines = [
      [4.6, topY + 2.4],
      [4.1, topY],
      [mix(4.6, 8.4, front), mix(topY, PODIUM, 0.55)],
      [mix(5.6, 11.5, front), PODIUM - 0.4],
    ];
    const [inset, y] = lines[k];
    const q = at(s, inset);
    return [q[0], y, q[1]];
  };
  const bands = [
    [[1, 3]],
    [
      [1, 2],
      [2, 3],
    ],
    [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  ][lod];
  for (const [k, next] of bands)
    for (let i = 0; i < hullCols; i++) {
      const [s0, s1] = [(total * i) / hullCols, (total * (i + 1)) / hullCols];
      const quad = [hull(s0, k), hull(s1, k), hull(s1, next), hull(s0, next)];
      const center = at(s0, 16);
      const out2 = [quad[0][0] - center[0], -4, quad[0][2] - center[1]];
      const color = k === 2 ? c.hullLow : c.hull;
      face(out, 'hull', [quad[0], quad[1], quad[2]], out2, color);
      face(out, 'hull', [quad[0], quad[2], quad[3]], out2, color);
    }
  // Closed wall behind the slits
  if (lod)
    for (const k of [-1, 1]) {
      const [s0, s1] = [k * (half - 2), k * (half + 5)];
      const center = at(s0, 16);
      const levels = lod > 1 ? [0, 0.3, 0.62, 0.97] : [0, 0.62, 0.97];
      const back = (s, v) => {
        const top = rimAt(Math.max(0, along(at(s)))) - 0.2;
        const q = at(s, tucked(v, 3.6) + 0.55);
        return [q[0], mix(low + 0.1, top, v), q[1]];
      };
      for (let j = 0; j + 1 < levels.length; j++) {
        const [v0, v1] = [levels[j], levels[j + 1]];
        const quad = [back(s0, v0), back(s1, v0), back(s1, v1), back(s0, v1)];
        const look = [quad[0][0] - center[0], 0, quad[0][2] - center[1]];
        face(out, 'hull', [quad[0], quad[1], quad[2]], look, c.hull);
        face(out, 'hull', [quad[0], quad[2], quad[3]], look, c.hull);
      }
      // Concrete strut and the landing of the escape stair in the slit
      const s = k * (half + 1.6);
      const [p, q] = [at(s, 2.4), at(s - k * 1.6, 6.4)];
      beam(out, 'step', [p[0], low + 0.6, p[1]], [q[0], PODIUM - 0.3, q[1]], 0.7, 0.9, c.strut);
      if (lod > 1) {
        const [u, v, w, z] = [
          at(s + k * 1, 1.4),
          at(s + k * 5.4, 1.4),
          at(s + k * 5.4, 4.2),
          at(s + k * 1, 4.2),
        ];
        const y0 = sideLow(at(s)) - 1.9;
        const loop = [u, v, w, z];
        for (const [i2, a2] of loop.entries()) {
          const b2 = loop[(i2 + 1) % 4];
          beam(out, 'step', [a2[0], y0, a2[1]], [b2[0], y0, b2[1]], 0.16, 0.24, c.steel);
          beam(
            out,
            'step',
            [a2[0], y0 + 1.1, a2[1]],
            [b2[0], y0 + 1.1, b2[1]],
            0.06,
            0.06,
            c.steel,
          );
          beam(out, 'step', [a2[0], y0, a2[1]], [a2[0], y0 + 3, a2[1]], 0.1, 0.1, c.steel);
        }
        face(
          out,
          'step',
          loop.map((r) => [r[0], y0 + 0.1, r[1]]),
          up,
          c.steel,
        );
      }
    }

  // Planted ground under the hull, falling to the edge of the terrace; from there a bank where the
  // mapped paths leave room for one, else a retaining wall
  const slopeCols = [10, 24, 48][lod];
  const sizes = hall.bank;
  const reach = (s) => {
    const x = ((s / total) % 1) * sizes.length;
    const i = Math.floor(x) % sizes.length;
    return mix(sizes[i], sizes[(i + 1) % sizes.length], ease(x - Math.floor(x)));
  };
  const rows = (s) => {
    const inner = at(s, mix(5.6, 11.5, frontShare(s)) + 0.5);
    const rim = clearOfTheatre(at(s, -0.6));
    let foot = clearOfTheatre(at(s, -0.6 - reach(s)));
    // Keep clear of the stairs at both ends and of the square
    if (foot[1] > -7 && foot[1] < 4 && Math.abs(foot[0]) < 40) foot = rim;
    const y = mix(5.2, PODIUM - 0.2, ease(Math.max(0, Math.min(1, (reach(s) - 2) / 4))));
    return [
      [inner[0], PODIUM + 0.1, inner[1]],
      [rim[0], y, rim[1]],
      [foot[0], FOOT, foot[1]],
    ];
  };
  for (let i = 0; i < slopeCols; i++) {
    const [s0, s1] = [(total * i) / slopeCols, (total * (i + 1)) / slopeCols];
    const [a, b] = [rows(s0), rows(s1)];
    const center = at(s0, 16);
    const away = [a[1][0] - center[0], 3, a[1][2] - center[1]];
    const steep = (reach(s0) + reach(s1)) / 2 < 3.4;
    for (const k of [0, 1]) {
      const quad = [a[k], b[k], b[k + 1], a[k + 1]];
      const wall = k === 1 && steep;
      for (const tri of [
        [quad[0], quad[1], quad[2]],
        [quad[0], quad[2], quad[3]],
      ])
        face(out, wall ? 'brick' : 'lawn', tri, k ? away : up, wall ? c.brick : c.lawn);
    }
  }
}

// Theatre ----------------------------------------------------------------------------------------
const CX = -0.47;
const CZ = -0.3;
const polar = (r, degrees) => {
  const t = (degrees * Math.PI) / 180;
  return [CX + r * Math.sin(t), CZ + r * Math.cos(t)];
};
/** Twelve-sided plan: corners at 15, 45 and 75 degrees; between them the edges are straight. */
const facet = (r, degrees) => {
  const middle = Math.round(degrees / 30) * 30;
  const k = Math.cos(Math.PI / 12) / Math.cos(((degrees - middle) * Math.PI) / 180);
  return polar(r * k, degrees);
};
const SLAB = 3.75;
const WALL = 11.2;
const ROWS = 14;
const RISE = 0.44;
const FRONT = 24.1;
const BACK = 38.3;
const FIRST = 25.7;
const depth = (BACK - FIRST) / ROWS;
const END = 87.4;
/** Blocks of seats between the stairs, by angle. */
const wedges = [
  [-END, -75, -61.6],
  [-58.4, -45, -31.6],
  [-28.4, -15, -1.6],
  [1.6, 15, 28.4],
  [31.6, 45, 58.4],
  [61.6, 75, END],
];
const inPlan = ([x, z], y) => [x, y, z];

function theatre(out, lod) {
  const between = (r0, y0, r1, y1, a, b, slot, color, target) =>
    face(
      out,
      slot,
      [
        inPlan(facet(r0, a), y0),
        inPlan(facet(r0, b), y0),
        inPlan(facet(r1, b), y1),
        inPlan(facet(r1, a), y1),
      ],
      target ?? up,
      color,
    );
  const inward = (a, b) => {
    const [x, z] = polar(1, (a + b) / 2);
    return [CX - x, 0, CZ - z];
  };
  const spans = wedges.flatMap(([a, m, b]) => [
    [a, m],
    [m, b],
  ]);
  const top = SLAB + ROWS * RISE;
  const seats = lod ? (lod > 1 ? 1 : 3.5) : 0;
  for (const [a, b] of spans) {
    if (!seats) between(FIRST, SLAB, BACK, top, a, b, 'brick', c.brick);
    for (let i = 0; seats && i < ROWS; i += seats) {
      const r = FIRST + i * depth;
      const [y0, y1] = [SLAB + i * RISE, SLAB + (i + seats) * RISE];
      const seat = r + 0.42 * seats;
      const lipY = lod > 1 ? y1 - 0.13 : y1;
      between(r, y0, r, lipY, a, b, 'brick', c.brickDark, inward(a, b));
      if (lod > 1) between(r, lipY, r, y1, a, b, 'pale', c.stone, inward(a, b));
      between(r, y1, seat, y1, a, b, 'pale', c.stone);
      between(seat, y1, r + depth * seats, y1, a, b, 'brick', c.brick);
    }
    // Brick wall round the top with a pale coping
    between(BACK, top, BACK, WALL, a, b, 'brick', c.brick, inward(a, b));
    between(BACK, WALL, BACK + 0.5, WALL, a, b, 'pale', c.stone);
    between(
      BACK + 0.5,
      FOOT,
      BACK + 0.5,
      WALL,
      a,
      b,
      'brick',
      c.brick,
      inward(a, b).map((v) => -v),
    );
    if (lod)
      for (const e of [a, b]) {
        if (Math.abs(e) % 30 === 15) continue;
        const side = inPlan(polar(1, e + (e === a ? -90 : 90)), 0);
        face(
          out,
          'brick',
          [
            inPlan(facet(BACK, e), top),
            inPlan(facet(BACK + 0.5, e), top),
            inPlan(facet(BACK + 0.5, e), WALL),
            inPlan(facet(BACK, e), WALL),
          ],
          [side[0] - CX, 0, side[2] - CZ],
          c.brick,
        );
      }
  }
  // Stairs between the blocks: ends of the rows and pale steps
  const lanes = [
    [-61.6, -58.4],
    [-31.6, -28.4],
    [-1.6, 1.6],
    [28.4, 31.6],
    [58.4, 61.6],
    [END, 89.9],
    [-89.9, -END],
  ];
  for (const [a, b] of lanes) {
    const n = lod > 1 ? ROWS * 2 : lod ? 7 : 1;
    if (!lod) {
      between(FIRST, SLAB, BACK, top, a, b, 'pale', c.stone);
      continue;
    }
    for (let i = 0; i < n; i++) {
      const [r0, r1] = [mix(FIRST, BACK, i / n), mix(FIRST, BACK, (i + 1) / n)];
      const [y0, y1] = [mix(SLAB, top, i / n), mix(SLAB, top, (i + 1) / n)];
      between(r0, y0, r0, y1, a, b, 'step', c.stair, inward(a, b));
      between(r0, y1, r1, y1, a, b, 'step', c.stone);
    }
    between(BACK, top, BACK + 0.5, top, a, b, 'step', c.stone);
    const rear = inward(a, b).map((v) => -v);
    between(BACK + 0.5, FOOT, BACK + 0.5, top, a, b, 'brick', c.brick, rear);
    if (lod < 2) continue;
    for (const [e, sign] of [
      [a, 1],
      [b, -1],
    ]) {
      if (Math.abs(e) > 89) continue;
      const look = inPlan(polar(1, e + 90 * sign), 0);
      for (let i = 0; i < ROWS; i++) {
        const r = FIRST + i * depth;
        const [y0, y1] = [SLAB + i * RISE, SLAB + (i + 1) * RISE];
        face(
          out,
          'brick',
          [
            inPlan(facet(r, e), y0),
            inPlan(facet(r + depth, e), y0),
            inPlan(facet(r + depth, e), y1),
            inPlan(facet(r, e), y1),
          ],
          [look[0] - CX, 0, look[2] - CZ],
          c.brickDark,
        );
      }
    }
  }
  // Front gangway on the orange slab, foyer glass under it, steps down to the square
  const corners = [-90, -75, -45, -15, 15, 45, 75, 90];
  const GLASS = 27.6;
  const FLOOR = 0.85;
  for (let i = 0; i + 1 < corners.length; i++) {
    const [a, b] = [corners[i], corners[i + 1]];
    const look = inward(a, b);
    between(FRONT, SLAB, FIRST, SLAB, a, b, 'pale', c.paving);
    between(FRONT, 3.05, FRONT, SLAB - (lod ? 0.09 : 0), a, b, 'hull', c.hull, look);
    if (lod) between(FRONT, SLAB - 0.09, FRONT, SLAB, a, b, 'pale', c.stone, look);
    between(FRONT, 3.05, GLASS, 3.05, a, b, 'hull', c.hullLow, [0, -1, 0]);
    between(GLASS, FLOOR, GLASS, 3.05, a, b, 'glass', c.glass, look);
    between(16.6, FLOOR, GLASS, FLOOR, a, b, 'pale', c.paving);
    const steps = lod > 1 ? 6 : 2;
    for (let k = 0; k < steps; k++) {
      const [r0, r1] = [mix(13.6, 16.6, k / steps), mix(13.6, 16.6, (k + 1) / steps)];
      const [y0, y1] = [k ? (FLOOR * k) / steps : -0.6, (FLOOR * (k + 1)) / steps];
      between(r0, y0, r0, y1, a, b, 'step', c.stair, look);
      between(r0, y1, r1, y1, a, b, 'pale', c.stone);
    }
    if (lod < 2) continue;
    const [p, q] = [facet(GLASS - 0.05, a), facet(GLASS - 0.05, b)];
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.55));
    for (let k = 0; k < n; k++) {
      const m = [0, 1].map((x) => mix(p[x], q[x], k / n));
      beam(out, 'step', inPlan(m, FLOOR), inPlan(m, 3.05), 0.09, 0.12, c.frame);
      if (noise(k, i) > 0.45) {
        const [m0, m1] = [0.1, 0.9].map((t) => [0, 1].map((x) => mix(p[x], q[x], (k + t) / n)));
        const lift = look.map((v) => v * 0.05);
        face(
          out,
          'glass',
          [
            [m0[0] + lift[0], FLOOR + 0.1, m0[1] + lift[2]],
            [m1[0] + lift[0], FLOOR + 0.1, m1[1] + lift[2]],
            [m1[0] + lift[0], 2.95, m1[1] + lift[2]],
            [m0[0] + lift[0], 2.95, m0[1] + lift[2]],
          ],
          look,
          c.glow,
        );
      }
    }
    // Steel rail along the front edge
    const [u, v] = [facet(FRONT + 0.15, a), facet(FRONT + 0.15, b)];
    const posts = Math.max(2, Math.round(Math.hypot(v[0] - u[0], v[1] - u[1]) / 1.4));
    for (const y of [0.35, 0.7, 1.08])
      beam(out, 'step', inPlan(u, SLAB + y), inPlan(v, SLAB + y), 0.05, 0.05, c.steel);
    for (let k = 0; k < posts; k++) {
      const m = [0, 1].map((x) => mix(u[x], v[x], k / posts));
      beam(out, 'step', inPlan(m, SLAB), inPlan(m, SLAB + 1.1), 0.06, 0.09, c.steel);
    }
  }
  // Paved square inside the steps
  const ring = [];
  for (const a of [-90, -75, -45, -15, 15, 45, 75, 90]) ring.push(facet(13.9, a));
  cap(out, 'pale', ring, 0.03, c.paving);
  // toward the street the paving falls with the ground, down to a low edge
  const [east, west] = [ring[ring.length - 1], ring[0]];
  const EDGE = -14;
  const FALL = -0.42;
  const deep = ([x, y, z]) => [x, y - 0.6, z];
  const quad = [
    inPlan(west, 0.03),
    inPlan(east, 0.03),
    [east[0], FALL, EDGE],
    [west[0], FALL, EDGE],
  ];
  face(out, 'pale', quad, up, c.paving);
  for (const [k, look] of [
    [1, [1, 0, 0]],
    [2, [0, 0, -1]],
    [3, [-1, 0, 0]],
  ]) {
    const [a, b] = [quad[k], quad[(k + 1) % 4]];
    face(out, 'pale', [a, b, deep(b), deep(a)], look, c.stone);
  }

  // Walls at both ends and the brick-lined stairs up to the gangway
  for (const k of [-1, 1]) {
    const x = (v) => CX + k * v;
    const wallBox = (x0, x1, z0, z1, y) => {
      const [lo, hi] = [Math.min(x(x0), x(x1)), Math.max(x(x0), x(x1))];
      box(out, 'brick', [lo, FOOT, z0], [hi, y, z1], c.brick);
      if (lod)
        box(out, 'pale', [lo - 0.08, y, z0 - 0.08], [hi + 0.08, y + 0.12, z1 + 0.08], c.stone);
    };
    wallBox(23.2, 38.9, -1.5, -0.35, WALL);
    wallBox(15.2, 23.2, -1.35, -0.55, 5.05);
    wallBox(14.6, 24.8, -6.1, -5.3, 5.05);
    wallBox(24.8, 25.6, -6.1, -1.5, 5.05);
    const n = lod > 1 ? 22 : lod ? 5 : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [mix(15, 22.6, i / n), mix(15, 22.6, (i + 1) / n)];
      const y = (SLAB * (i + 1)) / n;
      box(
        out,
        'pale',
        [Math.min(x(a), x(b)), i ? y - 0.5 : FOOT, -5.3],
        [Math.max(x(a), x(b)), y, -1.35],
        i % 2 ? c.stone : c.paving,
      );
    }
    box(
      out,
      'pale',
      [Math.min(x(22.6), x(24.8)), SLAB - 0.5, -5.3],
      [Math.max(x(22.6), x(24.8)), SLAB, -1.35],
      c.paving,
    );
  }
}

function auditorium(out, lod) {
  for (const hall of HALLS) hallModel(out, hall, lod);
  theatre(out, lod);
}
const sky = { grade: 0, open: [] };
export const buildMaster = outward((out) => auditorium(out, 2), { ...sky, maxTriangles: 16000 });
export const buildDistrict = outward((out) => auditorium(out, 1), { ...sky, maxTriangles: 4000 });
export const buildSkyline = outward((out) => auditorium(out, 0), { ...sky, maxTriangles: 1000 });
