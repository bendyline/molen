import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.95 },
  vault: { slot: 'foundation', graph: 'brick_longformat', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.96 },
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.96 },
  cement: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.5 },
  door: { slot: 'door', graph: 'wood_vertical', roughness: 0.93 },
};
const {
  axis,
  front,
  shape: { engine, boiler, annex, canalMouth },
} = site;
const P = (u, y, v) => [axis[0] * u + front[0] * v, y, axis[1] * u + front[1] * v];
const palette = (s) => s.split(' ').map(rgb);
const brown = palette('927d6e 8e7465 978376 897163 9b887b 937b6d');
const wet = palette('6b554c 725e51 69574e 807064 786354');
const stone = palette('acaa98 bbb4a5 9d9b8d aca594 b4ae9e');
const roofTint = palette('7a786e 817e6e 737367 858266 79776a 7c7a68');
const iron = rgb('3e4848');
const dark = palette('394a4c 445456 3a4b4d 47575a');
const copper = rgb('827046');
const timber = palette('816147 6e513a 8b724e');
const gold = rgb('c5ad69');
const blend = (a, b, s) => a + (b - a) * s;
function face(out, slot, points, tint, direction, tiled = false) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const ab = b.map((p, i) => p - a[i]),
    ac = c.map((p, i) => p - a[i]);
  const cross = [
    ab[1] * ac[2] - ab[2] * ac[1],
    ab[2] * ac[0] - ab[0] * ac[2],
    ab[0] * ac[1] - ab[1] * ac[0],
  ];
  const wanted = P(...direction);
  const reverse = cross.reduce((v, x, i) => v + x * wanted[i], 0) < 0;
  if (d && tiled) {
    const order = reverse ? [0, 3, 2, 1] : [0, 1, 2, 3],
      world = [a, b, c, d],
      norm = Math.hypot(...cross);
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => world[i]),
      cross.map((n) => (n * (reverse ? -1 : 1)) / norm),
      order.map((i) => [points[i][0], points[i][2]]),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(reverse ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(reverse ? [c, b] : [b, c]), tint);
}
const fixed = { P };
const block = (out, s, a, b, y, h, v, w, c, bottom = false) =>
  fbox(out, s, fixed, a, b, y, h, v, w, c, { bottom });

function casement(out, level, F, slot, bay, upper) {
  const { a, b, y, h, shallow } = bay;
  const wood = slot === 'door';
  const depth = wood ? -0.158 : shallow ? -0.103 : -0.32;
  fbox(out, slot, F, a, b, y, h, depth - 0.024, depth, wood ? timber[0] : dark[upper ? 3 : 0]);
  if (level === 0) return;
  const color = wood ? timber[1] : rgb('78817a');
  const s = wood ? 'door' : 'frame';
  const frame = wood ? 0.081 : 0.102;
  for (const u of [a, b - frame])
    fbox(out, s, F, u, u + frame, y, h, depth - 0.032, depth + 0.08, color);
  for (const v of [y, h - frame])
    fbox(out, s, F, a, b, v, v + frame, depth - 0.036, depth + 0.079, color);
  for (let i = 1; i < bay.lights; i++) {
    const u = blend(a, b, i / bay.lights);
    fbox(out, s, F, u - frame / 2, u + frame / 2, y, h, depth - 0.028, depth + 0.082, color);
  }
  if (wood) {
    fbox(
      out,
      'door',
      F,
      a + 0.017,
      b - 0.017,
      blend(y, h, 0.53),
      blend(y, h, 0.57),
      depth - 0.02,
      depth + 0.057,
      timber[1],
    );
    if (level > 1)
      fbox(
        out,
        'frame',
        F,
        b - 0.27,
        b - 0.178,
        blend(y, h, 0.47),
        blend(y, h, 0.51),
        depth + 0.061,
        depth + 0.118,
        iron,
      );
  } else if (level > 1) {
    for (const p of upper ? [0.5] : [0.36, 0.65]) {
      const y1 = blend(y, h, p);
      fbox(out, 'frame', F, a, b, y1 - 0.044, y1 + 0.043, depth - 0.02, depth + 0.066, color);
    }
    fbox(out, 'stone', F, a - 0.13, b + 0.13, y - 0.135, y - 0.028, -0.095, 0.117, stone[2]);
  }
}

