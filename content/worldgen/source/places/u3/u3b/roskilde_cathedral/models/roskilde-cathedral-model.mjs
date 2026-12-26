/**
 * Roskilde Cathedral, the July 2019 exterior.
 *
 * Plan: the mapped cathedral and its building parts (OpenStreetMap), in a frame whose x axis runs
 * along the nave to the east and whose z axis points south. Heights: read from open photographs
 * against that plan and the 75.5 m of the west spires; see reference-rights/open-review.md.
 */
import { readFileSync } from 'node:fs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

const read = (name) => JSON.parse(readFileSync(new URL(`../${name}.json`, import.meta.url)));
const plan = read('plan-controls'),
  S = plan.section,
  grid = read('terrain-grid');
const [outer, memorial] = read('map-frame').geometry.polygons;
const [a, b] = S.axis.map((i) => outer[i]);
const d = b.map((v, i) => v - a[i]),
  [sin, cos] = d.map((v) => v / Math.hypot(...d)).toReversed();
const site = (x, y, z) => [x * cos - z * sin, y, x * sin + z * cos];
const inverse = ([x, z]) => [x * cos + z * sin, -x * sin + z * cos];
const up = [0, 1, 0];
const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.96, metallic: 0 },
  brickTrim: { slot: 'trim', graph: 'brick_longformat', roughness: 0.95, metallic: 0 },
  ground: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.94, metallic: 0 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86, metallic: 0.11 },
  inset: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.76, metallic: 0 },
};
const tone = Object.fromEntries(
  Object.entries({
    brick: 'ae7f69',
    warm: 'b57f67',
    darkBrick: '8d6354',
    blind: '9f715f',
    panel: '96695a',
    deep: '634b43',
    stone: 'b3a68c',
    pale: 'd9d2c2',
    lead: '8f9292',
    copper: '86ab98',
    patina: '6f8f80',
    brown: '4f4642',
    spire: '5d4d47',
    bronze: '5a4d40',
    glazing: '3f4a50',
    louvre: '2f3231',
    door: '3a322c',
    gold: 'b08d3e',
  }).map(([name, val]) => [name, rgb(val)]),
);
const mix = (a, b, t) => a + (b - a) * t;

function draw(out, slot, points, want, color) {
  const normal = normalFor(...points);
  if (!normal.some(Boolean)) return;
  const p = normal.reduce((sum, v, i) => sum + v * want[i], 0) > 0 ? points : points.toReversed();
  (p.length === 3 ? triangle : face)(out, slot, p, color);
}
function area(out, slot, outline, transform, normal, color, holes = []) {
  const v = outline.concat(...holes),
    off = [];
  holes.reduce((n, p) => {
    off.push(n);
    return n + p.length;
  }, outline.length);
  const idx = earcut(v.flat(), off);
  for (let i = 0; i < idx.length; i += 3)
    draw(
      out,
      slot,
      idx.slice(i, i + 3).map((k) => transform(...v[k])),
      normal,
      color,
    );
}
/** Ground height of the preserved elevation grid at a point of the church frame. */
function grade(x, z) {
  const [a, , b] = site(x, 0, z);
  const u = (a - grid.origin[0]) / grid.stepMeters,
    v = (b - grid.origin[1]) / grid.stepMeters;
  const i = Math.floor(u),
    j = Math.floor(v),
    h = grid.heightsMeters;
  return (
    mix(mix(h[j][i], h[j][i + 1], u - i), mix(h[j + 1][i], h[j + 1][i + 1], u - i), v - j) -
    grid.modelDatumElevationMeters
  );
}
/** Foot of a wall between two plan points: below the lowest ground beside it. */
const foot = (...points) => Math.min(...points.map((p) => grade(...p))) - 1.7;
const sill = (y, ...points) => Math.max(y, Math.max(...points.map((p) => grade(...p))) + 1.2);

/** Plane of a wall from a to b, seen from outside with a on the left; t runs outward. */
function wallFrame(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz);
  return {
    a,
    b,
    len: l,
    n: site(-dz / l, 0, dx / l),
    p: (u, y, t = 0) => site(a[0] + (u * dx - t * dz) / l, y, a[1] + (u * dz + t * dx) / l),
  };
}
const rect = (left, right, low, high) => [
  [left, low],
  [right, low],
  [right, high],
  [left, high],
];
/** The four walls of a plan rectangle [x0, x1, z0, z1]: south, east, north, west. */
const sides = ([x0, x1, z0, z1]) => ({
  south: wallFrame([x0, z1], [x1, z1]),
  east: wallFrame([x1, z1], [x1, z0]),
  north: wallFrame([x1, z0], [x0, z0]),
  west: wallFrame([x0, z0], [x0, z1]),
});
/** A flat patch in front of a wall. */
const plate = (out, slot, f, shape, depth, color) =>
  area(out, slot, shape, (u, y) => f.p(u, y, depth), f.n, color);

/** Convex solid from faces of [x, y, z] corners; every face is turned away from the middle. */
function convex(out, slot, faces, color) {
  const all = faces.flatMap((q) => q.p ?? q);
  const mid = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length);
  for (const q of faces) {
    const p = q.p ?? q;
    const c = [0, 1, 2].map((i) => p.reduce((s, v) => s + v[i], 0) / p.length);
    const n = c.map((v, i) => v - mid[i]);
    for (const part of p.length < 5 ? [p] : p.slice(2).map((v, i) => [p[0], p[i + 1], v]))
      draw(
        out,
        q.slot ?? slot,
        part.map((v) => site(...v)),
        site(...n),
        q.color ?? color,
      );
  }
}
function box(out, slot, [x0, x1, y0, y1, z0, z1], color, lid = {}) {
  const v = (x, y, z) => [x, y, z];
  convex(
    out,
    slot,
    [
      [v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1)],
      [v(x1, y0, z0), v(x0, y0, z0), v(x0, y1, z0), v(x1, y1, z0)],
      [v(x1, y0, z1), v(x1, y0, z0), v(x1, y1, z0), v(x1, y1, z1)],
      [v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0)],
      { p: [v(x0, y1, z0), v(x0, y1, z1), v(x1, y1, z1), v(x1, y1, z0)], ...lid },
      [v(x0, y0, z0), v(x1, y0, z0), v(x1, y0, z1), v(x0, y0, z1)],
    ],
    color,
  );
}

/** Outline of an opening: a round, pointed or half-round (lunette) head, counterclockwise. */
function contour({ x, y, w, h, k = 'round' }, n) {
  const r = w / 2;
  if (k === 'disc')
    return Array.from({ length: n * 2 }, (_, i) => {
      const t = (i * Math.PI) / n;
      return [x + r * Math.cos(t), y + r * Math.sin(t)];
    });
  const rise = k === 'point' ? w * 0.866 : k === 'lunette' ? h : r;
  const s = y + h - rise;
  const head =
    k === 'point'
      ? [
          ...Array.from({ length: Math.ceil(n / 2) + 1 }, (_, i) => {
            const t = (i / Math.ceil(n / 2)) * (Math.PI / 3);
            return [x - r + w * Math.cos(t), s + w * Math.sin(t)];
          }),
          ...Array.from({ length: Math.ceil(n / 2) }, (_, i) => {
            const t = Math.PI * (2 / 3) + ((i + 1) / Math.ceil(n / 2)) * (Math.PI / 3);
            return [x + r + w * Math.cos(t), s + w * Math.sin(t)];
          }),
        ]
      : Array.from({ length: n + 1 }, (_, i) => {
          const t = (i / n) * Math.PI;
          return [x + r * Math.cos(t), s + rise * Math.sin(t)];
        });
  return s - y < 0.02 ? head : [[x - r, y], [x + r, y], ...head];
}
const grown = (o, m) => ({
  ...o,
  y: o.k === 'lunette' || o.k === 'disc' ? o.y : o.y - m,
  w: o.w + 2 * m,
  h: o.k === 'lunette' ? o.h + m : o.h + 2 * m,
});

/** A wall with its openings: none far away, dark patches next, then real recesses. */
function wall(out, f, bottom, top, openings, lod, color = tone.brick) {
  const low = Array.isArray(bottom) ? bottom : [bottom, bottom];
  const high = Array.isArray(top) ? top : [top, top];
  const shape = [
    [0, low[0]],
    [f.len, low[1]],
    [f.len, high[1]],
    [0, high[0]],
  ];
  if (lod < 2) {
    plate(out, 'brick', f, shape, 0, color);
    if (lod === 1)
      for (const o of openings)
        if (!o.blind) plate(out, 'inset', f, contour(o, 4), 0.04, o.color ?? tone.glazing);
    return;
  }
  const n = lod === 2 ? 4 : 8;
  const cut = openings.map((o) => ({
    o,
    outer: contour(grown(o, o.blind ? 0 : 0.17), n),
    inner: contour(o, n),
  }));
  area(
    out,
    'brick',
    shape,
    (u, y) => f.p(u, y),
    f.n,
    color,
    cut.map((c) => c.outer),
  );
  for (const { o, outer, inner } of cut) {
    const depth = o.depth ?? (o.blind ? 0.14 : 0.3);
    if (!o.blind)
      area(out, 'brickTrim', outer, (u, y) => f.p(u, y), f.n, o.ring ?? tone.darkBrick, [inner]);
    plate(
      out,
      o.blind ? 'brick' : 'inset',
      f,
      inner,
      -depth,
      o.color ?? (o.blind ? tone.blind : tone.glazing),
    );
    const c = [o.x, o.y + (o.k === 'disc' ? 0 : o.h / 2)];
    for (let i = 0; i < inner.length; i++) {
      const u = inner[i],
        v = inner[(i + 1) % inner.length];
      const p = f.p(...c),
        q = f.p((u[0] + v[0]) / 2, (u[1] + v[1]) / 2);
      draw(
        out,
        'brickTrim',
        [f.p(...u), f.p(...v), f.p(...v, -depth), f.p(...u, -depth)],
        p.map((n, i) => n - q[i]),
        tone.deep,
      );
    }
    if (o.blind || o.k === 'lunette') continue;
    // A pale mullion, and glazing bars close by.
    const bar = (l, r, y0, y1, t, tint) =>
      plate(out, 'brickTrim', f, rect(l, r, y0, y1), t - depth, tint);
    if (!o.plain) bar(o.x - 0.05, o.x + 0.05, o.y + 0.04, o.y + o.h - 0.12, 0.05, tone.stone);
    if (lod >= 3 && !o.plain)
      for (let y = o.y + 1.1; y < o.y + o.h - o.w * 0.7; y += 1.1)
        bar(o.x - o.w * 0.49, o.x + o.w * 0.49, y, y + 0.06, 0.08, tone.stone);
  }
}

