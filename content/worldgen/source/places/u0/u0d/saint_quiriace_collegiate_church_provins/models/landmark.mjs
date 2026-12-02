import {
  beam,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
  cap,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: surface('wall', 'stone_limestone_raw', 0.95),
  dress: surface('trim', 'stone_limestone', 0.91),
  roof: surface('roof', 'tile_ceramic', 0.91),
  lead: surface('roof', 'metal_standing_seam', 0.88, 0.045),
  wood: surface('door', 'wood_plain', 0.96),
};
const t = palette({
  limestone: 'b5ad9a',
  west: 'bdb7a8',
  nave: 'b2ab9d',
  dress: 'c6bfae',
  weather: '969181',
  plinth: '949085',
  shade: '777064',
  newStone: 'bbb5a6',
  bay: '9f9688',
  shutter: '333632',
  window: '454947',
  wood: '584439',
  clay: '9e7b62',
  mutedClay: '8d7a61',
  weatheredClay: '83795f',
  newClay: 'b17c54',
  lead: '7c817d',
  darkLead: '6d7571',
  seam: '6f7673',
  iron: '555748',
  copper: '767867',
});
const [stone, dress, roof, lead, wood] = ['stone', 'dress', 'roof', 'lead', 'wood'];
const up = [0, 1, 0];
const localPoint = ([u, y, v]) => [
  u * fit.axes.along[0] + v * fit.axes.right[0],
  y,
  u * fit.axes.along[1] + v * fit.axes.right[1],
];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((k) => [
      k,
      (m, p, pts, n, uv, c) => out[k](m, p, pts.map(localPoint), localPoint(n), uv, c),
    ]),
  );
const rect = (u0, v0, u1, v1) => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
];

