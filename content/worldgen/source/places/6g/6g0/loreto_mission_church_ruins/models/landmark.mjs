import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.96 },
  slab: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
};
const { axis, front, grade, church, designOrigin } = site;
// Generic church plan (site.church): a runs across the church along `axis`, b runs from the
// facade line (b = 0) toward the chancel along `front`. designOrigin is the plan point that sits
// on the mapped church node.
const P = (u, y, v) => {
  const a = u - designOrigin[0],
    b = v - designOrigin[1];
  return [a * axis[0] + b * front[0], y, a * axis[1] + b * front[1]];
};
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const detail = (i) => ((i * 31 + 19 + (i % 7) * 29) % 73) / 72;
const red = rgb('9e7757'),
  tan = rgb('b39472'),
  rust = rgb('946a53');
const shadow = rgb('6c5f4f'),
  moss = rgb('797451'),
  weather = rgb('8e7a64');
const { length: L, width: W, wall: T, bay, chancel, portico, stepRows, stepDepth } = church;
const side = W / 2 - T / 2,
  row = W / 4,
  chancelLine = L - chancel;

function ground(u, v) {
  const x = (u - grade.origin[0]) / grade.spacing,
    z = (v - grade.origin[1]) / grade.spacing;
  const i = Math.floor(x),
    j = Math.floor(z);
  return lerp(
    lerp(grade.values[j][i], grade.values[j][i + 1], x - i),
    lerp(grade.values[j + 1][i], grade.values[j + 1][i + 1], x - i),
    z - j,
  );
}

function rock(out, slot, x, v, y, h, width, length, seed, level, c) {
  const b = Math.min(width, length) * (level > 0 ? 0.11 + detail(seed) * 0.06 : 0.02);
  const a = width * 0.5,
    d = length * 0.5;
  // Skyline stones are plain blocks: their chamfer is far below that level's error.
  const plan =
    level > 0
      ? [
          [-a + b, -d],
          [a - b, -d],
          [a, -d + b],
          [a, d - b],
          [a - b, d],
          [-a + b, d],
          [-a, d - b],
          [-a, -d + b],
        ]
      : [
          [-a, -d],
          [a, -d],
          [a, d],
          [-a, d],
        ];
  const lean = (detail(seed + 3) - 0.46) * 0.08;
  const rings = plan.map(([x, z], i) => [x, z, i]);
  const low = rings.map(([u, v0]) => P(x + u, y, v + v0));
  const high = rings.map(([u, v0, i]) =>
    P(
      x + u * 0.96 + lean,
      y + h + (detail(i + seed * 2) - 0.48) * Math.min(0.06, h * 0.28),
      v + v0 * 0.94,
    ),
  );
  for (let i = 0; i < rings.length; i++) {
    const j = (i + 1) % rings.length;
    quad4(out, slot, low[i], high[i], high[j], low[j], mix(c, shadow, detail(seed + i) * 0.41));
  }
  const middle = P(x + lean, y + h + 0.008, v);
  for (let i = 0; i < high.length; i++)
    tri(
      out,
      slot,
      middle,
      high[(i + 1) % high.length],
      high[i],
      mix(c, moss, detail(seed + i + 4) * 0.32),
    );
}

