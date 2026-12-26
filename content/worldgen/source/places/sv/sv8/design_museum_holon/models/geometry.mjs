/**
 * Design Museum Holon: two plain concrete gallery boxes bound together by five ribbons of
 * weathering steel. Each ribbon starts on the east wall of the large gallery, rounds its north end,
 * swings along the courtyard, rises into a free loop, comes down beside the courtyard entrance and
 * runs out as the long front wall in the north-west.
 * +X is east, +Z is south; y = 0 is the plaza in front of the courtyard entrance.
 */
import {
  abox,
  extrude,
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.82, metallic: 0 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  soffit: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.74, metallic: 0 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.36, metallic: 0.12 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.86, metallic: 0 },
};

const FOOT = -1.6;
const BAND = 1.66; // height of a ribbon
const THICK = 0.3;

const tones = ['c0632f', 'b34a2a', '84393a', '703539', '57302b'].map(rgb);
const lowTones = ['bf5f2d', 'b8532b', '86382f', '74452f'].map(rgb);
const pale = rgb('c9c3b5');
const paleShade = rgb('aaa598');
const dark = rgb('4a4b4a');
const deep = rgb('2b2d2e');
// Pale bars and dark gaps of a louvre in one colour, for the farther levels.
const barred = deep.map((c, k) => c * 0.52 + pale[k] * 0.48);
const laths = ['9b4a2c', '83391f'].map(rgb);

/** The mapped outline of the small gallery and the large gallery. */
const small = [
  [-12.6, -17.35],
  [0.1, -9.37],
  [-14.65, 16.13],
  [-27.39, 8.15],
];
const large = [
  [5.64, -9],
  [27.4, -9],
  [26.88, 28.24],
  [6.48, 28.95],
];

/**
 * Middle line of ribbon i as [x, bottom, z, setback]. The shared stretches keep the ribbons in one
 * stack; the loops reach further south from ribbon to ribbon.
 */
function route(i) {
  const s = 0.15 * i; // each lower ribbon stands a little further in
  const pitch = (y, step) => y - step * i;
  const stack = [
    [28.5 - s, pitch(11.9, 1.5), 5.2],
    [28.5 - s, pitch(11.5, 1.52), 0],
    [28.4 - s, pitch(10.9, 1.6), -6],
    [27.8 - s, pitch(10.5, 1.68), -11.5],
    [25.6 - s * 0.9, pitch(10.3, 1.7), -16.8],
    [21.6 - s * 0.5, pitch(10.15, 1.64), -20.7 + s * 0.8],
    [16 - s * 0.2, pitch(10.1, 1.54), -23.1 + s],
    [9.6, pitch(10.15, 1.46), -24.1 + s],
    [3.4, pitch(10.4, 1.44), -24 + s],
    [-2 + s * 0.6, pitch(10.75, 1.42), -22 + s * 0.8],
    [-5.3 + s, pitch(10.95, 1.42), -18.1 + s * 0.3],
    [-4.5 + s, pitch(10.8, 1.45), -14.5],
    [-0.7 + s * 0.6, pitch(10.2, 1.5), -10.7 - s * 0.3],
    [3 + s * 0.2, pitch(9.7, 1.5), -6],
    [4.9, pitch(9.4, 1.5), -0.4],
  ];
  if (i === 4)
    return [
      ...stack,
      [5.5, 1.7, 6],
      [5.6, 1.6, 13],
      [4.2, 1.6, 19.6],
      [0, 1.6, 23.4],
      [-5.4, 1.6, 23.6],
      [-10.4, 1.6, 21],
      [-13.6, 1.6, 17.2],
    ];
  const d = 3.7 * i;
  // On the way down the ribbons keep just off the wall of the small gallery, which runs south-west.
  const beside = (z) => 0.95 - (z + 9.37) * 0.5765;
  const loop = [
    [5.2, pitch(9.75, 1.5) + 0.4 * i, 2.4 + d * 0.4],
    [5.1, 10.6 - 0.8 * i, 5.4 + d],
    [2.2, 11.7 - 0.7 * i, 9.8 + d],
    [-2.6 - 0.1 * d, 11.7 - 0.75 * i, 11 + d],
    [beside(7 + d * 0.95) + 0.5, 9.7 - 0.75 * i, 7 + d * 0.95],
    [beside(1.6 + d * 0.8), 6.6 - 0.65 * i, 1.6 + d * 0.8],
    [beside(-4.4 + d * 0.45), 4.8 - 0.75 * i, -4.4 + d * 0.45],
    [1.5, pitch(3.5, 1.4), -11],
    [3.9, pitch(2.7, 1.5), -15.8],
    [5.7, pitch(2.4, 1.6), -20.2],
    [4.7, pitch(2.6, 1.6), -23],
  ];
  const front = [
    [0.9, pitch(3.4, 1.62), -25.2 + s],
    [-3, pitch(4.2, 1.62), -27.3 + s],
    [-7.1, pitch(4.8, 1.62), -28 + s],
    [-11.4 + s * 0.4, pitch(5, 1.62), -26.4 + s * 0.8],
    [-15.3 + s * 0.7, pitch(5.05, 1.62), -22.5 + s * 0.6],
    [-18.2 + s, pitch(5.05, 1.62), -17.3 + s * 0.3],
    [-20.2 + s, pitch(5, 1.62), -11.4 + s * 0.2],
    [-21.8 + s, pitch(4.9, 1.62), -5.6 - s * 0.6],
  ];
  return [...stack, ...loop, ...front];
}

