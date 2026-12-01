import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import plan from '../tomb-plan.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
  worn: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.99 },
  trim: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.93 },
};

const F = facade([0, 0], plan.axis[0]);
const P = F.P;
const cream = rgb('d4c29e');
const limestone = rgb('c9b68e');
const warm = rgb('c5a679');
const weather = rgb('b5a482');
const dark = rgb('5a502f');
const tint = (c, n) => c.map((v) => v * n);
const noise = (i, j) =>
  ((((i * i * 521 + i * 737 + j * 2869 + 1137) % 10007) + 10007) % 10007) / 10006;
const B = (out, slot, l, r, y, Y, d, D, c) => fbox(out, slot, F, l, r, y, Y, d, D, c);
const sections = [
  [12.3, 13.35, 1.52, 6],
  [10.81, 11.83, 2.57, 5],
  [9.13, 10.12, 3.62, 4],
  [7.93, 8.97, 4.19, 4],
  [6.91, 8.04, 4.76, 3],
  [5.95, 7.12, 5.33, 3],
];
const footprint = (w, d) => [
  [w * 0.5, d * 0.5],
  [-w * 0.5, d * 0.5],
  [-w * 0.5, -d * 0.5],
  [w * 0.5, -d * 0.5],
];

function chipCourse(out, width, depth, y, yMax, blocks, i, rank) {
  const ring = footprint(width, depth);
  for (const [edge, a] of ring.entries()) {
    const b = ring[(edge + 1) % 4];
    const ar = P(a[0], 0, a[1]),
      br = P(b[0], 0, b[1]);
    const frame = wallFace([br[0], br[2]], [ar[0], ar[2]]);
    const edgeId = i * 4 + edge,
      q = frame.P;
    const contacts = [0];
    for (let k = 1; k < blocks; k++) {
      const n = noise(k, edgeId);
      contacts.push((frame.length * (k + 0.42 * (n - 0.5))) / blocks);
    }
    contacts.push(frame.length);
    for (let k = 0; k < blocks; k++) {
      const left = contacts[k],
        right = contacts[k + 1];
      const margin = rank === 1 ? 0.017 : 0.032;
      const l = left + (k === 0 ? 0 : margin * (0.4 + noise(k, edgeId)));
      const r = right - (k === blocks - 1 ? 0 : margin * (0.55 + noise(k, edgeId + 44)));
      const w = r - l,
        h = yMax - y;
      const ch = rank === 1 ? 0.029 : 0.048 + 0.086 * noise(k, edgeId + 77);
      const da = 0.009 + 0.035 * noise(k, edgeId + 97);
      const db = 0.006 + 0.033 * noise(k, edgeId + 13);
      const b0 = q(l + 0.03, y + 0.009, -da),
        b1 = q(r - 0.035, y + 0.009, -db);
      const bl = q(l, y + 0.17 * h, -da),
        br = q(r, y + 0.11 * h, -db);
      const fl = q(l + 0.08 * ch, yMax - ch * (0.7 + 0.6 * noise(k, edgeId + 36)), 0.006),
        fr = q(r - 0.035, yMax - ch * (0.78 + 0.62 * noise(k, edgeId + 80)), 0.01);
      const TL = q(l + 0.7 * ch, yMax, -0.85 * ch),
        TR = q(r - 0.73 * ch, yMax, -0.91 * ch);
      const BL = q(l + 0.7 * ch, yMax, -0.21),
        BR = q(r - 0.73 * ch, yMax, -0.21);
      const c = tint(
        i === 0 && k % 3 === 1 ? warm : limestone,
        0.91 + 0.14 * noise(k, edgeId + 134),
      );
      quad4(out, 'stone', b0, b1, br, bl, tint(c, 0.96));
      quad4(out, 'stone', bl, br, fr, fl, c);
      quad4(out, 'stone', fl, fr, TR, TL, tint(c, 1.067));
      quad4(out, 'stone', TL, TR, BR, BL, tint(c, 1.018));
      quad4(out, 'stone', q(l, y, -0.21), b0, fl, BL, tint(c, 0.85));
      quad4(out, 'stone', b1, q(r, y, -0.21), BR, fr, tint(c, 0.84));
      if (rank > 1 && noise(k, edgeId + 45) > 0.48 && w > 0.95) {
        const s = (l + r) * 0.5;
        const yDef = y + 0.15 * h;
        const lip = q(s + 0.22, yDef + 0.19, 0.012),
          toe = q(s - 0.23, yDef, 0.013);
        tri(
          out,
          'worn',
          toe,
          q(s + 0.32, yDef + 0.08, 0.014),
          lip,
          tint(weather, 0.91 + 0.1 * noise(k, edgeId + 26)),
        );
        if (rank === 3) {
          const end = q(s + 0.29, yDef + 0.216, 0.015);
          tri(out, 'worn', toe, lip, end, tint(weather, 0.89));
          tri(out, 'worn', lip, q(s + 0.48, yDef + 0.32, 0.015), end, tint(weather, 0.931));
        }
      }
    }
  }
}

