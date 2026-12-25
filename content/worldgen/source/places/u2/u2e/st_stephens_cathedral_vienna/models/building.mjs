/**
 * St. Stephen's Cathedral (Stephansdom), Vienna: the Romanesque west front with the Giant's Door and
 * the two octagonal Heathen Towers, the hall nave with its row of traceried gables, the three-aisled
 * Albertine choir, the 136 m south tower, the unfinished north tower with its copper cap, and above
 * all the steep roof of glazed tiles: chevrons and a band of lozenges over the nave, the double eagle
 * of 1831 on the south slope of the choir, the Austrian and Viennese eagles of 1950 on the north one.
 *
 * Frame (footprint.json): the origin lies on the church's axis between the two great towers, +X runs to
 * the choir and +Z to the south tower, so the west front faces -X at x = -57.6. Plan and part heights
 * are the mapped ones; storeys, gables and the tile patterns are read from the photographs listed in
 * reference-observations.json. The roof is not a picture: every stripe and lozenge is a polygon of the
 * slope it lies on (see `plane`, `chevrons`, `lattice`, `heraldry`), cut so that none overlaps another.
 * One recipe draws four levels: 0 skyline (its own function), 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.95 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.94 },
  tiles: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.58 },
  copper: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
};

const CREAM = rgb('d6caac'),
  STONE = rgb('c2b28f'),
  GREY = rgb('b7aa8e'),
  PALE = rgb('dbd0b4'),
  SOOT = rgb('968a71'),
  SMOKE = rgb('655b4b'),
  SHADE = rgb('93866b'),
  DEEP = rgb('5a5143');
const GLASS = rgb('343c45'),
  DARK = rgb('26231f'),
  DOOR = rgb('3d2c20'),
  GILT = rgb('c79a35'),
  COPPER = rgb('86b8a2'),
  COPPER_DARK = rgb('5f8f7c');
const TILE = {
  white: rgb('dde4e6'),
  black: rgb('231f29'),
  grey: rgb('8795a3'),
  green: rgb('2f6244'),
  gold: rgb('d3a43c'),
  pink: rgb('bfaca2'),
  navy: rgb('1f2738'),
  red: rgb('a5454a'),
  cross: rgb('dde4e6'),
  orange: rgb('b87439'),
  steel: rgb('a9bccb'),
  slate: rgb('5c6470'),
  brown: rgb('4b3a33'),
};

const RIDGE = 60,
  EAVE = 22,
  HALF = 18.4; // the nave: ridge, eaves, half width at the wall
const CHOIR_RIDGE = 47.6,
  CHOIR_HALF = 18.1;
const BAYS = [-39.4, -29.4, -19.5, -9.4];
const PIERS = [-44, -34.4, -24.4, -14.6];
const APSE = [
  [35, 18.1],
  [39.6, 14.5],
  [39.6, 7.2],
  [44.6, 7.2],
  [48.3, 2.9],
];
const W = facade([-57.6, 0], [0, 1]); // the west front: u is z, d runs out to the square

const pick = (detail, ...values) => values[detail];
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const mirror = (ring, s) => (s > 0 ? ring : ring.map(([x, z]) => [x, -z]));

// ------------------------------------------------------------------------------- openings and trim

/** An arched opening's outline from its left foot over the head to its right foot, as [u, y]. */
function arch({ u = 0, half, low, spring, rise, round }, steps) {
  const head = round ? roundArch(half, steps * 2) : pointedArch(half, rise ?? half * 1.35, steps);
  return [[u - half, low], ...head.map(([a, y]) => [u + a, spring + y]), [u + half, low]];
}

/** A wall panel u0..u1, y0..y1 with one arched hole in it. */
function pierced(out, slot, F, [u0, u1], [y0, y1], hole, d, color) {
  const inner = hole.slice(1, -1);
  const [left, low] = hole[0],
    right = hole.at(-1)[0];
  flat(out, slot, F, u0, left, y0, y1, d, color);
  flat(out, slot, F, right, u1, y0, y1, d, color);
  if (low > y0 + 0.01) flat(out, slot, F, left, right, y0, low, d, color);
  for (let i = 0; i + 1 < inner.length; i++) {
    const [a, y] = inner[i],
      [b, Y] = inner[i + 1];
    quad4(out, slot, F.P(a, y, d), F.P(b, Y, d), F.P(b, y1, d), F.P(a, y1, d), color);
  }
}

/** The outline filled in: glass, or the darkness behind an open arch. */
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );

/** The reveal between two outlines of one arch: front at dA, back at dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(
      out,
      slot,
      F.P(...a[i], dA),
      F.P(...b[i], dB),
      F.P(...b[i + 1], dB),
      F.P(...a[i + 1], dA),
      color,
    );
}

/** A bar standing on a wall: front and two sides, its back is on the wall. */
function rib(out, slot, F, a, b, y, Y, d0, d1, color) {
  flat(out, slot, F, a, b, y, Y, d1, color);
  quad4(out, slot, F.P(a, y, d0), F.P(a, y, d1), F.P(a, Y, d1), F.P(a, Y, d0), color);
  quad4(out, slot, F.P(b, y, d1), F.P(b, y, d0), F.P(b, Y, d0), F.P(b, Y, d1), color);
}

/** A strip between two points of a wall, `width` across. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(
    out,
    slot,
    F.P(a[0] - u, a[1] - y, d),
    F.P(b[0] - u, b[1] - y, d),
    F.P(b[0] + u, b[1] + y, d),
    F.P(a[0] + u, a[1] + y, d),
    color,
  );
}

function ringOf(out, F, u, y, r, d, n, width, color) {
  const at = (i, rad) =>
    F.P(u + rad * Math.cos((i / n) * 2 * Math.PI), y + rad * Math.sin((i / n) * 2 * Math.PI), d);
  for (let i = 0; i < n; i++)
    quad4(
      out,
      'trim',
      at(i, r - width / 2),
      at(i, r + width / 2),
      at(i + 1, r + width / 2),
      at(i + 1, r - width / 2),
      color,
    );
}

/** The band between two outlines of one arch, on the wall or proud of it. */
function frame(out, F, inner, outer, d, color, detail, slot = 'trim') {
  for (let i = 0; i + 1 < inner.length; i++) {
    quad4(
      out,
      slot,
      F.P(...outer[i], d),
      F.P(...inner[i], d),
      F.P(...inner[i + 1], d),
      F.P(...outer[i + 1], d),
      color,
    );
    if (detail < 3) continue;
    quad4(
      out,
      slot,
      F.P(...outer[i], 0),
      F.P(...outer[i], d),
      F.P(...outer[i + 1], d),
      F.P(...outer[i + 1], 0),
      color,
    );
    quad4(
      out,
      slot,
      F.P(...inner[i], d),
      F.P(...inner[i], 0),
      F.P(...inner[i + 1], 0),
      F.P(...inner[i + 1], d),
      color,
    );
  }
}

/**
 * A traceried window: glass, a moulded frame, `lights` lancets and circles in the head. From far off
 * only the glass and its frame are left.
 */
function traceried(out, F, u, low, half, spring, rise, lights, detail, color = PALE) {
  const steps = pick(detail, 1, 1, 2, 4);
  const o = arch({ u, half, low, spring, rise }, steps);
  pane(out, 'glass', F, o, pick(detail, 0, 0.12, 0.24, 0.05), GLASS);
  if (detail < 2) return;
  const wide = arch({ u, half: half + 0.34, low, spring, rise: rise + 0.46 }, steps);
  if (detail === 2) pane(out, 'trim', F, wide, 0.12, color);
  else frame(out, F, o, wide, 0.24, color, detail);
  const w = (2 * half) / lights;
  const head = spring - w * 0.2;
  for (let i = 1; i < lights; i++) {
    const m = u - half + i * w;
    if (detail === 3) rib(out, 'trim', F, m - 0.09, m + 0.09, low, head, 0.04, 0.17, color);
    else if (lights < 4 || i % 2 === 0)
      flat(out, 'trim', F, m - 0.11, m + 0.11, low, head, 0.36, color);
  }
  if (detail < 3) return;
  for (let i = 0; i < lights; i++) {
    const c = u - half + (i + 0.5) * w;
    const p = pointedArch(w / 2, w * 0.75, 2).map(([a, y]) => [c + a, head + y]);
    for (let k = 0; k + 1 < p.length; k++) strip(out, 'trim', F, p[k], p[k + 1], 0.15, 0.16, color);
  }
  const r = half * 0.42;
  ringOf(out, F, u, spring + rise * 0.42, r, 0.15, 8, 0.15, color);
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    strip(
      out,
      'trim',
      F,
      [u, spring + rise * 0.42],
      [u + r * Math.cos(a), spring + rise * 0.42 + r * Math.sin(a)],
      0.14,
      0.13,
      color,
    );
  }
}

/** A pinnacle: a shaft and its spirelet; from afar the spirelet alone. */
function pinnacle(out, [x, z], r, y, Y, top, detail, color = PALE) {
  const R = { rotation: Math.PI / 4 };
  if (detail < 2)
    return lathe(
      out,
      'trim',
      [x, z],
      [
        [y, r * 1.5, r * 1.5],
        [top, 0, 0],
      ],
      4,
      color,
      R,
    );
  if (detail === 2)
    return lathe(
      out,
      'trim',
      [x, z],
      [
        [y, r * 1.35, r * 1.35],
        [Y, r * 1.6, r * 1.6],
        [top, 0, 0],
      ],
      4,
      color,
      R,
    );
  lathe(
    out,
    'trim',
    [x, z],
    [
      [y, r * 1.35, r * 1.35],
      [Y, r * 1.35, r * 1.35],
      [Y + 0.05, r * 1.75, r * 1.75],
      [top, 0, 0],
    ],
    4,
    color,
    R,
  );
  if (detail === 3)
    lathe(
      out,
      'trim',
      [x, z],
      [
        [top - r * 1.6, 0.06, 0.06],
        [top - r * 1.1, r * 0.62, r * 0.62],
        [top - r * 0.5, 0, 0],
      ],
      4,
      color,
    );
}

/** A pierced parapet along a facade. */
function parapet(out, F, a, b, y, Y, d, detail, color = PALE) {
  if (detail < 3)
    return fbox(out, 'trim', F, a, b, y, Y, d - 0.35, d, color, { bottom: detail > 1 });
  fbox(out, 'trim', F, a, b, y, y + 0.3, d - 0.4, d + 0.12, color, { bottom: true });
  fbox(out, 'trim', F, a, b, Y - 0.25, Y, d - 0.36, d + 0.05, color, { bottom: true });
  const n = Math.max(1, Math.round((b - a) / 0.95));
  for (let i = 0; i <= n; i++) {
    const u = a + 0.12 + ((b - a - 0.24) * i) / n;
    flat(out, 'trim', F, u - 0.13, u + 0.13, y + 0.3, Y - 0.25, d - 0.05, color);
    if (detail === 3) {
      quad4(
        out,
        'trim',
        F.P(u + 0.13, y + 0.3, d - 0.27),
        F.P(u - 0.13, y + 0.3, d - 0.27),
        F.P(u - 0.13, Y - 0.25, d - 0.27),
        F.P(u + 0.13, Y - 0.25, d - 0.27),
        color,
      );
      if (i === n) continue;
      const v = u + (b - a - 0.24) / n;
      strip(out, 'trim', F, [u + 0.1, y + 0.34], [v - 0.1, Y - 0.29], d - 0.1, 0.17, color);
      strip(out, 'trim', F, [u + 0.1, Y - 0.29], [v - 0.1, y + 0.34], d - 0.13, 0.17, color);
    }
  }
}

// ------------------------------------------------------------------------------- the tiled slopes

const minus = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0);
const crossOf = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/**
 * A roof slope as a sheet to draw on. `top` is its origin, `u` a horizontal unit vector along it and
 * `points` its corners; v is the drop below `top` in meters of height, so that a pattern's rows can be
 * read straight off a photograph taken from the roofs around. region is the slope's outline in (u, v).
 */
function plane(top, u, points) {
  let n = crossOf(minus(points[1], points[0]), minus(points[2], points[0]));
  const size = Math.hypot(...n) * (n[1] < 0 ? -1 : 1);
  n = n.map((v) => v / size);
  const across = [n[0], 0, n[2]];
  const k = n[1] / dot(across, n); // meters out for one meter down
  const down = [across[0] * k, -1, across[2] * k];
  const at = ([a, b], lift = 0) => top.map((v, i) => v + u[i] * a + down[i] * b + n[i] * lift);
  const region = points.map((p) => [dot(minus(p, top), u), top[1] - p[1]]);
  return { at, n, region };
}

/** The part of a convex polygon where a*u + b*v <= c. */
function clip(poly, a, b, c) {
  const kept = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length];
    const s = a * p[0] + b * p[1] - c,
      t = a * q[0] + b * q[1] - c;
    if (s <= 1e-9) kept.push(p);
    if ((s < -1e-9 && t > 1e-9) || (s > 1e-9 && t < -1e-9))
      kept.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]);
  }
  return kept;
}

const areaOf = (p) =>
  p.reduce((n, [x, y], i) => n + x * p[(i + 1) % p.length][1] - y * p[(i + 1) % p.length][0], 0) /
  2;

/** A convex polygon cut to a convex region. */
function within(poly, region) {
  const turn = areaOf(region) > 0 ? 1 : -1;
  let kept = poly;
  for (let i = 0; i < region.length && kept.length > 2; i++) {
    const [x, y] = region[i],
      [X, Y] = region[(i + 1) % region.length];
    kept = clip(kept, turn * (Y - y), -turn * (X - x), turn * (x * (Y - y) - y * (X - x)));
  }
  return kept;
}

const rect = (a, b, c, d) => [
  [a, b],
  [c, b],
  [c, d],
  [a, d],
];

