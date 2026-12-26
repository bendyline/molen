/**
 * Kathipara interchange, Chennai. The model keeps the map's directions: +X is east, +Z is south.
 * An upper bridge runs from north to southwest, a lower one from east to west, and four round
 * loops join them. All decks follow the mapped centre lines; heights are metres above the middle.
 */
import {
  lathe,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  road: {
    slot: 'roof',
    localRef: 'palette:#ffffff',
    name: 'worn asphalt',
    roughness: 0.94,
    metallic: 0,
  },
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  paint: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'painted parapet and lane lines',
    roughness: 0.85,
    metallic: 0,
  },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
};

const ASPHALT = rgb('77787a'),
  CONCRETE = rgb('b3b1a9'),
  SOFFIT = rgb('9c9a93'),
  WHITE = rgb('e4e2da'),
  BLACK = rgb('2d2e30'),
  FAR_RAIL = rgb('9b9a94'),
  MAST = rgb('8f9496');
const FOOT = -5,
  DEPTH = 1.6;

/** Centre lines of the bridge carriageways from OpenStreetMap, metres east and south of the middle. */
const LINES = {
  east: [
    [26, -550.3],
    [16.2, -497.8],
    [8, -442.8],
    [2.9, -401.6],
    [0, -346.9],
    [1.5, -283.8],
    [2.8, -250.1],
    [4.6, -221.3],
    [8.6, -166.7],
    [13.9, -112.2],
    [14.5, -84.1],
    [14.1, -66.6],
    [14, -46.5],
    [10.7, -31.3],
    [0.5, 18.6],
    [-5.3, 31.3],
    [-24.7, 63.8],
    [-35.5, 80.2],
    [-53.7, 98.1],
    [-78.8, 119.4],
    [-109.8, 143.2],
    [-135.5, 157.3],
    [-162.8, 170.6],
    [-184.4, 185],
    [-214.7, 207],
    [-222.3, 215.4],
    [-240.2, 239.4],
  ],
  west: [
    [-254.7, 233.8],
    [-238.4, 214.5],
    [-230.4, 205.4],
    [-222.6, 197.2],
    [-213.9, 188.8],
    [-201.2, 178.5],
    [-187, 168.4],
    [-172.4, 159.5],
    [-144.6, 145.7],
    [-132.5, 139.9],
    [-120, 132.8],
    [-111.3, 127.5],
    [-100.3, 119.5],
    [-93.9, 114.5],
    [-84.3, 105.8],
    [-72.6, 96.7],
    [-59.7, 83.8],
    [-52.2, 76.2],
    [-29.6, 42.3],
    [-19.4, 18.3],
    [-8.2, -7.5],
    [-3.5, -27.7],
    [-2.4, -43.6],
    [-2.8, -55.6],
    [-3.5, -71.6],
    [-4, -92.7],
    [-5.5, -142.4],
    [-9, -197.5],
    [-12.7, -240.6],
    [-13.7, -284.1],
    [-12.7, -348.9],
    [-7.7, -413.2],
    [-4.5, -447.8],
    [1.8, -487.7],
    [14.1, -549.8],
  ],
  low: [
    [219.1, -34.6],
    [134.1, -31.1],
    [70.6, -30.9],
    [40.8, -28.3],
    [18.8, -25.6],
    [-4.3, -23.5],
    [-65.7, -15.3],
    [-97.3, -9.1],
    [-116.7, -8.2],
    [-148.6, -8.6],
  ],
  back: [
    [-4, -92.7],
    [-13.9, -110.5],
    [-22.8, -120.1],
    [-35.2, -128],
    [-46.5, -130.9],
    [-56.9, -132.1],
    [-67.3, -129.6],
    [-79.4, -122.9],
    [-88, -115.5],
    [-94.4, -106.7],
    [-98.9, -92.6],
    [-99.8, -79.8],
    [-97.3, -67],
    [-91.6, -54],
    [-82.7, -45.6],
    [-70.7, -37],
    [-59, -32],
    [-34.6, -32.5],
    [18.1, -38.9],
    [59.8, -42.6],
    [101.9, -43.5],
    [223, -45.7],
    [237.8, -47.9],
  ],
  ramp: [
    [-69.8, -123.4],
    [-58.4, -115.3],
    [-46.2, -102],
    [-34.2, -88.1],
    [-27.7, -80.8],
    [-14.1, -68.6],
    [-6.2, -64],
    [6.4, -57.4],
    [22.7, -54],
    [39.2, -53.2],
    [59.4, -52.8],
    [76.5, -53.8],
    [146.6, -52.5],
    [174.2, -52.2],
    [212.3, -50.4],
    [223, -45.7],
  ],
  loopNE: [
    [76.5, -53.8],
    [91.4, -63.3],
    [101.6, -75.4],
    [106.1, -85.3],
    [108.1, -100.9],
    [106.5, -109.7],
    [101.8, -124.5],
    [94.8, -133.4],
    [84.4, -141.5],
    [74.6, -146.4],
    [64.2, -148.5],
    [52.6, -148.4],
    [42.6, -146.4],
    [34.7, -142.5],
    [26.8, -136.6],
    [18.5, -127.4],
    [13.9, -112.2],
  ],
  loopSW: [
    [-65.7, -15.3],
    [-74.9, -7.9],
    [-84.3, -3.9],
    [-103.5, 0.5],
    [-111.5, 4.1],
    [-117.5, 10.7],
    [-122.3, 18.1],
    [-125.3, 27],
    [-126.2, 39.4],
    [-124.2, 52.4],
    [-114.7, 66.6],
    [-104, 73.9],
    [-90.9, 79.4],
    [-78.1, 81],
    [-69, 79.1],
    [-52.2, 76.2],
  ],
  loopSE: [
    [0.5, 18.6],
    [0.7, 27.2],
    [2.7, 34.9],
    [7.9, 47.4],
    [21.9, 57.3],
    [32.1, 60.6],
    [41.3, 60.9],
    [52.7, 58.7],
    [63.7, 55.1],
    [71.3, 49.7],
    [78.3, 41.9],
    [84.2, 31.6],
    [87, 21.8],
    [87.7, 12],
    [84.9, -0.1],
    [80, -9.8],
    [71.5, -16.9],
    [61.5, -22.3],
    [40.8, -28.3],
  ],
};
/** Streets on the ground that the columns must leave free. */
const GROUND = [
  [
    [20.7, -463.6],
    [14.8, -412.1],
    [12.5, -329.4],
    [12.7, -257.6],
    [14.3, -238.3],
    [15.7, -206.5],
    [19, -187.4],
    [22.8, -170.9],
    [26.2, -158.8],
    [30.2, -148.9],
    [35.7, -139.2],
    [40.1, -134.2],
    [44.6, -130],
    [50.5, -125.5],
    [61.8, -118.6],
    [75.3, -111.1],
    [92.8, -102.6],
    [113.6, -92.4],
    [129.9, -85.3],
    [149.7, -77.1],
    [162.3, -72.9],
    [179.4, -68.2],
  ],
  [
    [176.3, -10.7],
    [169.5, -8.4],
    [156.7, -3.4],
    [144.9, 1.4],
    [133.9, 6.7],
    [121.3, 12.3],
    [110.3, 17.1],
    [106.3, 18.8],
    [94.8, 24.2],
    [65.6, 40.2],
    [49.9, 48.7],
    [38.6, 55.4],
    [18.6, 68],
    [4.4, 77.6],
    [-31.1, 101.6],
    [-33.1, 103],
    [-45.7, 112],
    [-61.8, 124],
    [-84.7, 141.7],
    [-96.7, 151.4],
    [-110.4, 162.4],
    [-113.2, 163.9],
    [-137.3, 176.4],
  ],
  [
    [-119, -145.7],
    [-89.5, -145.1],
    [-51.2, -143.3],
    [-44.4, -144.1],
    [-36.5, -147.7],
    [-28.4, -154],
    [-20, -170.4],
    [-18.1, -186.9],
    [-20.2, -213.7],
    [-20.8, -221.5],
    [-22, -233.2],
    [-22.7, -254.8],
    [-24.4, -289.3],
    [-21.4, -346],
    [-19.8, -393.3],
    [-15.5, -439.6],
  ],
  [
    [14.3, -238.3],
    [-22, -233.2],
  ],
  [
    [-5.1, 44.2],
    [-3.8, 42.7],
    [-1.8, 40.9],
    [0.8, 39.2],
    [6.6, 36.4],
    [11.2, 34.5],
    [17.5, 31.7],
    [20.2, 30.2],
    [23.3, 28.2],
    [25.4, 26.5],
    [28.8, 23.7],
    [31.6, 20.8],
    [34.2, 17.6],
    [39.7, 8.8],
    [42.2, 4.5],
    [44.5, 1],
    [46.7, -1.7],
    [48.9, -3.7],
  ],
  [
    [58.5, -9.9],
    [59.3, -8.2],
    [59.5, -6.4],
    [59.2, -5.2],
    [59.1, -4.5],
    [58.1, -3],
    [56.7, -1.8],
    [54.9, -1.1],
    [53, -1],
    [51.2, -1.6],
    [49.6, -2.7],
    [48.9, -3.7],
    [48.5, -4.2],
    [48, -6.1],
    [48.1, -8],
    [48.9, -9.7],
    [50.2, -11.1],
    [51.8, -12],
    [53.6, -12.4],
    [55.5, -12.1],
    [57.1, -11.2],
    [58.5, -9.9],
  ],
  [
    [59.2, -5.2],
    [62.9, -4.1],
    [67, -3.2],
    [72.6, -2.3],
    [77, -1.9],
    [81.4, -1.9],
    [91, -2.3],
    [100.6, -2.9],
    [106.4, -3.6],
    [112.1, -4.3],
  ],
  [
    [176.3, -10.7],
    [171.1, -11.4],
    [165.5, -11.8],
    [159.4, -12],
    [152.9, -11.5],
    [147.6, -11],
    [142.6, -10.2],
    [134.9, -8.5],
    [129.6, -7.4],
    [122.4, -6],
    [115.7, -4.8],
    [112.1, -4.3],
  ],
  [
    [51.8, -12],
    [48.9, -61.2],
    [48.2, -69.4],
    [47.1, -78.2],
    [44.7, -90.8],
    [42.1, -99.8],
    [40.9, -102.6],
    [32.8, -121.2],
  ],
  [
    [32.8, -121.2],
    [27.4, -122.7],
    [23.9, -123.7],
    [14.1, -128.8],
    [4.9, -139.8],
    [-0.9, -148.4],
    [-5.1, -155.5],
    [-7, -159.2],
    [-9.5, -165.2],
    [-11.5, -171.2],
    [-12.7, -176.6],
    [-14.6, -187],
    [-16.7, -199.1],
    [-18.1, -205.8],
    [-20.2, -213.7],
  ],
  [
    [-73.5, 24.4],
    [-67.2, 22.9],
    [-61.1, 22.1],
    [-53.2, 22.5],
    [-44.6, 24.4],
    [-37.6, 26.7],
    [-33.8, 28.3],
    [-12.9, 38.7],
    [-10.2, 40.3],
    [-8, 41.8],
    [-5.1, 44.2],
  ],
  [
    [-133.4, 52.8],
    [-136.2, 40.4],
    [-138.7, 29.8],
    [-143.2, 19],
    [-146.6, 13.6],
    [-151.9, 7.3],
    [-157.3, 2.3],
    [-166.2, -5.5],
    [-180.9, -12.2],
  ],
  [
    [-180.6, 149.9],
    [-170.8, 146.7],
    [-162.3, 142.8],
    [-154.9, 138.5],
    [-150.4, 134.7],
    [-146, 129.4],
    [-141.9, 122.9],
    [-139.9, 118.4],
    [-137.3, 111.7],
    [-134.3, 102.5],
    [-134, 100],
    [-133.3, 96.7],
    [-132.2, 90.7],
    [-131.6, 83.3],
    [-131.3, 76.8],
    [-132, 67.2],
    [-133.4, 52.8],
  ],
  [
    [-113.2, 163.9],
    [-132.3, 131.9],
    [-133.2, 129.9],
    [-134.1, 126.8],
    [-134.3, 125],
    [-133.6, 122.8],
    [-130.2, 115.9],
    [-130.4, 114.4],
    [-130.7, 113.1],
    [-134.3, 102.5],
  ],
  [
    [-134.3, 102.5],
    [-121.4, 106.7],
    [-96.7, 151.4],
  ],
  [
    [-95.7, 60.9],
    [-88.5, 57.2],
    [-83.7, 45.5],
    [-80.7, 39.9],
    [-76.8, 34.7],
    [-73.7, 31.5],
    [-73.5, 24.4],
  ],
  [
    [-95.7, 60.9],
    [-96.5, 54.3],
    [-91.5, 41.1],
    [-89.2, 36.7],
    [-86.2, 31.8],
    [-80.4, 25.1],
    [-73.5, 24.4],
  ],
  [
    [-121.4, 106.7],
    [-111.9, 90.1],
    [-95.7, 60.9],
  ],
  [
    [32.8, -121.2],
    [37.1, -126.2],
  ],
  [
    [-5.1, 44.2],
    [-6, 45.1],
    [-8, 47.9],
    [-11.3, 54.2],
    [-15.9, 64.1],
    [-21.3, 76],
    [-24.6, 84.5],
    [-28.2, 93.2],
    [-30.6, 98.4],
    [-33.1, 103],
  ],
  [
    [44.6, -130],
    [41.2, -128.7],
    [37.1, -126.2],
  ],
  [
    [-119, -145.7],
    [-102.9, -137.2],
    [-89.3, -132.6],
    [-69.8, -123.4],
  ],
  [
    [-148.6, -8.6],
    [-180.9, -12.2],
  ],
];
/** Light masts in the middle of the four loops. */
const MASTS = [
  [62, -101],
  [-55, -84],
  [-84, 39],
  [44, 19],
];

