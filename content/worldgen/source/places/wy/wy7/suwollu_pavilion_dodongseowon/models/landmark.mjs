import {
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
export const surfaces = {
  post: { slot: 'trim', graph: 'wood_vertical', roughness: 0.97 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.98 },
  plank: { slot: 'door', graph: 'wood_vertical', roughness: 0.98 },
  stone: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.99 },
  tread: { slot: 'trim', graph: 'stone_granite', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.97 },
  cap: { slot: 'trim', graph: 'plaster_lime', roughness: 0.96 },
  accent: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const {
  axis,
  front,
  shape: { roof, pad, deck, frame, joints, stairs, portals },
} = site;
const stones = ['777163', '8b8573', '959082', '817b6a', 'a09681', '8d8271'].map(rgb);
const tiles = ['444b55', '505765', '47505b', '545a65', '4c5460', '575e69'].map(rgb);
const caps = ['9b9b94', 'a5a397', '979da0', 'a3a097'].map(rgb);
const wood = ['9b5146', '93493e', '9e5849', '8d4a41', '9b5446'].map(rgb);
const boards = ['546d54', '495f50', '4a6d59'].map(rgb);
const aged = rgb('8b5040');
const russetDeep = rgb('793c35');
const doorTone = rgb('a4594a');
const darkGreen = rgb('385547');
const muted = rgb('567b62');
const green = rgb('4e7158');
const teal = rgb('5d8a74');
const sage = rgb('75907a');
const softened = rgb('9b8b62');
const ochre = rgb('ae8854');
const redOchre = rgb('a76348');
const taeOrange = rgb('bd6241');
const taeBlue = rgb('40457c');
const dark = rgb('292723');
const letter = rgb('d0bb83');
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const F = { P };
function box(out, slot, a, b, y, h, v, w, tint, bottom = false) {
  fbox(out, slot, F, a, b, y, h, v, w, tint, { bottom });
}
function face(out, slot, points, tint, direction, project) {
  const [a, b, c, d] = points.map((p) => P(...p));
  const x = b.map((n, i) => n - a[i]),
    y = c.map((n, i) => n - a[i]);
  const normal = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  const wanted = P(...direction);
  const flip = normal.reduce((sum, n, i) => sum + n * wanted[i], 0) < 0;
  if (d && project) {
    const order = flip ? [0, 3, 2, 1] : [0, 1, 2, 3];
    const rendered = [a, b, c, d];
    const magnitude = Math.hypot(...normal);
    out.addQuad(
      slot,
      'metric:uv',
      order.map((i) => rendered[i]),
      normal.map((v) => (flip ? -v : v) / magnitude),
      order.map((i) => project(points[i])),
      tint,
    );
  } else if (d) quad4(out, slot, a, ...(flip ? [d, c, b] : [b, c, d]), tint);
  else tri(out, slot, a, ...(flip ? [c, b] : [b, c]), tint);
}

function stoneApproach(out, level) {
  box(
    out,
    'stone',
    -pad.half,
    pad.half,
    pad.bottom,
    pad.top - 0.101,
    pad.back,
    pad.front,
    stones[0],
  );
  box(
    out,
    'tread',
    -pad.half - 0.021,
    pad.half + 0.021,
    pad.top - 0.108,
    pad.top,
    pad.back - 0.017,
    pad.front + 0.024,
    stones[3],
  );
  for (const s of stairs)
    for (let i = 0; i < s.steps; i++) {
      const u = s.toe + ((s.arrival - s.toe) * i) / s.steps,
        v = s.toe + ((s.arrival - s.toe) * (i + 1)) / s.steps;
      const y = s.ground + ((s.top - s.ground) * (i + 1)) / s.steps;
      box(
        out,
        'tread',
        s.center - s.half,
        s.center + s.half,
        s.ground - 0.178,
        y,
        Math.min(u, v),
        Math.max(u, v),
        stones[(i + 1) % stones.length],
      );
    }
  for (const {
    position: [u, v],
  } of joints) {
    const s = Math.sign(u);
    const rim = [
      [u, v],
      [s * 4.971, v + 0.142],
      [s * 3.647, v + 0.148],
      [s * 3.647, v - 0.156],
      [s * 4.968, v - 0.149],
    ];
    const H = 2.17;
    const at = ([x, z], y) => [x, y, z];
    for (let i = 0; i < rim.length; i++) {
      const p = rim[i],
        q = rim[(i + 1) % rim.length],
        n = [s * (q[1] - p[1]), 0, s * (p[0] - q[0])];
      face(
        out,
        'stone',
        [at(p, 0.03), at(q, 0.03), at(q, H - 0.085), at(p, H - 0.083)],
        stones[(i + 2) % stones.length],
        n,
      );
      face(
        out,
        'roof',
        [at(p, H - 0.083), at(q, H - 0.085), at(q, H), at(p, H)],
        tiles[(i + 2) % tiles.length],
        n,
      );
    }
    for (let i = 1; i < rim.length - 1; i++)
      face(out, 'roof', [at(rim[0], H), at(rim[i], H), at(rim[i + 1], H)], tiles[1], [0, 1, 0]);
  }
  if (level === 0) return;
  const count = level === 1 ? 15 : 24;
  for (const side of [-1, 1])
    for (let j = 0; j < (level > 1 ? 6 : 3); j++)
      for (let i = 0; i < count; i++) {
        const z = side > 0 ? pad.front + 0.004 : pad.back - 0.004;
        const a = -pad.half + (2 * pad.half * i) / count + 0.015,
          b = -pad.half + (2 * pad.half * (i + 1)) / count - 0.017;
        const h = pad.top - 0.105 - 0.23 * j + (i % 4) * 0.008,
          p = h - 0.202 - (i % 3) * 0.01;
        const width = b - a,
          c = (a + b) * 0.5;
        const poly = [
          [a + width * 0.17, p + 0.017, z],
          [b - width * 0.18, p, z],
          [b, h - 0.053, z],
          [b - width * 0.13, h, z],
          [a + width * 0.13, h - 0.009, z],
          [a, p + 0.05, z],
        ];
        const tint = stones[(i + 2 * j) % stones.length];
        if (level === 1) {
          face(out, 'stone', [poly[0], poly[1], poly[3], poly[4]], tint, [0, 0, side]);
          continue;
        }
        for (const [q, f] of poly.entries())
          face(
            out,
            'stone',
            [
              [c, (h + p) * 0.5, z + side * (level > 1 ? 0.019 : 0.008)],
              f,
              poly[(q + 1) % poly.length],
            ],
            tint,
            [0, 0, side],
          );
      }
}

function taegeuk(out, center, level) {
  const radius = 0.503,
    y = 1.669,
    v = frame.front - 0.102;
  const positions = level === 0 ? 12 : level === 1 ? 24 : 48;
  const curve = (angle) => {
    const w = Math.cos(angle),
      h = Math.sin(angle);
    const q = Math.sqrt(Math.max(0, 0.25 - Math.pow(Math.abs(w) - 0.5, 2)));
    return {
      u: center + radius * w,
      top: y + radius * h,
      split: y + radius * (w < 0 ? -q : q),
      bottom: y - radius * h,
    };
  };
  for (let i = 0; i < positions; i++) {
    const a = curve((Math.PI * i) / positions),
      b = curve((Math.PI * (i + 1)) / positions);
    const A = [a.u, a.split, v],
      B = [b.u, b.split, v],
      C = [b.u, b.top, v],
      D = [a.u, a.top, v];
    const E = [a.u, a.bottom, v],
      F = [b.u, b.bottom, v];
    face(
      out,
      'accent',
      i === 0 ? [A, B, C] : i === positions - 1 ? [A, B, D] : [A, B, C, D],
      taeOrange,
      [0, 0, 1],
    );
    face(
      out,
      'accent',
      i === 0 ? [A, F, B] : i === positions - 1 ? [E, A, B] : [A, E, F, B],
      taeBlue,
      [0, 0, 1],
    );
  }
}

function doorPair(out, { left, right }, level) {
  const v = frame.front - 0.109,
    mid = (left + right) * 0.5;
  for (const [a, b] of [
    [left, mid - 0.017],
    [mid + 0.017, right],
  ]) {
    box(out, 'plank', a, b, pad.top + 0.025, frame.lowerHead - 0.109, v - 0.153, v, doorTone, true);
    if (level > 0)
      for (let i = 1; i < 5; i++) {
        const u = a + ((b - a) * i) / 5;
        face(
          out,
          'plank',
          [
            [u, pad.top + 0.045, v + 0.001],
            [u + 0.014, pad.top + 0.045, v + 0.001],
            [u + 0.014, frame.lowerHead - 0.128, v + 0.001],
            [u, frame.lowerHead - 0.128, v + 0.001],
          ],
          russetDeep,
          [0, 0, 1],
        );
      }
  }
  box(
    out,
    'plank',
    mid - 0.017,
    mid + 0.017,
    pad.top + 0.025,
    frame.lowerHead - 0.109,
    v - 0.15,
    v + 0.004,
    russetDeep,
    true,
  );
  taegeuk(out, mid, level);
  if (level === 0) return;
  const nail = (u, y, r) => {
    for (let j = 0; j < 7; j++) {
      const P = (i) => [
        u + r * Math.cos((i * Math.PI * 2) / 7),
        y + r * Math.sin((i * Math.PI * 2) / 7),
        v + 0.009,
      ];
      face(out, 'accent', [[u, y, v + 0.009], P(j), P(j + 1)], dark, [0, 0, 1]);
    }
  };
  nail(mid - 0.085, 1.667, 0.035);
  nail(mid + 0.092, 1.669, 0.034);
  const fasteners = level === 1 ? 4 : 10;
  for (const y of [1.252, 2.578])
    for (let i = 0; i < fasteners; i++)
      nail(left + 0.095 + ((right - left - 0.19) * i) / (fasteners - 1), y, 0.014);
}

function lowerPortals(out, level) {
  const { x, front, back, lowerHead } = frame;
  for (const p of portals) if (!p.open) doorPair(out, p, level);
  for (const [i, u] of x.entries())
    for (const v of [front, back]) {
      if (level > 0)
        box(
          out,
          'tread',
          u - 0.172,
          u + 0.173,
          pad.top - 0.043,
          pad.top + 0.083,
          v - 0.183,
          v + 0.181,
          stones[i % stones.length],
          true,
        );
      box(
        out,
        'post',
        u - 0.119,
        u + 0.12,
        pad.top + 0.051,
        lowerHead + 0.108,
        v - 0.127,
        v + 0.126,
        wood[i % wood.length],
        true,
      );
      if (level > 0)
        box(
          out,
          'timber',
          u - 0.214,
          u + 0.218,
          lowerHead - 0.135,
          lowerHead + 0.048,
          v - 0.163,
          v + 0.166,
          russetDeep,
          true,
        );
    }
  for (const u of [x[0], x.at(-1)]) {
    box(
      out,
      'plank',
      u - 0.079,
      u + 0.079,
      pad.top + 0.026,
      lowerHead - 0.046,
      back + 0.062,
      front - 0.108,
      doorTone,
      true,
    );
  }
  box(
    out,
    'timber',
    -deck.half,
    deck.half,
    deck.bottom,
    deck.top,
    deck.back,
    deck.front,
    wood[0],
    true,
  );
  if (level === 0) return;
  for (const p of portals)
    for (const edge of [p.left, p.right]) {
      box(
        out,
        'post',
        edge - 0.027,
        edge + 0.032,
        pad.top + 0.015,
        lowerHead - 0.121,
        front - 0.233,
        front - 0.013,
        russetDeep,
        true,
      );
    }
  for (const v of [front, back]) {
    box(
      out,
      'timber',
      x[0] - 0.211,
      x.at(-1) + 0.214,
      lowerHead - 0.138,
      deck.bottom + 0.146,
      v - 0.156,
      v + 0.153,
      russetDeep,
      true,
    );
  }
  for (const u of x)
    box(
      out,
      'timber',
      u - 0.139,
      u + 0.14,
      lowerHead - 0.129,
      deck.bottom + 0.078,
      back - 0.196,
      front + 0.187,
      wood[1],
      true,
    );
  if (level > 1)
    for (let i = 0; i < 27; i++) {
      const u = -3.63 + i * 0.281;
      box(
        out,
        'timber',
        u - 0.036,
        u + 0.038,
        deck.bottom - 0.074,
        deck.bottom + 0.003,
        deck.back + 0.093,
        deck.front - 0.058,
        wood[i % wood.length],
        true,
      );
    }
}

function paintedBand(out, a, b, z, level) {
  const center = (a + b) * 0.5;
  const boxY = 5.253;
  box(out, 'timber', a, b, boxY, boxY + 0.263, z - 0.08, z + 0.03, muted, true);
  box(
    out,
    'timber',
    a + 0.015,
    b - 0.015,
    boxY + 0.033,
    boxY + 0.061,
    z + 0.025,
    z + 0.047,
    ochre,
    true,
  );
  box(
    out,
    'timber',
    a + 0.018,
    b - 0.018,
    boxY + 0.213,
    boxY + 0.233,
    z + 0.03,
    z + 0.048,
    aged,
    true,
  );
  if (level === 0) return;
  const pos = [a + 0.228, a + 0.445, b - 0.446, b - 0.224];
  const bands = [ochre, redOchre, teal, darkGreen];
  for (const [j, u] of pos.entries()) {
    const y = boxY + 0.123,
      p = z + 0.049;
    face(
      out,
      'accent',
      [
        [u - 0.086, y + 0.052, p],
        [u - 0.017, y - 0.058, p],
        [u + 0.085, y + 0.065, p],
        [u + 0.015, y + 0.1, p],
      ],
      bands[j % bands.length],
      [0, 0, 1],
    );
    if (level > 1) {
      face(
        out,
        'accent',
        [
          [u - 0.063, y + 0.042, p + 0.003],
          [u - 0.015, y - 0.033, p + 0.003],
          [u + 0.065, y + 0.065, p + 0.003],
          [u + 0.016, y + 0.078, p + 0.003],
        ],
        darkGreen,
        [0, 0, 1],
      );
      face(
        out,
        'accent',
        [
          [u - 0.036, y + 0.041, p + 0.004],
          [u, y - 0.001, p + 0.004],
          [u + 0.043, y + 0.059, p + 0.004],
          [u + 0.013, y + 0.071, p + 0.004],
        ],
        bands[(j + 2) % bands.length],
        [0, 0, 1],
      );
    }
  }
  const y = boxY + 0.133;
  face(
    out,
    'accent',
    [
      [center - 0.278, y - 0.047, z + 0.032],
      [center + 0.279, y - 0.047, z + 0.032],
      [center + 0.279, y + 0.058, z + 0.032],
      [center - 0.278, y + 0.058, z + 0.032],
    ],
    teal,
    [0, 0, 1],
  );
}

function paintedBrackets(out) {
  const v = frame.front + 0.186;
  for (const u of frame.x) {
    const points = [
      [-0.444, 5.524],
      [-0.362, 5.401],
      [-0.198, 5.351],
      [-0.111, 5.208],
      [0.109, 5.208],
      [0.196, 5.351],
      [0.364, 5.402],
      [0.447, 5.523],
    ];
    const xy = ([x, y], delta = 0) => [u + x, y, v + delta];
    for (const [i, a] of points.slice(0, -1).entries())
      face(
        out,
        'timber',
        [[u, 5.482, v], xy(a), xy(points[i + 1])],
        i % 4 ? green : darkGreen,
        [0, 0, 1],
      );
    for (const side of [-1, 1]) {
      const stroke = [
        [side * 0.07, 5.258],
        [side * 0.128, 5.334],
        [side * 0.199, 5.39],
        [side * 0.291, 5.421],
        [side * 0.388, 5.496],
      ];
      for (const [i, a] of stroke.slice(0, -1).entries()) {
        const b = stroke[i + 1];
        const lower = ([x, y]) => [x, y - 0.021];
        const upper = ([x, y]) => [x, y + 0.019];
        face(
          out,
          'accent',
          [xy(lower(a), 0.004), xy(lower(b), 0.004), xy(upper(b), 0.004), xy(upper(a), 0.004)],
          i === 1 ? redOchre : ochre,
          [0, 0, 1],
        );
      }
      const petal = (j, r) => [
        u + side * 0.231 + r * Math.cos((j * Math.PI) / 5),
        5.444 + r * Math.sin((j * Math.PI) / 5),
        v + 0.006,
      ];
      for (let j = 0; j < 10; j++) {
        face(
          out,
          'accent',
          [[u + side * 0.231, 5.444, v + 0.006], petal(j, 0.037), petal(j + 1, 0.037)],
          j % 2 ? redOchre : ochre,
          [0, 0, 1],
        );
      }
    }
    face(
      out,
      'accent',
      [
        [u - 0.027, 5.251, v + 0.005],
        [u + 0.027, 5.251, v + 0.005],
        [u + 0.029, 5.508, v + 0.005],
        [u - 0.028, 5.508, v + 0.005],
      ],
      teal,
      [0, 0, 1],
    );
  }
}

function gallery(out, level) {
  const { x, front, back, upperHead: h } = frame;
  const { top } = deck;
  for (const [i, u] of x.entries())
    for (const v of [front, back]) {
      box(
        out,
        'post',
        u - 0.106,
        u + 0.106,
        top,
        h,
        v - 0.105,
        v + 0.108,
        wood[(i + 1) % wood.length],
        true,
      );
      box(
        out,
        'timber',
        u - 0.163,
        u + 0.162,
        h - 0.172,
        h + 0.097,
        v - 0.141,
        v + 0.142,
        green,
        true,
      );
      if (level > 0)
        for (let j = 0; j < 3; j++) {
          const q = h - 0.176 + j * 0.087;
          box(
            out,
            'timber',
            u - 0.183 - j * 0.064,
            u + 0.182 + j * 0.062,
            q,
            q + 0.062,
            v - 0.133 - j * 0.031,
            v + 0.135 + j * 0.031,
            j % 2 ? teal : green,
            true,
          );
        }
    }
  for (const v of [front, back]) {
    box(
      out,
      'timber',
      x[0] - 0.365,
      x.at(-1) + 0.378,
      h - 0.204,
      h + 0.153,
      v - 0.128,
      v + 0.136,
      muted,
      true,
    );
    box(out, 'timber', -4.036, 4.047, h + 0.139, h + 0.267, v - 0.168, v + 0.176, aged, true);
    box(
      out,
      'timber',
      -4.112,
      4.116,
      top + 0.692,
      top + 0.771,
      v - 0.131,
      v + 0.131,
      wood[0],
      true,
    );
  }
  for (const u of [x[0], x.at(-1)]) {
    box(
      out,
      'timber',
      u - 0.131,
      u + 0.13,
      h - 0.207,
      h + 0.121,
      back - 0.21,
      front + 0.21,
      green,
      true,
    );
    box(
      out,
      'timber',
      u - 0.135,
      u + 0.135,
      top + 0.692,
      top + 0.771,
      back - 0.136,
      front + 0.132,
      wood[1],
      true,
    );
  }
  for (const [i, u] of x.slice(0, -1).entries())
    paintedBand(out, u + 0.158, x[i + 1] - 0.164, front + 0.145, level);
  if (level > 1) paintedBrackets(out);
  const railFront = deck.front - 0.112,
    railBack = deck.back + 0.119,
    left = -4.031,
    right = 4.035;
  const rail = (u, z, a, b) => {
    const at = (u, v, y, h) =>
      box(out, 'timber', u - 0.029, u + 0.029, y, h, v - 0.041, v + 0.041, wood[2], true);
    const length = Math.hypot(a - u, b - z),
      n = Math.max(2, Math.round(length / (level > 1 ? 0.414 : 0.573)));
    for (const y of [top + 0.135, top + 0.463, top + 0.827]) {
      box(
        out,
        'timber',
        Math.min(u, a) - 0.031,
        Math.max(u, a) + 0.031,
        y,
        y + 0.059,
        Math.min(z, b) - 0.035,
        Math.max(z, b) + 0.035,
        wood[0],
        true,
      );
    }
    for (let i = 0; i <= n; i++) {
      const U = u + ((a - u) * i) / n,
        V = z + ((b - z) * i) / n;
      at(U, V, top + 0.079, top + 0.868);
      if (level > 1 && z === railFront && b === railFront) {
        const h = top + 0.786,
          v = V + 0.044;
        face(
          out,
          'accent',
          [
            [U - 0.041, h, v],
            [U + 0.043, h, v],
            [U + 0.038, h + 0.059, v],
            [U - 0.042, h + 0.059, v],
          ],
          teal,
          [0, 0, 1],
        );
      }
    }
  };
  rail(left, railFront, right, railFront);
  rail(left, railBack, right, railBack);
  rail(left, railBack, left, railFront);
  rail(right, railBack, right, railFront);
  box(out, 'timber', -3.86, 3.861, h + 0.076, h + 0.171, back, front, darkGreen, true);
  if (level > 1)
    for (let j = 0; j < 28; j++) {
      const x = -3.79 + j * 0.278;
      box(
        out,
        'timber',
        x - 0.027,
        x + 0.026,
        h + 0.028,
        h + 0.077,
        back + 0.037,
        front - 0.05,
        green,
        true,
      );
    }
}

function distantGallery(out) {
  const { x, front, back, upperHead: h } = frame,
    Y = deck.top;
  for (const u of x)
    for (const v of [front, back])
      box(out, 'post', u - 0.106, u + 0.106, Y, h, v - 0.105, v + 0.108, wood[0], true);
  for (const v of [front, back]) {
    box(out, 'timber', -4.081, 4.084, h - 0.241, h + 0.201, v - 0.124, v + 0.133, muted, true);
    const z = v > 0 ? deck.front - 0.111 : deck.back + 0.119;
    for (const y of [Y + 0.139, Y + 0.825])
      box(out, 'timber', -4.055, 4.056, y, y + 0.066, z - 0.041, z + 0.044, wood[1], true);
    for (let i = 0; i < 9; i++) {
      const u = -4.017 + i * 1.004;
      box(
        out,
        'timber',
        u - 0.03,
        u + 0.03,
        Y + 0.081,
        Y + 0.855,
        z - 0.034,
        z + 0.036,
        wood[2],
        true,
      );
    }
  }
  for (const u of [-4.021, 4.021])
    box(
      out,
      'timber',
      u - 0.035,
      u + 0.035,
      Y + 0.825,
      Y + 0.892,
      deck.back + 0.113,
      deck.front - 0.087,
      wood[1],
      true,
    );
}
// The historic water-and-moon nameplate reads 水月樓 from right to left.
const signs = [
  [
    [
      [0.13, 0.28],
      [0.47, 0.28],
    ],
    [
      [0.31, 0.09],
      [0.3, 0.95],
    ],
    [
      [0.28, 0.42],
      [0.1, 0.73],
    ],
    [
      [0.32, 0.41],
      [0.44, 0.64],
    ],
    [
      [0.68, 0.07],
      [0.66, 0.55],
    ],
    [
      [0.5, 0.18],
      [0.93, 0.18],
    ],
    [
      [0.5, 0.32],
      [0.91, 0.32],
    ],
    [
      [0.54, 0.43],
      [0.89, 0.43],
      [0.87, 0.6],
      [0.52, 0.59],
    ],
    [
      [0.48, 0.71],
      [0.94, 0.71],
    ],
    [
      [0.71, 0.66],
      [0.6, 0.83],
      [0.48, 0.91],
    ],
    [
      [0.62, 0.78],
      [0.85, 0.91],
    ],
  ],
  [
    [
      [0.31, 0.13],
      [0.72, 0.13],
      [0.71, 0.89],
      [0.61, 0.93],
      [0.52, 0.88],
    ],
    [
      [0.31, 0.14],
      [0.31, 0.59],
      [0.23, 0.82],
      [0.15, 0.94],
    ],
    [
      [0.33, 0.37],
      [0.69, 0.37],
    ],
    [
      [0.33, 0.58],
      [0.69, 0.58],
    ],
  ],
  [
    [
      [0.52, 0.12],
      [0.52, 0.88],
      [0.41, 0.96],
      [0.3, 0.9],
    ],
    [
      [0.09, 0.39],
      [0.37, 0.37],
      [0.29, 0.57],
      [0.16, 0.76],
      [0.06, 0.83],
    ],
    [
      [0.66, 0.32],
      [0.85, 0.21],
    ],
    [
      [0.62, 0.35],
      [0.69, 0.6],
      [0.92, 0.83],
    ],
  ],
];
function plaque(out, level) {
  const z = frame.front + 0.252,
    y = 5.203,
    h = 5.589;
  box(out, 'timber', -0.709, 0.709, y, h, z - 0.063, z + 0.003, aged, true);
  box(out, 'accent', -0.687, 0.687, y + 0.014, h - 0.014, z + 0.001, z + 0.008, dark, true);
  if (level === 0) return;
  for (const [i, glyph] of signs.entries())
    for (const row of glyph)
      for (const [j, [x, v]] of row.slice(0, -1).entries()) {
        const [a, b] = row[j + 1],
          u = -0.605 + i * 0.421;
        const p = [u + x * 0.366, h - 0.043 - v * 0.294, z + 0.013],
          q = [u + a * 0.367, h - 0.043 - b * 0.294, z + 0.013];
        const dx = q[0] - p[0],
          dy = q[1] - p[1],
          f = 0.012 / Math.hypot(dx, dy);
        const shift = ([x, y, z], s) => [x - s * f * dy, y + s * f * dx, z];
        face(
          out,
          'accent',
          [shift(p, -1), shift(q, -1), shift(q, 1), shift(p, 1)],
          letter,
          [0, 0, 1],
        );
      }
}
function canopy(out, level) {
  const { length, depth, hip, eaves, ridge, endLift } = roof;
  const knee = 0.61;
  const curve = (t) => t * (0.35 + 0.65 * t);
  const edge = (u, t) => [
    u * (length - hip * Math.min(1, t / knee)),
    eaves + (ridge - eaves) * curve(t) + endLift * Math.pow(Math.abs(u), 5) * (1 - 0.62 * t),
    depth * (1 - t),
  ];
  const T = (u, t, s, h = 0) => {
    const [x, y, z] = edge(u, t);
    return [x, y + h, s * z];
  };
  const ss = level === 0 ? [0, 0.278, knee, 1] : [0, 0.119, 0.244, 0.408, knee, 0.748, 0.884, 1];
  const uu =
    level === 0
      ? [-1, -0.517, 0, 0.517, 1]
      : [-1, -0.82, -0.64, -0.42, -0.21, 0, 0.21, 0.42, 0.64, 0.82, 1];
  function ribRows(n) {
    return [
      ...Array.from({ length: n }, (_, i) => [
        [-1 + (2 * i) / n, 0],
        [-1 + (2 * (i + 0.49)) / n, 0.035],
        [-1 + (2 * (i + 0.73)) / n, 0.008],
      ]).flat(),
      [1, 0],
    ];
  }
  const n = level === 0 ? 0 : level === 1 ? 15 : level === 2 ? 37 : 44;
  const longRows = n ? ribRows(n) : uu.map((u) => [u, 0]);
  const shortRows =
    level > 1
      ? ribRows(level === 2 ? 17 : 21)
      : [
          [-1, 0],
          [1, 0],
        ];
  const ts = level === 1 ? [0, 0.244, knee, 1] : ss;
  const horizontal = ([x, , z]) => [x, Math.abs(z) * 1.122];
  const across = ([x, , z]) => [z, (length - Math.abs(x)) * 1.211];
  for (const s of [-1, 1]) {
    const E = ([u, d], t) => T(u, t, s, d * (1 - 0.82 * t));
    for (const [j, t] of ts.slice(0, -1).entries()) {
      const k = ts[j + 1];
      for (const [i, u] of longRows.slice(0, -1).entries()) {
        const w = longRows[i + 1];
        face(
          out,
          'roof',
          [E(u, t), E(w, t), E(w, k), E(u, k)],
          tiles[(Math.floor(i / 3) + j) % tiles.length],
          [0, 1, 0],
          horizontal,
        );
      }
      const pa = T(s, t, -1),
        pb = T(s, t, 1),
        pc = T(s, k, 1);
      if (k <= knee) {
        function H([v, d], t) {
          const [x, y, z] = T(s, t, 1);
          return [x, y + d * 0.9 * (1 - t / knee), v * z];
        }
        for (const [i, v] of shortRows.slice(0, -1).entries()) {
          const w = shortRows[i + 1];
          face(
            out,
            'roof',
            [H(v, t), H(w, t), H(w, k), H(v, k)],
            tiles[(Math.floor(i / 3) + j) % tiles.length],
            [s, 1, 0],
            across,
          );
        }
      } else {
        face(out, 'plank', k < 1 ? [pa, pb, pc, T(s, k, -1)] : [pa, pb, pc], boards[0], [s, 0, 0]);
      }
    }
    for (const [i, u] of longRows.slice(0, -1).entries()) {
      const w = longRows[i + 1],
        a = T(u[0], 0, s, -0.073),
        b = T(w[0], 0, s, -0.073);
      face(out, 'roof', [E(u, 0), E(w, 0), b, a], tiles[Math.floor(i / 3) % tiles.length], [
        0,
        0,
        s,
      ]);
      face(
        out,
        'timber',
        [a, b, [w[0] * 3.861, 5.619, s * 1.931], [u[0] * 3.861, 5.619, s * 1.931]],
        darkGreen,
        [0, -1, 0],
      );
    }
    for (const [i, u] of uu.slice(0, -1).entries()) {
      const w = uu[i + 1];
      face(
        out,
        'roof',
        [T(u, 0.92, s, -0.015), T(w, 0.92, s, -0.015), T(w, 1, s, 0.092), T(u, 1, s, 0.092)],
        tiles[(i + 2) % tiles.length],
        [0, 1, 0],
        horizontal,
      );
    }
    for (const [i, [u, d]] of shortRows.slice(0, -1).entries()) {
      const [q, m] = shortRows[i + 1],
        [x, y, z] = T(s, 0, 1);
      face(
        out,
        'roof',
        [
          [x, y + d * 0.9, u * z],
          [x, y + m * 0.9, q * z],
          [x, y - 0.073, q * z],
          [x, y - 0.073, u * z],
        ],
        tiles[1],
        [s, 0, 0],
      );
      face(
        out,
        'timber',
        [
          [x, y - 0.073, u * z],
          [x, y - 0.073, q * z],
          [s * 3.861, 5.619, q * 1.931],
          [s * 3.861, 5.619, u * 1.931],
        ],
        darkGreen,
        [0, -1, 0],
      );
    }
    face(out, 'cap', [T(s, 0.92, -1, -0.015), T(s, 0.92, 1, -0.015), T(s, 1, 1, 0.092)], caps[1], [
      s,
      0,
      0,
    ]);
    if (level < 1) continue;
    for (let i = 0; i < n; i++) {
      const u = -1 + (2 * (i + 0.49)) / n;
      const [x, y, z] = T(u, 0, s);
      const r = level === 1 ? 0.059 : 0.057,
        nSides = level === 1 ? 5 : level === 2 ? 7 : 9;
      const Q = (q, r, h, v) => [x + r * Math.cos(q), y + h + r * Math.sin(q), z + s * v];
      for (let k = 0; k < nSides; k++) {
        const a = (2 * Math.PI * k) / nSides,
          b = (2 * Math.PI * (k + 1)) / nSides;
        face(
          out,
          'cap',
          [[x, y - 0.014, z + s * 0.008], Q(a, r, -0.014, 0.008), Q(b, r, -0.014, 0.008)],
          caps[i % caps.length],
          [0, 0, s],
        );
      }
      if (i % 2 === 0) {
        const h = -0.111,
          v = -0.066;
        for (let k = 0; k < nSides; k++) {
          const a = (2 * Math.PI * k) / nSides,
            b = (2 * Math.PI * (k + 1)) / nSides;
          face(
            out,
            'timber',
            [[x, y + h, z + s * v], Q(a, 0.055, h, v), Q(b, 0.055, h, v)],
            i % 4 === 0 ? ochre : sage,
            [0, 0, s],
          );
          if (level > 1) {
            face(
              out,
              'timber',
              [
                Q(a, 0.055, h, v),
                Q(b, 0.055, h, v),
                Q(b, 0.05, h - 0.068, v - 0.257),
                Q(a, 0.05, h - 0.068, v - 0.257),
              ],
              i % 4 === 0 ? muted : green,
              [0, -1, 0],
            );
          }
        }
      }
    }
    if (level > 1) {
      for (let i = 1; i < n; i++) {
        const u = -1 + (2 * i) / n,
          [x, y, z] = T(u, 0, s);
        const rate = 0.052 + (i % 2) * 0.009,
          h = y - 0.119,
          v = z - s * 0.0675;
        const tip = (k) => [
          x + rate * Math.cos((k * Math.PI) / 4),
          h + rate * Math.sin((k * Math.PI) / 4),
          v,
        ];
        for (let k = 0; k < 8; k++)
          face(out, 'accent', [[x, h, v], tip(k), tip(k + 1)], k % 2 === 0 ? ochre : redOchre, [
            0,
            0,
            s,
          ]);
      }
      for (let i = 1; i < shortRows.length; i += 3) {
        const u = shortRows[i][0];
        const [x, y, z0] = T(s, 0, 1, -0.019),
          z = u * z0,
          r = 0.047;
        const C = (q) => [x + s * 0.007, y + r * Math.sin(q), z + r * Math.cos(q)];
        for (let j = 0; j < 8; j++)
          face(
            out,
            'cap',
            [[x + s * 0.007, y, z], C((j * Math.PI) / 4), C(((j + 1) * Math.PI) / 4)],
            caps[i % caps.length],
            [s, 0, 0],
          );
      }
      for (const [i, t] of [knee, 0.649, 0.7, 0.756, 0.809, 0.86, 0.91, 0.954].entries()) {
        const q = T(s, t, 1, 0.006),
          r = T(s, Math.min(0.998, t + 0.013), 1, 0.007);
        face(
          out,
          'timber',
          [
            [q[0] + s * 0.003, q[1] - 0.016, -q[2]],
            [q[0] + s * 0.003, q[1] - 0.016, q[2]],
            [r[0] + s * 0.003, r[1] + 0.011, r[2]],
            [r[0] + s * 0.003, r[1] + 0.011, -r[2]],
          ],
          i % 4 === 0 ? ochre : sage,
          [s, 0, 0],
        );
      }
    }
  }
}

function build(out, level) {
  stoneApproach(out, level);
  lowerPortals(out, level);
  if (level === 0) distantGallery(out);
  else gallery(out, level);
  plaque(out, level);
  canopy(out, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
