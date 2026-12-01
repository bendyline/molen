import {
  abox,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import plan from '../chilehaus-plan.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.93 },
  clinker: { slot: 'trim', graph: 'brick_glazed', roughness: 0.78 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.93 },
  roof: { slot: 'roof', graph: 'slate', roughness: 0.89 },
  windows: { slot: 'window', graph: 'window_grid', roughness: 0.57 },
  glazing: { slot: 'window', localRef: 'chilehaus-arch-glazing', roughness: 0.49 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
};
const brown = rgb('784f42'),
  darkBrick = rgb('593a31'),
  slopeBrick = rgb('685043');
const terrace = rgb('66605a'),
  granite = rgb('777675'),
  cream = rgb('d5d0b6'),
  white = rgb('e3dec9');
const slate = rgb('435153'),
  green = rgb('628f83'),
  darkGreen = rgb('3e514f'),
  metal = rgb('829891');
const lods = [
  { roofs: plan.skylineGroups, base: plan.skylineWalls, gate: 4, windows: 0, rails: 0 },
  { roofs: plan.roofBands, base: plan.walls, gate: 8, windows: 1, rails: 0 },
  { roofs: plan.roofBands, base: plan.walls, gate: 12, windows: 2, rails: 1 },
  { roofs: plan.roofBands, base: plan.walls, gate: 16, windows: 3, rails: 2 },
];
const roofRows = [4.63, 7.94, 11.24, 14.53, 17.85, 21.03];
const plane = (p, y) => [p[0], y, p[1]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const delta = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (a) => {
  const s = Math.hypot(...a);
  return [a[0] / s, a[1] / s];
};
const mix = (a, b, t) => a + (b - a) * t;
const tint = (c, f) => c.map((v) => v * f);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const roads = plan.roads.map(({ line, grade }) => {
  const [from, to] = line,
    direction = unit(delta(to, from));
  const width = 3.65;
  return { line, grade, direction, cross: [direction[1], -direction[0]], width };
});
const pair = (r) => r.map((a, i) => [a, r[(i + 1) % r.length]]);
const rings = ([outer, ...holes]) => [
  outwardRing(outer),
  ...holes.map((h) => outwardRing(h).reverse()),
];
const faces = (polygons) =>
  polygons.flatMap((p) => rings(p).flatMap((r) => pair(r).map(([a, b]) => wallFace(a, b))));

function planar(out, slot, F, u, v, b, t, d, color) {
  if (v - u > 0.0001 && t - b > 0.0001)
    quad4(out, slot, F.P(u, b, d), F.P(v, b, d), F.P(v, t, d), F.P(u, t, d), color);
}
function cap(out, [outer, ...holes], y, color) {
  const points = [...outer, ...holes.flat()],
    starts = [];
  let index = outer.length;
  for (const hole of holes) {
    starts.push(index);
    index += hole.length;
  }
  const ordered = earcut(points.flat(), starts);
  for (let i = 0; i < ordered.length; i += 3) {
    const [a, b, c] = ordered.slice(i, i + 3).map((j) => points[j]);
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(cross) > 1e-5)
      tri(
        out,
        'roof',
        plane(a, y),
        plane(cross > 0 ? c : b, y),
        plane(cross > 0 ? b : c, y),
        color,
      );
  }
}
function roofMass(out, F, low, high, finish) {
  planar(out, 'brick', F, 0, F.length, low, high, 0, finish);
}
function gateForFace(F) {
  const a = F.origin,
    along = F.along;
  for (const road of roads) {
    const speed = dot(along, road.cross);
    if (Math.abs(speed) < 0.5) continue;
    for (const [index, mouth] of road.line.entries()) {
      const u0 = -dot(delta(a, mouth), road.cross) / speed;
      if (u0 < -road.width - 0.2 || u0 > F.length + road.width + 0.2) continue;
      const q = F.P(clamp(u0, 0, F.length), 0);
      if (Math.abs(dot(delta([q[0], q[2]], mouth), road.direction)) > 0.26) continue;
      return { road, index, u0, speed };
    }
  }
}
const archH = (x, w) => 3.4 + 2.54 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2));
const sampleOffsets = (w, steps) =>
  Array.from({ length: steps + 1 }, (_, i) => w * ((2 * i) / steps - 1));
