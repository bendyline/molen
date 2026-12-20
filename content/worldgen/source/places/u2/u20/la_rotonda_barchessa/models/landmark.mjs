/** Scamozzi's long late-sixteenth-century service range beside the Rotonda access avenue. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: surface('wall', 'plaster_lime', 0.98),
  trim: surface('trim', 'stone_limestone_raw', 0.95),
  base: surface('foundation', 'stone_limestone_raw', 0.98),
  roof: surface('roof', 'tile_ceramic', 0.93),
  opening: surface('trim', 'metal_painted', 0.91),
  wood: surface('door', 'wood_plain', 0.97),
};
const t = palette({
  approach: 'b6a68e',
  end: 'b98c6f',
  terracotta: 'b97153',
  pale: 'c8b294',
  chalk: 'ddc8a8',
  base: 'aa9a81',
  clay: 'a86655',
  clayBright: 'b57966',
  clayDark: '905d52',
  crest: 'ad9d82',
  floor: 'a29a84',
  flag: 'd2bd96',
  flagAsh: 'bca98b',
  wood: '6b4934',
  worn: '825c42',
  dark: '38302b',
  iron: '48433e',
});
const [sw, se, nw, ne] = fit.plan;
const west = (z) => mix(nw[0], sw[0], (z - nw[1]) / (sw[1] - nw[1]));
const east = (z) => mix(ne[0], se[0], (z - ne[1]) / (se[1] - ne[1]));
function grade(z, plane = 1) {
  const i = fit.slab.findIndex(([s]) => s > z);
  if (i === 0) return fit.slab[0][plane];
  if (i === -1) return fit.slab.at(-1)[plane];
  const [a, b] = [fit.slab[i - 1], fit.slab[i]];
  return mix(a[plane], b[plane], (z - a[0]) / (b[0] - a[0]));
}
const ceiling = (z) => grade(z) + 5.18;
const roofLine = (z) => 5.34 - z * 0.038;
const peak = (z) => roofLine(z) + 2.41;
const up = [0, 1, 0];
const world = ([x, y, z]) => {
  const { east, south } = fit.axes;
  return [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
};
function rotate(out) {
  return Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (slot, ref, ps, n, uv, c) => out[k](slot, ref, ps.map(world), world(n), uv, c),
    ]),
  );
}
function panel(out, slot, trace, transform, normal, color) {
  const tris = earcut(trace.flat(), null, 2);
  for (let i = 0; i < tris.length; i += 3)
    face(
      out,
      slot,
      tris.slice(i, i + 3).map((k) => transform(trace[k])),
      normal,
      color,
    );
}
function reveal(out, slot, z0, z1, low, high, line, n, color) {
  face(
    out,
    slot,
    [
      [line(z0), low(z0), z0],
      [line(z1), low(z1), z1],
      [line(z1), high(z1), z1],
      [line(z0), high(z0), z0],
    ],
    n,
    color,
  );
}
const lo = () => fit.base;
const arch = [1.46, 2.34];
function arcade(out, lod) {
  const levels = [5, 7, 12, 16],
    n = levels[lod];
  const front = (z, y) => [west(z), y, z];
  const back = (z, y) => [west(z) + 0.6, y, z];
  const toward = [-1, 0, 0.009],
    away = [1, 0, -0.009];
  const bounds = [
    nw[1],
    ...fit.archCenters.slice(1).map((c, i) => (c + fit.archCenters[i]) / 2),
    sw[1],
  ];
  for (const [i, c] of fit.archCenters.entries()) {
    const arc = (a, open) => [
      c + Math.cos(a) * (open ? arch[1] : arch[1] + 0.233),
      grade(c) + 2.97 + Math.sin(a) * (open ? arch[0] : arch[0] + 0.233),
    ];
    const start = bounds[i],
      end = bounds[i + 1];
    const aperture = Array.from({ length: n + 1 }, (_, i) => arc(Math.PI * (1 - i / n), true));
    const z0 = aperture[0][0],
      z1 = aperture.at(-1)[0];
    const trace = [
      [start, fit.base],
      [z0, fit.base],
      ...aperture,
      [z1, fit.base],
      [end, fit.base],
      [end, roofLine(end)],
      [start, roofLine(start)],
    ];
    panel(out, 'wall', trace, ([z, y]) => front(z, y), toward, t.terracotta);
    panel(out, 'wall', trace, ([z, y]) => back(z, y), away, t.terracotta);
    for (const [a, b] of [
      [
        [z0, grade(c)],
        [z0, aperture[0][1]],
      ],
      ...aperture.slice(1).map((q, i) => [aperture[i], q]),
      [
        [z1, aperture.at(-1)[1]],
        [z1, grade(c)],
      ],
    ]) {
      const [z, y] = a,
        [w, h] = b;
      const normal = [0, z1 === z0 ? 0 : z - w, h - y];
      face(out, 'trim', [front(z, y), front(w, h), back(w, h), back(z, y)], normal, t.pale);
    }
    const radial = (p, d = 0) => [west(p[0]) - 0.083 - d, p[1], p[0]];
    for (let j = 0; j < n; j++) {
      const alpha = Math.PI * (1 - j / n),
        beta = Math.PI * (1 - (j + 1) / n);
      const gap = lod > 1 ? 0.012 : 0;
      const a = alpha - gap,
        b = beta + gap;
      const col = lod > 1 && j % 4 === 2 ? t.chalk : t.pale;
      face(
        out,
        'trim',
        [
          [a, false],
          [a, true],
          [b, true],
          [b, false],
        ].map(([u, k]) => radial(arc(u, k))),
        toward,
        col,
      );
    }
    if (lod > 0)
      for (const side of [-1, 1]) {
        const a = c + side * arch[1],
          b = a + side * 0.25;
        const units = lod > 1 ? 8 : 1;
        for (let j = 0; j < units; j++) {
          const y0 = mix(grade(a) - 0.09, grade(c) + 2.982, j / units) + 0.018;
          const y1 = mix(grade(a) - 0.09, grade(c) + 2.982, (j + 1) / units) - 0.009;
          face(
            out,
            'trim',
            [
              [a, y0],
              [b, y0],
              [b, y1],
              [a, y1],
            ].map((p) => radial(p, (j % 3) * 0.008)),
            toward,
            j % 3 ? t.pale : t.chalk,
          );
        }
      }
  }
}
function sidePanels(out, lod) {
  const eastLine = (z) => east(z) - 0.009;
  const north = ne[1],
    south = se[1];
  reveal(out, 'wall', north, south, lo, roofLine, eastLine, [1, 0, 0.01], t.approach);
  reveal(
    out,
    'base',
    north,
    south,
    (z) => grade(z) - 0.36,
    (z) => grade(z) + 0.58,
    eastLine,
    [1, 0, 0.01],
    t.base,
  );
  if (lod > 0) {
    for (const z of [-21.8, -17.3, -12.6, -7.8, -3.2, 1.5, 6.2, 10.9, 15.6, 20.4, 25.1]) {
      const x = east(z),
        y = grade(z) + 3.17;
      const frame = (slot, a, b, c, d, offset, col) =>
        reveal(
          out,
          slot,
          a,
          b,
          () => c,
          () => d,
          (q) => east(q) + offset,
          [1, 0, 0.01],
          col,
        );
      frame('trim', z - 0.52, z + 0.52, y - 0.68, y + 0.64, 0.025, t.chalk);
      frame('opening', z - 0.37, z + 0.36, y - 0.55, y + 0.48, 0.039, t.dark);
      if (lod > 1) {
        frame('base', z - 0.58, z + 0.58, y - 0.72, y - 0.59, 0.115, t.pale);
        for (const q of [z - 0.25, z, z + 0.25])
          beam(
            out,
            'opening',
            [x + 0.046, y - 0.56, q],
            [x + 0.045, y + 0.49, q],
            0.033,
            0.035,
            t.iron,
          );
        for (const h of [-0.27, 0.09])
          beam(
            out,
            'opening',
            [x + 0.052, y + h, z - 0.39],
            [x + 0.058, y + h, z + 0.39],
            0.034,
            0.045,
            t.iron,
          );
      }
    }
    if (lod > 1)
      for (const z of [-23.8, -10.2, 3.9, 18.4, 28.5]) {
        const x = east(z) + 0.055;
        beam(
          out,
          'opening',
          [x + 0.02, grade(z) + 0.07, z],
          [x, roofLine(z) + 0.028, z],
          0.063,
          0.055,
          t.iron,
        );
      }
  }
  // Deep loggia recess, fully enclosed behind the open stone colonnade.
  const recessed = (z) => west(z) + 6.14;
  reveal(
    out,
    'wall',
    nw[1] + 2.87,
    sw[1] + 0.21,
    lo,
    roofLine,
    recessed,
    [-1, 0, 0.009],
    t.terracotta,
  );
  if (lod > 0)
    for (const z of [-26.1, -21.2, -16.1, -11.1, -6.5, -1.4, 3.73, 8.9, 14.25, 19.8, 24.55]) {
      const x = recessed(z),
        y = grade(z, 2);
      const isDoor = z > 10 || z < -16;
      const bottom = y + (isDoor ? 0.04 : 0.99),
        top = bottom + (isDoor ? 2.69 : 1.24),
        r = isDoor ? 0.64 : 0.45;
      for (const [material, w, a, b, o, tint] of [
        ['trim', r + 0.09, bottom - 0.064, top + 0.105, 0.022, t.pale],
        [isDoor ? 'wood' : 'opening', r, bottom, top, 0.04, isDoor ? t.wood : t.dark],
      ]) {
        reveal(
          out,
          material,
          z - w,
          z + w,
          () => a,
          () => b,
          (q) => recessed(q) - o,
          [-1, 0, 0.009],
          tint,
        );
      }
      if (lod > 1 && isDoor) {
        for (const d of [-0.36, 0, 0.36])
          beam(
            out,
            'wood',
            [x - 0.055, bottom + 0.06, z + d],
            [x - 0.057, top - 0.036, z + d],
            0.04,
            0.028,
            t.worn,
          );
        beam(
          out,
          'wood',
          [x - 0.063, bottom + 0.98, z - r],
          [x - 0.062, bottom + 0.98, z + r],
          0.081,
          0.051,
          t.worn,
        );
      }
    }
}
const lerpPoint = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
function endWallsAndRoof(out, lod) {
  const ends = [
    { left: nw, right: ne, s: -1 },
    { left: sw, right: se, s: 1 },
  ];
  const ridge = ends.map(({ left, right, s }) => {
    const [x, z] = lerpPoint(left, right, 0.505);
    return [x, peak(z), z + s * 0.3];
  });
  const sides = ends.map(({ left, right, s }) => [
    [left[0] - 0.3, roofLine(left[1]), left[1] + s * 0.29],
    [right[0] + 0.3, roofLine(right[1]), right[1] + s * 0.29],
  ]);
  for (const [i, { left, right, s }] of ends.entries()) {
    const [a, b] = [left, right];
    const [u, v] = lerpPoint(a, b, 0.505);
    const nav = [a[1] - b[1], 0, b[0] - a[0]].map((x) => x * s);
    const closure = [
      [a[0], fit.base, a[1]],
      [b[0], fit.base, b[1]],
      [b[0], roofLine(b[1]), b[1]],
      [u, peak(v), v],
      [a[0], roofLine(a[1]), a[1]],
    ];
    face(out, 'wall', closure, nav, t.end);
    // The open loggia has a closed terracotta wall at each end, visible from inside its arcade.
    const inside = nav.map((v) => -v);
    face(
      out,
      'wall',
      closure.map(([x, y, z]) => [x, y, z - 0.15 * s]),
      inside,
      t.terracotta,
    );
    if (lod > 0) {
      const span = a[0] + 3.5,
        y = grade(a[1]);
      for (const [offset, low, high, width] of [
        [-0.75, 2.9, 3.68, 0.5],
        [0.64, 0.22, 2.42, 0.55],
      ]) {
        const p = span + offset - width / 2,
          q = p + width;
        const z = (x) => mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])) - 0.162 * s;
        face(
          out,
          'wood',
          [
            [p, y + low, z(p)],
            [q, y + low, z(q)],
            [q, y + high, z(q)],
            [p, y + high, z(p)],
          ],
          inside,
          high > 3 ? t.dark : t.wood,
        );
      }
    }
    if (lod > 0) {
      const y = grade(v),
        x = u - 0.69;
      const plane = (slot, x0, x1, l, h, d, col) => {
        const f = (a) => [a, 0, mix(left[1], right[1], (a - left[0]) / (right[0] - left[0]))];
        const [p0, p1] = [f(x0), f(x1)];
        face(
          out,
          slot,
          [
            [p0[0], l, p0[2] + d * s],
            [p1[0], l, p1[2] + d * s],
            [p1[0], h, p1[2] + d * s],
            [p0[0], h, p0[2] + d * s],
          ],
          nav,
          col,
        );
      };
      plane('trim', x - 0.85, x + 0.85, y + 0.21, y + 2.98, 0.029, t.pale);
      plane('wood', x - 0.74, x + 0.74, y + 0.27, y + 2.82, 0.045, t.wood);
      if (s === 1) {
        plane('wall', u - 1.72, u + 1.72, y + 3.18, y + 4.48, 0.044, t.terracotta);
        plane('trim', u - 0.77, u + 0.77, y + 3.29, y + 4.39, 0.058, t.chalk);
        plane('opening', u - 0.69, u + 0.69, y + 3.4, y + 4.29, 0.079, t.dark);
      }
    }
    for (const [j, q] of sides[i].entries())
      beam(out, 'trim', q, ridge[i], lod > 0 ? 0.14 : 0.09, 0.14, t.pale);
  }
  for (const side of [0, 1]) {
    const [a, b] = [sides[0][side], sides[1][side]],
      [c, d] = ridge;
    face(out, 'roof', [a, b, d, c], up, t.clay);
    beam(out, 'trim', [a[0], a[1] - 0.095, a[2]], [b[0], b[1] - 0.095, b[2]], 0.21, 0.19, t.chalk);
    face(
      out,
      'wood',
      [
        [a[0], a[1] - 0.04, a[2]],
        [b[0], b[1] - 0.04, b[2]],
        [b[0] + (side === 0 ? 0.36 : -0.36), b[1] - 0.12, b[2]],
        [a[0] + (side === 0 ? 0.36 : -0.36), a[1] - 0.12, a[2]],
      ],
      [0, -1, 0],
      t.wood,
    );
    if (lod > 1) {
      const count = lod === 3 ? 98 : 52;
      for (let j = 0; j < count; j++) {
        const p = a.map((v, i) => mix(v, b[i], (j + 0.5) / count));
        const q = c.map((v, i) => mix(v, d[i], (j + 0.5) / count));
        beam(
          out,
          'roof',
          p.map((h, i) => (i === 1 ? h + 0.032 : h)),
          q.map((h, i) => (i === 1 ? h + 0.034 : h)),
          0.069,
          0.052,
          j % 7 === 0 ? t.clayDark : j % 4 === 0 ? t.clayBright : t.clay,
        );
      }
    }
  }
  if (lod > 0)
    beam(
      out,
      'roof',
      ridge[0].map((v, i) => (i === 1 ? v + 0.043 : v)),
      ridge[1].map((v, i) => (i === 1 ? v + 0.043 : v)),
      0.18,
      0.15,
      t.clayDark,
    );
  if (lod > 1)
    for (const z of [-19.1, 20.3]) {
      const x = east(z) - 4.07,
        y = peak(z) - 1.33;
      block(out, 'wall', x - 0.32, y, z - 0.29, 0.64, 1.63, 0.62, t.end);
      block(out, 'roof', x - 0.43, y + 1.62, z - 0.41, 0.86, 0.17, 0.86, t.clayDark);
    }
}
// The inner face of each skew gable closes the wedge at the end of the arcade.
function endZ(x, a, b) {
  return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
}
function clippedToLoggia(polygon, gap = 0.138) {
  for (const [a, b, sign] of [
    [nw, ne, 1],
    [sw, se, -1],
  ]) {
    const distance = ([x, , z]) => sign * (z - endZ(x, a, b)) - gap;
    polygon = polygon.flatMap((p, i) => {
      const q = polygon[(i + 1) % polygon.length],
        dp = distance(p),
        dq = distance(q);
      if (dp >= 0 === dq >= 0) return dp >= 0 ? [p] : [];
      const cut = p.map((x, j) => mix(x, q[j], dp / (dp - dq)));
      return dp >= 0 ? [p, cut] : [cut];
    });
  }
  return polygon;
}
function loggiaSurface(out, slot, corners, normal, color) {
  const polygon = clippedToLoggia(corners);
  if (polygon.length >= 3) face(out, slot, polygon, normal, color);
}
function coveredFloorAndTimbers(out, lod) {
  const cuts = [nw[1] + 0.1, ...fit.slab.slice(1, -1).map(([z]) => z), sw[1] - 0.01];
  const edge = (z) => west(z) + 0.025;
  const inner = (z) => west(z) + 6.18;
  for (let i = 1; i < cuts.length; i++) {
    const [a, b] = [cuts[i - 1], cuts[i]];
    const [ya, yb] = [grade(a), grade(b)];
    loggiaSurface(
      out,
      'base',
      [
        [edge(a), ya, a],
        [edge(b), yb, b],
        [inner(b), grade(b, 2), b],
        [inner(a), grade(a, 2), a],
      ],
      up,
      t.floor,
    );
    reveal(out, 'base', a, b, lo, grade, edge, [-1, 0, 0.01], t.base);
    loggiaSurface(
      out,
      'wood',
      [
        [edge(a), ceiling(a), a],
        [edge(b), ceiling(b), b],
        [inner(b), ceiling(b), b],
        [inner(a), ceiling(a), a],
      ],
      [0, -1, 0],
      t.wood,
    );
    if (lod > 1) {
      const band = (z, fraction) => mix(edge(z), inner(z), fraction);
      const height = (z, fraction) => mix(grade(z), grade(z, 2), fraction) + 0.012;
      const flagCount = lod === 3 ? 7 : 3;
      for (const [row, [left, right]] of [
        [0.031, 0.2],
        [0.204, 0.326],
        [0.847, 0.975],
      ].entries()) {
        for (let j = 0; j < flagCount; j++) {
          const start = mix(a, b, j / flagCount) + 0.009,
            end = mix(a, b, (j + 1) / flagCount) - 0.011;
          loggiaSurface(
            out,
            'base',
            [
              [band(start, left), height(start, left), start],
              [band(end, left), height(end, left), end],
              [band(end, right), height(end, right), end],
              [band(start, right), height(start, right), start],
            ],
            up,
            (row + j + i) % 4 === 1 ? t.flagAsh : t.flag,
          );
        }
      }
      const count = lod === 3 ? 8 : 4;
      for (let j = 0; j < count; j++) {
        const z = mix(a, b, (j + 0.35) / count),
          y = ceiling(z) - 0.09;
        const ends = clippedToLoggia(
          [
            [west(z) + 0.42, y, z],
            [inner(z), y, z],
          ],
          0.234,
        );
        if (ends.length < 2) continue;
        const first = ends.reduce((a, b) => (a[0] < b[0] ? a : b));
        const last = ends.reduce((a, b) => (a[0] > b[0] ? a : b));
        if (last[0] - first[0] > 0.08)
          beam(out, 'wood', first, last, 0.19, 0.17, j % 4 ? t.wood : t.worn);
      }
    }
  }
}
function figures(out, lod) {
  if (lod < 2) return;
  for (const [i, z] of [-22, -11.7, -0.45, 10.2, 21.85].entries()) {
    const x = east(z) - 0.48,
      y = roofLine(z) - 0.02;
    block(out, 'trim', x - 0.23, y - 0.044, z - 0.23, 0.46, 0.31, 0.46, t.crest);
    const parts = [
      [0.27, 0.19],
      [0.49, 0.185],
      [0.75, 0.115],
      [0.99, 0.17],
      [1.16, 0.127],
      [1.24, 0.074],
      [1.39, 0.11],
      [1.54, 0.073],
    ];
    const n = lod === 3 ? 8 : 6;
    const rings = parts.map(([v, r], k) =>
      Array.from({ length: n }, (_, j) => {
        const a = (2 * Math.PI * j) / n;
        return [
          x + (k > 2 ? (i % 2 ? 0.045 : -0.046) : 0) + r * Math.cos(a),
          y + v,
          z + r * 0.8 * Math.sin(a),
        ];
      }),
    );
    loft(out, 'trim', rings, t.crest, { cap: true });
  }
}
function build(out, lod) {
  const o = rotate(out);
  arcade(o, lod);
  sidePanels(o, lod);
  endWallsAndRoof(o, lod);
  coveredFloorAndTimbers(o, lod);
  figures(o, lod);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