function wall(out, level, F, a, b, base, top, sections, trim = true) {
  const span = (u, w, y, h, c) => fbox(out, 'brick', F, u, w, y, h, -0.433, 0, c);
  if (level < 2) {
    span(a, b, base, top, brown[0]);
    for (const part of sections) {
      const left = part.u - part.half;
      const right = part.u + part.half;
      const lower = part.door ? base + 0.014 : part.low;
      const insert = (y, h, u, w, d, slot, tint) =>
        quad4(out, slot, F.P(u, y, d), F.P(w, y, d), F.P(w, h, d), F.P(u, h, d), tint);
      for (const [y, h, isDoor] of [
        [lower, part.high, part.door],
        ...(part.upper ? [[...part.upper, false]] : []),
      ]) {
        insert(y, h, left, right, 0.014, isDoor ? 'door' : 'glass', isDoor ? timber[0] : dark[0]);
        if (level === 1)
          for (let i = 1; i < (part.lights ?? 3); i++) {
            const x = blend(left, right, i / (part.lights ?? 3));
            insert(
              y,
              h,
              x - 0.053,
              x + 0.053,
              0.021,
              isDoor ? 'door' : 'frame',
              isDoor ? timber[1] : iron,
            );
          }
      }
    }
    return;
  }
  let cur = a;
  for (const [i, part] of sections.entries()) {
    const u = part.u - part.half,
      w = part.u + part.half;
    const door = part.door === true,
      low = door ? base + 0.014 : part.low,
      high = part.high;
    span(cur, u, base, top, brown[(i + 1) % brown.length]);
    if (low > base + 0.01) span(u, w, base, low, brown[0]);
    const upper = part.upper;
    if (upper) {
      span(u, w, high, upper[0], brown[2]);
      span(u, w, upper[1], top, brown[3]);
    } else span(u, w, high, top, brown[3]);
    casement(
      out,
      level,
      F,
      door ? 'door' : 'glass',
      { a: u, b: w, y: low, h: high, lights: part.lights ?? 3, shallow: part.shallow },
      false,
    );
    if (upper)
      casement(
        out,
        level,
        F,
        'glass',
        { a: u, b: w, y: upper[0], h: upper[1], lights: part.lights ?? 3, shallow: part.shallow },
        true,
      );
    cur = w;
  }
  span(cur, b, base, top, brown[0]);
  if (trim && level > 0) {
    fbox(out, 'cement', F, a, b, top - 0.38, top - 0.17, -0.019, 0.08, stone[0]);
    fbox(out, 'stone', F, a, b, base - 0.08, base + 0.08, -0.016, 0.11, stone[1]);
  }
}
const dirFrame = (base, sign, turn = false) => ({
  P: turn
    ? (u, y, d) => P(base + sign * d, y, -sign * u)
    : (u, y, d) => P(sign * u, y, base + sign * d),
});
const tall = (u, half = 1.97) => ({
  u,
  half,
  low: 4.16,
  high: 9.25,
  upper: [10.1, 11.8],
  lights: 3,
});
const lowDoor = (u, half = 0.95) => ({
  u,
  half,
  door: true,
  high: 5.52,
  upper: [6.3, 8.02],
  lights: 2,
});

