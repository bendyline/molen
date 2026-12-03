import { readFileSync } from 'node:fs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  ochre: { slot: 'trim', graph: 'plaster_lime', roughness: 0.86 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.94 },
  carving: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.92 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.93 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.89 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
};

const { u, v, local, front } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const plan = (x, z) => [u[0] * x + v[0] * z, u[1] * x + v[1] * z];
const pos = (x, y, z) => {
  const [east, south] = plan(x, z);
  return [east, y, south];
};
const tone = Object.fromEntries(
  Object.entries({
    plaster: 'edece7',
    ochre: 'c49a55',
    gold: 'bb853b',
    granite: '93938c',
    aged: '7f7d70',
    carving: 'b0a694',
    portalShade: '968b76',
    tiles: 'a87963',
    tileEdge: '996c56',
    oak: '44392c',
    iron: '3f3b33',
    recess: '33352f',
    windowWood: '7d7c69',
  }).map(([k, value]) => [k, rgb(value)]),
);
const z = front[1],
  x = front[0],
  left = local[3][0] + 0.024,
  right = local[2][0] - 0.024;
const wallTop = 13.77;

function triangle(out, slot, points, color, normal) {
  const n = normalFor(...points);
  if (Math.hypot(...n) < 0.9) return;
  if (normal && n.reduce((a, b, i) => a + b * normal[i], 0) < 0) points.reverse();
  out.addTriangle(slot, '', points, normalFor(...points), null, color);
}
function quad(out, slot, points, color, normal) {
  triangle(out, slot, [points[0], points[1], points[2]], color, normal);
  triangle(out, slot, [points[0], points[2], points[3]], color, normal);
}
function solid(out, slot, ring, y0, y1, color) {
  const points = outwardRing(ring.map(([a, b]) => plan(a, b)));
  loft(
    out,
    slot,
    [y0, y1].map((y) => points.map(([a, b]) => [a, y, b])),
    color,
    { cap: true },
  );
}
function box(out, slot, a, b, y0, y1, z0, z1, color = tone[slot]) {
  solid(
    out,
    slot,
    [
      [a, z0],
      [b, z0],
      [b, z1],
      [a, z1],
    ],
    y0,
    y1,
    color,
  );
}
function fascia(out, slot, shape, near, far, color = tone[slot]) {
  const face = (d) => shape.map(([a, b]) => pos(a, b, d));
  const f = face(near),
    b = face(far);
  for (let i = 1; i < f.length - 1; i++) {
    triangle(out, slot, [f[0], f[i], f[i + 1]], color, pos(0, 0, -1));
    triangle(out, slot, [b[0], b[i], b[i + 1]], color, pos(0, 0, 1));
  }
  const mid = shape.reduce(
    (s, [a, b]) => [s[0] + a / shape.length, s[1] + b / shape.length],
    [0, 0],
  );
  for (let i = 0; i < f.length; i++) {
    const k = (i + 1) % f.length;
    const edge = [
      (shape[i][0] + shape[k][0]) / 2 - mid[0],
      (shape[i][1] + shape[k][1]) / 2 - mid[1],
    ];
    quad(out, slot, [f[i], b[i], b[k], f[k]], color, pos(...edge, 0));
  }
}
function stick(out, slot, a, b, width, tint = tone[slot]) {
  beam(out, slot, a, b, width, width, tint);
}