/** Points about `step` metres apart on a smooth curve through the given ones. */
function smooth(points, step) {
  const out = [];
  for (let k = 0; k + 1 < points.length; k++) {
    const [a, b, c, d] = [
      points[Math.max(0, k - 1)],
      points[k],
      points[k + 1],
      points[Math.min(points.length - 1, k + 2)],
    ];
    const n = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[2] - b[2]) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n;
      out.push(
        [0, 1, 2].map(
          (q) =>
            0.5 *
            (2 * b[q] +
              (c[q] - a[q]) * t +
              (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t +
              (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t),
        ),
      );
    }
  }
  out.push(points[points.length - 1].slice(0, 3));
  return out;
}

const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);

function ribbon(out, i, lv) {
  // The far view keeps every second point of the route.
  const given = route(i).filter((_, k, all) => lv || k % 2 === 0 || k === all.length - 1);
  const points = smooth(given, [9, 2.6, 0.9][lv]);
  const n = points.length;
  const side = points.map((p, k) => {
    const [a, b] = [points[Math.max(0, k - 1)], points[Math.min(n - 1, k + 1)]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    return [(b[2] - a[2]) / l, -(b[0] - a[0]) / l];
  });
  let run = 0;
  let panel = 0;
  const at = (k, e, y) => [points[k][0] + side[k][0] * e, y, points[k][2] + side[k][1] * e];
  // The lowest ribbon widens down to the ground where it closes the courtyard in the south.
  const low = points.map(([, y]) => Math.max(FOOT, i === 4 && y < 2.4 ? y - (2.4 - y) * 2.2 : y));
  const high = points.map((p, k) => Math.max(low[k] + 0.08, p[1] + BAND));
  for (let k = 0; k + 1 < n; k++) {
    // The ribbon takes the tone of the front wall on its way down.
    const t = i === 4 ? 0 : Math.min(1, Math.max(0, (k / n - 0.62) / 0.12));
    let color = mix(tones[i], lowTones[Math.min(3, i)], t);
    // Plates about 3 m long differ a little in tone.
    run += Math.hypot(points[k + 1][0] - points[k][0], points[k + 1][2] - points[k][2]);
    if (run > 3) {
      run = 0;
      panel++;
    }
    if (lv) color = color.map((v) => v * [1, 0.93, 1.05, 0.96, 1.02][(panel * 3 + i) % 5]);
    const h = THICK / 2;
    for (const e of [-h, h]) {
      const face = [
        at(k, e, low[k]),
        at(k + 1, e, low[k + 1]),
        at(k + 1, e, high[k + 1]),
        at(k, e, high[k]),
      ];
      quad4(out, 'steel', ...(e < 0 ? face.reverse() : face), color);
    }
    const lid = color.map((v) => Math.min(1, v * 1.12));
    quad4(
      out,
      'steel',
      at(k, -h, high[k]),
      at(k, h, high[k]),
      at(k + 1, h, high[k + 1]),
      at(k + 1, -h, high[k + 1]),
      lid,
    );
    if (low[k] > FOOT || low[k + 1] > FOOT)
      quad4(
        out,
        'steel',
        at(k, h, low[k]),
        at(k, -h, low[k]),
        at(k + 1, -h, low[k + 1]),
        at(k + 1, h, low[k + 1]),
        color.map((v) => v * 0.8),
      );
  }
  for (const [k, flip] of [
    [0, false],
    [n - 1, true],
  ]) {
    const cap = [
      at(k, -THICK / 2, low[k]),
      at(k, THICK / 2, low[k]),
      at(k, THICK / 2, high[k]),
      at(k, -THICK / 2, high[k]),
    ];
    quad4(out, 'steel', ...(flip ? cap.reverse() : cap), tones[i]);
  }
}

/** Louvre openings: a dark recess with light bars in front. */
function louvres(out, F, u0, u1, y0, y1, bars, lv) {
  quad4(
    out,
    'glass',
    F.P(u0, y0, 0.05),
    F.P(u1, y0, 0.05),
    F.P(u1, y1, 0.05),
    F.P(u0, y1, 0.05),
    lv < 2 ? barred : deep,
  );
  if (lv < 2) return;
  for (let k = 0; k < bars; k++) {
    const y = y0 + ((y1 - y0) * (k + 0.5)) / bars;
    fbox(out, 'concrete', F, u0, u1, y - 0.11, y + 0.11, 0.05, 0.24, pale, { bottom: true });
  }
}

function build(out, lv) {
  const top = 10.5;
  // Large gallery: concrete box to the south, raised over the entrance hall in the north.
  extrude(out, 'concrete', large, FOOT, top, pale);
  extrude(
    out,
    'soffit',
    [
      [26.8, -9],
      [5.64, -9],
      [1.4, -21.6],
      [3.4, -22.4],
      [9.6, -22.7],
      [15.6, -21.8],
      [20.7, -19.6],
      [24.3, -15.9],
      [26.2, -11.5],
    ],
    5,
    10.4,
    dark,
    { bottom: true },
  );
  extrude(
    out,
    'roof',
    large.map(([x, z]) => [16.6 + (x - 16.6) * 0.97, 9.8 + (z - 9.8) * 0.985]),
    top,
    top + 0.05,
    paleShade,
  );
  if (lv) {
    for (let k = 0; k < 4; k++)
      abox(out, 'concrete', [9 + k * 4.2, top, -2], [11 + k * 4.2, top + 0.7, 24], paleShade);
    const east = facade([26.93, 28.2], [0, -1]);
    louvres(out, east, 0.8, 21.6, 7.9, 9.7, 4, lv);
    const south = facade([6.48, 28.95], [0.9994, -0.0348]);
    louvres(out, south, 2, 18.4, 8.1, 9.6, 3, lv);
  }
  // Entrance hall under the north end: dark glass set back, and the round wall of wooden laths.
  abox(out, 'glass', [8, FOOT, -10], [25.6, 5, -9.2], deep, { bottom: false });
  if (lv) {
    abox(out, 'glass', [25.6, FOOT, -13], [26, 5, -9], deep, { bottom: false });
    const rings = lv > 1 ? 11 : 1;
    for (let k = 0; k < rings; k++) {
      const [y0, y1] = lv > 1 ? [0.1 + k * 0.445, 0.1 + k * 0.445 + 0.36] : [FOOT, 5];
      lathe(
        out,
        'wood',
        [18.6, -12.4],
        [
          [y0, 3.9, 3.1],
          [y1, 3.9, 3.1],
        ],
        lv > 1 ? 20 : 10,
        laths[k % 2],
        { capBottom: true },
      );
    }
    if (lv > 1)
      lathe(
        out,
        'glass',
        [18.6, -12.4],
        [
          [FOOT, 3.7, 2.9],
          [5, 3.7, 2.9],
        ],
        20,
        deep,
      );
  }
  // Small gallery and the low roof between it and the front wall.
  extrude(out, 'concrete', small, FOOT, 6.6, pale);
  extrude(
    out,
    'roof',
    [
      [-12.6, -17.3],
      [-19.2, -4.8],
      [-18.9, -8.2],
      [-17.3, -14],
      [-14.4, -19.6],
      [-10.9, -23.6],
      [-7, -25],
      [-2.8, -24.4],
      [0.8, -22.6],
      [2.8, -20.6],
      [-0.6, -13.6],
      [0, -9.5],
    ],
    FOOT,
    4.6,
    paleShade,
  );
  extrude(
    out,
    'roof',
    small.map(([x, z]) => [-13.6 + (x + 13.6) * 0.96, -0.6 + (z + 0.6) * 0.96]),
    6.6,
    6.65,
    paleShade,
  );
  if (lv) {
    const k = Math.hypot(8.14, 12.82);
    const west = facade([-19.25, -4.67], [-8.14 / k, 12.82 / k]);
    louvres(out, west, 5.4, 14.4, 3.6, 5, 3, lv);
  }
  for (let i = 0; i < 5; i++) ribbon(out, i, lv);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 16000 });