/** Smooth line through all given points, cut into steps: short ones in bends, long ones on straights. */
function trace(points, bend, straight) {
  const out = [];
  const n = points.length;
  for (let i = 0; i + 1 < n; i++) {
    const a = points[Math.max(0, i - 1)],
      b = points[i],
      c = points[i + 1],
      d = points[Math.min(n - 1, i + 2)];
    const len = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const la = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])),
      lc = Math.max(1, Math.hypot(d[0] - c[0], d[1] - c[1]));
    const m0 = [0, 1].map((k) => (i ? ((c[k] - a[k]) / (la + len)) * len : c[k] - b[k])),
      m1 = [0, 1].map((k) => (i + 2 < n ? ((d[k] - b[k]) / (lc + len)) * len : c[k] - b[k]));
    const cos = (m0[0] * m1[0] + m0[1] * m1[1]) / (Math.hypot(...m0) * Math.hypot(...m1) || 1);
    const turn = Math.acos(Math.min(1, Math.max(-1, cos)));
    const parts = Math.max(1, Math.ceil(Math.max(len / straight, (turn * 48) / bend)));
    for (let k = 0; k < parts; k++) {
      const t = k / parts,
        t2 = t * t,
        t3 = t2 * t;
      out.push(
        [0, 1].map(
          (q) =>
            (2 * t3 - 3 * t2 + 1) * b[q] +
            (t3 - 2 * t2 + t) * m0[q] +
            (3 * t2 - 2 * t3) * c[q] +
            (t3 - t2) * m1[q],
        ),
      );
    }
  }
  out.push(points[n - 1]);
  // Very short steps, from closely mapped points, are joined.
  const least = bend * 0.55;
  return out.filter((p, i) => {
    if (i === 0 || i === out.length - 1) return true;
    const last = out.keep ?? out[0];
    if (Math.hypot(p[0] - last[0], p[1] - last[1]) < least) return false;
    out.keep = p;
    return true;
  });
}