function roof(out, section, eaves, ridge, level) {
  const [[a, z0], [b], [d, z1], [c]] = section;
  const x0 = (a + b) / 2,
    x1 = (c + d) / 2;
  for (const [first, last] of [
    [a, c],
    [b, d],
  ]) {
    quad(
      out,
      'tiles',
      [pos(first, eaves, z0), pos(last, eaves, z1), pos(x1, ridge, z1), pos(x0, ridge, z0)],
      tone.tiles,
      [0, 1, 0],
    );
    stick(
      out,
      'tiles',
      pos(first, eaves - 0.022, z0),
      pos(last, eaves - 0.022, z1),
      0.073,
      tone.tileEdge,
    );
  }
  if (level > 0)
    stick(out, 'tiles', pos(x0, ridge + 0.03, z0), pos(x1, ridge + 0.03, z1), 0.103, tone.tileEdge);
  if (level < 2) return;
  const rows = Math.ceil((z1 - z0) / (level === 3 ? 0.46 : 1.16));
  for (let i = 1; i < rows; i++) {
    const t = i / rows,
      q = z0 + (z1 - z0) * t,
      r = x0 + (x1 - x0) * t;
    for (const [first, last] of [
      [a, c],
      [b, d],
    ])
      stick(
        out,
        'tiles',
        pos(first * (1 - t) + last * t, eaves + 0.025, q),
        pos(r, ridge + 0.029, q),
        0.028,
        i % 6 === 1 ? tone.tiles : tone.tileEdge,
      );
  }
}

function nave(out, level) {
  // Long mapped wall on the convent side, stepped attachments toward the courtyard.
  const at = (depth, a, b) => a[0] + ((b[0] - a[0]) * (depth - a[1])) / (b[1] - a[1]);
  const zStart = z + 3.28,
    zEnd = 15.53;
  const a = at(zStart, local[3], local[13]) + 0.09;
  const b = at(zStart, local[2], local[1]) - 0.06;
  const c = -2.35,
    d = local[1][0] - 0.06;
  const section = [
    [a, zStart],
    [b, zStart],
    [d, zEnd],
    [c, zEnd],
  ];
  solid(out, 'plaster', section, -4.65, 12.39, tone.plaster);
  roof(
    out,
    [
      [a - 0.11, z + 0.91],
      [b + 0.09, z + 0.91],
      [d + 0.08, zEnd],
      [c - 0.06, zEnd],
    ],
    12.38,
    14.78,
    level,
  );
  fascia(
    out,
    'plaster',
    [
      [c, 12.35],
      [d, 12.35],
      [(c + d) / 2, 14.72],
    ],
    zEnd - 0.12,
    zEnd + 0.03,
  );
  const rear = [local[13], ...local.slice(14, 18), [d, zEnd]];
  solid(out, 'plaster', rear, -5.12, 10.22, tone.plaster);
  const rearCenter = [2.16, 19.0];
  const rr = rear.map(([a, b]) => pos(a, 10.25, b));
  for (let i = 0; i < rr.length; i++)
    triangle(
      out,
      'tiles',
      [rr[i], rr[(i + 1) % rr.length], pos(rearCenter[0], 12.28, rearCenter[1])],
      tone.tiles,
      [0, 1, 0],
    );

  for (const [from, to, h] of [
    [4, 6, 9.3],
    [6, 9, 8.36],
    [11, 13, 7.88],
  ]) {
    const ring = local.slice(from, to + 1);
    const [first, last] = [ring[0], ring.at(-1)];
    const interior = [
      [at(last[1], local[3], local[13]) + 0.17, last[1]],
      [at(first[1], local[3], local[13]) + 0.17, first[1]],
    ];
    solid(out, 'plaster', [...ring, ...interior], -4.68, h, tone.plaster);
    const eaves = [...ring, ...interior].map(([a, b]) => pos(a, h + 0.017, b));
    const middle = eaves.reduce((s, p) => s.map((q, i) => q + p[i] / eaves.length), [0, 0, 0]);
    middle[1] += 1.2;
    for (let i = 0; i < eaves.length; i++)
      triangle(
        out,
        'tiles',
        [eaves[i], eaves[(i + 1) % eaves.length], middle],
        tone.tiles,
        [0, 1, 0],
      );
  }
  for (const depth of level === 0 ? [-13.1, 8.31] : [-13.1, -8.1, -2.65, 2.79, 8.31, 13.9]) {
    const west = at(depth, local[3], local[13]) - 0.04;
    const foot = west - 0.32,
      top = west + 0.09;
    const footing = [
      [foot, depth - 0.43],
      [west + 0.39, depth - 0.43],
      [west + 0.39, depth + 0.45],
      [foot, depth + 0.45],
    ];
    const head = [
      [top, depth - 0.33],
      [west + 0.39, depth - 0.33],
      [west + 0.39, depth + 0.35],
      [top, depth + 0.35],
    ];
    loft(
      out,
      'plaster',
      [footing.map(([a, b]) => pos(a, -4.48, b)), head.map(([a, b]) => pos(a, 11.83, b))],
      tone.plaster,
      { cap: true },
    );
  }
}

