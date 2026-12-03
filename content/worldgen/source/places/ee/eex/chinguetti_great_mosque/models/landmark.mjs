import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  dressed: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.97 },
  clay: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  earthRoof: { slot: 'roof', graph: 'earth_adobe', roughness: 0.98 },
  poles: { slot: 'trim', graph: 'wood_log', roughness: 0.97 },
  timber: { slot: 'door', graph: 'wood_plain', roughness: 0.96 },
  finial: { slot: 'trim', graph: 'plaster_lime', roughness: 0.94 },
};
const { axis, front, outline, shape, grade } = site;
const { tower, doors, stair, roofY } = shape;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const rect = (u, v, a, b) =>
  outwardRing(
    [
      [u - a, v - b],
      [u + a, v - b],
      [u + a, v + b],
      [u - a, v + b],
    ].map(xz),
  );
const dot = ([x, z], [u, v]) => x * u + z * v;
const uv = ([x, , z]) => [dot([x, z], axis), dot([x, z], front)];
const mix = (a, b, t) => a + (b - a) * t;
const blend = (c, s) => c.map((x) => Math.max(0, Math.min(1, x + s)));
const rust = rgb('a66b4b'),
  rouge = rgb('a77a59'),
  clay = rgb('daa56e'),
  sand = rgb('dfbb89');
const buff = rgb('ccaa7b'),
  ochre = rgb('c58c59'),
  deep = rgb('684833'),
  wood = rgb('4d3b2a'),
  ivory = rgb('ebe0c4');
const wall = (out, slot, F, a, b, lo, hi, d, c) =>
  quad4(out, slot, F.P(a, lo, d), F.P(b, lo, d), F.P(b, hi, d), F.P(a, hi, d), c);
const box = (out, slot, F, a, b, lo, hi, d, e, c) => fbox(out, slot, F, a, b, lo, hi, d, e, c);
function opening(out, tier, F, door, c) {
  const { half, spring, rise, threshold } = door;
  const steps = tier < 1 ? 5 : tier === 1 ? 8 : 12;
  const xz = roundArch(half, steps).map(([x, y]) => [x + c, spring + (y * rise) / half]);
  const lintel = roofY - 0.09;
  const depth = 0.45;
  const layer = (a, b, d, back) => {
    const [u, y] = a,
      [v, h] = b;
    const q = [F.P(u, y, d), F.P(v, h, d), F.P(v, lintel, d), F.P(u, lintel, d)];
    quad4(out, 'clay', ...(back ? q.toReversed() : q), blend(clay, back ? -0.21 : 0.024));
  };
  for (let j = 0; j < xz.length - 1; j++) {
    const a = xz[j],
      b = xz[j + 1];
    layer(a, b, 0, false);
    if (tier) layer(a, b, -depth, true);
  }
  const arch = [[c - half, threshold - 0.23], ...xz, [c + half, threshold - 0.23]];
  for (let j = 0; j < arch.length - 1; j++) {
    const [u, y] = arch[j],
      [v, h] = arch[j + 1];
    quad4(
      out,
      'clay',
      F.P(u, y, -depth),
      F.P(v, h, -depth),
      F.P(v, h, 0),
      F.P(u, y, 0),
      blend(ochre, -0.09),
    );
  }
  if (tier > 1) {
    for (const s of [-1, 1]) {
      const u = c + s * half;
      const a = Math.min(u, u + s * 0.085),
        b = Math.max(u, u + s * 0.085);
      wall(out, 'dressed', F, a, b, threshold - 0.06, spring - 0.16, 0.024, blend(sand, -0.028));
    }
  }
}

