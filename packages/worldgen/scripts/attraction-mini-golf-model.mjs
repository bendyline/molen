/** 'attraction_mini_golf': a seaside putting green in nine holes. A white sail mill, a
 * harbour light and a stone humpback bridge mark the route back to the striped club hut. */
import './install-deterministic-math.mjs';
import earcut from 'earcut';
import {
  box,
  lathe,
  linear,
  plate,
  polygonPrism,
  prism,
  sweep,
  triangle,
  tube,
} from './attraction-structure-kit.mjs';

const palette = {
  paving: '#cfc6b4',
  carpet: '#3f9a4a',
  tee: '#2d6e35',
  cup: '#1d1d1d',
  kerb: '#9a7752',
  sail: '#8a6a46',
  white: '#f2efe8',
  cap: '#4a4f55',
  red: '#c8423a',
  flag: '#f2c230',
  rock: '#8d8a84',
  pond: '#4f8fae',
  navy: '#294e57',
  seafoam: '#83b5a5',
  brass: '#d9a550',
  stone: '#b8ab93',
  shadow: '#736f69',
  grass: '#80935d',
  grassTip: '#b6ae72',
};
const c = Object.fromEntries(Object.entries(palette).map(([name, hex]) => [name, linear(hex)]));
const tau = 2 * Math.PI;
const bridgeX = 6.3;
const basinFloorY = -0.22;
const basinLipY = 0.043;
const waterY = 0.023;
const millX = -1.4;
const millZ = -0.3;

// Profiles drawn in front elevation, with positive local x pointing east.
function front(x, z) {
  return {
    tangent: [1, 0, 0],
    normal: [0, 0, 1],
    point: (u, y, depth) => [x + u, y, z + depth],
  };
}

function elevation(out, part, x, z, outline, depth, tint, holes = []) {
  plate(out, part, front(x, z), outline, holes, depth, tint);
}

function unit(a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1];
  const length = Math.hypot(dx, dz);
  return [dx / length, dz / length];
}

function shift([x, z], [dx, dz], d) {
  return [x + dx * d, z + dz * d];
}

function face(out, part, a, b, d, e, tint) {
  triangle(out, part, [a, b, d], tint);
  triangle(out, part, [a, d, e], tint);
}

// Clip the kidney at the two spring walls. The strip between the lobes remains
// at pad level, making a dry sill in the shadow of the arch.
function pondLobe(side) {
  const rim = Array.from({ length: 24 }, (_, i) => {
    const a = (tau * i) / 24;
    const u = Math.cos(a);
    return [bridgeX + 3.05 * u, 1.57 * Math.sin(a) * (0.88 + 0.24 * u) + 0.75 * u * u];
  });
  const cut = bridgeX + side * 0.94;
  const lobe = [];
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length];
    const inside = side * (a[0] - cut) > 0;
    if (inside) lobe.push(a);
    if (inside !== side * (b[0] - cut) > 0)
      lobe.push([cut, a[1] + ((b[1] - a[1]) * (cut - a[0])) / (b[0] - a[0])]);
  }
  return lobe;
}

function pavingAndPond(out) {
  const boundary = [
    [-15, -11],
    [15, -11],
    [15, 11],
    [-15, 11],
  ];
  const lobes = [-1, 1].map(pondLobe);
  const vertices = [boundary, ...lobes].flat();
  const cuts = earcut(vertices.flat(), [4, 4 + lobes[0].length]);
  const at = ([x, z], y) => [x, y, z];
  prism(out, 'paving', boundary, -0.3, 0.08, c.paving, { top: false });
  for (let i = 0; i < cuts.length; i += 3) {
    const [a, b, d] = cuts.slice(i, i + 3).map((k) => at(vertices[k], 0.08));
    triangle(out, 'paving', [a, d, b], c.paving);
  }
  for (const rim of lobes) {
    const mid = rim.reduce(([x, z], p) => [x + p[0] / rim.length, z + p[1] / rim.length], [0, 0]);
    const scaledRim = (scale) =>
      rim.map(([x, z]) => [mid[0] + (x - mid[0]) * scale, mid[1] + (z - mid[1]) * scale]);
    const lipScale = 0.89;
    const floorScale = 0.78;
    const lip = scaledRim(lipScale);
    const inset = scaledRim(floorScale);
    const fillFraction = (waterY - basinFloorY) / (basinLipY - basinFloorY);
    const waterOutline = scaledRim(floorScale + (lipScale - floorScale) * fillFraction);
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      face(
        out,
        'stone',
        at(rim[i], 0.08),
        at(lip[i], basinLipY),
        at(lip[j], basinLipY),
        at(rim[j], 0.08),
        i % 4 === 1 ? c.rock : c.stone,
      );
      face(
        out,
        'paint',
        at(lip[i], basinLipY),
        at(inset[i], basinFloorY),
        at(inset[j], basinFloorY),
        at(lip[j], basinLipY),
        c.seafoam,
      );
    }
    // Keep the decorative water below the paving and above grade so host ground cannot cover it.
    const fill = earcut(waterOutline.flat());
    for (let i = 0; i < fill.length; i += 3)
      triangle(
        out,
        'water',
        [fill[i], fill[i + 2], fill[i + 1]].map((k) => at(waterOutline[k], waterY)),
        c.pond,
      );
  }
}

