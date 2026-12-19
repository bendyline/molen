import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../court-plan.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  bedding: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.99 },
  slabs: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  court: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
};
const [X, Z] = plan.axis;
const map = ([u, v]) => [u * X[0] + v * Z[0], u * X[1] + v * Z[1]];
const P = ([u, v], y) => [u * X[0] + v * Z[0], y, u * X[1] + v * Z[1]];
const F = facade([0, 0], X);
const dark = rgb('51483d'),
  schist = rgb('a89b85'),
  top = rgb('bbb19b'),
  grey = rgb('b0a790');
const bedding = rgb('857967'),
  tread = rgb('b9ae96'),
  courtColor = rgb('aa9f88');
const tint = (c, s) => c.map((v) => v * s);
const noise = (i, j, k = 0) => ((((i * 317 + j * 191 + k * 643 + 97) % 1069) + 1069) % 1069) / 1068;
const ring = outwardRing(plan.outer);
const box = (out, slot, x0, x1, z0, z1, y0, y1, color, bottom = false) =>
  fbox(out, slot, F, x0, x1, y0, y1, z0, z1, color, { bottom });
// Plan extents from the 1910-11 survey plate, in court axes (+u east, +v south).
const span = (points, axis) => [
  Math.min(...points.map((p) => p[axis])),
  Math.max(...points.map((p) => p[axis])),
];
const [outerWest, outerEast] = span(plan.outer, 0),
  [outerNorth] = span(plan.outer, 1);
const [innerWest, innerEast] = span(plan.inner, 0),
  [innerNorth, innerSouth] = span(plan.inner, 1);
const [stairWest, stairEast] = span(plan.stair, 0),
  [stairFoot] = span(plan.stair, 1);

function cap(out, slot, ring, Y, c) {
  const ids = earcut(ring.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, d] = ids.slice(i, i + 3).map((j) => ring[j]);
    const s = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
    if (Math.abs(s) < 1e-10) continue;
    const [u, v] = s > 0 ? [d, b] : [b, d];
    tri(out, slot, P(a, Y), P(u, Y), P(v, Y), c);
  }
}
function boundaryBase(out) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const y = -2.67;
    quad4(
      out,
      'rubble',
      P(a, y),
      P(b, y),
      P(b, -0.025),
      P(a, -0.025),
      tint(bedding, 0.89 + noise(i, 1) * 0.19),
    );
    quad4(out, 'slabs', P(a, -0.027), P(b, -0.027), P(b, 0.004), P(a, 0.004), grey);
  }
  cap(out, 'court', ring, 0, courtColor);
}