/** Lays a convex polygon of the slope, facing out. */
function lay(out, sheet, poly, color, lift = 0) {
  const p = poly.filter(([a, b], i) => {
    const [x, y] = poly[(i + poly.length - 1) % poly.length];
    return Math.hypot(a - x, b - y) > 0.004;
  });
  if (p.length < 3 || Math.abs(areaOf(p)) < 0.004) return;
  const q = p.map((v) => sheet.at(v, lift));
  const n = crossOf(minus(q[1], q[0]), minus(q.at(-1), q[0]));
  fan(out, 'tiles', dot(n, sheet.n) < 0 ? q.reverse() : q, color);
}

/** A simple polygon of any shape. */
function shape(out, sheet, points, color, lift) {
  const index = earcut(points.flat());
  for (let i = 0; i < index.length; i += 3)
    lay(
      out,
      sheet,
      [0, 1, 2].map((k) => points[index[i + k]]),
      color,
      lift,
    );
}

/**
 * Chevrons with crests at u0 + k * period: bands `step` deep that fall `drop` from a crest to the
 * trough beside it, taking the colors in turn downward from `v0`; a null color leaves what lies below.
 */
function chevrons(out, sheet, area, { u0, period, drop, step, v0, colors }, lift = 0) {
  const us = area.map((p) => p[0]),
    vs = area.map((p) => p[1]);
  const half = period / 2;
  for (let k = Math.floor((Math.min(...us) - u0) / half); u0 + k * half < Math.max(...us); k++) {
    const a = u0 + k * half;
    const cell = within(rect(a, Math.min(...vs), a + half, Math.max(...vs)), area);
    if (cell.length < 3) continue;
    // g = v - (fall at u) is constant along a band.
    const slope = (k % 2 ? -1 : 1) * (drop / half),
      base = k % 2 ? a + half : a;
    const g = ([u, v]) => v - slope * (u - base);
    const low = Math.min(...cell.map(g)),
      high = Math.max(...cell.map(g));
    for (let i = Math.floor((low - v0) / step); v0 + i * step < high; i++) {
      const color = colors[((i % colors.length) + colors.length) % colors.length];
      if (!color) continue;
      let p = clip(cell, slope, -1, -(v0 + i * step) + slope * base);
      p = clip(p, -slope, 1, v0 + (i + 1) * step - slope * base);
      lay(out, sheet, p, color, lift);
    }
  }
}

/**
 * Lozenges laid on a slope, one over the other: around every center u0 + 2m du, v0 + 2n dv the sizes in
 * `rings`, where 1 reaches half way to the next center. `of` picks the rings by the lozenge's number.
 */
function lozenges(out, sheet, area, { u0, v0, du, dv, rings, of }, step) {
  const us = area.map((p) => p[0]),
    vs = area.map((p) => p[1]);
  for (
    let m = Math.floor((Math.min(...us) - u0) / (2 * du));
    u0 + (2 * m - 1) * du < Math.max(...us);
    m++
  )
    for (
      let n = Math.floor((Math.min(...vs) - v0) / (2 * dv));
      v0 + (2 * n - 1) * dv < Math.max(...vs);
      n++
    ) {
      const x = u0 + 2 * m * du,
        y = v0 + 2 * n * dv;
      (of ? of(m) : rings).forEach(([s, color], k) => {
        const p = [
          [x - s * du, y],
          [x, y - s * dv],
          [x + s * du, y],
          [x, y + s * dv],
        ];
        lay(out, sheet, within(p, area), color, (k + 1) * step);
      });
    }
}

const proud = (detail) => (detail === 3 ? 0.05 : 0.12);
const both = (s, x, y, z) => [x, y, s * z];

function naveRoof(out, detail) {
  const fall = RIDGE - EAVE;
  for (const s of [-1, 1]) {
    const top = [0, RIDGE, 0];
    const sheet = plane(
      top,
      [1, 0, 0],
      [
        both(s, -43.7, RIDGE, 0),
        both(s, 11.3, RIDGE, 0),
        both(s, 11.3, EAVE, HALF),
        both(s, -55.9, EAVE, HALF),
      ],
    );
    const cut = (v, V, x = 60) => within(rect(-60, v, x, V), sheet.region);
    lay(out, sheet, cut(0, 0.9), TILE.black);
    lay(out, sheet, cut(0.9, 1.5), TILE.gold);
    // From afar two of the four courses are one, then each pair is.
    const mixed = detail === 1 ? rgb('3f6155') : rgb('4f7568');
    const colors = pick(
      detail,
      0,
      [rgb('a0b1bd'), null],
      [TILE.white, TILE.black, null, null],
      [TILE.white, TILE.black, TILE.grey, TILE.green],
    );
    const step = pick(detail, 0, 2.9, 0.725, 0.725);
    const under = detail === 3 ? 0 : proud(detail);
    if (detail < 3)
      for (const area of [cut(1.5, 16.6), cut(23.6, fall, -12.6)]) lay(out, sheet, area, mixed);
    chevrons(
      out,
      sheet,
      cut(1.5, 16.6),
      { u0: -40, period: 9.23, drop: 5.8, step, v0: 16.05, colors },
      under,
    );
    for (const v of [16.6, 22.6]) {
      if (detail === 1) {
        lay(out, sheet, cut(v, v + 1), TILE.gold);
        continue;
      }
      lay(out, sheet, cut(v, v + 0.35), TILE.gold);
      lay(out, sheet, cut(v + 0.35, v + 0.7), TILE.black);
      lay(out, sheet, cut(v + 0.7, v + 1), TILE.gold);
    }
    // The band: large and small lozenges in turn, and half ones hanging from both edges between them.
    const band = cut(17.6, 22.6),
      mid = 20.1,
      grid = { u0: -43, v0: mid, du: 2.31, dv: 2.5 };
    lay(out, sheet, band, detail === 1 ? TILE.green : TILE.grey);
    const large = pick(
        detail,
        0,
        [[0.85, TILE.gold]],
        [
          [0.86, TILE.black],
          [0.6, TILE.green],
        ],
        [
          [0.86, TILE.black],
          [0.8, TILE.gold],
          [0.56, TILE.green],
          [0.34, TILE.grey],
        ],
      ),
      small = pick(
        detail,
        0,
        [[0.7, TILE.gold]],
        [
          [0.8, TILE.gold],
          [0.4, TILE.green],
        ],
        [
          [0.8, TILE.black],
          [0.64, TILE.gold],
          [0.42, TILE.green],
          [0.14, TILE.grey],
        ],
      );
    lozenges(out, sheet, band, { ...grid, of: (m) => (m % 2 ? large : small) }, proud(detail));
    if (detail > 1)
      lozenges(
        out,
        sheet,
        band,
        {
          ...grid,
          u0: -43 + 2.31,
          v0: mid - 2.5,
          rings:
            detail === 2
              ? [
                  [1, TILE.green],
                  [0.72, TILE.gold],
                ]
              : [
                  [1, TILE.green],
                  [0.78, TILE.gold],
                  [0.54, TILE.black],
                  [0.24, TILE.gold],
                ],
        },
        proud(detail),
      );
    // Below the band the chevrons hang between the gables; behind the tower the slope is plain.
    chevrons(
      out,
      sheet,
      cut(23.6, fall, -12.6),
      { u0: -39.4, period: 9.93, drop: 8, step, v0: 23.9, colors },
      under,
    );
    lay(out, sheet, within(rect(-12.6, 23.6, 20, fall), sheet.region), TILE.slate);
    if (detail > 1)
      dormers(out, sheet, s, [4.6, 12.4, 21.2], [-41, -30.4, -19.8, -9.2, 1.4], detail);
  }
  // The hipped west end between the Heathen Towers: rows of light darts on dark.
  const hip = plane(
    [-43.7, RIDGE, 0],
    [0, 0, 1],
    [
      [-43.7, RIDGE, 0],
      [-55.9, EAVE, HALF],
      [-55.9, EAVE, -HALF],
    ],
  );
  const size = pick(detail, 0, 7.4, 3.7, 1.9);
  for (let j = 0; j * size < fall; j++) {
    const v = j * size;
    if (v > 30) {
      lay(out, hip, within(rect(-30, v, 30, fall), hip.region), TILE.slate);
      break;
    }
    const row = within(rect(-30, v, 30, v + size), hip.region);
    lay(out, hip, row, j % 2 ? TILE.slate : rgb('454655'));
    const n = Math.ceil((v + size) / 2 / size) + 1;
    for (let i = -n; i <= n; i++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * size;
      lay(
        out,
        hip,
        within(
          [
            [x, v],
            [x + size / 2, v + size],
            [x - size / 2, v + size],
          ],
          row,
        ),
        i % 2 ? TILE.white : TILE.steel,
        proud(detail),
      );
    }
  }
  // The east end over the choir's ridge, striped.
  const E = facade([11.3, 0], [0, -1]);
  const n = pick(detail, 1, 1, 9, 27);
  for (let i = 0; i < n; i++) {
    const a = -HALF + (2 * HALF * i) / n,
      b = a + (2 * HALF) / n;
    const p = within(rect(a, -fall, b, 0), [
      [0, 0],
      [-HALF, -fall],
      [HALF, -fall],
    ]);
    if (p.length > 2)
      fan(
        out,
        'tiles',
        p.map(([u, y]) => E.P(u, RIDGE + y, 0)),
        [TILE.grey, TILE.slate, TILE.steel][i % 3],
      );
  }
  // Ridge cresting and its cross.
  fbox(
    out,
    'tiles',
    facade([0, 0.25], [1, 0]),
    -43.7,
    11.3,
    RIDGE - 0.4,
    RIDGE + 0.25,
    -0.5,
    0,
    TILE.orange,
    { bottom: false },
  );
  finial(out, [-43.4, 0], RIDGE, 6, detail);
}

function finial(out, [x, z], y, h, detail) {
  if (detail === 1)
    return lathe(
      out,
      'copper',
      [x, z],
      [
        [y - 0.5, 0.5, 0.5],
        [y + h, 0, 0],
      ],
      4,
      COPPER_DARK,
    );
  lathe(
    out,
    'copper',
    [x, z],
    [
      [y - 0.5, 0.35, 0.35],
      [y + h * 0.42, 0.14, 0.14],
      [y + h * 0.46, 0.5, 0.5],
      [y + h * 0.54, 0.5, 0.5],
      [y + h * 0.58, 0.12, 0.12],
      [y + h, 0.09, 0.09],
    ],
    detail === 3 ? 6 : 4,
    COPPER_DARK,
  );
  if (detail > 1)
    fbox(
      out,
      'copper',
      facade([x, z + 0.07], [1, 0]),
      -0.7,
      0.7,
      y + h * 0.82,
      y + h * 0.88,
      -0.14,
      0,
      COPPER_DARK,
      { bottom: true },
    );
}

function dormers(out, sheet, s, rows, columns, detail) {
  for (const v of rows)
    for (const x of columns) {
      const [, y, z] = sheet.at([x, v]);
      const F = facade([x, z], [s, 0]);
      if (detail === 2) {
        fbox(out, 'trim', F, -0.6, 0.6, y - 0.1, y + 1.5, -0.8, 0.12, PALE, { bottom: true });
        continue;
      }
      fbox(out, 'trim', F, -0.55, 0.55, y - 0.1, y + 1.2, -0.75, 0.15, PALE, { bottom: true });
      flat(out, 'glass', F, -0.33, 0.33, y + 0.15, y + 1.05, 0.21, GLASS);
      const p = (u, h, d) => F.P(u, y + h, d);
      tri(out, 'trim', p(-0.7, 1.2, 0.2), p(0.7, 1.2, 0.2), p(0, 1.9, 0.2), PALE);
      quad4(
        out,
        'copper',
        p(0.7, 1.2, 0.2),
        p(0.7, 1.2, -0.8),
        p(0, 1.9, -1),
        p(0, 1.9, 0.2),
        COPPER,
      );
      quad4(
        out,
        'copper',
        p(-0.7, 1.2, -0.8),
        p(-0.7, 1.2, 0.2),
        p(0, 1.9, 0.2),
        p(0, 1.9, -1),
        COPPER,
      );
      quad4(
        out,
        'copper',
        p(-0.7, 1.2, -0.8),
        p(0.7, 1.2, -0.8),
        p(0.7, 1.2, 0.2),
        p(-0.7, 1.2, 0.2),
        COPPER,
      );
    }
}

/** Arms as [color, outline], the outline's corners as "across,down" in hundredths of the panel. */
const heraldic = (list) =>
  list.map(([color, corners]) => [color, corners.split(' ').map((p) => p.split(',').map(Number))]);