function roofRun(out, level, F, a, b, c, d, eave, ridge, profile = 'plain') {
  const v = (c + d) / 2,
    half = (d - c) / 2;
  const Pm = (x, y, z) => F(x, y, z);
  const sides =
    profile === 'monitor'
      ? [
          { v0: half, v1: half * 0.25, y0: eave, y1: ridge - 0.69 },
          { v0: half * 0.25, v1: 0, y0: ridge + 0.89, y1: ridge + 1.28 },
        ]
      : [{ v0: half, v1: 0, y0: eave, y1: ridge }];
  const pos = F(0, 0, 0),
    t = F(0, 0, 1).map((x, i) => x - pos[i]),
    along = F(1, 0, 0).map((x, i) => x - pos[i]);
  for (const [j, { v0, v1, y0, y1 }] of sides.entries()) {
    for (const sign of [-1, 1]) {
      const z0 = v + sign * v0,
        z1 = v + sign * v1;
      const n = [0, 1, 0],
        outward = t.map((x) => x * sign);
      const pieces = level === 0 ? 1 : level === 1 ? 7 : level === 2 ? 17 : 23;
      for (let i = 0; i < pieces; i++) {
        const x = blend(a, b, i / pieces),
          w = blend(a, b, (i + 1) / pieces);
        const shade = roofTint[(i * 7 + sign + 6 + j) % roofTint.length];
        face(
          out,
          'tile',
          [Pm(x, y0, z0), Pm(w, y0, z0), Pm(w, y1, z1), Pm(x, y1, z1)],
          shade,
          n,
          true,
        );
        face(
          out,
          'tile',
          [
            Pm(x, y0 - 0.146, z0),
            Pm(w, y0 - 0.146, z0),
            Pm(w, y1 - 0.146, z1),
            Pm(x, y1 - 0.146, z1),
          ],
          roofTint[2],
          [0, -1, 0],
        );
        face(
          out,
          'tile',
          [Pm(x, y0 - 0.146, z0), Pm(w, y0 - 0.146, z0), Pm(w, y0, z0), Pm(x, y0, z0)],
          roofTint[2],
          outward,
        );
        if (level > 1) {
          const r = (w - x) * 0.095;
          const count = Math.max(2, Math.round((w - x) / 0.42));
          for (let k = 0; k < count; k++) {
            const z = blend(x, w, (k + 0.47) / count);
            face(
              out,
              'tile',
              [
                Pm(z - r * 0.58, y0 + 0.004, z0),
                Pm(z + r * 0.58, y0 + 0.004, z0),
                Pm(z + r * 0.58, y1 + 0.004, z1),
                Pm(z - r * 0.58, y1 + 0.004, z1),
              ],
              roofTint[(k + i + 2 * j) % roofTint.length],
              n,
              true,
            );
          }
        }
      }
      if (profile === 'monitor' && j === 1) {
        face(
          out,
          'glass',
          [
            Pm(a, ridge - 0.7, z0),
            Pm(b, ridge - 0.7, z0),
            Pm(b, ridge + 0.79, z0),
            Pm(a, ridge + 0.79, z0),
          ],
          dark[1],
          outward,
        );
        if (level > 0)
          for (let i = 0, n = [0, 8, 16, 24][level]; i <= n; i++) {
            const x = blend(a, b, i / n);
            beam(
              out,
              'frame',
              P(...Pm(x, ridge - 0.7, z0 + sign * 0.045)),
              P(...Pm(x, ridge + 0.8, z0 + sign * 0.045)),
              0.087,
              0.071,
              iron,
            );
          }
      }
      for (const [x, s] of [
        [a, -1],
        [b, 1],
      ]) {
        const toward = along.map((v) => v * s);
        face(
          out,
          'brick',
          [Pm(x, y0 - 0.14, z0), Pm(x, y0 - 0.14, z1), Pm(x, y1 - 0.01, z1)],
          brown[2],
          toward,
        );
        face(
          out,
          'tile',
          [
            Pm(x, y0 - 0.11, z0),
            Pm(x, y0 + 0.094, z0),
            Pm(x, y1 + 0.094, z1),
            Pm(x, y1 - 0.11, z1),
          ],
          roofTint[2],
          toward,
        );
      }
    }
  }
  const top = profile === 'monitor' ? ridge + 1.28 : ridge;
  beam(
    out,
    'tile',
    P(...Pm(a, top + 0.021, v)),
    P(...Pm(b, top + 0.021, v)),
    0.25,
    0.24,
    roofTint[2],
  );
}