/** Height curve through [distance or x, height] keys without overshoot. */
function curve(keys) {
  const n = keys.length,
    slope = keys.slice(1).map((k, i) => (k[1] - keys[i][1]) / (k[0] - keys[i][0]));
  const m = keys.map((_, i) => {
    if (i === 0 || i === n - 1) return i ? slope[n - 2] : slope[0];
    const a = slope[i - 1],
      b = slope[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return (x) => {
    if (x <= keys[0][0]) return keys[0][1];
    if (x >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (x > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0],
      t = (x - keys[i][0]) / h,
      t2 = t * t,
      t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * keys[i][1] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (3 * t2 - 2 * t3) * keys[i + 1][1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

/** Upper level, by distance along the eastern carriageway from its northern end. */
const upper = curve([
  [0, 0.75],
  [60, 1.4],
  [300, 9.2],
  [440, 13.1],
  [520, 14],
  [590, 13.2],
  [660, 11],
  [835, 6.9],
  [868, 6.2],
  [911, 4.7],
]);
/** Lower level, by the distance east of the middle. */
const lower = curve([
  [-149, 4],
  [-127, 4.9],
  [-105, 5.9],
  [-60, 7.5],
  [0, 7.5],
  [40, 6.7],
  [105, 3.9],
  [190, 0.2],
  [238, -0.55],
]);
const lengths = (line) => {
  const s = [0];
  for (let i = 1; i < line.length; i++)
    s.push(s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return s;
};
const AXIS = trace(LINES.east, 6, 20),
  AXIS_S = lengths(AXIS);
/** Distance along the upper axis of the point of it that is nearest to [x, z]. */
function along([x, z]) {
  let best = [Infinity, 0];
  for (let i = 0; i + 1 < AXIS.length; i++) {
    const [a, b] = [AXIS[i], AXIS[i + 1]],
      u = b[0] - a[0],
      v = b[1] - a[1],
      t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)));
    const d = Math.hypot(x - a[0] - u * t, z - a[1] - v * t);
    if (d < best[0]) best = [d, AXIS_S[i] + t * Math.hypot(u, v)];
  }
  return best[1];
}
const onUpper = (p) => upper(along(p)),
  onLower = (p) => lower(p[0]);
const ease = (t) => t * t * (3 - 2 * t);

/** name: [half width, height rule, stretches (share of the length) that stand on walls] */
const DECKS = {
  east: { wide: 6, height: onUpper, walls: [0.115, 0.885] },
  west: { wide: 6, height: onUpper, walls: [0.1, 0.885] },
  low: { wide: 5, height: onLower, walls: [0.16, 0.86] },
  back: {
    wide: 5,
    from: 'west',
    walls: [0, 0.8],
    // The northwestern loop comes down from the upper level, then follows the lower one.
    height: (p, s) => {
      const t = Math.min(1, s / 208);
      return t < 1 ? 13.55 + (7.5 - 13.55) * (0.65 * t + 0.35 * ease(t)) : onLower(p);
    },
  },
  ramp: {
    wide: 4.2,
    to: 'back',
    walls: [0.12, 0.66],
    height: (p, s) => {
      const t = Math.min(1, s / 128);
      return t < 1 ? 4.1 + (lower(24) - 4.1) * ease(t) : onLower(p);
    },
  },
  loopNE: { wide: 4.3, from: 'ramp', to: 'east' },
  loopSW: { wide: 4.3, from: 'low', to: 'west' },
  loopSE: { wide: 4.3, from: 'east', to: 'low' },
};
const link = (a, b, t) => a + (b - a) * (0.7 * t + 0.3 * ease(t));
/** Decks that share a middle barrier. */
const PAIRS = { east: 'west', back: 'low' };

function layout(bend, straight) {
  const decks = Object.entries(DECKS).map(([name, d]) => ({
    name,
    ...d,
    line: trace(LINES[name], bend, straight),
    cuts: [],
    shut: [[], []],
  }));
  const named = Object.fromEntries(decks.map((d) => [d.name, d]));
  const joints = decks.flatMap((guest) =>
    [
      [0, guest.from],
      [1, guest.to],
    ]
      .filter(([, name]) => name)
      .map(([end, name]) => joint(guest, end, named[name])),
  );
  // Both decks get a station where the ramp leaves the edge, and one where the two edges part.
  for (const { guest, end, host, ways, marks } of joints) {
    guest.cuts.push(...marks.map((m) => m.p));
    guest[end ? 'last' : 'first'] = marks[0].p;
    host.cuts.push(...marks.map((m) => m.q));
    host.shut[ways[1]].push(marks.map((m) => m.q));
    guest.shut[ways[0]].push(marks.map((m) => m.p));
  }
  for (const deck of decks) {
    deck.line = stations(deck, bend * 0.4);
    deck.s = lengths(deck.line);
    deck.all = deck.s.at(-1);
    deck.sides = sidesOf(deck.line);
    deck.shut = deck.shut.map((list) =>
      list.map((ends) => ends.map((p) => deck.s[project(p, deck.line).k]).sort((a, b) => a - b)),
    );
  }
  // Heights: a ramp has the height of the deck beside it until the two part.
  for (const name of ['east', 'west', 'low', 'back', 'ramp', 'loopNE', 'loopSW', 'loopSE']) {
    const deck = named[name],
      n = deck.line.length,
      own = joints.filter((q) => q.guest === deck);
    deck.heights = deck.height
      ? deck.line.map((p, i) => deck.height(p, deck.s[i]))
      : new Array(n).fill(0);
    const fixed = own.map(({ end, host, marks }) => {
      const k = project(marks[1].p, deck.line).k;
      return { end, k, rule: deck.heights[k], level: (i) => heightOn(host, deck.line[i]) };
    });
    if (!deck.height) {
      const [a, b] = fixed,
        ya = a.level(a.k),
        yb = b.level(b.k);
      for (let i = a.k; i <= b.k; i++)
        deck.heights[i] = link(ya, yb, (deck.s[i] - deck.s[a.k]) / (deck.s[b.k] - deck.s[a.k]));
    }
    for (const { end, k, rule, level } of fixed) {
      if (deck.height) {
        const more = level(k) - rule;
        for (let i = k; i >= 0 && i < n; i += end ? -1 : 1)
          deck.heights[i] += more * (1 - ease(Math.min(1, Math.abs(deck.s[i] - deck.s[k]) / 50)));
      }
      for (let i = k; i >= 0 && i < n; i += end ? 1 : -1) deck.heights[i] = level(i);
    }
  }
  for (const deck of decks)
    deck.reach = deck.line.map((_, i) => [0, 1].map((way) => beside(deck, i, way, named)));
  for (const { guest, end, host, ways, marks } of joints) {
    const k = project(marks[1].p, guest.line).k,
      edge = edgeOf(host, ways[1]);
    for (let i = k; i >= 0 && i < guest.line.length; i += end ? 1 : -1) {
      const half = across(guest.line[i], guest.sides[i], ways[0], edge);
      guest.reach[i][ways[0]] = {
        half: Math.max(-guest.wide, Math.min(guest.wide, half)),
        open: true,
      };
    }
  }
  return decks;
}

const sidesOf = (line) =>
  line.map((_, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
const edgeOf = ({ line, wide, sides = sidesOf(line) }, way) =>
  line.map((p, i) => p.map((v, k) => v + sides[i][k] * (way ? wide : -wide)));
/** Nearest place on a line: distance, segment i with share t, nearest station k. */
function project(p, line) {
  let best = { d: Infinity };
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      u = b[0] - a[0],
      v = b[1] - a[1],
      t = Math.min(1, Math.max(0, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v))),
      q = [a[0] + u * t, a[1] + v * t],
      d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < best.d) best = { d, i, t, q, k: t > 0.5 ? i + 1 : i };
  }
  return best;
}
function heightOn(deck, p) {
  const { i, t } = project(p, deck.line);
  return deck.heights[i] + (deck.heights[i + 1] - deck.heights[i]) * t;
}
/** How far it is from p, square to its own line, to another line. */
function across(p, side, way, line) {
  const nx = way ? side[0] : -side[0],
    nz = way ? side[1] : -side[1];
  let best = Infinity;
  for (let k = 0; k + 1 < line.length; k++) {
    const [a, b] = [line[k], line[k + 1]],
      ux = b[0] - a[0],
      uz = b[1] - a[1],
      det = nx * uz - nz * ux;
    if (Math.abs(det) < 0.4 * Math.hypot(ux, uz)) continue;
    const t = ((a[0] - p[0]) * uz - (a[1] - p[1]) * ux) / det,
      q = ((a[0] - p[0]) * nz - (a[1] - p[1]) * nx) / det;
    if (q > -0.001 && q < 1.001 && Math.abs(t) < Math.abs(best)) best = t;
  }
  return best;
}
/** The line with a station at every cut, and without the parts before the first or after the last. */
function stations({ line, cuts, first, last }, least) {
  let out = line.map((p) => ({ p }));
  for (const c of cuts) {
    const { i, q } = project(
      c,
      out.map((o) => o.p),
    );
    out.splice(i + 1, 0, { p: q, held: true });
  }
  const index = (c) => {
    let best = 0;
    out.forEach((o, i) => {
      if (
        Math.hypot(o.p[0] - c[0], o.p[1] - c[1]) <
        Math.hypot(out[best].p[0] - c[0], out[best].p[1] - c[1])
      )
        best = i;
    });
    return best;
  };
  const i1 = last ? index(last) : out.length - 1;
  out = out.slice(first ? index(first) : 0, i1 + 1);
  out = out.filter(
    (o, i) =>
      o.held ||
      i === 0 ||
      i === out.length - 1 ||
      !out.some(
        (h, k) =>
          (h.held || k === 0 || k === out.length - 1) &&
          Math.hypot(h.p[0] - o.p[0], h.p[1] - o.p[1]) < least,
      ),
  );
  return out.map((o) => o.p);
}
/** Where a ramp leaves the edge of its host (its outer side first), and where the two part. */
function joint(guest, end, host) {
  const line = end ? [...guest.line].reverse() : guest.line,
    fine = [];
  for (let i = 0; i + 1 < line.length && fine.length < 1500; i++) {
    const parts = Math.max(
      1,
      Math.ceil(Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]) / 0.25),
    );
    for (let k = 0; k < parts; k++)
      fine.push(line[i].map((v, q) => v + ((line[i + 1][q] - v) * k) / parts));
  }
  const clear = fine.find((p) => project(p, host.line).d > 3.5),
    toHost = project(clear, host.line);
  const sides = sidesOf(host.line)[toHost.i],
    hostWay = (clear[0] - toHost.q[0]) * sides[0] + (clear[1] - toHost.q[1]) * sides[1] > 0 ? 1 : 0,
    edge = edgeOf(host, hostWay);
  const at = project(clear, guest.line),
    own = sidesOf(guest.line)[at.i],
    guestWay = (toHost.q[0] - clear[0]) * own[0] + (toHost.q[1] - clear[1]) * own[1] > 0 ? 1 : 0;
  const marks = [];
  for (const aim of [-guest.wide, guest.wide]) {
    const p = fine.find((c, i) => {
      if (i < 2) return false;
      const a = fine[i - 1],
        b = fine[Math.min(fine.length - 1, i + 1)],
        l = (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) * (end ? -1 : 1);
      const f = across(c, [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], guestWay, edge);
      return f !== Infinity && f >= aim;
    });
    const near = project(p, guest.line),
      side = sidesOf(guest.line)[near.k],
      d = (guestWay ? 1 : -1) * aim,
      e = [p[0] + side[0] * d, p[1] + side[1] * d];
    marks.push({ p, q: project(e, host.line).q });
  }
  return { guest, end, host, ways: [guestWay, hostWay], marks };
}

/** How far a deck reaches on one side: the two carriageways of one bridge meet halfway, until they part. */
function beside(deck, i, way, named) {
  const best = { half: deck.wide, open: true },
    name = PAIRS[deck.name] ?? Object.keys(PAIRS).find((k) => PAIRS[k] === deck.name),
    other = named[name];
  if (!other) return best;
  const t = across(deck.line[i], deck.sides[i], way, other.line);
  if (t < 1 || t > 24 || Math.abs(heightOn(other, deck.line[i]) - deck.heights[i]) > 1.3)
    return best;
  const most = deck.wide + other.wide + (deck.wide > 5.5 ? 7 : 3),
    open = t > most;
  return {
    half: open ? Math.max(deck.wide, most / 2 - (t - most)) : t / 2,
    open,
    mate: name,
    gap: t,
  };
}

const at = (deck, i, d, up = 0) => [
  deck.line[i][0] + deck.sides[i][0] * d,
  deck.heights[i] + up,
  deck.line[i][1] + deck.sides[i][1] * d,
];
const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
/** A quad from its four corners; `flip` turns it round. */
function face(out, slot, a, b, c, d, color, flip = false) {
  const p = flip ? [d, c, b, a] : [a, b, c, d];
  sheet(out, slot, p[0], p[1], p[2], color);
  sheet(out, slot, p[0], p[2], p[3], color);
}
/** A triangle, unless it has no area. */
function sheet(out, slot, a, b, c, color) {
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const size = Math.hypot(
    u[1] * w[2] - u[2] * w[1],
    u[2] * w[0] - u[0] * w[2],
    u[0] * w[1] - u[1] * w[0],
  );
  if (size > 0.004) tri(out, slot, a, b, c, color);
}

function drawDeck(out, deck, detail) {
  const n = deck.line.length;
  const walled = (i) => {
    const t = (deck.s[i] + deck.s[i + 1]) / 2 / deck.all;
    return deck.walls ? t < deck.walls[0] || t > deck.walls[1] : false;
  };
  for (let i = 0; i + 1 < n; i++) {
    const j = i + 1,
      l0 = -deck.reach[i][0].half,
      l1 = -deck.reach[j][0].half,
      r0 = deck.reach[i][1].half,
      r1 = deck.reach[j][1].half;
    if (r0 - l0 < 0.1 && r1 - l1 < 0.1) continue;
    face(out, 'road', at(deck, i, r0), at(deck, j, r1), at(deck, j, l1), at(deck, i, l0), ASPHALT);
    const wall = walled(i);
    if (detail && !wall)
      face(
        out,
        'deck',
        at(deck, i, l0 * 0.72, -DEPTH),
        at(deck, j, l1 * 0.72, -DEPTH),
        at(deck, j, r1 * 0.72, -DEPTH),
        at(deck, i, r0 * 0.72, -DEPTH),
        SOFFIT,
      );
    for (const [way, e0, e1] of [
      [0, l0, l1],
      [1, r0, r1],
    ]) {
      const sign = way ? 1 : -1,
        middle = (deck.s[i] + deck.s[j]) / 2,
        open =
          (deck.reach[i][way].open || deck.reach[j][way].open) &&
          !deck.shut[way].some(([a, b]) => middle > a && middle < b),
        flip = way === 0;
      const P = (d0, d1, u, w) => [at(deck, i, e0 + sign * d0, u), at(deck, j, e1 + sign * d1, w)];
      if (!open) {
        // Inner edge of the box below a shared deck.
        if (detail && !wall) {
          // Two carriageways of one bridge overlap a little below, so that no slit stays open.
          const lap = deck.reach[i][way].mate ? 0.2 : 0,
            [a, b] = P(lap, lap, -0.5, -0.5);
          face(
            out,
            'deck',
            a,
            b,
            at(deck, j, e1 * 0.72, -DEPTH),
            at(deck, i, e0 * 0.72, -DEPTH),
            SOFFIT,
            !flip,
          );
          if (!deck.reach[i][way].mate) {
            const [c, d] = P(0, 0, 0, 0);
            face(out, 'deck', a, b, d, c, CONCRETE, flip);
          }
        } else if (detail) {
          // The approach of the other carriageway may end earlier and leave this side in view.
          const [a, b] = P(0, 0, -0.03, -0.03);
          face(out, 'deck', [a[0], FOOT, a[2]], [b[0], FOOT, b[2]], b, a, CONCRETE, flip);
        }
        continue;
      }
      const rim = detail ? 0.95 : 0,
        out0 = detail ? 0.3 : 0;
      const [ta, tb] = P(out0, out0, rim, rim);
      if (wall) {
        const a = [ta[0], FOOT, ta[2]],
          b = [tb[0], FOOT, tb[2]];
        face(out, 'deck', a, b, tb, ta, CONCRETE, flip);
      } else {
        const [a, b] = P(out0, out0, detail ? -0.5 : -DEPTH, detail ? -0.5 : -DEPTH);
        face(out, 'deck', a, b, tb, ta, CONCRETE, flip);
        if (detail)
          face(
            out,
            'deck',
            at(deck, i, e0 * 0.72, -DEPTH),
            at(deck, j, e1 * 0.72, -DEPTH),
            b,
            a,
            SOFFIT,
            flip,
          );
      }
      if (!detail) continue;
      const [ia, ib] = P(0, 0, 0.95, 0.95),
        [fa, fb] = P(0, 0, 0, 0);
      face(out, 'deck', ta, tb, ib, ia, detail > 1 ? CONCRETE : FAR_RAIL, flip);
      const len = deck.s[j] - deck.s[i],
        parts = detail > 1 ? Math.max(1, Math.round(len / 2.6)) : 1;
      for (let k = 0; k < parts; k++) {
        const u = k / parts,
          v = (k + 1) / parts;
        face(
          out,
          'paint',
          mix(ia, ib, u),
          mix(ia, ib, v),
          mix(fa, fb, v),
          mix(fa, fb, u),
          detail > 1 ? ((k + (i % 2) * (parts % 2)) % 2 ? BLACK : WHITE) : FAR_RAIL,
          flip,
        );
      }
    }
    // Abutment, where the walls of the approach end and the free spans begin.
    if (i && detail && walled(i - 1) !== wall) {
      const a = at(deck, i, l0 - 0.3),
        b = at(deck, i, r0 + 0.3);
      face(out, 'deck', [a[0], FOOT, a[2]], [b[0], FOOT, b[2]], b, a, CONCRETE, !wall);
    }
    // Barrier between the carriageways of one deck.
    const mate = deck.reach[i][0].mate === PAIRS[deck.name] ? 0 : 1;
    if (detail && PAIRS[deck.name] && deck.reach[i][mate].mate === PAIRS[deck.name]) {
      const other = deck.reach[j][mate];
      if (other.mate === PAIRS[deck.name] && deck.reach[i][mate].gap > 8 && other.gap > 8) {
        const s = mate ? 1 : -1,
          c0 = s * deck.reach[i][mate].half,
          c1 = s * other.half,
          q = (d, u) => [at(deck, i, c0 + d, u), at(deck, j, c1 + d, u)];
        const [a, b] = q(-0.25, -0.05),
          [c, d] = q(-0.25, 0.8),
          [e, f] = q(0.25, 0.8),
          [g, h] = q(0.25, -0.05);
        face(out, 'paint', a, b, d, c, WHITE, true);
        face(out, 'paint', c, d, f, e, WHITE, true);
        face(out, 'paint', e, f, h, g, WHITE, true);
      }
    }
  }
  if (detail > 1) lanes(out, deck);
  for (const [i, way] of [
    [0, -1],
    [n - 1, 1],
  ]) {
    const l = -deck.reach[i][0].half - 0.3,
      r = deck.reach[i][1].half + 0.3;
    if (r - l < 1.2 || !walled(i ? n - 2 : 0)) continue;
    // The parapets are closed at their ends.
    if (detail)
      for (const [d, side] of [
        [l, 0],
        [r - 0.3, 1],
      ])
        if (deck.reach[i][side].open)
          face(
            out,
            'deck',
            at(deck, i, d),
            at(deck, i, d + 0.3),
            at(deck, i, d + 0.3, 0.95),
            at(deck, i, d, 0.95),
            CONCRETE,
            way > 0,
          );
    const a = at(deck, i, l),
      b = at(deck, i, r);
    face(out, 'deck', [a[0], FOOT, a[2]], [b[0], FOOT, b[2]], b, a, CONCRETE, way > 0);
  }
}

/** Broken white lines between the lanes. */
function lanes(out, deck) {
  const step = 13,
    rows = deck.wide > 5.5 ? [-1.9, 1.9] : [0];
  let i = 0;
  for (let s = 4; s + 4 < deck.all; s += step) {
    while (deck.s[i + 1] < s) i++;
    if (deck.s[i + 1] < s + 3.6 && i + 2 < deck.line.length) {
      if (deck.s[i + 1] - s < 1.8) i++;
    }
    const span = deck.s[i + 1] - deck.s[i],
      u = Math.max(0, (s - deck.s[i]) / span),
      v = Math.min(1, u + 3.6 / span);
    for (const d of rows) {
      if (
        deck.reach[i][0].half < 1.5 - Math.min(0, d) ||
        deck.reach[i][1].half < 1.5 + Math.max(0, d)
      )
        continue;
      const p = (t, e) => mix(at(deck, i, d + e, 0.035), at(deck, i + 1, d + e, 0.035), t);
      face(out, 'paint', p(u, 0.09), p(v, 0.09), p(v, -0.09), p(u, -0.09), WHITE);
    }
  }
}

const near = (p, line, d) => {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]],
      u = b[0] - a[0],
      v = b[1] - a[1],
      t = Math.min(1, Math.max(0, ((p[0] - a[0]) * u + (p[1] - a[1]) * v) / (u * u + v * v || 1)));
    if (Math.hypot(p[0] - a[0] - u * t, p[1] - a[1] - v * t) < d) return true;
  }
  return false;
};

