import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import {
  extrude,
  facade,
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95 },
  timber: { slot: 'wall', graph: 'wood_plain', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_glazed', roughness: 0.63 },
  copper: { slot: 'roof', graph: 'metal_copper', metallic: 0.45, roughness: 0.59 },
  clock: { slot: 'trim', localRef: 'local:painted-clock', roughness: 0.74 },
};

const plaster = rgb('c0b49c'),
  stone = rgb('a69981'),
  wood = rgb('6d6558');
const bronze = rgb('535a4c'),
  dark = rgb('373438'),
  gilt = rgb('c3a15d');
const roofTints = ['577566', '668f78', '74947e', 'a78b48', 'bca465', '53645d', '885d4f'].map(rgb);
const east = [0.8301, -0.5576],
  south = [0.5576, 0.8301];
const origin = [0.9, -3.9];
const toWorld = (u, v) => [
  origin[0] + u * east[0] + v * south[0],
  origin[1] + u * east[1] + v * south[1],
];
const point = (u, y, v) => {
  const [x, z] = toWorld(u, v);
  return [x, y, z];
};
const rect = (u0, u1, v0, v1) => [
  toWorld(u0, v0),
  toWorld(u1, v0),
  toWorld(u1, v1),
  toWorld(u0, v1),
];
const main = { u0: -6.08, u1: 6.82, v0: -4.52, v1: 4.24 };

function horizontalTrim(out, y, projection, depth, slot, tint) {
  const { u0, u1, v0, v1 } = main;
  extrude(
    withFootprintCaps(out),
    slot,
    rect(u0 - projection, u1 + projection, v0 - projection, v1 + projection),
    y,
    y + depth,
    tint,
  );
}

function dial(out, front, u, cy, radius, lod) {
  const face = front.P(u, cy, 0.18);
  const resolution = lod === 0 ? 12 : 24;
  for (let i = 0; i < resolution; i++) {
    const parameter = (j) => (j * 2 * Math.PI) / resolution;
    const edge = (j, r, d) =>
      front.P(u + r * Math.cos(parameter(j)), cy + r * Math.sin(parameter(j)), d);
    tri(out, 'clock', face, edge(i, radius, 0.18), edge(i + 1, radius, 0.18), dark);
    quad4(
      out,
      'clock',
      edge(i, radius, 0.23),
      edge(i + 1, radius, 0.23),
      edge(i + 1, 0.918 * radius, 0.23),
      edge(i, 0.918 * radius, 0.23),
      gilt,
    );
    if (i % 2 === 0 && lod > 0) {
      const t = parameter(i),
        cu = u + radius * 0.76 * Math.cos(t),
        h = cy + radius * 0.76 * Math.sin(t);
      fbox(out, 'clock', front, cu - 0.049, cu + 0.049, h - 0.11, h + 0.11, 0.23, 0.275, gilt);
    }
  }
  for (const [x, y, w] of [
    [-0.51, 0.44, 0.066],
    [0.19, 0.6, 0.042],
  ]) {
    tri(
      out,
      'clock',
      front.P(u - w, cy, 0.29),
      front.P(u + x * radius, cy + y * radius, 0.29),
      front.P(u + w, cy, 0.29),
      gilt,
    );
  }
}