// Round a dog-leg in plan with a quadratic tangent to each of its straight boards.
function roundedPath(points) {
  const path = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const corner = points[i];
    const a = shift(corner, unit(corner, points[i - 1]), 0.92);
    const b = shift(corner, unit(corner, points[i + 1]), 0.92);
    for (let k = 0; k <= 4; k++) {
      const t = k / 4,
        s = 1 - t;
      path.push(a.map((v, axis) => s * s * v + 2 * s * t * corner[axis] + t * t * b[axis]));
    }
  }
  return [...path, points.at(-1)];
}

// Each station has a single cross section for both timber kerbs and the carpet.
// Slicing the same section on the hill and bridge keeps the playing surface continuous.
function fairway(out, points, number, deck = () => 0.12, underside = () => 0.076) {
  const start = points[0],
    end = points.at(-1);
  const first = unit(start, points[1]),
    last = unit(points.at(-2), end);
  const stations = [
    start,
    shift(start, first, 0.1),
    shift(start, first, 0.34),
    ...points.slice(1, -1),
    shift(end, last, -0.34),
    shift(end, last, -0.1),
    end,
  ];
  const sections = stations.map((point, i) => {
    const before = i ? unit(stations[i - 1], point) : first;
    const after = i + 1 < stations.length ? unit(point, stations[i + 1]) : last;
    const miter = [(before[1] + after[1]) / 2, -(before[0] + after[0]) / 2];
    const divisor = miter[0] * miter[0] + miter[1] * miter[1];
    const cross = (w) => shift(point, miter, w / divisor);
    const width = [0, stations.length - 1].includes(i)
      ? 0.5
      : [1, stations.length - 2].includes(i)
        ? 0.56
        : 0.68;
    const y = deck(point),
      base = underside(point);
    const profile = [
      [-width - 0.1, base],
      [-width - 0.1, y + 0.053],
      [-width, y + 0.06],
      [-width, y],
      [width, y],
      [width, y + 0.06],
      [width + 0.1, y + 0.053],
      [width + 0.1, base],
    ];
    return {
      profile,
      ring: profile.map(([w, h]) => {
        const [x, z] = cross(w);
        return [x, h, z];
      }),
    };
  });
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1].ring,
      b = sections[i].ring;
    for (let k = 0; k < a.length; k++) {
      const j = (k + 1) % a.length;
      const green = k === 3;
      face(out, green ? 'carpet' : 'wood', a[k], b[k], b[j], a[j], green ? c.carpet : c.kerb);
    }
  }
  for (const i of [0, sections.length - 1]) {
    const { profile, ring } = sections[i];
    const cuts = earcut(profile.flat());
    for (let k = 0; k < cuts.length; k += 3) {
      const p = cuts.slice(k, k + 3).map((index) => ring[index]);
      triangle(out, 'wood', i === 0 ? p.reverse() : p, c.kerb);
    }
  }
  for (const [endPoint, direction] of [
    [start, first],
    [end, last.map((v) => -v)],
  ]) {
    const cross = [direction[1], -direction[0]];
    const endRail = [
      [-0.505, 0],
      [0.505, 0],
      [0.555, 0.096],
      [-0.555, 0.096],
    ];
    prism(
      out,
      'wood',
      endRail.map(([w, d]) => shift(shift(endPoint, direction, d), cross, w)),
      0.119,
      0.179,
      c.kerb,
    );
  }
  const tee = shift(start, first, 0.78),
    cross = [first[1], -first[0]];
  const mat = [
    [-0.41, -0.32],
    [0.41, -0.32],
    [0.41, 0.32],
    [-0.41, 0.32],
  ];
  prism(
    out,
    'carpet',
    mat.map(([w, d]) => shift(shift(tee, first, d), cross, w)),
    0.117,
    0.126,
    c.tee,
  );
  flag(out, shift(end, last, -0.68), number);
}