function strip(out, m, a, b, h0, h1, n, c) {
  face(out, m, [at(a, h0), at(b, h0), at(b, h1), at(a, h1)], n, c);
}
function ringWalls(out, plan, base, top, color) {
  const sign = areaSign(plan);
  for (const [i, a] of plan.entries()) {
    const b = plan[(i + 1) % plan.length],
      normal = edge(a, b, sign).normal;
    strip(out, stone, a, b, base, top, normal, color);
  }
}
function plinth(out, lod) {
  const sign = areaSign(fit.plan);
  for (const [i, a] of fit.plan.entries()) {
    const j = (i + 1) % fit.plan.length,
      b = fit.plan[j],
      wall = edge(a, b, sign);
    const range = wall.length;
    const h = 8.03;
    strip(out, stone, a, b, fit.base, h, wall.normal, i % 13 === 5 ? t.bay : t.limestone);
    if (lod > 0 || range > 20)
      face(
        out,
        dress,
        [
          wall.p(0, fit.base, 0.037),
          wall.p(range, fit.base, 0.037),
          wall.p(range, fit.grade[j] + 0.42, 0.037),
          wall.p(0, fit.grade[i] + 0.42, 0.037),
        ],
        wall.normal,
        t.plinth,
      );
  }
  const cover =
    lod === 0
      ? fit.plan.filter((_, i) =>
          [
            0, 9, 12, 19, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 50, 54, 72, 73, 74, 75, 78, 79,
            81, 84, 89, 91, 96, 97, 98, 103, 104, 105,
          ].includes(i),
        )
      : fit.plan;
  cap(out, roof, cover, 8.027, t.mutedClay);
}
function trimTrace(out, w, points, inset, width, color) {
  for (let i = 1; i < points.length; i++)
    beam(out, dress, w.p(...points[i - 1], inset), w.p(...points[i], inset), width, width, color);
}
function fillTrace(out, w, m, points, offset, c) {
  const tri = earcut(points.flat(), null, 2);
  for (let i = 0; i < tri.length; i += 3)
    face(
      out,
      m,
      tri.slice(i, i + 3).map((j) => w.p(...points[j], offset)),
      w.normal,
      c,
    );
}
function archOutline(u, width, low, shoulder, top, n) {
  const arch = Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n),
      wave = Math.sin(a);
    return [
      u + width * 0.5 * Math.cos(a),
      shoulder + (top - shoulder) * wave * (0.88 + 0.12 * wave),
    ];
  });
  return [[u - width * 0.5, low], ...arch, [u + width * 0.5, low]];
}
function window(out, w, u, width, low, shoulder, top, lod, fill = t.window, m = wood) {
  const n = [4, 6, 8, 12][lod],
    arch = archOutline(u, width, low, shoulder, top, n);
  fillTrace(out, w, m, arch, 0.026, fill);
  if (lod === 0) return;
  const trim = archOutline(u, width + 0.14, low - 0.09, shoulder + 0.03, top + 0.095, n);
  if (lod === 1) {
    for (let i = 1; i < arch.length; i++) {
      const a = arch[i - 1],
        b = arch[i],
        c = trim[i],
        d = trim[i - 1];
      face(
        out,
        dress,
        [w.p(...a, 0.075), w.p(...b, 0.075), w.p(...c, 0.075), w.p(...d, 0.075)],
        w.normal,
        t.dress,
      );
    }
  } else trimTrace(out, w, trim, 0.075, 0.142, t.dress);
  if (lod > 1) {
    panel(
      out,
      dress,
      w,
      u - width * 0.59,
      u + width * 0.59,
      low - 0.13,
      low - 0.067,
      0.132,
      t.newStone,
    );
    if (width > 1)
      beam(
        out,
        dress,
        w.p(u, low + 0.06, 0.082),
        w.p(u, top - 0.49, 0.082),
        0.116,
        0.116,
        t.weather,
      );
  }
}
function circle(w, u, h, r, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n;
    return [u + r * Math.cos(a), h + r * Math.sin(a)];
  });
}
function roundel(out, w, u, h, r, lod, c) {
  const ring = circle(w, u, h, r, [10, 16, 22, 28][lod]);
  fillTrace(out, w, c === t.window ? wood : stone, ring, 0.053, c);
  if (lod === 1) {
    for (const [i, a] of ring.entries()) {
      const b = ring[(i + 1) % ring.length],
        outside = ([x, y]) => w.p(u + (x - u) * 1.07, h + (y - h) * 1.07, 0.063);
      face(
        out,
        dress,
        [w.p(...a, 0.063), w.p(...b, 0.063), outside(b), outside(a)],
        w.normal,
        t.dress,
      );
    }
  } else if (lod > 1) trimTrace(out, w, [...ring, ring[0]], 0.071, 0.15, t.dress);
}
function ridgeRoof(
  out,
  u0,
  u1,
  v0,
  v1,
  eave,
  peak,
  color,
  lod,
  { westGable = true, eastGable = true, hip = 0 } = {},
) {
  const mid = (v0 + v1) * 0.5,
    a = [u0 + hip, peak, mid],
    b = [u1 - hip, peak, mid];
  for (const v of [v0, v1]) {
    const left = [u0, eave, v],
      right = [u1, eave, v];
    face(out, roof, [left, right, b, a], up, color);
    if (lod > 0) beam(out, dress, [u0, eave - 0.06, v], [u1, eave - 0.06, v], 0.156, 0.18, t.dress);
    if (lod === 3) {
      for (let i = 1; i < Math.ceil(u1 - u0); i++) {
        const s = i / (u1 - u0),
          pa = [u0 + i, eave + 0.023, v],
          pb = [mix(a[0], b[0], s), peak + 0.023, mid];
        beam(out, roof, pa, pb, 0.047, 0.052, i % 7 === 2 ? t.weatheredClay : color);
      }
    }
  }
  if (westGable)
    face(
      out,
      hip ? roof : stone,
      [[u0, eave, v0], [u0, eave, v1], a],
      hip ? up : [-1, 0, 0],
      hip ? color : t.nave,
    );
  if (eastGable)
    face(
      out,
      hip ? roof : stone,
      [[u1, eave, v0], [u1, eave, v1], b],
      hip ? up : [1, 0, 0],
      hip ? color : t.nave,
    );
  if (lod > 0)
    beam(
      out,
      roof,
      [a[0], a[1] + 0.05, a[2]],
      [b[0], b[1] + 0.05, b[2]],
      0.175,
      0.14,
      t.weatheredClay,
    );
}
function transverseRoof(out, u0, u1, v0, v1, eave, peak, color, lod) {
  const middle = (u0 + u1) * 0.5;
  for (const u of [u0, u1]) {
    face(
      out,
      roof,
      [
        [u, eave, v0],
        [u, eave, v1],
        [middle, peak, v1],
        [middle, peak, v0],
      ],
      up,
      color,
    );
    if (lod > 0) beam(out, dress, [u, eave - 0.05, v0], [u, eave - 0.05, v1], 0.185, 0.16, t.dress);
  }
  face(
    out,
    stone,
    [
      [u0, eave, v0],
      [u1, eave, v0],
      [middle, peak, v0],
    ],
    [0, 0, -1],
    t.nave,
  );
  face(
    out,
    stone,
    [
      [u0, eave, v1],
      [u1, eave, v1],
      [middle, peak, v1],
    ],
    [0, 0, 1],
    t.nave,
  );
}
function counter(out, u, v, y0, height, axis, lod, span = 1.46, reach = 2.12) {
  const rise = lod === 0 ? [height] : [height * 0.66, height * 0.83, height],
    insets = [0, reach * 0.27, reach * 0.53];
  const facing = Math.sign(v || 1);
  let low = y0;
  for (let i = 0; i < rise.length; i++) {
    const dim = reach - insets[i];
    const x = axis === 'span' ? u - span * 0.5 : u - (facing < 0 ? dim : 0);
    const z = axis === 'span' ? v - (facing < 0 ? dim : 0) : v - span * 0.5;
    const w = axis === 'span' ? span : dim,
      d = axis === 'span' ? dim : span;
    block(out, stone, x, low, z, w, rise[i] - low, d, i === 0 ? t.limestone : t.nave);
    if (lod > 1)
      block(out, dress, x - 0.07, rise[i] - 0.16, z - 0.073, w + 0.14, 0.16, d + 0.146, t.dress);
    low = rise[i];
  }
}
function shortNave(out, lod) {
  const center = -2.71;
  ringWalls(out, rect(-34.3, -10.02, -20.2, 4.65), 7.62, 20.75, t.west);
  ridgeRoof(out, -34.3, -21.26, -10.02, 4.65, 20.73, 27.72, t.mutedClay, lod);
  const west = edge([-34.29, 4.68], [-34.29, -10.08], 1);
  const arch = archOutline(7.32, 12.56, 0.13, 15.93, 20.26, [6, 10, 16, 21][lod]);
  fillTrace(out, west, stone, arch, 0.043, t.bay);
  if (lod > 1) trimTrace(out, west, arch.slice(1, -1), 0.109, 0.185, t.dress);
  roundel(out, west, 7.31, 17.78, 1.03, lod, t.window);
  window(out, west, 7.34, 2.53, 0.08, 3.03, 4.82, lod, t.wood, wood);
  if (lod > 0) {
    panel(out, dress, west, 5.64, 8.99, 4.84, 5.05, 0.11, t.weather);
    for (const dx of [-0.81, -0.33, 0.19, 0.68])
      panel(out, wood, west, 7.34 + dx, 7.38 + dx, 0.11, 2.96, 0.099, t.shutter);
  }
  for (const v of [-8.26, 4.49]) {
    const s = v < 0 ? -1 : 1;
    counter(out, -35.09, v, fit.base, 19.15, 'span', lod, 3.28, 1.39);
    block(out, dress, -35.47, 19.14, v - 0.53, 1.04, 0.82, 1.08, t.dress);
    const rings = [
      [-34.93, 19.96, v],
      [-34.93, 23.26, v],
    ];
    const orig = [rings[0][0], rings[0][2]];
    const polar = radialRing(rings[0][1], 0.55, 0.55, lod === 0 ? 4 : 8, orig, Math.PI / 4);
    for (let i = 0; i < polar.length; i++)
      face(out, lead, [polar[i], polar[(i + 1) % polar.length], rings[1]], up, t.darkLead);
    const a = v + s * 2.85,
      b = v + s * 5.34;
    const v0 = Math.min(v - s * 0.13, b),
      v1 = Math.max(v - s * 0.13, b);
    ringWalls(out, rect(-33.77, v0, -22.1, v1), 7.6, 15.6, t.limestone);
    ridgeRoof(out, -33.77, -22.1, v0, v1, 15.6, 22.72, t.mutedClay, lod, { hip: 1.2 });
    const side = edge([-33.77, v1], [-33.77, v0], 1);
    window(out, side, Math.abs(v1 - a), 2.0, 8.45, 11.55, 13.41, lod, t.shade, stone);
  }
  // Shallow masonry approach steps stay within the actual recessed west doorway.
  if (lod > 0)
    for (let i = 0; i < 3; i++)
      block(
        out,
        dress,
        -34.69 + i * 0.14,
        0.054 + i * 0.075,
        center - 1.51,
        0.14,
        0.11,
        3.04,
        t.dress,
      );
}
function transepts(out, lod) {
  for (const [v0, v1] of [
    [-14.91, -2.76],
    [-2.83, 11.07],
  ]) {
    ringWalls(out, rect(-26.32, v0, -13.37, v1), 7.7, 19.38, t.limestone);
    transverseRoof(out, -26.36, -13.34, v0, v1, 19.38, 25.6, t.weatheredClay, lod);
    const side = v0 < -5 ? -1 : 1,
      v = side < 0 ? v0 : v1;
    const w = side < 0 ? edge([-26.32, v], [-13.37, v], 1) : edge([-13.37, v], [-26.32, v], 1);
    roundel(out, w, 6.5, 14.3, 4.33, lod, t.bay);
    for (const u of [2.65, 5.16, 7.76, 10.35]) window(out, w, u, 1.41, 6.4, 9.56, 10.64, lod);
    for (const u of [-26.14, -13.51])
      counter(out, u, v + side * 0.04, fit.base, 18.85, 'span', lod, 1.25, 0.48);
    if (lod > 0) panel(out, dress, w, 0, 12.95, 18.95, 19.22, 0.09, t.dress);
  }
  // Low brick-colored tiled range on the independently observed south face.
  ringWalls(out, rect(-8.52, 10.81, 8.51, 17.22), fit.base, 8.62, t.west);
  ridgeRoof(out, -8.57, 8.56, 10.8, 17.28, 8.63, 12.69, t.newClay, lod, { hip: 0.58 });
}
function hemicycle(u, v, width, reach, segments) {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / segments;
    return [u + reach * Math.cos(a), v + width * Math.sin(a)];
  });
}
function flying(out, u, sign, lod) {
  const v = -2.1;
  const points = [
    [v + sign * 14.38, 11.2],
    [v + sign * 12.02, 11.58],
    [v + sign * 9.7, 13.42],
    [v + sign * 7.48, 16.03],
  ];
  const d = lod > 1 ? 0.67 : 0.81;
  for (let i = 1; i < points.length; i++) {
    const [az, ay] = points[i - 1],
      [bz, by] = points[i];
    const c = i === 1 ? t.weather : t.dress;
    beam(out, stone, [u, ay, az], [u, by, bz], d, 0.97, c);
    if (lod > 1) beam(out, dress, [u, ay + 0.36, az], [u, by + 0.36, bz], d + 0.09, 0.19, t.dress);
  }
}
function choir(out, lod) {
  const v = -2.1,
    v0 = -9.76,
    v1 = 5.57,
    end = 12.15,
    west = -17.43,
    eave = 20.86,
    peak = 28.73;
  const n = [6, 11, 15, 21][lod],
    curved = hemicycle(end, v, 7.665, 7.42, n),
    low = hemicycle(end, v, 12.32, 20.69, n);
  const shape = [[west, v0], ...curved, [west, v1]];
  ringWalls(out, shape, 8.0, eave, t.limestone);
  ridgeRoof(out, west, end, v0, v1, eave, peak, t.weatheredClay, lod, { eastGable: false });
  const angPeak = [end, peak, v];
  for (let i = 1; i < curved.length; i++) {
    face(
      out,
      roof,
      [at(curved[i - 1], eave), at(curved[i], eave), angPeak],
      up,
      i % 5 === 2 ? t.mutedClay : t.weatheredClay,
    );
  }
  if (lod > 0) {
    for (const i of [Math.floor(n * 0.24), Math.floor(n * 0.49), Math.floor(n * 0.74)]) {
      const w = edge(curved[i + 1], curved[i], 1);
      window(out, w, w.length * 0.5, Math.min(1.44, w.length * 0.79), 13.15, 17.3, 19.41, lod);
    }
  }
  // Side aisles and chevet chapels are lower, leaving the upper clerestory and flying arches exposed.
  for (const sign of [-1, 1]) {
    const near = v + sign * 7.65,
      far = v + sign * (sign < 0 ? 12.52 : 13.21);
    face(
      out,
      roof,
      [
        [west, 8.01, far],
        [end, 8.01, far],
        [end, 11.95, near],
        [west, 11.95, near],
      ],
      up,
      t.mutedClay,
    );
    const axis = sign < 0 ? edge([west, near], [end, near], 1) : edge([end, near], [west, near], 1);
    for (const u of [-6.4, -1.35, 3.73, 8.61]) {
      const q = sign < 0 ? u - west : end - u;
      window(out, axis, q, 2.22, 13.07, 17.31, 19.64, lod);
    }
    if (lod > 0) {
      for (const u of [-7.61, -2.76, 2.7, 7.76, 12.3]) {
        const where = sign < 0 ? far + 0.32 : far - 1.38;
        counter(out, u, where, fit.base, 12.63, 'span', lod, 1.2, sign < 0 ? 0.84 : 1.21);
        flying(out, u, sign, lod);
      }
    }
  }
  for (let i = 1; i < low.length; i++) {
    const a = low[i - 1],
      b = low[i];
    const aNear = curved[i - 1],
      bNear = curved[i];
    const outer = [a, b].map(([x, z]) => [Math.min(x, 32.55), z]);
    face(
      out,
      roof,
      [at(outer[0], 8.01), at(outer[1], 8.01), at(bNear, 11.98), at(aNear, 11.98)],
      up,
      t.mutedClay,
    );
    // The exact east frontage is filled under the individual chapel roof ends.
    if (lod > 1 && i % 3 === 1)
      trimTrace(
        out,
        edge(aNear, bNear, 1),
        [
          [0, 11.19],
          [edge(aNear, bNear, 1).length, 11.19],
        ],
        0.026,
        0.095,
        t.newStone,
      );
  }
  const east = edge([33.03, -13.42], [33.03, 10.47], 1);
  for (const u of [4.62, 11.53, 18.02]) {
    window(out, east, u, 1.8, 2.57, 4.88, 6.64, lod);
  }
}
function bands(out, rings, m, c) {
  for (const [j, current] of rings.entries()) {
    if (j === 0) continue;
    const previous = rings[j - 1];
    for (let i = 0; i < current.length; i++) {
      const k = (i + 1) % current.length;
      const p = current[i],
        q = current[k],
        a = previous[i],
        b = previous[k];
      const normal = [(p[0] + q[0]) * 0.5 + 21.6, 0.13, (p[2] + q[2]) * 0.5 + 2.07];
      face(out, m, [a, b, q, p], normal, c);
    }
  }
}
function cupola(out, lod) {
  const c = [-21.6, -2.07],
    n = [8, 16, 32, 44][lod],
    radius = 8.34;
  const r = (y, s, count = n) => radialRing(y, s, s, count, c);
  const drum = [r(21.1, 8.17), r(32.67, 8.17)];
  bands(out, drum, lead, t.darkLead);
  bands(out, [r(31.91, 8.17), r(31.91, 8.47), r(32.56, 8.47), r(32.56, 8.37)], lead, t.lead);
  const division = [3, 7, 12, 16][lod];
  const dome = Array.from({ length: division + 1 }, (_, i) => {
    const a = (i / division) * Math.acos(2.05 / radius);
    return r(32.59 + 9.39 * Math.sin(a), radius * Math.cos(a));
  });
  bands(out, dome, lead, t.lead);
  const upper = dome.at(-1)[0][1],
    columns = 8;
  const lantern = [
    r(upper, 2.02, columns),
    r(upper + 0.54, 2.7, columns),
    r(upper + 0.76, 2.7, columns),
  ];
  bands(out, lantern, lead, t.darkLead);
  const pillars = r(upper + 0.71, 2.3, columns);
  if (lod < 2) {
    const ribs = r(upper + 4.53, 2.3, columns);
    for (let i = 0; i < columns; i++) beam(out, lead, pillars[i], ribs[i], 0.41, 0.47, t.darkLead);
  } else {
    for (let i = 0; i < columns; i++) {
      const a = pillars[i],
        b = pillars[(i + 1) % columns];
      beam(out, lead, a, [a[0], upper + 4.42, a[2]], 0.51, 0.53, t.lead);
      const h = upper + 3.14;
      const ring = [];
      for (let j = 0; j <= 6; j++) {
        const s = j / 6;
        ring.push([mix(a[0], b[0], s), h + 1.15 * Math.sin(Math.PI * s), mix(a[2], b[2], s)]);
      }
      for (let j = 1; j < ring.length; j++)
        beam(out, lead, ring[j - 1], ring[j], 0.4, 0.39, t.darkLead);
    }
  }
  const crown =
    lod === 0
      ? [
          [4.42, 2.56],
          [5.5, 2.39],
          [6.78, 1.45],
          [7.18, 0.18],
        ]
      : [
          [4.27, 2.55],
          [4.73, 2.58],
          [5.12, 2.57],
          [5.96, 2.27],
          [6.68, 1.65],
          [7.1, 0.57],
          [7.18, 0.18],
        ];
  bands(
    out,
    crown.map(([h, q]) => r(upper + h, q)),
    lead,
    t.lead,
  );
  cap(
    out,
    lead,
    r(upper + 7.18, 0.18).map(([x, , z]) => [x, z]),
    upper + 7.18,
    t.lead,
  );
  beam(out, lead, [c[0], upper + 7.06, c[1]], [c[0], upper + 9.51, c[1]], 0.112, 0.118, t.iron);
  beam(
    out,
    lead,
    [c[0] - 0.58, upper + 8.71, c[1]],
    [c[0] + 0.58, upper + 8.71, c[1]],
    0.1,
    0.111,
    t.iron,
  );
  if (lod > 0) {
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n;
      const x = Math.cos(a),
        z = Math.sin(a);
      if (lod > 1 && i % 2 === 0) {
        beam(
          out,
          lead,
          [c[0] + 8.18 * x, 25.9, c[1] + 8.18 * z],
          [c[0] + 8.19 * x, 31.93, c[1] + 8.19 * z],
          0.162,
          0.134,
          t.seam,
        );
      }
      if (lod > 1 && i % Math.max(1, Math.round(n / 8)) === 0) {
        const w = edge(
          [c[0] + 8.18 * x - 0.9 * z, c[1] + 8.18 * z + 0.9 * x],
          [c[0] + 8.18 * x + 0.9 * z, c[1] + 8.18 * z - 0.9 * x],
          1,
        );
        window(out, w, 0.9, 0.67, 27.32, 29.55, 30.03, lod, t.shutter, lead);
      }
      if (lod === 3 && i % 2 === 0)
        for (let j = 1; j < dome.length; j++) {
          const a = dome[j - 1][i],
            b = dome[j][i];
          const pa = [a[0] + 0.026 * x, a[1] + 0.055, a[2] + 0.026 * z],
            pb = [b[0] + 0.026 * x, b[1] + 0.055, b[2] + 0.026 * z];
          beam(out, lead, pa, pb, 0.041, 0.047, t.seam);
        }
    }
  }
}
function build(out, lod) {
  const o = rotate(out);
  plinth(o, lod);
  shortNave(o, lod);
  transepts(o, lod);
  choir(o, lod);
  cupola(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