function roof(out, lod) {
  const rings = [
    [45.45, 7.26, 5.04],
    [46.84, 6.34, 4.21],
    [49.75, 4.46, 3.24],
    [54.16, 1.65, 1.65],
  ];
  for (let j = 0; j < rings.length - 1; j++) {
    const [y, a, b] = rings[j],
      [height, c, d] = rings[j + 1];
    const low = [
        [-a, -b],
        [a, -b],
        [a, b],
        [-a, b],
      ],
      high = [
        [-c, -d],
        [c, -d],
        [c, d],
        [-c, d],
      ];
    const columns = [1, 10, 18, 24][lod],
      rows = [1, 3, 6, 9][lod];
    for (let edge = 0; edge < 4; edge++) {
      const next = (edge + 1) % 4;
      function P(u, v) {
        const mix = (a, b, t) => a + (b - a) * t;
        const p = low[edge].map((x, i) => mix(x, low[next][i], u));
        const q = high[edge].map((x, i) => mix(x, high[next][i], u));
        return point(0.37 + mix(p[0], q[0], v), mix(y, height, v), -0.14 + mix(p[1], q[1], v));
      }
      for (let r = 0; r < rows; r++)
        for (let k = 0; k < columns; k++) {
          const distance = Math.min(k, columns - 1 - k);
          const rowCenter = Math.abs(((r + j * rows + 2) % 7) - 3);
          const columnCenter = Math.abs(((k + 3) % 8) - 4);
          const diamond = rowCenter + columnCenter === 2;
          const tint =
            roofTints[lod === 0 ? 1 : distance < 1 ? 4 : diamond ? 3 : (k + 2 * r + j + edge) % 3];
          quad4(
            out,
            'roof',
            P((k + 1) / columns, r / rows),
            P(k / columns, r / rows),
            P(k / columns, (r + 1) / rows),
            P((k + 1) / columns, (r + 1) / rows),
            tint,
          );
        }
    }
  }
  function lantern(center, y, r, scale) {
    const count = lod === 0 ? 4 : 8;
    const roof = [
      [y, 0.99 * r, 0.99 * r],
      [y + 0.32 * scale, 1.14 * r, 1.14 * r],
      [y + 0.75 * scale, 0.72 * r, 0.72 * r],
      [y + 1.32 * scale, 0.42 * r, 0.42 * r],
      [y + 1.8 * scale, 0.46 * r, 0.46 * r],
      [y + 2.55 * scale, 0.26 * r, 0.26 * r],
      [y + 4.58 * scale, 0.025 * r, 0.025 * r],
    ];
    lathe(out, 'copper', center, roof, count, bronze);
    if (lod === 0) {
      lathe(
        out,
        'timber',
        center,
        [
          [y - 1.45 * scale, r, r],
          [y, r, r],
        ],
        count,
        wood,
      );
      return;
    }
    const capping = [
      [y - 1.45 * scale, r, r],
      [y - 1.3 * scale, 1.05 * r, 1.05 * r],
    ];
    lathe(out, 'timber', center, capping, count, wood);
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count,
        b = (Math.PI * 2 * (i + 1)) / count;
      const p = [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)],
        q = [center[0] + r * Math.cos(b), center[1] + r * Math.sin(b)];
      const f = facade(p, [q[0] - p[0], q[1] - p[1]]);
      const width = 0.088 * r;
      fbox(out, 'timber', f, -width, width, y - 1.33 * scale, y + 0.03, -width, width, wood);
    }
    if (lod > 0)
      lathe(
        out,
        'clock',
        center,
        [
          [y + 4.52 * scale, 0.044, 0.044],
          [y + 4.6 * scale, 0.115, 0.115],
          [y + 4.75 * scale, 0.04, 0.04],
        ],
        8,
        gilt,
      );
  }
  for (const [u, v] of [
    [-5.55, -3.77],
    [-5.55, 3.52],
    [6.28, -3.77],
    [6.28, 3.52],
  ]) {
    const center = toWorld(u, v);
    lathe(
      out,
      'roof',
      center,
      [
        [45.0, 1.31, 1.31],
        [46.0, 1.14, 1.14],
        [49.12, 0.6, 0.6],
      ],
      lod === 0 ? 4 : 8,
      roofTints[1],
    );
    lantern(center, 50.1, 0.58, 0.75);
  }
  lantern(toWorld(0.37, -0.14), 56.36, 1.55, 1.6);
}

function gate(out, f, left, right, width, depth, base, ceiling, lod) {
  const w = width * 0.5,
    bottom = base - 1.58;
  fbox(out, 'wall', f, left, -w, bottom, ceiling, -depth * 0.5, depth * 0.5, plaster);
  fbox(out, 'wall', f, w, right, bottom, ceiling, -depth * 0.5, depth * 0.5, plaster);
  const spring = base + 2.5,
    outer = roundArch(w, [4, 7, 11, 15][lod]);
  for (let i = 0; i + 1 < outer.length; i++) {
    const [x, y] = outer[i],
      [a, b] = outer[i + 1];
    for (const side of [-1, 1]) {
      const z = side * depth * 0.5;
      const panel = [
        f.P(x, spring + y, z),
        f.P(a, spring + b, z),
        f.P(a, ceiling, z),
        f.P(x, ceiling, z),
      ];
      if (side === -1) panel.reverse();
      quad4(out, 'stone', ...panel, stone);
    }
    quad4(
      out,
      'stone',
      f.P(a, spring + b, -depth * 0.5),
      f.P(x, spring + y, -depth * 0.5),
      f.P(x, spring + y, depth * 0.5),
      f.P(a, spring + b, depth * 0.5),
      stone,
    );
    if (lod > 0 && i % 2 === 0) {
      const y0 = spring + y,
        y1 = spring + b,
        front = -depth * 0.5 - 0.07;
      const [a0, b0] = [x * 1.18, a * 1.18];
      quad4(
        out,
        'stone',
        f.P(a, y1, front),
        f.P(x, y0, front),
        f.P(a0, y0 + 0.34, front),
        f.P(b0, y1 + 0.34, front),
        rgb('b2a48e'),
      );
    }
  }
}