/** The tile pictures of the choir roof, traced by hand from the photographs taken around it. */
const DOUBLE_EAGLE = heraldic([
  [
    'navy',
    '29.5,27 33.5,26.5 38,27 50.5,40 60,29 65,26 70.5,26.5 70.5,31 65.5,32.5 62.5,36 57.5,44.5 60.5,49 62.5,64 61.5,72 58,80 50.5,84 44,80 40,73 39.5,63.5 39.5,49 42.5,44 37,34.5 34,32 30,31.5',
  ],
  [
    'navy',
    '39.5,49 34,50 37.5,44 31,38.5 20.5,32 13,30 17.5,36.5 23,42 12.5,35.5 9.5,38 19,44.5 7.5,40.5 7.5,45 18,49.5 6.5,51.5 7,54.5 15.5,55.5 13,62 18,63 24,58.5 17.5,68.5 25.5,69.5 33.5,71 36,69 40.5,73',
  ],
  [
    'navy',
    '61,49.5 66,50.5 63,43.5 69.5,38.5 77.5,32.5 86.5,30 83,36 77.5,41 90,35 91,38.5 82,44 93.5,40 93.5,44 82.5,48 94.5,50.5 94,53.5 82.5,55 88,61 84,62.5 76.5,58 83.5,68.5 78,69 74.5,67 76.5,72.5 73,74 67.5,67.5 62,71.5',
  ],
  [
    'navy',
    '40,73 30.5,73.5 28,78.5 30,81 39.5,78.5 32.5,85 35,87 43,84 39.5,89 43,90.5 48.5,88.5 51,96.5 54,90 61,90.5 61.5,88 57.5,84.5 67,87 69,85.5 64.5,80 72.5,80.5 73,78.5 68,73.5 62,72',
  ],
  ['white', '39.5,49.5 61,49.5 61.5,67.5 59.5,71.5 44,72 40,67'],
  ['red', '40,54.5 61,54 61,56.5 40,56.5'],
  ['red', '40,65.5 61.5,65.5 61.5,67.5 40,67.5'],
  ['navy', '44,58.5 44,63.5 45,63.5 45,58.5'],
  ['navy', '45,60 49,59.5 48.5,58.5 44.5,58.5'],
  ['navy', '45,61.5 48,61.5 48,60.5 45,60.5'],
  ['navy', '53.5,58 54,63 55.5,63.5 55,58.5'],
  ['gold', '36,17 43.5,12 48.5,13.5 50,9.5 52.5,13 55.5,12 64,17 63,21 57.5,23.5 42,24 37.5,20.5'],
  ['gold', '49.5,4.5 49.5,11 51,11 50.5,4.5'],
  ['gold', '47,7.5 53.5,7.5 53.5,6 47,6'],
  ['red', '39.5,14 42.5,19 43.5,17.5 40.5,13'],
  ['red', '45,13.5 48,18.5 49.5,17.5 46.5,12'],
  ['red', '54.5,12 52.5,16.5 53.5,18 56,13.5'],
  ['red', '60,13.5 58,18 59.5,19.5 61.5,15'],
  ['gold', '42,23.5 39.5,29 40.5,30 43.5,24.5'],
  ['gold', '57,25 60,30.5 61,29 58,24'],
  ['orange', '29.5,27.5 23.5,29 23,31 30,32.5'],
  ['orange', '70.5,26 77,28 77,31 71,32'],
  ['gold', '19.5,25.5 24,24 23.5,22.5 19,24'],
  ['gold', '23,24 27.5,28.5 28,27.5 24,23'],
  ['gold', '73.5,27 77,23 76.5,22 72.5,26'],
  ['gold', '76.5,23 81,25.5 81.5,24 76.5,22'],
  ['white', '31.5,29.5 33,29.5 33,28 31.5,28'],
  ['white', '67.5,29.5 69,29.5 69,28 67.5,28'],
  ['gold', '28,49.5 29,71.5 30.5,71.5 29.5,50'],
  ['gold', '26,51.5 31.5,51.5 31,49.5 25.5,49.5'],
  ['gold', '28,73.5 31.5,78 32.5,76.5 29,72.5'],
  ['steel', '11.5,49 28,74.5 29,73.5 12,48'],
  ['gold', '72.5,67.5 75,70 74.5,73 71,73 70.5,70.5'],
  ['white', '50,72 50,78 51,78 51,72.5'],
  ['white', '47,75.5 54,75.5 54,74.5 47,74.5'],
  ['navy', '10.5,5 10.5,15 12.5,15.5 12.5,5.5'],
  ['navy', '10,16 14.5,16 14,14.5 10,15'],
  ['navy', '83,6.5 89.5,7 89.5,4.5 83,4.5'],
  ['navy', '82.5,6 84.5,10 85.5,9 83.5,5'],
  ['navy', '88.5,5 86.5,9 88,10.5 90,6.5'],
  ['navy', '85,10.5 88,10.5 88,8.5 84.5,8.5'],
  ['navy', '84,9.5 82,13 83.5,14.5 85,10.5'],
  ['navy', '87,11 89.5,14.5 90.5,13.5 88.5,9.5'],
  ['navy', '82.5,15 90,15 90,13 82.5,13'],
  ['navy', '10,86.5 17,86 16.5,84.5 10,85'],
  ['navy', '16,85 13,89 14.5,90 17,86.5'],
  ['navy', '13.5,90 18,93.5 18.5,92.5 14,89'],
  ['navy', '17.5,93 10.5,94.5 11,96 18.5,94.5'],
  ['navy', '87.5,85 88.5,95.5 90,95.5 89.5,84.5'],
  ['navy', '86.5,96 91.5,96 91.5,94.5 86.5,95'],
  ['gold', '36,50.5 35.5,60.5 37,61 37.5,51'],
  ['gold', '35.5,60.5 36,71.5 37.5,72 37,60.5'],
  ['gold', '36,72 39,79 40,78.5 37,71.5'],
  ['gold', '39.5,79.5 44,82.5 44.5,81 40,78'],
  ['gold', '44.5,82.5 51,83.5 51,82 44.5,81'],
  ['gold', '51,83.5 57.5,82 57,80.5 50.5,82'],
  ['gold', '57.5,82 62.5,78 61.5,76.5 57,80.5'],
  ['gold', '62.5,77.5 65,71.5 64,70.5 61.5,77'],
  ['gold', '65,71 66,61.5 64.5,61 64,70.5'],
  ['gold', '66,61.5 65,51 64,51 64.5,61.5'],
]);
const CITY_EAGLE = heraldic([
  [
    'navy',
    '46.5,33 46.5,17 47,11 50.5,9.5 56.5,10 61,13.5 61,17.5 58.5,20.5 59.5,27.5 62,33 69,35.5 69.5,49.5 66,56.5 62.5,63 56.5,66 52,74 51.5,82 50,92.5 48,92.5 46.5,82.5 42,77.5 44.5,69.5 39,66.5 36.5,61 33.5,51.5 31.5,36.5 39,33.5',
  ],
  [
    'navy',
    '32,36.5 30.5,24 27,19.5 19,19.5 12,23.5 7.5,31 5,33.5 10,34 5.5,44.5 10,45 17.5,38 17.5,45.5 7,55.5 12,57 25,44 26,47.5 13.5,67.5 19,68.5 31.5,56.5 34,52',
  ],
  [
    'navy',
    '68.5,36 69,25 73,20.5 80.5,19 87.5,20.5 92.5,26.5 96.5,33 91,33.5 96.5,45 92.5,45.5 84,38.5 82.5,40 94.5,58 91,59.5 76,47 75.5,49.5 87,68 82.5,70.5 68,54 69,49.5',
  ],
  ['navy', '35.5,65.5 29,70.5 38.5,73 44,67'],
  ['navy', '61.5,63 59.5,72 68.5,69.5 65.5,64'],
  ['navy', '32.5,85.5 44.5,85 51.5,85 64.5,87.5 62.5,89.5 49.5,88 33,88'],
  ['red', '37,36.5 63.5,36.5 63,52 61,60 41.5,60.5 37,54'],
  ['cross', '46.5,36.5 53,36.5 52.5,61 46,61'],
  ['cross', '37,46.5 63.5,45.5 63,51.5 37,51.5'],
  ['gold', '36.5,13 47,13 47,11.5 36.5,11'],
  ['gold', '37,16.5 46,17.5 46.5,16 37.5,15'],
  ['white', '49,12.5 51.5,13 51.5,11.5 49,11.5'],
  ['gold', '31.5,69.5 24,82.5 27,82.5 34,70'],
  ['gold', '18.5,79.5 36,80 36.5,78.5 19,77.5'],
  ['gold', '64.5,71 73,84.5 75,83.5 67,70'],
  ['gold', '61,80 79.5,81.5 80.5,80 62,78.5'],
  ['navy', '7,87 15.5,86.5 15.5,85 7,85.5'],
  ['navy', '6,87 6,91.5 9,91 8.5,86.5'],
  ['navy', '7.5,92 14,91.5 14,90 7.5,90.5'],
  ['navy', '12.5,91 12,95.5 14.5,95.5 15,91'],
  ['navy', '2,96 13,96.5 14,95 3,94.5'],
  ['navy', '78.5,89 86,87.5 86,86.5 78.5,87.5'],
  ['navy', '77,89 76,95.5 78,95.5 79,89'],
  ['navy', '86,88 88.5,94 90,93.5 88,87'],
  ['navy', '77,96 81.5,98.5 83,97.5 78.5,94.5'],
  ['navy', '88,93.5 82.5,97.5 84,98.5 89.5,94'],
]);
const AUSTRIAN_EAGLE = heraldic([
  [
    'navy',
    '41.5,35.5 40.5,26 38,18.5 44,14.5 53.5,15.5 54.5,19.5 51.5,23 56.5,35 61,37 66,58 61.5,69.5 53.5,70.5 50,69.5 50.5,75 58.5,83 53,82 49,90 43.5,83 37.5,83.5 46,75 45.5,69.5 37,69.5 34.5,65.5 40.5,58 35,41 37,36.5',
  ],
  [
    'navy',
    '35.5,42 29.5,26 29.5,17.5 15.5,18 19,21 10.5,22.5 14,25.5 5.5,27 13.5,31 4,32 14.5,37 3.5,45.5 8.5,47.5 21,42.5 6.5,58 11.5,60 25.5,49.5 14,64 21,65 30.5,54.5 28.5,61 35.5,63 40.5,56',
  ],
  [
    'navy',
    '60.5,37 68,29 70,21.5 68.5,17.5 80.5,17 79.5,20.5 91,22.5 82,25 93,28 82.5,30.5 95.5,32.5 82,35.5 94.5,46 89,46.5 79,40 91.5,58 86.5,58.5 75,46.5 78,60 72.5,60 68,48.5 67.5,58',
  ],
  ['red', '37,36.5 61,37 62,45 38,44.5'],
  ['white', '38,44.5 62,45 62,50 38.5,49.5'],
  ['red', '38.5,49.5 62,50 62.5,55 57,58.5 45,58.5 41,55'],
  ['gold', '54,17 62,18.5 64.5,21.5 55.5,22.5'],
  ['gold', '46,13 53.5,13 53,10.5 45,10.5'],
  ['white', '49.5,18.5 51.5,18.5 51,16.5 48.5,16.5'],
  ['gold', '22,77.5 36.5,70 34,67 19.5,75'],
  ['gold', '64,69.5 76,77.5 78,75 65.5,67.5'],
  ['steel', '77,62.5 87.5,60.5 86,58 75.5,59.5'],
  ['navy', '9.5,85.5 10.5,94.5 13.5,95 12.5,86'],
  ['navy', '8,86.5 13.5,85.5 13,84 7.5,85'],
  ['navy', '81,86.5 88,86.5 87.5,84.5 80.5,84.5'],
  ['navy', '79.5,85.5 80,90 82.5,90.5 81.5,85.5'],
  ['navy', '86.5,85.5 87,90 89.5,90.5 89,86'],
  ['navy', '82,91 88.5,91 88,89.5 81.5,89.5'],
  ['navy', '87,89.5 83,95 85,96.5 89.5,91'],
]);

/** A panel of the slope with its arms: u0..u1 along the roof, v0..v1 down it. */
function heraldry(out, sheet, [u0, u1], [v0, v1], arms, detail, mirrored) {
  lay(out, sheet, rect(u0, v0, u1, v1), TILE.pink);
  const at = ([a, b]) => [
    mirrored ? u1 - ((u1 - u0) * a) / 100 : u0 + ((u1 - u0) * a) / 100,
    v0 + ((v1 - v0) * b) / 100,
  ];
  const rank = { navy: 1, white: 2, red: 3, gold: 3, orange: 2, steel: 3, cross: 4 };
  for (const [color, points] of arms) {
    const list = points.map(at);
    if (detail < 3 && Math.abs(areaOf(list)) < pick(detail, 9, 6, 1.3)) continue;
    const lift = detail === 3 ? 0.05 : 0.09;
    shape(out, sheet, list, TILE[color], rank[color] * lift);
  }
}

function choirRoof(out, detail) {
  const fall = CHOIR_RIDGE - EAVE;
  const dv = fall / 9,
    du = 23.7 / 16;
  const light = pick(
    detail,
    0,
    [[0.78, TILE.white]],
    [
      [0.92, TILE.green],
      [0.62, TILE.white],
    ],
    [
      [0.92, TILE.green],
      [0.6, TILE.white],
      [0.2, TILE.grey],
    ],
  );
  const dark = [[0.62, TILE.black]];
  for (const s of [-1, 1]) {
    const sheet = plane(
      [35, CHOIR_RIDGE, 0],
      [-1, 0, 0],
      [
        both(s, 35, CHOIR_RIDGE, 0),
        both(s, 11.3, CHOIR_RIDGE, 0),
        both(s, 11.3, EAVE, CHOIR_HALF),
        both(s, 35, EAVE, CHOIR_HALF),
      ],
    );
    // Panels as [first, last] half lozenge from the east, rows from the ridge.
    const rows = s > 0 ? [1, 8] : [3, 6.5];
    const panels =
      s > 0
        ? [[2.7, 13.2]]
        : [
            [2.1, 7.5],
            [8.2, 13.6],
          ];
    const [a, b] = [panels[0][0] * du, panels.at(-1)[1] * du],
      [v, V] = rows.map((r) => r * dv);
    const tile = (x, y, X, Y) => {
      const area = rect(x, y, X, Y);
      lay(out, sheet, area, TILE.gold);
      lozenges(out, sheet, area, { u0: 0, v0: 0, du, dv, rings: light }, proud(detail));
      lozenges(out, sheet, area, { u0: du, v0: dv, du, dv, rings: dark }, proud(detail));
    };
    tile(0, 0, 23.7, v);
    tile(0, V, 23.7, fall);
    tile(0, v, a, V);
    tile(b, v, 23.7, V);
    const seen = s > 0 ? [DOUBLE_EAGLE] : [AUSTRIAN_EAGLE, CITY_EAGLE];
    const g = 0.36;
    for (const y of [v, V - g]) lay(out, sheet, rect(a, y, b, y + g), TILE.green);
    panels.forEach(([p, q], i) => {
      for (const x of [p * du, q * du - g])
        lay(out, sheet, rect(x, v + g, x + g, V - g), TILE.green);
      // The plates are read from the ground: east is to the right on the south side, to the left on the north.
      heraldry(out, sheet, [p * du + g, q * du - g], [v + g, V - g], seen[i], detail, s > 0);
    });
    if (s < 0)
      net(
        out,
        sheet,
        rect(7.5 * du, v + g, 8.2 * du, V - g),
        detail,
        [TILE.navy, TILE.green],
        [0.35 * du, 0.9],
      );
    // The side apse: two facets on dark tiles netted in green.
    netted(
      out,
      [[35, CHOIR_RIDGE, 0], both(s, 35, EAVE, CHOIR_HALF), both(s, 39.6, EAVE, 14.5)],
      detail,
    );
    netted(
      out,
      [[35, CHOIR_RIDGE, 0], both(s, 39.6, EAVE, 14.5), both(s, 39.6, EAVE, 7.2)],
      detail,
    );
    netted(
      out,
      [
        [35, CHOIR_RIDGE, 0],
        both(s, 39.6, EAVE, 7.2),
        both(s, 44.6, EAVE, 7.2),
        [44.6, CHOIR_RIDGE, 0],
      ],
      detail,
    );
    netted(
      out,
      [[44.6, CHOIR_RIDGE, 0], both(s, 44.6, EAVE, 7.2), both(s, 48.3, EAVE, 2.9)],
      detail,
    );
  }
  netted(
    out,
    [
      [44.6, CHOIR_RIDGE, 0],
      [48.3, EAVE, 2.9],
      [48.3, EAVE, -2.9],
    ],
    detail,
  );
  fbox(
    out,
    'tiles',
    facade([0, 0.25], [1, 0]),
    11.3,
    44.6,
    CHOIR_RIDGE - 0.4,
    CHOIR_RIDGE + 0.22,
    -0.5,
    0,
    TILE.orange,
    { bottom: false },
  );
  // The hips are edged in orange tile.
  if (detail > 1)
    for (const s of [-1, 1])
      for (const [p, q] of [
        [[35, CHOIR_RIDGE, 0], both(s, 35, EAVE + 0.3, CHOIR_HALF)],
        [[35, CHOIR_RIDGE, 0], both(s, 39.6, EAVE + 0.3, 14.5)],
        [[44.6, CHOIR_RIDGE, 0], both(s, 44.6, EAVE + 0.3, 7.2)],
        [[44.6, CHOIR_RIDGE, 0], both(s, 48.3, EAVE + 0.3, 2.9)],
      ])
        beam(out, 'tiles', p, q, 0.3, 0.3, TILE.orange);
  finial(out, [44.4, 0], CHOIR_RIDGE, 5.5, detail);
}