// Each integer is a three-column row of ink. The colour runs replace that part
// of the panel face, keeping the letters flush and readable independently on either side.
const glyphs = {
  1: [2, 6, 2, 2, 7],
  2: [7, 1, 7, 4, 7],
  3: [7, 1, 7, 1, 7],
  4: [5, 5, 7, 1, 1],
  5: [7, 4, 7, 1, 7],
  6: [7, 4, 7, 5, 7],
  7: [7, 1, 1, 2, 2],
  8: [7, 5, 7, 5, 7],
  9: [7, 5, 7, 1, 7],
  C: [7, 4, 4, 4, 7],
  L: [4, 4, 4, 4, 7],
  U: [5, 5, 5, 5, 7],
  B: [6, 5, 6, 5, 6],
  S: [7, 4, 7, 1, 7],
};

function paintedPanel(out, x, z, outline, depth, ground, ink, label, cx, cy, pixel) {
  const columns = 4 * label.length - 1;
  const x0 = cx - (columns * pixel) / 2,
    y0 = cy - 2.5 * pixel;
  const x1 = cx + (columns * pixel) / 2,
    y1 = cy + 2.5 * pixel;
  const flat = [...outline, [x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const cut = earcut(flat.flat(), [outline.length]);
  const at = ([u, v], side) => [x + u, v, z + (side * depth) / 2];
  for (const side of [-1, 1]) {
    for (let i = 0; i < cut.length; i += 3) {
      const points = cut.slice(i, i + 3).map((j) => at(flat[j], side));
      triangle(out, 'paint', side > 0 ? points : points.reverse(), ground);
    }
    for (let row = 0; row < 5; row++) {
      const bits = Array.from(label, (char) => glyphs[char][row].toString(2).padStart(3, '0')).join(
        '0',
      );
      for (const run of bits.matchAll(/1+|0+/g)) {
        const u = x0 + run.index * pixel,
          v = y1 - row * pixel;
        const w = run[0].length * pixel;
        const point = (col, h) => at([cx + side * (col - cx), h], side);
        face(
          out,
          'paint',
          point(u, v - pixel),
          point(u + w, v - pixel),
          point(u + w, v),
          point(u, v),
          run[0][0] === '1' ? ink : ground,
        );
      }
    }
  }
  // Both panel outlines trace the front face clockwise.
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length];
    face(out, 'paint', at(a, 1), at(b, 1), at(b, -1), at(a, -1), ground);
  }
}

function flag(out, [x, z], number) {
  polygonPrism(out, 'carpet', 0.083, 12, 0.118, 0.126, c.cup, [x, z]);
  lathe(
    out,
    'paint',
    [
      [0, 0.123],
      [0.018, 0.123],
      [0.018, 0.47],
      [0.018, 0.59, 'paint', c.navy],
      [0.017, 1.025],
      [0, 1.025],
    ],
    6,
    c.white,
    { center: [x, z] },
  );
  paintedPanel(
    out,
    x,
    z,
    [
      [0.013, 1.005],
      [0.441, 0.978],
      [0.36, 0.875],
      [0.421, 0.795],
      [0.013, 0.762],
    ],
    0.012,
    c.flag,
    c.navy,
    String(number),
    0.174,
    0.887,
    0.031,
  );
}

function arch(radius, spring, steps) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (Math.PI * i) / steps;
    return [radius * Math.cos(angle), spring + radius * Math.sin(angle)];
  });
}

