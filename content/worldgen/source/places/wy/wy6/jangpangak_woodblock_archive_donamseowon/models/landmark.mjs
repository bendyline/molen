import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  upright: { slot: 'trim', graph: 'wood_vertical', roughness: 0.93 },
  shutter: { slot: 'door', graph: 'wood_vertical', roughness: 0.94 },
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.98 },
  tip: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  hardware: { slot: 'trim', graph: 'metal_painted', roughness: 0.86 },
};
const {
  axis,
  front,
  shape: { roof, slab, frame },
} = site;
const { unitU, unitV } = site;
const P = (u, y, v) => [
  u * unitU * axis[0] + v * unitV * front[0],
  y,
  u * unitU * axis[1] + v * unitV * front[1],
];
const palette = (names) => names.split(' ').map(rgb);
const tileTints = palette('465360 54616d 4b5966 505d68 586571');
const wood = palette('886246 795436 835939 6d4c3d 916b4d 664b3a');
const masonry = palette('a8a49a b4ada1 a19b90 babaad a4a295 a29f95');
const pale = rgb('dad2bd');
const plaster = rgb('e7e2d9');
const foundation = rgb('a8a298');
const underRoof = rgb('aca28b');
const shadow = rgb('523c34');
const plaque = rgb('3d3732');
const gold = rgb('bfb295');
const panel = rgb('643f2e');
const box = (out, slot, a, b, y, yy, v, w, c, bottom = false) =>
  fbox(out, slot, { P }, a, b, y, yy, v, w, c, { bottom });
function face(out, slot, points, color, n) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const normal = P(...n);
  const x = b.map((v, i) => v - a[i]),
    y = c.map((v, i) => v - a[i]);
  const area = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const reverse = area.reduce((s, v, i) => s + v * normal[i], 0) < 0;
  if (d && slot === 'tile' && n[1] > 0.5) {
    const magnitude = Math.hypot(...area);
    const order = reverse ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const vertices = [a, b, c, d];
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => vertices[i]),
      area.map((value) => (value * (reverse ? -1 : 1)) / magnitude),
      order.map((i) => [points[i][0], Math.abs(points[i][2])]),
      color,
    );
  } else if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), color);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), color);
}

function footing(out, level) {
  const { half, back, front, bottom, top } = slab;
  const count = [1, 7, 13, 19][level];
  box(out, 'stone', -half, half, bottom, top, back, front, foundation, true);
  if (level > 0) {
    for (const sign of [-1, 1]) {
      const edge = sign > 0 ? front : back;
      for (let i = 0; i < count; i++) {
        const step = (2 * half) / count;
        const a = -half + step * i + 0.009;
        const b = a + step - 0.019;
        const v = edge + sign * 0.018;
        const trim = (0.028 * ((i % 5) - 2)) / 2;
        face(
          out,
          'stone',
          [
            [a, bottom + 0.09, v],
            [b, bottom + 0.089, v],
            [b - 0.018, top - 0.022, v],
            [a + 0.013, top - 0.02 + trim, v],
          ],
          masonry[(i + sign + 6) % masonry.length],
          [0, 0, sign],
        );
        face(
          out,
          'stone',
          [
            [a + 0.013, top - 0.02 + trim, v],
            [b - 0.018, top - 0.022, v],
            [b - 0.014, top + 0.006, edge - sign * 0.145],
            [a + 0.009, top + 0.006, edge - sign * 0.145],
          ],
          masonry[(i + sign + 7) % masonry.length],
          [0, 1, 0],
        );
      }
    }
    for (const sign of [-1, 1]) {
      const x = sign * (half + 0.014);
      for (let i = 0; i < Math.ceil(count / 2); i++) {
        const step = (front - back) / Math.ceil(count / 2);
        const a = back + step * i + 0.014,
          b = a + step - 0.024;
        face(
          out,
          'stone',
          [
            [x, bottom + 0.07, a],
            [x, bottom + 0.07, b],
            [x, top - 0.026, b - 0.02],
            [x, top - 0.019, a + 0.012],
          ],
          masonry[(i + 3) % masonry.length],
          [sign, 0, 0],
        );
      }
    }
  }
}