const arch = (center, half, spring, rise, count, pointed = false) =>
  Array.from({ length: count + 1 }, (_, i) => {
    const q = -1 + (2 * i) / count;
    const h = pointed
      ? Math.sqrt(Math.max(0, 1.57 * 1.57 - (Math.abs(q) + 0.57) * (Math.abs(q) + 0.57))) / 1.4626
      : Math.sqrt(Math.max(0, 1 - q * q));
    return [center + half * q, spring + rise * h];
  });
function ringArch(
  out,
  slot,
  center,
  half,
  spring,
  rise,
  weight,
  depth,
  span,
  segments,
  pointed,
  tint,
) {
  const a = arch(center, half, spring, rise, segments, pointed);
  const b = arch(center, half + weight, spring, rise + weight, segments, pointed);
  for (let i = 0; i < segments; i++)
    fascia(out, slot, [a[i], a[i + 1], b[i + 1], b[i]], depth, depth + span, tint);
  for (const side of [-1, 1]) {
    const low = center + side * half,
      high = center + side * (half + weight);
    box(
      out,
      slot,
      Math.min(low, high),
      Math.max(low, high),
      -0.11,
      spring,
      depth,
      depth + span,
      tint,
    );
  }
}

function portal(out, level) {
  const segments = [6, 10, 16, 24][level],
    half = 3.64,
    spring = 3.32,
    rise = 1.91,
    top = 5.62;
  const opening = arch(x, half, spring, rise, segments);
  const surround = arch(x, half + 0.23, spring, rise + 0.23, segments);
  box(out, 'plaster', left + 0.12, x - half - 0.204, -0.62, top, z + 0.023, z + 3.42);
  box(out, 'plaster', x + half + 0.204, right - 0.12, -0.62, top, z + 0.023, z + 3.42);
  for (let i = 0; i < segments; i++) {
    const [a, b] = surround.slice(i, i + 2);
    fascia(out, 'plaster', [a, b, [b[0], top + 0.005], [a[0], top + 0.005]], z + 0.023, z + 3.41);
    const [c, d] = opening.slice(i, i + 2);
    quad(
      out,
      'carving',
      [
        pos(c[0], c[1], z + 0.17),
        pos(d[0], d[1], z + 0.17),
        pos(d[0], d[1], z + 3.39),
        pos(c[0], c[1], z + 3.39),
      ],
      tone.portalShade,
      [0, -1, 0],
    );
  }
  ringArch(
    out,
    'carving',
    x,
    half,
    spring,
    rise,
    0.235,
    z + 0.015,
    0.25,
    segments,
    false,
    tone.carving,
  );
  if (level > 0)
    ringArch(
      out,
      'granite',
      x,
      half + 0.11,
      spring,
      rise + 0.11,
      0.065,
      z - 0.018,
      0.071,
      segments,
      false,
      tone.aged,
    );
  box(out, 'granite', x - half, x + half, -0.28, 0.04, z + 0.04, z + 3.43, tone.aged);
  const count = [0, 3, 5, 6][level];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1),
      depth = z + 1.65 + 0.87 * t;
    const toneStone = i % 2 ? tone.carving : tone.portalShade;
    ringArch(
      out,
      'carving',
      x - 0.61,
      2.57 - 0.81 * t,
      2.29 - 0.035 * t,
      2.39 - 0.55 * t,
      0.15,
      depth,
      0.145,
      segments,
      true,
      toneStone,
    );
    if (level < 2) continue;
    for (const side of [-1, 1]) {
      const jamb = x - 0.61 + side * (2.57 - 0.81 * t + 0.08);
      stick(
        out,
        'carving',
        pos(jamb, 0.17, depth - 0.022),
        pos(jamb, 2.24, depth - 0.022),
        0.119,
        toneStone,
      );
      box(
        out,
        'carving',
        jamb - 0.12,
        jamb + 0.12,
        2.08,
        2.29,
        depth - 0.075,
        depth + 0.11,
        toneStone,
      );
    }
  }
  const door = arch(x - 0.61, 1.76, 2.255, 1.84, segments, true);
  for (let i = 0; i < segments; i++)
    fascia(
      out,
      'oak',
      [[door[i][0], 0.048], [door[i + 1][0], 0.048], door[i + 1], door[i]],
      z + 2.677,
      z + 2.762,
      tone.oak,
    );
  if (level > 1)
    for (const side of [-1, 1]) {
      box(
        out,
        'oak',
        x - 0.61 + side * 0.87 - 0.64,
        x - 0.61 + side * 0.87 + 0.64,
        0.38,
        1.96,
        z + 2.625,
        z + 2.695,
        tone.oak,
      );
      box(
        out,
        'iron',
        x - 0.61 + side * 0.11 - 0.034,
        x - 0.61 + side * 0.11 + 0.034,
        0.98,
        1.08,
        z + 2.598,
        z + 2.65,
      );
    }
  box(out, 'plaster', x - 3.65, x - 3.46, 0.06, 3.37, z + 0.2, z + 3.3);
  box(out, 'plaster', x + 3.46, x + 3.65, 0.06, 3.37, z + 0.2, z + 3.3);
  if (level > 1)
    for (const side of [-1, 1]) {
      const jamb = x + side * 3.75;
      for (const offset of [-0.13, 0.13])
        stick(
          out,
          'granite',
          pos(jamb + offset, 0.09, z - 0.009),
          pos(jamb + offset, 2.74, z - 0.009),
          0.146,
        );
      box(out, 'carving', jamb - 0.26, jamb + 0.26, 2.68, 2.98, z - 0.075, z + 0.25);
      box(out, 'carving', jamb - 0.31, jamb + 0.31, 2.98, 3.12, z - 0.093, z + 0.26);
    }
}