function windmill(out) {
  const portal = arch(0.88, 1.88, 14);
  const body = [
    [-1.49, 0.074],
    [-1.11, 3.54],
    [1.11, 3.54],
    [1.49, 0.074],
    [0.88, 0.074],
    ...portal,
    [-0.88, 0.074],
  ];
  elevation(out, 'paint', millX, millZ, body, 2.16, c.white);
  for (const sign of [-1, 1]) {
    const z = millZ + sign * 1.081;
    for (const side of [-1, 1]) {
      const x = millX + side * 0.963;
      box(out, 'stone', [x - 0.09, 0.077, z - 0.045], [x + 0.09, 1.883, z + 0.045], c.stone);
    }
    const inner = arch(0.874, 1.88, 13);
    const outer = arch(1.055, 1.88, 13);
    for (let i = 0; i < 13; i++) {
      const key = i === 6;
      const stoneTop = ([u, y]) => [u * (key ? 1.025 : 1), y + (key ? 0.063 : 0)];
      elevation(
        out,
        'stone',
        millX,
        z + sign * (0.015 + (i % 2) * 0.002),
        [inner[i], inner[i + 1], stoneTop(outer[i + 1]), stoneTop(outer[i])],
        key ? 0.115 : 0.08,
        key || i % 3 === 0 ? c.paving : c.stone,
      );
    }
  }
  lathe(
    out,
    'paint',
    [
      [0, 3.525],
      [1.61, 3.525],
      [1.61, 3.61],
      [1.53, 3.67],
      [1.35, 3.92],
      [1.12, 4.22],
      [0.84, 4.49],
      [0.44, 4.7],
      [0.11, 4.78],
      [0.08, 4.94],
      [0, 5.04],
    ],
    8,
    c.cap,
    { center: [millX, millZ] },
  );
  const windowZ = millZ - 1.08;
  tube(
    out,
    'wood',
    [millX, 3.22, windowZ + 0.012],
    [millX, 3.22, windowZ - 0.05],
    0.235,
    c.sail,
    12,
  );
  tube(
    out,
    'paint',
    [millX, 3.22, windowZ - 0.044],
    [millX, 3.22, windowZ - 0.057],
    0.181,
    c.navy,
    12,
  );
  box(
    out,
    'wood',
    [millX - 0.014, 3.04, windowZ - 0.067],
    [millX + 0.014, 3.4, windowZ - 0.052],
    c.white,
  );
  box(
    out,
    'wood',
    [millX - 0.18, 3.208, windowZ - 0.07],
    [millX + 0.18, 3.232, windowZ - 0.054],
    c.white,
  );
  const axle = [millX, 3.57, millZ + 1.57];
  tube(
    out,
    'wood',
    [millX, axle[1], millZ + 0.9],
    [millX, axle[1], axle[2] + 0.09],
    0.16,
    c.sail,
    12,
  );
  for (let blade = 0; blade < 4; blade++) {
    const angle = 0.68 + (blade * Math.PI) / 2;
    const local = ([r, w]) => [
      r * Math.cos(angle) - w * Math.sin(angle),
      axle[1] + r * Math.sin(angle) + w * Math.cos(angle),
    ];
    const outline = [
      [0.09, -0.048],
      [1.89, -0.048],
      [1.89, 0.41],
      [0.58, 0.31],
      [0.55, 0.05],
      [0.09, 0.05],
    ];
    const openings = [];
    const high = (r) => 0.27 + (0.1 * (r - 0.58)) / 1.31;
    for (let k = 0; k < 5; k++) {
      const lo = 0.63 + k * 0.248,
        hi = lo + 0.202;
      openings.push(
        [
          [lo, 0.035],
          [hi, 0.035],
          [hi, 0.132],
          [lo, 0.132],
        ].map(local),
        [
          [lo, 0.167],
          [hi, 0.167],
          [hi, high(hi)],
          [lo, high(lo)],
        ].map(local),
      );
    }
    elevation(out, 'wood', millX, axle[2], outline.map(local), 0.061, c.sail, openings);
    elevation(
      out,
      'paint',
      millX,
      axle[2] + 0.032,
      [
        [1.826, -0.046],
        [1.892, -0.046],
        [1.892, 0.409],
        [1.826, 0.404],
      ].map(local),
      0.008,
      c.red,
    );
  }
  tube(
    out,
    'paint',
    [millX, axle[1], axle[2] + 0.078],
    [millX, axle[1], axle[2] + 0.16],
    0.118,
    c.brass,
    12,
  );
}

