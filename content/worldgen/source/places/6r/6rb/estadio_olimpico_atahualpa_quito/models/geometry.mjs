import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  body: { graph: 'plaster_lime', slot: 'wall', roughness: 0.93, metallic: 0 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.86, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.72, metallic: 0.21 },
  sport: { localRef: 'palette:#ffffff', slot: 'foundation', roughness: 0.88, metallic: 0 },
};
const white = [0.78, 0.76, 0.7];
const wallGrey = [0.6, 0.58, 0.52];
const base = [0.42, 0.4, 0.35];
const terrace = [0.4, 0.37, 0.29];
const terraceRiser = [0.25, 0.23, 0.18];
const shell = [0.82, 0.8, 0.74];
const shellTop = [0.5, 0.46, 0.38];
const roofBrown = [0.34, 0.3, 0.24];
const rib = [0.72, 0.7, 0.64];
const yellow = [0.7, 0.42, 0.05];
const blue = [0.09, 0.15, 0.36];
const red = [0.52, 0.11, 0.09];
const steel = [0.42, 0.44, 0.44];
const glass = [0.07, 0.1, 0.12];
const lamp = [0.86, 0.87, 0.84];
const track = [0.47, 0.17, 0.12];
const stair = [0.5, 0.34, 0.14];
const gallery = [0.09, 0.09, 0.09];
const lane = [0.62, 0.32, 0.24];
const turf = [0.16, 0.33, 0.1];
const stripe = [0.21, 0.4, 0.13];
const line = [0.86, 0.86, 0.8];
const rust = [0.36, 0.19, 0.14];
const sky = [0.13, 0.3, 0.55];
const orange = [0.72, 0.16, 0.03];
const green = [0.04, 0.2, 0.11];

/** Seating rim: OpenStreetMap way 24611185, drawn straight behind the covered stand. */
const rim = [
  [-124.6, -7.96],
  [-121.66, 17.88],
  [-115.03, 37.29],
  [-97.93, 58.6],
  [-72.83, 74.7],
  [-55.35, 82.11],
  [-35.55, 86.2],
  [-31, 71.6],
  [0, 72.6],
  [30, 71.6],
  [32.02, 86.2],
  [64.71, 75.95],
  [87.38, 63.35],
  [108.99, 42.51],
  [120.92, 15.36],
  [124.6, -5.9],
  [119.74, -32.27],
  [108.19, -53.52],
  [94.02, -70.96],
  [77.06, -81.81],
  [60.6, -88.8],
  [38.15, -95.59],
  [3, -98.85],
  [-31.75, -96.66],
  [-59.08, -89.59],
  [-85.7, -78.36],
  [-102.03, -62.52],
  [-112.73, -47.65],
  [-121.3, -27.87],
];
/** Inner edge of the seating: OpenStreetMap way 275593576, the inner ring of relation 3666555. */
const edge = [
  [-90.5, -8.3],
  [-88.5, 9.6],
  [-84.8, 20.5],
  [-73.7, 34.4],
  [-64.1, 41.8],
  [-43.9, 50.4],
  [-30.8, 54.1],
  [-19.5, 55.7],
  [0.4, 57.7],
  [18, 57.7],
  [28.7, 56.4],
  [42.2, 53.8],
  [54.9, 47.7],
  [71.3, 38.5],
  [85.3, 25],
  [93, 7.2],
  [95, -4.6],
  [92.1, -20.3],
  [84.4, -34.5],
  [75.7, -45.3],
  [57.5, -56.4],
  [37.1, -63.3],
  [19.8, -67.2],
  [4.9, -68.5],
  [-9.6, -68.6],
  [-26.5, -65.7],
  [-47.4, -60.3],
  [-66.2, -52.3],
  [-76.1, -42.7],
  [-83.1, -32.9],
  [-88.6, -19.9],
];
/** West building under and behind the canopy: the mapped corners of way 622168887. */
const westBlock = [
  [-31, 72],
  [-35.55, 81],
  [-36.65, 91.91],
  [-25.82, 93.18],
  [-25.19, 98.44],
  [20.56, 98.85],
  [21.04, 93.18],
  [32.94, 92.84],
  [32.02, 81],
  [30, 72],
];
/** Mapped middle of the pitch (way 62346255). */
const middle = [0.3, -4.9];
const coveredTop = 16.6;
/** The stands are 2.7 m higher toward the hill in the east than along the street in the west. */
const ramp = (z) => Math.min(1, Math.max(0, (z + 20) / 75));
const rowTop = (z) => 14.9 - 2.7 * ramp(z);
const wallTop = (z) => 19.4 - 6.5 * ramp(z);