function window(out, level) {
  const half = 0.98,
    bottom = 7.06,
    head = 10.04;
  box(out, 'plaster', left + 0.03, right - 0.03, 5.61, bottom, z + 0.023, z + 3.42);
  box(out, 'plaster', left + 0.03, x - half, bottom, head, z + 0.023, z + 3.42);
  box(out, 'plaster', x + half, right - 0.03, bottom, head, z + 0.023, z + 3.42);
  box(out, 'plaster', left + 0.03, right - 0.03, head, wallTop, z + 0.023, z + 3.42);
  box(out, 'oak', x - half, x + half, bottom, head, z + 0.34, z + 0.46, tone.recess);
  for (const side of [-1, 1]) {
    const cx = x + side * 1.03;
    box(
      out,
      'ochre',
      cx - 0.126,
      cx + 0.126,
      bottom - 0.15,
      head + 0.05,
      z - 0.015,
      z + 0.28,
      tone.ochre,
    );
  }
  box(
    out,
    'ochre',
    x - 1.16,
    x + 1.16,
    bottom - 0.16,
    bottom + 0.035,
    z - 0.067,
    z + 0.26,
    tone.ochre,
  );
  fascia(
    out,
    'ochre',
    [
      [x - 1.19, head - 0.055],
      [x + 1.19, head - 0.055],
      [x + 1.14, head + 0.23],
      [x, head + 0.56],
      [x - 1.14, head + 0.23],
    ],
    z - 0.075,
    z + 0.185,
    tone.ochre,
  );
  if (level === 0) return;
  box(out, 'carving', x - 0.42, x + 0.42, 5.93, 6.7, z - 0.014, z + 0.08);
  box(out, 'oak', x - 0.23, x + 0.23, 6.07, 6.54, z - 0.028, z + 0.044, tone.recess);
  const columns = level === 1 ? 3 : 5,
    rows = level === 1 ? 4 : 8;
  for (let i = 1; i < columns; i++) {
    const a = x - half + (i * 2 * half) / columns;
    box(
      out,
      'iron',
      a - 0.025,
      a + 0.025,
      bottom + 0.055,
      head - 0.01,
      z + 0.177,
      z + 0.227,
      tone.windowWood,
    );
  }
  for (let i = 1; i < rows; i++) {
    const a = bottom + (i * (head - bottom)) / rows;
    box(
      out,
      'iron',
      x - half + 0.04,
      x + half - 0.04,
      a - 0.022,
      a + 0.022,
      z + 0.168,
      z + 0.226,
      tone.windowWood,
    );
  }
  if (level > 1) {
    fascia(
      out,
      'carving',
      [
        [x - 0.32, head + 0.47],
        [x + 0.32, head + 0.47],
        [x + 0.19, head + 0.89],
        [x - 0.19, head + 0.89],
      ],
      z - 0.1,
      z + 0.075,
      tone.ochre,
    );
    for (const side of [-1, 1]) {
      const a = x + side * 1.18;
      box(
        out,
        'ochre',
        a - 0.074,
        a + 0.074,
        head - 0.03,
        head + 0.245,
        z - 0.085,
        z + 0.035,
        tone.gold,
      );
    }
  }
}