function lighthouse(out) {
  const center = [5.55, -7.46];
  lathe(
    out,
    'paint',
    [
      [0, 0.073],
      [0.81, 0.073],
      [0.81, 0.18, 'stone', c.rock],
      [0.74, 0.23, 'stone', c.stone],
      [0.7, 0.26],
      [0.642, 0.83, 'paint', c.red],
      [0.566, 1.48],
      [0.492, 2.09, 'paint', c.red],
      [0.447, 2.46],
      [0.63, 2.54, 'paint', c.cap],
      [0.63, 2.61, 'paint', c.navy],
      [0.34, 2.61, 'paint', c.navy],
      [0.33, 2.69, 'paint', c.navy],
      [0.33, 3.1, 'paint', c.brass],
      [0.421, 3.11, 'paint', c.navy],
      [0.421, 3.16, 'paint', c.navy],
      [0.19, 3.37, 'paint', c.red],
      [0.047, 3.42, 'paint', c.red],
      [0.035, 3.52, 'paint', c.navy],
      [0, 3.58, 'paint', c.navy],
    ],
    16,
    c.white,
    { center },
  );
  for (let i = 0; i < 8; i++) {
    const point = (a, r, y) => [center[0] + r * Math.cos(a), y, center[1] + r * Math.sin(a)];
    const a = (tau * i) / 8,
      b = (tau * (i + 1)) / 8;
    tube(out, 'paint', point(a, 0.327, 2.68), point(a, 0.327, 3.11), 0.025, c.navy);
    tube(out, 'paint', point(a, 0.565, 2.606), point(a, 0.565, 2.86), 0.019, c.navy);
    tube(out, 'paint', point(a, 0.565, 2.84), point(b, 0.565, 2.84), 0.022, c.navy);
  }
  const door = [
    [-0.17, 0.23],
    [0.17, 0.23],
    [0.17, 0.61],
    [0.1, 0.7],
    [-0.1, 0.7],
    [-0.17, 0.61],
  ];
  elevation(out, 'wood', center[0], center[1] + 0.65, door, 0.089, c.navy);
}

const bridgeDeck = ([, z]) => 0.12 + 0.58 * Math.max(0, 1 - (z / 2.5) * (z / 2.5));
const bridgeSoffit = ([, z]) => 0.076 + 0.43 * Math.max(0, 1 - (z / 1.48) * (z / 1.48));

function bridge(out) {
  const spans = [
    2.5, 2, 1.48, 1.18, 0.88, 0.58, 0.28, 0, -0.28, -0.58, -0.88, -1.18, -1.48, -2, -2.5,
  ];
  const points = [4.3, ...spans, -4.2].map((z) => [bridgeX, z]);
  fairway(out, points, 7, bridgeDeck, bridgeSoffit);
  for (const side of [-1, 1]) {
    const x = bridgeX + side * 0.78;
    const zs = [...spans].reverse();
    const rim = zs.map((z) => [z, bridgeDeck([0, z]) + 0.25]);
    const vault = spans.map((z) => [z, bridgeSoffit([0, z]) - 0.012]);
    sweep(out, 'stone', [...rim, ...vault], x - 0.085, x + 0.085, c.stone);
    // Cut-stone arch ring. The fanned joints are a little broader at the extrados.
    for (let k = 0; k < 11; k++) {
      const cut = (t, outer) => {
        const a = t * Math.PI;
        return [
          (outer ? 1.64 : 1.48) * Math.cos(a),
          0.077 + (outer ? 0.635 : 0.43) * Math.sin(a) * Math.sin(a),
        ];
      };
      const t0 = k / 11,
        t1 = (k + 1) / 11;
      const mid = (t0 + t1) / 2;
      const stone = [
        cut(t0, false),
        cut(mid, false),
        cut(t1, false),
        cut(t1, true),
        cut(mid, true),
        cut(t0, true),
      ];
      const faceX = x + side * (0.093 + (k % 2) * 0.004);
      sweep(out, 'stone', stone, faceX - 0.018, faceX + 0.018, k % 3 === 0 ? c.paving : c.rock);
    }
    sweep(
      out,
      'stone',
      [...rim.map(([z, y]) => [z, y + 0.055]), ...rim.toReversed().map(([z, y]) => [z, y - 0.01])],
      x - 0.105,
      x + 0.105,
      c.paving,
    );
    for (const z of [-2.46, 2.46]) {
      box(out, 'stone', [x - 0.13, 0.073, z - 0.14], [x + 0.13, 0.49, z + 0.14], c.stone);
      box(out, 'stone', [x - 0.155, 0.487, z - 0.165], [x + 0.155, 0.553, z + 0.165], c.paving);
    }
  }
}

