import {
  abox,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.99 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.96 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
};

const { axis, front, shape } = site;
const { outlineUv, ground, foundation, entry, southTower, northTower, rear } = shape;
const western = [-front[0], 0, -front[1]];
const eastern = [front[0], 0, front[1]];
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const P = (u, y, v) => {
  const [x, z] = X([u, v]);
  return [x, y, z];
};
const masonry = ['b19e80', 'b6a285', 'b7a488', 'af9c80', 'b4a284', 'b4a187', 'ae9d82'].map(rgb);
const clay = ['b58455', 'b68656', 'ba8a5c', 'b38457', 'b78454', 'bb8b5c', 'b68757'].map(rgb);
const buff = rgb('c0ae92');
const warm = rgb('b4a07f');
const lintel = rgb('aa987d');
const sill = rgb('a89377');
const shaded = rgb('877860');
const stoneBase = rgb('9d8a70');
const soot = rgb('3c3430');
const vault = rgb('a39279');
const iron = rgb('626259');
const eave = rgb('8e765d');

function face(out, slot, ps, color, desired) {
  const [a, b, c] = ps;
  const norm = [
    (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
    (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
  ];
  const aligned = norm.reduce((d, n, i) => d + n * desired[i], 0) > 0;
  if (ps.length === 3) {
    tri(out, slot, a, ...(aligned ? [b, c] : [c, b]), color);
  } else {
    quad4(out, slot, a, ...(aligned ? [b, c, ps[3]] : [ps[3], c, b]), color);
  }
}
function clip(side) {
  const cut = entry.center + side * entry.half;
  const out = [];
  for (const [i, p] of outlineUv.entries()) {
    const j = (i + 1) % outlineUv.length;
    const q = outlineUv[j];
    const d = (p[0] - cut) * side;
    const e = (q[0] - cut) * side;
    if (d >= 0) out.push([...p, ground[i]]);
    if (d < 0 !== e < 0) {
      const t = d / (d - e);
      out.push([cut, p[1] + t * (q[1] - p[1]), ground[i] + t * (ground[j] - ground[i])]);
    }
  }
  return outwardRing(out);
}
const rings = [clip(-1), clip(1)];
const elevations = [northTower, southTower];
function reduceWing(ring, level) {
  if (level > 0) return ring;
  const retained = ring.filter(([u], i) => {
    if (Math.abs(Math.abs(u - entry.center) - entry.half) < 1e-5) return true;
    const a = ring[(i + ring.length - 1) % ring.length];
    const b = ring[i];
    const c = ring[(i + 1) % ring.length];
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const corner = ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) / (ab * bc);
    return Math.abs(corner) > 0.35 || i % 3 === 0;
  });
  return retained;
}
function plane(out, F, l, r, lo, hi, slot, color, d = 0) {
  if (r - l < 1e-5 || hi - lo < 1e-5) return;
  quad4(out, slot, F.P(l, lo, d), F.P(r, lo, d), F.P(r, hi, d), F.P(l, hi, d), color);
}
function embrasure(out, F, [l, r, y, height], lo, hi, level, color) {
  const h = Math.min((r - l) * 0.7, height * 0.3);
  const t = y + height;
  const lInset = l + (r - l) * 0.23;
  const rInset = r - (r - l) * 0.23;
  const d = -0.18;
  plane(out, F, 0, l, lo, hi, 'rubble', color);
  plane(out, F, r, F.length, lo, hi, 'rubble', color);
  plane(out, F, l, r, lo, y, 'rubble', color);
  plane(out, F, l, r, t, hi, 'rubble', color);
  tri(out, 'rubble', F.P(l, t - h), F.P(lInset, t), F.P(l, t), color);
  tri(out, 'rubble', F.P(r, t - h), F.P(r, t), F.P(rInset, t), color);
  const ring = [
    [l, y],
    [r, y],
    [r, t - h],
    [rInset, t],
    [lInset, t],
    [l, t - h],
  ];
  const back = ring.map(([s, p]) => F.P(s, p, d));
  for (let i = 1; i + 1 < ring.length; i++) tri(out, 'dark', back[0], back[i], back[i + 1], soot);
  for (const [i, [s, p]] of ring.entries()) {
    const j = (i + 1) % ring.length;
    const [u, q] = ring[j];
    quad4(
      out,
      level < 2 ? 'rubble' : 'ashlar',
      F.P(s, p),
      F.P(u, q),
      back[j],
      back[i],
      i === 0 ? sill : shaded,
    );
    if (level <= 1) continue;
    const w = i === 0 ? 0.13 : 0.083;
    const norm = [q - p, s - u];
    const scale = w / Math.hypot(...norm);
    quad4(
      out,
      'ashlar',
      F.P(s, p, 0.015),
      F.P(u, q, 0.015),
      F.P(u + norm[0] * scale, q + norm[1] * scale, 0.015),
      F.P(s + norm[0] * scale, p + norm[1] * scale, 0.015),
      i === 0 ? sill : lintel,
    );
  }
}
function wing(out, ring, tower, level, wingIndex) {
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    const F = wallFace(X(a), X(b));
    const tone = masonry[(i * 3 + wingIndex) % masonry.length];
    const portalSide =
      Math.abs(a[0] - b[0]) < 1e-5 && Math.abs(Math.abs(a[0] - entry.center) - entry.half) < 1e-5;
    if (portalSide) {
      // The passage wall ends at the two-centred spring line; the vault seats on it.
      plane(out, F, 0, F.length, foundation, entry.spring, 'rubble', vault);
      plane(out, F, 0, F.length, entry.chamber - 0.041, tower.eaves, 'rubble', tone);
      continue;
    }
    const footA = a[2] + 0.28;
    const footB = b[2] + 0.28;
    const eaves = tower.eaves - 0.27;
    quad4(
      out,
      'foundation',
      F.P(0, foundation),
      F.P(F.length, foundation),
      F.P(F.length, footB),
      F.P(0, footA),
      stoneBase,
    );
    const mid = Math.max(...ground) + 0.685;
    quad4(
      out,
      'rubble',
      F.P(0, footA),
      F.P(F.length, footB),
      F.P(F.length, mid),
      F.P(0, mid),
      tone,
    );
    const faceEast = F.normal[0] * front[0] + F.normal[1] * front[1] > -0.43;
    const hasWindow = level > 0 && faceEast && F.length > 1.22 && (i + wingIndex * 2) % 2 === 0;
    const lowerOpening =
      level > 1 && faceEast && F.length > 1.28 && (a[1] + b[1]) / 2 > 4.6 && i % 3 === 0;
    const split = lowerOpening ? 13.806 : mid;
    if (lowerOpening) {
      const x = F.length * 0.44;
      embrasure(out, F, [x - 0.185, x + 0.185, eaves - 11.806, 1.434], mid, split, level, tone);
    }
    if (hasWindow) {
      const w = Math.min(F.length * 0.54, 0.67 + (i % 3) * 0.068);
      const u = F.length * 0.53;
      embrasure(
        out,
        F,
        [u - w / 2, u + w / 2, tower.eaves - 2.57 - (i % 3) * 0.13, 1.22],
        split,
        eaves,
        level,
        tone,
      );
    } else {
      plane(out, F, 0, F.length, split, eaves, 'rubble', tone);
    }
    plane(out, F, 0, F.length, eaves, tower.eaves, 'ashlar', lintel);
    if (level > 1 && faceEast && F.length > 1.18) {
      const holes = Math.max(1, Math.floor(F.length / 2.22));
      for (let n = 0; n < holes; n++) {
        const y = tower.eaves - 3.93 - (i % 3) * 0.31 + (n % 2) * 0.48;
        const u = (F.length * (n + 0.48)) / holes;
        const w = 0.065 + ((n + i) % 3) * 0.034;
        plane(out, F, u - w, u + w, y, y + 0.156, 'dark', shaded, 0.009);
      }
    }
  }
}
function scaleRing(ring, center, amount) {
  return ring.map(([u, v]) => [
    center[0] + (u - center[0]) * amount,
    center[1] + (v - center[1]) * amount,
  ]);
}
function roofHull(points) {
  const sorted = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (sequence) => {
    const chain = [];
    for (const p of sequence) {
      while (chain.length > 1) {
        const a = chain.at(-2),
          b = chain.at(-1);
        const turn = (b[0] - a[0]) * (p[1] - b[1]) - (b[1] - a[1]) * (p[0] - b[0]);
        if (turn > 1e-6) break;
        chain.pop();
      }
      chain.push(p);
    }
    return chain.slice(0, -1);
  };
  return outwardRing([...half(sorted), ...half(sorted.reverse())]);
}
function tileRise(out, plan, center, eaves, peak, level) {
  const ring = roofHull(plan);
  const stops =
    level < 2
      ? [
          [1.018, eaves],
          [0.86, eaves + (peak - eaves) * 0.07],
          [0, peak],
        ]
      : [
          [1.018, eaves],
          [0.955, eaves + (peak - eaves) * 0.027],
          [0.788, eaves + (peak - eaves) * 0.13],
          [0.58, eaves + (peak - eaves) * 0.34],
          [0.326, eaves + (peak - eaves) * 0.622],
          [0, peak],
        ];
  let lower = scaleRing(ring, center, 0.98);
  let y0 = eaves - 0.075;
  for (const [j, [size, y]] of stops.entries()) {
    const upper = scaleRing(ring, center, size);
    for (const [i, a] of lower.entries()) {
      const k = (i + 1) % lower.length;
      const b = lower[k];
      if (j === 0) {
        face(
          out,
          'tile',
          [P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(center[0], y0, center[1])],
          eave,
          [0, -1, 0],
        );
      }
      const pts = [P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(upper[k][0], y, upper[k][1])];
      if (size > 0) pts.push(P(upper[i][0], y, upper[i][1]));
      face(out, 'tile', pts, j === 0 ? eave : clay[(i * 3 + (j % 2)) % clay.length], [
        0,
        j === 0 ? -1 : 1,
        0,
      ]);
    }
    lower = upper;
    y0 = y;
  }
  if (level > 1) {
    const [x, , z] = P(center[0], peak, center[1]);
    abox(
      out,
      'metal',
      [x - 0.038, peak - 0.04, z - 0.038],
      [x + 0.038, peak + 1.324, z + 0.038],
      iron,
    );
  }
}
function portalEdge(u, side) {
  const intersections = [];
  for (const [i, a] of outlineUv.entries()) {
    const b = outlineUv[(i + 1) % outlineUv.length];
    if (u < a[0] === u < b[0]) continue;
    const t = (u - a[0]) / (b[0] - a[0]);
    intersections.push(a[1] + (b[1] - a[1]) * t);
  }
  return side < 0 ? Math.min(...intersections) : Math.max(...intersections);
}
function portal(out, level) {
  const half = entry.half;
  const H = entry.chamber;
  const path = pointedArch(half, entry.rise, level === 0 ? 4 : 10);
  const at = (x, y, side, depth = 0) => {
    const u = x + entry.center;
    return P(
      u,
      y + entry.spring,
      portalEdge(Math.min(entry.center + half, Math.max(entry.center - half, u)), side) +
        side * depth,
    );
  };
  for (let i = 0; i + 1 < path.length; i++) {
    const [x, y] = path[i];
    const [u, w] = path[i + 1];
    const inward = P(-(x + u) * 0.47, -1, 0);
    face(out, 'rubble', [at(x, y, -1), at(u, w, -1), at(u, w, 1), at(x, y, 1)], vault, inward);
    for (const side of [-1, 1]) {
      const outward = side < 0 ? western : eastern;
      face(
        out,
        'rubble',
        [
          at(x, y, side),
          at(u, w, side),
          at(u, H - entry.spring, side),
          at(x, H - entry.spring, side),
        ],
        masonry[1],
        outward,
      );
      if (level === 0) continue;
      const border = (a, b) => [a, b + 0.215 - Math.abs(a) * 0.049];
      const [a, b] = border(x, y);
      const [c, d] = border(u, w);
      face(
        out,
        'ashlar',
        [
          at(x, y, side, 0.046),
          at(u, w, side, 0.046),
          at(c, d, side, 0.046),
          at(a, b, side, 0.046),
        ],
        i % 3 === 0 ? buff : lintel,
        outward,
      );
      face(
        out,
        'ashlar',
        [at(x, y, side), at(u, w, side), at(u, w, side, 0.046), at(x, y, side, 0.046)],
        sill,
        inward,
      );
    }
  }
  face(
    out,
    'ashlar',
    [
      at(-half, H - entry.spring, -1),
      at(half, H - entry.spring, -1),
      at(half, H - entry.spring, 1),
      at(-half, H - entry.spring, 1),
    ],
    warm,
    [0, 1, 0],
  );
}
function block(out, slot, a, b, lo, hi, v0, v1, color) {
  const A = P(a, lo, v0),
    B = P(b, lo, v0),
    C = P(b, hi, v0),
    D = P(a, hi, v0);
  const G = P(a, lo, v1),
    H = P(b, lo, v1),
    I = P(b, hi, v1),
    J = P(a, hi, v1);
  face(out, slot, [A, B, C, D], color, western);
  face(out, slot, [G, H, I, J], color, eastern);
  face(out, slot, [A, G, J, D], color, P(-1, 0, 0));
  face(out, slot, [B, H, I, C], color, P(1, 0, 0));
  face(out, slot, [D, C, I, J], color, [0, 1, 0]);
}
function finish(out, level) {
  const width = rear.u1 - rear.u0;
  const center = (rear.u0 + rear.u1) * 0.5;
  const y = rear.y;
  const base = entry.chamber - 0.043;
  const [v0, v1] = [rear.v, rear.v + 1.139];
  const rearLeft = P(rear.u1, 0, v0);
  const rearRight = P(rear.u0, 0, v0);
  const F = wallFace([rearLeft[0], rearLeft[2]], [rearRight[0], rearRight[2]]);
  if (level > 1) {
    for (const u of [center - 1.86, center + 1.61]) {
      const s = rear.u1 - u;
      const y = 12.59;
      const f = { ...F, P: (t, h, d = 0) => F.P(t, h, d + 0.216) };
      plane(out, f, s - 0.287, s + 0.287, y, y + 1.37, 'dark', soot);
      const p = f.P(s - 0.287, y + 1.37),
        q = f.P(s + 0.287, y + 1.37);
      face(out, 'dark', [p, q, f.P(s, y + 1.65)], soot, western);
    }
  }
  block(out, 'rubble', rear.u0, rear.u1, base, y, v0, v1, masonry[1]);
  const battlements = [
    [0, 0.97, 3.57],
    [0.97, 1.59, 2.84],
    [1.59, 2.49, 3.47],
    [3.04, 4.11, 1.56],
    [4.11, 5.27, 3.18],
    [5.27, 6.11, 4.67],
    [6.11, 7.59, rear.rise + 0.54],
    [7.59, 8.37, 4.51],
    [8.37, 9.58, 3.04],
    [9.58, 10.57, 1.47],
    [10.82, 11.68, 3.43],
    [11.68, 12.25, 2.82],
    [12.25, width, 3.69],
  ];
  for (const [a, b, h] of battlements)
    block(
      out,
      'rubble',
      rear.u0 + a,
      rear.u0 + b,
      y - 0.036,
      y + h,
      v0,
      v1,
      masonry[Math.round(a * 3) % masonry.length],
    );
  if (level > 1) {
    for (const y of [9.547, 15.431]) {
      const side = portalEdge(entry.center, 1);
      const [x, , z] = P(entry.center, 0, side + 0.037);
      const F = wallFace([x - axis[0], z - axis[1]], [x + axis[0], z + axis[1]]);
      plane(out, F, 0.826, 1.153, y, y + 1.319, 'dark', soot);
      plane(out, F, 0.732, 1.246, y - 0.114, y, 'ashlar', lintel);
    }
  }
  const small = [
    [-2.276, -3.939],
    [2.827, -3.939],
    [2.869, 1.955],
    [1.533, 2.417],
    [-0.957, 2.472],
    [-2.319, 1.928],
  ];
  const roofY = 20.75;
  for (const [i, a] of outwardRing(small).entries()) {
    const b = outwardRing(small)[(i + 1) % small.length];
    const F = wallFace(X(a), X(b));
    plane(out, F, 0, F.length, entry.chamber - 0.075, roofY, 'rubble', warm);
  }
  tileRise(out, small, [entry.center - 0.145, -0.618], roofY, 26.52, level);
  if (level > 1) {
    for (const [u, v, y] of [
      [12.382, -3.918, 25.04],
      [-11.85, -0.637, 25.67],
    ]) {
      block(out, 'rubble', u - 0.445, u + 0.445, y - 1.08, y + 2.03, v - 0.445, v + 0.445, lintel);
      block(out, 'ashlar', u - 0.542, u + 0.542, y + 2.03, y + 2.24, v - 0.539, v + 0.539, warm);
    }
  }
}
function build(out, level) {
  for (const [i, source] of rings.entries()) {
    const ring = reduceWing(source, level);
    const tower = elevations[i];
    wing(out, ring, tower, level, i);
    tileRise(out, ring, tower.roofCenter, tower.eaves, tower.peak, level);
  }
  portal(out, level);
  finish(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