function podium(out, rank) {
  const datum = 0.47;
  B(out, 'worn', -6.15, 6.15, -1.16, datum, -6.675, 6.675, weather);
  for (const [i, [w, d, y, blocks]] of sections.entries()) {
    const floor = i ? sections[i - 1][2] : datum;
    const inset = rank === 0 ? 0 : 0.109;
    B(
      out,
      'stone',
      -w / 2 + inset,
      w / 2 - inset,
      floor - 0.004,
      y - (rank === 0 ? 0 : 0.008),
      -d / 2 + inset,
      d / 2 - inset,
      tint(limestone, 0.972 - 0.04 * (i % 3)),
    );
    if (rank > 0)
      chipCourse(out, w, d, floor, y, rank === 1 ? Math.max(3, blocks - 2) : blocks, i, rank);
  }
}

const threshold = 5.59;
const doorHalf = 0.39,
  entryHeight = 1.395;
const wallZ = 2.98,
  wallX = 2.52,
  corniceY = 8.62;
function wallLayers(out, lo, hi, front, rank, side) {
  if (rank === 0) return;
  const Fw =
    side < 2
      ? facade([0, 0], side === 0 ? plan.axis[0] : plan.axis[0].map((v) => -v))
      : facade([0, 0], side === 2 ? plan.axis[1].map((v) => -v) : plan.axis[1]);
  const width = hi - lo;
  const wall = [5.55, 7.36, 8.1, 8.55];
  for (let j = 0; j < 3; j++) {
    const Y = wall[j + 1],
      y = wall[j];
    const len = width / 3;
    const cut = (noise(j, side + 6) - 0.5) * 0.85;
    for (let k = 0; k < 3; k++) {
      const l = lo + k * len + (k === 0 ? 0 : cut) + 0.016;
      const r = lo + (k + 1) * len + (k === 2 ? 0 : cut) - 0.016;
      const q = Fw.P;
      const t = 0.018 + 0.024 * noise(j, k + side * 3);
      const c = tint(
        j === 1 && k % 2 === 1 ? tint(warm, 1.07) : cream,
        0.957 + 0.055 * noise(k, j + side * 7),
      );
      quad4(
        out,
        'stone',
        q(l, y + 0.022, front + t),
        q(r, y + 0.017, front + t),
        q(r - 0.015, Y - 0.014, front + t * 0.8),
        q(l + 0.008, Y - 0.012, front + t * 0.8),
        c,
      );
    }
  }
}