// Offset crowns and unequal shoulders give each of the three granite pieces its own bedding.
function boulder(out, x, z, rx, rz, base, height, phase) {
  const sides = 9;
  const layers = [
    [0, 0.74],
    [0.15, 1],
    [0.65, 0.94],
    [0.91, 0.73],
    [1, 0.38],
  ];
  const rings = layers.map(([t, scale], layer) =>
    Array.from({ length: sides }, (_, i) => {
      const a = phase + (tau * i) / sides;
      const size = scale * (1 + 0.084 * Math.sin(3 * a + 0.7 * layer));
      const dy = t > 0 ? 0.05 * Math.sin(2 * a + layer) : 0;
      return [
        x + rx * (Math.cos(a) * size + t * 0.12),
        base + height * (t + dy),
        z + rz * (Math.sin(a) * size - t * 0.09),
      ];
    }),
  );
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    triangle(out, 'stone', [[x, base, z], rings[0][i], rings[0][j]], c.shadow);
    for (let k = 1; k < rings.length; k++) {
      const tint = k === 1 ? c.shadow : k === 4 && i % 3 === 0 ? c.stone : c.rock;
      face(out, 'stone', rings[k - 1][i], rings[k][i], rings[k][j], rings[k - 1][j], tint);
    }
    triangle(
      out,
      'stone',
      [[x + 0.12 * rx, base + height * 1.02, z - 0.09 * rz], rings.at(-1)[j], rings.at(-1)[i]],
      c.rock,
    );
  }
}

function rockTunnel(out) {
  const x = 11.48,
    z = -3.4;
  boulder(out, x - 1.46, z, 0.79, 1.03, 0.068, 2.45, 0.18);
  boulder(out, x + 1.43, z + 0.12, 0.75, 0.92, 0.062, 2.4, 0.64);
  boulder(out, x - 0.05, z, 1.98, 0.95, 2.24, 0.65, 0.38);
}

// A low barrel roof, a hatch with a projecting counter, and a fabric valance
// scalloped on the same pitch as the red and ivory canopy gores.
function kiosk(out) {
  const x = -11.35,
    z = 7.88;
  const board = (lo, hi, tint) =>
    box(out, 'wood', [x + lo[0], lo[1], z + lo[2]], [x + hi[0], hi[1], z + hi[2]], tint);
  board([-1.5, 0.074, -1.25], [1.5, 2.32, -1.13], c.seafoam);
  for (const side of [-1, 1]) {
    const px = side * 1.445;
    board([px - 0.055, 0.077, -1.14], [px + 0.055, 2.322, 1.25], c.seafoam);
    for (const end of [-1.17, 1.17]) {
      board([px - 0.069, 0.079, end - 0.07], [px + 0.069, 2.33, end + 0.07], c.navy);
    }
  }
  board([-1.395, 0.075, 1.11], [1.395, 0.99, 1.24], c.seafoam);
  for (let i = -6; i <= 6; i++)
    board([i * 0.2 - 0.016, 0.124, 1.238], [i * 0.2 + 0.016, 0.97, 1.267], c.white);
  board([-1.54, 0.975, 0.94], [1.54, 1.063, 1.53], c.sail);
  board([-1.43, 2.11, 1.09], [1.43, 2.329, 1.24], c.navy);
  const roof = Array.from({ length: 13 }, (_, i) => {
    const u = i / 6 - 1;
    return [z + 1.42 * u, 2.35 + 0.48 * (1 - u * u)];
  });
  sweep(out, 'wood', [[z - 1.42, 2.305], ...roof, [z + 1.42, 2.305]], x - 1.62, x + 1.62, c.navy, {
    capColor: c.white,
  });
  const canopy = [
    [1.05, 2.655],
    [1.38, 2.635],
    [1.72, 2.515],
    [1.99, 2.407],
    [1.99, 2.366],
    [1.72, 2.474],
    [1.38, 2.594],
    [1.05, 2.614],
  ].map(([d, y]) => [d + z, y]);
  const count = 9,
    width = 3.32 / count;
  for (let i = 0; i < count; i++) {
    const cx = x - 1.66 + width * (i + 0.5);
    const tint = i % 2 === 0 ? c.red : c.white;
    // Shared cross sections at stripe boundaries have no internal caps.
    sweep(out, 'paint', canopy, cx - width / 2, cx + width / 2, tint, { caps: false });
    if (i === 0 || i === count - 1) {
      const cut = earcut(canopy.flat());
      const side = i === 0 ? -1 : 1;
      for (let k = 0; k < cut.length; k += 3) {
        const vertices = cut
          .slice(k, k + 3)
          .map((j) => [cx + (side * width) / 2, canopy[j][1], canopy[j][0]]);
        triangle(out, 'paint', side > 0 ? vertices.reverse() : vertices, tint);
      }
    }
    const hem = [
      [-width / 2, 2.395],
      [width / 2, 2.395],
    ];
    for (let j = 0; j <= 8; j++) {
      const a = (Math.PI * j) / 8;
      hem.push([(width / 2) * Math.cos(a), 2.307 - 0.08 * Math.sin(a)]);
    }
    elevation(out, 'paint', cx, z + 1.985, hem, 0.024, tint);
  }
  // Two rails hold a short fan of rental putters in the open hatch.
  board([-1.25, 1.34, -0.95], [0.33, 1.43, -0.77], c.sail);
  for (let i = 0; i < 7; i++) {
    const px = x - 1.12 + 0.2 * i,
      pz = z - 0.76;
    tube(out, 'paint', [px, 0.61, pz], [px + 0.09, 1.63, pz], 0.018, c.cap);
    tube(
      out,
      'paint',
      [px + 0.086, 1.59, pz],
      [px + 0.116, 1.86, pz],
      0.035,
      i % 2 ? c.red : c.navy,
    );
    board([px - x - 0.075, 0.583, -0.835], [px - x + 0.075, 0.633, -0.71], c.cap);
  }
  // The sign rides above the curve of the roof where it reads from either end of the course.
  for (const px of [-0.75, 0.75]) board([px - 0.05, 2.7, 0.08], [px + 0.05, 3.21, 0.18], c.sail);
  const sign = [
    [-1.03, 3.06],
    [-1.13, 3.28],
    [-1.03, 3.5],
    [1.03, 3.5],
    [1.13, 3.28],
    [1.03, 3.06],
  ];
  paintedPanel(out, x, z + 0.2, sign, 0.09, c.navy, c.white, 'CLUBS', 0, 3.28, 0.064);
}