function socket(out, level) {
  const { a, b, back, front, bottom, cap, spring, crown, width, count } = canalMouth;
  const x = (b - a) / count,
    half = width * 0.5;
  const wallB = front - 0.092;
  block(out, 'vault', engine.a, engine.b, bottom, cap, engine.back, back - 0.054, wet[0], true);
  block(out, 'vault', b, engine.b, bottom, cap, back - 0.068, wallB, wet[2], true);
  const n = [5, 8, 13, 22][level];
  for (let i = 0; i < count; i++) {
    const left = a + i * x,
      right = left + x,
      center = (left + right) * 0.5;
    for (const [p, q] of [
      [left, center - half],
      [center + half, right],
    ])
      block(out, 'vault', p, q, bottom, cap, back, front, wet[i % wet.length], true);
    for (const side of [-1, 1]) {
      const u = center + side * half;
      face(
        out,
        'vault',
        [
          [u, bottom, back],
          [u, bottom, front],
          [u, spring, front],
          [u, spring, back],
        ],
        wet[0],
        [-side, 0, 0],
      );
    }
    for (let j = 0; j < n; j++) {
      const t = (j * Math.PI) / n,
        s = ((j + 1) * Math.PI) / n;
      const p = center - half * Math.cos(t),
        q = center - half * Math.cos(s),
        y = spring + (crown - spring) * Math.sin(t),
        h = spring + (crown - spring) * Math.sin(s);
      face(
        out,
        'vault',
        [
          [p, y, front],
          [q, h, front],
          [q, cap, front],
          [p, cap, front],
        ],
        wet[(i + (j % 3)) % wet.length],
        [0, 0, 1],
      );
      face(
        out,
        'vault',
        [
          [p, y, back],
          [q, h, back],
          [q, h, front],
          [p, y, front],
        ],
        wet[0],
        [0, -1, 0],
      );
      if (level > 0) {
        const w = front + 0.018,
          bevel = 0.23;
        const x1 = p - Math.cos(t) * bevel,
          x2 = q - Math.cos(s) * bevel;
        face(
          out,
          'brick',
          [
            [p, y, w],
            [q, h, w],
            [x2, h + bevel * Math.sin(s), w],
            [x1, y + bevel * Math.sin(t), w],
          ],
          brown[(j + i) % brown.length],
          [0, 0, 1],
        );
      }
    }
    if (level > 0) {
      const u = right - (i === count - 1 ? 0.37 : 0.23);
      block(
        out,
        'stone',
        u - 0.113,
        u + 0.113,
        cap,
        cap + 0.77,
        front - 0.083,
        front + 0.142,
        stone[1],
      );
      block(
        out,
        'stone',
        u - 0.152,
        u + 0.154,
        cap + 0.75,
        cap + 0.86,
        front - 0.115,
        front + 0.166,
        stone[0],
      );
    }
  }
  block(out, 'stone', a, b, cap - 0.155, cap + 0.023, front - 0.194, front + 0.13, stone[1], true);
  const center = (a + b) / 2;
  for (let i = 0, n = level === 0 ? 3 : 10; i < n; i++) {
    const z = front + 0.12 + (n - i - 1) * 0.138 * (10 / n);
    const y = blend(0.93, cap, (i + 1) / n);
    block(
      out,
      'stone',
      center - 0.57,
      center + 0.58,
      y - 0.19,
      y,
      z - 0.135 * (10 / n),
      z,
      stone[(i + 2) % stone.length],
      true,
    );
  }
}

function crossGable(out, level, u, half, top, ridge, projection, main = false) {
  const faceZ = engine.front + projection;
  const low = main ? 7.4 : 9.9;
  const front = dirFrame(faceZ, 1);
  wall(
    out,
    level,
    front,
    u - half,
    u + half,
    low,
    top,
    main
      ? [{ u, half: 2.14, low: 12.62, high: 14.31, lights: 3 }]
      : [{ u, half: 1.01, low: 12.22, high: 13.48, lights: 2, shallow: true }],
    false,
  );
  face(
    out,
    'brick',
    [
      [u - half, top, faceZ],
      [u + half, top, faceZ],
      [u, ridge, faceZ],
    ],
    brown[2],
    [0, 0, 1],
  );
  const reach = main ? 5.9 : 3.38;
  for (const s of [-1, 1]) {
    const x = u + s * half;
    face(
      out,
      'tile',
      [
        [x, top, faceZ + 0.11],
        [x, top, faceZ - reach],
        [u, ridge, faceZ - reach],
        [u, ridge, faceZ + 0.11],
      ],
      roofTint[2],
      [0, 1, 0],
      true,
    );
    if (level > 0)
      beam(
        out,
        'stone',
        P(x, top + 0.04, faceZ + 0.132),
        P(u, ridge + 0.04, faceZ + 0.132),
        0.24,
        0.21,
        stone[1],
      );
    face(
      out,
      'brick',
      [
        [x, low, faceZ],
        [x, top, faceZ],
        [x, top, engine.front - 0.025],
        [x, low, engine.front - 0.025],
      ],
      brown[1],
      [s, 0, 0],
    );
  }
  if (!main) return;
  const awning = faceZ + 0.607;
  face(
    out,
    'frame',
    [
      [u - 3.12, 10.95, awning],
      [u + 3.12, 10.95, awning],
      [u + 2.34, 12.09, faceZ],
      [u - 2.34, 12.09, faceZ],
    ],
    copper,
    [0, 1, 0],
  );
  block(out, 'frame', u - 3.1, u + 3.1, 10.63, 10.97, awning - 0.078, awning, iron, true);
  if (level > 1) {
    const glyphs = {
      W: [
        [0, 1],
        [0.12, 0],
        [0.45, 0.54],
        [0.76, 0],
        [1, 1],
      ],
      O: [
        [0.19, 0],
        [0, 0.24],
        [0, 0.78],
        [0.2, 1],
        [0.8, 1],
        [1, 0.77],
        [1, 0.22],
        [0.77, 0],
        [0.19, 0],
      ],
      U: [
        [0, 1],
        [0, 0.14],
        [0.17, 0],
        [0.83, 0],
        [1, 0.14],
        [1, 1],
      ],
      D: [
        [0, 0],
        [0, 1],
        [0.64, 1],
        [1, 0.76],
        [1, 0.24],
        [0.65, 0],
        [0, 0],
      ],
      A: [
        [0, 0],
        [0.45, 1],
        [0.55, 1],
        [1, 0],
      ],
      G: [
        [1, 0.84],
        [0.79, 1],
        [0.22, 1],
        [0, 0.74],
        [0, 0.22],
        [0.2, 0],
        [0.9, 0],
        [1, 0.42],
        [0.55, 0.42],
      ],
      E: [
        [1, 1],
        [0, 1],
        [0, 0],
        [1, 0],
      ],
      M: [
        [0, 0],
        [0, 1],
        [0.5, 0.42],
        [1, 1],
        [1, 0],
      ],
      L: [
        [0, 1],
        [0, 0],
        [1, 0],
      ],
    };
    for (const [i, c] of [...'WOUDAGEMAAL'].entries()) {
      const x = u - 2.84 + i * 0.517;
      const path = glyphs[c];
      for (const [j, [a, b]] of path.slice(0, -1).entries()) {
        const [d, e] = path[j + 1];
        beam(
          out,
          'cement',
          P(x + a * 0.413, 10.691 + b * 0.233, awning + 0.014),
          P(x + d * 0.413, 10.691 + e * 0.233, awning + 0.014),
          0.025,
          0.019,
          gold,
        );
      }
    }
  }
}