function torusCourse(out, y0, profile, rank) {
  const plate = rank === 0 ? [profile[0], profile.at(-1)] : profile;
  for (let j = 0; j < plate.length - 1; j++) {
    const [y, z, x] = plate[j],
      [Y, Z, X] = plate[j + 1];
    const inner = footprint(x * 2, z * 2),
      outer = footprint(X * 2, Z * 2);
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      const a = inner[n],
        b = inner[k],
        c = outer[k],
        d = outer[n];
      quad4(
        out,
        'trim',
        P(a[0], y0 + y, a[1]),
        P(b[0], y0 + y, b[1]),
        P(c[0], y0 + Y, c[1]),
        P(d[0], y0 + Y, d[1]),
        tint(cream, 0.91 + 0.06 * noise(j, k)),
      );
    }
  }
}

function chamber(out, rank) {
  for (const [l, r] of [
    [-wallX, -doorHalf],
    [doorHalf, wallX],
  ])
    B(out, 'stone', l, r, threshold, corniceY, -0.026, wallZ, limestone);
  B(
    out,
    'stone',
    -doorHalf,
    doorHalf,
    threshold + entryHeight,
    corniceY,
    -0.026,
    wallZ,
    tint(cream, 0.97),
  );
  B(
    out,
    'worn',
    -1.1,
    1.1,
    threshold - 0.027,
    threshold + 0.024,
    -1.63,
    wallZ - 0.29,
    tint(dark, 0.8),
  );
  B(
    out,
    'worn',
    -0.5,
    0.5,
    threshold - 0.027,
    threshold + 0.024,
    wallZ - 0.29,
    wallZ + 0.04,
    weather,
  );
  wallLayers(out, -wallX, -0.43, wallZ, rank, 0);
  wallLayers(out, 0.43, wallX, wallZ, rank, 0);
  wallLayers(out, -wallX, wallX, wallZ, rank, 1);
  B(out, 'stone', -wallX, wallX, threshold, corniceY, -wallZ, -1.51, tint(limestone, 0.92));
  B(out, 'stone', -wallX, -1.08, threshold, corniceY, -wallZ, -0.026, limestone);
  B(out, 'stone', 1.08, wallX, threshold, corniceY, -wallZ, -0.026, tint(limestone, 0.98));
  B(out, 'worn', -1.08, 1.08, threshold + 0.025, threshold + 2.47, -1.55, -1.483, tint(dark, 0.55));
  if (rank > 0) {
    for (const side of [2, 3]) {
      const l = -wallZ,
        r = wallZ;
      wallLayers(out, l, r, wallX, rank, side);
    }
  }
  B(out, 'stone', -wallX, wallX, corniceY - 0.11, corniceY + 0.2, -wallZ, wallZ, tint(cream, 0.98));
  const baseMolding = [
    [0, 3.2, 2.675],
    [0.082, 3.2, 2.675],
    [0.125, 3.15, 2.63],
    [0.2, 3.045, 2.56],
    [0.244, 2.995, 2.53],
  ];
  const upperMolding = [
    [0, 2.99, 2.53],
    [0.095, 3.013, 2.55],
    [0.149, 3.091, 2.62],
    [0.223, 3.17, 2.7],
    [0.31, 3.185, 2.715],
    [0.352, 3.155, 2.69],
  ];
  torusCourse(out, 5.33, baseMolding, rank);
  torusCourse(out, corniceY, upperMolding, rank);
  if (rank > 0) {
    for (const s of [-1, 1]) {
      const l = s === -1 ? -doorHalf - 0.1 : doorHalf;
      B(
        out,
        'trim',
        l,
        l + 0.1,
        threshold + 0.005,
        threshold + entryHeight + 0.05,
        wallZ - 0.08,
        wallZ + 0.055,
        tint(cream, 0.91),
      );
    }
    B(
      out,
      'trim',
      -0.53,
      0.5,
      threshold + entryHeight,
      threshold + entryHeight + 0.162,
      wallZ - 0.06,
      wallZ + 0.06,
      tint(cream, 0.95),
    );
    const fractures = [
      [-0.78, threshold + 0.15],
      [0.87, threshold + 0.28],
      [1.41, 7.4],
      [-1.38, 7.87],
    ];
    for (const [j, [x, y]] of fractures.entries()) {
      const w = 0.036 + 0.11 * noise(j, 41);
      tri(
        out,
        'worn',
        P(x, y, wallZ + 0.03),
        P(x + w, y - 0.096, wallZ + 0.031),
        P(x - 0.03, y + 0.68, wallZ + 0.03),
        tint(weather, 0.9),
      );
    }
  }
}

