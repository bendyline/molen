import { quad4, rgb } from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  foot: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.98 },
  cap: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
};

const palettes = {
  curtain: { face: rgb('b1a38c'), foot: rgb('a29681'), cap: rgb('a99c83') },
  outer: { face: rgb('ada492'), foot: rgb('a09684'), cap: rgb('a49b87') },
  low: { face: rgb('aaa495'), foot: rgb('99927f'), cap: rgb('a39b88') },
};
const add = ([a, b], [c, d], scale = 1) => [a + c * scale, b + d * scale];
const offset = ([x, z], [a, b]) => [x - a, z - b];
const dot = ([a, b], [c, d]) => a * c + b * d;
const length = (v) => Math.hypot(...v);
const unit = (v) => v.map((n) => n / length(v));
const normal = ([x, z]) => [-z, x];
const P = ([x, z], y) => [x, y, z];

function simplify(stations, epsilon) {
  if (stations.length < 3 || epsilon === 0) return stations;
  const first = stations[0],
    last = stations.at(-1);
  const axis = offset(last.point, first.point);
  const squared = dot(axis, axis);
  if (squared < 0.01) return stations;
  let index = -1;
  let maxError = epsilon;
  for (let i = 1; i + 1 < stations.length; i++) {
    const v = stations[i];
    const t = Math.min(1, Math.max(0, dot(offset(v.point, first.point), axis) / squared));
    const projected = add(first.point, axis, t);
    const grade = first.high + (last.high - first.high) * t;
    const foot = first.low + (last.low - first.low) * t;
    const error = Math.max(
      length(offset(v.point, projected)),
      Math.abs(v.high - grade),
      Math.abs(v.low - foot),
    );
    if (error > maxError) {
      maxError = error;
      index = i;
    }
  }
  if (index === -1) return [first, last];
  return [
    ...simplify(stations.slice(0, index + 1), epsilon).slice(0, -1),
    ...simplify(stations.slice(index), epsilon),
  ];
}

function edges(stations, overhang = 0) {
  return stations.map((s, i) => {
    const p = s.point;
    const before = stations[Math.max(0, i - 1)].point;
    const after = stations[Math.min(stations.length - 1, i + 1)].point;
    const approach = offset(i === 0 ? after : p, i === 0 ? p : before);
    const departure = offset(
      i === stations.length - 1 ? p : after,
      i === stations.length - 1 ? before : p,
    );
    const a = normal(unit(approach));
    const b = normal(unit(departure));
    const sum = add(a, b);
    const n = length(sum) < 0.01 ? a : unit(sum);
    const limit = (v) => (0.43 * length(v)) / Math.max(1e-5, Math.abs(dot(n, unit(v))));
    // Acute turns on short surveyed segments must not reverse the inside coping edge.
    const w = Math.min(
      (s.width * 0.5 + overhang) / Math.max(0.65, dot(n, a)),
      limit(approach),
      limit(departure),
    );
    return { ...s, left: add(p, n, w), right: add(p, n, -w) };
  });
}

function surface(out, slot, left, right, a, b, y0, y1, z0, z1, color, endFlags) {
  quad4(out, slot, P(left[a], y0), P(left[b], y1), P(left[b], z1), P(left[a], z0), color);
  quad4(out, slot, P(right[b], y1), P(right[a], y0), P(right[a], z0), P(right[b], z1), color);
  if (endFlags[0])
    quad4(out, slot, P(right[a], y0), P(left[a], y0), P(left[a], z0), P(right[a], z0), color);
  if (endFlags[1])
    quad4(out, slot, P(left[b], y1), P(right[b], y1), P(right[b], z1), P(left[b], z1), color);
}

function run(out, record, level) {
  const stations = simplify(record.stations, [0.76, 0.31, 0.105, 0][level]);
  const edge = edges(stations);
  const coping = level > 0 ? edges(stations, record.style === 'curtain' ? 0.11 : 0.069) : edge;
  const left = edge.map((v) => v.left),
    right = edge.map((v) => v.right);
  const capL = coping.map((v) => v.left),
    capR = coping.map((v) => v.right);
  const palette = palettes[record.style];
  for (let i = 0; i + 1 < edge.length; i++) {
    const j = i + 1;
    const a = edge[i],
      b = edge[j];
    const isEnd = [i === 0, j === edge.length - 1];
    const shallow = record.style === 'low';
    const copingHeight = level > 0 ? (shallow ? 0.115 : 0.185) : 0;
    const ta = a.high - copingHeight,
      tb = b.high - copingHeight;
    const footA = level >= 2 ? Math.min(a.low + 0.61, ta - 0.2) : a.low;
    const footB = level >= 2 ? Math.min(b.low + 0.61, tb - 0.2) : b.low;
    if (level >= 2)
      surface(out, 'foot', left, right, i, j, a.low, b.low, footA, footB, palette.foot, isEnd);
    surface(out, 'wall', left, right, i, j, footA, footB, ta, tb, palette.face, isEnd);
    if (level > 0)
      surface(out, 'cap', capL, capR, i, j, ta, tb, a.high, b.high, palette.cap, isEnd);
    const color = level > 0 ? palette.cap : palette.face;
    const slot = level > 0 ? 'cap' : 'wall';
    quad4(
      out,
      slot,
      P(capL[i], a.high),
      P(capL[j], b.high),
      P(capR[j], b.high),
      P(capR[i], a.high),
      color,
    );
  }
}

export function buildCityWalls(out, site, level) {
  for (const record of site.paths) run(out, record, level);
}
