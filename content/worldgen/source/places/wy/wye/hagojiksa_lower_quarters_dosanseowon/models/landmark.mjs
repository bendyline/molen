import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.99 },
  board: { slot: 'door', graph: 'wood_vertical', roughness: 0.98 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.97 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const tile = ['596675', '66717b', '667684', '6b7a89', '556474', '788390'].map(rgb);
const stone = ['aaa69a', 'b4aea0', 'bcb9ad', 'a09b91', 'c5bead'].map(rgb);
const cedar = ['8f775f', '876e58', '967e64', '79614e', 'a28c70', '846c54', '6b5647'].map(rgb);
const dark = rgb('53453c'),
  edgeWood = rgb('6c584a'),
  lime = rgb('ddd8ca'),
  warm = rgb('d0c6b2');
const roundTile = rgb('a5adb4'),
  under = rgb('92816e'),
  iron = rgb('3c3e39');
const {
  axis,
  front,
  shape: { roof, ranges, yardStair },
} = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
const box = (out, slot, a, b, y, h, v, w, c, bottom = false) =>
  fbox(out, slot, F, a, b, y, h, v, w, c, { bottom });
function face(out, slot, coords, c, direction) {
  const [a, b, r, d] = coords.map((row) => P(...row));
  const s = b.map((n, i) => n - a[i]),
    t = r.map((n, i) => n - a[i]);
  const n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]],
    m = P(...direction);
  const invert = n.reduce((sum, v, i) => sum + v * m[i], 0) < 0;
  if (d) quad4(out, slot, a, ...(invert ? [d, r, b] : [b, r, d]), c);
  else tri(out, slot, a, ...(invert ? [r, b] : [b, r]), c);
}
const alongRoof = (a, b, h) => {
  const p = Math.max(0, 1 - Math.abs((2 * (h - a)) / (b - a) - 1));
  return p * (0.381 + 0.619 * p);
};
const crossbar = (u, v) =>
  roof.eave +
  roof.rise * alongRoof(roof.back, roof.notchV, v) +
  0.112 * Math.pow(Math.abs(u) / 5.45, 4);