function crown(out, level) {
  for (const [lower, upper, overhang] of [
    [13.21, 13.44, 0.12],
    [13.44, 13.64, 0.24],
    [13.64, 13.78, 0.13],
  ])
    box(out, 'carving', left + 0.19, right - 0.19, lower, upper, z - overhang, z + 0.57);
  const med = wallTop,
    cap = 15.83;
  box(out, 'plaster', x - 2.29, x + 2.29, med, cap, z + 0.032, z + 0.58);
  fascia(
    out,
    'plaster',
    [
      [x - 2.31, cap - 0.04],
      [x + 2.31, cap - 0.04],
      [x, cap + 1.04],
    ],
    z + 0.027,
    z + 0.68,
  );
  for (const side of [-1, 1]) {
    const end = x + side * 2.27;
    stick(
      out,
      'ochre',
      pos(end, cap, z - 0.043),
      pos(x, cap + 1.045, z - 0.043),
      0.145,
      tone.ochre,
    );
    box(out, 'ochre', end - 0.128, end + 0.128, med, cap, z - 0.095, z + 0.34, tone.ochre);
    const count = [3, 6, 9, 13][level];
    let last = [end, cap - 0.27];
    for (let i = 1; i <= count; i++) {
      const q = i / count;
      const a = x + side * (2.27 + q * 3.19);
      const y = med + 0.44 + (1 - q) * (1 - q) * 1.36 + 0.17 * q * q;
      fascia(out, 'plaster', [[last[0], med], [a, med], [a, y], last], z + 0.033, z + 0.51);
      if (level > 0)
        stick(out, 'ochre', pos(...last, z - 0.036), pos(a, y, z - 0.036), 0.118, tone.ochre);
      last = [a, y];
    }
  }
  box(out, 'ochre', x - 2.43, x + 2.43, cap - 0.15, cap + 0.031, z - 0.094, z + 0.33, tone.ochre);
  for (const [a, y] of [
    [x - 5.37, 14.28],
    [x + 5.37, 14.28],
    [x - 1.61, 16.17],
    [x + 1.61, 16.17],
  ]) {
    const n = [4, 6, 9, 12][level];
    const segments =
      level === 0
        ? [
            [y, 0.265],
            [y + 0.58, 0.24],
            [y + 1.01, 0.06],
          ]
        : [
            [y, 0.25],
            [y + 0.18, 0.25],
            [y + 0.33, 0.15],
            [y + 0.57, 0.25],
            [y + 0.78, 0.15],
            [y + 1.01, 0.062],
          ];
    const rings = segments.map(([h, r]) =>
      Array.from({ length: n }, (_, i) => {
        const t = (i * Math.PI * 2) / n;
        return pos(a + r * Math.cos(t), h, z + 0.32 + r * Math.sin(t));
      }),
    );
    loft(out, 'carving', rings, tone.carving, { cap: true });
  }
  box(out, 'carving', x - 0.19, x + 0.19, 16.82, 17.19, z + 0.13, z + 0.52);
  if (level > 0) {
    stick(out, 'iron', pos(x, 17.04, z + 0.32), pos(x, 18.48, z + 0.32), 0.049);
    stick(out, 'iron', pos(x - 0.46, 18.05, z + 0.32), pos(x + 0.46, 18.05, z + 0.32), 0.055);
  }
  if (level < 2) return;
  const emblemY = 14.42,
    emblemZ = z - 0.063;
  fascia(
    out,
    'carving',
    [
      [x - 0.26, emblemY - 0.19],
      [x + 0.24, emblemY - 0.19],
      [x + 0.13, emblemY + 0.25],
      [x - 0.11, emblemY + 0.28],
    ],
    emblemZ,
    emblemZ + 0.096,
    tone.ochre,
  );
  fascia(
    out,
    'ochre',
    [
      [x - 0.15, emblemY + 0.16],
      [x + 0.17, emblemY + 0.16],
      [x + 0.13, emblemY + 0.55],
      [x - 0.055, emblemY + 0.69],
      [x - 0.16, emblemY + 0.46],
    ],
    emblemZ - 0.037,
    emblemZ + 0.07,
    tone.gold,
  );
  const feathers = level === 3 ? 8 : 5;
  for (const side of [-1, 1])
    for (let i = 0; i < feathers; i++) {
      const q = i / (feathers - 1),
        reach = 0.54 + q * 0.73,
        rise = 0.38 + q * 0.45;
      fascia(
        out,
        'ochre',
        [
          [x + side * 0.105, emblemY + 0.23],
          [x + side * 0.18, emblemY + 0.4],
          [x + side * reach, emblemY + rise + 0.1],
          [x + side * (reach - 0.1), emblemY + rise - 0.02],
        ],
        emblemZ - 0.017 - i * 0.002,
        emblemZ + 0.068,
        i % 3 === 0 ? tone.ochre : tone.gold,
      );
    }
}