/**
 * Pitched roof as one closed prism over [x0, x1, z0, z1], ridge along `axis`. Returns the height
 * at which the wall below meets its underside.
 */
function gable(out, [x0, x1, z0, z1], eave, peak, axis, color, { over = 0.4, ends = {} } = {}) {
  const long = axis === 'x';
  const half = (long ? z1 - z0 : x1 - x0) / 2,
    mid = long ? (z0 + z1) / 2 : (x0 + x1) / 2;
  const low = eave - (over * (peak - eave)) / half,
    e = half + over;
  const [from, to] = long ? [x0, x1] : [z0, z1];
  const v = (s, u, y) => (long ? [s, y, mid + u] : [mid + u, y, s]);
  const end = (s, look) => ({
    p: [v(s, -e, low), v(s, e, low), v(s, 0, peak)],
    slot: 'brick',
    color: tone.warm,
    ...look,
  });
  convex(
    out,
    'roof',
    [
      [v(from, -e, low), v(to, -e, low), v(to, 0, peak), v(from, 0, peak)],
      [v(from, e, low), v(to, e, low), v(to, 0, peak), v(from, 0, peak)],
      { p: [v(from, -e, low), v(to, -e, low), v(to, e, low), v(from, e, low)], color: tone.deep },
      end(from, ends.from),
      end(to, ends.to),
    ],
    color,
  );
  return low;
}
/** Roof leaning against a wall: high along z = zh, low along z = zl, closed below. */
function leanTo(out, x0, x1, zh, zl, high, low, color, over = 0.35) {
  const slope = (high - low) / Math.abs(zl - zh),
    zo = zl + Math.sign(zl - zh) * over,
    lo = low - slope * over;
  const t = 0.3;
  convex(
    out,
    'roof',
    [
      [
        [x0, high, zh],
        [x1, high, zh],
        [x1, lo, zo],
        [x0, lo, zo],
      ],
      {
        p: [
          [x0, high - t, zh],
          [x1, high - t, zh],
          [x1, lo - t, zo],
          [x0, lo - t, zo],
        ],
        color: tone.deep,
      },
      [
        [x0, lo, zo],
        [x1, lo, zo],
        [x1, lo - t, zo],
        [x0, lo - t, zo],
      ],
      ...[x0, x1].map((x) => [
        [x, high, zh],
        [x, lo, zo],
        [x, lo - t, zo],
        [x, high - t, zh],
      ]),
    ],
    color,
  );
  return low - t / 2;
}
/** Rings of n corners stacked into a turning body, closed at the bottom and the top. */
function revolve(out, slot, [x, z], rows, n, color, { phase = 0, cap = true, base = true } = {}) {
  const ring = ([y, r]) =>
    Array.from({ length: n }, (_, i) => {
      const t = phase + (i * 2 * Math.PI) / n;
      return [x + r * Math.cos(t), y, z + r * Math.sin(t)];
    });
  const rings = rows.map(ring);
  for (let k = 1; k < rows.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        t = phase + ((i + 0.5) * 2 * Math.PI) / n;
      const lean = rows[k - 1][1] - rows[k][1],
        rise = rows[k][0] - rows[k - 1][0];
      const q = [rings[k - 1][i], rings[k - 1][j], rings[k][j], rings[k][i]];
      draw(
        out,
        slot,
        (rows[k][1] < 1e-6 ? q.slice(0, 3) : q).map((p) => site(...p)),
        site(rise * Math.cos(t), lean, rise * Math.sin(t)),
        color,
      );
    }
  const flat = (r, dir) => {
    for (let i = 1; i < n - 1; i++)
      draw(
        out,
        slot,
        [r[0], r[i], r[i + 1]].map((p) => site(...p)),
        [0, dir, 0],
        color,
      );
  };
  if (base) flat(rings[0], -1);
  if (cap && rows.at(-1)[1] > 1e-6) flat(rings.at(-1), 1);
}

/**
 * Gable wall with steps, as a row of upright slabs of one thickness. `f` is its outer plane,
 * `steps` holds [from, to, top] along the wall; copings are thin boxes of the given color.
 */
function stepped(out, f, thick, bottom, steps, lod, coping, turrets = false) {
  const slab = (slot, u0, u1, y0, y1, t0, t1, color, lid) => {
    const P = (u, y, t) => inverse(f.p(u, y, t).filter((_, i) => i !== 1)).toSpliced(1, 0, y);
    convex(
      out,
      slot,
      [
        [P(u0, y0, t0), P(u1, y0, t0), P(u1, y1, t0), P(u0, y1, t0)],
        [P(u0, y0, t1), P(u1, y0, t1), P(u1, y1, t1), P(u0, y1, t1)],
        [P(u0, y0, t0), P(u0, y0, t1), P(u0, y1, t1), P(u0, y1, t0)],
        [P(u1, y0, t0), P(u1, y0, t1), P(u1, y1, t1), P(u1, y1, t0)],
        { p: [P(u0, y1, t0), P(u1, y1, t0), P(u1, y1, t1), P(u0, y1, t1)], ...lid },
        [P(u0, y0, t0), P(u1, y0, t0), P(u1, y0, t1), P(u0, y0, t1)],
      ],
      color,
    );
  };
  if (lod === 0) {
    const tops = steps.map((s) => s[2]);
    const k = Math.floor(steps.length / 3);
    steps = [
      [steps[0][0], steps.at(-1)[1], Math.min(...tops)],
      [steps[k][0], steps.at(-1 - k)[1], Math.max(...tops) - 0.4],
    ];
    if (k === 1 && steps[1][1] <= steps[1][0]) steps.pop();
  }
  steps.forEach(([u0, u1, top], i) => {
    slab('brick', u0, u1, bottom, top, 0, -thick, tone.warm, { slot: 'roof', color: coping });
    if (lod >= 2)
      slab('roof', u0 - 0.04, u1 + 0.04, top - 0.01, top + 0.13, 0.12, -thick - 0.12, coping);
    if (turrets && lod >= 2) {
      const h = Math.min(top, steps[i - 1]?.[2] ?? top - 1.6) + 1.7;
      const side = [];
      if (i === 0 || steps[i - 1][2] <= top) side.push([u0, h]);
      if (i === steps.length - 1 || steps[i + 1][2] < top)
        side.push([u1, Math.min(top, steps[i + 1]?.[2] ?? top - 1.6) + 1.7]);
      for (const [u, y] of side) {
        slab('brick', u - 0.24, u + 0.24, bottom - 0.3, y, 0.2, -0.28, tone.warm);
        const [x, , z] = f.p(u, 0, -0.04);
        revolve(out, 'roof', inverse([x, z]), [[y, 0.36], [y + 0.55, 0.08], [y + 0.9, 0.05]], 4, tone.pale, {
          phase: Math.PI / 4,
        });
      }
    }
  });
}

/** Roof from a star-shaped plan edge up to the n-sided foot of a dome or spire. */
function flare(out, c, edge, y0, r, y1, n, color) {
  const ray = (t) => {
    const u = [Math.cos(t), Math.sin(t)];
    let best = 0;
    edge.forEach((p, i) => {
      const q = edge[(i + 1) % edge.length],
        e = [q[0] - p[0], q[1] - p[1]],
        w = [p[0] - c[0], p[1] - c[1]],
        k = u[0] * e[1] - u[1] * e[0];
      if (Math.abs(k) < 1e-9) return;
      const s = (w[0] * e[1] - w[1] * e[0]) / k,
        m = (w[0] * u[1] - w[1] * u[0]) / k;
      if (m >= -1e-6 && m <= 1 + 1e-6 && s > best) best = s;
    });
    return [c[0] + u[0] * best, c[1] + u[1] * best];
  };
  const step = (2 * Math.PI) / n;
  const circle = (t) => {
    const m = ((t % step) + step) % step,
      k = (r * Math.cos(step / 2)) / Math.cos(m - step / 2);
    return [c[0] + k * Math.cos(t), c[1] + k * Math.sin(t)];
  };
  const angles = [
    ...Array.from({ length: n }, (_, i) => i * step),
    ...edge.map(([x, z]) => (Math.atan2(z - c[1], x - c[0]) + 2 * Math.PI) % (2 * Math.PI)),
  ]
    .toSorted((p, q) => p - q)
    .filter((v, i, all) => i === 0 || v - all[i - 1] > 1e-3);
  angles.forEach((t, i) => {
    const v = angles[(i + 1) % angles.length],
      at = (s, y) => site(s[0], y, s[1]);
    draw(out, 'roof', [at(ray(t), y0), at(ray(v), y0), at(circle(v), y1)], up, color);
    draw(out, 'roof', [at(ray(t), y0), at(circle(v), y1), at(circle(t), y1)], up, color);
  });
}