// A narrow zigzag of irregular masonry pieces over a continuous rubble face.
function weatheredWall(out, f, x0, x1, y0, y1, depth, cfg, key) {
  if (x1 - x0 < 0.12 || y1 - y0 < 0.1) return;
  const n =
    cfg.detail === 0 ? 1 : Math.max(2, Math.ceil((x1 - x0) / (cfg.detail === 3 ? 0.62 : 0.98)));
  const start = (i) => x0 + ((x1 - x0) * i) / n;
  const height = (i) => y1 + (cfg.detail ? 0.21 * noise(i, key) - 0.12 : 0);
  const offset = (i) =>
    0.005 + (i === 0 || i === n || !cfg.detail ? 0 : (noise(i, key, 1) - 0.5) * 0.063);
  for (let i = 0; i < n; i++) {
    const a = start(i),
      b = start(i + 1),
      u = height(i),
      v = height(i + 1);
    const d0 = offset(i),
      d1 = offset(i + 1);
    const tone = tint(schist, 0.91 + 0.19 * noise(i, key, 6));
    const p = (x, y, d) => f.P(x, y, d);
    quad4(out, 'rubble', p(a, y0, d0), p(b, y0, d1), p(b, v, d1), p(a, u, d0), tone);
    quad4(
      out,
      'rubble',
      p(b, y0, -depth),
      p(a, y0, -depth),
      p(a, u, -depth),
      p(b, v, -depth),
      tint(tone, 0.97),
    );
    tri(
      out,
      'slabs',
      p(a, u, d0),
      p(b, v, d1),
      p(b, v, -depth),
      tint(top, 0.93 + noise(i, key, 4) * 0.15),
    );
    tri(
      out,
      'slabs',
      p(a, u, d0),
      p(b, v, -depth),
      p(a, u, -depth),
      tint(top, 0.97 + noise(i, key, 7) * 0.13),
    );
    if (cfg.detail < 2) continue;
    const courses = Math.floor((y1 - y0) / 0.31);
    for (let j = 1; j < courses; j++) {
      const y = y0 + (j * (y1 - y0)) / courses;
      const r = 0.08 + noise(i, j, key) * 0.22;
      const p0 = a + 0.04 + noise(i, j, key + 5) * Math.min(0.19, (b - a) * 0.33);
      const p1 = Math.min(b - 0.01, p0 + r);
      if (p1 - p0 < 0.085) continue;
      const h = 0.037 + 0.048 * noise(i, j, key + 15);
      const proud = 0.018 + noise(i, j, key + 8) * 0.057;
      quad4(
        out,
        'bedding',
        p(p0, y, proud),
        p(p1, y + 0.025, proud),
        p(p1 - 0.016, y + h + 0.021, proud * 0.88),
        p(p0 + 0.042, y + h, proud),
        tint(bedding, 0.83 + 0.36 * noise(i, j, key + 19)),
      );
    }
  }
  for (const [u, j] of [
    [x0, 0],
    [x1, n],
  ]) {
    const a = f.P(u, y0, -depth),
      b = f.P(u, y0, 0.005),
      c = f.P(u, height(j), 0.005),
      d = f.P(u, height(j), -depth);
    quad4(out, 'rubble', ...(j === 0 ? [a, b, c, d] : [b, a, d, c]), schist);
  }
}

function brokenLintel(out, f, u, width, y, depth, cfg, key) {
  // Several surviving false arches have a shallow corbelled soffit and jagged upper shoulder.
  const r = width * 0.5;
  const path = [
    [-r, y - 0.45],
    [-r * 0.8, y - 0.2],
    [-r * 0.55, y - 0.07],
    [0, y],
    [r * 0.57, y - 0.12],
    [r * 0.8, y - 0.28],
    [r, y - 0.45],
  ];
  const pillarY = y + 0.37;
  const height = (i) => pillarY + (cfg.detail ? 0.22 * noise(i, key) - 0.1 : 0);
  for (let i = 0; i < path.length - 1; i++) {
    const [a, b] = path[i],
      [c, d] = path[i + 1];
    const h = height(i),
      nextHeight = height(i + 1);
    const A = f.P(u + a, b, 0.05),
      B = f.P(u + c, d, 0.05),
      C = f.P(u + c, nextHeight, 0.05),
      D = f.P(u + a, h, 0.05);
    const a1 = f.P(u + a, b, -depth),
      b1 = f.P(u + c, d, -depth);
    quad4(out, 'rubble', A, B, C, D, tint(schist, 0.88 + 0.2 * noise(key, i)));
    quad4(out, 'bedding', B, A, a1, b1, dark);
    quad4(out, 'rubble', b1, a1, f.P(u + a, h, -depth), f.P(u + c, nextHeight, -depth), schist);
    quad4(out, 'slabs', D, C, f.P(u + c, nextHeight, -depth), f.P(u + a, h, -depth), top);
  }
}