function support(out, u, v, index, level) {
  const { top } = slab;
  const n = [5, 7, 10, 15][level];
  const form = (theta, y, r, stretch = 1) => [
    u + r * Math.cos(theta),
    y,
    v + r * stretch * Math.sin(theta),
  ];
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      b = (2 * Math.PI * (j + 1)) / n;
    const outward = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    const spread = 0.035 * ((j % 3) - 1);
    const foot = (t) => form(t, top + 0.001, 0.242 + spread, 1.08);
    const neck = (t) => form(t, top + 0.129 + spread * 0.18, 0.164, 1.065);
    face(
      out,
      'stone',
      [foot(a), foot(b), neck(b), neck(a)],
      masonry[(index + j) % masonry.length],
      outward,
    );
    face(
      out,
      'stone',
      [[u, top + 0.13, v], neck(a), neck(b)],
      masonry[(index + 2) % masonry.length],
      [0, 1, 0],
    );
    const grain = wood[(index + 4) % wood.length];
    face(
      out,
      'upright',
      [
        form(a, top + 0.127, frame.post),
        form(b, top + 0.127, frame.post),
        form(b, frame.beam + 0.068, frame.post * 0.88),
        form(a, frame.beam + 0.068, frame.post * 0.88),
      ],
      j % 6 === 3 ? wood[1] : grain,
      outward,
    );
  }
}

function door(out, a, b, level, index) {
  const low = frame.deck + 0.014;
  const high = frame.beam - 0.085;
  const z = frame.front - 0.108;
  const mid = (a + b) / 2;
  box(out, 'timber', a - 0.031, b + 0.031, low - 0.023, high + 0.03, z - 0.06, z + 0.017, wood[3]);
  for (const [j, [left, right]] of [
    [a, mid - 0.006],
    [mid + 0.006, b],
  ].entries()) {
    box(out, 'shutter', left, right, low, high, z - 0.02, z + 0.031, panel);
    if (level === 0) continue;
    const h = high - low;
    const div = (left + right) / 2;
    const centerH = low + h * 0.482;
    for (const x of [left, right - 0.051])
      box(
        out,
        'shutter',
        x,
        x + 0.051,
        low,
        high,
        z + 0.027,
        z + 0.072,
        wood[(index + j + 3) % wood.length],
      );
    for (const y of [low, centerH - 0.128, centerH + 0.132, high - 0.056])
      box(
        out,
        'timber',
        left + 0.045,
        right - 0.047,
        y,
        y + 0.055,
        z + 0.028,
        z + 0.072,
        wood[(index + 1) % wood.length],
      );
    for (const [p, q] of [
      [low + 0.085, centerH - 0.145],
      [centerH + 0.189, high - 0.074],
    ])
      box(
        out,
        'shutter',
        div - 0.027,
        div + 0.027,
        p,
        q,
        z + 0.028,
        z + 0.06,
        wood[(j + index) % wood.length],
      );
    if (level < 2) continue;
    for (const [p, q] of [
      [low + 0.075, centerH - 0.149],
      [centerH + 0.202, high - 0.073],
    ])
      for (const [x, w] of [
        [left + 0.061, div - 0.036],
        [div + 0.036, right - 0.064],
      ]) {
        box(out, 'shutter', x, w, p, q, z + 0.025, z + 0.042, wood[(index + j + 2) % wood.length]);
        box(
          out,
          'timber',
          x + 0.009,
          w - 0.01,
          p + 0.004,
          p + 0.016,
          z + 0.041,
          z + 0.054,
          wood[0],
        );
      }
    box(
      out,
      'shutter',
      left + 0.062,
      right - 0.064,
      centerH - 0.056,
      centerH + 0.098,
      z + 0.033,
      z + 0.047,
      wood[2],
    );
    const x = j === 0 ? right - 0.11 : left + 0.105;
    box(
      out,
      'hardware',
      x - 0.015,
      x + 0.014,
      centerH + 0.008,
      centerH + 0.049,
      z + 0.065,
      z + 0.088,
      shadow,
    );
    if (level === 3)
      for (const y of [low + 0.272, high - 0.251])
        box(
          out,
          'hardware',
          j === 0 ? left + 0.02 : right - 0.046,
          j === 0 ? left + 0.048 : right - 0.019,
          y,
          y + 0.073,
          z + 0.07,
          z + 0.083,
          plaque,
        );
  }
}