/** Buttress in front of a wall: `f` its wall plane, from u0 to u1, `deep` metres out. */
function buttress(out, f, u0, u1, deep, bottom, top, rise, cap, whole = true) {
  const P = (u, y, t) => inverse(f.p(u, y, t).filter((_, i) => i !== 1)).toSpliced(1, 0, y);
  const inside = -0.25;
  const quad = (u) => [P(u, bottom, inside), P(u, bottom, deep), P(u, top, deep), P(u, top + rise, inside)];
  convex(
    out,
    'brick',
    [
      quad(u0),
      quad(u1),
      [P(u0, bottom, deep), P(u1, bottom, deep), P(u1, top, deep), P(u0, top, deep)],
      ...(whole
        ? [
            [P(u0, bottom, inside), P(u1, bottom, inside), P(u1, top + rise, inside), P(u0, top + rise, inside)],
            [P(u0, bottom, inside), P(u1, bottom, inside), P(u1, bottom, deep), P(u0, bottom, deep)],
          ]
        : []),
      {
        p: [P(u0, top, deep), P(u1, top, deep), P(u1, top + rise, inside), P(u0, top + rise, inside)],
        slot: 'roof',
        color: cap,
      },
    ],
    tone.brick,
  );
}

const W = S.westGround; // photographs of the west front count from its forecourt
const N = { nave: [-43.8, 9.8, -8.1, 6.4], choir: [25.9, 34.2, -8.3, 5.9] };

function towers(out, lod) {
  const eave = W + 41.9;
  for (const south of [false, true]) {
    const range = south ? [-45.15, -35.7, 4.1, 13.6] : [-45.15, -35.7, -14.9, -5.5];
    const f = sides(range),
      base = foot([-46.8, range[2] - 1.5], [-46.8, range[3] + 1.5], [-34, range[2]], [-34, range[3]]);
    const cx = (range[0] + range[1]) / 2,
      cz = (range[2] + range[3]) / 2;
    for (const [name, g] of Object.entries(f)) {
      const c = g.len / 2;
      const o = [
        { x: c - 0.63, y: W + 31.9, w: 0.98, h: 5.6, k: 'point', color: tone.louvre, plain: true, depth: 0.45 },
        { x: c + 0.63, y: W + 31.9, w: 0.98, h: 5.6, k: 'point', color: tone.louvre, plain: true, depth: 0.45 },
      ];
      if (name === 'west') {
        o.push({ x: c, y: W + 23.2, w: 1.3, h: 2.9, k: 'point' });
        o.push({ x: c, y: W + 16.4, w: 1, h: 4, k: 'point', blind: !south });
        if (south) o.push({ x: c, y: W + 9, w: 1.1, h: 2.9, k: 'round' });
      }
      wall(out, g, base, eave, o, lod, name === 'west' ? tone.warm : tone.brick);
      if (lod >= 1) {
        for (const x of [c - 3.05, c + 3.05])
          plate(
            out,
            'brickTrim',
            g,
            contour({ x, y: W + 37.9, w: 1.36, h: 0, k: 'disc' }, lod === 1 ? 3 : 6),
            0.05,
            tone.pale,
          );
      }
      // White arcade under the eaves.
      const count = [0, 1, 9, 9][lod],
        pitch = (g.len - 0.7) / count;
      for (let i = 0; i < count; i++) {
        const x0 = 0.35 + i * pitch + (count > 1 ? 0.12 : 0),
          x1 = 0.35 + (i + 1) * pitch - (count > 1 ? 0.12 : 0);
        plate(
          out,
          'brickTrim',
          g,
          count > 1
            ? [[x0, W + 39.4], [x1, W + 39.4], [x1, W + 40.05], [(x0 + x1) / 2, W + 40.6], [x0, W + 40.05]]
            : rect(x0, x1, W + 39.5, W + 40.4),
          0.05,
          tone.pale,
        );
      }
    }
    // Low copper skirt from the square eaves to the foot of the spire.
    const r = 5.05,
      sq = [[cx - r, cz - r], [cx + r, cz - r], [cx + r, cz + r], [cx - r, cz + r]];
    box(out, 'brickTrim', [cx - r, cx + r, eave - 0.02, eave + 0.3, cz - r, cz + r], tone.brown, {
      slot: 'roof',
      color: tone.spire,
    });
    if (lod >= 1) flare(out, [cx, cz], sq, eave + 0.29, 3.6, eave + 1.1, 8, tone.spire);
    revolve(
      out,
      'roof',
      [cx, cz],
      [
        lod === 0 ? [eave + 0.2, 4.7] : [eave + 1.1, 3.6],
        ...(lod === 0
          ? []
          : [
              [eave + 2, 2.65],
              [eave + 3, 2.15],
            ]),
        [eave + 5.5, 1.86],
        [W + (lod === 0 ? 75.5 : 71.3), 0.13],
      ],
      8,
      tone.spire,
      { base: false, cap: lod > 0 },
    );
    if (lod >= 1)
      revolve(
        out,
        'roof',
        [cx, cz],
        [
          [W + 71.2, 0.12],
          [W + 71.5, 0.4],
          [W + 71.9, 0.52],
          [W + 72.3, 0.4],
          [W + 72.7, 0.08],
        ],
        lod === 1 ? 4 : 8,
        tone.gold,
      );
    if (lod >= 1) box(out, 'roof', [cx - 0.05, cx + 0.05, W + 71, W + 75.5, cz - 0.05, cz + 0.05], tone.brown);
    if (lod >= 2)
      box(out, 'roof', [cx - 0.03, cx + 0.95, W + 74.3, W + 75.1, cz - 0.03, cz + 0.03], tone.gold);

    // Buttresses in two stages with copper caps, at their mapped places.
    const set = south
      ? [
          ['south', 0.1, 4.6, 1.8],
          ['south', 7.3, 9.4, 1.7],
          ['west', 0.1, 2.3, 1.65],
          ['west', 7.3, 9.45, 1.65],
          ['east', 0, 2.1, 1.4],
          ['east', 7.2, 9.5, 1.4],
        ]
      : [
          ['north', 4.95, 9.4, 1.8],
          ['north', 0, 2.5, 1.8],
          ['west', 0.1, 2.5, 1.65],
          ['west', 7, 9.4, 1.65],
          ['east', 0, 2.5, 1.55],
          ['east', 7, 9.4, 1.55],
        ];
    for (const [name, u0, u1, deep] of set) {
      if (lod === 0 && name === 'east') continue;
      const g = f[name];
      buttress(out, g, u0, u1, deep, base, W + 28.9, 1.2, tone.copper, lod > 0);
      if (lod === 0) continue;
      const m = (u0 + u1) / 2,
        half = Math.min(0.72, (u1 - u0) / 2 - 0.3);
      for (const c of u1 - u0 > 3.5 ? [u0 + 1.1, u1 - 1.1] : [m]) {
        buttress(out, g, c - half, c + half, deep * 0.66, W + 28.8, W + 33.7, 0.05, tone.copper);
        const P = (u, y, t) => inverse(g.p(u, y, t).filter((_, i) => i !== 1)).toSpliced(1, 0, y);
        const e = half + 0.08,
          t1 = deep * 0.66 + 0.06;
        convex(
          out,
          'roof',
          [
            [P(c - e, W + 33.7, -0.2), P(c - e, W + 33.7, t1), P(c, W + 35.6, t1), P(c, W + 35.6, -0.2)],
            [P(c + e, W + 33.7, -0.2), P(c + e, W + 33.7, t1), P(c, W + 35.6, t1), P(c, W + 35.6, -0.2)],
            [P(c - e, W + 33.7, -0.2), P(c + e, W + 33.7, -0.2), P(c + e, W + 33.7, t1), P(c - e, W + 33.7, t1)],
            { p: [P(c - e, W + 33.7, t1), P(c + e, W + 33.7, t1), P(c, W + 35.6, t1)], slot: 'brick', color: tone.warm },
            { p: [P(c - e, W + 33.7, -0.2), P(c + e, W + 33.7, -0.2), P(c, W + 35.6, -0.2)], slot: 'brick', color: tone.warm },
          ],
          tone.copper,
        );
      }
    }
  }
}