function prayerHall(out, tier) {
  const rim = outwardRing(outline),
    base = -1.54;
  for (let i = 0; i < rim.length; i++) {
    const F = wallFace(rim[i], rim[(i + 1) % rim.length]);
    const [u0, v0] = uv(F.P(0, 0)),
      [u1, v1] = uv(F.P(F.length, 0));
    const v = (v0 + v1) * 0.5;
    const courtyardFacing = dot(F.normal, front) > 0.84;
    const selected = courtyardFacing
      ? doors
          .filter(
            (d) => Math.abs(d.v - v) < 0.18 && d.u > Math.min(u0, u1) && d.u < Math.max(u0, u1),
          )
          .map((d) => ({ ...d, center: (F.length * (d.u - u0)) / (u1 - u0) }))
          .sort((a, b) => a.center - b.center)
      : [];
    const frontMaterial = courtyardFacing ? 'clay' : 'rubble';
    const faceTone = courtyardFacing ? clay : rouge;
    let start = 0;
    for (const d of selected) {
      wall(out, frontMaterial, F, start, d.center - d.half, base, roofY, 0, faceTone);
      wall(
        out,
        'dressed',
        F,
        d.center - d.half,
        d.center + d.half,
        base,
        d.threshold - 0.23,
        0,
        buff,
      );
      opening(out, tier, F, d, d.center);
      start = d.center + d.half;
    }
    wall(out, frontMaterial, F, start, F.length, base, roofY, 0, faceTone);
    if (!courtyardFacing) {
      quad4(
        out,
        'rubble',
        F.P(F.length, base, -0.16),
        F.P(0, base, -0.16),
        F.P(0, roofY, -0.16),
        F.P(F.length, roofY, -0.16),
        deep,
      );
    }
    if (tier && courtyardFacing && F.length > 2.6) {
      const offsets = tier === 1 ? [0.29, 0.72] : [0.11, 0.38, 0.6, 0.87];
      for (const u of offsets) {
        const x = F.length * u;
        const y = roofY - 0.36 - (Math.floor(u * 123) % 3) * 0.045;
        box(
          out,
          'poles',
          F,
          x - 0.068,
          x + 0.068,
          y - 0.165,
          y,
          0,
          0.25 + (Math.floor(u * 113) % 3) * 0.104,
          wood,
        );
      }
    }
    if (tier > 1 && F.length > 1.2) {
      const parts = Math.min(7, Math.floor(F.length / 1.5));
      for (let j = 0; j < parts; j++) {
        const a = ((j + 0.14) * F.length) / parts,
          b = Math.min(F.length, a + 0.42 + ((j * 11 + i) % 4) * 0.094);
        if (selected.some((d) => a < d.center + d.half + 0.11 && b > d.center - d.half - 0.11))
          continue;
        const y = 0.14 + ((j * 3) % 4) * 0.075;
        wall(
          out,
          frontMaterial,
          F,
          a,
          b,
          y,
          y + 0.17 + (j % 2) * 0.031,
          0.009,
          blend(faceTone, -0.041),
        );
      }
    }
  }
  if (
    !out.addCap(
      'clay',
      'palette:#ffffff',
      rim,
      [],
      () => 0.03,
      [0, 1, 0],
      (p) => p,
      deep,
    )
  )
    throw new Error('Could not cap the shadowed prayer hall floor');
  extrude(out, 'clay', rim, roofY - 0.1, roofY + 0.14, buff, {
    topSlot: 'earthRoof',
    topColor: sand,
  });
  if (tier > 0)
    for (let i = 0; i < rim.length; i++) {
      const F = wallFace(rim[i], rim[(i + 1) % rim.length]);
      const y = roofY + 0.13,
        y1 = y + 0.31 + (i % 3) * 0.032;
      const [u0, v0] = uv(F.P(0, 0)),
        [u1, v1] = uv(F.P(F.length, 0));
      const [u, v] = stair.to;
      const hasLanding =
        Math.abs(v - (v0 + v1) * 0.5) < 0.15 && u > Math.min(u0, u1) && u < Math.max(u0, u1);
      const station = hasLanding ? (F.length * (u - u0)) / (u1 - u0) : 0;
      const spans = hasLanding
        ? [
            [0, station - 0.83],
            [station + 0.83, F.length],
          ]
        : [[0, F.length]];
      for (const [a, b] of spans)
        box(out, 'clay', F, a, b, y, y1, -0.17, 0.026, blend(breath(i), -0.024));
    }
}
const breath = (i) => blend(sand, ((i % 5) - 2) * 0.013);

function steps(out, tier) {
  const { from, to, width, footY } = stair;
  const a = xz(from),
    b = xz(to),
    vector = b.map((x, i) => x - a[i]);
  const F = facade(a, vector),
    length = Math.hypot(...vector),
    w = width * 0.5;
  const top = roofY + 0.15;
  const n = tier === 0 ? 4 : tier === 1 ? 8 : 11;
  for (let j = 0; j < n; j++) {
    const x = (length * j) / n,
      u = (length * (j + 1)) / n,
      y = mix(footY, top, (j + 1) / n);
    box(out, 'clay', F, x, u, footY - 0.39, y, -w, w, blend(clay, (((j * 17) % 7) - 3) * 0.015));
    if (tier > 1) wall(out, 'dressed', F, x, u, y - 0.052, y, -w - 0.014, blend(sand, 0.029));
  }
  if (tier) {
    const slope = w + 0.13;
    for (const d of [-slope, slope]) {
      const q = [
        F.P(0, footY - 0.2, d),
        F.P(length, footY - 0.2, d),
        F.P(length, top, d),
        F.P(0, footY + 0.28, d),
      ];
      quad4(out, 'clay', ...(d < 0 ? q.toReversed() : q), blend(clay, -0.028));
    }
  }
}

