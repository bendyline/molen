import {
  face,
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  crown: surface('trim', 'stone_limestone_weathered', 0.98),
  stone: surface('wall', 'stone_limestone_raw', 0.98),
  floor: surface('foundation', 'gravel', 1),
};

const tones = palette({
  worn: 'c9bdaf',
  buff: 'c0a88a',
  pale: 'cbbaa3',
  weathered: 'a5937e',
  seams: '9b907d',
  fill: '978978',
});
const up = [0, 1, 0];
const at = ([x, z], y) => [x, y, z];
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const tint = (a, b, fraction) => a.map((channel, i) => mix(channel, b[i], fraction));
const n = site.localGrade.resolution;
const sampler = floorSampler({
  origin: [site.localGrade.origin, site.localGrade.origin],
  stepMeters: site.localGrade.step,
  heightsMeters: Array.from({ length: n }, (_, i) =>
    site.localGrade.values.slice(i * n, (i + 1) * n),
  ),
  modelDatumElevationMeters: 0,
});

function mixNoise(x, z) {
  return Math.sin(x * 3.1 + z * 2.33) * Math.cos(z * 4.17 - x * 0.72);
}

function normal2(a, b) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[1] - a[1]) / length, (a[0] - b[0]) / length];
}

function shift(p, normal, width) {
  return p.map((value, i) => value + normal[i] * width);
}

function edges(points, closed) {
  const count = closed ? points.length : points.length - 1;
  return Array.from({ length: count }, (_, i) => {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    return { a, b, normal: normal2(a, b), length: Math.hypot(a[0] - b[0], a[1] - b[1]) };
  });
}

function averageDirection(a, b) {
  const dot = a[0] * b[0] + a[1] * b[1];
  if (dot < -0.4) return a;
  return [(a[0] + b[0]) / (1 + dot), (a[1] + b[1]) / (1 + dot)];
}

function subdivide(trace, closed, step) {
  const parts = edges(trace, closed);
  const stations = [];
  for (const [i, { a, b, length, normal }] of parts.entries()) {
    const prev = parts[(i + parts.length - 1) % parts.length];
    const count = Number.isFinite(step) ? Math.max(1, Math.ceil(length / step)) : 1;
    stations.push({
      p: a,
      normal: i === 0 && !closed ? normal : averageDirection(prev.normal, normal),
    });
    for (let j = 1; j < count; j++) stations.push({ p: between(a, b, j / count), normal });
  }
  if (!closed) stations.push({ p: trace.at(-1), normal: parts.at(-1).normal });
  return stations;
}

function panel(out, slot, a, b, c, d, normal, color) {
  face(out, slot, [a, b, c], normal, color);
  face(out, slot, [a, c, d], normal, color);
}

function wallSection(p, normal, width, height, detail) {
  const r = width / 2;
  const noise = mixNoise(...p);
  const side = (scale, sign, y) => {
    const position = shift(p, normal, scale * sign * r);
    return at(position, sampler(position) + y);
  };
  const crown = height + (detail > 1 ? 0.064 : 0.033) * noise;
  return [
    [
      side(1.04, -1, -0.2),
      side(1.01, -1, crown * 0.4),
      side(0.95 - 0.08 * noise, -1, crown * (0.81 + 0.075 * noise)),
      side(0.72 - 0.11 * noise, -1, crown),
    ],
    [
      side(1.04, 1, -0.2),
      side(0.98, 1, crown * 0.39),
      side(0.96 + 0.085 * noise, 1, crown * (0.83 - 0.068 * noise)),
      side(0.72 + 0.095 * noise, 1, crown * 0.95),
    ],
  ];
}

function joint(out, station, width, height, detail) {
  const { p, normal } = station;
  const tangent = [-normal[1], normal[0]];
  const [a, b] = [-0.015, 0.015].map((d) =>
    wallSection(shift(p, tangent, d), normal, width, height + 0.006, detail),
  );
  panel(out, 'crown', a[0][3], b[0][3], b[1][3], a[1][3], up, tones.seams);
}

