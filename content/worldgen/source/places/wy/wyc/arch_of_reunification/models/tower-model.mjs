/** Arch of Reunification, modeled in the signed highway frame: +X across the road, +Z southwest. */
import { readFileSync } from 'node:fs';
import {
  beam,
  chamferedRectangle,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const layout = JSON.parse(readFileSync(new URL('../layout.json', import.meta.url)));
export const surfaces = {
  granite: { slot: 'wall', graph: 'stone_granite', roughness: 0.87 },
  footing: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.71, metallic: 0.47 },
  paving: { slot: 'roof', graph: 'concrete_panel', roughness: 0.93 },
};
const colors = {
  granite: [0.77, 0.755, 0.715],
  carved: [0.83, 0.815, 0.775],
  hair: [0.8, 0.785, 0.745],
  joint: [0.6, 0.585, 0.55],
  rough: [0.72, 0.71, 0.68],
  bronze: [0.33, 0.18, 0.13],
  relief: [0.42, 0.235, 0.17],
  letter: [0.45, 0.23, 0.13],
  paving: [0.6, 0.59, 0.555],
};
const tau = 2 * Math.PI;
const mix = (a, b, t) => a + (b - a) * t;
const mixPoint = (p, q, t) => p.map((v, i) => mix(v, q[i], t));
const phase = (i, j) => ((i * 109 + j * 83 + 47) % 127) / 126;
/** Value of a table of [key, ...values] rows at a key between its rows. */
function at(table, key) {
  let i = 1;
  while (i < table.length - 1 && table[i][0] < key) i++;
  const [a, b] = [table[i - 1], table[i]];
  const t = Math.min(1, Math.max(0, (key - a[0]) / (b[0] - a[0])));
  return a.slice(1).map((v, k) => mix(v, b[k + 1], t));
}

function face(out, slot, points, normal, color) {
  let n = normalFor(...points);
  if (n.reduce((s, v, i) => s + v * normal[i], 0) < 0) {
    points = points.toReversed();
    n = n.map((x) => -x);
  }
  if (points.length === 3) out.addTriangle(slot, '', points, n, undefined, color);
  else out.addQuad(slot, '', points, n, undefined, color);
}
/** Closed surface through rings of equal length, its faces turned away from a line of centers. */
function skin(out, slot, rings, color, { caps = true } = {}) {
  const center = (ring) =>
    [0, 1, 2].map((k) => ring.reduce((s, p) => s + p[k], 0) / ring.length);
  const centers = rings.map(center);
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < rings[j].length; i++) {
      const k = (i + 1) % rings[j].length;
      const quad = [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]];
      const m = center(quad),
        c = mixPoint(centers[j - 1], centers[j], 0.5),
        away = m.map((v, a) => v - c[a]);
      for (const t of [
        [quad[0], quad[1], quad[2]],
        [quad[0], quad[2], quad[3]],
      ])
        face(out, slot, t, away, color);
    }
  if (!caps) return;
  for (const [j, k] of [
    [0, 1],
    [rings.length - 1, rings.length - 2],
  ]) {
    const away = centers[j].map((v, a) => v - centers[k][a]);
    for (let i = 0; i < rings[j].length; i++)
      face(out, slot, [centers[j], rings[j][i], rings[j][(i + 1) % rings[j].length]], away, color);
  }
}
/** Flat outline of any shape with straight sides back to its plane; dir is the way it looks. */
function plaque(out, slot, outline, z0, z1, dir, color) {
  const flat = earcut(outline.flat());
  for (let i = 0; i < flat.length; i += 3)
    face(
      out,
      slot,
      flat.slice(i, i + 3).map((k) => [...outline[k], z1]),
      [0, 0, dir],
      color,
    );
  const area = outline.reduce((s, p, i) => {
    const q = outline[(i + 1) % outline.length];
    return s + p[0] * q[1] - p[1] * q[0];
  }, 0);
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    face(
      out,
      slot,
      [
        [...a, z0],
        [...b, z0],
        [...b, z1],
        [...a, z1],
      ],
      [(b[1] - a[1]) * Math.sign(area), -(b[0] - a[0]) * Math.sign(area), 0],
      color,
    );
  }
}
/** Rounded boss on a relief: the outline narrows in steps toward a raised middle. */
function pillow(out, slot, outline, z0, rise, dir, color, steps = 2) {
  const c = [0, 1].map((k) => outline.reduce((s, p) => s + p[k], 0) / outline.length);
  const ring = (scale, z) =>
    outline.map(([x, y]) => [mix(c[0], x, scale), mix(c[1], y, scale), z0 + dir * z]);
  const rings = [ring(1, 0)];
  if (steps > 1) rings.push(ring(0.9, rise * 0.55));
  rings.push(ring(0.6, rise * 0.92));
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < outline.length; i++) {
      const k = (i + 1) % outline.length,
        away = [
          (outline[i][0] + outline[k][0]) / 2 - c[0],
          (outline[i][1] + outline[k][1]) / 2 - c[1],
          dir * 0.3,
        ];
      face(out, slot, [rings[j - 1][i], rings[j - 1][k], rings[j][k], rings[j][i]], away, color);
    }
  const top = rings.at(-1);
  for (let i = 0; i < top.length; i++)
    face(
      out,
      slot,
      [[...c, z0 + dir * rise], top[i], top[(i + 1) % top.length]],
      [0, 0, dir],
      color,
    );
}
const oval = (cx, cy, rx, ry, n, turn = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * tau,
      [x, y] = [Math.cos(a) * rx, Math.sin(a) * ry];
    return [
      cx + x * Math.cos(turn) - y * Math.sin(turn),
      cy + x * Math.sin(turn) + y * Math.cos(turn),
    ];
  });