function drum(out, center, low, high, radius, rim, cfg, key) {
  const sides = cfg.detail === 0 ? 7 : cfg.detail === 1 ? 12 : cfg.detail === 2 ? 16 : 22;
  const pts = (r, y, i, top = false) => {
    const a = (i * Math.PI * 2) / sides;
    const shim = top && cfg.detail >= 2 ? (noise(i, key) - 0.5) * 0.14 : 0;
    return P([center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)], y + shim);
  };
  for (let j = 0; j < sides; j++) {
    const i = (j + 1) % sides,
      a = pts(radius, low, j),
      b = pts(radius, low, i);
    const c = pts(radius, high, i, true),
      d = pts(radius, high, j, true);
    const e = pts(rim, high, j, true),
      g = pts(rim, high, i, true);
    tri(out, 'rubble', a, d, c, tint(schist, 0.92 + noise(j, key) * 0.18));
    tri(out, 'rubble', a, c, b, schist);
    quad4(out, 'slabs', d, e, g, c, tint(top, 0.91 + noise(j, key + 2) * 0.18));
    quad4(
      out,
      'rubble',
      g,
      e,
      pts(rim, low, j),
      pts(rim, low, i),
      tint(bedding, 0.91 + noise(j, key + 4) * 0.2),
    );
  }
}

function chapels(out, cfg) {
  // Faces toward the court. The lower open cells and the two western ring chambers are distinct.
  const [westDepth, eastDepth, southDepth] = plan.chapelDepth;
  const sides = [
    {
      a: [innerWest, innerSouth],
      b: [innerWest, innerNorth],
      tops: [1.65, 1.79, 2.31, 2.48, 2.63, 2.22, 1.82],
      depth: westDepth,
      arches: [0, 1, 2, 5],
      key: 1,
    },
    {
      a: [innerEast, innerNorth],
      b: [innerEast, innerSouth],
      tops: [2.42, 2.68, 2.45, 2.14, 2.85, 2.71, 1.93],
      depth: eastDepth,
      arches: [0, 2, 4, 5],
      key: 2,
    },
    {
      a: [innerEast, innerSouth],
      b: [innerWest, innerSouth],
      tops: [2.46, 2.74, 2.98, 2.31, 2.51],
      depth: southDepth,
      arches: [0, 1, 3],
      key: 3,
    },
  ];
  for (const { a, b, tops, depth, arches, key } of sides) {
    const f = wallFace(map(a), map(b));
    const stride = f.length / tops.length;
    const e = wallFace(
      f.P(f.length, 0, -depth).filter((_, j) => j !== 1),
      f.P(0, 0, -depth).filter((_, j) => j !== 1),
    );
    const roofHeight = key === 3 ? 2.58 : 2.39;
    weatheredWall(out, e, 0, e.length, 0.006, roofHeight, 0.3, cfg, key * 17);
    for (let j = 0; j <= tops.length; j++) {
      const u = j * stride;
      const height = tops[Math.min(j, tops.length - 1)];
      const len = 0.25 + 0.1 * noise(key, j);
      const left = Math.max(0, u - len),
        right = Math.min(f.length, u + len);
      weatheredWall(out, f, left, right, 0, height, depth, cfg, key * 24 + j);
      if (j >= tops.length) continue;
      fbox(
        out,
        'slabs',
        f,
        u + 0.25,
        u + stride - 0.26,
        0,
        0.08,
        -depth + 0.18,
        -0.035,
        tint(top, 0.9 + noise(key, j, 1) * 0.17),
      );
      if (cfg.detail && arches.includes(j))
        brokenLintel(
          out,
          f,
          u + stride * 0.5,
          stride - 0.41,
          height - 0.33,
          0.64,
          cfg,
          j + key * 32,
        );
      if (cfg.detail < 2) continue;
      const inner = wallFace(
        f.P(u + stride - 0.32, 0, -depth + 0.3).filter((_, j) => j !== 1),
        f.P(u + 0.31, 0, -depth + 0.3).filter((_, j) => j !== 1),
      );
      const w = Math.min(0.37, inner.length * 0.25);
      const t = inner.length * 0.5;
      const p0 = inner.P(t - w, 0.57, 0.019),
        p1 = inner.P(t + w, 0.57, 0.019),
        p2 = inner.P(t + w, 0.96, 0.019),
        p3 = inner.P(t, 0.96 + w, 0.019),
        p4 = inner.P(t - w, 0.96, 0.019);
      fan(out, 'bedding', [p0, p1, p2, p3, p4], dark);
    }
  }
  for (const [i, [x, z, h, r]] of plan.ringChambers.entries()) {
    box(out, 'rubble', x - r, x + r, z - r, z + r, 1.48, h - 0.47, tint(schist, 1.03));
    drum(out, [x, z], h - 0.49, h, r, r * 0.44, cfg, 31 + i);
    if (cfg.detail >= 2) drum(out, [x, z], h - 0.16, h - 0.028, r + 0.034, r * 0.44, cfg, 45 + i);
  }
}