function netted(out, points, detail, colors = [TILE.black, TILE.green]) {
  const low = points.filter((p) => p[1] < points[0][1] - 1);
  const e = minus(low[1], low[0]);
  const n = Math.hypot(...e);
  const sheet = plane(
    points[0],
    e.map((v) => v / n),
    points,
  );
  net(out, sheet, sheet.region, detail, colors, detail === 3 ? [1.15, 2.6] : [2.3, 5.2]);
}

/** Dark tiles under a net of lighter lines, its meshes 2 du wide and 2 dv high. */
function net(out, sheet, area, detail, colors, [du, dv]) {
  const single = colors[1] === TILE.gold ? rgb('3d3226') : rgb('26322c');
  lay(out, sheet, area, detail === 1 ? single : colors[0]);
  if (detail === 1) return;
  for (const e of [-1, 1]) {
    const g = ([u, v]) => (e * u) / du + v / dv;
    const all = area.map(g);
    for (let k = Math.floor(Math.min(...all) / 2); 2 * k + 1 < Math.max(...all) + 0.2; k++) {
      const c = 2 * k + 1;
      const p = clip(clip(area, e / du, 1 / dv, c + 0.12), -e / du, -1 / dv, -(c - 0.12));
      lay(out, sheet, p, colors[1], proud(detail) + (e > 0 ? 0.02 : 0));
    }
  }
}

// ------------------------------------------------------------------------------- nave and choir walls

function nave(out, detail) {
  abox(out, 'stone', [-45, -1.2, -HALF], [12, EAVE, HALF], STONE, { bottom: false });
  for (const s of [-1, 1]) {
    const F = facade([0, s * HALF], [s, 0]);
    const wall = s < 0 ? SOOT : STONE,
      cut = s < 0 ? GREY : PALE;
    if (s < 0) flat(out, 'stone', F, -11.3, 44, 0, EAVE, 0.14, wall);
    for (const x of BAYS) {
      const u = s * x;
      for (const e of detail === 1 ? [0] : [-2.15, 2.15])
        traceried(
          out,
          F,
          u + e,
          7.6,
          detail === 1 ? 2.8 : 1.3,
          16.4,
          detail === 1 ? 4 : 2.6,
          3,
          detail,
          cut,
        );
      gable(out, F, u, s, detail, wall, cut);
    }
    for (const x of PIERS) {
      const u = s * x;
      if (detail === 1) fbox(out, 'stone', F, u - 0.85, u + 0.85, -1.2, 22.6, -0.5, 3, wall);
      else {
        fbox(out, 'stone', F, u - 0.85, u + 0.85, -1.2, 14.5, -0.5, 3.7, wall);
        fbox(out, 'stone', F, u - 0.8, u + 0.8, 14.5, 22.6, -0.5, 2.7, wall);
      }
      if (detail > 1) {
        quad4(
          out,
          'trim',
          F.P(u - 0.85, 14.5, 3.72),
          F.P(u + 0.85, 14.5, 3.72),
          F.P(u + 0.85, 15.9, 2.65),
          F.P(u - 0.85, 15.9, 2.65),
          cut,
        );
        const [px, , pz] = F.P(u, 0, 2);
        pinnacle(out, [px, pz], 0.62, 22.6, 25.4, 31.5, detail, cut);
        if (detail === 3) {
          const [qx, , qz] = F.P(u, 0, 3.2);
          pinnacle(out, [qx, qz], 0.4, 14.5, 16.8, 20.5, detail, cut);
        }
      } else {
        const [px, , pz] = F.P(u, 0, 1.4);
        pinnacle(out, [px, pz], 0.9, 22.6, 0, 31, detail, cut);
      }
    }
    if (detail > 1)
      fbox(out, 'trim', F, s < 0 ? 11 : -44, s < 0 ? 44 : -11, 6.4, 6.8, -0.1, 0.3, cut, {
        bottom: true,
      });
  }
}

/** One of the nave's tall traceried gables and the small roof running back from it. */
function gable(out, F, u, s, detail, wall, cut) {
  const half = 4.15,
    y = 21.6,
    Y = 36;
  const back = ((RIDGE - Y) / (RIDGE - EAVE)) * HALF - HALF; // where its ridge meets the main slope
  const p = (a, h, d) => F.P(u + a, h, d);
  tri(out, 'stone', p(-half, y, 0.35), p(half, y, 0.35), p(0, Y, 0.35), wall);
  tri(out, 'stone', p(half, y, -0.45), p(-half, y, -0.45), p(0, Y, -0.45), wall);
  if (detail > 1) flat(out, 'stone', F, u - half, u + half, 19.9, y, 0.35, wall);
  for (const e of [-1, 1]) {
    const q = [
      p(e * half, y, 0.3),
      p(e * half, y, -0.4),
      p(0, Y - 0.4, back - 0.2),
      p(0, Y - 0.4, 0.3),
    ];
    quad4(out, 'tiles', ...(e > 0 ? q : q.reverse()), TILE.black);
    if (detail === 3)
      for (const t of [0.25, 0.5, 0.75]) {
        // Gold courses up the gable's own tiles.
        const at = (w, d) => p(e * half * (1 - w) + e * 0.05, y + (Y - 0.4 - y) * w + 0.05, d);
        const b = -0.4 + (back + 0.2) * t;
        const g = [at(t - 0.02, 0.3), at(t - 0.02, b), at(t + 0.02, b), at(t + 0.02, 0.3)];
        quad4(out, 'tiles', ...(e > 0 ? g : g.reverse()), TILE.gold);
      }
    if (detail === 1)
      strip(
        out,
        'trim',
        F,
        e < 0 ? [u - half, y] : [u, Y],
        e < 0 ? [u, Y] : [u + half, y],
        0.5,
        1,
        cut,
      );
    else
      beam(out, 'trim', p(e * (half + 0.1), y - 0.2, 0.05), p(0, Y + 0.35, 0.05), 0.62, 0.95, cut);
    if (detail === 3)
      for (let k = 1; k < 9; k++) {
        const t = k / 9,
          c = p(e * (half + 0.45) * (1 - t), y + 0.5 + (Y - y) * t, 0.05);
        crocket(out, 'trim', c, 0.34, cut);
      }
  }
  const [px, , pz] = F.P(u, 0, 0.05);
  if (detail === 1) return;
  pinnacle(out, [px, pz], 0.4, Y - 0.3, Y + 1.2, Y + 3.6, detail, cut);
  // Three lancets, two small gables and a wheel in the big one.
  const dark = wall === SOOT ? DEEP : SHADE;
  pane(
    out,
    'trim',
    F,
    [
      [u - 3.3, 21.9],
      [u, 33.4],
      [u + 3.3, 21.9],
    ],
    0.42,
    dark,
  );
  const line = (a, b, w = 0.24) =>
    strip(out, 'trim', F, [u + a[0], a[1]], [u + b[0], b[1]], 0.5, w, cut);
  for (const m of [-1.75, 0, 1.75]) line([m, 21.9], [m, m ? 26.8 : 27.6]);
  for (const m of [-0.88, 0.88]) {
    line([m - 0.88, 25], [m, 27.5]);
    line([m, 27.5], [m + 0.88, 25]);
  }
  ringOf(out, F, u, 29.4, 1.2, 0.5, detail === 3 ? 12 : 6, 0.24, cut);
  if (detail === 3)
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 2;
      line(
        [1.15 * Math.cos(a), 29.4 + 1.15 * Math.sin(a)],
        [-1.15 * Math.cos(a), 29.4 - 1.15 * Math.sin(a)],
        0.17,
      );
    }
}

/** A crocket: a small four-sided bud. */
function crocket(out, slot, [x, y, z], r, color) {
  const p = [
    [x + r, y, z],
    [x, y, z + r],
    [x - r, y, z],
    [x, y, z - r],
  ];
  const up = [x, y + r * 1.1, z],
    down = [x, y - r * 0.9, z];
  for (let i = 0; i < 4; i++) {
    const a = p[i],
      b = p[(i + 1) % 4];
    tri(out, slot, b, a, up, color);
    if (i % 2) tri(out, slot, a, b, down, color);
    else tri(out, slot, a, b, down, color);
  }
}

function choir(out, detail) {
  const south = [[11, CHOIR_HALF + 0.1], ...APSE];
  const ring = [
    ...south,
    ...south
      .slice()
      .reverse()
      .map(([x, z]) => [x, -z]),
  ];
  extrude(out, 'stone', ring, -1.2, EAVE, STONE, { top: true });
  for (const s of [-1, 1]) {
    const at = (p) => [p[0], s * p[1]];
    const face = (a, b) => (s > 0 ? wallFace(at(a), at(b)) : wallFace(at(b), at(a)));
    // wallFace runs so that the outside is on its normal side; along +X that faces south.
    const S = facade([0, s * (CHOIR_HALF + 0.1)], [s, 0]);
    for (const x of [18.8, 26.4, 32.9])
      traceried(out, S, s * x, 5.6, x > 30 ? 1.25 : 1.75, 15.6, 3.6, x > 30 ? 2 : 4, detail);
    for (const [a, b, half, lights] of [
      [APSE[0], APSE[1], 1.5, 3],
      [APSE[1], APSE[2], 1.5, 3],
      [APSE[3], APSE[4], 1.5, 3],
    ]) {
      const F = face(a, b);
      traceried(out, F, F.length / 2, 5.6, half, 15.6, 3.4, lights, detail);
    }
    for (const [[x, z], [dx, dz]] of [
      [
        [15.1, 18.1],
        [0, 1],
      ],
      [
        [22.6, 18.1],
        [0, 1],
      ],
      [
        [30.2, 18.1],
        [0, 1],
      ],
      [
        [35.2, 18],
        [0.35, 0.94],
      ],
      [
        [39.7, 14.3],
        [0.9, 0.44],
      ],
      [
        [44.5, 7.2],
        [0.41, 0.91],
      ],
      [
        [48.2, 2.8],
        [0.92, 0.38],
      ],
    ]) {
      const F = facade([x, s * z], [s * dz, -dx * 1]);
      const G = s > 0 ? F : facade([x, s * z], [-dz, -dx]);
      buttress(out, G, 2.3, detail);
    }
    if (detail > 0) {
      const line = [[11.4, CHOIR_HALF + 0.1], ...APSE];
      for (let i = 0; i + 1 < line.length; i++) {
        if (i === 2 && detail === 1) continue;
        const F = face(line[i], line[i + 1]);
        parapet(out, F, -0.1, F.length + 0.1, EAVE, EAVE + 1.7, 0.15, detail);
        if (detail > 1)
          fbox(out, 'trim', F, 0, F.length, 4.6, 5, -0.1, 0.3, PALE, { bottom: true });
      }
    }
  }
  const E = facade([48.3, 0], [0, -1]);
  traceried(out, E, 0, 5.6, 1.5, 15.6, 3.4, 3, detail);
  if (detail > 0) parapet(out, E, -2.9, 2.9, EAVE, EAVE + 1.7, 0.15, detail);
}

function buttress(out, F, reach, detail, color = STONE) {
  if (detail === 1) fbox(out, 'stone', F, -0.75, 0.75, -1.2, 21.4, -0.6, reach - 0.4, color);
  else {
    fbox(out, 'stone', F, -0.75, 0.75, -1.2, 13.2, -0.6, reach, color);
    fbox(out, 'stone', F, -0.7, 0.7, 13.2, 21.4, -0.6, reach - 0.7, color);
  }
  if (detail > 1) {
    quad4(
      out,
      'trim',
      F.P(-0.75, 13.2, reach),
      F.P(0.75, 13.2, reach),
      F.P(0.75, 14.5, reach - 0.75),
      F.P(-0.75, 14.5, reach - 0.75),
      PALE,
    );
    if (detail === 3)
      fbox(out, 'trim', F, -0.82, 0.82, 6.6, 7, 0, reach + 0.1, PALE, { bottom: true });
    if (detail === 3) {
      const [qx, , qz] = F.P(0, 0, reach - 0.45);
      pinnacle(out, [qx, qz], 0.34, 13.2, 15.6, 18.6, detail);
    }
  }
  const [x, , z] = F.P(0, 0, reach - 1.3);
  pinnacle(out, [x, z], detail === 1 ? 0.7 : 0.5, 21.4, 24.4, 29, detail);
}