/** Columns under every free deck, clear of the lower decks and of the streets on the ground. */
function piers(out, decks, detail) {
  const sides = detail > 1 ? 10 : 4,
    placed = [];
  for (const deck of decks) {
    if (deck.name === 'west' || deck.name === 'low') continue;
    const step = deck.wide > 5.5 ? 25 : 21;
    for (let s = step * 0.6; s < deck.all - 4; s += step) {
      for (const shift of [0, 4, -4, 8, -8]) {
        const q = s + shift;
        if (q < 0 || q > deck.all) continue;
        const share = q / deck.all;
        if (deck.walls && (share < deck.walls[0] || share > deck.walls[1])) break;
        let i = 0;
        while (deck.s[i + 1] < q) i++;
        const t = (q - deck.s[i]) / (deck.s[i + 1] - deck.s[i]);
        // One wide pier carries both carriageways of a pair.
        const mate = PAIRS[deck.name],
          way = [0, 1].find((w) => deck.reach[i][w].mate === mate && deck.reach[i][w].gap > 8);
        const shared = mate && way !== undefined;
        const middle = shared
          ? (way ? 1 : -1) * deck.reach[i][way].half
          : (deck.reach[i][1].half - deck.reach[i][0].half) / 2;
        const c = mix(at(deck, i, middle), at(deck, i + 1, middle), t),
          p = [c[0], c[2]],
          top = c[1] - DEPTH + 0.05;
        const radius = shared ? 1.5 : 1.05;
        const busy =
          decks.some(
            (o) =>
              o !== deck &&
              !(shared && o.name === mate) &&
              near(p, o.line, o.wide + radius + 0.7) &&
              Math.abs(o.heights[0] - 999) > 1 &&
              lowerAt(o, p) < c[1] - 2.5,
          ) ||
          GROUND.some((g) => near(p, g, 4.6 + radius)) ||
          placed.some((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) < 9);
        if (!shared && deck.reach[i][0].half + deck.reach[i][1].half < 6) break;
        if (busy) continue;
        placed.push(p);
        const cap = shared ? 5.2 : 2.3,
          side = deck.sides[i],
          dir = [side[1], -side[0]];
        lathe(
          out,
          'deck',
          p,
          [
            [FOOT, radius, radius],
            [detail > 1 ? top - 1.5 : top, radius, radius],
          ],
          sides,
          CONCRETE,
          {
            capTop: false,
          },
        );
        if (detail > 1) hammer(out, p, side, dir, cap, radius, top);
        break;
      }
    }
  }
}
function lowerAt(deck, p) {
  let best = [Infinity, 0];
  deck.line.forEach((q, i) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < best[0]) best = [d, deck.heights[i]];
  });
  return best[1];
}
/** Cap beam that widens from the column to both sides of the deck. */
function hammer(out, p, side, dir, cap, radius, top) {
  const P = (u, w, y) => [p[0] + side[0] * u + dir[0] * w, y, p[1] + side[1] * u + dir[1] * w];
  const low = [
      [-radius, -radius],
      [radius, -radius],
      [radius, radius],
      [-radius, radius],
    ],
    high = [
      [-cap, -radius],
      [cap, -radius],
      [cap, radius],
      [-cap, radius],
    ];
  const a = low.map(([u, w]) => P(u, w, top - 1.5)),
    b = high.map(([u, w]) => P(u, w, top - 0.55)),
    c = high.map(([u, w]) => P(u, w, top));
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    face(out, 'deck', a[i], a[j], b[j], b[i], CONCRETE);
    face(out, 'deck', b[i], b[j], c[j], c[i], CONCRETE);
  }
  face(out, 'deck', a[3], a[2], a[1], a[0], CONCRETE);
  face(out, 'deck', c[0], c[1], c[2], c[3], CONCRETE);
}