function westFront(out, lod) {
  const f = wallFrame([-45.1, -5.5], [-45.1, 4.2]),
    c = f.len / 2,
    base = foot([-46.2, -3], [-46.2, 2]);
  const shoulder = W + 26.9;
  wall(
    out,
    f,
    base,
    shoulder,
    [
      { x: c, y: W + 9.1, w: 2.1, h: 10.5, k: 'point' },
      { x: c - 2.55, y: W + 9.1, w: 1.55, h: 7.9, k: 'point' },
      { x: c + 2.55, y: W + 9.1, w: 1.55, h: 7.9, k: 'point' },
    ],
    lod,
    tone.warm,
  );
  stepped(
    out,
    f,
    1.3,
    shoulder,
    [
      [0, 0.95, W + 27.4],
      [0.95, 2.2, W + 29.1],
      [2.2, 3.35, W + 30.5],
      [3.35, 4.35, W + 32.1],
      [4.35, 5.35, W + 33.7],
      [5.35, 6.35, W + 32.1],
      [6.35, 7.5, W + 30.5],
      [7.5, 8.75, W + 29.1],
      [8.75, 9.7, W + 27.4],
    ],
    lod,
    tone.copper,
  );
  if (lod >= 1)
    for (const [x, w, h] of [
      [c, 2.1, 8.4],
      [c - 2.75, 1.7, 5.4],
      [c + 2.75, 1.7, 5.4],
    ]) {
      plate(out, 'brickTrim', f, contour({ x, y: W + 22.7, w, h, k: 'point' }, 4), 0.04, tone.darkBrick);
      if (lod >= 2)
        for (const s of [-1, 1])
          plate(
            out,
            'brickTrim',
            f,
            contour({ x: x + s * w * 0.22, y: W + 23, w: w * 0.3, h: h * 0.68, k: 'round' }, 4),
            0.08,
            tone.deep,
          );
    }
  if (lod === 0) return;
  // Gabled porch with the recessed round-arched portal.
  const porch = [-46.25, -44.9, -3.3, 2.1],
    eave = W + 4.6,
    g = sides(porch);
  const low = gable(out, porch, eave, W + 7.7, 'x', tone.copper, { over: 0.15 });
  wall(out, g.north, base, low, [], 0, tone.warm);
  wall(out, g.south, base, low, [], 0, tone.warm);
  const floor = Math.max(W - 0.2, grade(-46.4, -0.6) + 0.05);
  wall(
    out,
    g.west,
    base,
    low,
    [{ x: 2.7, y: floor, w: 2.5, h: W + 4 - floor, k: 'round', color: tone.door, ring: tone.stone, plain: true, depth: 0.8 }],
    lod,
    tone.warm,
  );
  // Copper coping along the slopes of its gable.
  for (const s of [-1, 1])
    plate(
      out,
      'roof',
      g.west,
      [
        [2.7 + s * 2.8, low],
        [2.7 + s * 2.3, low],
        [2.7, W + 7.15],
        [2.7, W + 7.7],
      ],
      0.05,
      tone.copper,
    );
  if (lod >= 2)
    for (const s of [-1, 1])
      for (const u of [1.62, 2.02])
        revolve(
          out,
          'brickTrim',
          inverse(g.west.p(2.7 + s * u, 0, 0.12).filter((_, i) => i !== 1)),
          [
            [base, 0.13],
            [W + 2.4, 0.13],
          ],
          6,
          tone.stone,
        );
}

function nave(out, lod) {
  const { eave, ridge } = S;
  const [x0, x1, z0, z1] = N.nave;
  // Green copper in the west, brown copper from the fourth bay to the choir.
  const low = gable(out, [x0, S.greenEnd, z0, z1], eave, ridge, 'x', tone.copper, { over: 0.35 });
  gable(out, [S.greenEnd, 12, z0, z1], eave, ridge, 'x', tone.brown, { over: 0.35 });
  const bays = 7,
    from = -34.2;
  for (const name of ['south', 'north']) {
    const f = sides(N.nave)[name],
      pitch = (x1 - from) / bays;
    const at = (x) => (name === 'south' ? x - x0 : x1 - x);
    const windows = Array.from({ length: bays }, (_, i) => ({
      x: at(from + (i + 0.5) * pitch),
      y: 17.8,
      w: 1.5,
      h: 3.3,
    }));
    wall(out, f, 4, low, windows, lod);
    if (lod >= 2)
      for (let i = 1; i < bays; i++) {
        const x = at(from + i * pitch);
        buttress(out, f, x - 0.55, x + 0.55, 0.3, 14, low - 0.2, 0.05, tone.lead);
      }
    if (lod >= 1) plate(out, 'brickTrim', f, rect(at(from) < at(x1) ? at(from) : 0, Math.max(at(from), at(x1)), 21.6, 22), 0.05, tone.stone);
  }
}

function transept(out, lod) {
  const [x0, x1, z0, z1] = S.transept;
  const { ridge } = S,
    eave = 22.4,
    mid = (x0 + x1) / 2,
    half = (x1 - x0) / 2;
  const f = sides(S.transept),
    base = foot([x0, z0], [x1, z0], [x0, z1], [x1, z1]) - 0.6;
  const t = 0.55;
  const low = gable(out, [x0, x1, z0 + t, z1 - t], eave, ridge, 'z', tone.brown, { over: 0.35 });
  for (const name of ['east', 'west'])
    wall(
      out,
      f[name],
      base,
      low,
      [
        { x: 2.7, y: 17.4, w: 1.4, h: 3.6 },
        { x: f[name].len - 2.7, y: 17.4, w: 1.4, h: 3.6 },
      ],
      lod,
    );
  for (const name of ['south', 'north']) {
    const g = f[name],
      c = g.len / 2,
      out1 = name === 'south' ? z1 : z0,
      in1 = name === 'south' ? z1 - t : z0 + t;
    wall(
      out,
      g,
      base,
      low,
      [
        { x: c, y: 10.4, w: 3.2, h: 10.6 },
        { x: c, y: sill(3.6, [mid, out1]), w: 2.2, h: 4.6 },
        { x: c - 4.6, y: 10.6, w: 1.35, h: 5.4 },
        { x: c + 4.6, y: 10.6, w: 1.35, h: 5.4 },
        { x: c - 4.7, y: 17.2, w: 2.6, h: 4, blind: true },
        { x: c + 4.7, y: 17.2, w: 2.6, h: 4, blind: true },
      ],
      lod,
      tone.warm,
    );
    // Brick gable standing a little above the roof, with blind arches stepping up in it.
    const e = half + 0.35,
      rise = 0.55,
      p = (z) => [
        [mid - e, low, z],
        [mid + e, low, z],
        [mid + e, low + rise, z],
        [mid, ridge + rise + 0.1, z],
        [mid - e, low + rise, z],
      ];
    const A = p(out1),
      B = p(in1);
    convex(
      out,
      'brick',
      [
        A,
        B,
        [A[0], A[1], B[1], B[0]],
        [A[1], A[2], B[2], B[1]],
        [A[4], A[0], B[0], B[4]],
        { p: [A[2], A[3], B[3], B[2]], slot: 'roof', color: tone.brown },
        { p: [A[3], A[4], B[4], B[3]], slot: 'roof', color: tone.brown },
      ],
      tone.warm,
    );
    if (lod >= 1)
      for (const [u, y, w, h] of [
        [0, 22.9, 4.2, 5.7],
        [-3.9, 22.9, 2.6, 2.7],
        [3.9, 22.9, 2.6, 2.7],
      ])
        plate(out, 'brickTrim', g, contour({ x: c + u, y, w, h, k: 'point' }, 4), 0.05, tone.panel);
    if (lod >= 1)
      for (const u of [0.75, c - 2.45, c + 2.45, g.len - 0.75])
        buttress(out, g, u - 0.6, u + 0.6, 0.55, base, 19.3, 0.6, tone.copper);
    if (lod >= 2) {
      box(out, 'roof', [mid - 0.08, mid + 0.08, ridge + 0.5, ridge + 2.4, in1 - 0.08, in1 + 0.08], tone.brown);
      box(out, 'roof', [mid - 0.6, mid + 0.6, ridge + 1.6, ridge + 1.76, in1 - 0.07, in1 + 0.07], tone.brown);
    }
  }
  // Margrete spire over the crossing: dark drum, skirt with gilt stars, slender spire.
  const at = [18.2, -1.2];
  revolve(out, 'roof', at, [[28.5, 2.25], [34.6, 2.25]], 8, tone.brown, { phase: Math.PI / 8, base: lod > 0, cap: lod > 0 });
  if (lod >= 1)
    revolve(out, 'inset', at, [[34.6, 1.95], [36.4, 1.95]], 8, tone.louvre, { phase: Math.PI / 8, cap: false, base: false });
  if (lod >= 2)
    for (let i = 0; i < 8; i++) {
      const u = Math.PI / 8 + (i * Math.PI) / 4,
        x = at[0] + 2.1 * Math.cos(u),
        z = at[1] + 2.1 * Math.sin(u);
      box(out, 'roof', [x - 0.13, x + 0.13, 34.5, 36.6, z - 0.13, z + 0.13], tone.brown);
    }
  revolve(
    out,
    'roof',
    at,
    [
      [lod === 0 ? 34.6 : 36.3, 2.6],
      [38.6, 2],
      [51.4, 0.1],
    ],
    8,
    tone.spire,
    { phase: Math.PI / 8, base: lod > 0, cap: lod > 0 },
  );
  if (lod >= 2)
    for (let i = 0; i < 4; i++) {
      const u = (i * Math.PI) / 2 + Math.PI / 4,
        r = 2.2;
      revolve(
        out,
        'roof',
        [at[0] + r * Math.cos(u), at[1] + r * Math.sin(u)],
        [
          [37, 0.05],
          [37.55, 0.42],
          [38.1, 0.05],
        ],
        4,
        tone.gold,
        { phase: u },
      );
    }
  if (lod >= 1)
    revolve(
      out,
      'roof',
      at,
      [
        [51.3, 0.1],
        [51.8, 0.36],
        [52.4, 0.36],
        [52.8, 0.06],
        [55, 0.05],
      ],
      6,
      tone.gold,
    );
}