function masonry(out, F, gate, steps) {
  if (!gate) {
    roofMass(out, F, plan.lowestBase, plan.bodyHeight, brown);
    return;
  }
  const { road, index, u0, speed } = gate;
  const clip = (u) => clamp(u, 0, F.length);
  const knots = [
    0,
    F.length,
    ...sampleOffsets(road.width, steps).map((x) => clip(u0 + x / speed)),
  ].sort((a, b) => a - b);
  for (let i = 1; i < knots.length; i++) {
    const a = knots[i - 1],
      b = knots[i];
    if (b - a < 1e-5) continue;
    const xa = (a - u0) * speed,
      xb = (b - u0) * speed;
    const open = Math.abs((xa + xb) / 2) < road.width;
    const y = (x) => (open ? road.grade[index] + archH(x, road.width) : plan.lowestBase);
    quad4(
      out,
      'brick',
      F.P(a, y(xa)),
      F.P(b, y(xb)),
      F.P(b, plan.bodyHeight),
      F.P(a, plan.bodyHeight),
      brown,
    );
    if (open) {
      const top = 0.48;
      quad4(
        out,
        'clinker',
        F.P(a, y(xa), 0.025),
        F.P(b, y(xb), 0.025),
        F.P(b, y(xb) + top, 0.025),
        F.P(a, y(xa) + top, 0.025),
        darkBrick,
      );
    }
  }
}