function wall(out, trace, width, height, detail, closed = false) {
  const stations = subdivide(trace, closed, [Infinity, 2.0, 0.95, 0.49][detail]);
  const sections = stations.map(({ p, normal }) => wallSection(p, normal, width, height, detail));
  const count = closed ? sections.length : sections.length - 1;
  for (let i = 0; i < count; i++) {
    const next = (i + 1) % sections.length;
    const [left, right] = sections[i];
    const [leftNext, rightNext] = sections[next];
    const normal = normal2(stations[i].p, stations[next].p);
    const m = between(stations[i].p, stations[next].p, 0.5);
    const color = tint(tones.buff, tones.weathered, 0.44 + 0.24 * mixNoise(...m));
    const topColor = tint(tones.worn, tones.pale, 0.31 + 0.24 * mixNoise(...m));
    panel(out, 'crown', left[3], leftNext[3], rightNext[3], right[3], up, topColor);
    for (const [side, start, end] of [
      [-1, left, leftNext],
      [1, right, rightNext],
    ]) {
      const outward = [side * normal[0], 0, side * normal[1]];
      if (detail < 2) panel(out, 'stone', start[0], end[0], end[3], start[3], outward, color);
      else {
        const lower = tint(color, tones.seams, 0.23 + 0.14 * Math.sin(m[0] * 4.9 + m[1] * 7.2));
        panel(out, 'stone', start[0], end[0], end[1], start[1], outward, lower);
        panel(out, 'stone', start[1], end[1], end[2], start[2], outward, color);
        panel(
          out,
          'crown',
          start[2],
          end[2],
          end[3],
          start[3],
          up,
          tint(topColor, tones.weathered, 0.5),
        );
      }
    }
    if (detail === 3 && i > 0 && i % 2 === 1) joint(out, stations[i], width, height, detail);
  }
  if (closed) return;
  for (const [i, direction] of [
    [0, -1],
    [sections.length - 1, 1],
  ]) {
    const [left, right] = sections[i];
    const { normal } = stations[i];
    const endNormal = [direction * -normal[1], 0, direction * normal[0]];
    if (detail < 2)
      panel(out, 'stone', left[0], right[0], right[3], left[3], endNormal, tones.weathered);
    else
      for (let j = 1; j < left.length; j++) {
        panel(
          out,
          'stone',
          left[j - 1],
          right[j - 1],
          right[j],
          left[j],
          endNormal,
          tones.weathered,
        );
      }
  }
}

function slab(out, block, detail) {
  const ring = block.outline;
  const center = ring.reduce(
    (a, [x, z]) => [a[0] + x / ring.length, a[1] + z / ring.length],
    [0, 0],
  );
  const profile = ring.map((p, i) => {
    const inset = between(p, center, detail < 2 ? 0.09 : 0.1 + 0.03 * mixNoise(...p));
    return [
      at(p, sampler(p) - 0.14),
      at(p, sampler(p) + block.height * 0.68),
      at(inset, sampler(inset) + block.height * (0.93 + 0.08 * Math.sin(4.7 * i))),
    ];
  });
  const crown = at(center, sampler(center) + block.height);
  for (const [i, a] of profile.entries()) {
    const j = (i + 1) % ring.length;
    const b = profile[j];
    const [nx, nz] = normal2(ring[i], ring[j]);
    const plan = [nx, 0, nz];
    face(out, 'crown', [crown, a[2], b[2]], up, tint(tones.pale, tones.worn, 0.32));
    if (detail < 2) panel(out, 'stone', a[0], b[0], b[2], a[2], plan, tones.buff);
    else {
      panel(out, 'stone', a[0], b[0], b[1], a[1], plan, tones.weathered);
      panel(out, 'stone', a[1], b[1], b[2], a[2], up, tones.buff);
    }
  }
}

function chest(out, feature, detail) {
  const ring = feature.outline;
  wall(out, ring, feature.width, feature.height, detail, true);
  const center = ring.reduce(
    (a, [x, z]) => [a[0] + x / ring.length, a[1] + z / ring.length],
    [0, 0],
  );
  const floor = ring.map((p) => between(p, center, 0.27));
  const point = (p) => at(p, sampler(p) + 0.037);
  for (const [i, p] of floor.entries()) {
    face(
      out,
      'floor',
      [point(center), point(p), point(floor[(i + 1) % floor.length])],
      up,
      tones.fill,
    );
  }
}

function build(out, detail) {
  for (const { trace, width, height } of site.walls) wall(out, trace, width, height, detail);
  for (const block of site.slabs) slab(out, block, detail);
  for (const feature of site.cists) chest(out, feature, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