function buttresses(out, level) {
  for (const [edge, sign] of [
    [left, 1],
    [right, -1],
  ]) {
    const a = edge + sign * 0.045,
      b = edge + sign * 1.015;
    const x0 = Math.min(a, b),
      x1 = Math.max(a, b);
    fascia(
      out,
      'granite',
      [
        [x0, -0.59],
        [x1, -0.59],
        [x1, 10.94],
        [a + sign * 0.56, 12.01],
        [a + sign * 0.31, 10.91],
        [x0, 10.21],
      ],
      z + 0.001,
      z + 1.53,
      tone.granite,
    );
    box(
      out,
      'ochre',
      Math.min(a + sign * 0.21, b),
      Math.max(a + sign * 0.21, b),
      10.94,
      13.38,
      z + 0.02,
      z + 0.59,
      tone.ochre,
    );
    if (level < 2) continue;
    for (let i = 0; i < 21; i++) {
      const y = -0.38 + i * 0.54;
      const toward = i % 2 ? 0.07 : 0;
      box(
        out,
        'granite',
        x0 + 0.033 + toward,
        x1 - 0.031,
        y,
        y + 0.522,
        z - 0.022 - Math.sin(i * 2.3) * 0.014,
        z + 0.04,
        i % 6 === 0 ? tone.aged : tone.granite,
      );
    }
  }
}

function build(out, level) {
  nave(out, level);
  portal(out, level);
  window(out, level);
  buttresses(out, level);
  crown(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