// Stone-stepped portico across the nave in front of the facade (published for Loreto).
function stairs(out, level) {
  const front0 = -(portico + stepRows * stepDepth);
  for (let i = 0; i < stepRows; i++) {
    const a = front0 + i * stepDepth,
      b = a + stepDepth + 0.12;
    const y = 0.2 + i * 0.17;
    const width = row - i * 0.2;
    const pieces = [3, 6, 9, 12][level];
    for (let j = 0; j < pieces; j++) {
      const left = -width + (j / pieces) * width * 2;
      const right = -width + ((j + 1) / pieces) * width * 2;
      const dent = level > 0 ? detail(i * 8 + j) * 0.085 : 0;
      const x0 = left + 0.013,
        x1 = right - 0.014;
      const near0 = a + dent,
        near1 = a + dent * 0.28;
      const y0 = ground(x0, a) + y + 0.035,
        y1 = ground(x1, a) + y + 0.021;
      const A = P(x0, y0, near0),
        B = P(x1, y1, near1);
      const C = P(x1, y1 + 0.018, b),
        D = P(x0, y0 + 0.03, b);
      const black = mix(shadow, weather, 0.21 + detail(i + j) * 0.31),
        col = mix(rust, tan, 0.39 + detail(i * 13 + j + 2) * 0.55);
      tri(out, 'slab', A, D, C, col);
      tri(out, 'slab', A, C, B, col);
      quad4(out, 'rubble', A, B, P(x1, y1 - 0.28, near1), P(x0, y0 - 0.28, near0), black);
      if (level > 1) {
        const x = (left + right) * 0.5,
          t = (near0 + near1) * 0.5 + 0.06;
        const h = lerp(y0, y1, 0.5) + 0.018;
        const d = 0.03 + detail(j + i * 2) * 0.091;
        quad4(
          out,
          'ashlar',
          P(x - d, h, t),
          P(x + d * 0.66, h, t + 0.16),
          P(x + d, h, t + 0.04),
          P(x - d * 0.57, h, t - 0.03),
          mix(moss, weather, 0.23),
        );
      }
    }
  }
}

// The photographed squared sandstone shaft, standing as the first pillar of the north nave row.
function pier(out, level) {
  const [u, v] = [-row, bay];
  const y = ground(u, v);
  rock(out, 'slab', u + 0.008, v, y - 0.17, 0.38, 1.27, 1.1, 3, level, weather);
  const stones = [0.28, 0.37, 0.35, 0.35, 0.34, 0.39, 0.29, 0.32, 0.28, 0.31];
  const groups =
    level === 0
      ? [
          [0, 3],
          [3, 6],
          [6, 8],
          [8, 10],
        ]
      : stones.map((_, i) => [i, i + 1]);
  let base = y + 0.2;
  for (const [i, j] of groups) {
    const h = stones.slice(i, j).reduce((a, b) => a + b, 0);
    const width = 1.06 - i * 0.033 + detail(i + 8) * 0.1;
    const x = u + (detail(i + 5) - 0.5) * 0.15,
      z = v + (detail(i * 7 + 6) - 0.5) * 0.092;
    const c = mix(
      i % 4 === 0 ? moss : rust,
      i % 3 === 0 ? weather : tan,
      0.34 + detail(i + 14) * 0.41,
    );
    rock(
      out,
      'ashlar',
      x,
      z,
      base - 0.047,
      Math.max(0.18, h + 0.062),
      width,
      1.04 - i * 0.025,
      i + 13,
      level,
      c,
    );
    base += h;
  }
}