const side = (u, v, a, b) => {
  const hip = Math.min(1, (v - roof.back) / ((roof.notchV - roof.back) * 0.54));
  return (
    roof.eave +
    0.82 * alongRoof(a, b, u) * hip +
    0.124 * Math.pow((v - roof.back) / (roof.front - roof.back), 5)
  );
};
function height(u, v, level) {
  const main = v <= roof.notchV ? crossbar(u, v) : -Infinity;
  const wing =
    u <= roof.notchL
      ? side(u, v, roof.left, roof.notchL)
      : u >= roof.notchR
        ? side(u, v, roof.notchR, roof.right)
        : -Infinity;
  const highest = Math.max(main, wing),
    k = main >= wing ? u : v;
  const crest =
    main >= wing
      ? Math.abs(v - (roof.back + roof.notchV) / 2)
      : u < roof.notchL
        ? Math.abs(u - (roof.left + roof.notchL) / 2)
        : Math.abs(u - (roof.notchR + roof.right) / 2);
  const roll = level > 1 ? 0.032 * Math.pow(0.5 + 0.5 * Math.cos((k * 2 * Math.PI) / 0.237), 3) : 0;
  const ridge = level > 0 ? 0.105 * Math.max(0, 1 - crest / 0.214) : 0;
  return highest + roll + ridge;
}
function axisGrid(breaks, maxStep) {
  return breaks
    .slice(0, -1)
    .flatMap((a, i) => {
      const b = breaks[i + 1],
        count = Math.ceil((b - a) / maxStep);
      return Array.from({ length: count }, (_, k) => a + ((b - a) * k) / count);
    })
    .concat(breaks.at(-1));
}
function roofAssembly(out, level) {
  const { left, right, front, back, notchL, notchR, notchV } = roof;
  const u = axisGrid(
    [left, (left + notchL) / 2, notchL, notchR, (notchR + right) / 2, right],
    [1.244, 0.405, 0.185, 0.106][level],
  );
  const v = axisGrid(
    [back, (back + notchV) / 2, notchV, front],
    [1.133, 0.397, 0.18, 0.104][level],
  );
  const shape = (x, z, y = 0) => [x, height(x, z, level) + y, z];
  for (const [j, z] of v.slice(0, -1).entries())
    for (const [i, x] of u.slice(0, -1).entries()) {
      const w = u[i + 1],
        d = v[j + 1];
      if (z >= notchV && x >= notchL && w <= notchR) continue;
      const a = shape(x, z),
        b = shape(w, z),
        c = shape(w, d),
        e = shape(x, d);
      const midX = (x + w) / 2,
        midZ = (z + d) / 2;
      const crossBeam = midZ <= notchV && midX > notchL && midX < notchR;
      const tint = Math.floor(((crossBeam ? midX : midZ) + 16) / 0.237) % 7;
      const color = tint === 1 ? tile[2] : tint === 5 ? tile[0] : tile[1];
      face(out, 'tile', [a, b, c], color, [0, 1, 0]);
      face(out, 'tile', [a, c, e], color, [0, 1, 0]);
      if (level > 0) {
        const low = (p) => [p[0], p[1] - 0.109, p[2]];
        face(out, 'timber', [a, b, c].map(low), under, [0, -1, 0]);
        face(out, 'timber', [a, c, e].map(low), under, [0, -1, 0]);
      }
    }
  const boundaries = [
    [u.map((x) => [x, back]), [0, 0, -1]],
    [v.map((z) => [right, z]), [1, 0, 0]],
    [u.filter((x) => x >= notchR).map((x) => [x, front]), [0, 0, 1]],
    [v.filter((z) => z >= notchV).map((z) => [notchR, z]), [-1, 0, 0]],
    [u.filter((x) => x >= notchL && x <= notchR).map((x) => [x, notchV]), [0, 0, 1]],
    [v.filter((z) => z >= notchV).map((z) => [notchL, z]), [1, 0, 0]],
    [u.filter((x) => x <= notchL).map((x) => [x, front]), [0, 0, 1]],
    [v.map((z) => [left, z]), [-1, 0, 0]],
  ];
  for (const [points, n] of boundaries) {
    for (const [i, p] of points.slice(0, -1).entries()) {
      const q = points[i + 1];
      face(
        out,
        'tile',
        [shape(...p), shape(...q), shape(...q, -0.113), shape(...p, -0.113)],
        tile[i % tile.length],
        n,
      );
    }
    if (level > 0) {
      const a = points[0],
        b = points.at(-1);
      const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const isEave = !(n[2] > 0 && a[1] === front);
      const count = isEave ? Math.ceil(span / (level === 1 ? 0.419 : 0.228)) : 0;
      const sides = level === 1 ? 5 : 7;
      for (let i = 0; i < count; i++) {
        const f = (i + 0.5) / count,
          x = a[0] + (b[0] - a[0]) * f,
          z = a[1] + (b[1] - a[1]) * f;
        const y = height(x, z, level) - 0.043,
          c = [x + 0.005 * n[0], y, z + 0.005 * n[2]];
        const ring = (k) => {
          const q = (2 * Math.PI * k) / sides;
          return [
            c[0] + 0.064 * n[2] * Math.cos(q),
            y + 0.059 * Math.sin(q),
            c[2] + 0.064 * n[0] * Math.cos(q),
          ];
        };
        for (let k = 0; k < sides; k++) face(out, 'tile', [c, ring(k), ring(k + 1)], roundTile, n);
        if (level > 1 && i % 2 === 0) {
          const p = [x + n[0] * 0.003, y - 0.131, z + n[2] * 0.003];
          const q = [p[0] - n[0] * 0.416, p[1] + 0.059, p[2] - n[2] * 0.416];
          const point = (r, d) => [r[0] + 0.043 * d * n[2], r[1], r[2] + 0.043 * d * n[0]];
          face(
            out,
            'timber',
            [point(p, -1), point(p, 1), point(q, 1), point(q, -1)],
            dark,
            [0, -1, 0],
          );
        }
      }
    }
  }
  for (const r of [ranges.west, ranges.east]) {
    const a = r.left + 0.061,
      b = r.right - 0.043,
      z = r.front + 0.034,
      m = (a + b) / 2;
    const top = height(m, z, level) - 0.101;
    const ya = height(a, z, level) - 0.124,
      yb = height(b, z, level) - 0.124;
    face(
      out,
      'lime',
      [
        [a, 2.39, z],
        [b, 2.39, z],
        [b, yb, z],
        [a, ya, z],
      ],
      lime,
      [0, 0, 1],
    );
    face(
      out,
      'lime',
      [
        [a, ya, z],
        [b, yb, z],
        [m, top, z],
      ],
      lime,
      [0, 0, 1],
    );
    if (level > 0) {
      const rail = (ym) =>
        face(
          out,
          'timber',
          [
            [a, ym, z + 0.009],
            [b, ym, z + 0.009],
            [b, ym + 0.084, z + 0.009],
            [a, ym + 0.084, z + 0.009],
          ],
          edgeWood,
          [0, 0, 1],
        );
      rail(2.426);
      for (const s of [-1, 1]) {
        const edge = s < 0 ? a : b,
          h = s < 0 ? ya : yb;
        face(
          out,
          'timber',
          [
            [edge, h - 0.094, z + 0.012],
            [m, top - 0.094, z + 0.012],
            [m, top, z + 0.012],
            [edge, h, z + 0.012],
          ],
          cedar[s < 0 ? 1 : 3],
          [0, 0, 1],
        );
      }
    }
  }
}