const face = (out, slot, p, tint) => quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
const at = ([x, z], y) => [x, y, z];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Where the ray from the middle of the pitch to a rim point crosses the inner edge. */
function inner([x, z]) {
  const dx = x - middle[0],
    dz = z - middle[1];
  for (let i = 0; i < edge.length; i++) {
    const [ax, az] = edge[i],
      [bx, bz] = edge[(i + 1) % edge.length];
    const ex = bx - ax,
      ez = bz - az,
      d = dx * ez - dz * ex;
    if (Math.abs(d) < 1e-9) continue;
    const t = ((ax - middle[0]) * ez - (az - middle[1]) * ex) / d,
      u = ((ax - middle[0]) * dz - (az - middle[1]) * dx) / d;
    if (t > 0 && u >= 0 && u <= 1) return [middle[0] + dx * t, middle[1] + dz * t];
  }
  throw new Error('The rim point does not see the inner edge');
}

/** Painted seats beside and below the canopy, bare weathered terraces elsewhere. */
function seats(x, z, upper) {
  if (z < -80 && x > 30 && x < 70) return [rust, rust.map((v) => v * 0.62)];
  if (z < 60 || x < -75 || x > 77) return [terrace, terraceRiser];
  const tint = x < -33 ? red : x > 31 ? blue : upper ? yellow : x < 0 ? red : blue;
  return [tint, tint.map((v) => v * 0.62)];
}