const widthAt = (y) => {
  const [a, b] = tower.halfWidths;
  const t = Math.min(1, Math.max(0, (y - 0.36) / (tower.shaftY - 0.36)));
  return mix(a, b, t) + 0.037 * Math.sin(t * Math.PI * 1.7);
};
const T = (offset) => rect(tower.center[0], tower.center[1], offset, offset);
function towerSide(out, tier, F, i) {
  const c = F.length * 0.5,
    north = dot(F.normal, axis) > 0.8;
  const at = (u, y, d = 0) => F.P(c + u * widthAt(y), y, widthAt(y) - tower.halfWidths[0] + d);
  const cut = [
    ...(north ? [[0.39, 2.31, 0.215, true]] : []),
    [5.99 + i * 0.286, 6.31 + i * 0.286, 0.058, false],
    [8.57 + i * 0.176, 8.91 + i * 0.176, 0.046, false],
  ];
  const base = 0.4,
    top = tower.shaftY;
  const divs = [
    base,
    3.2,
    4.2,
    5.73,
    7.29,
    9.43,
    10.77,
    top,
    ...cut.flatMap(([a, b]) => [a, b]),
  ].sort((a, b) => a - b);
  const surface = (lo, hi, a, b, slot, color, d = 0) =>
    quad4(out, slot, at(a, lo, d), at(b, lo, d), at(b, hi, d), at(a, hi, d), color);
  for (let j = 0; j < divs.length - 1; j++) {
    const y = divs[j],
      h = divs[j + 1],
      mid = (y + h) * 0.5;
    const gap = cut.find(([a, b]) => mid > a && mid < b);
    const pockets = gap
      ? gap[3]
        ? [
            [-1, -gap[2]],
            [gap[2], 1],
          ]
        : tier > 0
          ? [
              [-1, -gap[2]],
              [gap[2], 1],
            ]
          : [[-1, 1]]
      : [[-1, 1]];
    for (const [a, b] of pockets) {
      const steps = tier < 2 ? 1 : Math.max(1, Math.ceil((b - a) * 3.25));
      for (let k = 0; k < steps; k++) {
        const l = mix(a, b, k / steps),
          r = mix(a, b, (k + 1) / steps);
        surface(y, h, l, r, 'rubble', blend(rust, (((j * 7 + i * 9 + k * 5) % 13) - 6) * 0.006));
      }
    }
    if (gap && (gap[3] || tier > 0)) {
      const [, , u, door] = gap,
        d = door ? -0.21 : -0.16;
      surface(y, h, -u, u, door ? 'timber' : 'rubble', door ? wood : deep, d);
      for (const s of [-1, 1]) {
        const q = [at(s * u, y, 0), at(s * u, y, d), at(s * u, h, d), at(s * u, h, 0)];
        quad4(out, 'rubble', ...(s > 0 ? q : q.toReversed()), blend(rouge, -0.07));
      }
      quad4(out, 'rubble', at(-u, y, d), at(u, y, d), at(u, y, 0), at(-u, y, 0), deep);
      quad4(out, 'rubble', at(-u, h, 0), at(u, h, 0), at(u, h, d), at(-u, h, d), deep);
      if (door) {
        surface(0.36, 2.61, -0.43, -u, 'clay', clay, 0.037);
        surface(0.36, 2.61, u, 0.43, 'clay', clay, 0.037);
        surface(h, 2.61, -u, u, 'clay', clay, 0.037);
        if (tier > 1)
          for (const t of [-0.082, 0.062])
            surface(
              y + 0.044,
              h - 0.07,
              t - 0.011,
              t + 0.011,
              'timber',
              blend(deep, -0.063),
              d + 0.009,
            );
      }
    }
  }
  if (tier > 1)
    for (let j = 0; j < (tier === 2 ? 7 : 12); j++) {
      const u = -0.85 + ((j * 79 + i * 19) % 148) * 0.01,
        g = 2.67 + ((j * 37 + i * 13) % 70) * 0.107,
        h = g + ((j % 3) + 1) * 0.056;
      if (Math.abs(u) < 0.12) continue;
      surface(
        g,
        h,
        u,
        u + 0.093 + (j % 3) * 0.028,
        'rubble',
        blend(rouge, j % 4 === 0 ? -0.077 : 0.063),
        0.013,
      );
    }
}

