import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  block,
  face,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import fit from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.96),
  stone: surface('foundation', 'stone_limestone_raw', 0.98),
  wood: surface('door', 'wood_plain', 0.93),
  roof: surface('roof', 'tile_ceramic', 0.88),
};
const tones = palette({
  white: 'dcded8',
  yard: 'ded6be',
  gold: 'bea270',
  gilded: 'af8e55',
  foundation: '868c8e',
  shadow: '494f49',
  green: '4b5d47',
  sash: 'a0a38d',
  clay: 'b77453',
  oldClay: 'a5654d',
  ridge: '865947',
  mortar: 'ddd3b9',
  iron: '464442',
});
const {
  plan,
  grade,
  base,
  axes: { right, back },
} = fit;
const [streetS, streetN, joinN, tailN, tailS, notchE, notchM, notchW, joinS] = plan;
const houseEave = 3.42,
  houseRidge = 6.81,
  wingEave = 2.76;
const at = (p, y) => [p[0], y, p[1]];
const along = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const halfway = (pair) => along(pair[0], pair[1], 0.5);
const world = ([x, y, z]) => [x * right[0] + z * back[0], y, x * right[1] + z * back[1]];
const rotate = (out) =>
  Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((key) => [
      key,
      (slot, ref, points, normal, uv, color) =>
        out[key](slot, ref, points.map(world), world(normal), uv, color),
    ]),
  );