function engineHall(out, level) {
  const { a, b, back, front, base, eave, ridge } = engine;
  const north = dirFrame(front, 1),
    south = dirFrame(back, -1);
  wall(out, level, north, a, b, base, eave, [
    tall(-43.15, 1.68),
    lowDoor(-38.62),
    tall(-33.56),
    tall(-26.8),
    lowDoor(-20.49),
    { u: -14.79, half: 2.72, low: base, high: 7.398, lights: 4 },
    lowDoor(-8.05),
    tall(-3.53),
    tall(2.89),
    lowDoor(8.321),
    tall(13.57, 1.74),
  ]);
  wall(
    out,
    level,
    south,
    -b,
    -a,
    base,
    eave,
    [-26.7, -16.4, -5.41, 5.5, 16.3, 27.25, 38.07].map((u) => tall(u, 2.39)),
  );
  for (const s of [-1, 1]) {
    const F = dirFrame(s === 1 ? b : a, s, true);
    const lo = s < 0 ? back : -front,
      hi = s < 0 ? front : -back;
    wall(out, level, F, lo, hi, base, eave, [tall((lo + hi) / 2, 3.34)]);
  }
  roofRun(out, level, (x, y, z) => [x, y, z], a, b, back, front, eave, ridge);
  crossGable(out, level, -38.62, 3.25, 13.77, 15.18, 0.184);
  crossGable(out, level, -14.81, 6.39, 14.63, 17.63, 0.81, true);
  crossGable(out, level, 8.32, 3.05, 13.79, 15.31, 0.184);
  if (level > 0) {
    for (const u of [-45.97, -36.01, -30.26, -22.07, -8.99, -0.12, 6.04, 15.86])
      block(
        out,
        'frame',
        u - 0.071,
        u + 0.072,
        base + 0.16,
        eave - 0.07,
        front + 0.024,
        front + 0.133,
        iron,
      );
    block(out, 'stone', a, 0.16, base - 0.166, base - 0.055, back - 0.086, back + 0.1, stone[1]);
  }
}