// ------------------------------------------------------------------------------- the west front

function westFront(out, detail) {
  // Outer chapels, the body of the front and the screen between the towers.
  for (const s of [-1, 1]) {
    const part = (x, a, b, X, y) =>
      abox(out, 'stone', [x, -1.2, Math.min(s * a, s * b)], [X, y, Math.max(s * a, s * b)], CREAM, {
        bottom: false,
      });
    part(-57.1, 15, 21.4, -43.8, 22.3);
    part(-57.6, 7, 15.2, -45, 19.3);
    part(-57.62, 2.7, 7.1, -48, 7.4);
  }
  abox(out, 'stone', [-57.62, 7.2, -7.1], [-48, 31, 7.1], CREAM);
  const X = facade([-57.1, 0], [0, 1]),
    M = facade([-57.62, 0], [0, 1]);
  if (detail === 0) return;
  traceried(out, M, 0, 9.7, 2.25, 21.2, 4.6, 6, detail);
  const deep = detail === 3 ? 4 : 2;
  if (detail > 1) {
    const inner = arch({ half: 2.6, low: 9.7, spring: 21.2, rise: 5.1 }, deep),
      outer = arch({ half: 3.2, low: 9.7, spring: 21.2, rise: 5.9 }, deep);
    frame(out, M, inner, outer, 0.42, CREAM, detail);
    for (const s of [-1, 1])
      rib(
        out,
        'stone',
        M,
        Math.min(s * 3.3, s * 7),
        Math.max(s * 3.3, s * 7),
        8.6,
        19.8,
        -0.1,
        0.5,
        CREAM,
      );
    for (const s of [-1, 1])
      flat(
        out,
        'trim',
        M,
        Math.min(s * 3.3, s * 7),
        Math.max(s * 3.3, s * 7),
        19.5,
        19.95,
        0.56,
        PALE,
      );
  }
  // The Giant's Door in its porch.
  const P = facade([-58.9, 0], [0, 1]);
  const steps = pick(detail, 1, 2, 4, 6);
  const door = (k) =>
    arch(
      {
        half: 2.55 - k * 1.25,
        low: 0,
        spring: 3.3,
        rise: (3.4 * (2.55 - k * 1.25)) / 2.55,
        round: k > 0.05,
      },
      steps,
    );
  const first = arch({ half: 2.55, low: 0, spring: 3.3, rise: 3.4 }, steps);
  pierced(out, 'stone', P, [-5.3, 5.3], [0, 8], first, 0, GREY);
  for (const s of [-1, 1])
    flat(
      out,
      'stone',
      facade([-57, s * 5.3], [s, 0]),
      Math.min(-s * 1.9, 0),
      Math.max(-s * 1.9, 0),
      -1.2,
      8,
      0,
      GREY,
    );
  flat(out, 'stone', P, -5.3, 5.3, -1.2, 0, 0, GREY);
  const orders = pick(detail, 1, 1, 3, 5);
  let edge = arch({ half: 2.55, low: 0, spring: 3.3, rise: 2.55, round: true }, steps);
  // The pointed outer arch meets the round orders on one plane 0.6 m in.
  const mid = -0.6;
  reveal(out, 'trim', P, first, edge, 0, mid, SHADE);
  for (let i = 0; i < orders; i++) {
    const next = door((i + 1) / orders);
    const a = mid - (2.6 * i) / orders,
      b = mid - (2.6 * (i + 1)) / orders;
    reveal(out, 'trim', P, edge, next, a, b, i % 2 ? SMOKE : SHADE);
    edge = next;
  }
  pane(out, 'trim', P, edge, mid - 2.6, DEEP);
  flat(out, 'glass', P, -1.3, 1.3, 0, 3.1, mid - 2.5, DOOR);
  fbox(out, 'trim', P, -5.6, 5.6, 7.8, 8.2, -1.6, 0.3, PALE, { bottom: true });
  quad4(
    out,
    'copper',
    P.P(-5.6, 8.2, 0.3),
    P.P(5.6, 8.2, 0.3),
    P.P(5.6, 8.9, -1.4),
    P.P(-5.6, 8.9, -1.4),
    rgb('5b6468'),
  );
  for (const s of [-1, 1]) {
    // Tower fronts with their steep gables.
    const c = s * 11.1;
    const p = (a, h, d) => M.P(c + a, h, d);
    const G = 0.35;
    tri(out, 'stone', p(-4.2, 19.2, G), p(4.2, 19.2, G), p(0, 23.6, G), CREAM);
    flat(out, 'stone', M, c - 4.2, c + 4.2, 13.4, 19.2, G, CREAM);
    for (const e of [-1, 1]) {
      const q = [p(e * 4.2, 19.2, G), p(e * 4.2, 19.2, -3), p(0, 23.6, -3), p(0, 23.6, G)];
      quad4(out, 'stone', ...(e > 0 ? q : q.reverse()), PALE);
      flat(
        out,
        'stone',
        facade(e > 0 ? [-57.62 - G, c + 4.2] : [-57.62, c - 4.2], [e > 0 ? 1 : -1, 0]),
        0,
        G,
        13.4,
        19.2,
        0,
        CREAM,
      );
      if (detail > 1) beam(out, 'trim', p(e * 4.35, 19, G), p(0, 23.8, G), 0.35, 0.5, PALE);
    }
    quad4(
      out,
      'stone',
      p(-4.2, 13.4, 0),
      p(4.2, 13.4, 0),
      p(4.2, 13.4, G),
      p(-4.2, 13.4, G),
      SHADE,
    );
    if (detail > 1) {
      frieze(out, M, c - 3.4, c + 3.4, 13.2, 0.4, detail);
      frieze(out, M, c - 3.4, c + 3.4, 6.4, 0.12, detail);
      for (const e of [-4, 0, 4])
        rib(
          out,
          'trim',
          M,
          c + e - (e ? 0.42 : 0.28),
          c + e + (e ? 0.42 : 0.28),
          0,
          e ? 14.3 : 8.8,
          0,
          e ? 0.62 : 0.3,
          PALE,
        );
      // The clock on the north tower and the round window opposite.
      disc(out, M, c + s * -0.3, 10.7, 1.45, 0.12, detail === 3 ? 20 : 12, 'trim', PALE);
      disc(
        out,
        M,
        c + s * -0.3,
        10.7,
        1.12,
        0.2,
        detail === 3 ? 20 : 12,
        'glass',
        s < 0 ? rgb('4d6378') : DARK,
      );
      if (s < 0) {
        strip(out, 'trim', M, [c + 0.3, 10.7], [c + 0.3, 11.6], 0.27, 0.14, GILT);
        strip(out, 'trim', M, [c + 0.3, 10.7], [c + 0.95, 10.4], 0.27, 0.14, GILT);
      }
      romanesque(out, M, c + s * -0.4, 15.2, 0.75, 17.4, detail, G);
    } else disc(out, M, c, 10.7, 1.4, 0.13, 8, 'glass', DARK);
    // Chapels: a wheel below, a traceried window above, corner turrets and a parapet.
    const u = s * 18.4;
    disc(out, X, u, 9, 1.75, 0.13, detail === 3 ? 20 : 10, 'trim', PALE);
    disc(out, X, u, 9, 1.4, 0.2, detail === 3 ? 20 : 10, 'glass', GLASS);
    if (detail > 1) {
      ringOf(out, X, u, 9, 0.62, 0.27, 8, 0.14, PALE);
      for (let k = 0; k < (detail === 3 ? 8 : 4); k++) {
        const a = (k * 2 * Math.PI) / (detail === 3 ? 8 : 4);
        strip(
          out,
          'trim',
          X,
          [u + 0.6 * Math.cos(a), 9 + 0.6 * Math.sin(a)],
          [u + 1.4 * Math.cos(a), 9 + 1.4 * Math.sin(a)],
          0.27,
          0.13,
          PALE,
        );
      }
      if (detail === 3)
        for (const y of [4.2, 12.4, 14.9])
          fbox(
            out,
            'trim',
            X,
            Math.min(s * 15.3, s * 21.4),
            Math.max(s * 15.3, s * 21.4),
            y,
            y + 0.3,
            -0.1,
            0.22,
            PALE,
            { bottom: true },
          );
    }
    traceried(out, X, u, 15.5, 0.8, 19, 1.5, 2, detail);
    parapet(out, X, Math.min(s * 15, s * 21.4), Math.max(s * 15, s * 21.4), 22.3, 24, 0.15, detail);
    const S = facade([-50.45, s * 21.4], [s, 0]);
    parapet(out, S, -6.65, 6.65, 22.3, 24, 0.15, detail);
    for (const e of [-3.3, 3.3]) {
      traceried(out, S, e, 13.6, 1.05, 18.6, 1.8, 2, detail);
      if (detail > 1) traceried(out, S, e, 3.4, 1.05, 8.4, 1.8, 2, detail);
    }
    for (const e of [-6.1, 0, 6.1]) {
      if (detail === 1) fbox(out, 'stone', S, e - 0.75, e + 0.75, -1.2, 22.6, -0.5, 1.3, CREAM);
      else {
        fbox(out, 'stone', S, e - 0.75, e + 0.75, -1.2, 14, -0.5, 1.6, CREAM);
        fbox(out, 'stone', S, e - 0.7, e + 0.7, 14, 22.6, -0.5, 1.1, CREAM);
      }
      const [x, , z] = S.P(e, 0, 0.5);
      pinnacle(out, [x, z], 0.6, 22.6, 25.6, 29.4, detail);
      if (detail === 3) {
        const [X2, , Z2] = S.P(e, 0, 1.2);
        pinnacle(out, [X2, Z2], 0.34, 14, 16.2, 18.8, detail);
      }
    }
    if (detail > 1)
      fbox(out, 'stone', X, s * 20.7 - 0.75, s * 20.7 + 0.75, -1.2, 14, -0.5, 1.4, CREAM);
    fbox(out, 'stone', X, s * 20.7 - 0.7, s * 20.7 + 0.7, 14, 22.6, -0.5, 0.95, CREAM);
    // The chapel roof leans on its tower, dark tiles netted in gold.
    const e = both(s, -54.4, 32.4, 8),
      f = both(s, -47.4, 32.4, 8);
    const gold = [TILE.black, TILE.gold];
    netted(out, [e, both(s, -56.9, 22.3, 21.3), both(s, -44, 22.3, 21.3), f], detail, gold);
    netted(out, [e, both(s, -56.9, 22.3, 8), both(s, -56.9, 22.3, 21.3)], detail, gold);
    netted(out, [f, both(s, -44, 22.3, 21.3), both(s, -44, 22.3, 8)], detail, gold);
    heathenTower(out, s, detail);
  }
  parapet(out, M, -7.1, 7.1, 31, 32.8, 0.25, detail);
  if (detail > 1) {
    fbox(out, 'trim', M, -7.2, 7.2, 30.5, 31, -0.3, 0.4, PALE, { bottom: true });
    for (const u of [-4.7, 0, 4.7]) {
      const [x, , z] = M.P(u, 0, 0.1);
      pinnacle(out, [x, z], 0.3, 32.8, 34, 36, detail);
      if (detail === 3)
        lathe(
          out,
          'trim',
          [M.P(u, 0, 0.35)[0], z],
          [
            [26.8, 0.1, 0.1],
            [27.6, 0.42, 0.42],
            [29.8, 0.38, 0.38],
            [30.4, 0.1, 0.1],
          ],
          5,
          PALE,
        );
    }
  }
}

function disc(out, F, u, y, r, d, n, slot, color) {
  fan(
    out,
    slot,
    Array.from({ length: n }, (_, i) =>
      F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d),
    ),
    color,
  );
}

/** The Romanesque arcade under a string course: little arches as dark teeth. */
function frieze(out, F, a, b, y, d, detail) {
  if (detail < 3) return flat(out, 'trim', F, a, b, y + 0.3, y + 0.8, d + 0.14, PALE);
  fbox(out, 'trim', F, a, b, y + 0.5, y + 0.8, d - 0.3, d + 0.2, PALE, { bottom: true });
  const n = Math.round((b - a) / 0.75);
  for (let i = 0; i < n; i++) {
    const u = a + ((i + 0.5) * (b - a)) / n;
    pane(
      out,
      'trim',
      F,
      [
        [u - 0.22, y],
        [u - 0.22, y + 0.28],
        [u, y + 0.46],
        [u + 0.22, y + 0.28],
        [u + 0.22, y],
      ],
      d + 0.07,
      SHADE,
    );
  }
}

/** A round-arched belfry window with its colonnette. */
function romanesque(out, F, u, low, half, spring, detail, d = 0) {
  const steps = pick(detail, 1, 1, 2, 3);
  const o = arch({ u, half, low, spring, round: true }, steps);
  const G = d ? { ...F, P: (a, y, e = 0) => F.P(a, y, e + d) } : F;
  pane(out, 'glass', G, o, pick(detail, 0, 0.12, 0.26, 0.05), DARK);
  if (detail < 2) return;
  if (detail === 2)
    return pane(
      out,
      'trim',
      G,
      arch({ u, half: half + 0.26, low, spring, round: true }, 1),
      0.13,
      PALE,
    );
  frame(
    out,
    G,
    o,
    arch({ u, half: half + 0.26, low, spring, round: true }, steps),
    0.2,
    PALE,
    detail,
  );
  if (detail < 3) return;
  rib(out, 'trim', G, u - 0.08, u + 0.08, low, spring - 0.1, 0.05, 0.16, PALE);
  flat(out, 'trim', G, u - half, u + half, spring - 0.12, spring + 0.05, 0.15, PALE);
}

