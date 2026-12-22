import { readFileSync } from 'node:fs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: surface('wall', 'brick_longformat', 0.96),
  molding: surface('trim', 'brick_stack', 0.94),
  glaze: surface('trim', 'brick_glazed', 0.8, 0.027),
  plaster: surface('wall', 'plaster_lime', 0.97),
  stone: surface('foundation', 'stone_limestone_weathered', 0.96),
  door: surface('door', 'wood_vertical', 0.94),
  metal: surface('trim', 'metal_bronze_cast', 0.79, 0.19),
};
const c = palette({
  brick: 'b7a087',
  pale: 'cebaa1',
  repair: 'a59079',
  dark: '837968',
  beige: 'bfa991',
  line: 'd7c6ae',
  amber: 'ac8e74',
  mortar: 'a99a87',
  sandstone: 'bcb2a0',
  blue: '536787',
  ink: '435772',
  paleBlue: '7b91ac',
  aqua: '6a9f99',
  green: '6c9d90',
  jade: '4e8178',
  indigo: '4a6386',
  brass: '817c62',
  wood: '785942',
});
const {
  axis: [U, V],
  lowerStep,
  entryNorth,
  entrySouth,
  support,
} = JSON.parse(readFileSync(new URL('../kasim-plan.json', import.meta.url), 'utf8'));
const { base, northTop, westTop, eastTop } = support;
const floorTop = lowerStep + 0.14;
const q = 12.155,
  roof = 9.38,
  F = [0, 0, 1],
  B = [0, 0, -1],
  UP = [0, 1, 0];