/** Tall light masts inside the loops, with the white saucer below the lamps. */
function masts(out, detail) {
  for (const [x, z] of MASTS) {
    const n = detail > 1 ? 8 : 4;
    lathe(
      out,
      'metal',
      [x, z],
      [
        [FOOT, 0.42, 0.42],
        [30.5, 0.16, 0.16],
      ],
      n,
      MAST,
    );
    lathe(
      out,
      'metal',
      [x, z],
      [
        [22.6, 0.4, 0.4],
        [23.3, 3.1, 3.1],
        [24.4, 0.25, 0.25],
      ],
      detail > 1 ? 14 : 6,
      WHITE,
      { capBottom: true },
    );
    if (detail > 1)
      lathe(
        out,
        'metal',
        [x, z],
        [
          [25.6, 0.9, 0.9],
          [26.1, 0.9, 0.9],
        ],
        8,
        MAST,
        { capBottom: true },
      );
  }
}

function interchange(out, detail) {
  const decks = layout(
    ...[
      [15, 120],
      [16, 60],
      [6, 17],
    ][detail],
  );
  for (const deck of decks) drawDeck(out, deck, detail);
  if (detail) piers(out, decks, detail);
  if (detail) masts(out, detail);
}
export function buildSkyline(out) {
  interchange(out, 0);
}
export function buildDistrict(out) {
  interchange(out, 1);
}
export function buildModel(out) {
  interchange(out, 2);
}
