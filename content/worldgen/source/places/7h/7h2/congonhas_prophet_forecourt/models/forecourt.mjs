import {
  facade,
  fan,
  fbox,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './forecourt-fit.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  soapstone: { slot: 'trim', graph: 'stone_granite', roughness: 0.97 },
  coping: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.96 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.97 },
  paving: { slot: 'wall', graph: 'stone_granite', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.9 },
};

const ivory = rgb('ddd7c1');
const warmStone = rgb('adab98');
const wornStone = rgb('8a8878');
const paving = rgb('b7b2a0');
const metal = rgb('455752');
const { east, south, statues } = fit;
const bend = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const point = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const plan = ([x, z]) => [east[0] * x + south[0] * z, east[1] * x + south[1] * z];
const unit = (v) => {
  const length = Math.hypot(...v);
  return v.map((n) => n / length);
};
const cross = ([ax, ay, az], [bx, by, bz]) => [
  ay * bz - az * by,
  az * bx - ax * bz,
  ax * by - ay * bx,
];

const tiers = [
  { sides: 3, fold: 1, curving: 1, eyes: false, detail: false, fingers: 0 },
  { sides: 4, fold: 2, curving: 2, eyes: false, detail: false, fingers: 0 },
  { sides: 7, fold: 4, curving: 4, eyes: true, detail: false, fingers: 1 },
  { sides: 15, fold: 6, curving: 12, eyes: true, detail: true, fingers: 3 },
];

function curvedQuad(out, slot, a, b, c, d, tint) {
  for (const [start, next, end] of [
    [a, b, c],
    [a, c, d],
  ]) {
    const ab = next.map((n, i) => n - start[i]);
    const ac = end.map((n, i) => n - start[i]);
    if (Math.hypot(...cross(ab, ac)) > 1e-8) tri(out, slot, start, next, end, tint);
  }
}

function slab(out, loop, bottom, top, floor = 'paving', edge = 'wall', tint = paving) {
  const pts = loop.map(([x, z]) => point(x, top, z));
  const under = loop.map(([x, z]) => point(x, bottom, z));
  const area = loop.reduce(
    (a, [x, z], i) => a + x * loop[(i + 1) % loop.length][1] - z * loop[(i + 1) % loop.length][0],
    0,
  );
  if (area > 0) {
    pts.reverse();
    under.reverse();
  }
  fan(out, floor, pts, tint);
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    curvedQuad(out, edge, under[j], pts[j], pts[i], under[i], edge === 'wall' ? ivory : wornStone);
  }
}

function deck(out, x0, x1, z0, z1, top, base, floor = 'paving', edge = 'wall', tint = paving) {
  slab(
    out,
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    base,
    top,
    floor,
    edge,
    tint,
  );
}

function rail(out, path, width, toe, slot, tint) {
  const rings = path.map(([x, y, z], i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const [tx, tz] = unit([b[0] - a[0], b[2] - a[2]]);
    const dx = -tz * width * 0.5,
      dz = tx * width * 0.5;
    const base = typeof toe === 'function' ? toe(y) : toe;
    return [
      point(x - dx, y, z - dz),
      point(x + dx, y, z + dz),
      point(x + dx, base, z + dz),
      point(x - dx, base, z - dz),
    ];
  });
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i];
    for (let side = 0; side < 4; side++) {
      const j = (side + 1) % 4;
      curvedQuad(out, slot, a[j], b[j], b[side], a[side], tint);
    }
  }
  curvedQuad(out, slot, ...rings[0], tint);
  curvedQuad(out, slot, ...rings.at(-1).slice().reverse(), tint);
}

function traced(nodes, amount) {
  const result = [];
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      prev = nodes[Math.max(0, i - 2)],
      next = nodes[Math.min(nodes.length - 1, i + 1)];
    for (let j = 0; j < amount; j++) {
      const t = j / amount,
        t2 = t * t,
        t3 = t2 * t;
      result.push(
        a.map((n, k) => {
          if (k === 1) return n + (b[k] - n) * t;
          const p = (b[k] - prev[k]) * 0.39,
            q = (next[k] - n) * 0.39;
          return (
            (2 * t3 - 3 * t2 + 1) * n +
            (t3 - 2 * t2 + t) * p +
            (-2 * t3 + 3 * t2) * b[k] +
            (t3 - t2) * q
          );
        }),
      );
    }
  }
  result.push(nodes.at(-1));
  return result;
}