function tunnel(out, road, lowerFaces, steps) {
  const mouth = (end, x) => {
    const origin = road.line[end];
    let after = [Infinity, null];
    for (const F of lowerFaces) {
      const rel = delta(F.origin, origin),
        rate = dot(F.along, road.cross);
      if (Math.abs(rate) < 1e-4) continue;
      const u = (x - dot(rel, road.cross)) / rate;
      if (u < -0.001 || u > F.length + 0.001) continue;
      const p = F.P(u, 0),
        d = Math.abs(dot(delta([p[0], p[2]], origin), road.direction));
      if (d < after[0]) after = [d, [p[0], p[2]]];
    }
    return after[1];
  };
  const samples = sampleOffsets(road.width, steps).map((x) => {
    const a = mouth(0, x),
      b = mouth(1, x),
      h = archH(x, road.width);
    return [plane(a, road.grade[0] + h), plane(b, road.grade[1] + h)];
  });
  for (let i = 1; i < samples.length; i++) {
    const [a, b] = samples[i - 1],
      [c, d] = samples[i];
    quad4(out, 'brick', a, c, d, b, darkBrick);
  }
  for (const i of [0, steps]) {
    const [a, b] = samples[i],
      ground = (p) => [p[0], plan.lowestBase, p[2]];
    if (i === 0) quad4(out, 'brick', a, b, ground(b), ground(a), darkBrick);
    else quad4(out, 'brick', b, a, ground(a), ground(b), darkBrick);
  }
}
function panelWindow(out, F, u, b, wide, tall, depth, exposure) {
  const {
      along: [x, z],
    } = F,
    half = wide / 2;
  const c = tint(white, 0.56 + exposure * 0.27);
  out.addQuad(
    'windows',
    'metric:uv',
    [
      F.P(u - half, b, depth),
      F.P(u + half, b, depth),
      F.P(u + half, b + tall, depth),
      F.P(u - half, b + tall, depth),
    ],
    [-z, 0, x],
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ],
    c,
  );
}
function archedWindow(out, F, u, y, w, h, detail) {
  const r = w * 0.5,
    spring = y + h - w * 0.42,
    curve = w * 0.42,
    depth = 0.043;
  panelWindow(out, F, u, y, w, spring - y, depth, 0.86);
  const count = detail >= 3 ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const a = Math.PI * (1 - i / count),
      b = Math.PI * (1 - (i + 1) / count);
    const a1 = u + Math.cos(a) * r,
      b1 = u + Math.cos(b) * r,
      ya = spring + Math.sin(a) * curve,
      yb = spring + Math.sin(b) * curve;
    tri(out, 'glazing', F.P(u, spring, depth), F.P(b1, yb, depth), F.P(a1, ya, depth), slate);
    quad4(
      out,
      'iron',
      F.P(a1, ya, depth + 0.017),
      F.P(b1, yb, depth + 0.017),
      F.P(u + Math.cos(b) * (r + 0.07), spring + Math.sin(b) * (curve + 0.07), depth + 0.017),
      F.P(u + Math.cos(a) * (r + 0.07), spring + Math.sin(a) * (curve + 0.07), depth + 0.017),
      cream,
    );
  }
  if (detail >= 3)
    planar(
      out,
      'iron',
      F,
      u - 0.024,
      u + 0.024,
      spring - 0.015,
      spring + curve - 0.031,
      depth + 0.02,
      cream,
    );
}
function bayCenters(F, spacing) {
  const count = Math.floor(F.length / spacing);
  return Array.from({ length: count }, (_, i) => (F.length * (i + 0.5)) / count);
}
function gateOverlaps(F, gate, u, width) {
  if (!gate) return false;
  return Math.abs((u - gate.u0) * gate.speed) < gate.road.width + width;
}
function sashDetails(out, F, u, b, w, h) {
  planar(out, 'iron', F, u - 0.027, u + 0.027, b + 0.105, b + h - 0.1, 0.073, cream);
  for (const f of [0.35, 0.67]) {
    const y = b + h * f;
    planar(out, 'iron', F, u - w * 0.467, u + w * 0.467, y - 0.019, y + 0.019, 0.075, cream);
  }
}
function bodyWindows(out, F, gate, detail) {
  if (detail === 0 || F.length < 2.17) return;
  const width = detail === 1 ? 1.26 : 1.34;
  const columns = bayCenters(F, detail === 1 ? 4.14 : 2.31);
  for (const [idx, u] of columns.entries()) {
    const chance = ((idx * 29 + Math.round(F.length * 100) * 23) % 97) / 96;
    for (const [row, y] of roofRows.entries()) {
      if (row === 0 && gateOverlaps(F, gate, u, width)) continue;
      const exposure = 0.73 + 0.2 * chance + 0.04 * (row % 2);
      if (row === roofRows.length - 1 && detail >= 2)
        archedWindow(out, F, u, y, width, 1.92, detail);
      else {
        panelWindow(out, F, u, y, width, 1.92, 0.034, exposure);
        if (detail >= 2)
          planar(
            out,
            'iron',
            F,
            u - width * 0.49,
            u + width * 0.49,
            y + 0.76,
            y + 0.81,
            0.054,
            cream,
          );
        if (detail === 3) {
          sashDetails(out, F, u, y, width, 1.92);
          fbox(
            out,
            'clinker',
            F,
            u - width * 0.56,
            u + width * 0.56,
            y - 0.086,
            y - 0.02,
            0.028,
            0.108,
            darkBrick,
          );
        }
      }
    }
    if (detail >= 2 && !gateOverlaps(F, gate, u, width * 0.89)) {
      const b = plan.lowestBase * 0.2 - 0.05;
      if (detail === 3 && idx % 3 !== 1) {
        archedWindow(out, F, u, b, Math.min(1.96, F.length * 0.48), 3.89, detail);
      } else {
        panelWindow(out, F, u, b, Math.min(1.96, F.length * 0.44), 3.02, 0.043, 0.63);
      }
    }
  }
  if (detail >= 2) {
    const northProw = F.origin[0] > 41;
    for (let i = 1; i < columns.length; i++) {
      const u = (columns[i - 1] + columns[i]) * 0.5;
      const half = northProw ? 0.23 : 0.155;
      const archOffset = gate ? (u - gate.u0) * gate.speed : Infinity;
      const spring =
        gate && Math.abs(archOffset) < gate.road.width + half
          ? gate.road.grade[gate.index] +
            archH(Math.min(Math.abs(archOffset), gate.road.width), gate.road.width) +
            0.57
          : 3.86;
      fbox(
        out,
        'clinker',
        F,
        u - half,
        u + half,
        Math.max(3.86, spring),
        23.77,
        0.012,
        northProw ? 0.32 : 0.185,
        tint(darkBrick, 0.93 + (i % 4) * 0.04),
      );
    }
    if (!gate) planar(out, 'clinker', F, 0.005, F.length - 0.005, 3.69, 3.86, 0.038, darkBrick);
  }
}
function roofEdge(out, F, level, detail) {
  if (F.length < 0.28) return;
  const start = 0.014,
    end = F.length - 0.014;
  planar(out, 'clinker', F, start, end, level.high - 0.26, level.high - 0.04, 0.045, darkBrick);
  if (detail === 0 || F.length < 1.95) return;
  const size = Math.min(1.53, F.length * 0.62);
  for (const u of bayCenters(F, detail === 1 ? 5.63 : 2.63)) {
    if (detail === 3 && level.high - level.low >= 2.8)
      archedWindow(out, F, u, level.low + 0.68, size, 1.68, 2);
    else if (level.high - level.low >= 2.8)
      panelWindow(out, F, u, level.low + 0.64, size, 1.54, 0.035, 0.73);
  }
}
function rail(out, F, y, detail) {
  if (F.length < 1.65) return;
  const start = 0.075,
    end = F.length - 0.075,
    near = -0.36;
  if (detail === 1) {
    planar(out, 'iron', F, start, end, y + 0.53, y + 0.664, near, metal);
    return;
  }
  const height = 0.86;
  fbox(
    out,
    'iron',
    F,
    start,
    end,
    y + height - 0.041,
    y + height,
    near - 0.018,
    near + 0.018,
    metal,
  );
  planar(out, 'iron', F, start, end, y + 0.085, y + 0.128, near, metal);
  const bars = Math.max(2, Math.floor(F.length / 0.66));
  for (let i = 0; i < bars; i++) {
    const u = mix(start, end, (i + 0.5) / bars);
    planar(out, 'iron', F, u - 0.023, u + 0.023, y + 0.11, y + height, near, metal);
  }
}
function crown(out, detail) {
  if (detail < 2) return;
  const [x, z] = plan.prow,
    y = 29.19;
  tri(
    out,
    'bronze',
    [x - 0.17, y + 0.4, z],
    [x - 0.3, y + 1.03, z + 0.12],
    [x + 0.18, y + 0.92, z + 0.88],
    green,
  );
  tri(
    out,
    'bronze',
    [x - 0.17, y + 0.4, z],
    [x + 0.24, y + 0.88, z - 0.84],
    [x - 0.3, y + 1.03, z - 0.12],
    green,
  );
  abox(out, 'bronze', [x - 0.31, y + 0.33, z - 0.12], [x + 0.37, y + 0.58, z + 0.12], darkGreen);
  abox(out, 'bronze', [x + 0.19, y + 0.53, z - 0.069], [x + 0.42, y + 0.78, z + 0.069], green);
}
function build(out, index) {
  const lod = lods[index],
    base = faces(lod.base);
  for (const F of base) {
    const gate = gateForFace(F);
    masonry(out, F, gate, lod.gate);
    bodyWindows(out, F, gate, lod.windows);
    if (index >= 2 && !gate && F.length > 1) {
      planar(out, 'stone', F, 0, F.length, plan.lowestBase, 0.33, 0.036, granite);
    }
    if (index >= 2) rail(out, F, plan.bodyHeight, lod.rails);
  }
  for (const crossing of roads) tunnel(out, crossing, base, lod.gate);
  const isSkyline = index === 0;
  for (const polygon of isSkyline ? lod.base : plan.terraces)
    cap(out, polygon, plan.bodyHeight, terrace);
  for (const level of lod.roofs) {
    for (const F of faces(level.polygons)) {
      roofMass(out, F, level.low, level.high, slopeBrick);
      if (index >= 1) roofEdge(out, F, level, lod.windows);
      if (index >= 2 && level.high <= 33) rail(out, F, level.high, lod.rails);
    }
    for (const polygon of isSkyline ? level.polygons : level.terraces)
      cap(out, polygon, level.high, terrace);
  }
  crown(out, index);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