function simpleCamp(out, cfg) {
  const [x, z] = plan.stupaCentre;
  // The photo-based moulding profile is scaled so its foot matches the plate's base outline.
  const [hx, hz] = plan.stupaHalfSize;
  const sx = hx / 2.87,
    sz = hz / 2.78;
  const rim = [
    [x - 2.75 * sx, z - 2.73 * sz],
    [x + 2.75 * sx, z - 2.73 * sz],
    [x + 2.75 * sx, z + 2.73 * sz],
    [x - 2.75 * sx, z + 2.73 * sz],
  ];
  const mouldings = [
    [-0.02, 0.19, 2.87, 2.78, 'rubble', schist],
    [0.175, 0.31, 2.75, 2.7, 'slabs', top],
    [0.29, 0.71, 2.65, 2.54, 'rubble', grey],
    [0.69, 0.79, 2.7, 2.6, 'ashlar', tread],
    [0.78, 0.92, 2.63, 2.52, 'slabs', top],
  ];
  for (const [a, b, w, d, slot, c] of mouldings)
    box(out, slot, x - w * sx, x + w * sx, z - d * sz, z + d * sz, a, b, c);
  cap(
    out,
    'court',
    rim.map(([u, v]) => [x + (u - x) * 0.89, z + (v - z) * 0.89]),
    0.929,
    tint(courtColor, 1.055),
  );
  // The stupa's own north steps, within the projection drawn on the plate.
  const [stepWest, stepEast] = span(plan.stupaStair, 0),
    [stepFront, baseFace] = span(plan.stupaStair, 1);
  const su = (stepWest + stepEast) / 2,
    half = (stepEast - stepWest) / 2;
  const num = 7,
    back = baseFace + 0.34;
  for (let i = 0; i < num; i++) {
    const v = stepFront + i * ((baseFace - stepFront - 0.01) / num);
    box(
      out,
      i % 3 === 2 ? 'ashlar' : 'slabs',
      su - half + 0.12,
      su + half - 0.12,
      v,
      back,
      0.003,
      (i + 1) * 0.129,
      tint(tread, 0.93 + noise(i, 23) * 0.13),
    );
  }
  if (cfg.detail >= 1) {
    for (const side of [-1, 1])
      box(
        out,
        'rubble',
        su + side * (half - 0.14) - 0.14,
        su + side * (half - 0.14) + 0.14,
        stepFront + 0.72,
        back,
        0.01,
        0.39,
        schist,
      );
  }
  if (cfg.detail < 2) return;
  for (let j = 0; j < 4; j++) {
    const a = rim[j],
      b = rim[(j + 1) % 4],
      f = wallFace(map(b), map(a));
    const stones = Math.floor((f.length - 0.15) / 0.477);
    for (let i = 0; i < stones; i++) {
      const u = 0.1 + i * 0.477;
      fbox(
        out,
        'slabs',
        f,
        u,
        Math.min(f.length - 0.01, u + 0.43),
        0.91,
        0.966 + (noise(i, j, 9) - 0.5) * 0.035,
        -0.25,
        0.02,
        tint(top, 0.9 + 0.21 * noise(j, i, 4)),
      );
    }
  }
}