function signboard(out, level) {
  const y = frame.beam + 0.078,
    v = frame.front + 0.124;
  box(out, 'timber', -0.728, 0.728, y, y + 0.463, v, v + 0.069, plaque);
  box(out, 'upright', -0.747, -0.704, y - 0.024, y + 0.48, v - 0.013, v + 0.077, wood[3]);
  box(out, 'upright', 0.704, 0.747, y - 0.024, y + 0.48, v - 0.013, v + 0.077, wood[3]);
  if (level === 0) return;
  const lettering = [
    [
      [
        [-0.12, 0.065],
        [-0.12, 0.358],
        [-0.025, 0.347],
        [-0.025, 0.241],
        [-0.12, 0.241],
      ],
      [
        [-0.115, 0.296],
        [-0.029, 0.296],
      ],
      [
        [0.023, 0.355],
        [0.123, 0.354],
        [0.121, 0.066],
      ],
      [
        [0.025, 0.355],
        [0.025, 0.241],
        [0.12, 0.241],
      ],
      [
        [0.03, 0.296],
        [0.113, 0.298],
      ],
      [
        [-0.065, 0.193],
        [0.013, 0.217],
        [0.059, 0.17],
        [-0.041, 0.13],
      ],
      [
        [-0.054, 0.112],
        [0.059, 0.112],
        [0.059, 0.073],
        [-0.054, 0.073],
        [-0.054, 0.112],
      ],
    ],
    [
      [
        [-0.147, 0.257],
        [-0.017, 0.255],
      ],
      [
        [-0.085, 0.365],
        [-0.084, 0.061],
      ],
      [
        [-0.084, 0.244],
        [-0.151, 0.116],
      ],
      [
        [-0.072, 0.222],
        [-0.023, 0.151],
      ],
      [
        [0.137, 0.356],
        [0.01, 0.307],
        [0.008, 0.157],
        [-0.029, 0.068],
      ],
      [
        [0.012, 0.259],
        [0.136, 0.259],
        [0.102, 0.173],
        [0.022, 0.068],
      ],
      [
        [0.017, 0.213],
        [0.066, 0.163],
        [0.142, 0.079],
      ],
    ],
    [
      [
        [-0.137, 0.312],
        [0.147, 0.318],
      ],
      [
        [-0.073, 0.369],
        [-0.069, 0.277],
      ],
      [
        [0.071, 0.372],
        [0.068, 0.272],
      ],
      [
        [0.131, 0.253],
        [-0.102, 0.253],
        [-0.105, 0.137],
        [-0.149, 0.071],
      ],
      [
        [-0.065, 0.217],
        [0.075, 0.218],
      ],
      [
        [-0.05, 0.198],
        [-0.055, 0.096],
        [0.054, 0.093],
      ],
      [
        [-0.012, 0.215],
        [-0.012, 0.098],
      ],
      [
        [-0.048, 0.161],
        [0.05, 0.163],
      ],
      [
        [0.086, 0.285],
        [0.105, 0.139],
        [0.149, 0.071],
        [0.163, 0.113],
      ],
      [
        [0.137, 0.238],
        [0.102, 0.15],
        [0.057, 0.079],
      ],
    ],
  ];
  for (const [i, x] of [-0.447, 0.002, 0.447].entries()) {
    for (const path of lettering[i])
      for (const [j, [c, d]] of path.slice(1).entries()) {
        const [a, b] = path[j];
        beam(
          out,
          'timber',
          P(x + a, y + b, v + 0.073),
          P(x + c, y + d, v + 0.073),
          0.014,
          0.006,
          gold,
        );
      }
  }
}