// Small islands of dune grass sit clear of the putting lines. Each folded blade
// has a triangular section, a raked tip and a closed base.
function dune(out, x, z, rx, rz, phase) {
  const edge = Array.from({ length: 16 }, (_, i) => {
    const a = (tau * i) / 16;
    const r = 1 + 0.09 * Math.cos(3 * a + phase);
    return [x + rx * r * Math.cos(a), z + rz * r * Math.sin(a)];
  });
  prism(out, 'stone', edge, 0.075, 0.145, c.stone);
  for (let tuft = 0; tuft < 5; tuft++) {
    const t = phase + (tau * tuft) / 5;
    const cx = x + 0.52 * rx * Math.cos(t),
      cz = z + 0.49 * rz * Math.sin(t);
    for (let i = 0; i < 6; i++) {
      const a = phase + 2.4 * i + tuft;
      const dx = Math.cos(a),
        dz = Math.sin(a);
      const reach = 0.19 + 0.09 * Math.sin(i + t);
      const h = 0.36 + 0.17 * Math.cos(3 * i + t);
      const blade = [
        [cx - 0.043 * dz, 0.141, cz + 0.043 * dx],
        [cx + 0.043 * dz, 0.141, cz - 0.043 * dx],
        [cx + 0.042 * dx, 0.141, cz + 0.042 * dz],
      ];
      const tip = [cx + reach * dx, h + 0.14, cz + reach * dz];
      triangle(out, 'paint', blade, c.grass);
      for (let j = 0; j < 3; j++)
        triangle(out, 'paint', [blade[(j + 1) % 3], blade[j], tip], j === 1 ? c.grassTip : c.grass);
    }
  }
}

