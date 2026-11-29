import { openArcade } from '../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  sandstone: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
};
const C = {
  face: rgb('bbab92'),
  trim: rgb('c8b69b'),
  rubble: rgb('a99579'),
  stone: rgb('b2a28b'),
};
const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const mix = (a, b, t) => a + t * (b - a);
const interpolate = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const at = ([x, z], h) => [x, h, z];
const xz = ([x, , z]) => [x, z];

function stoneCap(out, a, b, c, slot) {
  const y = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (Math.abs(y) < 0.00001) return;
  if (y < 0) tri(out, slot, a, c, b, C.stone);
  else tri(out, slot, a, b, c, C.stone);
}

function offsets(data, width) {
  const normals = data.slice(1).map((b, i) => wallFace(data[i].p, b.p).normal);
  return data.map((current, i) => {
    const last = normals[Math.max(i - 1, 0)];
    const next = normals[Math.min(i, normals.length - 1)];
    const half = (width * 0.5) / Math.max(0.93, 1 + last[0] * next[0] + last[1] * next[1]);
    const n = next.map((x, j) => (x + last[j]) * half);
    return {
      ...current,
      front: current.p.map((x, j) => x + n[j]),
      back: current.p.map((x, j) => x - n[j]),
    };
  });
}

function merlons(out, W, low, high, detail) {
  const n = Math.floor(W.length / (detail === 3 ? 2.9 : 4.22));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const u = W.length * t;
    const h = mix(low, high, t);
    fbox(out, 'ashlar', W, u - 0.71, u + 0.71, h - 0.21, h + 0.63, -0.58, 0.017, C.trim);
  }
}

function segment(out, A, B, from, to, style, detail) {
  if (to - from < 0.0005) return;
  const a = interpolate(A.front, B.front, from);
  const b = interpolate(A.front, B.front, to);
  const c = interpolate(A.back, B.back, to);
  const d = interpolate(A.back, B.back, from);
  if (distance(a, b) < 0.002 || distance(c, d) < 0.002) return;
  const bot0 = mix(A.base, B.base, from);
  const bot1 = mix(A.base, B.base, to);
  const top0 = mix(A.top, B.top, from);
  const top1 = mix(A.top, B.top, to);
  const slot = style === 'shore' ? 'rubble' : 'sandstone';
  const color = style === 'shore' ? C.rubble : C.face;
  quad4(out, slot, at(a, bot0), at(b, bot1), at(b, top1), at(a, top0), color);
  quad4(out, slot, at(c, bot1), at(d, bot0), at(d, top0), at(c, top1), color);
  stoneCap(out, at(a, top0), at(b, top1), at(c, top1), slot);
  stoneCap(out, at(a, top0), at(c, top1), at(d, top0), slot);
  if (from > 0) quad4(out, slot, at(d, bot0), at(a, bot0), at(a, top0), at(d, top0), color);
  if (to < 1) quad4(out, slot, at(b, bot1), at(c, bot1), at(c, top1), at(b, top1), color);
  if (style === 'parapet' && detail > 1) merlons(out, wallFace(a, b), top0, top1, detail);
}

function run(out, data, gate, detail) {
  const { width, kind } = data;
  const points = data.samples[detail].filter(
    ({ p }, i, list) => !i || distance(p, list[i - 1].p) > 0.022,
  );
  const walls = offsets(points, width);
  let station = 0;
  const marks = walls.map(({ p }, i) => {
    if (i) station += distance(walls[i - 1].p, p);
    return station;
  });
  const center = gate
    ? marks[walls.findIndex((point) => distance(gate.point, point.p) < 0.022)]
    : undefined;
  const low = center - (gate?.span ?? 0) * 0.5;
  const high = center + (gate?.span ?? 0) * 0.5;
  for (let i = 1; i < walls.length; i++) {
    const A = marks[i - 1];
    const B = marks[i];
    if (!gate || A >= high || B <= low) segment(out, walls[i - 1], walls[i], 0, 1, kind, detail);
    else {
      if (A < low) segment(out, walls[i - 1], walls[i], 0, (low - A) / (B - A), kind, detail);
      if (B > high) segment(out, walls[i - 1], walls[i], (high - A) / (B - A), 1, kind, detail);
    }
  }
  const [a, b] = [walls[0], walls.at(-1)];
  quad4(
    out,
    'sandstone',
    at(a.back, a.base),
    at(a.front, a.base),
    at(a.front, a.top),
    at(a.back, a.top),
    C.face,
  );
  quad4(
    out,
    'sandstone',
    at(b.front, b.base),
    at(b.back, b.base),
    at(b.back, b.top),
    at(b.front, b.top),
    C.face,
  );
}

function gate(out, item, width, detail) {
  const F = facade(item.point, item.axis);
  const edge = width * 0.61;
  const W = facade(xz(F.P(0, 0, edge)), F.along);
  const half = item.span * 0.5 + 0.32;
  openArcade(
    out,
    { ...W, length: half * 2 },
    {
      count: 1,
      start: -half,
      end: half,
      top: item.top,
      spring: item.grade + item.spring,
      bottom: item.grade - 1.95,
      depth: edge * 2,
      openRatio: item.width / (4 * half),
      steps: detail > 1 ? 9 : 6,
      slot: 'ashlar',
      color: C.trim,
    },
  );
  for (const sign of [-1, 1]) {
    const u = sign * half * 0.76;
    if (item.form === 'round') {
      const point = xz(W.P(u, 0, 0.34));
      const h = item.top + 0.51;
      lathe(
        out,
        'sandstone',
        point,
        [
          [item.grade - 1.36, 1.78, 1.73],
          [item.grade + 1.53, 1.78, 1.73],
          [h, 1.63, 1.57],
        ],
        detail > 1 ? 14 : 8,
        C.face,
      );
    } else {
      fbox(
        out,
        'sandstone',
        W,
        u - 0.72,
        u + 0.72,
        item.grade - 1.5,
        item.top + 0.32,
        -edge * 2 - 0.23,
        0.59,
        C.face,
      );
    }
    if (detail > 1)
      fbox(
        out,
        'ashlar',
        W,
        u - 0.81,
        u + 0.81,
        item.top + 0.28,
        item.top + 0.79,
        -0.65,
        0.64,
        C.trim,
      );
  }
  if (detail) {
    const band = item.grade + item.spring + item.width * 0.545;
    fbox(
      out,
      'ashlar',
      W,
      -item.width * 0.53,
      item.width * 0.53,
      band + 0.08,
      band + 0.31,
      0.02,
      0.22,
      C.stone,
    );
  }
  if (detail > 1) {
    const z = -edge * 2;
    quad4(
      out,
      'rubble',
      W.P(-item.width * 0.46, item.grade - 0.02, 0.39),
      W.P(item.width * 0.46, item.grade - 0.02, 0.39),
      W.P(item.width * 0.46, item.grade - 0.02, z),
      W.P(-item.width * 0.46, item.grade - 0.02, z),
      C.stone,
    );
  }
}

export function cityWallBuilders(site) {
  const build = (out, detail) => {
    for (const data of site.runs) {
      const opening = site.gates.find((item) => item.way === data.way);
      run(out, data, opening, detail);
      if (opening) gate(out, opening, data.width, detail);
    }
  };
  return {
    buildSkyline: (out) => build(out, 0),
    buildDistrict: (out) => build(out, 1),
    buildStreet: (out) => build(out, 2),
    buildCloseup: (out) => build(out, 3),
    buildMaster: (out) => build(out, 3),
  };
}