function walls(out, level) {
  const { x, front: f, back: b, beam: header, upper, deck } = frame;
  const a = x[0],
    w = x.at(-1);
  box(out, 'timber', a - 0.13, w + 0.13, deck - 0.09, deck, b - 0.11, f + 0.125, wood[3], true);
  for (const [index, u] of x.entries()) {
    for (const v of [b, f]) support(out, u, v, index, level);
  }
  for (const side of [b, f]) {
    box(
      out,
      'timber',
      a - 0.28,
      w + 0.274,
      header,
      upper,
      side - 0.08,
      side + 0.124,
      wood[1],
      true,
    );
    box(
      out,
      'lime',
      a + 0.071,
      w - 0.07,
      header - 0.18,
      header + 0.032,
      side - 0.062,
      side + 0.039,
      plaster,
    );
  }
  for (const s of [-1, 1]) {
    const u = s < 0 ? a : w;
    box(out, 'lime', u - 0.043, u + 0.042, deck, header, b + 0.067, f - 0.067, plaster);
    const m = (b + f) / 2;
    for (const [y, h] of [
      [deck, deck + 0.097],
      [1.462, 1.558],
      [header - 0.11, header + 0.029],
    ])
      box(out, 'timber', u - 0.055, u + 0.056, y, h, b + 0.061, f - 0.054, wood[2], true);
    box(out, 'upright', u - 0.052, u + 0.052, deck, header, m - 0.054, m + 0.059, wood[1], true);
  }
  box(out, 'lime', a + 0.052, w - 0.054, deck, header, b - 0.058, b + 0.044, plaster);
  for (const u of x.slice(1, -1))
    box(out, 'upright', u - 0.062, u + 0.063, deck, header, b - 0.065, b + 0.008, wood[2]);
  for (const [i, left] of x.slice(0, -1).entries()) {
    const right = x[i + 1],
      inset = 0.494;
    box(out, 'lime', left + 0.109, left + inset, deck, header, f - 0.121, f - 0.079, plaster);
    box(out, 'lime', right - inset, right - 0.108, deck, header, f - 0.121, f - 0.079, plaster);
    door(out, left + inset - 0.016, right - inset + 0.013, level, i);
    if (level > 1)
      for (const z of [b + 0.034, f + 0.083])
        box(
          out,
          'timber',
          left - 0.133,
          left + 0.155,
          header - 0.111,
          upper + 0.018,
          z - 0.09,
          z + 0.093,
          wood[4],
          true,
        );
  }
  signboard(out, level);
}