function choir(out, lod) {
  const { eave } = S;
  const [cx, cz] = [34, -1.2],
    r = 7.1;
  const low = gable(out, [24, cx, cz - r, cz + r], eave, S.cone, 'x', tone.brown, {
    over: 0.35,
    ends: { to: { slot: 'roof', color: tone.brown } },
  });
  const f = sides([25.9, cx, cz - r, cz + r]);
  for (const name of ['south', 'north'])
    wall(
      out,
      f[name],
      11,
      low,
      [
        { x: f[name].len * 0.3, y: 17.8, w: 1.25, h: 3.3 },
        { x: f[name].len * 0.75, y: 17.8, w: 1.25, h: 3.3 },
      ],
      lod,
    );
  // Half-round end: five windows between pilaster strips, a pale frieze and a cone.
  const n = lod === 0 ? 5 : 15,
    ring = (i, rad) => {
      const t = Math.PI / 2 - (i * Math.PI) / n;
      return [cx + rad * Math.cos(t), cz + rad * Math.sin(t)];
    };
  for (let i = 0; i < n; i++) {
    const g = wallFrame(ring(i, r), ring(i + 1, r));
    const open = lod === 1 && i % 3 === 1 ? [{ x: g.len / 2, y: 17.8, w: 1.2, h: 3.3 }] : [];
    wall(out, g, 11, low, open, Math.min(lod, 1));
    if (lod >= 1) plate(out, 'brickTrim', g, rect(0, g.len, 21.6, 22), 0.05, tone.stone);
    const p = ring(i, r + 0.35),
      q = ring(i + 1, r + 0.35);
    draw(out, 'roof', [site(p[0], low, p[1]), site(q[0], low, q[1]), site(cx, S.cone, cz)], up, tone.brown);
    const p1 = ring(i, r - 0.1),
      q1 = ring(i + 1, r - 0.1);
    draw(
      out,
      'roof',
      [site(p[0], low, p[1]), site(q[0], low, q[1]), site(q1[0], low, q1[1]), site(p1[0], low, p1[1])],
      [0, -1, 0],
      tone.deep,
    );
  }
  if (lod >= 2)
    for (let k = 0; k < 5; k++) {
      const t = Math.PI / 2 - ((k + 0.5) * Math.PI) / 5,
        dir = [Math.cos(t), Math.sin(t)],
        side = [Math.sin(t), -Math.cos(t)],
        o = r * Math.cos(Math.PI / n / 2) + 0.02,
        at = (u, v) => [cx + dir[0] * v + side[0] * u, cz + dir[1] * v + side[1] * u];
      // Window case: a shallow surround standing just clear of the curved wall.
      const g = wallFrame(at(-0.95, o + 0.24), at(0.95, o + 0.24));
      wall(out, g, 17.3, 21.5, [{ x: 0.95, y: 17.8, w: 1.25, h: 3.3, depth: 0.16 }], lod, tone.warm);
      for (const u of [-0.95, 0.95]) {
        const [m, q] = [at(u, o + 0.24), at(u, o - 0.4)];
        draw(
          out,
          'brick',
          [site(m[0], 17.3, m[1]), site(q[0], 17.3, q[1]), site(q[0], 21.5, q[1]), site(m[0], 21.5, m[1])],
          site(side[0] * u, 0, side[1] * u),
          tone.warm,
        );
      }
      const lid = (y, s) =>
        draw(
          out,
          'brick',
          [at(-0.95, o + 0.24), at(0.95, o + 0.24), at(0.95, o - 0.4), at(-0.95, o - 0.4)].map((v) => site(v[0], y, v[1])),
          [0, s, 0],
          tone.stone,
        );
      lid(21.5, 1);
      lid(17.3, -1);
    }
  if (lod >= 2) {
    box(out, 'roof', [cx - 0.08, cx + 0.08, S.cone - 0.3, S.cone + 2.1, cz - 0.08, cz + 0.08], tone.brown);
    box(out, 'roof', [cx - 0.07, cx + 0.07, S.cone + 1.2, S.cone + 1.36, cz - 0.7, cz + 0.7], tone.brown);
  }
}

/** Two-storey ambulatory: five bays of three tall windows over one, between six buttresses. */
function ambulatory(out, lod) {
  const [cx, cz] = [33.8, -1.05],
    R = 12.65,
    top = 14.8,
    high = 17.1;
  const n = lod === 0 ? 7 : 15;
  const ring = (i, rad) => {
    const t = Math.PI / 2 - (i * Math.PI) / n;
    return [cx + rad * Math.cos(t), cz + rad * Math.sin(t)];
  };
  const west = 25.6;
  const outline = [[west, cz + R], ...Array.from({ length: n + 1 }, (_, i) => ring(i, R)), [west, cz - R]];
  const wide = (v) => {
    const s = v[0] <= cx ? [0, Math.sign(v[1] - cz)] : [(v[0] - cx) / R, (v[1] - cz) / R];
    return [v[0] + s[0] * 0.35, v[1] + s[1] * 0.35];
  };
  const inner = (v) => (v[0] <= cx ? [v[0], cz + Math.sign(v[1] - cz) * 7] : [cx + ((v[0] - cx) / R) * 7, cz + ((v[1] - cz) / R) * 7]);
  for (let i = 1; i < outline.length; i++) {
    const p = outline[i - 1],
      q = outline[i],
      f = wallFrame(p, q),
      arc = i > 1 && i < outline.length - 1;
    const o = [];
    if (arc && lod >= 1) {
      const place = (i - 2) % 3;
      if (place === 1) {
        o.push({ x: f.len / 2, y: 8.7, w: 1.55, h: 5.2 });
        o.push({ x: f.len / 2, y: sill(2.2, p, q), w: 1.7, h: 5 });
      } else o.push({ x: f.len * (place === 0 ? 0.68 : 0.32), y: 8.7, w: 1.05, h: 3.8 });
    } else if (lod >= 1) o.push({ x: f.len * 0.4, y: 8.7, w: 1.3, h: 4 });
    wall(out, f, foot(p, q), top - 0.05, o, lod, i % 2 ? tone.warm : tone.brick);
    if (lod >= 1) plate(out, 'brickTrim', f, rect(0, f.len, 14.15, 14.5), 0.05, tone.darkBrick);
    const [a, b, c, e] = [wide(p), wide(q), inner(q), inner(p)];
    draw(out, 'roof', [site(a[0], top - 0.1, a[1]), site(b[0], top - 0.1, b[1]), site(c[0], high, c[1]), site(e[0], high, e[1])], up, tone.lead);
    if (lod === 0) continue;
    const eave = wallFrame(a, b);
    draw(out, 'roof', [eave.p(0, top - 0.32), eave.p(eave.len, top - 0.32), eave.p(eave.len, top - 0.1), eave.p(0, top - 0.1)], eave.n, tone.brown);
    draw(out, 'roof', [site(a[0], top - 0.32, a[1]), site(b[0], top - 0.32, b[1]), site(q[0], top - 0.32, q[1]), site(p[0], top - 0.32, p[1])], [0, -1, 0], tone.deep);
  }
  for (const deg of S.ambulatoryButtresses) {
    const t = (deg * Math.PI) / 180,
      dir = [Math.cos(t), Math.sin(t)],
      side = [Math.sin(t), -Math.cos(t)],
      r = R - 0.12,
      at = (u) => [cx + dir[0] * r + side[0] * u, cz + dir[1] * r + side[1] * u];
    const f = wallFrame(at(-1.35), at(1.35));
    buttress(out, f, 0, 2.7, 2.1, foot(at(-1.35), at(1.35), [cx + dir[0] * (r + 2.2), cz + dir[1] * (r + 2.2)]), 12, 1.4, tone.lead, lod > 0);
  }
}

/** Aisles and the chapels merged with them, under one lean-to roof on each side of the nave. */
function aisles(out, lod) {
  const at = (high, zh, zl, low) => (z) => mix(high, low, (z - zh) / (zl - zh));
  const south = at(16.6, 6.4, 19.2, 11);
  const north = at(16.9, -8.1, -21.35, 7.5);
  const strip = (x0, x1, zh, zl, y, windows, ends) => {
    const wallTop = leanTo(out, x0, x1, zh, zl, y(zh), y(zl), tone.lead);
    const s = Math.sign(zl - zh);
    const f = s > 0 ? wallFrame([x0, zl], [x1, zl]) : wallFrame([x1, zl], [x0, zl]);
    wall(out, f, foot([x0, zl], [x1, zl]), wallTop, windows(f), lod, tone.warm);
    for (const [x, open] of ends) {
      const g = x === x0 ? wallFrame([x, Math.min(zh, zl)], [x, Math.max(zh, zl)]) : wallFrame([x, Math.max(zh, zl)], [x, Math.min(zh, zl)]);
      const h = (p) => y(p[1]) - 0.12;
      wall(out, g, foot(g.a, g.b), [h(g.a), h(g.b)], open?.(g) ?? [], lod, tone.brick);
    }
  };
  // Porch and chapel beside the south tower.
  strip(-36.4, -28.4, 6.4, 19.2, south, (f) => [{ x: f.len * 0.55, y: 5.4, w: 1.5, h: 0, k: 'disc' }, { x: f.len * 0.85, y: sill(0.6, [-30, 19.2]) - 1, w: 1.3, h: 2.4, color: tone.door, plain: true }], [
    [-36.4, (g) => [{ x: g.len - 1.6, y: 6.6, w: 1.4, h: 3.4 }, { x: g.len - 3.9, y: 6.6, w: 1.4, h: 4, blind: true, color: tone.pale }, { x: g.len - 1.7, y: sill(1.5, [-36.4, 18]), w: 1.4, h: 2.7 }]],
    [-28.4],
  ]);
  strip(-28.6, 9.8, 6.4, 12.9, at(16.6, 6.4, 12.9, 13.8), (f) => [{ x: f.len * 0.88, y: 9, w: 1.4, h: 3.6 }], [[9.8]]);
  // North side: merged chapels west of the royal chapel, the bare aisle east of it.
  strip(-38.2, -12.3, -8.1, -21.35, north, (f) => [0.13, 0.3, 0.47].map((u) => ({ x: f.len * u, y: 0, w: 1.9, h: 4.9, k: 'point' })), [[-38.2], [-12.3]]);
  strip(-12.6, 9.8, -8.1, -15.1, at(16.9, -8.1, -15.1, 12), (f) => [{ x: 3.2, y: 4, w: 1.6, h: 4.6, k: 'point' }], [[9.8]]);
}