function figurines(out, front, center, lod) {
  fbox(
    out,
    'stone',
    front,
    center - 0.89,
    center + 0.89,
    34.42,
    38.43,
    -0.025,
    0.12,
    rgb('b0b49b'),
  );
  fbox(
    out,
    'clock',
    front,
    center - 0.73,
    center + 0.73,
    34.58,
    38.23,
    0.124,
    0.155,
    rgb('344a3d'),
  );
  fbox(out, 'timber', front, center - 0.79, center + 0.79, 36.15, 36.32, 0.16, 0.25, rgb('638375'));
  fbox(out, 'timber', front, center - 0.79, center + 0.79, 34.58, 34.73, 0.16, 0.25, rgb('638375'));
  if (lod === 0) return;
  const colors = ['b99d68', 'abb6a3', 'c0c6b1', 'b28570', '839a8c'].map(rgb);
  for (const [i, [u, y, height]] of [
    [-0.46, 34.75, 0.94],
    [0.09, 34.75, 1.2],
    [0.47, 34.75, 1.01],
    [-0.37, 36.33, 1.32],
    [0.3, 36.33, 1.43],
  ].entries()) {
    const at = center + u,
      tint = colors[i];
    const p = (u, y, d) => front.P(at + u, y, d);
    quad4(
      out,
      'clock',
      p(-0.18, y, 0.19),
      p(0.17, y, 0.19),
      p(0.085, y + 0.73 * height, 0.29),
      p(-0.07, y + 0.73 * height, 0.29),
      tint,
    );
    fbox(
      out,
      'clock',
      front,
      at - 0.073,
      at + 0.073,
      y + 0.76 * height,
      y + 0.94 * height,
      0.223,
      0.34,
      rgb('b89d81'),
    );
    tri(
      out,
      'clock',
      p(-0.113, y + 0.92 * height, 0.24),
      p(0.1, y + 0.92 * height, 0.24),
      p(0.03, y + height, 0.29),
      gilt,
    );
  }
}