function bowl(out, detail) {
  const points =
    detail === 0 ? rim.filter((p, i) => i % 2 === 0 || Math.abs(p[1] - 71.6) < 1) : rim;
  const tiers = [
    [0.02, 0.36, 2.3, 5, [1, 1, 5][detail], false],
    [0.42, 0.95, 6, 0, [1, 3, 10][detail], true],
  ];
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      a0 = inner(a),
      b0 = inner(b);
    const [mx, mz] = mix(a, b, 0.5);
    const covered = mz > 71 && mx > -36 && mx < 33;
    // Heights may differ at the two ends of a block: [at a, at b].
    const both = (y) => (Array.isArray(y) ? y : [y, y]);
    const strip = (t, u, y, v, tint, slot = 'deck') => {
      const [ya, yb] = both(y),
        [va, vb] = both(v);
      face(
        out,
        slot,
        [
          at(mix(a0, a, t), ya),
          at(mix(a0, a, u), va),
          at(mix(b0, b, u), vb),
          at(mix(b0, b, t), yb),
        ],
        tint,
      );
    };
    // Bare foot and yellow wall along the track, blue wall with a yellow rail between the two tiers.
    strip(0, 0, 0.3, 1.9, base, 'body');
    strip(0, 0, 1.9, 3.1, yellow, 'body');
    if (detail === 0) {
      strip(0, 0.02, 3.1, 2.3, yellow, 'body');
      strip(0.36, 0.36, 5, 6.6, blue, 'body');
      strip(0.36, 0.42, 6.6, 6, base);
    } else {
      strip(0, 0.02, 3.1, 3.1, yellow, 'body');
      strip(0.02, 0.02, 3.1, 2.3, yellow, 'body');
      strip(0.36, 0.36, 5, 6.6, blue, 'body');
      strip(0.36, 0.375, 6.6, 6.6, yellow, 'body');
      strip(0.375, 0.375, 6.6, 5.7, blue, 'body');
      strip(0.375, 0.42, 5.7, 5.7, base);
    }
    const rows2 = covered ? [coveredTop, coveredTop] : [rowTop(a[1]), rowTop(b[1])];
    for (const [t0, end, y0, y1, rows, upper] of tiers) {
      const [tread, riser] = seats(mx, mz, upper);
      const t1 = upper && covered ? 1 : end;
      const high = upper ? rows2 : [y1, y1];
      const level = (f) => high.map((h) => y0 + (h - y0) * f);
      for (let row = 0; row < rows; row++) {
        const t = t0 + ((t1 - t0) * row) / rows,
          u = t0 + ((t1 - t0) * (row + 1)) / rows,
          y = level(row / rows),
          v = level((row + 1) / rows);
        // Far away the treads and their shaded risers run together into one middle tone.
        if (detail === 0)
          strip(
            t,
            u,
            y,
            v,
            tread.map((c, i) => 0.55 * c + 0.45 * riser[i]),
          );
        else {
          strip(t, u, y, y, tread);
          strip(u, u, y, v, riser);
        }
      }
      if (detail > 0 && !covered) {
        // Painted stair up the edge of the block, just over the row noses.
        const w0 = mix(a0, b0, 0.06),
          w1 = mix(a, b, 0.06),
          rise = (high[0] - y0) / rows,
          lift = detail === 1 ? rise + 0.1 : rise + 0.08;
        face(
          out,
          'deck',
          [
            at(mix(a0, a, t0), y0 + lift),
            at(mix(a0, a, t1), high[0] + 0.08),
            at(mix(w0, w1, t1), high[0] + 0.08),
            at(mix(w0, w1, t0), y0 + lift),
          ],
          stair,
        );
      }
    }
    if (covered) continue;
    const top = [wallTop(a[1]), wallTop(b[1])];
    // Walk behind the last row and the white wall of its kiosks.
    strip(0.95, 0.985, rows2, rows2, base);
    strip(0.985, 0.985, rows2, top, white, 'body');
    strip(0.985, 1, top, top, white, 'body');
    // Outer faces run the other way round than the faces toward the pitch.
    const wall = (y, v, t, tint) => {
      const [ya, yb] = both(y),
        [va, vb] = both(v),
        p = mix(a0, a, t),
        q = mix(b0, b, t);
      face(out, 'body', [at(p, ya), at(q, yb), at(q, vb), at(p, va)], tint);
    };
    wall(-3.5, 1.5, 1, wallGrey);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (Math.min(a[1], b[1]) < 30) {
      wall(1.5, top, 1, white);
      if (detail === 2) kiosks(out, a, b, a0, b0, length, rows2);
      continue;
    }
    // On the street side a long opening runs under the rim, divided by thin piers.
    wall(1.5, 7.1, 1, white);
    wall(10.9, top, 1, white);
    if (detail === 0) wall(7.1, 10.9, 1, gallery);
    else {
      strip(0.97, 1, 7.1, 7.1, white, 'body');
      wall(7.1, 10.9, 0.97, gallery);
      strip(1, 0.97, 10.9, 10.9, wallGrey, 'body');
      const n = Math.max(1, Math.round(length / (detail === 2 ? 5.5 : 16)));
      for (let k = 0; k < n; k++) {
        const [x, z] = mix(mix(a0, a, 0.997), mix(b0, b, 0.997), k / n);
        beam(out, 'body', [x, 7, z], [x, 11, z], 0.5, 0.5, white);
      }
    }
  }
}

/** Yellow doors, dark windows and green shutters in the white wall behind the last row. */
function kiosks(out, a, b, a0, b0, length, level) {
  const n = Math.round(length / 4.5);
  for (let k = 0; k < n; k++) {
    const kind = (k + Math.round(Math.abs(a[0]))) % 4;
    if (kind === 3) continue;
    const half = [0.5, 0.9, 1.3][kind] / length,
      low = [0, 1.1, 0.4][kind],
      high = [2, 2, 2.2][kind];
    const c = (k + 0.5) / n,
      y = level[0] + (level[1] - level[0]) * c;
    const p = mix(mix(a0, a, 0.981), mix(b0, b, 0.981), c - half),
      q = mix(mix(a0, a, 0.981), mix(b0, b, 0.981), c + half);
    face(
      out,
      'trim',
      [at(p, y + low), at(q, y + low), at(q, y + high), at(p, y + high)],
      [yellow, glass, green][kind],
    );
  }
}