function edge(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz),
    n = [dz / length, 0, -dx / length];
  const p = (u, y, d = 0) => {
    const [x, z] = along(a, b, u);
    return [x + n[0] * d, y, z + n[2] * d];
  };
  return {
    p,
    n,
    polygon(out, slot, trace, d, color) {
      const triangles = earcut(trace.flat(), null, 2);
      for (let k = 0; k < triangles.length; k += 3)
        face(
          out,
          slot,
          triangles.slice(k, k + 3).map((i) => p(...trace[i], d)),
          n,
          color,
        );
    },
    panel(out, slot, u, v, y, h, d, color) {
      face(out, slot, [p(u, y, d), p(v, y, d), p(v, h, d), p(u, h, d)], n, color);
    },
    stroke(out, slot, a, b, d, r, color) {
      beam(out, slot, p(...a, d), p(...b, d), r, r, color);
    },
  };
}
const front = edge(streetS, streetN);
function walls(out) {
  for (const [i, a] of plan.entries()) {
    const j = (i + 1) % plan.length,
      f = edge(a, plan[j]);
    const h = i === 1 ? houseEave : i === 0 || i === 8 ? houseEave : wingEave;
    // The main and rear north eaves meet along this archived corner.
    f.panel(out, 'plaster', 0, 1, base, h, 0, i === 0 ? tones.white : tones.yard);
    face(
      out,
      'stone',
      [
        f.p(0, base, 0.009),
        f.p(1, base, 0.009),
        f.p(1, grade[j] + 0.56, 0.009),
        f.p(0, grade[i] + 0.56, 0.009),
      ],
      f.n,
      tones.foundation,
    );
  }
}
function roofSegment(out, a, b, y0, y1, r0, r1, lod, clay) {
  const m = at(halfway(a), r0),
    n = at(halfway(b), r1);
  for (let i = 0; i < 2; i++) {
    const v = at(a[i], y0),
      w = at(b[i], y1);
    face(out, 'roof', [v, w, n, m], [0, 1, 0], clay);
    beam(out, 'plaster', at(a[i], y0 - 0.042), at(b[i], y1 - 0.042), 0.108, 0.1, tones.mortar);
    if (lod > 1) {
      const count = Math.ceil(Math.hypot(v[0] - w[0], v[2] - w[2]) / (lod === 3 ? 0.36 : 0.7));
      for (let k = 0; k < count; k++) {
        const t = (k + 0.51) / count;
        const row = (p, q) => p.map((x, j) => mix(x, q[j], t) + (j === 1 ? 0.021 : 0));
        beam(out, 'roof', row(v, w), row(m, n), 0.046, 0.041, k % 17 === 3 ? tones.ridge : clay);
      }
    }
  }
  if (lod > 0)
    beam(
      out,
      'roof',
      [m[0], m[1] + 0.038, m[2]],
      [n[0], n[1] + 0.038, n[2]],
      0.148,
      0.119,
      tones.ridge,
    );
}
function endWall(out, pair, eave, ridge, sign) {
  face(
    out,
    'plaster',
    [at(pair[0], eave), at(pair[1], eave), at(halfway(pair), ridge)],
    [0, 0, sign],
    tones.yard,
  );
}
function roofs(out, lod) {
  const frontPair = [
    [streetS[0], streetS[1] + 0.076],
    [streetN[0], streetN[1] + 0.076],
  ];
  const joinPair = [joinS, joinN],
    tailPair = [tailS, tailN];
  roofSegment(
    out,
    frontPair,
    joinPair,
    houseEave + 0.013,
    houseEave + 0.013,
    houseRidge,
    houseRidge - 0.18,
    lod,
    tones.clay,
  );
  endWall(out, joinPair, houseEave, houseRidge - 0.18, 1);
  edge(joinN, joinS).panel(
    out,
    'plaster',
    0,
    1,
    wingEave - 0.005,
    houseEave + 0.008,
    0,
    tones.yard,
  );
  const wingPairs = [
    [notchW, joinN],
    ...[notchM, notchE].map((p) => [
      p,
      along(joinN, tailN, (p[1] - joinS[1]) / (tailS[1] - joinS[1])),
    ]),
    tailPair,
  ];
  const peaks = [5.43, 5.39, 5.38, 4.88];
  for (let j = 0; j < wingPairs.length - 1; j++) {
    roofSegment(
      out,
      wingPairs[j],
      wingPairs[j + 1],
      wingEave + 0.012,
      wingEave + 0.012,
      peaks[j],
      peaks[j + 1],
      lod,
      tones.oldClay,
    );
  }
  endWall(out, tailPair, wingEave - 0.004, peaks.at(-1), 1);
  if (lod > 0) {
    for (const [x, z, y] of [
      [3, -9, 6.53],
      [-1.32, 15.25, 4.57],
    ]) {
      block(out, 'plaster', x - 0.25, y - 0.27, z - 0.205, 0.5, 0.81, 0.41, tones.mortar);
      block(out, 'roof', x - 0.3, y + 0.53, z - 0.265, 0.61, 0.11, 0.53, tones.ridge);
    }
  }
}
function bell(out, lod) {
  const half = [
    [0, 3.405],
    [0, 3.91],
    [0.043, 4.01],
    [0.064, 4.47],
    [0.105, 4.88],
    [0.165, 5.2],
    [0.223, 5.38],
    [0.247, 5.57],
    [0.29, 5.94],
    [0.318, 6.32],
    [0.337, 6.75],
    [0.351, 6.83],
  ];
  const count = [9, 11, 16, 21][lod];
  const dome = Array.from({ length: count + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / count);
    return [0.5 + 0.169 * Math.cos(a), 6.88 + 1.41 * Math.sin(a)];
  });
  const trace = [
    ...half,
    ...dome,
    ...half
      .slice()
      .reverse()
      .map(([u, y]) => [1 - u, y]),
  ];
  front.polygon(out, 'plaster', trace, 0.027, tones.white);
  const inside = edge(streetN, streetS);
  inside.polygon(
    out,
    'plaster',
    trace.map(([x, y]) => [1 - x, y]),
    0.125,
    tones.yard,
  );
  for (let i = 1; i < trace.length; i++) {
    const p = trace[i - 1],
      q = trace[i],
      a = front.p(...p, 0.054),
      b = front.p(...q, 0.054);
    beam(out, 'plaster', a, b, 0.132, 0.17, tones.gold);
    face(
      out,
      'plaster',
      [a, b, front.p(...q, -0.127), front.p(...p, -0.127)],
      [front.n[0], 0.55, front.n[2]],
      tones.gilded,
    );
  }
  front.panel(out, 'plaster', 0, 1, 3.394, 3.6, 0.061, tones.gold);
  front.stroke(out, 'roof', [0, 3.605], [1, 3.605], 0.115, 0.104, tones.clay);
  front.panel(out, 'plaster', 0.314, 0.687, 6.8, 6.929, 0.072, tones.gilded);
  for (const u of [0.34, 0.6])
    front.panel(out, 'plaster', u - 0.009, u + 0.01, 0.51, 3.45, 0.039, tones.gold);
  if (lod > 0) {
    for (let y = 0.58; y < 3.36; y += 0.32) {
      for (const start of [0.003, 0.962])
        front.panel(out, 'plaster', start, start + 0.034, y, y + 0.35 / 2, 0.051, tones.gold);
    }
    for (const [u, y] of [
      [0.063, 4.013],
      [0.321, 6.849],
      [0.5, 8.26],
      [0.679, 6.849],
      [0.937, 4.013],
    ]) {
      const p = front.p(u, y, 0.036);
      block(out, 'stone', p[0] - 0.033, p[1], p[2] - 0.043, 0.066, 0.108, 0.086, tones.gilded);
    }
  }
}
function window(out, u, y, w, h, lod, upper) {
  const a = u - w / 2,
    b = u + w / 2;
  front.panel(
    out,
    'plaster',
    a - 0.014,
    b + 0.014,
    y - 0.065,
    y + h + 0.064,
    0.067,
    upper ? tones.gold : tones.sash,
  );
  front.panel(out, 'wood', a, b, y, y + h, 0.08, upper ? tones.shadow : tones.green);
  front.panel(out, 'wood', a + 0.006, b - 0.006, y + 0.066, y + h - 0.057, 0.088, tones.shadow);
  if (lod === 0) return;
  if (upper) {
    const slots = lod > 1 ? 7 : 4;
    for (let j = 1; j < slots; j++)
      front.panel(
        out,
        'wood',
        a + 0.007,
        b - 0.007,
        y + (h * j) / slots,
        y + (h * j) / slots + 0.027,
        0.105,
        tones.green,
      );
  } else {
    front.panel(out, 'wood', u - 0.003, u + 0.003, y + 0.054, y + h * 0.71, 0.105, tones.sash);
    front.panel(out, 'wood', a + 0.006, b - 0.006, y + h * 0.67, y + h * 0.711, 0.109, tones.sash);
    front.stroke(
      out,
      'stone',
      [a - 0.01, y - 0.021],
      [b + 0.011, y - 0.021],
      0.097,
      0.075,
      tones.foundation,
    );
  }
}
function disc(out, u, y, xSize, ySize, d, color, count) {
  const trace = Array.from({ length: count }, (_, i) => {
    const a = (Math.PI * 2 * i) / count;
    return [u + xSize * Math.cos(a), y + ySize * Math.sin(a)];
  });
  front.polygon(out, 'plaster', trace, d, color);
}
function decorations(out, lod) {
  const n = lod > 1 ? 15 : 9;
  const arch = (r, y) =>
    Array.from({ length: n }, (_, i) => {
      const a = Math.PI * (1 - i / (n - 1));
      return [0.5 + 0.035 * r * Math.cos(a), y + 0.398 * r * Math.sin(a)];
    });
  front.polygon(out, 'plaster', arch(1, 7.05), 0.077, tones.gold);
  front.polygon(out, 'plaster', arch(0.76, 7.095), 0.094, tones.shadow);
  disc(out, 0.5, 6.04, 0.039, 0.358, 0.078, tones.gold, n + 3);
  disc(out, 0.5, 6.04, 0.032, 0.292, 0.086, tones.white, n + 3);
  front.panel(out, 'plaster', 0.478, 0.522, 5.948, 5.975, 0.092, tones.gold);
  for (const [u, y] of [
    [0.196, 4.92],
    [0.806, 4.92],
  ])
    disc(out, u, y, 0.008, 0.077, 0.082, tones.gold, 6);
  if (lod === 0) return;
  for (const [u, y] of [
    [0.363, 5.77],
    [0.639, 5.77],
    [0.5, 4.71],
    [0.418, 7.11],
    [0.582, 7.11],
  ]) {
    front.panel(out, 'plaster', u - 0.009, u + 0.009, y, y + 0.124, 0.089, tones.gold);
    const rays = lod > 1 ? 5 : 3;
    for (let k = 0; k < rays; k++) {
      const t = (2 * k) / (rays - 1) - 1;
      const color = k % 2 ? tones.gold : tones.gilded;
      const tip = [u + 0.02 * t, y + 0.45 - 0.09 * Math.abs(t)];
      front.stroke(out, 'plaster', [u, y + 0.09], tip, 0.092, 0.028, color);
    }
  }
  const fan = lod > 1 ? 11 : 7;
  for (let k = 0; k < fan; k++) {
    const a = mix(0.33, 2.81, k / (fan - 1));
    front.stroke(
      out,
      'plaster',
      [0.5 + 0.018 * Math.cos(a), 7.49 + 0.054 * Math.sin(a)],
      [0.5 + 0.063 * Math.cos(a), 7.45 + 0.578 * Math.sin(a)],
      0.089,
      0.028,
      tones.gilded,
    );
  }
  if (lod < 2) return;
  const bars = [
    [0, 1, 1, 1],
    [1, 1, 1, 0.5],
    [1, 0.5, 1, 0],
    [0, 0, 1, 0],
    [0, 0.5, 0, 0],
    [0, 1, 0, 0.5],
    [0, 0.5, 1, 0.5],
  ];
  const date = [
    [1, 2],
    [0, 1, 2, 3, 4, 5, 6],
    [0, 2, 3, 4, 5, 6],
    [0, 1, 2, 3, 6],
  ];
  for (const [i, digit] of date.entries()) {
    const x = 0.52 - i * 0.0104;
    for (const j of digit) {
      const [a, b, c, d] = bars[j];
      front.stroke(
        out,
        'plaster',
        [x - 0.006 * a, 5.816 + 0.09 * b],
        [x - 0.006 * c, 5.816 + 0.09 * d],
        0.096,
        0.011,
        tones.gilded,
      );
    }
  }
  for (const [x, y] of [
    [0.488, 6.006],
    [0.509, 6.006],
    [0.499, 6.076],
  ]) {
    const trace = Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI * (1 - i / 8);
      return [x + 0.01 * Math.cos(a), y + 0.083 * Math.sin(a)];
    });
    for (let j = 1; j < trace.length; j++)
      front.stroke(out, 'plaster', trace[j - 1], trace[j], 0.092, 0.016, tones.gold);
  }
}
function openings(out, lod) {
  for (const u of [0.226, 0.486, 0.752]) window(out, u, 0.87, 0.105, 1.63, lod, false);
  for (const u of [0.348, 0.654]) window(out, u, 4.59, 0.079, 0.79, lod, true);
  if (lod > 0) {
    const south = edge(tailS, notchE);
    const h = -0.78;
    for (const u of [0.22, 0.64]) {
      south.panel(out, 'wood', u - 0.035, u + 0.038, h, h + 1.78, 0.034, tones.shadow);
      if (lod > 1) south.panel(out, 'wood', u - 0.005, u + 0.004, h, h + 1.77, 0.043, tones.green);
    }
  }
}
function build(out, lod) {
  const o = rotate(out);
  walls(o);
  roofs(o, lod);
  bell(o, lod);
  openings(o, lod);
  decorations(o, lod);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