function heathenTower(out, s, detail) {
  const c = [-53.1, s * 9.65],
    apothem = 4,
    R = apothem / Math.cos(Math.PI / 8);
  const spin = { rotation: Math.PI / 8 };
  const ring = (y, a) => [y, a / Math.cos(Math.PI / 8), a / Math.cos(Math.PI / 8)];
  const at = (k) => {
    const a = (k * Math.PI) / 4;
    return facade(c, [-Math.sin(a), Math.cos(a)]);
  };
  lathe(out, 'stone', c, [ring(18, apothem), ring(46.4, apothem)], 8, CREAM, spin);
  const tiers = [23.4, 28.6, 34.2, 39.9, 46.2];
  // Faces out of the church's own roofs are the only ones with windows from afar.
  for (let k = 0; k < 8; k++) {
    const F = at(k);
    const side = 2 * apothem * Math.tan(Math.PI / 8);
    for (let i = 0; i < 4; i++) {
      const y = tiers[i];
      if (detail === 1 && (i % 2 === 0 || k % 2)) continue;
      romanesque(
        out,
        { ...F, P: (u, h, d = 0) => F.P(u, h, d + apothem) },
        0,
        y + 1.3,
        0.72,
        y + 3.4,
        detail,
      );
    }
    if (detail > 1)
      for (const e of [-1, 1]) {
        const a = Math.min(e * (side / 2 + 0.05), e * (side / 2 - 0.42)),
          b = Math.max(e * (side / 2 + 0.05), e * (side / 2 - 0.42));
        flat(out, 'trim', F, a, b, 22, 46.2, apothem + 0.16, PALE);
        if (detail === 3) {
          const G = { ...F, P: (u, h, d = 0) => F.P(u, h, d + apothem) };
          const x = e > 0 ? a : b;
          const q = [G.P(x, 22, 0), G.P(x, 22, 0.16), G.P(x, 46.2, 0.16), G.P(x, 46.2, 0)];
          quad4(out, 'trim', ...(e > 0 ? q : q.reverse()), SHADE);
        }
      }
    if (detail === 3)
      for (const y of tiers.slice(1)) {
        const n = 4;
        for (let i = 0; i < n; i++) {
          const u = -1.2 + (i * 2.4) / (n - 1);
          pane(
            out,
            'trim',
            F,
            [
              [u - 0.18, y - 0.65],
              [u - 0.18, y - 0.4],
              [u, y - 0.24],
              [u + 0.18, y - 0.4],
              [u + 0.18, y - 0.65],
            ],
            apothem + 0.06,
            SHADE,
          );
        }
      }
    // Eight gables round the foot of the stone spire.
    const spire = (h) => apothem - ((h - 46.6) * (apothem - 1.85)) / 9.4;
    const w = side / 2,
      top = 51.6;
    if (detail > 0) {
      const A = F.P(-w, 46.5, apothem),
        B = F.P(w, 46.5, apothem),
        T = F.P(0, top, apothem - 0.1),
        K = F.P(0, top, spire(top) - 0.1);
      if (detail > 1 || k % 2 === 0) {
        tri(out, 'trim', A, B, T, PALE);
        tri(out, 'trim', B, K, T, CREAM);
        tri(out, 'trim', K, A, T, CREAM);
      }
      if (detail === 3) {
        flat(out, 'glass', F, -0.28, 0.28, 48, 48.9, apothem + 0.06, DARK);
        for (const e of [-1, 1])
          strip(out, 'trim', F, [e * w * 0.98, 46.7], [0, top + 0.1], apothem + 0.08, 0.28, CREAM);
        crocket(out, 'trim', F.P(0, top + 0.3, apothem - 0.1), 0.3, PALE);
      }
    }
  }
  if (detail > 1)
    for (const y of tiers)
      if (detail === 2)
        lathe(
          out,
          'trim',
          c,
          [ring(y - 0.25, apothem - 0.1), ring(y, apothem + 0.36), ring(y + 0.4, apothem - 0.1)],
          8,
          PALE,
          { ...spin, capTop: false },
        );
      else
        lathe(
          out,
          'trim',
          c,
          [
            ring(y - 0.2, apothem - 0.1),
            ring(y - 0.1, apothem + 0.36),
            ring(y + 0.28, apothem + 0.36),
            ring(y + 0.34, apothem - 0.1),
          ],
          8,
          PALE,
          { ...spin, capTop: false },
        );
  // The stone spire, its gallery and the little spire on top.
  lathe(out, 'trim', c, [ring(46.4, apothem), ring(56, 1.85)], 8, CREAM, {
    ...spin,
    capTop: false,
  });
  const sides = pick(detail, 8, 8, 8, 8);
  lathe(out, 'trim', c, [ring(55.4, 1.8), ring(56.8, 2.7), ring(58.6, 2.75)], sides, PALE, spin);
  lathe(
    out,
    'trim',
    c,
    [ring(58.6, 1.35), ring(64.4, 0.24), ring(64.8, 0.55), ring(65.2, 0.18), [66.3, 0, 0]],
    detail > 1 ? 8 : 4,
    CREAM,
    spin,
  );
  if (detail < 2) return;
  for (let k = 0; k < 8; k++) {
    const F = at(k);
    if (detail === 3) {
      for (const u of [-0.55, 0.55])
        pane(
          out,
          'glass',
          F,
          arch({ u, half: 0.36, low: 57.3, spring: 57.9, rise: 0.4 }, 1),
          2.79,
          DARK,
        );
      for (let i = 1; i < 6; i++) {
        const h = 46.6 + 9.4 * (i / 6);
        const r = (apothem - ((h - 46.6) * (apothem - 1.85)) / 9.4) / Math.cos(Math.PI / 8) + 0.1;
        const a = Math.PI / 8 + (k * Math.PI) / 4;
        crocket(out, 'trim', [c[0] + r * Math.cos(a), h, c[1] + r * Math.sin(a)], 0.24, PALE);
      }
    }
    const a = Math.PI / 8 + (k * Math.PI) / 4;
    if (detail === 3 || k % 2)
      pinnacle(
        out,
        [c[0] + 2.75 * Math.cos(a), c[1] + 2.75 * Math.sin(a)],
        detail === 3 ? 0.22 : 0.3,
        57.6,
        59.8,
        62.2,
        detail,
      );
  }
}

// ------------------------------------------------------------------------------- the two great towers

const sides4 = (c) => [
  facade(c, [1, 0]),
  facade(c, [0, -1]),
  facade(c, [-1, 0]),
  facade(c, [0, 1]),
];

/**
 * One storey of a great tower: a core, a cluster at every corner and two buttresses a side with dark
 * slots between them, all stepping back over the storey below. Blind lancets line the clusters; every
 * top ends in little gables and pinnacles.
 */
function storey(out, c, { y, Y, b, color, cut, dark }, detail) {
  const core = detail === 1 ? b - 1.1 : b - 1.8,
    wide = 3.1;
  abox(
    out,
    'stone',
    [c[0] - core, y - 0.6, c[1] - core],
    [c[0] + core, Y + 0.7, c[1] + core],
    detail === 1 ? color : dark,
    { bottom: false },
  );
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = [c[0] + sx * (b - wide), c[0] + sx * b],
        z = [c[1] + sz * (b - wide), c[1] + sz * b];
      abox(
        out,
        'stone',
        [Math.min(...x), y - 0.6, Math.min(...z)],
        [Math.max(...x), Y, Math.max(...z)],
        color,
        { bottom: false },
      );
      const at = (p, q) => [c[0] + sx * (b - p), c[1] + sz * (b - q)];
      if (detail === 1) {
        pinnacle(out, at(1.4, 1.4), 0.95, Y - 0.2, 0, Y + 5, detail, cut);
        continue;
      }
      const small = (p) => pinnacle(out, p, 0.34, Y - 0.3, Y + 1.3, Y + 4.4, detail, cut);
      small(at(0.7, 0.7));
      if (detail === 3) {
        small(at(wide - 0.75, 0.6));
        small(at(0.6, wide - 0.75));
      }
      lathe(
        out,
        'trim',
        at(1.7, 1.7),
        [
          [Y - 0.2, 1.5, 1.5],
          [Y + 3.4, 0, 0],
        ],
        4,
        color,
        { rotation: Math.PI / 4 },
      );
    }
  for (const F of sides4(c)) {
    for (const s of [-1, 1]) {
      if (detail === 1) {
        // The dark slots between the buttresses.
        flat(
          out,
          'trim',
          F,
          Math.min(s * 4.6, s * (b - 3.1)),
          Math.max(s * 4.6, s * (b - 3.1)),
          y + 0.6,
          Y - 1,
          core + 0.15,
          dark,
        );
        continue;
      }
      const a = Math.min(s * 2.75, s * 4.5),
        A = Math.max(s * 2.75, s * 4.5);
      if (b - wide > 4.6) {
        fbox(out, 'stone', F, a, A, y - 0.6, Y + 0.6, core - 0.3, b - 0.55, color);
        const [px, , pz] = F.P((a + A) / 2, 0, b - 1);
        if (detail === 3) {
          tri(
            out,
            'trim',
            F.P(a - 0.1, Y + 0.6, b - 0.5),
            F.P(A + 0.1, Y + 0.6, b - 0.5),
            F.P((a + A) / 2, Y + 2.7, b - 0.8),
            cut,
          );
          pinnacle(out, [px, pz], 0.36, Y + 0.4, Y + 2.4, Y + 5.2, detail, cut);
          lancets(out, F, (a + A) / 2, 1, y, Y, b - 0.55, dark);
        } else
          lathe(
            out,
            'trim',
            [px, pz],
            [
              [Y + 0.5, 0.8, 0.8],
              [Y + 5, 0, 0],
            ],
            4,
            cut,
            { rotation: Math.PI / 4 },
          );
      }
      const m = s * (b - wide / 2);
      lancets(out, F, m, detail === 3 ? 2 : 1, y, Y, b, dark);
      if (detail === 2) {
        flat(out, 'trim', F, m - wide / 2, m + wide / 2, Y - 0.65, Y, b + 0.14, cut);
        continue;
      }
      fbox(
        out,
        'trim',
        F,
        m - wide / 2 - 0.1,
        m + wide / 2 + 0.1,
        Y - 0.55,
        Y - 0.15,
        b - 0.2,
        b + 0.18,
        cut,
        { bottom: true },
      );
      for (const e of [-0.78, 0.78]) {
        tri(
          out,
          'trim',
          F.P(m + e - 0.75, Y - 0.15, b + 0.12),
          F.P(m + e + 0.75, Y - 0.15, b + 0.12),
          F.P(m + e, Y + 1.7, b - 0.1),
          cut,
        );
        tri(
          out,
          'trim',
          F.P(m + e + 0.75, Y - 0.15, b - 0.12),
          F.P(m + e - 0.75, Y - 0.15, b - 0.12),
          F.P(m + e, Y + 1.7, b - 0.14),
          cut,
        );
      }
    }
  }
}

/** Blind lancets in a buttress's face: tall dark slits under a small arch. */
function lancets(out, F, u, n, y, Y, d, color) {
  const w = n === 1 ? 0.5 : 0.36;
  const low = y + 1.2,
    high = Y - 1.7;
  if (high < low + 1) return;
  for (let i = 0; i < n; i++) {
    const c = u + (i - (n - 1) / 2) * 1.5;
    pane(
      out,
      'trim',
      F,
      [
        [c - w, low],
        [c - w, high - 0.7],
        [c, high],
        [c + w, high - 0.7],
        [c + w, low],
      ],
      d + 0.06,
      color,
    );
  }
}

/** A steep traceried gable standing in front of a tower's face over a window. */
function wimperg(out, F, u, half, y, Y, d, detail, color, dark) {
  const p = (a, h, e) => F.P(u + a, h, e);
  tri(out, 'trim', p(-half, y, d), p(half, y, d), p(0, Y, d), dark);
  for (const e of [-1, 1]) {
    if (detail === 3)
      beam(out, 'trim', p(e * half, y, d - 0.15), p(0, Y + 0.3, d - 0.15), 0.4, 0.55, color);
    else
      strip(
        out,
        'trim',
        F,
        e < 0 ? [u - half, y] : [u, Y],
        e < 0 ? [u, Y] : [u + half, y],
        d + 0.12,
        0.5,
        color,
      );
    if (detail === 3)
      for (let k = 1; k < 6; k++)
        crocket(
          out,
          'trim',
          p((e * half * k) / 6, Y + 0.45 - ((Y - y) * k) / 6, d - 0.15),
          0.26,
          color,
        );
  }
  if (detail === 2)
    lathe(
      out,
      'trim',
      [F.P(u, 0, d - 0.15)[0], F.P(u, 0, d - 0.15)[2]],
      [
        [Y - 0.2, 0.4, 0.4],
        [Y + 2.6, 0, 0],
      ],
      4,
      color,
    );
  if (detail > 2) {
    ringOf(out, F, u, y + (Y - y) * 0.36, half * 0.34, d + 0.1, 10, 0.2, color);
    if (detail === 3)
      for (const m of [-0.5, 0, 0.5])
        strip(
          out,
          'trim',
          F,
          [u + m * half, y],
          [u + m * half, y + (Y - y) * 0.16],
          d + 0.1,
          0.16,
          color,
        );
    const [x, , z] = p(0, 0, d - 0.15);
    pinnacle(out, [x, z], 0.2, Y, Y + 0.8, Y + 2.6, detail, color);
  }
}