// One wall run as stacked rubble pieces. Runs are along a (b fixed) or along b (a fixed).
function course(out, [a0, b0], [a1, b1], depth, tops, seed, level, pitchTarget = 1.6) {
  const alongA = Math.abs(a1 - a0) >= Math.abs(b1 - b0);
  const span = alongA ? a1 - a0 : b1 - b0;
  const n = Math.max(
    2,
    Math.round(Math.abs(span) / (level > 1 ? pitchTarget : pitchTarget * 1.6)),
  );
  if (level === 0) {
    // Preserve the full broken crest of each run as a low, closed stone ribbon.
    // The vertices and stepped head heights use the same rule as the closer authored courses.
    const stations = tops.map((top, i) => {
      const t = i / (tops.length - 1);
      const u = lerp(a0, a1, t), v = lerp(b0, b1, t);
      const y = ground(u, v);
      return { bottom: y - 0.15, top: y + top, u, v };
    });
    const edge = ({ u, v }, y, d) => P(u + (alongA ? 0 : d), y, v + (alongA ? d : 0));
    const d = depth * 0.48;
    const face = (a, b, c, d, color) => {
      const points = alongA === (span > 0) ? [a, b, c, d] : [a, d, c, b];
      quad4(out, 'rubble', ...points, color);
    };
    for (let i = 0; i < stations.length - 1; i++) {
      const a = stations[i], b = stations[i + 1];
      const p = edge(a, a.top, -d), q = edge(b, b.top, -d);
      const r = edge(b, b.top, d), s = edge(a, a.top, d);
      const p0 = edge(a, a.bottom, -d), q0 = edge(b, b.bottom, -d);
      const r0 = edge(b, b.bottom, d), s0 = edge(a, a.bottom, d);
      const c = mix(red, weather, 0.24 + detail(seed + i) * 0.42);
      face(p, s, r, q, mix(c, moss, 0.26));
      face(p0, p, q, q0, c);
      face(r0, r, s, s0, c);
      face(p0, q0, r0, s0, c);
      if (i === 0) face(s0, s, p, p0, c);
      if (i === stations.length - 2) face(q0, q, r, r0, c);
    }
    return;
  }
  const pitch = span / n;
  for (let j = 0; j < n; j++) {
    const t = (j + 0.5) / n;
    const u = alongA ? a0 + (j + 0.5) * pitch : a0,
      v = alongA ? b0 : b0 + (j + 0.5) * pitch;
    const y = ground(u, v);
    const at = Math.min(tops.length - 1, Math.round(t * (tops.length - 1)));
    const top = tops[at];
    const rows = level === 0 ? 1 : Math.max(1, Math.ceil(top / (level === 1 ? 0.67 : 0.36)));
    const h = (top + 0.15) / rows;
    const w = alongA ? Math.abs(pitch) : depth,
      d = alongA ? depth : Math.abs(pitch);
    for (let k = 0; k < rows; k++) {
      const q = detail(seed * 17 + j * 13 + k * 19);
      rock(
        out,
        'rubble',
        u + (alongA ? (q - 0.5) * Math.abs(pitch) * 0.081 : (q - 0.5) * 0.12),
        v + (alongA ? (q - 0.5) * 0.12 : (q - 0.5) * Math.abs(pitch) * 0.081),
        y - 0.15 + k * h,
        h + 0.031,
        w * (alongA ? 0.89 + q * 0.1 : 0.92 + q * 0.092),
        d * (alongA ? 0.92 + q * 0.092 : 0.89 + q * 0.1),
        seed * 15 + j + k * 7,
        level,
        mix(q > 0.81 ? moss : shadow, q > 0.61 ? weather : red, 0.42 + q * 0.5),
      );
    }
  }
}

// Outer walls as broken runs: each ~bay-long stretch survives or not by a fixed hash, low
// courses of 0.3-1.1 m. The photographed short red wall stands on the facade by the north corner.
function walls(out, level) {
  const runs = [];
  const stretch = (p0, p1, seed) => {
    const alongA = p0[1] === p1[1];
    const span = alongA ? p1[0] - p0[0] : p1[1] - p0[1];
    const n = Math.max(1, Math.round(Math.abs(span) / (bay * 0.75)));
    for (let i = 0; i < n; i++) {
      if (detail(seed * 5 + i * 3) < 0.36) continue;
      const s0 = (i + 0.06) / n,
        s1 = (i + 0.94) / n;
      const a = alongA ? [p0[0] + span * s0, p0[1]] : [p0[0], p0[1] + span * s0];
      const b = alongA ? [p0[0] + span * s1, p0[1]] : [p0[0], p0[1] + span * s1];
      const top = 0.3 + detail(seed + i * 7) * 0.8;
      runs.push([a, b, [top * 0.7, top, top * 0.85, top * 0.6], seed * 11 + i]);
    }
  };
  stretch([-side, T / 2 + 0.4], [-side, L - T / 2], 2);
  stretch([side, T / 2 + 0.4], [side, L - T / 2], 3);
  stretch([-side + T / 2, L - T / 2], [side - T / 2, L - T / 2], 4);
  stretch([2, T / 2], [side + T / 2, T / 2], 5);
  stretch([-side - T / 2 + 4.6, T / 2], [-2, T / 2], 6);
  // Sacristy and side-chapel partitions across both aisles at the chancel line.
  stretch([-side + T / 2, chancelLine], [-row, chancelLine], 7);
  stretch([row, chancelLine], [side - T / 2, chancelLine], 8);
  for (const [a, b, tops, seed] of runs) course(out, a, b, T * 0.9, tops, seed, level);
  // Photographed short red wall (heights read from the Commons photographs).
  course(
    out,
    [-side - T / 2 + 0.4, T / 2],
    [-side - T / 2 + 4.4, T / 2],
    T * 0.94,
    [2.69, 3.34, 3.28, 2.64, 0.94],
    1,
    level,
  );
  // Chancel step across the nave.
  course(
    out,
    [-row + 0.6, chancelLine],
    [row - 0.6, chancelLine],
    0.9,
    [0.35, 0.42, 0.38],
    9,
    level,
    2.2,
  );
}

