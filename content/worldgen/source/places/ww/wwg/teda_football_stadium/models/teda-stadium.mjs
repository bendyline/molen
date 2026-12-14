/** The renovated TEDA bowl, four roofs, curved circulation pavilions and floodlights. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.52, metallic: 0.19 },
  fabric: { graph: 'metal_painted', slot: 'roof', roughness: 0.8, metallic: 0.08 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.14 },
  entranceGlass: {
    name: 'translucent east entrance canopy',
    localRef: 'palette:#eef5f1',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.03,
    baseColorFactor: [0.91, 0.96, 0.95, 0.7],
    alphaMode: 'BLEND',
    doubleSided: true,
  },
  grass: { localRef: 'palette:#ffffed', slot: 'wall', roughness: 0.94, metallic: 0 },
};
const trace = {
  pitch: [
    [58.05, -40.86],
    [59.72, 40.86],
    [-58.12, 40.48],
    [-59.64, -40.48],
  ],
  longRoofs: [
    [
      [58.2, -100.02],
      [59.88, -71.43],
      [-74.67, -68.02],
      [-75.31, -96.54],
    ],
    [
      [62.06, 56.81],
      [61.76, 92.55],
      [-72.04, 95.82],
      [-72.95, 60.58],
    ],
  ],
  ends: [
    [
      [128.82, -44.03],
      [133.65, 36.55],
      [80.15, 34.78],
      [78.68, -44.64],
    ],
    [
      [-88.47, -42.66],
      [-85.74, 36.51],
      [-117.13, 37.19],
      [-120.66, -42.08],
    ],
  ],
  corners: [
    [
      [78.56, -102.44],
      [85.92, -98.15],
      [95.62, -92.49],
      [105.26, -83.18],
      [111.25, -76.54],
      [113.78, -70.26],
      [111.96, -64.96],
      [107.28, -62.22],
      [99.31, -63],
      [89.96, -69.51],
      [80.07, -77.47],
      [74.72, -82.15],
      [72.38, -87.42],
      [73.62, -95.74],
    ],
    [
      [105.57, 47.51],
      [114.83, 50.91],
      [116.76, 58.09],
      [114.17, 64.84],
      [109.08, 72.09],
      [103.04, 78.48],
      [95.69, 84.87],
      [89.2, 89.01],
      [83.53, 90.64],
      [78.12, 88.31],
      [76.28, 84.24],
      [77.06, 77.58],
      [79.21, 67.26],
      [82.07, 55.24],
      [86.07, 46.38],
    ],
    [
      [-94.9, -100.78],
      [-89.19, -98.26],
      [-87.41, -91.83],
      [-87.6, -83.46],
      [-85.06, -77.18],
      [-88.7, -71.78],
      [-96.5, -65.05],
      [-100.54, -57.74],
      [-108.36, -59.08],
      [-116.41, -62.97],
      [-123.77, -65.96],
      [-124.6, -71.53],
      [-120.31, -78.88],
      [-114.92, -84.62],
      [-108.37, -91.11],
      [-101.58, -96.35],
    ],
    [
      [-98.08, 50.65],
      [-92.24, 56.54],
      [-83.55, 65],
      [-82.43, 72.07],
      [-85.76, 78.97],
      [-86.65, 86.44],
      [-88.58, 92.55],
      [-93.85, 94.88],
      [-102.37, 92.64],
      [-109.42, 88.55],
      [-114.37, 83.27],
      [-119.46, 77.23],
      [-122.13, 70.2],
      [-123.06, 64.13],
      [-120.78, 58.48],
      [-116.45, 53.98],
    ],
  ],
  floodlights: [
    [90.04, -63.79],
    [90.56, 38.73],
    [-119.27, -62.93],
    [-119.91, 41.64],
  ],
  trussLimits: [
    [
      [52.74, -102.59],
      [-73.44, -98.99],
    ],
    [
      [59.14, 95.15],
      [-67.39, 97],
    ],
  ],
  eastCanopy: [
    [21.61, 100.41],
    [31.05, 122.01],
    [-34.55, 123.65],
    [-30.04, 100.1],
  ],
  aprons: [
    [
      [18.52, 96.59],
      [30.29, 122.16],
      [19.19, 127.98],
      [-8.69, 126.66],
      [-38.07, 125.64],
      [-40.18, 113.55],
      [-33.2, 101.24],
      [-26.58, 100.47],
    ],
    [
      [-122.07, -41.29],
      [-118.02, 44.65],
      [-149.82, 47.23],
      [-153.76, -42.12],
    ],
    [
      [149.14, -48.01],
      [162.91, 40.98],
      [134.18, 41.91],
      [129.62, -43.93],
    ],
    [
      [57.13, -121.43],
      [58.61, -103.22],
      [-77.35, -99.01],
      [-74.6, -108.92],
      [-65.91, -112.45],
    ],
  ],
};
const tau = Math.PI * 2;
const roof = [0.83, 0.86, 0.85];
const soffit = [0.61, 0.64, 0.65];
const wall = [0.61, 0.64, 0.65];
const stone = [0.6, 0.59, 0.54];
const frame = [0.89, 0.89, 0.84];
const blueGlass = [0.19, 0.3, 0.34];
const clayGrey = [0.47, 0.48, 0.46];
const turf = [0.075, 0.215, 0.12];
const white = [0.88, 0.88, 0.8];
const yellow = [0.77, 0.57, 0.16];
const blue = [0.11, 0.38, 0.58];
const paleBlue = [0.23, 0.55, 0.67];
const red = [0.58, 0.19, 0.19];
const P = ([x, z], y) => [x, y, z];
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const tint = (color, n) => color.map((v) => v * n);
const plus = (a, b) => a.map((v, i) => v + b[i]);
const minus = (a, b) => a.map((v, i) => v - b[i]);
const scale = (a, b) => a.map((v) => v * b);
const avg = (points) =>
  points[0].map((_, i) => points.reduce((v, p) => v + p[i], 0) / points.length);
const signed = (x) => Math.sign(x) * Math.pow(Math.abs(x), 0.57);
const rim = (a, x, z, y) => [x * signed(Math.cos(a)), y, z * signed(Math.sin(a))];

function face(out, slot, points, color, normal) {
  const n = normalFor(...points.slice(0, 3));
  const ordered =
    !normal || n.reduce((v, x, i) => v + x * normal[i], 0) > 0 ? points : [...points].reverse();
  if (ordered.length === 3) {
    out.addTriangle(
      slot,
      'palette:#ffffff',
      ordered,
      normalFor(...ordered),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  } else quad(out, slot, ordered, normalFor(...ordered.slice(0, 3)), color);
}
function panel(out, slot, points, color) {
  face(out, slot, points, color, [0, 1, 0]);
}
function flatten(out, slot, outline, y, color) {
  const triangles = earcut(outline.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    panel(
      out,
      slot,
      triangles.slice(i, i + 3).map((index) => P(outline[index], y)),
      color,
    );
  }
}
function sides(out, slot, outline, high, low, color) {
  const winding =
    outline.reduce((n, a, i) => {
      const b = outline[(i + 1) % outline.length];
      return n + a[0] * b[1] - a[1] * b[0];
    }, 0) >= 0
      ? 1
      : -1;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      v = minus(b, a);
    face(out, slot, [P(a, low), P(b, low), P(b, high), P(a, high)], color, [
      winding * v[1],
      0,
      -winding * v[0],
    ]);
  }
}
function slab(out, slot, outline, high, low, color) {
  sides(out, slot, outline, high, low, color);
  flatten(out, slot, outline, high, color);
}

function field(out, detail) {
  slab(out, 'grass', trace.pitch, 0.24, 0, turf);
  const line = (a, b, width = 0.12) => {
    const d = minus(b, a),
      len = Math.hypot(...d);
    const w = [(-d[1] * width) / (2 * len), (d[0] * width) / (2 * len)];
    panel(
      out,
      'grass',
      [P(plus(a, w), 0.265), P(plus(b, w), 0.265), P(minus(b, w), 0.265), P(minus(a, w), 0.265)],
      white,
    );
  };
  for (let i = 0; i < 6; i++) {
    const x = -52.5 + i * 17.5;
    panel(
      out,
      'grass',
      [
        [x, 0.252, -34],
        [x + 8.75, 0.252, -34],
        [x + 8.75, 0.252, 34],
        [x, 0.252, 34],
      ],
      tint(turf, 1.12),
    );
  }
  for (const x of [-52.5, 0, 52.5]) line([x, -34], [x, 34]);
  for (const z of [-34, 34]) line([-52.5, z], [52.5, z]);
  if (detail > 0) {
    for (const end of [-1, 1]) {
      for (const half of [20.16, -20.16]) line([end * 52.5, half], [end * 36, half]);
      line([end * 36, -20.16], [end * 36, 20.16]);
      for (const column of [-3.66, 3.66])
        tube(out, 'steel', [end * 52.5, 0.24, column], [end * 52.5, 2.68, column], 0.065, white, 4);
      tube(out, 'steel', [end * 52.5, 2.68, -3.66], [end * 52.5, 2.68, 3.66], 0.065, white, 4);
    }
    const n = detail === 2 ? 24 : 14;
    for (let i = 0; i < n; i++) {
      const a = (i * tau) / n,
        b = ((i + 1) * tau) / n;
      line([9.15 * Math.cos(a), 9.15 * Math.sin(a)], [9.15 * Math.cos(b), 9.15 * Math.sin(b)]);
    }
  }
}

function seating(out, detail) {
  const sectors = [20, 36, 64][detail];
  const rows = [1, 3, 10][detail];
  const rimAt = (a, t, y) =>
    rim(a, 60.2 + t * 32.7, 41.5 + t * (33 + 5 * Math.abs(Math.sin(a))), y);
  for (let i = 0; i < sectors; i++) {
    const a = (i * tau) / sectors,
      b = ((i + 1) * tau) / sectors,
      mid = (a + b) / 2;
    const standTall = Math.abs(Math.sin(mid));
    const left = standTall > 0.76;
    const vip = detail > 0 && Math.sin(mid) < -0.74 && Math.abs(Math.cos(mid)) < 0.22;
    for (let r = 0; r < rows; r++) {
      const t = r / rows,
        u = (r + 1) / rows;
      const low = 0.4 + t * (12.85 + 10.6 * standTall),
        hi = 0.4 + u * (12.85 + 10.6 * standTall);
      const color =
        i % 8 === 0
          ? clayGrey
          : vip && r > rows * 0.62
            ? red
            : (i + Math.floor(r / 2)) % 7 === 2 || (left && r > rows * 0.7 && i % 3 === 0)
              ? yellow
              : (i + r) % 5 === 0
                ? paleBlue
                : blue;
      panel(
        out,
        'concrete',
        [rimAt(a, t, hi), rimAt(a, u, hi), rimAt(b, u, hi), rimAt(b, t, hi)],
        tint(color, 0.92 + 0.045 * (r % 4)),
      );
      if (detail > 0)
        face(
          out,
          'concrete',
          [rimAt(a, t, low), rimAt(a, t, hi), rimAt(b, t, hi), rimAt(b, t, low)],
          clayGrey,
          [-Math.cos(mid), 0, -Math.sin(mid)],
        );
    }
    if (detail > 0 && left) {
      const y = 18.15 + 2.5 * standTall;
      face(
        out,
        'glass',
        [rimAt(a, 0.69, y - 2.2), rimAt(b, 0.69, y - 2.2), rimAt(b, 0.69, y), rimAt(a, 0.69, y)],
        blueGlass,
        [-Math.cos(mid), 0, -Math.sin(mid)],
      );
    }
  }
}

function structure(out, rings, heights, detail, opening = -1) {
  const outline = rings;
  const winding =
    outline.reduce((n, a, i) => {
      const b = outline[(i + 1) % outline.length];
      return n + a[0] * b[1] - a[1] * b[0];
    }, 0) >= 0
      ? 1
      : -1;
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      d = minus(b, a);
    const normal = [winding * d[1], 0, -winding * d[0]];
    const exterior = (slot, low, high, color, u = 0, v = 1, offset = 0) => {
      const direction = scale([normal[0], normal[2]], offset / Math.hypot(d[0], d[1]));
      const p = plus(lerp(a, b, u), direction),
        q = plus(lerp(a, b, v), direction);
      face(out, slot, [P(p, low), P(q, low), P(q, high), P(p, high)], color, normal);
    };
    if (i === opening) {
      exterior('concrete', 0, 1.18, stone);
      continue;
    }
    if (detail > 0) exterior('concrete', 0, 4.85, stone);
    exterior(
      'steel',
      detail === 0 ? 0 : 4.85,
      heights[i % heights.length],
      tint(wall, 0.91 + 0.035 * (i % 4)),
    );
    if (detail > 0) {
      const cols = Math.max(1, Math.round(Math.hypot(...d) / (detail === 2 ? 9 : 15)));
      const floors = detail === 2 ? [6.1, 10.85, 15.58, 20.05] : [7.1, 15.58];
      for (let k = 0; k < cols; k++)
        for (const y of floors) {
          if (y + 1.17 > heights[i % heights.length]) continue;
          exterior('glass', y, y + 1.17, blueGlass, (k + 0.14) / cols, (k + 0.86) / cols, 0.036);
        }
    }
  }
}

function roofDeck(out, outline, innerEdges, top, detail) {
  const [a, b, c, d] = outline;
  const point = (u, v) => lerp(lerp(a, b, v), lerp(d, c, v), u);
  const y = (u, v) =>
    top +
    (innerEdges[0] + (innerEdges[1] - innerEdges[0]) * v) +
    0.85 * Math.sin(v * Math.PI) +
    0.36 * Math.sin(u * Math.PI);
  const at = (u, v, yOffset = 0) => P(point(u, v), y(u, v) + yOffset);
  const span = [3, 5, 12][detail];
  const along = [2, 3, 4][detail];
  for (let i = 0; i < span; i++)
    for (let k = 0; k < along; k++) {
      const p = i / span,
        q = (i + 1) / span,
        r = k / along,
        s = (k + 1) / along;
      panel(
        out,
        'fabric',
        [at(p, r), at(q, r), at(q, s), at(p, s)],
        tint(roof, 0.96 + 0.013 * ((i + k) % 4)),
      );
      if (detail > 0)
        face(
          out,
          'steel',
          [at(p, r, -0.47), at(q, r, -0.47), at(q, s, -0.47), at(p, s, -0.47)],
          soffit,
          [0, -1, 0],
        );
    }
  for (const [u, v, p, q] of [
    [0, 0, 0, 1],
    [1, 0, 1, 1],
    [0, 0, 1, 0],
    [0, 1, 1, 1],
  ]) {
    const a = at(u, v),
      b = at(p, q),
      c = at(p, q, -0.55),
      d = at(u, v, -0.55);
    face(out, 'steel', [a, b, c, d], frame, [
      v === q ? 0 : u < 0.5 ? 1 : -1,
      0,
      u === p ? 0 : v < 0.5 ? -1 : 1,
    ]);
  }
  return at;
}

function grandstands(out, detail) {
  for (const [i, outline] of trace.longRoofs.entries()) {
    const outer = i === 0 ? 0 : 1;
    const scale = outline.map(([x, z], k) => [
      x,
      z + (k === outer || k === 3 - outer ? (i === 0 ? 4 : -4) : i === 0 ? -2 : 2),
    ]);
    structure(out, scale, [27.7, 27.7, 27.7, 27.7], detail, i === 0 ? 1 : 3);
    roofDeck(out, outline, i === 0 ? [0, 4.4] : [4.4, 0], 27.65, detail);
  }
  for (const [i, outline] of trace.ends.entries()) {
    const volume = outline.map(([x, z]) => [x + (i === 0 ? -3 : 3), z]);
    structure(out, volume, [18.72, 18.72, 18.72, 18.72], detail, i === 0 ? 2 : 0);
    roofDeck(out, outline, [0, 0], 20.4, detail);
  }
  for (const [i, outline] of trace.corners.entries()) {
    const h = [26.2, 26.55, 26.35, 26.45][i];
    structure(out, outline, [h], detail);
    slab(out, 'fabric', outline, h + 0.34, h, roof);
  }
}

function roofTrusses(out, detail) {
  for (const [side, limits] of trace.trussLimits.entries()) {
    const sign = side === 0 ? -1 : 1;
    for (let bay = 0; bay < 11; bay++) {
      const [x, z] = lerp(...limits, bay / 10);
      const base = 4.68;
      const y = [base, 14.5, 23.7, 32, 40.6, 46.4, 49.75];
      const profile = [0, 4.9, 5.9, 3.8, -0.9, -6.9, -14.2];
      const bow = y.map((h, k) => [x, h, z + sign * profile[k]]);
      const tubeDetail = detail === 2 ? 5 : 4;
      const outer = detail === 2 ? bow : bow.filter((_, i) => i % 2 === 0);
      if (detail < 2) {
        const ribbon = (a, b, width) => {
          const offset = [width, 0, 0];
          const strip = [minus(a, offset), plus(a, offset), plus(b, offset), minus(b, offset)];
          face(out, 'steel', strip, frame, [0, 0, sign]);
          face(out, 'steel', strip, frame, [0, 0, -sign]);
        };
        for (let i = 0; i < outer.length - 1; i++) ribbon(outer[i], outer[i + 1], 0.38);
        if (detail === 1) ribbon(bow.at(-1), [x, 32.3, z - sign * 29], 0.084);
        continue;
      }
      box(out, 'concrete', [x - 1.8, 0, z - 1.7], [x + 1.8, base, z + 1.7], stone);
      tubePath(out, 'steel', outer, 0.31, frame, tubeDetail);
      if (detail === 2) {
        const chords = [1, -1].map((dir) =>
          bow.map(([x, y, z], k) => [x + dir * (1.55 - 0.24 * k), y, z - sign * (1.86 - 0.26 * k)]),
        );
        for (const parts of chords) tubePath(out, 'steel', parts, 0.234, frame, tubeDetail);
        for (let j = 0; j < bow.length - 1; j++) {
          for (const [side, parts] of chords.entries()) {
            const forward = (j + side) % 2 === 0;
            tube(
              out,
              'steel',
              forward ? bow[j] : parts[j],
              forward ? parts[j + 1] : bow[j + 1],
              0.104,
              frame,
              3,
            );
          }
        }
      }
      tube(out, 'steel', bow.at(-1), [x, 32.3, z - sign * 29], 0.095, soffit, 4);
    }
  }
}

function tower(out, point, detail) {
  const [x, z] = point;
  if (detail > 0) box(out, 'concrete', [x - 2.7, 0, z - 2.7], [x + 2.7, 0.62, z + 2.7], stone);
  const center = [x, 0, z];
  const normal = scale([-x, 0, -z], 1 / Math.hypot(x, z));
  const along = [normal[2], 0, -normal[0]];
  const conn = (y, offset) => plus([center[0], y, center[2]], scale(normal, offset));
  const mast =
    detail === 0
      ? [
          [0, 2.22],
          [23, 1.59],
          [50, 1.0],
        ]
      : [
          [0.59, 2.22],
          [12, 1.97],
          [23, 1.59],
          [34, 1.33],
          [45, 1.1],
          [50, 1.0],
        ];
  for (let i = 0; i < mast.length - 1; i++) {
    const [a, ra] = mast[i],
      [b, rb] = mast[i + 1];
    // Stepped diameter changes follow the tapered floodlight shafts.
    tube(out, 'steel', conn(a, 0), conn(b + 0.03, 0), (ra + rb) * 0.5, frame, detail === 2 ? 8 : 4);
  }
  const frames = [conn(50, 0), conn(54, 0.6), conn(59, 2.25), conn(63.82, 5.5)];
  const widths = [1.05, 2.65, 3.56, 3.7];
  const tips = frames.map((v, i) => [
    plus(v, scale(along, widths[i])),
    minus(v, scale(along, widths[i])),
  ]);
  for (let i = 1; i < tips.length; i++) {
    const [a, b] = tips[i - 1],
      [c, d] = tips[i];
    face(out, 'steel', [a, b, d, c], tint(soffit, 0.84), normal);
    if (detail > 0) {
      tube(out, 'steel', a, c, 0.16, frame, 5);
      tube(out, 'steel', b, d, 0.16, frame, 5);
      tube(out, 'steel', c, d, 0.14, frame, 4);
      const lamps = detail === 2 ? 7 : 4;
      for (let k = 0; k < lamps; k++) {
        const off = scale(normal, 0.11);
        const lamp = (p, q, t) => plus(lerp(p, q, t), off);
        face(
          out,
          'glass',
          [
            lamp(a, b, (k + 0.12) / lamps),
            lamp(a, b, (k + 0.84) / lamps),
            lamp(c, d, (k + 0.84) / lamps),
            lamp(c, d, (k + 0.12) / lamps),
          ],
          white,
          normal,
        );
      }
    }
  }
}

function stairs(out, outline, height, toe, detail) {
  const [a, b, c, d] = outline;
  const steps = [2, 5, 27][detail];
  for (let i = 0; i < steps; i++) {
    const q = i / steps,
      r = (i + 1) / steps;
    const h = toe + height * (1 - i / steps);
    const ax = lerp(a, d, q),
      bx = lerp(b, c, q),
      cx = lerp(b, c, r),
      dx = lerp(a, d, r);
    if (detail === 0) flatten(out, 'concrete', [ax, bx, cx, dx], h, stone);
    else slab(out, 'concrete', [ax, bx, cx, dx], h, 0, tint(stone, 0.96 + 0.03 * (i % 3)));
  }
}

function entries(out, detail) {
  const [a, b, c, d] = trace.eastCanopy;
  const edge = (p, q, t) => lerp(p, q, t);
  stairs(out, [a, d, c, b], 4.65, 0.42, detail);
  const diamondRows = [2, 7, 12][detail];
  const gl = [0.67, 0.73, 0.72];
  const canopyPoint = (t, u) =>
    P(
      edge(edge(a, d, t), edge(b, c, t), u),
      9.15 + 0.49 * Math.sin(u * Math.PI) + 0.21 * Math.sin(t * Math.PI),
    );
  for (let i = 0; i < diamondRows; i++) {
    const t = i / diamondRows,
      s = (i + 1) / diamondRows;
    panel(
      out,
      'entranceGlass',
      [canopyPoint(t, 0), canopyPoint(s, 0), canopyPoint(s, 1), canopyPoint(t, 1)],
      tint(gl, 0.96 + 0.04 * (i % 2)),
    );
    if (detail > 0) {
      tube(out, 'steel', canopyPoint(t, 0), canopyPoint(s, 1), 0.091, frame, 4);
      tube(out, 'steel', canopyPoint(s, 0), canopyPoint(t, 1), 0.091, frame, 4);
    }
  }
  const legs = [0, 4, 7][detail];
  for (let i = 0; i < legs; i++) {
    const t = (i + 0.5) / legs;
    const foot = canopyPoint(t, 0.68);
    const width = 1.05;
    const leg = [
      [foot[0], 1.5, foot[2]],
      [foot[0] - width, 5.87, foot[2] - 0.14],
      [foot[0], foot[1] - 0.09, foot[2]],
      [foot[0] + width, 5.87, foot[2] + 0.14],
    ];
    tubePath(out, 'steel', leg, 0.19, frame, 4, true);
  }
  stairs(out, trace.aprons[1], 4.35, 0.25, detail);
  stairs(out, trace.aprons[2].slice(2).concat(trace.aprons[2].slice(0, 2)), 3.65, 0.36, detail);
}

function build(out, detail) {
  field(out, detail);
  seating(out, detail);
  grandstands(out, detail);
  roofTrusses(out, detail);
  for (const point of trace.floodlights) tower(out, point, detail);
  entries(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
