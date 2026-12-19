import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { lathe, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.97 },
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  brick: { slot: 'trim', graph: 'brick', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  window: { slot: 'window', graph: 'window_punched', roughness: 0.71 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.86 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0.18 },
};
const color = {
  rubble: rgb('ded5c8'),
  stucco: rgb('cfb799'),
  brick: rgb('ac7863'),
  ledge: rgb('a98472'),
  roof: rgb('a1654d'),
  cap: rgb('746250'),
  stone: rgb('cabaa4'),
  dark: rgb('3e322b'),
  glass: rgb('586568'),
  door: rgb('986446'),
  iron: rgb('393736'),
  post: rgb('c1a389'),
  cross: rgb('696659'),
};
const [a, b, c, d] = site.outline;
const front = c[1],
  rear = (a[1] + b[1]) * 0.5,
  left = c[0],
  right = d[0],
  eave = 17.15;
const base = Math.min(...site.terrain.outer) - site.datum - 0.42;
const wall = (origin, axis, normal) => ({
  at: (x, y, depth = 0) => [
    origin[0] + x * axis[0] + depth * normal[0],
    y,
    origin[1] + x * axis[1] + depth * normal[1],
  ],
  norm: [normal[0], 0, normal[1]],
});
const facade = wall([0, front], [1, 0], [0, -1]);
function plane(out, slot, points, tint, direction) {
  if (normalFor(...points).reduce((u, v, i) => u + v * direction[i], 0) < 0) points.reverse();
  quad(out, slot, points, normalFor(...points), tint);
}
function tile(out, w, slot, x0, x1, y0, y1, z, tint) {
  const { at } = w;
  plane(out, slot, [at(x0, y0, z), at(x1, y0, z), at(x1, y1, z), at(x0, y1, z)], tint, w.norm);
}
const band = (out, w, slot, a, b, y, z, height, width, tint) =>
  beam(out, slot, w.at(a, y, z), w.at(b, y, z), height, width, tint);
const post = (out, w, slot, x, y0, y1, z, width, depth, tint) =>
  beam(out, slot, w.at(x, y0, z), w.at(x, y1, z), width, depth, tint);
function triangle(out, slot, points, tint, desired) {
  if (normalFor(...points).reduce((u, v, i) => u + v * desired[i], 0) < 0) points.reverse();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    tint,
  );
}