function canopy(out, level) {
  const { half, depth, eaves, ridge, endRise, hipStop, ridgeHalf } = roof;
  const x = (t) => half - (half - ridgeHalf) * Math.min(t / hipStop, 1);
  const y = (u, t) =>
    eaves +
    (ridge - eaves) * t * (0.46 + 0.54 * t) +
    endRise * Math.pow(Math.abs(u), 4) * (1 - 0.53 * t);
  const broad = (s, u, t, h = 0) => [x(t) * u, y(u, t) + h, s * depth * (1 - t)];
  const hip = (s, u, t, h = 0) => [
    s * x(t),
    y(1, t) + h - (1 - Math.pow(Math.abs(u), 3)) * 0.198 * (1 - t / hipStop),
    u * depth * (1 - t),
  ];
  const values =
    level === 0
      ? [-1, -0.48, 0, 0.48, 1]
      : level === 1
        ? [-1, -0.77, -0.42, 0, 0.42, 0.77, 1]
        : [-1, -0.885, -0.66, -0.37, 0, 0.37, 0.66, 0.885, 1];
  const steps =
    level === 0
      ? [0, 0.25, hipStop, 1]
      : level === 1
        ? [0, 0.25, hipStop, 0.76, 1]
        : [0, 0.144, 0.315, hipStop, 0.687, 0.827, 0.921, 1];
  for (const s of [-1, 1])
    for (const [p, stop, tangent, vertical] of [
      [broad, 1, [0, 0, s], [1, 0]],
      [hip, hipStop, [s, 0, 0], [0, 1]],
    ]) {
      const z = (u, t, h) => p(s, u, t, h);
      for (const [i, a] of values.slice(0, -1).entries()) {
        const b = values[i + 1];
        for (const [j, t] of steps.slice(0, -1).entries()) {
          if (t >= stop) break;
          const q = steps[j + 1];
          face(
            out,
            'tile',
            [z(a, t), z(b, t), z(b, q), z(a, q)],
            tileTints[(i + j * 3) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'lime',
            [z(a, t, -0.096), z(b, t, -0.096), z(b, q, -0.096), z(a, q, -0.096)],
            underRoof,
            [0, -1, 0],
          );
        }
        face(
          out,
          'tile',
          [z(a, 0), z(b, 0), z(b, 0, -0.113), z(a, 0, -0.113)],
          tileTints[2],
          tangent,
        );
        face(
          out,
          'timber',
          [z(a, 0, -0.106), z(b, 0, -0.106), z(b, 0, -0.178), z(a, 0, -0.178)],
          wood[3],
          tangent,
        );
      }
      const ribs = [0, vertical[0] ? 17 : 10, vertical[0] ? 33 : 18, vertical[0] ? 46 : 25][level];
      for (let i = 0; i < ribs; i++) {
        const u = -0.977 + (1.954 * (i + 0.5)) / ribs,
          r = 0.3 / ribs;
        for (const [j, t] of steps.slice(0, -1).entries()) {
          if (t >= stop) break;
          const q = steps[j + 1],
            h = 0.042 + 0.009 * (i % 3);
          face(
            out,
            'tile',
            [z(u - r, t, 0.005), z(u, t, h), z(u, q, h), z(u - r, q, 0.005)],
            tileTints[(i + j) % tileTints.length],
            [0, 1, 0],
          );
          face(
            out,
            'tile',
            [z(u, t, h), z(u + r, t, 0.005), z(u + r, q, 0.005), z(u, q, h)],
            tileTints[(i + j + 1) % tileTints.length],
            [0, 1, 0],
          );
        }
        const center = z(u, 0, -0.026);
        const d = vertical[0] ? 0.065 : 0.058;
        const cap = (theta) => [
          center[0] + d * Math.cos(theta) * vertical[0] + tangent[0] * 0.018,
          center[1] + d * 0.78 * Math.sin(theta),
          center[2] + d * Math.cos(theta) * vertical[1] + tangent[2] * 0.018,
        ];
        for (let j = 0; j < 6; j++)
          face(
            out,
            'tip',
            [center, cap((j * Math.PI) / 3), cap(((j + 1) * Math.PI) / 3)],
            j % 5 === 0 ? masonry[(i + 2) % masonry.length] : pale,
            tangent,
          );
        if (level > 1) {
          const rafterStops = [0, stop * 0.24, stop * 0.49, stop * 0.73];
          for (const [j, t] of rafterStops.slice(0, -1).entries()) {
            const a = z(u, t, -0.151),
              b = z(u, rafterStops[j + 1], -0.151);
            beam(out, 'timber', P(...a), P(...b), 0.073, 0.086, wood[i % wood.length]);
          }
        }
      }
    }
  const gableDepth = depth * (1 - hipStop);
  const gableY = (q) => y(1, 1 - Math.abs(q) / depth) - 0.065;
  const lanes = [-gableDepth, -gableDepth * 0.56, 0, gableDepth * 0.56, gableDepth];
  for (const s of [-1, 1])
    for (const [i, v] of lanes.slice(0, -1).entries()) {
      const w = lanes[i + 1],
        a = s * ridgeHalf,
        b = y(1, hipStop) - 0.102;
      face(
        out,
        'upright',
        [
          [a, b, v],
          [a, b, w],
          [a, gableY(w), w],
          [a, gableY(v), v],
        ],
        wood[(i + 1) % wood.length],
        [s, 0, 0],
      );
    }
  for (const [i, a] of values.slice(0, -1).entries()) {
    const b = values[i + 1],
      d = 0.093;
    const r = (u, z, h) => [u * ridgeHalf, y(u, 1) + h, z];
    face(
      out,
      'tile',
      [r(a, -d, 0.153), r(b, -d, 0.153), r(b, d, 0.153), r(a, d, 0.153)],
      tileTints[0],
      [0, 1, 0],
    );
    for (const s of [-1, 1])
      face(
        out,
        'tile',
        [r(a, d * s, -0.107), r(b, d * s, -0.107), r(b, d * s, 0.153), r(a, d * s, 0.153)],
        tileTints[i % tileTints.length],
        [0, 0, s],
      );
  }
  const ceilingY = (u, v) => {
    const tv = 1 - Math.abs(v) / depth;
    const tu = (hipStop * (half - Math.abs(u))) / (half - ridgeHalf);
    return (tv <= tu ? broad(1, u / x(tv), tv) : hip(1, v / (depth * (1 - tu)), tu))[1] - 0.075;
  };
  const closure = (terms, point, n) => {
    const seamY = frame.upper + 0.007;
    for (const [i, a] of terms.slice(0, -1).entries()) {
      const b = terms[i + 1],
        [x0, z0] = point(a),
        [x1, z1] = point(b);
      face(
        out,
        'timber',
        [
          [x0, seamY, z0],
          [x1, seamY, z1],
          [x1, ceilingY(x1, z1), z1],
          [x0, ceilingY(x0, z0), z0],
        ],
        wood[1],
        n,
      );
    }
  };
  for (const s of [-1, 1]) {
    const v = s === 1 ? frame.front : frame.back;
    closure([-4.29, -2.86, -1.43, 0, 1.43, 2.86, 4.29], (u) => [u, v], [0, 0, s]);
    closure([frame.back, -1.225, 0, 1.07, frame.front], (v) => [s * 4.29, v], [s, 0, 0]);
  }
}

function build(out, level) {
  footing(out, level);
  walls(out, level);
  canopy(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