function field(out, detail) {
  const around = edge.map((p) => at(p, 0.36));
  for (let i = 0; i < edge.length; i++)
    out.addTriangle(
      'sport',
      'palette:#ffffff',
      [at(middle, 0.36), around[i], around[(i + 1) % edge.length]],
      [0, 1, 0],
      [
        [0.5, 0.5],
        [0, 0],
        [1, 0],
      ],
      turf,
    );
  // Standard 400 m track: straights of 84.39 m, inner radius 36.5 m, eight lanes in four painted pairs.
  const n = [4, 8, 18][detail];
  const oval = (r) => {
    const ring = [];
    for (const side of [1, -1])
      for (let i = 0; i <= n; i++) {
        const a = (Math.PI * i) / n;
        ring.push([
          middle[0] + side * (42.2 + r * Math.sin(a)),
          middle[1] - side * r * Math.cos(a),
        ]);
      }
    return ring;
  };
  const bands = detail === 0 ? 1 : 4;
  for (let k = 0; k < bands; k++) {
    const p = oval(36.5 + (9.8 * k) / bands),
      q = oval(36.5 + (9.8 * (k + 1)) / bands);
    for (let i = 0; i < p.length; i++) {
      const j = (i + 1) % p.length;
      face(
        out,
        'sport',
        [at(p[i], 0.41), at(p[j], 0.41), at(q[j], 0.41), at(q[i], 0.41)],
        k % 2 ? lane : track,
      );
    }
  }
  const [cx, cz] = middle;
  const flat = (x0, z0, x1, z1, y, tint) =>
    face(
      out,
      'sport',
      [
        [x0, y, z0],
        [x0, y, z1],
        [x1, y, z1],
        [x1, y, z0],
      ],
      tint,
    );
  // The mapped pitch, 103.6 by 67.8 m, reaches over the inner lanes only at its corners.
  const mown = [1, 6, 12][detail];
  for (let i = 0; i < mown; i++)
    flat(
      cx - 51.8 + (103.6 * i) / mown,
      cz - 33.9,
      cx - 51.8 + (103.6 * (i + 1)) / mown,
      cz + 33.9,
      0.45,
      i % 2 ? turf : stripe,
    );
  if (detail === 0) return;
  const w = detail === 2 ? 0.09 : 0.16;
  for (const x of [-51.4, 0, 51.4]) flat(cx + x - w, cz - 33.5, cx + x + w, cz + 33.5, 0.49, line);
  for (const z of [-33.5, 33.5]) flat(cx - 51.4, cz + z - w, cx + 51.4, cz + z + w, 0.49, line);
  if (detail < 2) return;
  for (let i = 0; i < 28; i++) {
    const p = (j, r) => [
      cx + r * Math.cos((-2 * Math.PI * j) / 28),
      0.49,
      cz + r * Math.sin((-2 * Math.PI * j) / 28),
    ];
    face(out, 'sport', [p(i, 9.24), p(i + 1, 9.24), p(i + 1, 9.06), p(i, 9.06)], line);
  }
  for (const s of [-1, 1]) {
    const a = cx + s * 34.9;
    for (const z of [-20.16, 20.16])
      flat(
        Math.min(a, cx + s * 51.4),
        cz + z - w,
        Math.max(a, cx + s * 51.4),
        cz + z + w,
        0.49,
        line,
      );
    flat(a - w, cz - 20.16, a + w, cz + 20.16, 0.49, line);
  }
}