/** Chapel of the Magi: two storeys under a pair of ridges, with two stepped gables to the south. */
function magiChapel(out, lod) {
  const [x0, x1, z0, z1] = [-28.7, -12.5, 11.8, 24.15],
    eave = 16.6,
    peak = 20.7,
    mid = (x0 + x1) / 2,
    f = sides([x0, x1, z0, z1]);
  const t = 0.6;
  let low;
  for (const [a, b] of [
    [x0, mid],
    [mid, x1],
  ])
    low = gable(out, [a, b, z0 + 0.4, z1 - t], eave, peak, 'z', tone.lead, { over: 0.001 });
  const y = sill(3.9, [x0, z1], [x1, z1]);
  const top = low;
  wall(
    out,
    f.south,
    foot([x0, z1], [x1, z1]),
    top,
    [-1, 1].flatMap((s) => {
      const c = f.south.len / 2 + s * 4;
      return [
        { x: c, y, w: 2.4, h: 5.8, k: 'point' },
        { x: c, y: 11.3, w: 1.75, h: 4.3 },
        { x: c - 2.1, y: 11.3, w: 1.05, h: 4, blind: true },
        { x: c + 2.1, y: 11.3, w: 1.05, h: 4, blind: true },
      ];
    }),
    lod,
    tone.warm,
  );
  wall(
    out,
    f.west,
    foot([x0, z0], [x0, z1]),
    top,
    [
      { x: f.west.len - 2.5, y, w: 2.3, h: 5.6, k: 'point' },
      { x: f.west.len - 2.5, y: 11.3, w: 1.9, h: 4.3, blind: true },
      { x: f.west.len - 4.6, y: 11.3, w: 0.95, h: 3.9, blind: true },
    ],
    lod,
  );
  wall(out, f.east, foot([x1, z0], [x1, z1]), top, [], lod);
  wall(out, f.north, 6, top, [], lod);
  if (lod >= 1)
    for (const h of [y - 0.4, 10.8, top - 0.15])
      for (const g of [f.south, f.west])
        buttress(out, g, 0, g.len, 0.12, h - 0.16, h + 0.1, 0.06, tone.darkBrick);
  const bay = f.south.len / 2,
    half = [17.7, 19.4, 21, 21.8, 21, 19.4, 17.7];
  for (const start of [0, bay]) {
    const w = bay / half.length;
    stepped(out, f.south, t, top, half.map((h, i) => [start + i * w, start + (i + 1) * w, h]), lod, tone.pale, true);
    if (lod >= 2)
      half.forEach((h, i) => {
        plate(out, 'brickTrim', f.south, contour({ x: start + (i + 0.5) * w, y: 17, w: 0.52, h: h - 17.45, k: 'round' }, 4), 0.05, tone.darkBrick);
      });
  }
  if (lod === 0) return;
  // The same steps, plain, where the roofs end against the aisle.
  for (const start of [0, bay])
    stepped(
      out,
      f.north,
      0.4,
      top,
      [17.3, 18.8, 20.3, 21.4, 20.3, 18.8, 17.3].map((h, i) => [start + (i * bay) / 7, start + ((i + 1) * bay) / 7, h]),
      0,
      tone.darkBrick,
    );
}

/** Chapel of Frederik V: a plain brick cross with half-round windows under a low copper dome. */
function domedChapel(out, lod) {
  const c = [-1.4, 29.2],
    cornice = 16.7,
    armX = [-10.65, 7.75, 23.05, 35.05],
    armZ = [-7.7, 5, 20.8, 37.7];
  const cross = [
    [armX[0], armX[3]],
    [armZ[0], armX[3]],
    [armZ[0], armZ[3]],
    [armZ[1], armZ[3]],
    [armZ[1], armX[3]],
    [armX[1], armX[3]],
    [armX[1], armX[2]],
    [armZ[1], armX[2]],
    [armZ[1], armZ[2]],
    [armZ[0], armZ[2]],
    [armZ[0], armX[2]],
    [armX[0], armX[2]],
  ];
  const base = foot(...cross);
  for (let i = 0; i < cross.length; i++) {
    const p = cross[i],
      q = cross[(i + 1) % cross.length],
      f = wallFrame(p, q);
    const open = [];
    if ([2, 5, 11].includes(i)) open.push({ x: f.len / 2, y: 10.7, w: 4.6, h: 2.2, k: 'lunette' });
    wall(out, f, base, cornice, open, lod, tone.warm);
    if (lod >= 1 && open.length) plate(out, 'ground', f, rect(f.len / 2 - 2.8, f.len / 2 + 2.8, 10.25, 10.6), 0.1, tone.stone);
  }
  // Overhanging cornice and the shallow roof from its cross-shaped edge up to the round dome.
  const grow = (o) =>
    cross.map(([x, z]) => [x + (x < c[0] ? -o : o), z + (z < c[1] ? -o : o)]);
  const eaves = grow(0.75),
    inner = grow(-0.1);
  for (let i = 0; i < 12; i++) {
    const j = (i + 1) % 12,
      f = wallFrame(eaves[i], eaves[j]);
    draw(out, 'brickTrim', [f.p(0, cornice - 0.5), f.p(f.len, cornice - 0.5), f.p(f.len, cornice + 0.12), f.p(0, cornice + 0.12)], f.n, tone.deep);
    if (lod === 0) continue;
    draw(
      out,
      'brickTrim',
      [eaves[i], eaves[j], inner[j], inner[i]].map((v) => site(v[0], cornice - 0.5, v[1])),
      [0, -1, 0],
      tone.deep,
    );
  }
  const r = 5.35,
    foot0 = 18.8,
    n = [8, 12, 24, 32][lod];
  flare(out, c, eaves, cornice + 0.12, r, foot0, n, tone.patina);
  const rows = Array.from({ length: [3, 5, 7, 9][lod] }, (_, i) => {
    const t = (i / [2, 4, 6, 8][lod]) * (Math.PI / 2) * 0.86;
    return [19.3 + 5.75 * Math.sin(t), r * Math.cos(t)];
  });
  revolve(out, 'roof', c, [[foot0 - 0.1, r], ...rows], n, tone.bronze, { base: false });
  const [ty, tr] = rows.at(-1);
  if (lod >= 1)
    revolve(out, 'roof', c, [[ty - 0.2, tr * 0.9], [ty + 0.6, tr * 0.9], [ty + 0.62, tr], [ty + 0.8, tr]], lod < 2 ? 8 : 16, tone.brown);
  // Vestibule that joins the domed room to the aisle.
  const v = [-12.4, 12.6, 12.85, 23.15],
    g = sides(v),
    e = 10.4,
    ridge = 14.4,
    [x0, x1, z0, z1] = v,
    o = 0.55;
  const lo = (x, z) => [x, e - 0.1, z],
    m = (z0 + z1) / 2,
    hi = [
      [x0, ridge, m],
      [x1 - 5, ridge, m],
    ],
    k = [lo(x0, z0 - o), lo(x1 + o, z0 - o), lo(x1 + o, z1 + o), lo(x0, z1 + o)];
  convex(
    out,
    'roof',
    [
      [k[3], k[2], hi[1], hi[0]],
      [k[1], k[0], hi[0], hi[1]],
      [k[1], k[2], hi[1]],
      [k[0], k[3], hi[0]],
      { p: k, color: tone.deep },
    ],
    tone.copper,
  );
  wall(out, g.south, foot([x0, z1], [x1, z1]), e, [{ x: g.south.len - 2.7, y: 6.6, w: 3, h: 1.6, k: 'lunette' }], lod, tone.warm);
  wall(out, g.east, foot([x1, z0], [x1, z1]), e, [{ x: g.east.len / 2, y: 6.6, w: 3.2, h: 1.7, k: 'lunette' }], lod, tone.warm);
  wall(out, g.north, 6, e, [], lod);
}