/** The open porch at a tower's foot: three pointed arches on slender piers. */
function porch(out, F, reach, color, cut, detail) {
  const top = 13.6;
  if (detail === 1) {
    fbox(out, 'stone', F, -4.9, 4.9, -1.2, top + 1.2, reach - 4.5, reach, color);
    for (const u of [-3.1, 0, 3.1])
      pane(
        out,
        'glass',
        F,
        arch({ u, half: 1.15, low: 0, spring: 6.4, rise: 2.4 }, 1),
        reach + 0.13,
        DARK,
      );
    return;
  }
  fbox(out, 'stone', F, -4.7, 4.7, top - 2.6, top, reach - 4.5, reach, color, { bottom: true });
  flat(out, 'glass', F, -4.7, 4.7, 0, top - 2.6, reach - 2.6, DARK);
  for (const u of [-3.1, 0, 3.1]) {
    const hole = arch({ u, half: 1.15, low: 0, spring: 6.4, rise: 2.4 }, pick(detail, 1, 1, 2, 4));
    pierced(out, 'stone', F, [u - 1.6, u + 1.6], [0, top - 2.6], hole, reach - 0.1, color);
    const inner = hole.map(([a, y]) => [a, y]);
    reveal(out, 'trim', F, hole, inner, reach - 0.1, reach - 1.1, cut);
    if (detail > 1)
      wimperg(out, F, u, 1.45, 8.9, 12.6, reach + 0.18, Math.min(detail, 2), cut, SHADE);
  }
  for (const s of [-1, 1])
    fbox(
      out,
      'stone',
      F,
      s < 0 ? -4.9 : 4.5,
      s < 0 ? -4.5 : 4.9,
      -1.2,
      top,
      reach - 4.5,
      reach + 0.1,
      color,
    );
  parapet(out, F, -4.8, 4.8, top, top + 1.5, reach + 0.1, detail, cut);
}

function southTower(out, detail) {
  const c = [0.15, 24.3];
  const levels = [
    { y: -0.6, Y: 15, b: 11.3, color: GREY, cut: PALE, dark: SMOKE },
    { y: 15, Y: 30, b: 10.4, color: GREY, cut: PALE, dark: SMOKE },
    { y: 30, Y: 44, b: 9.7, color: STONE, cut: PALE, dark: SOOT },
    { y: 44, Y: 56.5, b: 9.1, color: STONE, cut: PALE, dark: SOOT },
    { y: 56.5, Y: 68, b: 8.5, color: STONE, cut: PALE, dark: SHADE },
    { y: 68, Y: 79.6, b: 7.8, color: STONE, cut: PALE, dark: SHADE },
  ];
  const used =
    detail === 1
      ? [
          { ...levels[0], Y: 30, b: 10.8 },
          { ...levels[2], Y: 56.5, b: 9.4 },
          { ...levels[4], Y: 79.6, b: 8.1 },
        ]
      : levels;
  for (const level of used) storey(out, c, level, detail);
  for (const [i, F] of sides4(c).entries()) {
    const G = (d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, e + d) });
    if (detail === 1) {
      for (const [low, spring, d, half] of [
        [17, 26, 9.8, 1.7],
        [33, 42, 8.4, 1.8],
        [59, 71, 7.1, 1.4],
      ])
        traceried(out, G(d), 0, low, half, spring, 2.6, 2, 1);
      continue;
    }
    if (i === 3) {
      // The face toward the nave stands in its roof up to the ridge.
    }
    traceried(out, G(8.6), 0, 17, 2, 24.6, 3.6, 4, detail);
    traceried(out, G(7.9), 0, 31, 1.9, 39.4, 3.2, 4, detail);
    wimperg(out, F, 0, 2.6, 40.6, 48.5, 8.5, detail, PALE, SOOT);
    for (const s of [-1, 1]) wimperg(out, F, s * 1.35, 1.35, 49.5, 56, 7.95, detail, PALE, SOOT);
    traceried(out, G(6.7), 0, 57.4, 1.35, 63, 1.4, 2, detail);
    traceried(out, G(6), 0, 64.6, 1.35, 71, 2.6, 2, detail);
    wimperg(out, F, 0, 2.2, 72.4, 79, 6.75, detail, PALE, SHADE);
  }
  porch(out, sides4(c)[0], 11.6, GREY, PALE, detail);
  // The octagon rising out of the corner pinnacles.
  const spin = { rotation: Math.PI / 8 };
  const o = (y, a) => [y, a / Math.cos(Math.PI / 8), a / Math.cos(Math.PI / 8)];
  const taper = [
    [79.4, 4.9],
    [85.5, 4.5],
    [91.6, 3.5],
    [92, 3.35],
    [106.5, 2.4],
    [107, 2.2],
    [117, 1.6],
    [117.4, 1.45],
    [126.6, 0.9],
  ];
  lathe(
    out,
    'stone',
    c,
    (detail === 1 ? [taper[0], taper[2], taper.at(-1)] : taper).map((v) => o(...v)),
    8,
    STONE,
    spin,
  );
  const wide = (y) => {
    const i = Math.max(
      1,
      taper.findIndex(([h]) => h >= y),
    );
    const [[h0, a0], [h1, a1]] = [taper[i - 1], taper[i]];
    return a0 + ((a1 - a0) * (y - h0)) / (h1 - h0);
  };
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const F = facade(c, [-Math.sin(a), Math.cos(a)]);
    const e = a + Math.PI / 8;
    const corner = (y, more) => {
      const r = wide(y) / Math.cos(Math.PI / 8) + more;
      return [c[0] + r * Math.cos(e), c[1] + r * Math.sin(e)];
    };
    // The spire's openwork: dark slots up every face.
    const slot = (y, Y, half) => {
      const d0 = wide(y) + 0.07,
        d1 = wide(Y) + 0.07;
      const h = (half * wide(Y)) / wide(y);
      quad4(
        out,
        'glass',
        F.P(-half, y, d0),
        F.P(half, y, d0),
        F.P(h, Y, d1),
        F.P(-h, Y, d1),
        SMOKE,
      );
    };
    if (detail > 1) {
      for (const [y, Y, half, gap] of [
        [80.6, 84.8, 0.5, 0.95],
        [93, 102.5, 0.24, 0.72],
        [107.8, 113.6, 0.15, 0.44],
      ])
        for (const s of [-1, 1]) {
          const d0 = wide(y) + 0.07,
            d1 = wide(Y) + 0.07,
            t = wide(Y) / wide(y);
          quad4(
            out,
            'trim',
            F.P(s * gap - half, y, d0),
            F.P(s * gap + half, y, d0),
            F.P((s * gap + half) * t, Y, d1),
            F.P((s * gap - half) * t, Y, d1),
            y < 90 ? DEEP : SMOKE,
          );
        }
      const [px, pz] = corner(80, 0.5);
      pinnacle(out, [px, pz], 0.62, 79.4, 85.6, 91.8, detail);
      tri(out, 'trim', F.P(-1.6, 85, 4.75), F.P(1.6, 85, 4.75), F.P(0, 91, 4.1), PALE);
      tri(out, 'trim', F.P(1.6, 85, 4.4), F.P(-1.6, 85, 4.4), F.P(0, 91, 3.7), PALE);
      for (const y of [103.2, 114]) {
        const w = wide(y) * 0.4;
        tri(
          out,
          'trim',
          F.P(-w, y, wide(y) + 0.14),
          F.P(w, y, wide(y) + 0.14),
          F.P(0, y + 4, wide(y + 3) + 0.2),
          PALE,
        );
      }
    } else if (k % 2 === 0) slot(93, 114, 0.7);
    if (detail === 3)
      for (let i = 0; i < 16; i++) {
        const y = 93.5 + i * 2.05;
        const [x, z] = corner(y, 0.16);
        crocket(out, 'trim', [x, y, z], 0.36, STONE);
      }
  }
  if (detail > 1)
    for (const y of [91.6, 106.6, 117])
      if (detail === 2)
        lathe(
          out,
          'trim',
          c,
          [o(y - 0.3, wide(y) - 0.1), o(y + 0.1, wide(y) + 0.35), o(y + 0.6, wide(y + 0.6) - 0.1)],
          8,
          PALE,
          { ...spin, capTop: false },
        );
      else
        lathe(
          out,
          'trim',
          c,
          [
            o(y - 0.3, wide(y) - 0.1),
            o(y, wide(y) + 0.32),
            o(y + 0.35, wide(y + 0.35) + 0.28),
            o(y + 0.6, wide(y + 0.6) - 0.1),
          ],
          8,
          PALE,
          { ...spin, capTop: false },
        );
  for (const F of sides4(c)) if (detail > 1) parapet(out, F, -4.4, 4.4, 79.8, 81.6, 6.4, detail);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const p = [c[0] + sx * 6, c[1] + sz * 6];
      if (detail > 1) {
        lathe(
          out,
          'stone',
          p,
          [
            [79, 1.35, 1.35],
            [84.6, 1.3, 1.3],
          ],
          6,
          STONE,
        );
        pinnacle(out, p, 0.95, 84.4, 85, 90, detail);
      } else pinnacle(out, p, 1.1, 79, 0, 90, detail);
    }
  // Gallery, finial, gilt ball, double eagle and cross.
  const n = pick(detail, 4, 4, 6, 8);
  if (detail < 3)
    lathe(
      out,
      'trim',
      c,
      [
        [126.2, 1, 1],
        [127.4, 1.3, 1.3],
        [128.4, 0.6, 0.6],
        [130.5, 2.1, 2.1],
        [132.4, 0.4, 0.4],
      ],
      n,
      GREY,
      spin,
    );
  else
    lathe(
      out,
      'trim',
      c,
      [
        [126.2, 0.8, 0.8],
        [127, 1.4, 1.4],
        [127.4, 1.4, 1.4],
        [127.5, 0.7, 0.7],
        [129, 0.6, 0.6],
        [130, 2, 2],
        [130.8, 2.1, 2.1],
        [131.4, 0.6, 0.6],
        [132.4, 0.4, 0.4],
      ],
      n,
      GREY,
      spin,
    );
  if (detail > 2)
    for (let k = 0; k < 8; k++)
      crocket(
        out,
        'trim',
        [
          c[0] + 1.95 * Math.cos((k * Math.PI) / 4),
          130.5,
          c[1] + 1.95 * Math.sin((k * Math.PI) / 4),
        ],
        0.5,
        SHADE,
      );
  lathe(
    out,
    'copper',
    c,
    [
      [132.2, 0.25, 0.25],
      [132.7, 0.62, 0.62],
      [133.6, 0.62, 0.62],
      [134.1, 0.2, 0.2],
    ],
    pick(detail, 4, 4, 5, 10),
    GILT,
  );
  const E = facade([c[0], c[1] + 0.08], [1, 0]);
  fbox(out, 'copper', E, -0.1, 0.1, 134, 136.4, -0.16, 0, GILT);
  fbox(out, 'copper', E, -0.65, 0.65, 134.5, 135.1, -0.14, -0.02, GILT, { bottom: true });
  if (detail > 1)
    fbox(out, 'copper', E, -0.4, 0.4, 135.6, 135.8, -0.14, -0.02, GILT, { bottom: true });
}

function northTower(out, detail) {
  const c = [0.55, -25.2];
  const levels = [
    { y: -0.6, Y: 17, b: 10.9, color: SOOT, cut: GREY, dark: DEEP },
    { y: 17, Y: 30.5, b: 10.1, color: SOOT, cut: GREY, dark: DEEP },
    { y: 30.5, Y: 42.6, b: 9.5, color: GREY, cut: PALE, dark: SMOKE },
  ];
  const used = detail === 1 ? [{ ...levels[0], Y: 30.5, b: 10.5 }, levels[2]] : levels;
  used.forEach((level) => storey(out, c, level, detail));
  for (const F of sides4(c)) {
    const G = (d) => ({ ...F, P: (u, y, e = 0) => F.P(u, y, e + d) });
    if (detail === 1) {
      for (const [low, spring, d] of [
        [17, 23, 9.5],
        [31, 38, 8.5],
      ])
        traceried(out, G(d), 0, low, 1.7, spring, 2.4, 2, 1);
      continue;
    }
    for (const s of [-1, 1]) traceried(out, G(8.3), s * 1.25, 17.6, 0.95, 22.4, 2, 2, detail, GREY);
    for (const u of [-1.9, 0, 1.9]) wimperg(out, F, u, 0.95, 25.6, 30.4, 8.75, detail, GREY, DEEP);
    traceried(out, G(7.7), 0, 31.4, 1.6, 40, 2, 3, detail, PALE);
    wimperg(out, F, 0, 2.6, 30.9, 38.6, 8.2, detail, PALE, SMOKE);
  }
  porch(out, sides4(c)[2], 11.2, SOOT, GREY, detail);
  // Never finished: a flat terrace, and since 1578 an octagon under a Renaissance cap of copper.
  const spin = { rotation: Math.PI / 8 };
  const o = (y, a) => [y, a / Math.cos(Math.PI / 8), a / Math.cos(Math.PI / 8)];
  lathe(out, 'stone', c, [o(42, 4.65), o(54.4, 4.65)], 8, STONE, spin);
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const F = facade(c, [-Math.sin(a), Math.cos(a)]);
    const G = { ...F, P: (u, y, e = 0) => F.P(u, y, e + 4.65) };
    if (detail === 1 && k % 2) continue;
    const hole = arch({ half: 0.95, low: 43.6, spring: 47.4, rise: 1.5 }, pick(detail, 1, 1, 2, 4));
    pane(out, k % 2 ? 'trim' : 'glass', G, hole, detail === 1 ? 0.12 : 0.06, k % 2 ? SHADE : DARK);
    if (detail > 1) {
      if (detail === 3)
        frame(
          out,
          G,
          hole,
          arch({ half: 1.25, low: 43.6, spring: 47.4, rise: 1.95 }, 4),
          0.2,
          PALE,
          detail,
        );
      for (const s of [-1, 1])
        flat(out, 'trim', G, s < 0 ? -1.92 : 1.55, s < 0 ? -1.55 : 1.92, 42.8, 53.6, 0.14, PALE);
    }
  }
  if (detail > 1)
    lathe(out, 'trim', c, [o(53.2, 4.6), o(53.6, 4.95), o(54.4, 5.2), o(54.5, 4.6)], 8, PALE, {
      ...spin,
      capTop: false,
    });
  const cap =
    detail < 3
      ? [o(54.3, 5.5), o(56.6, 4.4), o(59, 2.7), o(62.2, 0.6), o(66.4, 0.25)]
      : [
          o(54.3, 5.6),
          o(54.7, 5.55),
          o(55.5, 4.95),
          o(56.6, 4.5),
          o(57.8, 3.8),
          o(58.9, 2.75),
          o(60, 1.65),
          o(61.2, 0.95),
          o(62.4, 0.58),
          o(62.7, 0.75),
          o(63.1, 0.36),
          o(64.4, 0.32),
          o(64.7, 0.62),
          o(65, 0.2),
          o(65.5, 0.45),
          o(66.2, 0.45),
          o(66.6, 0.12),
        ];
  lathe(out, 'copper', c, cap, 8, COPPER, { ...spin, capBottom: true });
  fbox(out, 'copper', facade([c[0], c[1] + 0.06], [1, 0]), -0.07, 0.07, 66.4, 69, -0.12, 0, GILT);
  if (detail > 1)
    fbox(
      out,
      'copper',
      facade([c[0], c[1] + 0.06], [1, 0]),
      -0.45,
      0.45,
      67.3,
      68.2,
      -0.1,
      -0.02,
      GILT,
      { bottom: true },
    );
  // The stair turret on its north-west corner.
  abox(out, 'stone', [-9.6, 17, -34.4], [-6.6, 47, -31.4], GREY, { bottom: false });
  if (detail > 1) abox(out, 'trim', [-9.8, 46.6, -34.6], [-6.4, 47.3, -31.2], PALE);
}