/** Mapped front edge of the canopy (way 622168887). */
function lip(x) {
  const p = [
    [-31, 54.2],
    [-19.7, 55.8],
    [0.3, 57.75],
    [18, 57.7],
    [30, 56.2],
  ];
  for (let i = 1; i < p.length; i++)
    if (x <= p[i][0] || i === p.length - 1)
      return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (x - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
}

/** Seven vaulted shells on eight curved ribs that spring from the top of the yellow seats. */
function canopy(out, detail) {
  const bays = 7;
  const across = [1, 2, 6][detail],
    along = [1, 2, 8][detail];
  const x = (i) => -31 + (61 * i) / bays;
  const curve = (cx, t) => {
    // Quadratic curve: springing at the seats, steep at first, level at the lip.
    const k = (1 - t) * (1 - t),
      m = 2 * t * (1 - t),
      e = t * t;
    return [k * 71.4 + m * 67 + e * lip(cx), k * 15.4 + m * 23.6 + e * 22.4];
  };
  const surface = (i, j, k, low) => {
    const u = j / across,
      px = x(i) + (61 / bays) * u,
      t = 0.26 + 0.74 * (k / along);
    const [z, y] = curve(px, t);
    const rise = detail === 0 ? 0 : 4 * u * (1 - u) * (0.4 + 0.75 * (k / along));
    return [px, y + rise - (low ? 0.24 : 0), z];
  };
  const back = (i, j, low) => {
    const u = j / across;
    return [
      x(i) + (61 / bays) * u,
      17.75 + (detail === 0 ? 0 : 1.6 * u * (1 - u)) - (low ? 0.24 : 0),
      72.4,
    ];
  };
  for (let i = 0; i < bays; i++)
    for (let j = 0; j < across; j++) {
      const p = (k, low, d) => (k < 0 ? back(i, j + d, low) : surface(i, j + d, k, low));
      for (let k = -1; k < along; k++) {
        face(out, 'roof', [p(k, 0, 0), p(k, 0, 1), p(k + 1, 0, 1), p(k + 1, 0, 0)], shellTop);
        face(out, 'roof', [p(k, 1, 1), p(k, 1, 0), p(k + 1, 1, 0), p(k + 1, 1, 1)], shell);
      }
      face(out, 'roof', [p(along, 0, 0), p(along, 0, 1), p(along, 1, 1), p(along, 1, 0)], shell);
      if ((i === 0 && j === 0) || (i === bays - 1 && j === across - 1)) {
        const d = i === 0 ? 0 : 1;
        for (let k = -1; k < along; k++)
          face(out, 'roof', [p(k, 0, d), p(k + 1, 0, d), p(k + 1, 1, d), p(k, 1, d)], shell);
      }
    }
  const pieces = [2, 3, 8][detail];
  for (let i = 0; i <= bays; i++) {
    if (detail === 0 && i % 7) continue;
    const px = Math.min(29.75, Math.max(-30.75, x(i)));
    for (let k = 0; k < pieces; k++) {
      const [z0, y0] = curve(px, k / pieces),
        [z1, y1] = curve(px, (k + 1) / pieces);
      const depth = (t) => 1.15 - 0.75 * t;
      const p = (dx, z, y, d) => [px + dx, y - d, z];
      const d0 = depth(k / pieces),
        d1 = depth((k + 1) / pieces),
        c = 0.03;
      for (const s of [-0.25, 0.25])
        face(
          out,
          'body',
          [p(s, z0, y0, c), p(s, z1, y1, c), p(s, z1, y1, d1), p(s, z0, y0, d0)],
          rib,
        );
      face(
        out,
        'body',
        [p(-0.25, z0, y0, d0), p(0.25, z0, y0, d0), p(0.25, z1, y1, d1), p(-0.25, z1, y1, d1)],
        rib,
      );
      face(
        out,
        'body',
        [p(-0.25, z0, y0, c), p(-0.25, z1, y1, c), p(0.25, z1, y1, c), p(0.25, z0, y0, c)],
        shell,
      );
    }
  }
}

function west(out, detail) {
  const top = 17.6;
  const ring = westBlock;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const low = i === ring.length - 1 ? 14 : -3.5;
    face(out, 'body', [at(a, low), at(b, low), at(b, top), at(a, top)], white);
  }
  const idx = earcut(ring.flat(), [], 2);
  for (let i = 0; i < idx.length; i += 3) {
    const p = idx.slice(i, i + 3).map((j) => at(ring[j], top));
    if (normalFor(...p)[1] < 0) p.reverse();
    out.addTriangle(
      'deck',
      'palette:#ffffff',
      p,
      [0, 1, 0],
      p.map(([x, , z]) => [x, z]),
      roofBrown,
    );
  }
  // White tower that rises through the roof behind the shells, with an orange crest near its top.
  box(out, 'body', [7.1, 16.5, 72.6], [12.9, 38.7, 78.4], white);
  if (detail > 0) {
    box(out, 'trim', [7, 38.1, 72.5], [13, 38.8, 78.5], yellow);
    for (const [x0, z0, x1, z1] of [
      [9, 78.4, 11, 78.46],
      [9, 72.54, 11, 72.6],
      [7.04, 74.5, 7.1, 76.5],
      [12.9, 74.5, 12.96, 76.5],
    ])
      box(out, 'trim', [x0, 34.6, z0], [x1, 37, z1], orange);
  }
  // Portico of eight yellow columns before the street front.
  box(out, 'body', [-19, 10.6, 98], [12.9, 12.3, 103.2], white);
  for (let i = 0; i < 8; i += detail === 0 ? 7 : 1) {
    const x = -17.2 + (28.4 * i) / 7;
    if (detail === 2) box(out, 'body', [x - 0.45, -3.5, 101.9], [x + 0.45, 0.1, 102.8], white);
    box(out, 'trim', [x - 0.45, detail === 2 ? 0.1 : -3.5, 101.9], [x + 0.45, 10.6, 102.8], yellow);
  }
  // Two advertising boards over the parapet; they are drawn without text.
  for (const [x0, x1] of [
    [-32.2, -8.7],
    [10.2, 32.6],
  ]) {
    box(out, 'trim', [x0, 21.4, 86], [x1, 25.3, 86.4], [0.03, 0.05, 0.17]);
    if (detail === 0) continue;
    box(out, 'trim', [x0 - 0.25, 21.15, 86.05], [x1 + 0.25, 25.55, 86.32], red);
    for (const x of [x0 + 3, (x0 + x1) / 2, x1 - 3])
      box(out, 'trim', [x - 0.2, top - 0.1, 86.1], [x + 0.2, 21.5, 86.3], steel);
  }
  if (detail === 0) return;
  box(out, 'body', [-25, top - 0.1, 98.1], [20.4, 19.5, 98.6], white);
  box(out, 'trim', [-25.1, 19.4, 98.05], [20.5, 19.6, 98.68], red);
  box(out, 'trim', [-25.1, top - 0.25, 98.3], [20.5, top - 0.05, 98.95], red);
  for (const x of [-33.8, -28.9, -23.4, 22.6, 27.4, 31.4])
    box(out, 'body', [x - 0.6, top - 0.1, 91.2], [x + 0.6, 21.6, 92.4], white);
  // Openings: three rows behind the portico, small ones above it, and the two wings.
  const pane = (x0, x1, y0, y1, z) =>
    face(
      out,
      'trim',
      [
        [x0, y0, z + 0.06],
        [x1, y0, z + 0.06],
        [x1, y1, z + 0.06],
        [x0, y1, z + 0.06],
      ],
      glass,
    );
  for (let i = 0; i < 7; i++) {
    const x = -15.17 + (28.4 * i) / 7;
    pane(x - 1.1, x + 1.1, 0, 3, 98.72);
    pane(x - 0.8, x + 0.8, 4.4, 6.2, 98.72);
    pane(x - 0.8, x + 0.8, 7.7, 9.4, 98.72);
    if (detail === 2) pane(x - 0.6, x + 0.6, 13.2, 14, 98.72);
  }
  for (const [x0, x1, z] of [
    [-35.6, -26.8, 92.5],
    [22, 31.8, 93],
  ]) {
    const m = (x0 + x1) / 2;
    pane(m - 2, m + 2, 7.6, 10.4, z + 0.4);
    pane(x0 + 0.4, x1 - 0.4, 0.8, 2.9, z + 0.4);
    for (let i = 0; i < 4; i++) {
      const x = x0 + 1.3 + ((x1 - x0 - 2.6) * i) / 3;
      pane(x - 0.7, x + 0.7, 3.9, 5.4, z + 0.4);
    }
  }
  // Glazed boxes on the rim beside the block, red to the north and dark blue to the south.
  for (const [a, b, tint] of [
    [[-72.83, 74.7], [-55.35, 82.11], red],
    [[-55.35, 82.11], [-37, 85.6], red],
    [[33.6, 85.6], [64.71, 75.95], blue],
  ]) {
    const p = mix(middle, a, 0.97),
      q = mix(middle, b, 0.97);
    beam(out, 'body', [p[0], 13.3, p[1]], [q[0], 13.3, q[1]], 2.6, 2.4, tint);
    beam(out, 'body', [p[0], 14.6, p[1]], [q[0], 14.6, q[1]], 3, 0.24, white);
  }
}