// Pillar bases on the two nave rows, one per bay from the facade to the chancel.
function pillars(out, level) {
  for (const [r, a] of [-row, row].entries())
    for (let b = bay, i = 0; b < chancelLine - 1; b += bay, i++) {
      if (a === -row && b === bay) continue; // the standing shaft
      if (detail(r * 23 + i * 5 + 2) < 0.3) continue;
      const y = ground(a, b);
      const h = 0.25 + detail(r * 7 + i * 11) * 0.45;
      rock(
        out,
        'ashlar',
        a + (detail(i + r) - 0.5) * 0.2,
        b,
        y - 0.12,
        h,
        1.05,
        1.05,
        40 + r * 31 + i,
        level,
        mix(weather, tan, 0.3 + detail(i * 3 + r) * 0.5),
      );
    }
}

// Exposed reddish paving: portico slabs and patches of nave floor near the facade.
function exposedSurface(out, level) {
  const patches = [
    [-row, row, -portico + 0.3, -0.4],
    [-row + 0.8, -1.2, 2.4, 5.1],
    [1.6, row - 0.9, 3.1, 7.2],
    [-1.8, 2.2, chancelLine + 1.2, chancelLine + 4.4],
  ];
  // The photographed terracotta paving remains legible from above at the outer detail level.
  const segments = level < 2 ? 2 : 4;
  for (const [k, [left, right, a, b]] of patches.entries()) {
    const width = (right - left) / segments;
    for (let i = 0; i < segments; i++) {
      if (detail(i * 5 + k * 9) < 0.22) continue;
      const u = left + (i + 0.5) * width;
      const y = ground(u, (a + b) * 0.5);
      rock(
        out,
        'slab',
        u,
        (a + b) * 0.5 + 0.09 * detail(i + 7),
        y - 0.086,
        0.155,
        width * (0.91 + detail(i) * 0.06),
        (b - a) * (0.74 + detail(i + 3) * 0.19),
        29 + i + k * 17,
        level,
        mix(moss, tan, 0.37 + detail(i * k + 5) * 0.54),
      );
    }
  }
  if (level < 2) return;
  // Scattered fallen stones, mostly along the wall lines.
  const count = level === 2 ? 30 : 46;
  for (let i = 0; i < count; i++) {
    const along = detail(i * 5 + 3) * L;
    const lane = [-side + 1.3, -row, row, side - 1.3][i % 4];
    const u = lane + (detail(i * 7 + 2) - 0.5) * 2.4;
    const v = along;
    const r = 0.21 + detail(i * 13 + 15) * 0.41;
    rock(
      out,
      'rubble',
      u,
      v,
      ground(u, v) - 0.035,
      0.15 + detail(i + 11) * 0.23,
      r,
      r * 0.89,
      19 + i * 3,
      level,
      mix(moss, red, 0.48 + detail(i + 7) * 0.42),
    );
  }
}

function model(out, level) {
  stairs(out, level);
  pier(out, level);
  walls(out, level);
  pillars(out, level);
  exposedSurface(out, level);
}
export const buildSkyline = outward((out) => model(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => model(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => model(out, 2));
export const buildCloseup = outward((out) => model(out, 3));
export const buildMaster = buildCloseup;