function masonry(out, tier) {
  deck(out, -10.25, 9.72, 5.49, 9.56, -0.022, -4.2);
  // The central stair remains open between the two curved, high stone side wings.
  deck(out, -2.14, 2.25, -3.87, -1.92, -2.01, -4.55);
  deck(out, -2.08, 2.14, -1.92, 1.13, -1.93, -4.55);
  deck(out, -2.08, 2.14, 1.13, 2.01, -1.9, -4.55);
  const lowerCount = 6;
  for (let j = 0; j < lowerCount; j++) {
    const z = -6.16 + j * 0.385;
    const half = 2.54 - j * 0.079;
    slab(
      out,
      [
        [-half, z + 0.12],
        [-half * 0.63, z],
        [half * 0.6, z],
        [half, z + 0.12],
        [half - 0.09, z + 0.385],
        [-half + 0.09, z + 0.385],
      ],
      -4.35,
      -3.03 + (j + 1) * 0.167,
      'paving',
      'coping',
      j % 2 === 0 ? paving : warmStone,
    );
  }
  for (let i = 0; i < 9; i++) {
    const z = 2.0 + i * 0.388;
    const shift = (-0.44 * (i + 1)) / 9;
    deck(
      out,
      -2.13 + shift,
      2.19 + shift,
      z,
      z + 0.388,
      -1.9 + (i + 1) * 0.209,
      -4.1,
      'paving',
      'coping',
      paving,
    );
  }
  const byName = new Map(statues.map((s) => [s.key, s]));
  const anchor = (name) => {
    const { position, coping: y } = byName.get(name);
    return [position[0], y, position[1]];
  };
  const wings = [
    {
      edge: ['amos', 'obadiah', 'baruch', 'isaiah'],
      rear: ['jonah', 'daniel'],
      sign: 1,
      side: 12.27,
    },
    {
      edge: ['nahum', 'habakkuk', 'ezekiel', 'jeremiah'],
      rear: ['joel', 'hosea'],
      sign: -1,
      side: 11.91,
    },
  ];
  for (const { edge, rear, sign, side } of wings) {
    const [outer, raised, middle, entry] = edge.map(anchor);
    const [wing, inner] = rear.map(anchor);
    const silhouette = traced(
      [
        [sign * side, -0.49, 7.85],
        outer,
        [outer[0] - sign * 0.38, outer[1] + 0.12, raised[2] + 0.55],
        raised,
        [raised[0] - sign * 1.0, raised[1] + 0.03, raised[2] - 0.03],
        [middle[0] + sign * 1.45, middle[1] - 0.02, middle[2] - 0.4],
        middle,
        [entry[0] + sign * 0.55, entry[1] - 0.22, entry[2] + 0.31],
        entry,
      ],
      tier.curving,
    );
    rail(out, silhouette, 0.72, -5.68, 'wall', ivory);
    if (tier.sides === 3) {
      const edge = sign * (side - 0.51),
        inner = sign * 2.11;
      deck(out, Math.min(edge, inner), Math.max(edge, inner), 0.15, 5.54, -0.47, -4.52);
      continue;
    }
    rail(
      out,
      silhouette.map(([x, y, z]) => [x, y + 0.08, z]),
      0.84,
      (y) => y - 0.16,
      'coping',
      warmStone,
    );
    rail(
      out,
      silhouette.map(([x, , z]) => [x, -3.93, z]),
      0.76,
      -5.69,
      'coping',
      wornStone,
    );
    const x0 = Math.min(sign * 2.1, sign * (side - 0.51)),
      x1 = Math.max(sign * 2.1, sign * (side - 0.51));
    const raisedInside = Math.abs(raised[0]);
    const middleInside = Math.abs(middle[0]);
    deck(out, x0, x1, 0.15, 5.56, -0.47, -4.52);
    deck(
      out,
      Math.min(sign * (middleInside + 0.3), sign * (side - 0.91)),
      Math.max(sign * (middleInside + 0.3), sign * (side - 0.91)),
      -1.09,
      0.21,
      -0.47,
      -5.0,
    );
    slab(
      out,
      [
        [sign * (raisedInside - 0.4), -3.41],
        [sign * (raisedInside + 1.28), -3.32],
        [sign * (side - 1.04), -2.09],
        [sign * (side - 0.73), -0.99],
        [sign * (middleInside + 0.3), -0.99],
      ],
      -5.03,
      -0.47,
      'paving',
      'wall',
      paving,
    );
    const upper = traced(
      [inner, [sign * 3.1, 0.3, 4.03], [sign * 5.35, 0.35, 4.68], wing, [sign * 10.26, 0.23, 5.27]],
      tier.curving,
    );
    rail(out, upper, 0.48, (y) => y - 0.52, 'wall', ivory);
    rail(
      out,
      upper.map(([x, y, z]) => [x, y + 0.075, z]),
      0.58,
      (y) => y - 0.145,
      'coping',
      warmStone,
    );
    const inside = traced(
      [middle, [sign * 3.33, middle[1] - 0.1, 1.05], [sign * 2.72, entry[1] + 0.12, 2.57], inner],
      tier.curving,
    );
    rail(out, inside, 0.44, (y) => y - 0.73, 'wall', ivory);
    rail(
      out,
      inside.map(([x, y, z]) => [x, y + 0.075, z]),
      0.54,
      (y) => y - 0.145,
      'coping',
      warmStone,
    );
    for (let j = 0; j < 6; j++) {
      const lo = 2.19 + j * 0.34,
        hi = lo + 0.34;
      deck(
        out,
        Math.min(sign * lo, sign * hi),
        Math.max(sign * lo, sign * hi),
        0.4,
        2.14,
        -1.77 + j * 0.218,
        -3.8,
        'paving',
        'coping',
        j % 2 ? warmStone : paving,
      );
    }
  }
  if (!tier.eyes) return;
  // The low blue-green screens are beside the clear center approach.
  for (const side of [-1, 1]) {
    const a = side * 0.92,
      b = side * 1.78;
    const min = Math.min(a, b),
      max = Math.max(a, b),
      z = -4.17;
    const origin = plan([0, z]);
    const F = facade(origin, east);
    for (const y of [-1.94, -1.58, -1.25])
      fbox(out, 'iron', F, min, max, y, y + 0.023, -0.021, 0.021, metal);
    for (let i = 0; i <= 10; i++) {
      const x = min + ((max - min) * i) / 10;
      fbox(
        out,
        'iron',
        F,
        x - 0.012,
        x + 0.012,
        -2.01,
        -1.09 - (i % 2) * 0.05,
        -0.014,
        0.014,
        metal,
      );
    }
  }
  // Cut lines in the dressed stone are sparse and interrupted like the parvis flags.
  const court = facade(plan([0, 5.5]), east);
  for (let i = 0; i < 6; i++) {
    const z = 0.37 + i * 0.6;
    fbox(out, 'paving', court, -9.9, 9.36, -0.02, -0.015, z, z + 0.011, wornStone);
    for (let j = 0; j < 11; j++) {
      const x = -8.5 + j * 1.53 + (i % 2) * 0.58;
      fbox(out, 'paving', court, x, x + 0.008, -0.02, -0.015, z - 0.57, z, wornStone);
    }
  }
}