function opening(
  out,
  w,
  {
    x,
    half,
    y,
    spring,
    rise,
    depth,
    fill = 'window',
    tint = color.dark,
    frame = color.brick,
    border = 0.15,
    frameSlot = 'brick',
  },
  detail,
) {
  const steps = detail === 3 ? 18 : detail === 2 ? 10 : detail === 1 ? 6 : 3;
  const p = (i, scale, z) =>
    w.at(
      x + half * scale * Math.cos((i * Math.PI) / steps),
      spring + rise * scale * Math.sin((i * Math.PI) / steps),
      z,
    );
  tile(out, w, fill, x - half, x + half, y, spring, depth + 0.016, tint);
  for (let i = 0; i < steps; i++) {
    triangle(
      out,
      fill,
      [w.at(x, spring, depth + 0.016), p(i, 1, depth + 0.016), p(i + 1, 1, depth + 0.016)],
      tint,
      w.norm,
    );
    const thick = 1 + border / half;
    plane(
      out,
      frameSlot,
      [
        p(i, 1, depth + 0.033),
        p(i + 1, 1, depth + 0.033),
        p(i + 1, thick, depth + 0.033),
        p(i, thick, depth + 0.033),
      ],
      frame,
      w.norm,
    );
  }
  for (const h of [-1, 1]) {
    tile(
      out,
      w,
      frameSlot,
      Math.min(x + h * half, x + h * (half + border)),
      Math.max(x + h * half, x + h * (half + border)),
      y,
      spring,
      depth + 0.033,
      frame,
    );
  }
  if (detail >= 2 && fill === 'wood') {
    for (let i = 1; i <= 5; i++)
      post(
        out,
        w,
        'wood',
        x - half + (half * i) / 3,
        y + 0.09,
        spring + 0.15,
        depth + 0.045,
        0.033,
        0.021,
        rgb('784734'),
      );
    post(out, w, 'iron', x, y, spring + 0.23, depth + 0.052, 0.055, 0.025, color.iron);
  } else if (detail >= 2 && fill === 'window' && tint === color.glass) {
    for (const u of [x - half * 0.43, x, x + half * 0.43])
      post(out, w, 'iron', u, y, spring + 0.3 * rise, depth + 0.046, 0.037, 0.035, color.iron);
    for (let i = 1; i <= 4; i++)
      band(
        out,
        w,
        'iron',
        x - half,
        x + half,
        y + ((spring - y) * i) / 4.8,
        depth + 0.051,
        0.036,
        0.034,
        color.iron,
      );
  }
}
function facadeFeatures(out, detail) {
  for (const [x, half, spring, rise, sill] of [
    [0, 1.63, 3.83, 1.16, 0.12],
    [-8.75, 1.15, 2.85, 0.68, 0.12],
    [8.75, 1.15, 2.85, 0.68, 0.44],
  ]) {
    opening(
      out,
      facade,
      {
        x,
        half,
        y: sill,
        spring,
        rise,
        depth: 0.03,
        fill: 'wood',
        tint: color.door,
        border: x === 0 ? 0.4 : 0.24,
      },
      detail,
    );
    if (detail >= 1)
      band(
        out,
        facade,
        'stone',
        x - half - 0.2,
        x + half + 0.2,
        sill - 0.09,
        0.18,
        0.18,
        0.39,
        color.stone,
      );
    if (detail >= 1 && x < 0)
      for (const [y, z] of [
        [-0.25, 0.37],
        [-0.1, 0.23],
      ])
        band(out, facade, 'stone', x - half - 0.2, x + half + 0.2, y, z, 0.15, 0.36, color.stone);
  }
  for (const [x, half, y, spring, rise] of [
    [0, 1.13, 9.04, 12.6, 0.78],
    [-4.53, 0.47, 9.47, 11.55, 0.39],
    [4.53, 0.47, 9.47, 11.55, 0.39],
    [-9.45, 0.56, 9.1, 11.53, 0.44],
    [9.45, 0.56, 9.1, 11.53, 0.44],
  ]) {
    opening(
      out,
      facade,
      { x, half, y, spring, rise, depth: 0.035, tint: color.glass, border: 0.17 },
      detail,
    );
  }
  if (detail >= 1) {
    for (const y of [4.14, 5.05, 5.98, 6.82])
      for (let i = 0; i < 25; i++) {
        const x = -12.17 + i * 1.02;
        if ((Math.abs(x) < 2.2 && y < 5.7) || (Math.abs(Math.abs(x) - 8.75) < 1.5 && y < 4.34))
          continue;
        const half = 0.103 + 0.025 * ((i * 7) % 5);
        tile(out, facade, 'stone', x - half, x + half, y - 0.14, y + 0.13, 0.017, color.dark);
      }
  }
  if (detail === 3) {
    const rings = [
      { x: 0, h: 1.63, spring: 3.83, rise: 1.16 },
      { x: -8.75, h: 1.15, spring: 2.85, rise: 0.68 },
      { x: 8.75, h: 1.15, spring: 2.85, rise: 0.68 },
    ];
    for (const { x, h, spring, rise } of rings)
      for (let i = 1; i < 15; i++) {
        const t = (i * Math.PI) / 15;
        beam(
          out,
          'stone',
          facade.at(x + h * Math.cos(t), spring + rise * Math.sin(t), 0.071),
          facade.at(x + (h + 0.22) * Math.cos(t), spring + (rise + 0.19) * Math.sin(t), 0.073),
          0.019,
          0.02,
          color.post,
        );
      }
    for (const x of [-12.86, -11.52, -7.04, -5.78, -3.8, 3.68, 5.17, 6.61, 10.88, 11.82, 12.48]) {
      for (let j = 0; j < 4; j++) {
        const x0 = x + 0.162 * ((j * 7) % 3),
          y = 0.28 + j * 0.38 + 0.06 * Math.sin(2.4 * x);
        tile(
          out,
          facade,
          'stone',
          x0,
          x0 + 0.5 + 0.093 * ((j * 5) % 3),
          y,
          y + 0.21,
          0.02,
          color.stone,
        );
      }
    }
  }
  band(out, facade, 'stone', left + 0.03, right - 0.03, 16.95, 0.035, 0.25, 0.36, color.stone);
  band(out, facade, 'brick', left + 0.01, right - 0.01, 17.13, 0.075, 0.19, 0.48, color.ledge);
}