function egg(out, tier, u, v, y) {
  const n = tier === 0 ? 6 : tier === 1 ? 8 : 12,
    m = tier < 2 ? 3 : tier === 2 ? 5 : 7;
  const r = 0.116,
    height = 0.29;
  const ring = (radius, dy) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return P(u + radius * Math.cos(a), y + dy, v + radius * Math.sin(a));
    });
  let prev = ring(r * 0.26, 0);
  for (let j = 1; j < m; j++) {
    const t = j / m,
      rad = r * Math.sin(t * Math.PI) * (1.18 - t * 0.29),
      next = ring(rad, height * t);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad4(out, 'finial', prev[i], prev[k], next[k], next[i], ivory);
    }
    prev = next;
  }
  for (let i = 0; i < n; i++)
    tri(out, 'finial', prev[i], prev[(i + 1) % n], P(u, y + height, v), ivory);
}

function minaret(out, tier) {
  const [u, v] = tower.center,
    [half, end] = tower.halfWidths;
  const ring = T(half),
    y = tower.shaftY;
  extrude(out, 'dressed', T(half + 0.075), -1.33, 0.43, sand, { topSlot: 'clay' });
  for (let i = 0; i < ring.length; i++)
    towerSide(out, tier, wallFace(ring[i], ring[(i + 1) % ring.length]), i);
  for (const [lo, hi, projection] of [
    [10.97, 11.21, 0.08],
    [11.52, 11.8, 0.12],
    [12.24, 12.49, 0.133],
  ])
    extrude(out, 'dressed', T(widthAt(lo) + projection), lo, hi, blend(rouge, -0.01), {
      bottom: true,
    });
  extrude(out, 'rubble', T(end + 0.15), y - 0.029, y + 0.39, rouge, {
    bottom: true,
    topSlot: 'clay',
    topColor: clay,
  });
  const crown = T(end + 0.115),
    inner = T(end - 0.38);
  extrude(out, 'rubble', crown, y + 0.37, y + 0.77, rust, { holes: [inner], topSlot: 'dressed' });
  for (const [a, b] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const x = u + a * (end - 0.18),
      z = v + b * (end - 0.18),
      top = y + 1.36 + (a === b ? 0.026 : 0.074);
    extrude(out, 'rubble', rect(x, z, 0.35, 0.35), y + 0.55, top - 0.2, rouge, {
      topSlot: 'dressed',
    });
    extrude(out, 'dressed', rect(x, z, 0.235, 0.235), top - 0.22, top, buff);
    egg(out, tier, x, z, top);
  }
  extrude(out, 'dressed', rect(u, v, 0.173, 0.173), y + 0.389, y + 0.99, buff);
  egg(out, tier, u, v, y + 0.99);
}

/** The host elevation is coarser than the walls. Align the hall thresholds to its sampled grade. */
function atGrade(out, profile) {
  const { x, z, base } = profile;
  const pos = ([u, y, v]) => [u, y + base + u * x + v * z, v];
  const normal = ([a, b, c]) => {
    const adjusted = [a - x * b, b, c - z * b],
      length = Math.hypot(...adjusted);
    return adjusted.map((n) => n / length);
  };
  return {
    addTriangle: (slot, ref, points, n, uv, color) =>
      out.addTriangle(slot, ref, points.map(pos), normal(n), uv, color),
    addQuad: (slot, ref, points, n, uv, color) =>
      out.addQuad(slot, ref, points.map(pos), normal(n), uv, color),
    addConvexPolygon: (slot, ref, points, n, uv, color) =>
      out.addConvexPolygon(slot, ref, points.map(pos), normal(n), uv, color),
  };
}
function geometry(sink, tier) {
  const hall = withFootprintCaps(atGrade(sink, grade.hall));
  prayerHall(hall, tier);
  steps(hall, tier);
  minaret(withFootprintCaps(atGrade(sink, { x: 0, z: 0, base: grade.minaretOffset })), tier);
}

export const buildSkyline = (out) => geometry(out, 0);
export const buildDistrict = (out) => geometry(out, 1);
export const buildStreet = (out) => geometry(out, 2);
export const buildCloseup = (out) => geometry(out, 3);
export const buildMaster = buildCloseup;