/** Low chapter-house wing between the transept and the street to the south. */
function southeastWing(out, lod) {
  const r = [19.75, 28.55, 9.5, 30.6],
    f = sides(r),
    eave = 8.9,
    peak = 13.2,
    t = 0.5;
  const low = gable(out, [r[0], r[1], r[2], r[3] - t], eave, peak, 'z', tone.lead, { over: 0.35 });
  wall(out, f.east, foot([28.55, 12], [28.55, 30.6]), low, [
    { x: 3.2, y: 6.2, w: 0.9, h: 1.6 },
    { x: 11.5, y: sill(3, [28.55, 20]), w: 2.2, h: 2.9, k: 'point' },
    { x: 15.6, y: 6.2, w: 0.8, h: 1.5 },
    { x: 18.6, y: sill(3, [28.55, 13]), w: 1, h: 2.8 },
  ], lod, tone.warm);
  wall(out, f.west, foot([19.75, 12], [19.75, 30.6]), low, [], lod);
  wall(out, f.south, foot([19.75, 30.6], [28.55, 30.6]), low, [
    { x: f.south.len / 2, y: sill(4, [24, 30.6]), w: 1.3, h: 3, k: 'point' },
  ], lod, tone.warm);
  const steps = [10.2, 11.7, 13.1, 14.4, 13.1, 11.7, 10.2],
    w = f.south.len / steps.length;
  stepped(out, f.south, t, low, steps.map((h, i) => [i * w, (i + 1) * w, h]), lod, tone.lead);
  if (lod === 0) return;
  // Lean-to on its west side.
  const q = [16.2, 19.9, 12, 25.5],
    g = sides(q);
  convex(out, 'roof', [
    [[q[0] - 0.3, 6.3, q[2]], [q[0] - 0.3, 6.3, q[3] - 0.4], [q[1], 9.6, q[3] - 0.4], [q[1], 9.6, q[2]]],
    { p: [[q[0] - 0.3, 6, q[2]], [q[0] - 0.3, 6, q[3] - 0.4], [q[1], 9.3, q[3] - 0.4], [q[1], 9.3, q[2]]], color: tone.deep },
    [[q[0] - 0.3, 6, q[2]], [q[0] - 0.3, 6, q[3] - 0.4], [q[0] - 0.3, 6.3, q[3] - 0.4], [q[0] - 0.3, 6.3, q[2]]],
    [[q[0] - 0.3, 6, q[3] - 0.4], [q[1], 9.3, q[3] - 0.4], [q[1], 9.6, q[3] - 0.4], [q[0] - 0.3, 6.3, q[3] - 0.4]],
  ], tone.lead);
  wall(out, g.west, foot([16.2, 12], [16.2, 25.5]), 6.3, [], lod);
  wall(out, g.south, foot([16.2, 25.5], [19.9, 25.5]), 6.4, [{ x: 1.9, y: sill(3.2, [18, 25.5]), w: 0.9, h: 2.2, k: 'point' }], lod, tone.warm);
  stepped(out, g.south, 0.4, 6.4, [[0, 0.9, 7.3], [0.9, 1.85, 8.3], [1.85, 2.8, 9.3], [2.8, 3.7, 10.3]], lod, tone.lead);
}

/** The banded royal chapel on the north side, with its scrolled Renaissance gable. */
function royalChapel(out, lod) {
  const r = [-12.5, 3.4, -31.4, -15],
    f = sides(r),
    eave = S.royalEave,
    peak = S.royalRidge,
    t = 0.6;
  const low = gable(out, [r[0], r[1], r[2] + t, r[3] + 6], eave, peak, 'z', tone.copper, { over: 0.4 });
  const base = foot([-12.5, -31.4], [3.4, -31.4], [3.4, -15]);
  // The west side shows one window beside the aisle chapels; the other two fronts have two bays.
  const windows = (g) =>
    (g === f.west ? [6.9] : g === f.east ? [g.len * 0.3, g.len * 0.72] : [g.len * 0.29, g.len * 0.71]).map((x) => ({
      x,
      y: 2.3,
      w: g === f.north ? 2.1 : 2.7,
      h: 6,
      k: 'point',
    }));
  wall(out, f.east, base, low, windows(f.east), lod, tone.warm);
  wall(out, f.west, base, low, windows(f.west), lod);
  wall(out, f.north, base, low, windows(f.north), lod, tone.warm);
  if (lod >= 1)
    for (const g of [f.east, f.west, f.north])
      for (const y of lod === 1 ? [-0.2, eave - 1.6] : [-0.2, 3, 5.2, 7.4, 9.6, eave - 1.6]) {
        // Sandstone bands stop at the windows they meet.
        const cuts = windows(g)
          .filter((o) => y > o.y - 0.5 && y < o.y + o.h + 0.2)
          .flatMap((o) => [o.x - o.w / 2 - 0.25, o.x + o.w / 2 + 0.25]);
        const marks = [0, ...cuts, g.len];
        for (let i = 0; i < marks.length; i += 2)
          plate(out, 'ground', g, rect(marks[i], marks[i + 1], y, y + 0.32), 0.05, tone.stone);
      }
  // Scrolled gable: a stepped slab with rounded shoulders and small obelisks.
  const c = f.north.len / 2;
  const profile = [
    [c, low],
    [7.5, eave + 1.8],
    [6.1, eave + 2.4],
    [5.7, eave + 4.6],
    [4.2, eave + 5.2],
    [3.8, eave + 7.2],
    [2.3, eave + 7.8],
    [1.9, peak + 0.4],
    [0, peak + 1.6],
  ];
  const outline = [...profile.map(([u, y]) => [c + u, y]), ...profile.slice(0, -1).toReversed().map(([u, y]) => [c - u, y])];
  const ring = outline.map(([u, y]) => [u, y]);
  area(out, 'brick', ring, (u, y) => f.north.p(u, y), f.north.n, tone.warm);
  area(out, 'brick', ring, (u, y) => f.north.p(u, y, -t), f.north.n.map((v) => -v), tone.brick);
  for (let i = 0; i < ring.length - 1; i++) {
    const [u, v] = [ring[i], ring[i + 1]];
    const n = [v[1] - u[1], -(v[0] - u[0])],
      at = f.north.p(0, 0),
      ax = f.north.p(1, 0).map((k, j) => k - at[j]);
    draw(
      out,
      'ground',
      [f.north.p(...u), f.north.p(...v), f.north.p(...v, -t), f.north.p(...u, -t)],
      [ax[0] * n[0], n[1], ax[2] * n[0]],
      tone.stone,
    );
  }
  if (lod >= 1)
    for (const [y, u] of [
      [eave + 1.4, 7.2],
      [eave + 4.2, 5.5],
      [eave + 6.8, 3.6],
    ])
      plate(out, 'ground', f.north, rect(c - u, c + u, y, y + 0.35), 0.06, tone.stone);
  if (lod >= 2) {
    wallPanel(out, f.north, c, eave + 2.2, 1.5, 1.8);
    for (const [u, y] of [
      [7.1, eave + 1.9],
      [-7.1, eave + 1.9],
      [5.2, eave + 4.7],
      [-5.2, eave + 4.7],
      [3.2, eave + 7.3],
      [-3.2, eave + 7.3],
      [0, peak + 1.6],
    ])
      revolve(
        out,
        'ground',
        inverse(f.north.p(c + u, 0, -t / 2).filter((_, i) => i !== 1)),
        [
          [y - 0.2, 0.26],
          [y + 0.4, 0.26],
          [y + 1.7, 0.05],
        ],
        4,
        tone.stone,
      );
  }
}
const wallPanel = (out, f, x, y, w, h) =>
  plate(out, 'inset', f, contour({ x, y, w, h }, 4), 0.05, tone.glazing);

/** Chapel of Christian IX: a small cross of gables with a round drum and a high dome. */
function northDome(out, lod) {
  const c = [-33.4, -26.9],
    D = S.northDomeGround;
  const long = [-40.6, -26.3, -31.4, -22.5],
    deep = [-38.2, -28.5, -33.9, -20.8],
    eave = D + 7.5,
    peak = D + 12.6;
  const base = foot([-40.6, -31.4], [-38.2, -33.9], [-28.5, -33.9], [-26.3, -31.4], [-40.6, -22.5]);
  const arch = (g) => [
    { x: g.len / 2, y: D + 0.5, w: 1.3, h: 0.8, k: 'lunette' },
    { x: g.len / 2, y: D + 2, w: 1.2, h: 4.8, blind: true },
    { x: g.len / 2 - 2.4, y: D + 2.4, w: 0.95, h: 3.6, blind: true },
    { x: g.len / 2 + 2.4, y: D + 2.4, w: 0.95, h: 3.6, blind: true },
  ];
  const lowX = gable(out, long, eave, peak, 'x', tone.brown, { over: 0.25 }),
    lowZ = gable(out, deep, eave, peak, 'z', tone.brown, { over: 0.25 });
  const fx = sides(long),
    fz = sides(deep);
  for (const g of [fx.west, fx.east]) wall(out, g, base, lowX, arch(g), lod, tone.warm);
  for (const g of [fx.south, fx.north]) wall(out, g, base, lowX, [], lod);
  wall(out, fz.north, base, lowZ, arch(fz.north), lod, tone.warm);
  for (const g of [fz.east, fz.west]) wall(out, g, base, lowZ, [], lod);
  const corner = [-39.35, -27.35, -32.5, -21.3],
    fc = sides(corner);
  if (lod >= 1) for (const g of Object.values(fc)) wall(out, g, base, eave - 0.35, [], 0);
  convex(out, 'roof', [
    ...[
      [[0, 2], [1, 2]],
      [[1, 2], [1, 3]],
      [[1, 3], [0, 3]],
      [[0, 3], [0, 2]],
    ].map(([p, q]) => [
      [corner[p[0]] + (p[0] ? 0.2 : -0.2), eave - 0.4, corner[p[1]] + (p[1] === 3 ? 0.2 : -0.2)],
      [corner[q[0]] + (q[0] ? 0.2 : -0.2), eave - 0.4, corner[q[1]] + (q[1] === 3 ? 0.2 : -0.2)],
      [c[0], peak, c[1]],
    ]),
    { p: [[0, 2], [1, 2], [1, 3], [0, 3]].map((p) => [corner[p[0]] + (p[0] ? 0.2 : -0.2), eave - 0.4, corner[p[1]] + (p[1] === 3 ? 0.2 : -0.2)]), color: tone.deep },
  ], tone.brown);
  const n = [8, 16, 24, 32][lod],
    r = 5.1;
  revolve(out, 'brick', c, [[D + 8.5, r], [D + 15.4, r]], n, tone.warm, { phase: Math.PI / 8 - Math.PI / n, cap: false, base: false });
  if (lod >= 1)
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4 + Math.PI / 8,
        k = r * Math.cos(Math.PI / n) + 0.01,
        m = [c[0] + k * Math.cos(t), c[1] + k * Math.sin(t)],
        s = [Math.sin(t) * 0.45, -Math.cos(t) * 0.45];
      const g = wallFrame([m[0] - s[0], m[1] - s[1]], [m[0] + s[0], m[1] + s[1]]);
      plate(out, 'inset', g, contour({ x: 0.45, y: D + 12.2, w: 0.85, h: 2.1 }, 4), 0.03, tone.glazing);
    }
  // Dome with an upright foot, a round shoulder and a drawn-out point.
  const rows = [
    [15.2, 5.6],
    [16.1, 5.75],
    [17.3, 5.65],
    [19.4, 5.05],
    [21.6, 3.95],
    [23.4, 2.6],
    [24.5, 1.55],
    [25.4, 0.75],
    [26.2, 0.3],
    [27.2, 0.05],
  ].filter((_, i) => lod >= 2 || (lod === 1 ? [0, 2, 4, 6, 9] : [0, 2, 5, 9]).includes(i));
  revolve(out, 'roof', c, rows.map(([y, w]) => [D + y, w]), n, tone.bronze, { base: lod > 0 });
}