function gable(out, x0, x1, z0, z1, y, ridge, tint) {
  const x = (x0 + x1) / 2;
  plane(
    out,
    'roof',
    [
      [x0, y, z0],
      [x, ridge, z0],
      [x, ridge, z1],
      [x0, y, z1],
    ],
    tint,
    [0, 1, 0],
  );
  plane(
    out,
    'roof',
    [
      [x, ridge, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x, ridge, z1],
    ],
    tint,
    [0, 1, 0],
  );
  triangle(
    out,
    'rubble',
    [
      [x0, y, z0],
      [x1, y, z0],
      [x, ridge, z0],
    ],
    color.rubble,
    [0, 0, -1],
  );
  triangle(
    out,
    'rubble',
    [
      [x0, y, z1],
      [x1, y, z1],
      [x, ridge, z1],
    ],
    color.rubble,
    [0, 0, 1],
  );
}
function buildBody(out, detail) {
  // The stock polygon supplies every ground edge, including the slight taper toward the west.
  const outline = [a, b, c, d];
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i],
      q = outline[(i + 1) % outline.length];
    const y = i === 2 ? eave : 14.26;
    plane(
      out,
      'rubble',
      [
        [p[0], base, p[1]],
        [q[0], base, q[1]],
        [q[0], y, q[1]],
        [p[0], y, p[1]],
      ],
      color.rubble,
      [(p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2],
    );
  }
  box(
    out,
    'rubble',
    [left + 0.18, 14.25, front + 0.015],
    [right - 0.18, eave, front + 8.4],
    color.rubble,
  );
  box(out, 'stucco', [-8.55, 14.25, front + 8.39], [8.28, 16.37, rear - 0.16], color.stucco);
  gable(out, -8.81, 8.58, front + 8.2, rear - 0.1, 16.37, 20.83, color.roof);
  for (const dir of [-1, 1]) {
    const inner = dir * 8.45,
      outer = dir * (dir < 0 ? 13.13 : 13.27);
    const sides = [Math.min(inner, outer), Math.max(inner, outer)];
    gable(out, ...sides, front + 8.39, rear - 0.11, 14.27, 15.45, color.roof);
    const [start, end] = dir < 0 ? [c, b] : [d, a];
    const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
    const axis = end.map((v, i) => (v - start[i]) / length);
    const w = wall(start, axis, [axis[1] * dir, -axis[0] * dir]);
    band(out, w, 'brick', 8.5, length - 0.17, 14.24, 0.035, 0.16, 0.23, color.ledge);
    for (const x of [12.7, 18.7, 24.8, 32.0, 41.7, 49.2]) {
      opening(
        out,
        w,
        {
          x,
          half: 0.57,
          y: 9.13,
          spring: 10.89,
          rise: 0.44,
          depth: 0.03,
          tint: color.glass,
          border: 0.13,
        },
        detail >= 2 ? 1 : 0,
      );
    }
  }
  const crossing = 5.6;
  const ring = (radius, y) =>
    Array.from({ length: 8 }, (_, i) => {
      const theta = ((i + 0.5) * Math.PI) / 4;
      return [radius * Math.cos(theta), y, crossing + radius * Math.sin(theta)];
    }).reverse();
  loft(out, 'rubble', [ring(6.16, 17.77), ring(6.16, 23.41)], color.rubble);
  loft(out, 'brick', [ring(6.31, 23.2), ring(6.31, 23.42)], color.ledge);
  loft(out, 'roof', [ring(6.43, 23.43), ring(0.43, 27.15)], color.cap);
  // Shaped parapet on the Caseros transept side, kept inside the stock side walls.
  const gx = -12.63;
  const g = wall([gx, 0], [0, 1], [-1, 0]);
  tile(out, g, 'rubble', 0.4, 9.3, 13.56, 17.13, 0, color.rubble);
  triangle(
    out,
    'rubble',
    [g.at(0.4, 17.11), g.at(9.3, 17.11), g.at(4.7, 20.21)],
    color.rubble,
    g.norm,
  );
  opening(
    out,
    g,
    {
      x: 4.78,
      half: 0.65,
      y: 15.4,
      spring: 17.24,
      rise: 0.44,
      depth: 0.031,
      border: 0.16,
      tint: color.glass,
    },
    detail >= 2 ? 1 : 0,
  );
  if (detail === 3) {
    for (const side of [-1, 1])
      for (let z = front + 10; z < rear - 1.2; z += 2.22) {
        const from = [side * 8.3, 16.51, z],
          to = [side * 0.23, 20.78, z];
        beam(out, 'roof', from, to, 0.065, 0.047, color.ledge);
      }
  }
  if (detail >= 2) {
    for (const [x, z] of [
      [8.92, -7.2],
      [8.92, 19.4],
      [-8.84, -8.2],
    ]) {
      box(out, 'rubble', [x - 0.2, 16.3, z - 0.31], [x + 0.2, 19.35, z + 0.31], color.rubble);
      box(out, 'brick', [x - 0.29, 19.31, z - 0.4], [x + 0.29, 19.53, z + 0.4], color.ledge);
    }
  }
}
function tower(out, x, detail) {
  const z = front + 4.53,
    half = 3.38,
    y0 = 17.2,
    top = 26.68;
  if (detail === 0)
    box(out, 'stucco', [x - half, y0, z - half], [x + half, top, z + half], color.stucco);
  else {
    box(out, 'stucco', [x - half, y0, z - half], [x + half, 18.34, z + half], color.stucco);
    box(out, 'stucco', [x - half, 24.05, z - half], [x + half, top, z + half], color.stucco);
  }
  for (const [i, y] of [17.38, 17.76, 18.04, 25.82, 26.32, 26.73].entries()) {
    const extend = [0.36, 0.47, 0.33, 0.3, 0.43, 0.55][i];
    box(
      out,
      i === 2 || i === 3 ? 'stone' : 'brick',
      [x - half - extend, y - 0.13, z - half - extend],
      [x + half + extend, y + 0.13, z + half + extend],
      i === 2 || i === 3 ? color.post : color.ledge,
    );
  }
  const sides = [
    wall([x, z - half], [1, 0], [0, -1]),
    wall([x, z + half], [1, 0], [0, 1]),
    wall([x - half, z], [0, 1], [-1, 0]),
    wall([x + half, z], [0, 1], [1, 0]),
  ];
  for (const w of sides) {
    const lanes = [-1.28, 1.28];
    if (detail === 0) {
      for (const lane of lanes)
        opening(
          out,
          w,
          {
            x: lane,
            half: 0.68,
            y: 18.34,
            spring: 23.15,
            rise: 0.74,
            depth: 0.026,
            fill: 'stone',
            tint: color.dark,
            border: 0.19,
            frameSlot: 'stone',
            frame: color.post,
          },
          0,
        );
    } else {
      for (const [u0, u1] of [
        [-half, -1.96],
        [-0.6, 0.6],
        [1.96, half],
      ])
        tile(out, w, 'stucco', u0, u1, 18.34, 24.05, 0, color.stucco);
      for (const lane of lanes) {
        const n = detail === 3 ? 14 : detail === 2 ? 10 : 6;
        const point = (i, d) =>
          w.at(
            lane + 0.68 * Math.cos((i * Math.PI) / n),
            23.15 + 0.74 * Math.sin((i * Math.PI) / n),
            d,
          );
        for (let i = 0; i < n; i++) {
          const a = point(i, 0),
            b = point(i + 1, 0);
          plane(
            out,
            'stucco',
            [a, b, [b[0], 24.05, b[2]], [a[0], 24.05, a[2]]],
            color.stucco,
            w.norm,
          );
          plane(out, 'stone', [a, b, point(i + 1, -0.47), point(i, -0.47)], color.post, [0, -1, 0]);
        }
        tile(out, w, 'stone', lane - 0.68, lane + 0.68, 18.34, 24.05, -0.63, color.dark);
        for (const u of [lane - 0.68, lane + 0.68]) {
          const dir = Math.sign(lane - u);
          plane(
            out,
            'stone',
            [w.at(u, 18.34, 0), w.at(u, 23.15, 0), w.at(u, 23.15, -0.47), w.at(u, 18.34, -0.47)],
            color.post,
            [w.norm[2] * dir, 0, -w.norm[0] * dir],
          );
        }
        if (detail >= 2) {
          for (const off of [-0.38, 0.38])
            post(out, w, 'iron', lane + off, 18.48, 20.57, -0.077, 0.042, 0.034, color.iron);
          band(out, w, 'iron', lane - 0.5, lane + 0.5, 20.58, -0.072, 0.104, 0.064, color.iron);
        }
      }
    }
    if (detail >= 1)
      for (const u of [-3.13, 0, 3.13])
        post(out, w, 'stone', u, 18.12, 23.18, 0.06, u === 0 ? 0.36 : 0.38, 0.24, color.post);
    if (detail >= 1)
      band(out, w, 'stone', -half + 0.05, half - 0.05, 23.13, 0.06, 0.15, 0.26, color.ledge);
    if (detail >= 2)
      for (let i = 0; i < 19; i++)
        tile(
          out,
          w,
          'brick',
          -0.17 - half + 0.39 * (i + 1),
          -0.06 - half + 0.39 * (i + 1),
          26.07,
          26.23,
          0.31,
          color.ledge,
        );
  }
  const square = (r, y) => [
    [x - r, y, z - r],
    [x - r, y, z + r],
    [x + r, y, z + r],
    [x + r, y, z - r],
  ];
  loft(
    out,
    'roof',
    [square(3.63, 26.74), square(3.05, 27.36), square(0.61, 31.95), square(0.47, 32.36)],
    color.cap,
  );
  if (detail >= 1) {
    lathe(
      out,
      'stone',
      [x, z],
      [
        [32.34, 0.31, 0.31],
        [32.55, 0.37, 0.37],
        [32.91, 0.19, 0.19],
        [33.04, 0.09, 0.09],
      ],
      detail >= 2 ? 10 : 6,
      color.post,
    );
    beam(out, 'iron', [x, 32.97, z], [x, 34.22, z], 0.082, 0.079, color.cross);
    beam(out, 'iron', [x - 0.4, 33.74, z], [x + 0.4, 33.74, z], 0.073, 0.075, color.cross);
  }
}
function build(out, detail) {
  buildBody(out, detail);
  facadeFeatures(out, detail);
  tower(out, -9.63, detail);
  tower(out, 8.88, detail);
}
export const buildSkyline = outward(function buildSkyline(out) {
  build(out, 0);
}, { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward(function buildDistrict(out) {
  build(out, 1);
}, { grade: -2 });
export const buildStreet = outward(function buildStreet(out) {
  build(out, 2);
}, { grade: -2 });
export const buildCloseup = outward(function buildCloseup(out) {
  build(out, 3);
}, { grade: -2 });
export const buildMaster = buildCloseup;