/** Four lattice light towers (first lit in 1969), the scoreboard in the north, the gate house and the billboards. */
function rimFurniture(out, detail) {
  for (const [x, z] of [
    [-78, 86],
    [-67, -91],
    [79, 72],
    [87, -90],
  ]) {
    const leg = (sx, sz, y) => {
      const r = 1.9 - (1.1 * (y + 3)) / 43;
      return [x + sx * r, y, z + sz * r];
    };
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    if (detail === 0) beam(out, 'trim', [x, -5, z], [x, 40, z], 1.6, 1.6, steel);
    else {
      for (const [sx, sz] of corners)
        beam(out, 'trim', leg(sx, sz, -5), leg(sx, sz, 40), 0.24, 0.24, steel);
      const steps = detail === 2 ? 8 : 1;
      for (let k = 0; k < steps; k++)
        for (let c = 0; c < 4; c += detail === 2 ? 1 : 2) {
          const [a, b] = [corners[c], corners[(c + 1) % 4]];
          const y0 = 1 + (39 * k) / steps,
            y1 = 1 + (39 * (k + 1)) / steps;
          const [p, q] = k % 2 ? [a, b] : [b, a];
          beam(out, 'trim', leg(...p, y0), leg(...q, y1), 0.15, 0.15, steel);
        }
    }
    // Lamp frame turned to the pitch.
    const d = Math.hypot(x - middle[0], z - middle[1]),
      ux = (middle[1] - z) / d,
      uz = (x - middle[0]) / d;
    beam(
      out,
      'trim',
      [x - ux * 4, 41.4, z - uz * 4],
      [x + ux * 4, 41.4, z + uz * 4],
      0.7,
      4.2,
      lamp,
    );
  }
  // Scoreboard, 10 m high, on a concrete frame over the north stand; its stair tower stands beside it.
  const [sx, sz] = [-122.2, 5];
  box(out, 'trim', [sx - 0.7, 18.6, sz - 13], [sx + 0.7, 28.6, sz + 13], white);
  box(out, 'trim', [sx + 0.66, 19.2, sz - 12.4], [sx + 0.8, 28, sz + 12.4], glass);
  box(out, 'body', [sx - 2.2, -3.5, sz - 12], [sx + 0.2, 18.7, sz + 12], wallGrey);
  box(out, 'body', [-124, -3.5, 19.6], [-118, 24, 25.6], white);
  // Gate house with a blue roof in the middle of the far side, and the two white pylons of its crest.
  box(out, 'body', [-7, 10, -104], [12.6, 20.4, -96.4], white);
  box(out, 'roof', [-7.6, 20.4, -104.4], [13.2, 21.6, -95.8], sky);
  if (detail > 0) {
    box(out, 'trim', [-2, 14.4, -96.44], [7.6, 18, -96.3], glass);
    for (const x of [-0.4, 6]) box(out, 'body', [x, 21.5, -104], [x + 3.4, 28.4, -101.4], white);
    box(out, 'trim', [3, 21.5, -103.4], [6, 29.4, -102], orange);
  }
  // Billboards over the far wall: plain panels in the colors of the photographs.
  for (const [a, b, tint] of [
    [[16, -103], [36, -98.6], orange],
    [[78.5, -84.5], [94, -74.4], sky],
    [[-46, -95.6], [-28, -99.4], white],
    [[112.5, -51], [120.5, -36], blue],
  ])
    beam(out, 'trim', [a[0], 21, a[1]], [b[0], 21, b[1]], 0.4, 3.8, tint);
}

function stadium(out, detail) {
  bowl(out, detail);
  field(out, detail);
  west(out, detail);
  canopy(out, detail);
  rimFurniture(out, detail);
}

const over = { over: ['wall', 'roof', 'trim'] };
export const buildSkyline = layered(
  outward((out) => stadium(out, 0), { bowl: true }),
  over,
);
export const buildDistrict = layered(
  outward((out) => stadium(out, 1), { bowl: true }),
  over,
);
export const buildMaster = layered(
  outward((out) => stadium(out, 2), { bowl: true }),
  over,
);