// ------------------------------------------------------------------------------- low buildings around

function annexes(out, detail) {
  const house = (x0, z0, x1, z1, h, color, roof) => {
    abox(out, 'stone', [x0, -1.2, z0], [x1, h, z1], color, { bottom: false });
    if (detail === 1)
      quad4(
        out,
        'copper',
        [x0, h + 0.1, z1],
        [x1, h + 0.1, z1],
        [x1, h + 0.1, z0],
        [x0, h + 0.1, z0],
        roof,
      );
    else abox(out, 'copper', [x0 - 0.25, h, z0 - 0.25], [x1 + 0.25, h + 0.4, z1 + 0.25], roof);
  };
  // Sacristies on the south, the masons' lodge on the north, and those at the choir's two shoulders.
  house(-33.6, 18, -11.4, 29.7, 5.4, STONE, rgb('6b6f70'));
  house(-33.4, -31, -10.6, -18, 4.6, GREY, rgb('7d8a86'));
  house(39.8, -16.2, 49.4, -6.2, 5.2, STONE, COPPER_DARK);
  house(39.8, 7.4, 46, 16.2, 5, STONE, COPPER_DARK);
  house(13, -21.6, 21.8, -18, 4.2, PALE, COPPER_DARK);
  // The sexton's white house against the south side of the choir.
  const lodge = [
    [12, 18],
    [12, 23.4],
    [18, 25.6],
    [24.6, 23.7],
    [23.4, 18],
  ];
  extrude(out, 'stone', lodge, -1.2, 6.4, rgb('e4ddcb'), { top: false });
  extrude(
    out,
    'copper',
    lodge.map(([x, z]) => [x + (x > 18 ? 0.25 : x < 18 ? -0.25 : 0), z > 20 ? z + 0.25 : z]),
    6.4,
    6.9,
    rgb('6b6f70'),
    { bottom: true },
  );
  if (detail > 1) {
    for (const [a, b] of [
      [lodge[1], lodge[2]],
      [lodge[2], lodge[3]],
    ]) {
      const F = wallFace(a, b);
      for (const u of [1.3, 3.2, 5.1])
        for (const y of [1.4, 4]) flat(out, 'glass', F, u - 0.4, u + 0.4, y, y + 1.4, 0.06, GLASS);
    }
    const S = facade([0, 29.7], [1, 0]);
    for (let x = -31.5; x < -12; x += 3.3)
      flat(out, 'glass', S, x - 0.6, x + 0.6, 1.5, 3.9, 0.06, GLASS);
    const N = facade([0, -31], [-1, 0]);
    for (let x = 12.5; x < 33; x += 3.4)
      flat(out, 'glass', N, x - 0.8, x + 0.8, 0.9, 3.4, 0.06, GLASS);
    const E = facade([49.4, -11.2], [0, -1]);
    for (const u of [-3, 0.4]) flat(out, 'glass', E, u - 0.6, u + 0.6, 1.4, 3.6, 0.06, GLASS);
  }
  // The chapels in the angles of the towers, with polygonal ends.
  for (const [s, z, color] of [
    [1, 25.2, STONE],
    [-1, -25, SOOT],
  ]) {
    const ring = mirror(
      [
        [10.8, 3.1],
        [13.4, 3.1],
        [15.9, 1.4],
        [15.9, -1.4],
        [13.4, -3.1],
        [10.8, -3.1],
      ],
      1,
    ).map(([x, d]) => [x, z + d]);
    extrude(out, 'stone', ring, -1.2, 14.6, color, { top: true });
    for (let i = 0; i < 5; i++) {
      const F = wallFace(ring[(i + 1) % 6], ring[i]);
      const G =
        F.normal[0] * (13 - ring[i][0]) + F.normal[1] * (z - ring[i][1]) > 0
          ? wallFace(ring[i], ring[(i + 1) % 6])
          : F;
      if (G.length < 2 || (detail === 1 && i % 2)) continue;
      traceried(out, G, G.length / 2, 5, 0.75, 10.4, 1.5, 2, detail, s < 0 ? GREY : PALE);
      if (detail > 1)
        parapet(out, G, 0, G.length, 14.6, 15.8, 0.12, Math.min(detail, 2), s < 0 ? GREY : PALE);
    }
    lathe(
      out,
      'copper',
      [13.2, z],
      [
        [14.6, 2.7, 2.7],
        [18.6, 0.1, 0.1],
      ],
      6,
      COPPER_DARK,
    );
  }
  // Stair turrets on the nave's flanks.
  for (const s of [-1, 1]) {
    const F = [-38, s * 21];
    lathe(
      out,
      'stone',
      F,
      [
        [-1.2, 2.7, 2.7],
        [s < 0 ? 12 : 7, 2.7, 2.7],
        [s < 0 ? 16 : 10, 0, 0],
      ],
      6,
      s < 0 ? SOOT : STONE,
    );
  }
}

// ------------------------------------------------------------------------------- the levels

/**
 * The skyline: the long patterned roof between the needle of the south tower, the copper cap of the
 * north one and the two small towers of the front.
 */
function skyline(out) {
  const box = (lo, hi, color = STONE) => abox(out, 'stone', lo, hi, color, { bottom: false });
  box([-57.4, -1.2, -21.4], [-43.8, 22.3, 21.4], CREAM);
  box([-57.6, -1.2, -13.4], [-48, 31, 13.4], CREAM);
  box([-45, -1.2, -HALF], [12, EAVE, HALF]);
  const ring = [[11, 18.2], ...APSE];
  extrude(
    out,
    'stone',
    [
      ...ring,
      ...ring
        .slice()
        .reverse()
        .map(([x, z]) => [x, -z]),
    ],
    -1.2,
    EAVE,
    STONE,
    { top: false },
  );
  const pane1 = (F, u, half, low, spring, rise, d = 0.15) =>
    pane(out, 'glass', F, arch({ u, half, low, spring, rise }, 1), d, GLASS);
  pane1(facade([-57.6, 0], [0, 1]), 0, 2.4, 9.7, 21, 5);
  pane(
    out,
    'glass',
    facade([-57.6, 0], [0, 1]),
    arch({ half: 2.6, low: 0, spring: 3.4, rise: 3.2 }, 1),
    0.15,
    DARK,
  );
  for (const s of [-1, 1]) {
    const F = facade([0, s * 18.4], [s, 0]);
    for (const x of [15, 22.5, 30]) pane1(F, s * x, 1.9, 5.6, 15.6, 3.6);
    for (const x of BAYS) {
      const u = s * x;
      pane1(F, u, 2.9, 7.6, 16, 4);
      const p = (a, h, d) => F.P(u + a, h, d);
      tri(out, 'trim', p(-4.3, 21.6, 0.3), p(4.3, 21.6, 0.3), p(0, 37, 0.3), s < 0 ? SOOT : GREY);
      for (const e of [-1, 1]) {
        const q = [p(e * 4.3, 21.6, 0.3), p(0, 37, -7), p(0, 37, 0.3)];
        tri(out, 'tiles', ...(e > 0 ? q : q.reverse()), TILE.black);
      }
    }
    const top = [0, RIDGE, 0];
    const nave = plane(
      top,
      [1, 0, 0],
      [
        both(s, -43.7, RIDGE, 0),
        both(s, 11.3, RIDGE, 0),
        both(s, 11.3, EAVE, HALF),
        both(s, -55.9, EAVE, HALF),
      ],
    );
    const cut = (v, V) => within(rect(-60, v, 60, V), nave.region);
    chevrons(out, nave, cut(0, 16.6), {
      u0: -40,
      period: 18.4,
      drop: 10,
      step: 3.3,
      v0: 0,
      colors: [TILE.steel, TILE.green],
    });
    lay(out, nave, cut(16.6, 23.6), TILE.gold);
    lay(out, nave, cut(23.6, 38), TILE.slate);
    const choir = plane(
      [35, CHOIR_RIDGE, 0],
      [-1, 0, 0],
      [
        both(s, 35, CHOIR_RIDGE, 0),
        both(s, 11.3, CHOIR_RIDGE, 0),
        both(s, 11.3, EAVE, CHOIR_HALF),
        both(s, 35, EAVE, CHOIR_HALF),
      ],
    );
    lay(out, choir, choir.region, rgb('8d8a4e'));
    const box2 = s > 0 ? rect(3.5, 3, 19.7, 22.5) : rect(3.2, 8.6, 20, 18.6);
    lay(out, choir, box2, TILE.pink, 0.15);
    const birds =
      s > 0
        ? [[7, 16.5]]
        : [
            [4.6, 10.6],
            [12.6, 18.6],
          ];
    for (const [a, b] of birds)
      lay(out, choir, rect(a, s > 0 ? 8.5 : 10, b, s > 0 ? 18 : 17), TILE.navy, 0.3);
    netted(
      out,
      [[35, CHOIR_RIDGE, 0], both(s, 35, EAVE, CHOIR_HALF), both(s, 39.6, EAVE, 14.5)],
      1,
    );
    netted(out, [[35, CHOIR_RIDGE, 0], both(s, 39.6, EAVE, 14.5), both(s, 39.6, EAVE, 7.2)], 1);
    netted(
      out,
      [
        [35, CHOIR_RIDGE, 0],
        both(s, 39.6, EAVE, 7.2),
        both(s, 44.6, EAVE, 7.2),
        [44.6, CHOIR_RIDGE, 0],
      ],
      1,
    );
    netted(out, [[44.6, CHOIR_RIDGE, 0], both(s, 44.6, EAVE, 7.2), both(s, 48.3, EAVE, 2.9)], 1);
    // Heathen Towers.
    const c = [-53.1, s * 9.65];
    lathe(
      out,
      'stone',
      c,
      [
        [22, 4.3, 4.3],
        [46.4, 4.3, 4.3],
        [56, 2, 2],
        [58.6, 2.8, 2.8],
        [66.3, 0, 0],
      ],
      6,
      CREAM,
      { rotation: Math.PI / 6 },
    );
    for (const y of [29, 40])
      flat(out, 'glass', facade([-57.1, c[1]], [0, 1]), -0.9, 0.9, y, y + 3.4, 0.4, DARK);
  }
  netted(
    out,
    [
      [44.6, CHOIR_RIDGE, 0],
      [48.3, EAVE, 2.9],
      [48.3, EAVE, -2.9],
    ],
    1,
  );
  tri(out, 'tiles', [-43.7, RIDGE, 0], [-55.9, EAVE, -HALF], [-55.9, EAVE, HALF], TILE.steel);
  tri(out, 'tiles', [11.3, RIDGE, 0], [11.3, EAVE, HALF], [11.3, EAVE, -HALF], TILE.slate);
  // South tower.
  const S = [0.15, 24.3];
  const step = (c, y, Y, b, color) => box([c[0] - b, y, c[1] - b], [c[0] + b, Y, c[1] + b], color);
  step(S, -1.2, 30, 10.6, GREY);
  step(S, 29, 56.5, 9.2, STONE);
  step(S, 56, 79.6, 7.7, STONE);
  for (const F of sides4(S)) {
    flat(out, 'glass', F, -1.6, 1.6, 17, 27, 10.8, DARK);
    flat(out, 'glass', F, -1.6, 1.6, 33, 44, 9.4, DARK);
    flat(out, 'glass', F, -1.3, 1.3, 60, 73, 7.9, DARK);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (const [y, b, top] of [
        [30, 9.6, 37],
        [56.5, 8.2, 63],
        [79.6, 6.6, 90],
      ])
        lathe(
          out,
          'trim',
          [S[0] + sx * b, S[1] + sz * b],
          [
            [y - 0.3, 1.5, 1.5],
            [top, 0, 0],
          ],
          4,
          PALE,
          { rotation: Math.PI / 4 },
        );
  lathe(
    out,
    'stone',
    S,
    [
      [79.4, 5.2, 5.2],
      [91.6, 3.7, 3.7],
      [127, 0.8, 0.8],
      [130.5, 2, 2],
      [131.5, 0.5, 0.5],
      [136.4, 0, 0],
    ],
    6,
    STONE,
  );
  // North tower.
  const N = [0.55, -25.2];
  step(N, -1.2, 30.5, 10.4, SOOT);
  step(N, 30, 43.2, 9.4, GREY);
  for (const F of sides4(N)) flat(out, 'glass', F, -1.6, 1.6, 31.5, 41, 9.6, DARK);
  lathe(
    out,
    'stone',
    N,
    [
      [43, 5, 5],
      [54.4, 5, 5],
    ],
    8,
    STONE,
    { capTop: false },
  );
  lathe(
    out,
    'copper',
    N,
    [
      [54.3, 5.9, 5.9],
      [57, 4.6, 4.6],
      [60, 1.7, 1.7],
      [63, 0.6, 0.6],
      [69, 0, 0],
    ],
    8,
    COPPER,
    { capBottom: true },
  );
}

function build(out, detail) {
  westFront(out, detail);
  nave(out, detail);
  naveRoof(out, detail);
  choir(out, detail);
  choirRoof(out, detail);
  southTower(out, detail);
  northTower(out, detail);
  annexes(out, detail);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['stone', 'tiles', 'copper', 'trim', 'glass'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