/** Height, inner edge, outer edge and half depth of a skirt, traced from the open 2016 photo. */
const skirt = [
  [2.1, 10.45, 27.1, 3.4],
  [4.6, 10.3, 25.0, 3.2],
  [7.2, 10.05, 22.7, 2.95],
  [9.6, 9.4, 20.3, 2.7],
  [12.9, 8.4, 17.0, 2.3],
  [16.2, 7.4, 13.6, 1.9],
  [18.6, 6.75, 11.15, 1.6],
  [19.35, 6.55, 10.35, 1.5],
];
/** Broad planes with narrow steps between them, all running up to the waist: [across, depth]. */
const pleats = [
  [0, 0.62],
  [0.06, 0.92],
  [0.22, 1],
  [0.27, 0.8],
  [0.63, 0.98],
  [0.69, 0.74],
  [0.86, 0.82],
  [0.9, 0.62],
  [1, 0.3],
];
const plainPleats = [
  [0, 0.62],
  [0.22, 1],
  [0.27, 0.8],
  [0.63, 0.98],
  [0.69, 0.74],
  [1, 0.3],
];
const farPleats = [
  [0, 0.7],
  [0.3, 0.95],
  [1, 0.35],
];
function skirtRing(s, y, folds) {
  const [inner, outer, depth] = at(skirt, y);
  const point = ([f, z], side) => [s * mix(inner, outer, f), y, side * z * depth];
  return [...folds.map((p) => point(p, 1)), ...folds.toReversed().map((p) => point(p, -1))];
}
function garment(out, s, d, bottom) {
  const folds = d === 0 ? farPleats : d === 1 ? plainPleats : pleats;
  if (d < 2) {
    const rows = d === 0 ? [bottom, 8.4, 19.35] : [bottom, 7.2, 12.9, 18.6, 19.35];
    skin(
      out,
      'granite',
      rows.map((y) => skirtRing(s, y, folds)),
      colors.granite,
    );
    return;
  }
  // Courses of ashlar about 0.65 m high; each block has its own tone and each course a joint.
  const courses = d === 2 ? 15 : 27,
    joint = 0.035;
  for (let j = 0; j < courses; j++) {
    const y0 = mix(bottom, 19.35, j / courses),
      y1 = mix(bottom, 19.35, (j + 1) / courses),
      split = d === 2 ? y1 : y1 - joint,
      rings = [y0, split, y1].map((y) => skirtRing(s, y, folds)),
      middle = [s * at(skirt, y0).reduce((a, b, i) => (i < 2 ? a + b / 2 : a), 0), 0, 0];
    for (let i = 0; i < rings[0].length; i++) {
      const k = (i + 1) % rings[0].length,
        [a, b, c, e] = [rings[0][i], rings[0][k], rings[1][k], rings[1][i]],
        away = [(a[0] + b[0]) / 2 - middle[0], 0, ((a[2] + b[2]) / 2) * 6],
        blocks = Math.max(
          1,
          Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / (d === 2 ? 2.4 : 1.25)),
        );
      for (let n = 0; n < blocks; n++) {
        // Alternate courses start with a half block.
        const cut = (m) => (m === 0 || m === blocks ? m / blocks : (m - (j % 2) * 0.5) / blocks),
          [f, g] = [cut(n), cut(n + 1)],
          tone = 0.91 + phase(n + i * 5, j * 7 + (s > 0 ? 3 : 0)) * 0.14;
        face(
          out,
          'granite',
          [mixPoint(a, b, f), mixPoint(a, b, g), mixPoint(e, c, g), mixPoint(e, c, f)],
          away,
          colors.granite.map((v) => v * tone),
        );
      }
      if (split < y1)
        face(out, 'granite', [rings[1][i], rings[1][k], rings[2][k], rings[2][i]], away, colors.joint);
    }
  }
  // The skirt closes under the jacket and leaves a narrow ledge at the back.
  const rim = skirtRing(s, 19.35, folds),
    [inner, outer] = at(skirt, 19.35);
  for (let i = 0; i < rim.length; i++)
    face(
      out,
      'granite',
      [[(s * (inner + outer)) / 2, 19.35, 0], rim[i], rim[(i + 1) % rim.length]],
      [0, 1, 0],
      colors.granite,
    );
  // The small stone key that projects from the inner edge about a third of the way up.
  loft(
    out,
    'granite',
    [8.7, 9.7].map((y) => {
      const [inner] = at(skirt, y);
      return chamferedRectangle(s * (inner + 0.1), y, 0, 0.7, 1.5, 0.08);
    }),
    colors.granite,
  );
}
/** Jacket from the flared hem at the waist up to the shoulder. */
function torso(out, s, d) {
  const ring = (y, inner, outer, depth) =>
    chamferedRectangle(s * ((inner + outer) / 2), y, 0, outer - inner, depth * 2, 0.5);
  const rows = [
    [19.2, 6.45, 10.08, 1.64],
    [19.5, 6.5, 9.98, 1.62],
    [21.4, 7.05, 9.9, 1.45],
    [22.15, 7.75, 9.7, 1],
  ];
  loft(
    out,
    'granite',
    (d === 0 ? [rows[0], rows[3]] : rows).map((row) => ring(...row)),
    colors.granite,
  );
}
/** From the shoulder to the hem at the emblem: |x|, top, crease, bottom, half depth. */
const sleeve = [
  [8.5, 21.6, 20.1, 19.4, 1.3],
  [6.6, 22.3, 20.0, 19.1, 1.36],
  [5.4, 22.82, 20.45, 19.2, 1.3],
  [4.2, 23.34, 21.35, 19.7, 1.2],
  [3.5, 23.65, 22.2, 20.25, 1.12],
  [2.75, 23.95, 23.1, 21.0, 1.05],
  [2.1, 24.1, 23.6, 21.6, 1],
];
function arms(out, s, d) {
  const rows = d === 0 ? [sleeve[0], sleeve[3], sleeve[6]] : sleeve;
  const ring = ([x, top, crease, bottom, depth]) =>
    [
      [top, 0.62],
      [top - 0.25, 1],
      [crease, 1],
      [bottom, 0.42],
      [bottom, -0.42],
      [crease, -1],
      [top - 0.25, -1],
      [top, -0.62],
    ].map(([y, z]) => [s * x, y, z * depth]);
  skin(out, 'granite', rows.map(ring), colors.granite);
}
/** Two hanging cloths under the emblem, with a small stone gable between them. */
function drape(out, s, d) {
  const lower = [
    [0, 0.42, 22.35],
    [0.2, 0.78, 21.6],
    [0.4, 1.2, 21.1],
    [0.6, 1.75, 20.8],
    [0.8, 2.4, 20.75],
    [1, 3.02, 21.1],
  ];
  const n = d === 0 ? 2 : d === 1 ? 4 : 10;
  const columns = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n,
      [x, y] = at(lower, u),
      fold = d < 2 ? 0 : (i % 2) * 0.13;
    return {
      top: [mix(0.32, 2.5, u), mix(23.85, 23.72, u), 1.18 - fold * 0.3],
      foot: [x, y, 1.24 - fold - Math.abs(u - 0.5) * 0.12],
    };
  });
  const p = ([x, y, z], side) => [s * x, y, side * z];
  for (let i = 1; i <= n; i++) {
    const [a, b] = [columns[i - 1], columns[i]];
    for (const side of [1, -1])
      for (const t of [
        [a.top, b.top, b.foot],
        [a.top, b.foot, a.foot],
      ])
        face(
          out,
          'granite',
          t.map((q) => p(q, side)),
          [0, 0, side],
          i % 2 && d >= 2 ? colors.granite : colors.carved,
        );
    face(
      out,
      'granite',
      [p(a.foot, 1), p(b.foot, 1), p(b.foot, -1), p(a.foot, -1)],
      [0, -1, 0],
      colors.granite,
    );
  }
  for (const [c, x] of [
    [columns[0], -s],
    [columns[n], s],
  ])
    face(
      out,
      'granite',
      [p(c.top, 1), p(c.foot, 1), p(c.foot, -1), p(c.top, -1)],
      [x, 0, 0],
      colors.granite,
    );
  if (d >= 1)
    for (const side of [1, -1])
      beam(
        out,
        'granite',
        [s * 0.28, 23.86, side * 1.22],
        [s * 2.62, 23.7, side * 1.22],
        0.3,
        0.26,
        colors.carved,
      );
}
/** Place a point of the head: 12 percent larger, turned so that the face looks slightly up. */
function lifted(s, x, y, z) {
  const [cx, cy, sin, cos, size] = [8.95, 24, 0.105, 0.9945, 1.12];
  return [
    s * (cx + ((x - cx) * cos + (y - cy) * sin) * size),
    cy - 0.25 + ((y - cy) * cos - (x - cx) * sin) * size,
    z * size,
  ];
}
/** Height, face line without the nose, back of the skull, half width, how far the nose stands out. */
const profile = [
  [22.78, 8.3, 9.3, 0.36, 0],
  [22.93, 7.98, 9.55, 0.58, 0],
  [23.12, 7.92, 9.7, 0.72, 0],
  [23.27, 7.92, 9.8, 0.78, 0.1],
  [23.36, 7.92, 9.85, 0.8, 0],
  [23.46, 7.9, 9.9, 0.82, 0.13],
  [23.6, 7.92, 9.9, 0.84, 0.05],
  [23.7, 7.9, 9.95, 0.85, 0.23],
  [23.82, 7.88, 9.95, 0.86, 0.29],
  [24.05, 7.88, 10, 0.88, 0.2],
  [24.22, 7.94, 10, 0.88, 0.1],
  [24.4, 7.8, 10, 0.89, 0.02],
  [24.75, 7.82, 10, 0.88, 0],
  [25.1, 7.98, 9.9, 0.82, 0],
  [25.45, 8.4, 9.6, 0.55, 0],
];
function head(out, s, d) {
  const n = [6, 12, 20, 32, 40][d],
    rows =
      d === 0
        ? [0, 4, 11, 14].map((i) => profile[i])
        : d === 1
          ? [0, 2, 5, 8, 10, 11, 14].map((i) => profile[i])
          : profile;
  const turned = (y, rx, rz, cx, sides) =>
    radialRing(0, rx, rz, sides).map(([x, , z]) => lifted(s, cx + x, y, z));
  neck(out, s, d);
  const rings = rows.map(([y, front, back, half, nose]) =>
    radialRing(0, (back - front) / 2, half, n).map(([x, , z]) => {
      const facing = x < 0,
        across = Math.max(0, 1 - Math.abs(z) / 0.27),
        socket = facing && y > 24.1 && y < 24.35 && Math.abs(z) > 0.16 && Math.abs(z) < 0.62;
      return lifted(
        s,
        (front + back) / 2 + x - (facing ? nose * across : 0) + (socket ? 0.07 : 0),
        y,
        z,
      );
    }),
  );
  skin(out, 'granite', rings, colors.carved);
  // Hair: a waved cap tilted back from the brow to the nape, and the low knot behind the neck.
  const levels = [4, 6, 9, 13, 16][d],
    cap = Array.from({ length: levels }, (_, j) => {
      const a = mix(-0.17, 1.42, j / (levels - 1));
      return radialRing(0, 1.17, 1.02, n).map(([x, , z], i) => {
        const wave = 1 + (d < 2 ? 0 : 0.02 * Math.sin((i / n) * tau * 7 + j * 0.8)),
          [u, w] = [x * Math.cos(a) * wave, Math.sin(a) * 1.12 * wave];
        return lifted(
          s,
          9.08 + u * 0.866 + w * 0.5,
          24.56 + w * 0.866 - u * 0.5,
          z * Math.cos(a) * wave,
        );
      });
    });
  skin(out, 'granite', cap, colors.hair);
  const knotRows = [3, 4, 6, 9, 11][d],
    knot = Array.from({ length: knotRows }, (_, j) => {
      const a = mix(-1.25, 1.25, j / (knotRows - 1));
      return turned(23.05 + Math.sin(a) * 0.86, Math.cos(a) * 0.62, Math.cos(a) * 0.78, 10, n).map(
        ([x, y, z], i) => [x, y, z * (d >= 2 && i % 4 < 2 ? 0.93 : 1)],
      );
    });
  skin(out, 'granite', knot, colors.hair);
  // The hair swept up over the forehead.
  if (d >= 1) {
    const rows = [0, 4, 6, 8, 10][d];
    skin(
      out,
      'granite',
      Array.from({ length: rows }, (_, j) => {
        const a = mix(-1.2, 1.3, j / (rows - 1));
        return turned(
          25.2 + Math.sin(a) * 0.38,
          Math.cos(a) * 0.62,
          Math.cos(a) * 0.8,
          8.5,
          n,
        );
      }),
      colors.hair,
    );
  }
  if (d < 2) return;
  // The ears, the lids and the parting of the lips.
  for (const side of [1, -1]) {
    const line = (points, w, t, color) => {
      const chain = points.map(([x, y, z]) => lifted(s, x, y, side * z));
      for (let i = 1; i < chain.length; i++)
        beam(out, 'granite', chain[i - 1], chain[i], w, t, color);
    };
    skin(
      out,
      'granite',
      [0, 0.09, 0.15].map((lift, i) =>
        Array.from({ length: d === 2 ? 8 : 12 }, (_, k) => {
          const a = (k / (d === 2 ? 8 : 12)) * tau;
          return lifted(
            s,
            8.72 + Math.cos(a) * 0.17 * (1 - i * 0.2),
            23.9 + Math.sin(a) * 0.31 * (1 - i * 0.12),
            side * (0.84 + lift * 1.6),
          );
        }),
      ),
      colors.carved,
    );
    line(
      [
        [7.87, 24.3, 0.16],
        [7.93, 24.34, 0.36],
        [8.1, 24.26, 0.58],
      ],
      0.06,
      0.05,
      colors.joint,
    );
    line(
      [
        [7.86, 23.36, 0.02],
        [7.95, 23.38, 0.24],
      ],
      0.05,
      0.05,
      colors.joint,
    );
  }
}
/** Neck and the crossed collar at its foot. */
function neck(out, s, d) {
  const n = [6, 8, 12, 18, 22][d];
  skin(
    out,
    'granite',
    [
      [21.7, 9.05, 0.78],
      [22.2, 9.02, 0.68],
      [23.35, 9.1, 0.64],
    ].map(([y, x, r]) => radialRing(y, r, r, n, [s * x, 0])),
    colors.carved,
  );
  if (d >= 1)
    skin(
      out,
      'granite',
      [
        [21.9, 0.98],
        [22.28, 0.84],
        [22.3, 0.72],
      ].map(([y, r]) => radialRing(y, r, r, n, [s * 9.02, 0])),
      colors.granite,
    );
}
/** Peninsula in radii of the disc, traced from the open 2010 close view. */
const peninsula = [
  [648, 82],
  [657, 95],
  [645, 105],
  [643, 122],
  [630, 138],
  [617, 148],
  [612, 162],
  [625, 175],
  [636, 195],
  [640, 215],
  [637, 232],
  [620, 245],
  [603, 253],
  [591, 255],
  [588, 243],
  [592, 228],
  [588, 213],
  [590, 200],
  [586, 192],
  [567, 190],
  [572, 178],
  [580, 172],
  [572, 163],
  [560, 158],
  [563, 148],
  [575, 138],
  [590, 128],
  [592, 115],
  [600, 112],
  [612, 118],
  [620, 108],
  [632, 97],
  [642, 85],
].map(([x, y]) => [(x - 610) / 124, (195 - y) / 124]);
/** "3대헌장" (three charters) as strokes in unit cells; a pair [center, radius] is a ring. */
const letters = [
  [
    [
      [0.08, 0.86],
      [0.45, 1],
      [0.85, 0.84],
      [0.8, 0.62],
      [0.42, 0.53],
      [0.88, 0.4],
      [0.9, 0.16],
      [0.45, 0],
      [0.05, 0.14],
    ],
  ],
  [
    [
      [0.5, 0.85],
      [0.05, 0.85],
      [0.05, 0.18],
      [0.5, 0.18],
    ],
    [
      [0.68, 0],
      [0.68, 1],
    ],
    [
      [0.95, 0],
      [0.95, 1],
    ],
    [
      [0.68, 0.5],
      [0.95, 0.5],
    ],
  ],
  [
    [
      [0.2, 1],
      [0.42, 1],
    ],
    [
      [0.02, 0.86],
      [0.6, 0.86],
    ],
    { ring: [0.31, 0.6], r: 0.16 },
    [
      [0.93, 0.34],
      [0.93, 1],
    ],
    [
      [0.66, 0.64],
      [0.93, 0.64],
    ],
    [
      [0.2, 0.3],
      [0.2, 0.02],
      [0.96, 0.02],
    ],
  ],
  [
    [
      [0.02, 0.95],
      [0.6, 0.95],
    ],
    [
      [0.31, 0.95],
      [0.02, 0.48],
    ],
    [
      [0.31, 0.74],
      [0.6, 0.48],
    ],
    [
      [0.78, 0.4],
      [0.78, 1],
    ],
    [
      [0.78, 0.7],
      [1, 0.7],
    ],
    { ring: [0.5, 0.17], r: 0.17 },
  ],
];
function emblem(out, d) {
  const r = layout.dimensions.medallionRadius,
    y = layout.dimensions.height - r,
    n = [12, 24, 40, 64, 80][d];
  const rim = (z, scale) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * tau;
      return [r * Math.cos(a) * scale, y + r * Math.sin(a) * scale, z];
    });
  const depth = 0.72,
    rings = d === 0 ? [rim(-depth, 1), rim(depth, 1)] : [rim(-depth, 1), rim(depth, 1)];
  skin(out, 'granite', rings, colors.granite, { caps: d === 0 });
  for (const side of [1, -1]) {
    const flip = ([x, h]) => [side * x, h];
    if (d >= 1) {
      // A raised rim round a slightly sunk field.
      const [a, b, c] = [rim(side * depth, 1), rim(side * depth, 0.95), rim(side * 0.64, 0.95)];
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % n;
        face(out, 'granite', [a[i], a[k], b[k], b[i]], [0, 0, side], colors.granite);
        face(
          out,
          'granite',
          [b[i], b[k], c[k], c[i]],
          [-b[i][0], y - b[i][1], 0],
          colors.granite,
        );
        face(out, 'granite', [[0, y, side * 0.64], c[i], c[k]], [0, 0, side], colors.carved);
      }
    }
    plaque(
      out,
      'bronze',
      peninsula
        .filter((_, i) => d >= 2 || i % 2 === 0)
        .map(([u, w]) => flip([u * r, y + w * r])),
      side * (d === 0 ? depth : 0.64),
      side * 0.78,
      side,
      colors.letter,
    );
    if (d === 0) continue;
    // The islands: Jeju to the south, Ulleungdo and Dokdo to the east.
    if (d >= 2)
      for (const [u, w, size] of [
        [-0.145, -0.58, 0.13],
        [0.5, 0.065, 0.06],
        [0.58, 0.015, 0.06],
      ])
        pillow(
          out,
          'bronze',
          oval(side * u * r, y + w * r, size * 1.2, size, 8),
          side * 0.62,
          0.12,
          side,
          colors.letter,
          1,
        );
    // The plate with the name of the three charters.
    const plate = [
      [-1.95, 24.55],
      [1.95, 24.55],
      [1.78, 25.72],
      [0.9, 25.86],
      [0, 25.9],
      [-0.9, 25.86],
      [-1.78, 25.72],
    ];
    plaque(out, 'granite', plate, side * 0.6, side * 0.98, side, colors.carved);
    const wide = 0.72,
      high = 0.8,
      stroke = d === 1 ? 0.13 : 0.115;
    for (const [i, glyph] of letters.entries())
      for (const part of glyph) {
        const corners = part.ring ? d >= 3 ? 12 : 8 : 0;
        const points = part.ring
          ? Array.from({ length: corners + 1 }, (_, k) => [
              part.ring[0] + (Math.cos((k / corners) * tau) * part.r) / 0.9,
              part.ring[1] + Math.sin((k / corners) * tau) * part.r,
            ])
          : part;
        if (d === 1 && part.ring) continue;
        const place = ([u, w]) => [
          side * (-1.6 + i * 0.83 + u * wide),
          24.76 + w * high,
          side * 1.0,
        ];
        for (let k = 1; k < points.length; k++)
          beam(
            out,
            'bronze',
            place(points[k - 1]),
            place(points[k]),
            stroke,
            0.11,
            colors.letter,
          );
      }
    // Carved blossoms and leaves at both ends of the plate.
    if (d >= 2)
      for (const e of [-1, 1]) {
        const c = [e * 2.02, 25.95];
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * tau + 0.3;
          pillow(
            out,
            'granite',
            oval(
              c[0] + Math.cos(a) * 0.27,
              c[1] + Math.sin(a) * 0.27,
              0.25,
              0.18,
              d === 2 ? 6 : 9,
              a,
            ),
            side * 0.6,
            0.3,
            side,
            colors.carved,
            1,
          );
        }
        for (const [x, h, a] of [
          [e * 2.25, 26.55, e * 1.25 + (e < 0 ? Math.PI : 0)],
          [e * 1.55, 25.95, e < 0 ? 0.5 : Math.PI - 0.5],
        ])
          pillow(
            out,
            'granite',
            oval(x, h, 0.34, 0.15, 8, a),
            side * 0.6,
            0.24,
            side,
            colors.carved,
            1,
          );
      }
  }
  // The stepped block that carries the disc on the joined sleeves.
  for (const [w, y0, y1, z] of [
    [5.3, 23.72, 24.2, 1.1],
    [4.4, 24.2, 24.75, 0.93],
  ])
    box(out, 'granite', [-w / 2, y0, -z], [w / 2, y1, z], colors.granite);
  // The gable between the two hanging cloths.
  const gable = [
    [-0.46, 22.4],
    [0.46, 22.4],
    [0.46, 22.75],
    [0, 23.75],
    [-0.46, 22.75],
  ];
  for (const side of [1, -1])
    plaque(out, 'granite', gable, 0, side * 1.12, side, colors.granite);
}