const rot = ([x, y, z]) => [x * U[0] + z * V[0], y, x * U[1] + z * V[1]];
const t = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
const rnd = (n, k) => ((((n * 401 + k * 719 + n * k * 67 + 737) % 1481) + 1481) % 1481) / 1481;
function transform(out) {
  const use = (k) => (s, r, p, n, u, d) => out[k](s, r, p.map(rot), rot(n), u, d);
  return {
    addTriangle: use('addTriangle'),
    addQuad: use('addQuad'),
    addConvexPolygon: use('addConvexPolygon'),
  };
}
const R = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
];
function fill(out, slot, outer, holes, plane, n, shade) {
  const p = outer.concat(...holes);
  let z = outer.length;
  const idx = earcut(
    p.flat(),
    holes.map((row) => {
      const i = z;
      z += row.length;
      return i;
    }),
  );
  for (let j = 0; j < idx.length; j += 3) {
    face(
      out,
      slot,
      idx.slice(j, j + 3).map((i) => plane(p[i])),
      n,
      shade,
    );
  }
}
function capsule(half, y0, spring, peak, n) {
  const side = Array.from({ length: n + 1 }, (_, i) => {
    const k = i / n,
      a = 1 - k;
    return [half * a, mix(spring, peak, mix(Math.sqrt(1 - a * a), Math.pow(k, 0.63), 0.55))];
  });
  return [
    [-half, y0],
    [half, y0],
    ...side,
    ...side
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
}
function bands(out, slot, a, b, from, to, tint, axis, relief = false) {
  const center = (a[0][0] + a[1][0]) * 0.5;
  for (let i = 1; i < a.length; i++) {
    const j = (i + 1) % a.length;
    const n = relief ? axis([2 * center - a[i][0] - a[j][0], -0.72, -0.18]) : axis(F);
    face(
      out,
      slot,
      [from(a[i]), from(a[j]), to(b[j]), to(b[i])],
      n,
      t(tint, c.dark, rnd(i, 18) * 0.35),
    );
  }
}
function wallFace(out, lod, faceAxis, span, height, groundY, features) {
  const outward = faceAxis(F),
    inward = faceAxis(B);
  const plane =
    (d) =>
    ([x, y]) =>
      faceAxis([x, y, d]);
  const n = [3, 5, 9, 13][lod];
  const widths = features.map((f) =>
    capsule(f.w, groundY, f.spring, f.apex, n).map(([x, y]) => [x + f.x, y]),
  );
  const outer = R(span[0], span[1], base, height);
  fill(out, 'brick', outer, widths, plane(q), outward, c.brick);
  face(
    out,
    'molding',
    R(span[0], span[1], height - 0.12, height + 0.02).map(plane(q + 0.04)),
    outward,
    c.beige,
  );
  for (const [i, f] of features.entries()) {
    const origin = f.x,
      shift = (p) => p.map(([x, y]) => [x + origin, y]);
    const make = (w, y, s, h) => shift(capsule(w, y, s, h, n));
    const front = widths[i];
    const shallow = make(f.w * 0.84, groundY, f.spring - 0.06, f.apex - 0.22);
    const ring = make(f.w + 0.28, groundY + 0.03, f.spring + 0.16, f.apex + 0.43);
    const back = q - f.depth;
    bands(out, 'molding', ring, front, plane(q + 0.035), plane(q + 0.035), c.pale, faceAxis);
    bands(out, 'brick', front, shallow, plane(q), plane(back), c.beige, faceAxis, true);
    fill(out, 'brick', shallow, [], plane(back - 0.005), outward, c.beige);
    const bottom = faceAxis([0, 1, 0]);
    face(
      out,
      'stone',
      [
        [origin - f.w, groundY, q],
        [origin + f.w, groundY, q],
        [origin + f.w * 0.84, groundY, back],
        [origin - f.w * 0.84, groundY, back],
      ].map(faceAxis),
      bottom,
      c.sandstone,
    );
    if (f.door) {
      face(
        out,
        'door',
        R(origin - 0.88, origin + 0.88, groundY, groundY + 2.46).map(plane(back + 0.034)),
        outward,
        c.wood,
      );
      face(
        out,
        'molding',
        R(origin - 1.03, origin + 1.03, groundY + 2.48, groundY + 2.666).map(plane(back + 0.064)),
        outward,
        c.dark,
      );
      if (lod > 0) {
        for (const x of [
          origin - 0.77,
          origin - 0.48,
          origin - 0.16,
          origin + 0.17,
          origin + 0.5,
          origin + 0.78,
        ]) {
          face(
            out,
            'door',
            R(x - 0.022, x + 0.022, groundY + 0.058, groundY + 2.4).map(plane(back + 0.041)),
            outward,
            t(c.wood, c.dark, 0.2 + rnd(i, 15) * 0.33),
          );
        }
      }
    }
    if (f.grille && lod > 0) {
      const screen = make(0.72, groundY + 2.94, groundY + 3.54, groundY + 4.44);
      const outerScreen = make(0.84, groundY + 2.89, groundY + 3.57, groundY + 4.57);
      bands(
        out,
        'plaster',
        outerScreen,
        screen,
        plane(back + 0.012),
        plane(back + 0.018),
        c.pale,
        faceAxis,
      );
      fill(out, 'plaster', screen, [], plane(back + 0.023), outward, c.dark);
      if (lod > 0)
        for (let y = 0; y < 7; y++)
          for (let x = 0; x < 6; x++) {
            const m = origin - 0.54 + x * 0.195 + (y % 2) * 0.067,
              h = groundY + 3.13 + y * 0.163;
            if (y > 4 && Math.abs(m - origin) > 0.65 - (y - 4) * 0.13) continue;
            const d = 0.061;
            face(
              out,
              'plaster',
              [
                [m - d, h],
                [m, h + 0.08],
                [m + d, h],
                [m, h - 0.08],
              ].map(plane(back + 0.029)),
              outward,
              c.mortar,
            );
          }
    }
    if (f.tile) {
      const y = f.apex + 0.75;
      face(
        out,
        'glaze',
        R(origin - f.w - 0.44, origin + f.w + 0.44, y, y + 0.32).map(plane(q + 0.042)),
        outward,
        c.indigo,
      );
      const tall = f.tile === 2 ? 2 : 1;
      for (const side of [-1, 1]) {
        const x = origin + side * (f.w + 0.26);
        face(
          out,
          'glaze',
          R(x - 0.19, x + 0.19, groundY + 0.56, y + 0.16).map(plane(q + 0.046)),
          outward,
          c.ink,
        );
        if (lod === 0) continue;
        const count = [0, 14, 26, 39][lod];
        for (let j = 0; j < count; j++) {
          const h = mix(groundY + 0.69, y + 0.095, j / count),
            size = 0.085 + rnd(i, j) * 0.025;
          const get = (u, v) => [x + u, h + v];
          face(
            out,
            'glaze',
            [get(-size, 0), get(0, size), get(size, 0), get(0, -size)].map(plane(q + 0.054)),
            outward,
            t(c.paleBlue, c.aqua, rnd(i, j) * 0.56),
          );
        }
        if (tall > 1) {
          face(
            out,
            'glaze',
            R(x + side * 0.39 - 0.085, x + side * 0.39 + 0.085, groundY + 2.5, y + 0.22).map(
              plane(q + 0.052),
            ),
            outward,
            c.paleBlue,
          );
        }
        if (lod > 1) {
          for (let j = 0; j < 17; j++) {
            const u = 0.16 + (j % 6) * 0.255,
              h = y - 0.17 - Math.floor(j / 6) * 0.195;
            const d = 0.06;
            if (u > f.w * 0.86) continue;
            const x1 = origin + side * (f.w - u) + 0.072 * (j % 2);
            const spot = [
              [x1 - d, h],
              [x1, h + 0.072],
              [x1 + d, h],
              [x1, h - 0.072],
            ];
            face(
              out,
              'glaze',
              spot.map(plane(q + 0.056)),
              outward,
              t(c.aqua, c.indigo, rnd(i, j) * 0.65),
            );
          }
        }
      }
    }
  }
  if (lod < 2) return;
  for (let i = 0; i < 49; i++) {
    const x = mix(span[0] + 0.13, span[1] - 0.2, rnd(i, 9)),
      y = mix(0.16, 2.85, rnd(i, 22));
    if (features.some((f) => Math.abs(x - f.x) < f.w + 0.2)) continue;
    face(
      out,
      'plaster',
      R(x, x + 0.1 + rnd(i, 5) * 0.18, y, y + 0.049).map(plane(q + 0.015)),
      outward,
      t(c.beige, c.repair, 0.5 + rnd(i, 11) * 0.46),
    );
  }
}
function plinth(out) {
  const s = entrySouth[0],
    n = entryNorth[0];
  const spans = [
    [s, base, q, floorTop, 2.54, 1.49],
    [s, base, q + 1.42, lowerStep, 2.89, 0.54],
    [n, base, -q - 1.35, northTop, 2.25, 1.37],
  ];
  for (const [x, y, z, h, w, d] of spans)
    block(out, 'stone', x - w, y, z, w * 2, h - y, d, c.sandstone);
  block(out, 'stone', -q - 1.25, base, -1.34, 1.27, westTop - base, 3.73, c.sandstone);
}
function mass(out, lod) {
  const axes = [
    [([x, y, z]) => [x, y, z], entrySouth[0], floorTop, true, 2],
    [([x, y, z]) => [-x, y, -z], -entryNorth[0], northTop, true, 1],
    [([x, y, z]) => [-z, y, x], 0.52, westTop, true, 1],
  ];
  for (const [axis, x, y, door, tile] of axes) {
    const center = [x - 4.2, x + 4.2];
    wallFace(out, lod, axis, center, 12.94, y, [
      { x, w: 2.84, spring: 6.03, apex: 10.8, depth: 1.59, door, grille: true, tile },
    ]);
    wallFace(out, lod, axis, [-q, center[0]], roof - 0.1, y, [
      {
        x: mix(-q, center[0], 0.5),
        w: 1.62,
        spring: 4.33,
        apex: 7.1,
        depth: 0.86,
        door: tile > 1,
        grille: false,
        tile: 0,
      },
    ]);
    wallFace(out, lod, axis, [center[1], q], roof - 0.1, y, [
      {
        x: mix(center[1], q, 0.5),
        w: 1.4,
        spring: 4.26,
        apex: 7.08,
        depth: 0.76,
        door: tile > 1,
        grille: false,
        tile: 0,
      },
    ]);
  }
  face(
    out,
    'brick',
    [
      [q, base, -q],
      [q, base, q],
      [q, roof, q],
      [q, roof, -q],
    ],
    [1, 0, 0],
    c.beige,
  );
  face(
    out,
    'brick',
    [
      [-q, roof, -q],
      [q, roof, -q],
      [q, roof, q],
      [-q, roof, q],
    ],
    UP,
    c.repair,
  );
  for (const [axis, x] of axes) {
    const place =
      (z) =>
      ([u, y]) =>
        axis([u, y, z]);
    const n = axis(F),
      b = axis(B);
    const outline = R(x - 4.2, x + 4.2, roof - 0.06, 12.94);
    fill(out, 'brick', outline, [], place(q - 0.62), b, c.repair);
    face(
      out,
      'molding',
      [
        [x - 4.2, 12.94, q],
        [x + 4.2, 12.94, q],
        [x + 4.2, 12.94, q - 0.62],
        [x - 4.2, 12.94, q - 0.62],
      ].map(axis),
      UP,
      c.pale,
    );
    for (const [off, normal] of [
      [-4.2, -1],
      [4.2, 1],
    ]) {
      face(
        out,
        'brick',
        [
          [x + off, roof, q],
          [x + off, roof, q - 0.62],
          [x + off, 12.94, q - 0.62],
          [x + off, 12.94, q],
        ].map(axis),
        axis([normal, 0, 0]),
        c.beige,
      );
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * (q - 0.16);
    const plan = [
      [q - 5.62, roof],
      [q - 0.18, roof],
      [q - 0.18, 14.03],
      [q - 1.26, 13.95],
      [q - 2.43, 12.68],
      [q - 3.61, 11.57],
      [q - 4.86, 10.59],
    ];
    const holes =
      lod === 0
        ? []
        : [
            [q - 1.26, 12.71, 0.26],
            [q - 2.36, 11.68, 0.24],
            [q - 3.48, 10.72, 0.22],
          ].map(([d, h, w]) => [
            [d - w, h - 0.47],
            [d + w, h - 0.47],
            [d + w, h + 0.13],
            [d, h + 0.41],
            [d - w, h + 0.13],
          ]);
    const pt =
      (a) =>
      ([z, y]) => [a, y, z];
    fill(out, 'brick', plan, holes, pt(x), [sign, 0, 0], c.beige);
    fill(out, 'brick', plan, holes, pt(x - sign * 0.38), [-sign, 0, 0], c.repair);
    for (const shape of [plan, ...holes])
      for (let i = 0; i < shape.length; i++) {
        const p = shape[i],
          q = shape[(i + 1) % shape.length];
        face(
          out,
          'molding',
          [pt(x)(p), pt(x)(q), pt(x - sign * 0.38)(q), pt(x - sign * 0.38)(p)],
          UP,
          c.pale,
        );
      }
  }
  plinth(out);
}
function lathe(out, profile, segments, slot, shade) {
  const pos = (a, y, r) => [r * Math.sin(a), y, r * Math.cos(a)];
  for (let j = 0; j < profile.length - 1; j++) {
    const [y, r] = profile[j],
      [high, s] = profile[j + 1];
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments,
        b = ((i + 1) * Math.PI * 2) / segments,
        u = (a + b) * 0.5;
      const p = pos(a, y, r),
        q0 = pos(b, y, r),
        v = pos(b, high, s),
        w = pos(a, high, s);
      face(
        out,
        slot,
        s === 0 ? [p, q0, v] : [p, q0, v, w],
        [Math.sin(u), 0.43, Math.cos(u)],
        t(shade, c.dark, rnd(i, j) * 0.12),
      );
    }
  }
}
function drumAndDome(out, lod) {
  if (lod === 0) {
    lathe(
      out,
      [
        [9.28, 5.21],
        [9.66, 5.12],
        [11.29, 3.33],
      ],
      10,
      'brick',
      c.pale,
    );
    lathe(
      out,
      [
        [11.23, 3.27],
        [11.66, 3.24],
        [19.22, 3.2],
      ],
      10,
      'glaze',
      c.blue,
    );
    lathe(
      out,
      [
        [19.2, 3.2],
        [19.78, 3.38],
        [20.95, 3.12],
        [21.76, 2.68],
        [22.55, 1.84],
        [23.3, 0],
      ],
      10,
      'glaze',
      c.green,
    );
    block(out, 'molding', -0.068, 23.29, -0.068, 0.136, 0.94, 0.136, c.brass);
    return;
  }
  const sides = [0, 19, 32, 48][lod];
  lathe(
    out,
    [
      [9.29, 5.25],
      [9.57, 5.29],
      [11.0, 4.62],
      [11.24, 4.17],
      [11.34, 3.29],
    ],
    sides,
    'brick',
    c.pale,
  );
  lathe(
    out,
    [
      [11.19, 3.27],
      [11.38, 3.39],
      [11.53, 3.34],
      [11.69, 3.22],
      [18.94, 3.14],
      [19.09, 3.18],
      [19.28, 3.27],
    ],
    sides,
    'glaze',
    c.blue,
  );
  lathe(
    out,
    [
      [19.2, 3.22],
      [19.41, 3.32],
      [19.74, 3.38],
      [20.18, 3.35],
      [20.95, 3.12],
      [21.76, 2.68],
      [22.37, 2.11],
      [22.83, 1.39],
      [23.15, 0.65],
      [23.29, 0.2],
      [23.32, 0],
    ],
    sides,
    'glaze',
    c.green,
  );
  block(out, 'metal', -0.068, 23.29, -0.068, 0.136, 0.94, 0.136, c.brass);
  if (lod > 0) {
    lathe(
      out,
      [
        [23.66, 0.13],
        [23.77, 0.28],
        [23.93, 0.22],
        [24.01, 0.12],
        [24.1, 0.07],
      ],
      lod === 1 ? 8 : 13,
      'metal',
      c.brass,
    );
  }
  if (lod < 1) return;
  const n = lod === 1 ? 14 : 23;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * Math.PI * 2) / n;
    const pos = (p, y, r) => [r * Math.sin(a + p), y, r * Math.cos(a + p)];
    const normal = [Math.sin(a), 0, Math.cos(a)];
    for (let j = 0; j < (lod === 1 ? 4 : 7); j++) {
      const y = 12.17 + j * (lod === 1 ? 1.61 : 0.98);
      const w = 0.038 + (j % 2) * 0.013,
        h = 0.182 + (j % 2) * 0.08,
        r = mix(3.23, 3.147, (y - 11.69) / 7.25) + 0.019;
      face(
        out,
        'glaze',
        [pos(-w, y, r), pos(0, y - h, r), pos(w, y, r), pos(0, y + h, r)],
        normal,
        t(c.paleBlue, c.indigo, rnd(i, j) * 0.48),
      );
      if (lod > 1) {
        const band = [
          pos(-0.065, y + 0.335, r + 0.008),
          pos(0, y + 0.469, r + 0.008),
          pos(0.065, y + 0.335, r + 0.008),
          pos(0, y + 0.22, r + 0.008),
        ];
        face(out, 'glaze', band, normal, t(c.aqua, c.indigo, rnd(j, i) * 0.58));
      }
    }
  }
  for (const a of [0.33, 2.06, 3.42, 5.07]) {
    const fn = (u, y, r) => [r * Math.sin(a + u), y, r * Math.cos(a + u)];
    const p = [
      fn(-0.076, 14.25, 3.213),
      fn(0.076, 14.25, 3.213),
      fn(0.076, 15.5, 3.205),
      fn(0, 15.84, 3.201),
      fn(-0.076, 15.5, 3.205),
    ];
    face(out, 'molding', p, [Math.sin(a), 0, Math.cos(a)], c.pale);
    face(
      out,
      'plaster',
      [
        fn(-0.048, 14.39, 3.234),
        fn(0.048, 14.39, 3.234),
        fn(0.048, 15.53, 3.22),
        fn(0, 15.72, 3.22),
        fn(-0.048, 15.53, 3.22),
      ],
      [Math.sin(a), 0, Math.cos(a)],
      c.dark,
    );
  }
}
function attachedRange(out, lod) {
  const x = 12.15,
    w = 7.88,
    z = -3.544,
    len = 15.686,
    h = 6.82;
  block(out, 'brick', x, base, z, w, h - base, len, c.beige);
  block(out, 'stone', x, base, z - 0.046, w + 0.036, eastTop - base, len + 0.092, c.sandstone);
  block(out, 'molding', x, h - 0.185, z - 0.078, w + 0.054, 0.228, len + 0.159, c.pale);
  if (lod === 0) return;
  const front = z + len + 0.022;
  for (let i = 0; i < 3; i++) {
    const u = x + 1.48 + 2.39 * i;
    const a = capsule(0.867, eastTop, 3.88, 5.56, [4, 7, 11, 16][lod]).map(([a, b]) => [a + u, b]);
    const b = capsule(0.758, eastTop + 0.035, 3.79, 5.37, [4, 7, 11, 16][lod]).map(([a, b]) => [
      a + u,
      b,
    ]);
    const p =
      (d) =>
      ([x, y]) => [x, y, d];
    const I = (v) => v;
    bands(out, 'molding', a, b, p(front + 0.011), p(front + 0.031), c.pale, I);
    fill(out, 'plaster', b, [], p(front + 0.032), F, c.repair);
    face(
      out,
      'door',
      R(u - 0.421, u + 0.421, eastTop + 0.035, 2.46).map(p(front + 0.037)),
      F,
      c.wood,
    );
    if (lod > 0) {
      for (let row = 0; row < 9; row++)
        for (let col = 0; col < 5; col++) {
          const x = u - 0.54 + col * 0.24 + (row % 2) * 0.087,
            y = 2.49 + row * 0.212;
          if (y > 4.0 && Math.abs(x - u) > 0.54 - (y - 4) * 0.28) continue;
          const r = 0.048;
          face(
            out,
            'plaster',
            [
              [x - r, y],
              [x, y + r],
              [x + r, y],
              [x, y - r],
            ].map(p(front + 0.039)),
            F,
            c.dark,
          );
        }
    }
  }
}
function build(out, lod) {
  out = transform(out);
  mass(out, lod);
  drumAndDome(out, lod);
  attachedRange(out, lod);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
});
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
});
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
});
export const buildMaster = buildCloseup;