function boilerHall(out, level) {
  const { a, b, back, front, base, eave, neck, ridge } = boiler;
  const side = [
    { u: 8.42, half: 0.96, low: 2.91, high: 7.3, lights: 2 },
    { u: 13.37, half: 1.15, low: 2.88, high: 7.49, lights: 2 },
    { u: 17.96, half: 1.1, low: 2.79, high: 7.61, lights: 2 },
  ];
  wall(out, level, dirFrame(a, -1, true), back, front, base, eave, side);
  wall(
    out,
    level,
    dirFrame(b, 1, true),
    -front,
    -back,
    base,
    eave,
    side
      .slice()
      .reverse()
      .map((s) => ({ ...s, u: -s.u })),
  );
  wall(out, level, dirFrame(front, 1), a, b, base, eave, [
    { u: a + 2.51, half: 1.31, door: true, high: 4.22, lights: 2 },
    ...Array.from({ length: 5 }, (_, i) => ({
      u: a + 5.55 + i * 1.76,
      half: 0.716,
      low: 5.79,
      high: 9.296,
      lights: 1,
    })),
  ]);
  block(out, 'vault', a, b, canalMouth.bottom, base, back, front, wet[1], true);
  const joint = (a + b) / 2;
  const neckLine = neck - 1.62;
  const faceZ = front + 0.007;
  face(
    out,
    'brick',
    [
      [a, eave - 0.16, faceZ],
      [b, eave - 0.16, faceZ],
      [b - (b - a) * 0.375, neckLine, faceZ],
      [a + (b - a) * 0.375, neckLine, faceZ],
    ],
    brown[2],
    [0, 0, 1],
  );
  const span = (b - a) * 0.25;
  face(
    out,
    'brick',
    [
      [joint - span / 2, neckLine - 0.04, faceZ],
      [joint + span / 2, neckLine - 0.04, faceZ],
      [joint + span / 2, ridge - 0.36, faceZ],
      [joint - span / 2, ridge - 0.36, faceZ],
    ],
    brown[1],
    [0, 0, 1],
  );
  face(
    out,
    'brick',
    [
      [joint - span / 2, ridge - 0.363, faceZ],
      [joint + span / 2, ridge - 0.363, faceZ],
      [joint, ridge + 0.05, faceZ],
    ],
    brown[2],
    [0, 0, 1],
  );
  const n = [7, 10, 15, 21][level],
    y = 12.21,
    r = 1.01;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n,
      b = (Math.PI * 2 * (i + 1)) / n;
    const dot = (t, n) => [joint + Math.cos(t) * n, y + Math.sin(t) * n, faceZ + 0.022];
    face(out, 'glass', [[joint, y, faceZ + 0.024], dot(a, r), dot(b, r)], dark[0], [0, 0, 1]);
    if (level > 0)
      face(
        out,
        'stone',
        [dot(a, r), dot(b, r), dot(b, r + 0.118), dot(a, r + 0.118)],
        stone[2],
        [0, 0, 1],
      );
  }
  roofRun(out, level, (x, y, z) => [-z, y, x], back, front, -b, -a, eave, ridge - 1.27, 'monitor');
}

function smallAnnex(out, level) {
  const { a, b, front, back, base, roof } = annex;
  wall(
    out,
    level,
    dirFrame(front, 1),
    a,
    b,
    base,
    roof,
    [
      { u: a + 1.69, half: 0.75, door: true, high: base + 2.39, lights: 2 },
      { u: a + 5.96, half: 0.88, low: base + 1.14, high: base + 3.25, lights: 2 },
      { u: a + 9.03, half: 0.43, low: base + 2.08, high: base + 3.1, lights: 1 },
      { u: a + 11.39, half: 0.54, low: base + 2.07, high: base + 3.11, lights: 1 },
    ],
    false,
  );
  block(out, 'brick', a, a + 0.42, base, roof, back, front, brown[0]);
  block(out, 'brick', b - 0.37, b, base, roof, back, front, brown[2]);
  block(
    out,
    'stone',
    a - 0.093,
    b + 0.092,
    roof - 0.145,
    roof + 0.14,
    back,
    front + 0.123,
    stone[1],
    true,
  );
  block(
    out,
    'tile',
    a + 0.065,
    b - 0.071,
    roof + 0.131,
    roof + 0.212,
    back + 0.069,
    front - 0.099,
    roofTint[2],
  );
  block(out, 'vault', a, b, -0.65, base, back, front, wet[0], true);
}

function build(out, level) {
  const courses = {
    ...out,
    addQuad(slot, material, points, normal, uvs, color) {
      const [nx, ny, nz] = normal;
      if ((slot === 'brick' || slot === 'vault') && Math.abs(ny) < 0.65) {
        // Use the shared staggered courses at the photograph's brick scale.
        const scale = 1.82 / Math.hypot(nx, nz);
        out.addQuad(
          slot,
          'metric:uv',
          points,
          normal,
          points.map(([x, y, z]) => [(x * nz - z * nx) * scale, y * 0.79]),
          color,
        );
      } else out.addQuad(slot, material, points, normal, uvs, color);
    },
  };
  socket(courses, level);
  engineHall(courses, level);
  boilerHall(courses, level);
  smallAnnex(courses, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