/** Outline and figures of a relief, in meters from the outer end of its wall and above its foot. */
const flag = [
  [0.6, 0.02],
  [0.7, 0.4],
  [1.15, 1.27],
  [1.9, 2.04],
  [2.1, 2.42],
  [3.2, 2.3],
  [3.96, 2.55],
  [4.46, 3.0],
  [5.7, 3.42],
  [8.2, 3.52],
  [11, 3.55],
  [10.5, 2.4],
  [10.3, 2.05],
  [11, 2.15],
  [10.7, 1.3],
  [11.1, 0.83],
  [10.5, 0.02],
];
const people = [
  // u, v of the head, its radius, shoulder half width, lean, raised hand
  [1.65, 1.3, 0.15, 0.28, 0.05],
  [2.46, 1.4, 0.17, 0.36, 0.1],
  [2.85, 1.38, 0.15, 0.28, -0.05],
  [3.08, 1.02, 0.14, 0.26, -0.1],
  [3.75, 1.53, 0.17, 0.36, 0, [3.35, 1.85]],
  [9.45, 1.48, 0.18, 0.4, 0],
  [10.18, 1.55, 0.16, 0.32, -0.05, [10.85, 1.95]],
  [10.42, 1.05, 0.14, 0.26, -0.05, [10.95, 0.75]],
  // The three large figures: mother, son and the man with the raised arm.
  [4.98, 2.08, 0.37, 0.8, 0.12],
  [6.12, 2.78, 0.4, 0.88, -0.1],
  [7.65, 2.4, 0.39, 0.78, 0.05, [9.8, 3.18]],
];
function relief(out, s, d, foot) {
  const wall = [16.1, 27.8],
    top = foot + 3.6,
    front = 4.85,
    place = ([u, v]) => [s * (wall[1] - u), foot + v];
  box(
    out,
    'granite',
    [Math.min(s * wall[0], s * wall[1]), foot, 3.65],
    [Math.max(s * wall[0], s * wall[1]), top, front],
    colors.granite,
  );
  plaque(
    out,
    'bronze',
    (d === 0 ? flag.filter((_, i) => [0, 4, 6, 8, 10, 12, 16].includes(i)) : flag).map(place),
    front,
    front + 0.14,
    1,
    colors.bronze,
  );
  if (d === 0) return;
  if (d >= 3) {
    // Joints of the facing slabs, cut into the ends of the wall that the bronze leaves free.
    for (const v of [1.2, 2.4])
      for (const [a, b] of [
        [0.05, v < 2 ? 1.0 : 2.0],
        [11.15, 11.65],
      ])
        beam(
          out,
          'granite',
          [...place([a, v]), front + 0.004],
          [...place([b, v]), front + 0.004],
          0.03,
          0.03,
          colors.joint,
        );
  }
  const z = front + 0.12;
  // Folds of the flag behind the figures.
  const folds = [
    [2.2, 2.2, 3.7, 2.1],
    [4.1, 2.5, 5.5, 3.1],
    [6.8, 3.3, 9.0, 3.36],
    [9.0, 2.1, 10.7, 3.35],
    [9.5, 2.3, 10.2, 2.1],
  ];
  if (d >= 2)
    for (const [a, b, c, e] of folds)
      beam(out, 'bronze', [...place([a, b]), z + 0.03], [...place([c, e]), z + 0.03], 0.16, 0.12, colors.relief);
  const limb = (p, q, w, rise, color) => {
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]],
      length = Math.hypot(dx, dy),
      [ux, uy] = [dx / length, dy / length];
    pillow(
      out,
      'bronze',
      [
        [-0.5, 0],
        [0, 1],
        [length, 0.72],
        [length + w * 0.4, 0],
        [length, -0.72],
        [0, -1],
      ]
        .map(([t, k]) => [
          p[0] + ux * (t === -0.5 ? -w * 0.4 : t) - uy * k * (w / 2),
          p[1] + uy * (t === -0.5 ? -w * 0.4 : t) + ux * k * (w / 2),
        ])
        .map(place),
      z,
      rise,
      1,
      color,
      d >= 3 ? 2 : 1,
    );
  };
  const few = d === 1 ? people.slice(-3) : people;
  for (const [i, [u, v, r, half, lean, hand]] of few.entries()) {
    const big = r > 0.3,
      rise = big ? 0.5 : 0.24,
      neck = v - r * 1.15,
      bend = lean * (big ? 1 : 0.6);
    // Coat or skirt from the shoulders down to the plinth.
    pillow(
      out,
      'bronze',
      [
        [u + bend * 0.5 - half * 0.35, neck + r * 0.1],
        [u + bend * 0.5 + half * 0.35, neck + r * 0.1],
        [u + half * 0.92, neck - r * 0.45],
        [u + half * 1.02, neck - r * 1.6],
        [u + half * 0.86, neck * 0.42],
        [u + half * 1.06, 0.05],
        [u - half * 1.06, 0.05],
        [u - half * 0.86, neck * 0.42],
        [u - half * 1.02, neck - r * 1.6],
        [u - half * 0.92, neck - r * 0.45],
      ].map(place),
      z,
      rise * 0.8,
      1,
      i % 2 ? colors.bronze : colors.relief,
      d >= 3 ? 2 : 1,
    );
    pillow(
      out,
      'bronze',
      oval(u, v, r * 0.8, r * 1.05, d === 1 ? 6 : d === 2 ? 8 : 14).map(place),
      z + (big ? 0.08 : 0.02),
      rise,
      1,
      colors.relief,
      d >= 3 ? 2 : 1,
    );
    if (hand) {
      const shoulder = [u + Math.sign(hand[0] - u) * half * 0.7, neck - r * 0.5],
        elbow = [mix(shoulder[0], hand[0], 0.55), mix(shoulder[1], hand[1], 0.42)];
      limb(shoulder, elbow, r * 1.15, rise * 1.05, colors.relief);
      limb(elbow, hand, r * 0.85, rise * 0.95, colors.relief);
    } else if (big && d >= 2)
      // The pair hold each other: a forearm crosses each back.
      limb(
        [u + (lean > 0 ? 0.65 : 0.55), neck - 0.95],
        [u + (lean > 0 ? 1.35 : -1.35), neck - (lean > 0 ? 0.75 : 1.25)],
        r * 0.85,
        rise * 1.15,
        colors.relief,
      );
    if (d >= 3)
      // Folds of the clothes.
      for (const [a, b] of big
        ? [
            [-0.5, -0.75],
            [0, -0.1],
            [0.5, 0.6],
          ]
        : [[0, 0.2]])
        beam(
          out,
          'bronze',
          [...place([u + a * half, neck * 0.62]), z + rise * 0.72],
          [...place([u + b * half, 0.12]), z + rise * 0.6],
          0.07,
          0.09,
          colors.relief,
        );
  }
}
/** Plinth of rough split stone, one row of blocks about 1.4 m long. */
function base(out, s, d, top) {
  const [x0, x1] = [10.35, 30.75],
    half = layout.dimensions.baseDepth / 2,
    bottom = layout.foundationDepth,
    lo = Math.min(s * x0, s * x1),
    hi = Math.max(s * x0, s * x1);
  if (d < 2) box(out, 'footing', [lo, bottom, -half], [hi, top, half], colors.rough);
  else {
    const inset = 0.16;
    box(
      out,
      'footing',
      [lo + inset, bottom, -half + inset],
      [hi - inset, top, half - inset],
      colors.rough,
    );
    const nx = d === 2 ? 2 : 4,
      ny = d === 2 ? 2 : 4;
    const sides = [
      [[lo, half], [hi, half], [0, 1], 15],
      [[hi, -half], [lo, -half], [0, -1], 15],
      [[hi, half], [hi, -half], [1, 0], 8],
      [[lo, -half], [lo, half], [-1, 0], 8],
    ];
    for (const [index, [a, b, n, count]] of sides.entries())
      for (let k = 0; k < count; k++) {
        const point = (i, j) => {
          const edge = i === 0 || i === nx || j === 0 || j === ny,
            t = (k + mix(0.008, 0.992, i / nx)) / count,
            y = mix(-0.3, top, j / ny),
            back = edge ? 0.07 : phase(k * 4 + i + index * 9, j * 5 + k) * 0.12;
          return [mix(a[0], b[0], t) - n[0] * back, y, mix(a[1], b[1], t) - n[1] * back];
        };
        const away = [n[0], 0, n[1]];
        for (let i = 0; i < nx; i++)
          for (let j = 0; j < ny; j++) {
            const tone = 0.95 + phase(k + i, j + index * 3) * 0.09,
              c = colors.rough.map((v) => v * tone),
              q = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
            const split = (i + j + k) % 2;
            for (const t of split
              ? [
                  [q[0], q[1], q[2]],
                  [q[0], q[2], q[3]],
                ]
              : [
                  [q[0], q[1], q[3]],
                  [q[1], q[2], q[3]],
                ])
              face(out, 'footing', t, away, c);
          }
        // The dressed top edge joins the split face to the block behind it.
        const [e, f] = [point(0, ny), point(nx, ny)];
        face(
          out,
          'footing',
          [
            e,
            f,
            [f[0] - n[0] * inset, top, f[2] - n[1] * inset],
            [e[0] - n[0] * inset, top, e[2] - n[1] * inset],
          ],
          [0, 1, 0],
          colors.rough,
        );
      }
  }
  // Paved terrace in front of the relief, four steps above the road.
  for (const [z0, z1, h] of d === 0
    ? [[half, 9.8, 0.6]]
    : [
        [half, 9.05, 0.6],
        [9.05, 9.4, 0.45],
        [9.4, 9.75, 0.3],
        [9.75, 10.1, 0.15],
      ])
    box(out, 'paving', [s * 24.8 - 5.6, -0.32, z0], [s * 24.8 + 5.6, h, z1], colors.paving);
}
function build(out, d) {
  for (const s of [-1, 1]) {
    // In the open photos the plinth on this side stands taller over its pavement.
    const top = s === 1 ? 2.75 : 2.15;
    base(out, s, d, top);
    garment(out, s, d, top);
    relief(out, s, d, top);
    torso(out, s, d);
    arms(out, s, d);
    drape(out, s, d);
    head(out, s, d);
  }
  emblem(out, d);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = outward((out) => build(out, 4));
export function buildTowerLevel(out, level) {
  const levels = { skyline: 0, district: 1, street: 2, closeup: 3, master: 4 };
  build(out, levels[level]);
}