function upperWall(out, level, a, b, direction) {
  const count = level === 0 ? 1 : level === 1 ? 4 : 11;
  const row = (i) => a.map((x, j) => x + ((b[j] - x) * i) / count);
  for (let i = 0; i < count; i++) {
    const [x, z] = row(i),
      [u, v] = row(i + 1);
    face(
      out,
      'lime',
      [
        [x, 2.595, z],
        [u, 2.595, v],
        [u, height(u, v, level) - 0.107, v],
        [x, height(x, z, level) - 0.107, z],
      ],
      lime,
      direction,
    );
  }
}

function terraSteps(out, level) {
  const r = yardStair;
  for (let i = 0; i < r.steps; i++) {
    const v = r.tip + ((r.join - r.tip) * i) / r.steps,
      n = r.tip + ((r.join - r.tip) * (i + 1)) / r.steps;
    const h = r.ground + ((r.height - r.ground) * (i + 1)) / r.steps;
    box(
      out,
      'tread',
      r.center - r.half,
      r.center + r.half,
      r.ground - 0.124,
      h,
      n - 0.016,
      v + 0.014,
      stone[(i + 1) % stone.length],
    );
    if (level > 1)
      face(
        out,
        'tread',
        [
          [r.center - 0.011, h + 0.004, n + 0.033],
          [r.center + 0.014, h + 0.004, n + 0.033],
          [r.center + 0.012, h + 0.004, v - 0.024],
          [r.center - 0.009, h + 0.004, v - 0.024],
        ],
        stone[0],
        [0, 1, 0],
      );
  }
}
function woodPanel(out, level, a, b, y, h, v, index) {
  box(out, 'board', a, b, y, h, v - 0.036, v + 0.025, cedar[index % cedar.length], true);
  if (level > 0) {
    for (const d of [0.203, 0.463, 0.751]) {
      const q = y + (h - y) * d;
      face(
        out,
        'timber',
        [
          [a + 0.013, q, v + 0.034],
          [b - 0.011, q, v + 0.034],
          [b - 0.013, q + 0.046, v + 0.034],
          [a + 0.018, q + 0.046, v + 0.034],
        ],
        edgeWood,
        [0, 0, 1],
      );
    }
    for (let j = 1; j < 6; j++) {
      const x = a + ((b - a) * j) / 6;
      face(
        out,
        'board',
        [
          [x, y + 0.021, v + 0.03],
          [x + 0.01, y + 0.022, v + 0.03],
          [x + 0.011, h - 0.012, v + 0.03],
          [x, h - 0.013, v + 0.03],
        ],
        cedar[(index + j) % cedar.length],
        [0, 0, 1],
      );
    }
    if (level > 1) {
      const x = a + (b - a) * 0.62,
        q = y + (h - y) * 0.487;
      face(
        out,
        'paint',
        [
          [x - 0.029, q - 0.014, v + 0.038],
          [x + 0.033, q - 0.01, v + 0.038],
          [x + 0.031, q + 0.014, v + 0.038],
          [x - 0.027, q + 0.017, v + 0.038],
        ],
        iron,
        [0, 0, 1],
      );
    }
  }
}
function rearRange(out, level) {
  const r = ranges.rear,
    D = r.floor,
    wall = -1.62;
  box(out, 'stone', r.left, r.right, r.y0, D - 0.235, r.back, r.front, stone[0]);
  box(
    out,
    'tread',
    r.left + 0.003,
    r.right - 0.007,
    D - 0.24,
    D - 0.176,
    r.back,
    r.front,
    stone[2],
    true,
  );
  box(
    out,
    'timber',
    r.left + 0.032,
    r.right - 0.031,
    D - 0.093,
    D,
    r.back + 0.1,
    r.front + 0.023,
    cedar[1],
    true,
  );
  box(out, 'lime', r.left, r.right, D - 0.09, 2.703, r.back - 0.03, r.back + 0.111, lime, true);
  upperWall(out, level, [r.left, r.back - 0.031], [r.right, r.back - 0.031], [0, 0, -1]);
  for (const s of [-1, 1]) {
    const x = s < 0 ? r.left : r.right;
    box(out, 'lime', x - 0.029, x + 0.031, D - 0.181, 2.715, r.back, r.front, lime, true);
    upperWall(out, level, [x + s * 0.033, r.back - 0.024], [x + s * 0.033, r.front], [s, 0, 0]);
  }
  box(out, 'lime', r.left, r.right, D + 1.423, 2.672, wall - 0.056, wall + 0.041, lime, true);
  for (const [i, [a, b]] of [
    [r.left, -1.89],
    [-1.89, -1.23],
    [-1.23, -0.62],
    [-0.62, 0.18],
    [0.18, 0.96],
    [0.96, 1.95],
    [1.95, r.right],
  ].entries()) {
    if (i === 2) {
      box(
        out,
        'board',
        a - 0.041,
        a + 0.021,
        D + 0.046,
        D + 1.394,
        wall - 0.418,
        wall + 0.018,
        cedar[4],
        true,
      );
    } else woodPanel(out, level, a + 0.012, b - 0.011, D + 0.054, D + 1.407, wall + 0.047, i);
  }
  for (const x of [-1.814, 0.058, 1.971]) {
    box(
      out,
      'tread',
      x - 0.18,
      x + 0.174,
      D - 0.177,
      D - 0.075,
      r.front - 0.179,
      r.front + 0.128,
      stone[1],
    );
    box(
      out,
      'post',
      x - 0.09,
      x + 0.096,
      D - 0.085,
      2.754,
      r.front - 0.123,
      r.front + 0.052,
      cedar[4],
      true,
    );
  }
  box(
    out,
    'timber',
    r.left + 0.021,
    r.right - 0.019,
    2.571,
    2.754,
    r.front - 0.19,
    r.front + 0.085,
    edgeWood,
    true,
  );
  if (level > 0)
    for (let i = 0; i < 23; i++) {
      const x = -2.03 + i * 0.173;
      face(
        out,
        'timber',
        [
          [x, D + 0.004, wall + 0.124],
          [x + 0.012, D + 0.004, wall + 0.124],
          [x + 0.011, D + 0.004, r.front - 0.02],
          [x, D + 0.004, r.front - 0.02],
        ],
        cedar[(i + 3) % cedar.length],
        [0, 1, 0],
      );
    }
}
function westRange(out, level) {
  const r = ranges.west,
    D = r.floor,
    b = -0.631;
  box(out, 'stone', r.left, r.right, r.y0, D - 0.076, b, r.front, stone[0]);
  box(out, 'tread', r.left, r.right + 0.084, D - 0.098, D, b, r.front, stone[2], true);
  box(out, 'lime', r.left - 0.045, r.left + 0.048, D - 0.031, 2.745, b, r.front, lime, true);
  upperWall(out, level, [r.left - 0.047, b], [r.left - 0.047, r.front], [-1, 0, 0]);
  box(out, 'lime', r.left, r.right, D - 0.031, 2.745, r.front - 0.11, r.front + 0.013, warm, true);
  box(out, 'lime', r.right - 0.129, r.right + 0.02, D + 1.641, 2.761, b, r.front, lime, true);
  box(out, 'lime', r.right - 0.137, r.right + 0.018, D + 0.002, D + 1.682, b, 0.48, warm, true);
  box(
    out,
    'lime',
    r.right - 0.137,
    r.right + 0.018,
    D + 0.002,
    D + 1.682,
    2.178,
    2.713,
    lime,
    true,
  );
  const f = { P: (u, y, d) => P(r.right + d, y, -u) };
  fbox(out, 'board', f, -4.46, -2.757, D + 0.058, D + 1.622, -0.069, 0.048, cedar[2], {
    bottom: true,
  });
  fbox(out, 'lime', f, -2.168, -0.482, D + 0.002, D + 1.62, -0.453, -0.304, lime, { bottom: true });
  if (level > 0) {
    for (const v of [2.831, 3.276, 3.684, 4.103, 4.459])
      box(
        out,
        'post',
        r.right + 0.046,
        r.right + 0.064,
        D + 0.054,
        D + 1.626,
        v - 0.021,
        v + 0.018,
        cedar[3],
        true,
      );
    for (const h of [0.291, 0.693, 1.093, 1.477])
      box(
        out,
        'timber',
        r.right + 0.048,
        r.right + 0.078,
        D + h,
        D + h + 0.054,
        2.805,
        4.429,
        edgeWood,
        true,
      );
  }
  for (const [i, v] of [b + 0.123, 0.531, 2.183, 2.717, 4.443].entries())
    box(
      out,
      'post',
      r.right - 0.077,
      r.right + 0.068,
      D + 0.005,
      2.759,
      v - 0.075,
      v + 0.079,
      cedar[(i + 2) % cedar.length],
      true,
    );
  box(out, 'timber', r.right - 0.087, r.right + 0.078, 2.558, 2.754, b, r.front, edgeWood, true);
}
function eastRange(out, level) {
  const r = ranges.east,
    D = r.floor,
    b = -0.631,
    v = r.front;
  const a = r.left,
    l = a + 0.397,
    m = a + 0.748,
    n = a + 1.133,
    k = a + 1.455;
  box(out, 'stone', r.left, r.right, r.y0, D - 0.089, b, v - 0.158, stone[0]);
  box(out, 'tread', r.left - 0.075, r.right, D - 0.1, D - 0.019, b, v - 0.141, stone[2], true);
  for (const [x, w] of [
    [a, l],
    [m, n],
    [k, r.right],
  ])
    box(out, 'lime', x, w, D - 0.343, D + 0.033, v - 0.162, v + 0.027, lime, true);
  for (const [lo, hi] of [
    [l, m],
    [n, k],
  ])
    face(
      out,
      'tread',
      [
        [lo, D - 0.328, v - 0.171],
        [hi, D - 0.328, v - 0.171],
        [hi, D - 0.101, v - 0.171],
        [lo, D - 0.101, v - 0.171],
      ],
      dark,
      [0, 0, 1],
    );
  box(out, 'tread', r.left, r.right, D - 0.346, D - 0.307, v - 0.151, v + 0.047, stone[1], true);
  box(out, 'lime', r.left, r.right, D - 0.101, 2.735, v - 0.151, v + 0.028, lime, true);
  box(out, 'lime', r.right - 0.112, r.right + 0.046, D - 0.048, 2.744, b, v, lime, true);
  upperWall(out, level, [r.right + 0.047, b], [r.right + 0.047, v], [1, 0, 0]);
  box(out, 'lime', r.left - 0.015, r.left + 0.147, D - 0.019, 2.733, b, v - 0.343, warm, true);
  for (const h of [0.498, 1.089, 1.56, 2.153])
    box(out, 'timber', r.left, r.right, D + h, D + h + 0.069, v + 0.022, v + 0.05, cedar[3], true);
  for (const z of [b + 0.101, 0.897, 2.289, 3.557, v - 0.127])
    box(
      out,
      'post',
      r.left - 0.064,
      r.left + 0.068,
      D - 0.061,
      2.761,
      z - 0.068,
      z + 0.07,
      cedar[4],
      true,
    );
  box(
    out,
    'tread',
    r.left - 0.157,
    r.left + 0.171,
    D - 0.092,
    D + 0.009,
    v - 0.096,
    v + 0.119,
    stone[2],
    true,
  );
  box(
    out,
    'post',
    r.left - 0.085,
    r.left + 0.09,
    D + 0.003,
    2.765,
    v - 0.039,
    v + 0.086,
    cedar[4],
    true,
  );
  if (level > 0) {
    for (const h of [0.548, 1.411, 2.046])
      box(
        out,
        'timber',
        r.left - 0.036,
        r.left - 0.014,
        D + h,
        D + h + 0.071,
        b,
        v - 0.18,
        edgeWood,
        true,
      );
    for (const [i, z] of [0.25, 0.83, 1.25, 1.87, 2.413, 2.969, 3.573].entries())
      face(
        out,
        'board',
        [
          [r.left - 0.022, D + 0.378, z],
          [r.left - 0.022, D + 0.378, z + 0.328],
          [r.left - 0.022, D + 1.538, z + 0.328],
          [r.left - 0.022, D + 1.538, z],
        ],
        cedar[(i + 2) % cedar.length],
        [-1, 0, 0],
      );
  }
}

function build(out, level) {
  rearRange(out, level);
  westRange(out, level);
  eastRange(out, level);
  terraSteps(out, level);
  roofAssembly(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