function build(out, lod) {
  const { u0, u1, v0, v1 } = main;
  const caps = withFootprintCaps(out);
  const tunnel = facade(toWorld(3.98, (v0 + v1) / 2), east);
  gate(out, tunnel, u0 - 3.98, u1 - 3.98, 3.35, v1 - v0, -0.2, 7.46, lod);
  extrude(caps, 'wall', rect(u0, u1, v0, v1), 7.4, 24.91, plaster);
  extrude(caps, 'wall', rect(u0 + 0.3, u1 - 0.3, v0 + 0.46, v1 - 0.46), 24.91, 31.2, rgb('a1947f'));
  extrude(caps, 'wall', rect(u0, u1, v0, v1), 31.2, 40.1, plaster);
  horizontalTrim(out, 30.94, 0.19, 0.31, 'stone', stone);
  horizontalTrim(out, 40.0, 0.64, 0.69, 'timber', wood);
  horizontalTrim(out, 44.9, 0.91, 0.69, 'timber', wood);
  if (lod > 0)
    extrude(
      caps,
      'timber',
      rect(u0 + 2.16, u1 - 2.16, v0 + 2.02, v1 - 2.02),
      41.28,
      44.9,
      rgb('403b30'),
    );
  const sides = [
    [toWorld(u0, v1), toWorld(u1, v1)],
    [toWorld(u1, v1), toWorld(u1, v0)],
    [toWorld(u1, v0), toWorld(u0, v0)],
    [toWorld(u0, v0), toWorld(u0, v1)],
  ];
  for (const [side, [p, q]] of sides.entries()) {
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const f = facade(
      p,
      p.map((x, i) => (q[i] - x) / len),
    );
    const posts = lod === 0 ? 2 : side % 2 === 0 ? 7 : 5;
    for (let i = 0; i <= posts; i++) {
      const u = (len * i) / posts;
      fbox(out, 'timber', f, u - 0.13, u + 0.13, 40.55, 45.02, 0.31, 0.74, wood);
      if (lod > 0 && i < posts) {
        const span = len / posts,
          arch = roundArch((span - 0.24) * 0.5, 6);
        for (let j = 0; j < arch.length - 1; j++) {
          const [x, y] = arch[j],
            [a, b] = arch[j + 1],
            middle = u + span / 2;
          const panel = (s, h) => f.P(middle + s, h, 0.756);
          quad4(
            out,
            'timber',
            panel(x, 43.78 + y * 0.7),
            panel(a, 43.78 + b * 0.7),
            panel(a, 44.99),
            panel(x, 44.99),
            wood,
          );
        }
      }
    }
    fbox(out, 'wall', f, -0.61, len + 0.61, 40.51, 41.74, 0.43, 0.72, plaster);
    const recesses = lod === 0 ? 1 : side % 2 === 0 ? 8 : 5;
    for (let j = 0; j <= recesses; j++) {
      const u = (len * j) / recesses,
        pier = side % 2 === 0 ? 0.36 : 0.4;
      fbox(
        out,
        'wall',
        f,
        Math.max(0, u - pier),
        Math.min(len, u + pier),
        24.91,
        31.07,
        -0.47,
        0.02,
        plaster,
      );
    }
    if (lod > 0) {
      fbox(out, 'clock', f, len * 0.35 - 0.19, len * 0.35 + 0.19, 19.2, 20.63, 0.002, 0.09, dark);
      fbox(out, 'stone', f, len * 0.35 - 0.31, len * 0.35 + 0.31, 19.02, 19.16, 0.04, 0.27, stone);
    }
    if (side % 2 === 0) dial(out, f, side === 2 ? len * 0.69 : len * 0.45, 36.45, 1.56, lod);
    if (side === 2) figurines(out, f, len * 0.43, lod);
  }
  const lowerGate = facade([8.61, 8.52], [0.9931, 0.1173]);
  gate(out, lowerGate, -3.11, 5.9, 3.56, 2.89, -1.0, 6.58, lod);
  const sideXZ = (u) => {
    const [x, , z] = lowerGate.P(u, 0, 0);
    return [x, z];
  };
  gableRoof(out, 'roof', sideXZ(-3.11), sideXZ(5.9), 2.9, 6.58, 8.07, roofTints[6], {
    overhang: 0.19,
    endSlot: 'wall',
    endColor: plaster,
  });
  const lowerWing = [
    [4.91, 4.29],
    [9.93, 4.29],
    [9.96, 14.35],
    [3.05, 14.35],
    [3.78, 11.21],
    [4.54, 6.96],
  ];
  extrude(
    caps,
    'wall',
    lowerWing.map(([u, v]) => toWorld(u, v)),
    -2.2,
    7.82,
    plaster,
  );
  gableRoof(
    out,
    'roof',
    toWorld(7.045, 4.3),
    toWorld(7.045, 14.65),
    5.77,
    7.82,
    10.63,
    roofTints[6],
    { endSlot: 'wall', endColor: plaster },
  );
  extrude(caps, 'wall', rect(6.65, 12.0, -1.26, 4.23), -1.5, 10.7, rgb('b9ae98'));
  gableRoof(out, 'roof', toWorld(6.65, 1.48), toWorld(12, 1.48), 5.49, 10.7, 13.14, roofTints[5], {
    endSlot: 'wall',
    endColor: plaster,
  });
  if (lod > 0) {
    const annex = facade(toWorld(12, -1.26), [-east[0], -east[1]]);
    fbox(out, 'clock', annex, 1.83, 3.39, 0.04, 2.65, 0.022, 0.084, wood);
    for (const u of [1.26, 3.65]) {
      fbox(out, 'clock', annex, u - 0.37, u + 0.37, 7.13, 8.73, 0, 0.06, dark);
      fbox(out, 'stone', annex, u - 0.49, u + 0.49, 6.98, 7.14, 0, 0.19, stone);
    }
  }
  roof(out, lod);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