/** Oluf Mortensen's porch on the north side of the choir, with its stepped gable. */
function northPorch(out, lod) {
  const r = [23.5, 30.4, -20, -12.6],
    f = sides(r),
    eave = S.porchEave,
    peak = eave + 4.8,
    t = 0.45;
  const low = gable(out, [r[0], r[1], r[2] + t, r[3]], eave, peak, 'z', tone.lead, { over: 0.3 });
  const base = foot([23.5, -20], [30.4, -20], [30.4, -14]);
  for (const g of [f.east, f.west]) wall(out, g, base, low, [], lod);
  const floor = grade(27, -20) + 0.05;
  wall(out, f.north, base, low, [
    { x: f.north.len / 2, y: floor, w: 2.4, h: 4.2, k: 'point', color: tone.door, plain: true, depth: 0.5 },
  ], lod, tone.warm);
  const steps = [eave + 1.3, eave + 3, eave + 4.6, eave + 6, eave + 4.6, eave + 3, eave + 1.3],
    w = f.north.len / steps.length;
  stepped(out, f.north, t, low, steps.map((h, i) => [i * w, (i + 1) * w, h]), lod, tone.darkBrick);
  if (lod >= 2)
    for (let i = 1; i < 6; i++)
      plate(out, 'brickTrim', f.north, contour({ x: (i + 0.5) * w, y: eave + 0.5, w: 0.5, h: steps[i] - eave - 1, k: 'point' }, 4), 0.05, tone.deep);
}

/** Memorial of Frederik IX: an open octagon of pierced brickwork, 4 m high. */
function memorialWall(out, lod) {
  const p = memorial.map(inverse),
    y = Math.max(...p.map(([x, z]) => grade(x, z))) + 4,
    base = foot(...p);
  const turn = p.reduce((s, q, i) => {
    const r = p[(i + 1) % p.length];
    return s + q[0] * r[1] - q[1] * r[0];
  }, 0);
  const ring = turn > 0 ? p.toReversed() : p;
  const c = ring.reduce((s, q) => [s[0] + q[0] / ring.length, s[1] + q[1] / ring.length], [0, 0]);
  if (lod === 0) {
    area(out, 'brick', ring, (x, z) => site(x, y, z), up, tone.deep);
    ring.forEach((q, i) => {
      const f = wallFrame(q, ring[(i + 1) % ring.length]);
      plate(out, 'brick', f, rect(0, f.len, base, y), 0, tone.warm);
    });
    return;
  }
  const inner = ring.map(([x, z]) => {
    const l = Math.hypot(x - c[0], z - c[1]);
    return [c[0] + ((x - c[0]) * (l - 0.42)) / l, c[1] + ((z - c[1]) * (l - 0.42)) / l];
  });
  const gate = ring.reduce(
    (best, q, i) => {
      const r = ring[(i + 1) % ring.length],
        m = q[1] + r[1];
      return m > best[1] ? [i, m] : best;
    },
    [0, Number.NEGATIVE_INFINITY],
  )[0];
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    if (i === gate) continue;
    const f = wallFrame(ring[i], ring[j]),
      g = wallFrame(inner[j], inner[i]);
    plate(out, 'brick', f, rect(0, f.len, base, y), 0, tone.warm);
    plate(out, 'brick', g, rect(0, g.len, base, y), 0, tone.warm);
    draw(
      out,
      'brickTrim',
      [ring[i], ring[j], inner[j], inner[i]].map((v) => site(v[0], y, v[1])),
      up,
      tone.patina,
    );
    if (lod >= 1)
      for (const h of [f, g]) {
        if (lod === 1) {
          plate(out, 'brickTrim', h, rect(h.len * 0.15, h.len * 0.85, y - 2.6, y - 0.4), 0.05, tone.panel);
          continue;
        }
        // Slanting slots in the pierced panels.
        const count = Math.floor((h.len - 1.3) / 0.36);
        for (const low of [y - 3, y - 1.6])
          for (let k = 0; k < count; k++) {
            const u = 0.25 + k * 0.36;
            plate(
              out,
              'brickTrim',
              h,
              [
                [u, low],
                [u + 0.16, low],
                [u + 0.96, low + 1.15],
                [u + 0.8, low + 1.15],
              ],
              0.05,
              tone.deep,
            );
          }
      }
  }
  // Jambs beside the entrance.
  for (const i of [gate, (gate + 1) % ring.length]) {
    const dir = i === gate ? 1 : -1,
      j = (gate + 1) % ring.length;
    draw(
      out,
      'brick',
      [site(ring[i][0], base, ring[i][1]), site(inner[i][0], base, inner[i][1]), site(inner[i][0], y, inner[i][1]), site(ring[i][0], y, ring[i][1])],
      site((ring[j][0] - ring[gate][0]) * dir, 0, (ring[j][1] - ring[gate][1]) * dir),
      tone.brick,
    );
  }
}
function build(out, lod) {
  nave(out, lod);
  aisles(out, lod);
  westFront(out, lod);
  towers(out, lod);
  transept(out, lod);
  choir(out, lod);
  ambulatory(out, lod);
  magiChapel(out, lod);
  domedChapel(out, lod);
  southeastWing(out, lod);
  royalChapel(out, lod);
  northDome(out, lod);
  northPorch(out, lod);
  memorialWall(out, lod);
}
export const cathedralSkyline = (out) => build(out, 0);
export const cathedralDistrict = (out) => build(out, 1);
export const cathedralStreet = (out) => build(out, 2);
export const cathedralCloseup = (out) => build(out, 3);
const camera = site(-104, 66, 104),
  lookAt = site(-4, 24, 3),
  recipe = 'roskilde-cathedral-model.mjs';
export const cathedralModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs', 'polygon-triangulation.mjs'],
  surfaces,
  build: cathedralCloseup,
  category: 'landmark',
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Roskilde Cathedral’s brick nave between two west towers with flared spires, the slender Margrete spire over the crossing, a two-storey ambulatory around the apse, and royal chapels with stepped, scrolled and domed roofs.',
  camera,
  lookAt,
  sunDirection: site(-19, 30, 28),
  portableGroundY: -2.0,
  mediumFiContext: {
    scale: 0.93,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  buildingCutout: {
    outline: outer,
    minimumCoverage: 0.86,
    basis: 'Named OSM cathedral and attached chapel outline.',
  },
  embeddedCanonicalGraphs: [
    'brick',
    'brick_longformat',
    'stone_limestone',
    'metal_standing_seam',
  ],
  qaCameras: [
    { name: 'rounded-east-apse-and-transept', position: site(84, 26, 52), lookAt: site(22, 16, 2) },
    {
      name: 'west-tower-pair-and-royal-entrance',
      position: site(-128, 10, -14),
      lookAt: site(-44, 34, -1),
    },
    {
      name: 'brick-chapels-and-margrete-spire',
      position: site(-24, 34, 108),
      lookAt: site(-8, 17, 12),
    },
    {
      name: 'north-dome-and-royal-chapel',
      position: site(-84, 40, -88),
      lookAt: site(-18, 14, -12),
    },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: `cathedral-${reviewLod}`,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'cathedralSkyline',
    errorMeters: 0.96,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'cathedralDistrict', 0.42],
        ['street', 'cathedralStreet', 0.18],
        ['closeup', 'cathedralCloseup', 0.071],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under the repository license. The OpenStreetMap outlines and building parts are ODbL. Heights and appearance were read from openly licensed photographs, listed with their authors in reference-rights/open-review.md; none is embedded.',
};