function build(out) {
  pavingAndPond(out);
  fairway(
    out,
    roundedPath([
      [-9.6, 5.4],
      [-12.4, 3.0],
      [-12.4, -1.8],
    ]),
    1,
  );
  fairway(
    out,
    roundedPath([
      [-12.55, -3.25],
      [-12.55, -6.2],
      [-10.4, -8.95],
      [-8.2, -8.95],
    ]),
    2,
  );
  fairway(
    out,
    roundedPath([
      [-6.6, -7.9],
      [-4.8, -5.15],
      [-0.1, -5.15],
    ]),
    3,
  );
  fairway(
    out,
    roundedPath([
      [0.65, -8.75],
      [5.4, -8.75],
      [8.65, -7.4],
    ]),
    4,
  );
  fairway(
    out,
    roundedPath([
      [9.65, -7.8],
      [11.48, -6.28],
      [11.48, -0.58],
    ]),
    5,
  );
  const hill = [
    [12, 1.0],
    [12, 2.1],
    [12, 3.4],
    [12, 3.85],
    [12, 5.15],
    ...roundedPath([
      [12, 5.15],
      [12, 6.7],
      [10.1, 8.1],
    ]).slice(1),
  ];
  const hillDeck = ([, z]) =>
    0.12 + 0.3 * Math.max(0, Math.min(1, (z - 2.1) / 1.3, (5.15 - z) / 1.3));
  fairway(out, hill, 6, hillDeck);
  bridge(out);
  fairway(
    out,
    [
      [millX, -3.7],
      [millX, 4.85],
    ],
    8,
  );
  fairway(
    out,
    roundedPath([
      [0.25, 7.75],
      [-4.25, 7.75],
      [-7.65, 6.29],
    ]),
    9,
  );
  windmill(out);
  lighthouse(out);
  rockTunnel(out);
  kiosk(out);
  dune(out, -7.85, 0.48, 1.65, 0.83, 0.52);
  dune(out, 3.12, -5.65, 1.3, 0.66, 1.7);
  dune(out, 5.2, 7.9, 1.45, 0.68, 2.91);
}

export const miniGolf = {
  id: 'attraction_mini_golf',
  recipe: 'attraction-mini-golf-model.mjs',
  title: 'Harbour Links mini golf',
  category: 'mini-golf',
  brief:
    'Nine yellow swallowtails mark timber-edged carpet lanes around a striped harbour light, a granite tunnel, a humpback pond bridge and a white mill with four open lattice sails. The ninth green returns to the scalloped awning of the club hut.',
  origin:
    'The centre of the 30 × 22 m pad is at ground level. Its footing reaches Y=-0.30 m and its paving reaches Y=0.08 m. Visitors approach the club counter from +Z.',
  scaleBasis:
    'Nine 5–9 m putting holes have 1.0–1.36 m clear carpet widths, 0.10 m kerbs and 0.9 m flagsticks. The mill stands about 5 m tall, the lighthouse 3.5 m, and the club hut occupies 3 × 2.5 m.',
  palette,
  surfaces: {
    carpet: { name: 'carpet', slot: 'foundation', roughness: 0.95, metallic: 0 },
    wood: {
      graph: 'wood_plain',
      slot: 'trim',
      projection: 'long-edge',
      roughness: 0.84,
      metallic: 0,
    },
    paint: { graph: 'concrete_plain', slot: 'wall', roughness: 0.8, metallic: 0 },
    paving: { graph: 'concrete_plain', slot: 'wall', roughness: 0.8, metallic: 0 },
    stone: {
      graph: 'stone_drywall',
      slot: 'foundation',
      projection: 'courses',
      roughness: 0.91,
      metallic: 0,
    },
    water: {
      name: 'pond',
      slot: 'foundation',
      roughness: 0.1,
      metallic: 0,
      extras: { molenWater: true },
    },
  },
  maxRelief: 0.4,
  hostPlacement: {
    overrideSize: [34, 26],
    surface: 'paved',
    notes:
      'Place at metre scale with a 2 m apron on each side. Both pond surfaces sit below the paving and above level ground, so the standard ground fit keeps them visible. The host supplies players.',
  },
  limits:
    'Static course furniture. The cup discs mark ball targets and the raised sill carries the bridge between the two recessed pond lobes.',
  qaCameras: [
    { name: 'eye-30m', position: [0, 1.7, 30], lookAt: [0, 1.05, 0] },
    {
      name: 'windmill-hole',
      position: [millX + 0.22, 1.2, millZ + 4],
      lookAt: [millX, 1.55, millZ],
    },
    { name: 'pond-bridge', position: [10.8, 2.8, 6.2], lookAt: [bridgeX, 0.2, 0] },
    { name: 'aerial-300m', position: [150, 120, 230], lookAt: [0, 1, 0], reviewLod: 'skyline' },
  ],
  mediumFiContext: { scale: 0.35, neighborStyle: 'molen.worldgen.generic.house' },
  build,
};