function approach(out, cfg) {
  // The flight of 15 steps up from the Court of Many Stupas, inside the plate's stair opening.
  const t = plan.entryHeight,
    n = 15;
  const x = (stairWest + stairEast) / 2,
    half = (stairEast - stairWest) / 2 - 0.27;
  const z0 = stairFoot,
    end = outerNorth + 0.43,
    dz = (end - z0 - 0.24) / n;
  for (let j = 0; j < n; j++) {
    const y = t + (-t * (j + 1)) / n,
      z = z0 + j * dz;
    box(
      out,
      'slabs',
      x - half,
      x + half,
      z,
      end,
      t - 0.32,
      y,
      tint(tread, 0.88 + 0.24 * noise(j, 23)),
    );
    if (cfg.detail >= 2) {
      box(
        out,
        'ashlar',
        x - half,
        x + half,
        z - 0.005,
        z + 0.077,
        y - 0.046,
        y + 0.008,
        tint(grey, 0.94 + noise(j, 18) * 0.2),
      );
    }
  }
  for (const u of [x - half - 0.135, x + half + 0.135]) {
    const a = [u - 0.135, stairFoot + 0.02],
      b = [u + 0.135, stairFoot + 0.02],
      c = [u + 0.135, outerNorth + 0.29],
      d = [u - 0.135, outerNorth + 0.29];
    quad4(out, 'slabs', P(a, t + 0.22), P(d, 0.25), P(c, 0.25), P(b, t + 0.22), grey);
    quad4(out, 'rubble', P(d, 0.25), P(a, t + 0.22), P(a, t - 0.48), P(d, t - 0.48), schist);
    quad4(out, 'rubble', P(b, t + 0.22), P(c, 0.25), P(c, t - 0.48), P(b, t - 0.48), schist);
  }
  // The court's north wall, standing between the north cell range and the open court.
  const east = outerEast - 0.47,
    west = outerWest + 0.5;
  const f = wallFace(map([east, outerNorth]), map([west, outerNorth]));
  const u = east - x,
    gap = half + 0.38;
  const thickness = innerNorth - outerNorth;
  weatheredWall(out, f, 0, u - gap, -0.14, 1.1, thickness, cfg, 77);
  weatheredWall(out, f, u + gap, f.length, -0.14, 0.92, thickness, cfg, 78);
}
function apronDetail(out, cfg) {
  if (cfg.detail < 2) return;
  const n = cfg.detail === 3 ? 94 : 48;
  const [sx, sz] = plan.stupaCentre,
    [hx, hz] = plan.stupaHalfSize;
  const [stepFront] = span(plan.stupaStair, 1);
  const x0 = innerWest + 0.56,
    x1 = innerEast - 0.64,
    z0 = innerNorth + 0.88,
    z1 = innerSouth - 0.35;
  for (let i = 0; i < n; i++) {
    const x = x0 + noise(i, 48) * (x1 - x0),
      z = z0 + noise(i, 47) * (z1 - z0);
    if (Math.abs(x - sx) < hx + 0.03 && z > stepFront - 0.25 && z < sz + hz + 0.2) continue;
    const d = 0.03 + 0.12 * noise(i, 27),
      h = 0.005 + 0.017 * noise(i, 29);
    tri(
      out,
      'slabs',
      P([x - d, z - d], 0.006),
      P([x + 0.34 * d, z + d], h),
      P([x + d, z - d * 0.45], h * 0.75),
      tint(grey, 0.9 + noise(i, 59) * 0.25),
    );
  }
}

const levels = [{ detail: 0 }, { detail: 1 }, { detail: 2 }, { detail: 3 }];
function build(out, cfg) {
  boundaryBase(out);
  chapels(out, cfg);
  simpleCamp(out, cfg);
  approach(out, cfg);
  apronDetail(out, cfg);
}
export const buildSkyline = outward((out) => build(out, levels[0]), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, levels[1]), { grade: -2 });
export const buildStreet = outward((out) => build(out, levels[2]), { grade: -2 });
export const buildCloseup = outward((out) => build(out, levels[3]), { grade: -2 });
export const buildMaster = buildCloseup;