function gable(out, rank) {
  const y = 8.95;
  const a = [
    [-2.7, y],
    [-2.28, 9.31],
    [-1.06, 10.2],
    [-0.73, 10.49],
    [-0.41, 10.55],
    [0.19, 10.58],
    [0.71, 10.51],
    [1.02, 10.28],
    [1.97, 9.55],
    [2.69, y],
  ];
  const contour = rank === 0 ? [a[0], a[3], a[6], a.at(-1)] : a;
  const D = 3.106;
  for (let i = 0; i < contour.length - 1; i++) {
    const [x, Y] = contour[i],
      [u, V] = contour[i + 1];
    quad4(
      out,
      'stone',
      P(x, Y, -D),
      P(x, Y, D),
      P(u, V, D),
      P(u, V, -D),
      tint(cream, 0.96 + 0.06 * noise(i, 145)),
    );
    if (Y - y < 0.001) {
      tri(out, 'stone', P(x, y, D), P(u, y, D), P(u, V, D), limestone);
      tri(out, 'stone', P(x, y, -D), P(u, V, -D), P(u, y, -D), weather);
    } else if (V - y < 0.001) {
      tri(out, 'stone', P(x, y, D), P(u, y, D), P(x, Y, D), limestone);
      tri(out, 'stone', P(x, y, -D), P(x, Y, -D), P(u, y, -D), weather);
    } else {
      quad4(
        out,
        'stone',
        P(x, y, D),
        P(u, y, D),
        P(u, V, D),
        P(x, Y, D),
        tint(limestone, 0.944 + 0.075 * noise(i, 52)),
      );
      quad4(
        out,
        'stone',
        P(u, y, -D),
        P(x, y, -D),
        P(x, Y, -D),
        P(u, V, -D),
        tint(weather, 1 + 0.046 * noise(i, 19)),
      );
    }
    if (rank > 0) {
      const left = x + (i === 0 ? 0 : 0.019),
        right = u - (i === contour.length - 2 ? 0 : 0.027);
      quad4(
        out,
        'trim',
        P(left, Y - 0.13, D + 0.018),
        P(right, V - 0.13, D + 0.018),
        P(right, V - 0.016, D + 0.041),
        P(left, Y - 0.019, D + 0.036),
        tint(cream, 0.95),
      );
    }
  }
  if (rank > 1) {
    const arc = [
      [-0.42, 9.98],
      [-0.34, 9.84],
      [-0.16, 9.79],
      [0.083, 9.803],
      [0.25, 9.9],
      [0.35, 10.01],
    ];
    for (let i = 0; i < arc.length - 1; i++) {
      const [x, Y] = arc[i],
        [v, h] = arc[i + 1];
      tri(
        out,
        'trim',
        P(x, Y, D + 0.035),
        P(v, h, D + 0.04),
        P(-0.04, 10.05, D + 0.065),
        tint(cream, 0.94),
      );
    }
    for (const z of [-1.94, -0.41, 1.42]) {
      const e = 0.024 + noise(Math.round(z * 4), 97) * 0.016;
      for (let i = 0; i < a.length - 1; i++) {
        const [x, Y] = a[i],
          [u, V] = a[i + 1];
        quad4(
          out,
          'worn',
          P(x, Y + 0.011, z + e),
          P(x, Y + 0.011, z - e),
          P(u, V + 0.011, z - e),
          P(u, V + 0.011, z + e),
          tint(weather, 0.84),
        );
      }
    }
  }
}

function build(out, rank) {
  podium(out, rank);
  chamber(out, rank);
  gable(out, rank);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