function rings(out, transform, profiles, sides, tint, warp = () => 0) {
  const layers = profiles.map(([cx, y, cz, rx, rz], k) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * i) / sides;
      const r = 1 + warp(t, k, y);
      return transform(cx + Math.cos(t) * rx * r, y, cz + Math.sin(t) * rz * r);
    }),
  );
  const cap = (profile) => transform(...profile.slice(0, 3));
  for (let k = 1; k < layers.length; k++) {
    const a = layers[k - 1],
      b = layers[k];
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      curvedQuad(out, 'soapstone', a[i], b[i], b[j], a[j], tint);
    }
  }
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    tri(out, 'soapstone', cap(profiles[0]), layers[0][i], layers[0][j], tint);
    tri(out, 'soapstone', cap(profiles.at(-1)), layers.at(-1)[j], layers.at(-1)[i], tint);
  }
}

function tube(out, transform, path, radii, sides, tint) {
  const anchors = path.map((p, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const along = unit(b.map((n, j) => n - a[j]));
    const normal = unit(cross(along, Math.abs(along[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
    const v = cross(along, normal);
    return Array.from({ length: sides }, (_, k) => {
      const t = (2 * Math.PI * k) / sides;
      return transform(
        ...p.map((n, j) => n + radii[i] * (Math.cos(t) * normal[j] + Math.sin(t) * v[j])),
      );
    });
  });
  for (let k = 1; k < anchors.length; k++) {
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      curvedQuad(
        out,
        'soapstone',
        anchors[k - 1][i],
        anchors[k - 1][j],
        anchors[k][j],
        anchors[k][i],
        tint,
      );
    }
  }
  anchors[0].reverse();
  fan(out, 'soapstone', anchors[0], tint);
  fan(out, 'soapstone', anchors.at(-1), tint);
}

function dressedStatue(out, figure, p) {
  const {
    position: [u, v],
    coping,
    bearing,
    height,
    cap,
    garment,
    lean,
    head,
    hands,
    scroll,
    object,
    beard,
    tone,
  } = figure;
  const tint = rgb(tone);
  const sashTint = tint.map((x) => x * 0.81);
  const shaded = tint.map((x) => x * 0.67);
  const lit = tint.map((x) => x * 1.13);
  const a = (bearing * Math.PI) / 180;
  const s = Math.sin(a),
    c = Math.cos(a);
  const base = coping + 0.16 + figure.plinth;
  const T = (x, y, z) =>
    point(u + height * (-c * x + s * z), base + height * y, v + height * (-s * x - c * z));
  const F = facade(plan([u, v]), plan([-c, -s]));
  for (const [w, y0, y1, d] of [
    [0.5, coping - 0.03, coping + 0.15, 0.4],
    [0.38, coping + 0.15, base - 0.055, 0.31],
    [0.46, base - 0.055, base, 0.37],
  ]) {
    if (y1 > y0)
      fbox(out, 'coping', F, -w * 0.5, w * 0.5, y0, y1, -d * 0.5, d * 0.5, warmStone, {
        bottom: true,
      });
  }
  const shift = (y) => lean[0] * (y - 0.12);
  const fold = (a, k) =>
    0.078 * Math.cos(a * p.fold + 0.77 * k) + 0.04 * Math.cos(3 * a - 0.54 * k);
  const headX = shift(0.87) + head[0];
  const headZ = head[1] + lean[1] * 0.7;
  const hem = garment === 'tunic' ? 0.31 : garment === 'split' ? 0.16 : 0.057;
  for (const k of [-1, 1]) {
    const ankle = k * 0.07;
    const stride = k * figure.stride;
    const end = k * -0.014 + stride;
    const leg = [
      [ankle, 0.022, stride - 0.003, 0.04, 0.055],
      [ankle + 0.013 * k, 0.047, stride + 0.029, 0.044, 0.09],
      [ankle, 0.078, stride, 0.034, 0.048],
      [ankle + shift(0.21), 0.2, end + 0.012, 0.045, 0.053],
      [ankle + shift(0.39), 0.4, lean[1] * 0.3, 0.062, 0.065],
    ];
    rings(out, T, leg.slice(0, hem > 0.12 ? 5 : 3), p.sides, sashTint);
  }
  const skirt = [
    [shift(hem) - 0.027, hem, -0.02, 0.145, 0.098],
    [shift(hem + 0.05) - 0.025, hem + 0.05, -0.004, 0.151, 0.097],
    [shift(0.37), 0.37, 0.012, 0.134, 0.092],
    [shift(0.49), 0.49, 0.012, 0.116, 0.083],
    [shift(0.59), 0.59, lean[1] * 0.42, 0.126, 0.096],
    [shift(0.7), 0.7, lean[1] * 0.53, 0.167, 0.101],
    [shift(0.76), 0.76, lean[1] * 0.59, 0.111, 0.088],
    [headX * 0.63, 0.787, headZ * 0.61, 0.056, 0.061],
  ];
  rings(out, T, skirt, p.sides, tint, fold);
  rings(
    out,
    T,
    [
      [headX, 0.76, headZ, 0.038, 0.038],
      [headX, 0.825, headZ, 0.043, 0.044],
    ],
    p.sides,
    sashTint,
  );
  rings(
    out,
    T,
    [
      [headX, 0.801, headZ + 0.019, 0.027, 0.032],
      [headX, 0.829, headZ + 0.018, 0.043, 0.05],
      [headX, 0.864, headZ + 0.005, 0.054, 0.056],
      [headX + head[0] * 0.1, 0.902, headZ, 0.049, 0.05],
      [headX + head[0] * 0.28, 0.922, headZ - 0.007, 0.033, 0.036],
    ],
    p.sides,
    lit,
  );
  const hat = {
    hood: [
      [0.798, 0.026, 0.082, 0.066],
      [0.853, 0.008, 0.073, 0.055],
      [0.918, -0.006, 0.061, 0.058],
      [0.976, -0.014, 0.031, 0.026],
    ],
    turban: [
      [0.895, 0.006, 0.06, 0.057],
      [0.92, 0.006, 0.065, 0.064],
      [0.951, -0.003, 0.059, 0.052],
      [0.977, -0.01, 0.042, 0.044],
      [0.993, -0.014, 0.021, 0.024],
    ],
    bonnet: [
      [0.899, 0, 0.056, 0.052],
      [0.92, 0, 0.066, 0.059],
      [0.955, -0.007, 0.05, 0.049],
      [0.975, -0.016, 0.033, 0.037],
      [0.988, -0.015, 0.009, 0.016],
    ],
    mitre: [
      [0.893, 0.003, 0.059, 0.053],
      [0.918, -0.002, 0.062, 0.052],
      [0.95, -0.011, 0.042, 0.041],
      [0.989, -0.015, 0.026, 0.026],
      [1.012, -0.023, 0.009, 0.01],
    ],
    crown: [
      [0.899, -0.001, 0.056, 0.055],
      [0.921, 0.002, 0.063, 0.054],
      [0.944, 0.015, 0.036, 0.041],
      [0.979, 0.008, 0.032, 0.031],
      [0.989, 0.004, 0.018, 0.017],
    ],
  }[cap];
  rings(
    out,
    T,
    hat.map(([y, d, x, z], i) => [
      headX + head[0] * i * 0.27,
      y,
      headZ + d - (cap === 'hood' ? 0.05 : 0),
      x,
      z,
    ]),
    p.sides,
    sashTint,
    (theta, k) => 0.058 * Math.sin(5 * theta + 0.54 * k),
  );
  if (cap === 'hood') {
    for (const side of [-1, 1]) {
      tube(
        out,
        T,
        [
          [headX + side * 0.038, 0.95, headZ - 0.03],
          [headX + side * 0.065, 0.9, headZ + 0.018],
          [headX + side * 0.062, 0.838, headZ + 0.039],
          [headX + side * 0.093, 0.785, headZ + 0.005],
        ],
        [0.02, 0.023, 0.022, 0.036],
        5,
        sashTint,
      );
    }
  }
  if (beard) {
    rings(
      out,
      T,
      [
        [headX, 0.79 - beard, headZ + 0.048, 0.013, 0.021],
        [headX, 0.8 - beard * 0.65, headZ + 0.06, 0.033, 0.031],
        [headX, 0.817, headZ + 0.051, 0.039, 0.039],
        [headX, 0.85, headZ + 0.041, 0.039, 0.023],
      ],
      p.sides,
      sashTint,
      (t, k) => 0.19 * Math.sin(5 * t - 1.1 * k),
    );
  }
  for (const [i, side] of [-1, 1].entries()) {
    const { elbow, wrist, gesture } = hands[i];
    const shoulder = [shift(0.7) + side * 0.12, 0.728, lean[1] * 0.6];
    const mid = bend(elbow, wrist, 0.42);
    tube(
      out,
      T,
      [shoulder, bend(shoulder, elbow, 0.44), elbow, mid, wrist],
      [0.066, 0.07, 0.054, 0.044, 0.032],
      p.sides,
      sashTint,
    );
    const reach = unit(wrist.map((n, j) => n - mid[j]));
    const palm = wrist.map((n, j) => n + reach[j] * 0.039);
    tube(out, T, [bend(mid, wrist, 0.8), wrist, palm], [0.032, 0.035, 0.029], p.eyes ? 7 : 5, lit);
    if (p.eyes) {
      for (let f = 0; f < p.fingers; f++) {
        const spread = (f - (p.fingers - 1) * 0.5) * 0.015;
        const knuckle = [palm[0] + spread, palm[1], palm[2] + 0.009];
        const length = gesture === 'point' && f === 0 ? 0.055 : 0.029;
        const tip = knuckle.map((n, j) => n + reach[j] * length + (j === 2 ? 0.006 : 0));
        tube(out, T, [knuckle, tip], [0.01, 0.006], 4, lit);
      }
      const thumb = [palm[0] - side * 0.034, palm[1] + 0.013, palm[2] + 0.018];
      tube(out, T, [wrist, thumb], [0.015, 0.009], 5, lit);
    }
  }
  if (p.eyes) {
    const nz = headZ + 0.058;
    const a = [headX - 0.013, 0.87, nz - 0.004],
      b = [headX + 0.013, 0.87, nz - 0.004];
    const tip = [headX + 0.003, 0.849, nz + 0.021];
    tri(out, 'soapstone', a, tip, b, lit);
    tri(out, 'soapstone', a, [headX - 0.013, 0.841, nz - 0.005], tip, tint);
    tri(out, 'soapstone', b, tip, [headX + 0.015, 0.841, nz - 0.005], sashTint);
    for (const side of [-1, 1]) {
      tube(
        out,
        T,
        [
          [headX + side * 0.014, 0.875, nz],
          [headX + side * 0.034, 0.879, nz - 0.009],
        ],
        [0.007, 0.006],
        4,
        sashTint,
      );
      rings(
        out,
        T,
        [
          [headX + side * 0.049, 0.845, headZ, 0.008, 0.008],
          [headX + side * 0.054, 0.872, headZ, 0.009, 0.013],
        ],
        5,
        tint,
      );
    }
    tube(
      out,
      T,
      [
        [headX - 0.017, 0.833, nz - 0.001],
        [headX + 0.004, 0.831, nz + 0.005],
        [headX + 0.019, 0.833, nz - 0.002],
      ],
      [0.004, 0.006, 0.004],
      4,
      shaded,
    );
    for (let k = 1; k <= (p.detail ? 5 : 3); k++) {
      const side = figure.sash;
      const spread = (k - 3) * 0.014;
      tube(
        out,
        T,
        [
          [shift(0.74) - side * 0.1 + spread, 0.745, 0.069],
          [shift(0.66) + spread, 0.659, 0.107],
          [shift(0.51) + side * 0.112 + spread, 0.511, 0.099],
          [shift(0.43) + side * 0.125 + spread, 0.432, 0.071],
        ],
        [0.018, 0.016, 0.012, 0.006],
        5,
        k % 2 ? tint : sashTint,
      );
    }
    if (p.detail) {
      for (let f = 0; f < 5; f++) {
        const x = (f - 2) * 0.043;
        tube(
          out,
          T,
          [
            [shift(0.5) + x * 0.78, 0.497, 0.089],
            [shift(0.34) + x, 0.342, 0.111],
            [shift(hem + 0.04) + x * 1.24, hem + 0.04, 0.093],
          ],
          [0.009, 0.009, 0.005],
          5,
          f % 2 ? lit : sashTint,
        );
      }
    }
  }
  if (scroll) tablet(out, T, scroll, p, lit, shaded);
  if (object) animal(out, T, object, p, tint, shaded);
}

function tablet(out, T, scroll, p, tint, shaded) {
  const { x, z, width, height, bottom, turn } = scroll;
  const P = (u, v, d) => T(x + u * Math.cos(turn), bottom + v, z + d + u * Math.sin(turn));
  const bands = p.detail ? 8 : p.eyes ? 5 : 3;
  for (let i = 0; i < bands; i++) {
    const y = (height * i) / bands,
      top = (height * (i + 1)) / bands;
    const bow = (v) =>
      0.054 * Math.sin((Math.PI * v) / height) + 0.035 * Math.cos((2 * Math.PI * v) / height);
    const edge = (v) => width * (0.87 + 0.13 * Math.cos((2 * Math.PI * v) / height)) * 0.5;
    const lower = edge(y),
      upper = edge(top);
    curvedQuad(
      out,
      'soapstone',
      P(-lower, y, bow(y)),
      P(lower, y, bow(y)),
      P(upper, top, bow(top)),
      P(-upper, top, bow(top)),
      tint,
    );
    curvedQuad(
      out,
      'soapstone',
      P(lower, y, bow(y) - 0.028),
      P(-lower, y, bow(y) - 0.028),
      P(-upper, top, bow(top) - 0.028),
      P(upper, top, bow(top) - 0.028),
      shaded,
    );
    curvedQuad(
      out,
      'soapstone',
      P(-lower, y, bow(y) - 0.028),
      P(-lower, y, bow(y)),
      P(-upper, top, bow(top)),
      P(-upper, top, bow(top) - 0.028),
      tint,
    );
    curvedQuad(
      out,
      'soapstone',
      P(lower, y, bow(y)),
      P(lower, y, bow(y) - 0.028),
      P(upper, top, bow(top) - 0.028),
      P(upper, top, bow(top)),
      tint,
    );
    if (!p.eyes) continue;
    const line = y + (top - y) * 0.53,
      d = bow(y) + (bow(top) - bow(y)) * 0.53 + 0.002;
    for (let j = 0; j < (p.detail ? 4 : 2); j++) {
      const from = -width * 0.35 + width * 0.17 * j;
      const rest = width * (0.07 + 0.045 * ((i + j) % 3));
      curvedQuad(
        out,
        'soapstone',
        P(from, line, d),
        P(from + rest, line + 0.002, d),
        P(from + rest, line + 0.009, d),
        P(from, line + 0.008, d),
        shaded,
      );
    }
  }
  for (const y of [0, height]) {
    const a = width * 0.55;
    curvedQuad(
      out,
      'soapstone',
      P(-a, y, 0.033),
      P(-a, y, 0.005),
      P(a, y, 0.005),
      P(a, y, 0.033),
      tint,
    );
  }
}

function animal(out, T, kind, p, tint, shade) {
  const x = 0.18,
    z = 0.086;
  if (kind === 'lion') {
    rings(
      out,
      T,
      [
        [x, 0.03, z, 0.077, 0.09],
        [x, 0.12, z, 0.086, 0.079],
        [x - 0.008, 0.219, z + 0.003, 0.064, 0.056],
        [x - 0.008, 0.269, z + 0.018, 0.04, 0.045],
      ],
      p.sides,
      tint,
      (t, k) => 0.15 * Math.sin(5 * t + k),
    );
    rings(
      out,
      T,
      [
        [x, 0.17, z + 0.063, 0.04, 0.038],
        [x, 0.216, z + 0.085, 0.054, 0.04],
        [x, 0.248, z + 0.071, 0.032, 0.029],
      ],
      p.sides,
      shade,
    );
    tube(
      out,
      T,
      [
        [x + 0.057, 0.061, z],
        [x + 0.109, 0.114, z - 0.008],
        [x + 0.103, 0.18, z - 0.062],
      ],
      [0.018, 0.012, 0.011],
      5,
      tint,
    );
  } else {
    rings(
      out,
      T,
      [
        [x, 0.025, z, 0.06, 0.067],
        [x + 0.02, 0.072, z + 0.015, 0.084, 0.105],
        [x + 0.039, 0.148, z + 0.008, 0.061, 0.1],
        [x + 0.057, 0.19, z - 0.015, 0.04, 0.055],
        [x + 0.049, 0.218, z - 0.044, 0.012, 0.019],
      ],
      p.sides,
      tint,
    );
    tube(
      out,
      T,
      [
        [x - 0.036, 0.041, z + 0.042],
        [x + 0.03, 0.079, z + 0.106],
        [x + 0.096, 0.087, z + 0.048],
      ],
      [0.012, 0.016, 0.011],
      p.eyes ? 7 : 4,
      shade,
    );
    if (p.eyes)
      rings(
        out,
        T,
        [
          [x + 0.05, 0.115, z + 0.087, 0.015, 0.014],
          [x + 0.05, 0.142, z + 0.087, 0.013, 0.012],
        ],
        6,
        shade,
      );
  }
}

function distantStatue(out, figure, index) {
  const {
    position: [u, v],
    coping,
    bearing,
    height,
    cap,
    lean,
    hands,
    scroll,
    tone,
  } = figure;
  const tint = rgb(tone);
  const angle = (bearing * Math.PI) / 180,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const datum = coping + 0.16 + figure.plinth;
  const T = (x, y, z) =>
    point(u + height * (-c * x + s * z), datum + height * y, v + height * (-s * x - c * z));
  const F = facade(plan([u, v]), plan([-c, -s]));
  fbox(out, 'coping', F, -0.22, 0.22, coping - 0.015, datum, -0.17, 0.17, warmStone);
  const sides = index === 0 ? 3 : 5;
  const shift = (scale) => lean[0] * scale;
  const bell = [
    [0, 0.028, 0, 0.13, 0.09],
    [shift(0.5), 0.46, 0, 0.106, 0.083],
    [shift(0.68), 0.71, lean[1] * 0.54, 0.145, 0.087],
  ];
  if (index) bell.push([shift(0.74), 0.777, lean[1] * 0.6, 0.064, 0.061]);
  rings(out, T, bell, sides, tint);
  const h = shift(0.77),
    d = lean[1] * 0.7;
  const crown = cap === 'mitre' ? 1.012 : 0.985;
  rings(
    out,
    T,
    [
      [h, 0.769, d, 0.047, 0.048],
      [h, 0.891, d, 0.059, 0.056],
      [h, crown, d - 0.015, 0.019, 0.02],
    ],
    sides,
    tint,
  );
  for (const [i, { elbow, wrist }] of hands.entries()) {
    if (index === 0 && wrist[1] < 0.92) continue;
    const shoulder = [shift(0.7) + (i === 0 ? -0.11 : 0.11), 0.714, lean[1] * 0.51];
    tube(out, T, [shoulder, elbow, wrist], [0.059, 0.048, 0.029], index === 0 ? 3 : 4, tint);
  }
  if (index && scroll)
    tablet(
      out,
      T,
      scroll,
      { eyes: false, detail: false },
      tint,
      tint.map((x) => x * 0.76),
    );
  if (index && figure.object)
    animal(
      out,
      T,
      figure.object,
      { sides: 4, eyes: false },
      tint,
      tint.map((x) => x * 0.76),
    );
}

function build(out, index) {
  const detail = tiers[index];
  masonry(out, detail);
  for (const figure of statues) {
    if (index < 2) distantStatue(out, figure, index);
    else dressedStatue(out, figure, detail);
  }
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -5 });
export const buildStreet = outward((out) => build(out, 2), { grade: -5, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -5 });
export const buildMaster = buildCloseup;
