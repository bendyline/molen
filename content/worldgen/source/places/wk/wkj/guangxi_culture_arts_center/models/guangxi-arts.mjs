/**
 * Guangxi Culture and Arts Center, Nanning: three halls under one white roof. The roof is a broad
 * brim whose edge rises and falls, and out of it grow three hills, one over each hall. Everything is
 * cut into parallel slices: each slice of a hill is a smooth arch a step higher or lower than the
 * next, with a dark louvred joint between them. Under the brim stand drums of slanting pale piers
 * and dark glass, on a gray stone base with wide stairs.
 *
 * Plan: the mapped roof outline and the three mapped hills (OpenStreetMap ways 819620330, 837932961,
 * 837932959 and 837932962). Shapes: the open photographs in reference-rights/open-review.md. Two of
 * them were fitted to the mapped outlines, which gives the direction of the slices.
 *
 * Frame: +X east, +Z south, Y = 0 at the reference height of the placement.
 */
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  slats: { slot: 'roof', graph: 'metal_painted', roughness: 0.62, metallic: 0.08 },
  louvre: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.05 },
  plinth: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92, metallic: 0 },
  wall: { slot: 'wall', graph: 'metal_painted', roughness: 0.75, metallic: 0.05 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.2 },
};
const white = ['d9dbd7', 'd5d8d3', 'dcdeda'].map(rgb);
// Mean colors of slices and joints together, for the closed steps of the skyline level.
const farHill = ['c6c9c5', 'c3c6c2', 'c9ccc8'].map(rgb);
const farBrim = rgb('b4b8b4');
const front = rgb('d2d5d1');
const back = rgb('b9bdb9');
const joint = rgb('858c8b');
const under = rgb('bfc2bd');
const pier = rgb('d6d6d0');
const glass = ['36434f', '3c4a57', '313d48'].map(rgb);
const stone = rgb('9d9b97');
const tread = rgb('a9a7a2');

const BASE = -7.6;
const DECK = 3.43;
const TOP = 50.75;

/** The mapped edge of the roof, east and south in meters. */
export const venueOutline = [
  [-6.1021, 80.7256],
  [-21.2432, 77.9727],
  [-37.4854, 79.6245],
  [-53.4523, 77.9727],
  [-74.9251, 70.8151],
  [-87.0379, 62.5564],
  [-94.7461, 52.6459],
  [-101.6284, 37.2296],
  [-103.5554, 21.8132],
  [-103.0048, 6.9475],
  [-85.3861, -34.8969],
  [-75.4756, -48.6615],
  [-60.6099, -57.4708],
  [-22.6196, -63.5272],
  [-6.6527, -67.3813],
  [4.9095, -75.0895],
  [22.5282, -96.0116],
  [30.787, -100.4163],
  [41.7986, -102.6186],
  [75.3842, -91.607],
  [84.7441, -83.8988],
  [89.6994, -72.8871],
  [87.2217, -27.1887],
  [87.497, -10.1206],
  [91.3511, 3.644],
  [102.9134, 37.2296],
  [104.2898, 48.7918],
  [102.3628, 60.3541],
  [88.0476, 87.8832],
  [77.036, 97.7937],
  [58.3161, 103.8501],
  [41.248, 101.6478],
];

/**
 * The hills: mapped outline, crown height, height of the brim round them, the rise of the slices from
 * the northwest end to the southeast end, and the arch of one slice from north to south.
 */
const HILLS = {
  opera: {
    ring: [[-44.3, 57.9], [-59.4, 54.9], [-72, 45.6], [-81.4, 31.5], [-85.2, 18.4], [-85.3, 1.3], [-78.6, -16.1], [-68.5, -30.6], [-55.1, -40.2], [-38.1, -44.5], [-20.3, -43.1], [-3.9, -34.5], [3.9, -23.1], [7.7, -10.9], [9.4, 10.2], [2.7, 29.6], [-6.5, 41.8], [-19.8, 51.6], [-31.7, 56.2]],
    crown: TOP,
    brim: 18.2,
    reach: 0.9,
    rise: [[0, 0.15], [0.045, 0.24], [0.085, 0.39], [0.125, 0.53], [0.17, 0.66], [0.21, 0.75], [0.25, 0.84], [0.33, 0.94], [0.4, 1], [0.5, 1], [0.65, 0.93], [0.8, 0.8], [0.9, 0.62], [1, 0.35]],
    arch: [[0, 0], [0.03, 0.13], [0.1, 0.38], [0.2, 0.67], [0.34, 0.97], [0.405, 1], [0.48, 0.97], [0.585, 0.82], [0.73, 0.61], [0.87, 0.39], [0.95, 0.18], [1, 0]],
  },
  concert: {
    ring: [[33.2, 78.4], [23.9, 63.4], [20.5, 46.7], [23.2, 32.7], [30.2, 21.6], [44.8, 13.8], [58.5, 13.7], [71.4, 16.9], [80.6, 27.6], [85.7, 39.8], [85.2, 60.7], [76.3, 75.4], [63.2, 82.9], [48.4, 85.7]],
    crown: 43.2,
    brim: 17.4,
    reach: 0.95,
    rise: [[0, 0.3], [0.1, 0.6], [0.2, 0.85], [0.35, 1], [0.45, 1], [0.65, 0.85], [0.8, 0.66], [0.9, 0.47], [1, 0.25]],
    arch: [[0, 0], [0.04, 0.24], [0.12, 0.58], [0.24, 0.88], [0.4, 0.98], [0.5, 1], [0.59, 0.96], [0.73, 0.7], [0.85, 0.43], [0.96, 0.18], [1, 0]],
  },
  hall: {
    ring: [[33.3, -26.3], [26.8, -33.8], [22.3, -45.6], [23.4, -57.8], [27.5, -67.7], [39.1, -76.8], [53.8, -77.5], [65.2, -72.6], [69.9, -64], [72.9, -55.1], [72, -41.7], [65, -28.9], [53.7, -23.3], [43.8, -23]],
    crown: 38.5,
    brim: 16.4,
    reach: 0.95,
    rise: [[0, 0.25], [0.08, 0.5], [0.16, 0.66], [0.3, 0.8], [0.45, 0.93], [0.6, 1], [0.75, 1], [0.84, 0.85], [0.92, 0.62], [1, 0.28]],
    arch: [[0, 0], [0.05, 0.3], [0.19, 0.58], [0.35, 0.76], [0.56, 0.94], [0.7, 1], [0.84, 0.94], [0.93, 0.62], [0.98, 0.25], [1, 0]],
  },
};

// The slices stand in planes that run from north-northeast to south-southwest. `t` counts across
// them from the river end to the city end, `s` runs along them to the south-southwest.
const BEARING = (28 * Math.PI) / 180;
const [CB, SB] = [Math.cos(BEARING), Math.sin(BEARING)];
const toWorld = (t, s) => [t * CB - s * SB, t * SB + s * CB];
const toFrame = ([x, z]) => [x * CB + z * SB, -x * SB + z * CB];

const lerp = (a, b, f) => a + (b - a) * f;
function along(curve, v) {
  for (let i = 1; i < curve.length; i++)
    if (v <= curve[i][0]) {
      const [[a, p], [b, q]] = [curve[i - 1], curve[i]];
      return lerp(p, q, (v - a) / (b - a));
    }
  return curve.at(-1)[1];
}
/** The same points joined by a smooth line that does not overshoot them. */
function smooth(curve, v) {
  const slope = (i) => (curve[i + 1][1] - curve[i][1]) / (curve[i + 1][0] - curve[i][0]);
  const tangent = (i) => {
    if (i === 0) return slope(0);
    if (i === curve.length - 1) return slope(i - 1);
    const [a, b] = [slope(i - 1), slope(i)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  for (let i = 1; i < curve.length; i++)
    if (v <= curve[i][0]) {
      const [[a, p], [b, q]] = [curve[i - 1], curve[i]];
      const w = b - a,
        f = (v - a) / w;
      const [m, n] = [tangent(i - 1) * w, tangent(i) * w];
      return p + f * (m + f * (3 * (q - p) - 2 * m - n + f * (2 * (p - q) + m + n)));
    }
  return curve.at(-1)[1];
}
/** Where a slice at t crosses a ring in the slices' frame: pairs of s. */
function chords(ring, t) {
  const cuts = [];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    if (a[0] > t !== b[0] > t) cuts.push(lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0])));
  });
  cuts.sort((a, b) => a - b);
  const pairs = [];
  for (let i = 1; i < cuts.length; i += 2) pairs.push([cuts[i - 1], cuts[i]]);
  return pairs;
}
const middle = (ring) => ring.reduce((a, p) => [a[0] + p[0] / ring.length, a[1] + p[1] / ring.length], [0, 0]);

const EDGE = venueOutline.map(toFrame);
const hills = Object.entries(HILLS).map(([name, h]) => {
  const ring = h.ring.map(toFrame),
    ts = ring.map((p) => p[0]);
  const center = middle(h.ring);
  const radius = h.ring.reduce((a, p) => a + Math.hypot(p[0] - center[0], p[1] - center[1]), 0) / h.ring.length;
  return { ...h, name, frame: ring, t0: Math.min(...ts), t1: Math.max(...ts), center, radius };
});
/** Height of the brim's upper side: highest round the halls, lowest at the tips and between them. */
function brim(x, z) {
  const low = 12.8;
  return hills.reduce((top, h) => {
    const d = Math.hypot(x - h.center[0], z - h.center[1]) / h.radius;
    const f = Math.max(0, Math.min(1, 1 - (d - 0.95) / h.reach));
    return Math.max(top, low + (h.brim - low) * f * f * (3 - 2 * f));
  }, low);
}
/** The roof is thin at its edge and hangs down like a funnel where it meets the drums. */
function thickness(x, z) {
  return hills.reduce((most, h) => {
    const d = Math.hypot(x - h.center[0], z - h.center[1]) / h.radius;
    return Math.max(most, 1.25 + 3.4 * Math.max(0, Math.min(1, (1.55 - d) / 0.55)));
  }, 1.25);
}
/** The yard between the three halls lies open under the bare slats. */
const openYard = (x, z) =>
  x > 4 && x < 88 && z > -24 && z < 16 && hills.every((h) => Math.hypot(x - h.center[0], z - h.center[1]) > h.radius * 1.02);

const DETAIL = {
  master: { pitch: 3.9, band: 0.72, step: 13, arch: 1, sink: 0.7, piers: 4.6, stairs: 12 },
  district: { pitch: 8.8, band: 0.76, step: 32, arch: 2, sink: 2.4, piers: 15, stairs: 3 },
  skyline: { pitch: 8.5, band: 1, step: 60, arch: 3, sink: 3.4, piers: 0, stairs: 1 },
};
const strip = (out, slot, t0, t1, ss, y, color, up = true) => {
  for (let i = 1; i < ss.length; i++) {
    const [a, b, s, S] = [y[i - 1], y[i], ss[i - 1], ss[i]];
    const p = (t, q, h) => {
      const [x, z] = toWorld(t, q);
      return [x, h, z];
    };
    const face = [p(t0, S, b), p(t1, S, b), p(t1, s, a), p(t0, s, a)];
    quad4(out, slot, ...(up ? face : face.reverse()), color);
  }
};
/** Upright faces along a slice at t, between two height lines; `way` is +1 to face the city end. */
const riser = (out, slot, t, ss, low, high, color, way) => {
  for (let i = 1; i < ss.length; i++) {
    const p = (q, h) => {
      const [x, z] = toWorld(t, q);
      return [x, h, z];
    };
    const [a, b, c, d] = [p(ss[i - 1], low[i - 1]), p(ss[i], low[i]), p(ss[i], high[i]), p(ss[i - 1], high[i - 1])];
    if (high[i] - low[i] + high[i - 1] - low[i - 1] < 0.02) continue;
    const f = way > 0 ? [b, a, d, c] : [a, b, c, d];
    if (high[i] - low[i] < 0.01) tri(out, slot, f[0], f[1], way > 0 ? f[2] : f[3], color);
    else if (high[i - 1] - low[i - 1] < 0.01) tri(out, slot, f[0], f[1], way > 0 ? f[3] : f[2], color);
    else quad4(out, slot, ...f, color);
  }
};

function hill(out, h, options) {
  const n = Math.max(3, Math.round((h.t1 - h.t0) / options.pitch)),
    pitch = (h.t1 - h.t0) / n;
  // Samples of the arch; the coarse levels keep the crown and the shoulders.
  const us =
    options.arch === 1
      ? [0, 0.02, 0.06, 0.12, 0.2, 0.28, 0.35, 0.42, 0.49, 0.56, 0.64, 0.73, 0.82, 0.91, 0.97, 1]
      : options.arch === 2
        ? [0, 0.06, 0.18, 0.32, 0.46, 0.64, 0.86, 1]
        : [0, 0.07, 0.22, 0.45, 0.74, 1];
  // One sample lies on the crown itself.
  const crown = h.arch.find((p) => p[1] === 1)[0];
  const near = us.reduce((best, u, i) => (Math.abs(u - crown) < Math.abs(us[best] - crown) ? i : best), 0);
  us[near] = crown;
  const slices = [];
  for (let i = 0; i < n; i++) {
    const t = h.t0 + (i + 0.5) * pitch;
    const pairs = chords(h.frame, t);
    if (!pairs.length) continue;
    const [s0, s1] = [pairs[0][0], pairs.at(-1)[1]];
    const v = i / (n - 1);
    const rise = smooth(h.rise, v);
    const ss = us.map((u) => lerp(s0, s1, u));
    const foot = ss.map((s) => brim(...toWorld(t, s)));
    const ys = us.map((u, k) => foot[k] - 0.15 + (h.crown - foot[k] + 0.15) * rise * smooth(h.arch, u));
    // The feet reach down into the brim, whose slats are not exactly as high as the curve between them.
    for (const k of [0, ys.length - 1]) ys[k] = foot[k] - options.sink;
    slices.push({ t, ss, ys, rise, s0, s1 });
  }
  const at = (slice, s) => {
    // Height of a slice above a place on its neighbor; outside its own foot it lies in the brim.
    if (s <= slice.s0 || s >= slice.s1) return brim(...toWorld(slice.t, s)) - options.sink;
    return along(slice.ss.map((q, k) => [q, slice.ys[k]]), s);
  };
  if (options.band === 1) {
    // From far away the slices close to steps without joints; the sides of the steps keep their shade.
    const floor = (a) => a.ss.map((s) => brim(...toWorld(a.t, s)) - options.sink);
    const step = (a, b, t, color, way) => {
      // Behind the lower step the side goes on down into the brim, so no gap opens beside its foot.
      const down = floor(a);
      const low = a.ss.map((s, k) => (a.ys[k] > at(b, s) - 0.7 ? down[k] : a.ys[k]));
      riser(out, 'slats', t, a.ss, low, a.ys, color, way);
    };
    const half = pitch / 2;
    slices.forEach((a, i) => {
      strip(out, 'slats', a.t - half, a.t + half, a.ss, a.ys, farHill[i % 3]);
      const b = slices[i + 1];
      if (!b) return;
      step(a, b, a.t + half, back, 1);
      step(b, a, a.t + half, front, -1);
    });
    const [first, last] = [slices[0], slices.at(-1)];
    riser(out, 'slats', first.t - half, first.ss, floor(first), first.ys, front, -1);
    riser(out, 'slats', last.t + half, last.ss, floor(last), last.ys, back, 1);
    return;
  }
  const half = (pitch * options.band) / 2;
  slices.forEach((a, i) => {
    const [l, r] = [a.t - half, a.t + half];
    strip(out, 'slats', l, r, a.ss, a.ys, white[i % 3]);
    const before = slices[i - 1],
      after = slices[i + 1];
    // The dark joint lies lower than both slices beside it, and their sides reach below it.
    const floor = (b) => a.ss.map((s, k) => Math.min(a.ys[k], Math.max(brim(...toWorld(a.t, s)) - options.sink - 0.8, Math.min(a.ys[k], b ? at(b, s) : -99) - 1.2 - options.sink)));
    riser(out, 'slats', l, a.ss, floor(before), a.ys, front, -1);
    riser(out, 'slats', r, a.ss, floor(after), a.ys, back, 1);
    if (after && options.band < 1) {
      const wide = a.s1 - a.s0 > after.s1 - after.s0 ? a : after,
        other = wide === a ? after : a;
      const between = [...wide.ss, other.s0, other.s1].filter((s, k) => k < wide.ss.length || (s > wide.s0 + 0.2 && s < wide.s1 - 0.2)).sort((p, q) => p - q);
      const y = between.map((s) => Math.max(brim(...toWorld(wide.t, s)) - 0.4, Math.min(at(wide, s), at(other, s)) - 0.9));
      // Its ends turn down into the joints of the brim.
      const [s0, s1] = [wide.s0 - 0.3, wide.s1 + 0.3];
      const down = (s) => brim(...toWorld(wide.t, s)) - 1.2;
      strip(out, 'louvre', r, after.t - half, [s0, ...between, s1], [down(s0), ...y, down(s1)], joint);
    }
  });
}

/** The brim: parallel slats from edge to edge, left out where a hill or a hall hides them. */
function canopy(out, options) {
  if (options.step > 40) {
    // From far away one curved sheet with an edge of its own.
    const ring = outwardRing(venueOutline);
    const cap = (dy, normal, color) =>
      out.addCap('slats', 'palette:#ffffff', ring, [], ([x, z]) => brim(x, z) + dy, normal, (p) => p, color);
    if (!cap(0, [0, 1, 0], farBrim) || !cap(-1.6, [0, -1, 0], under)) throw new Error('brim: triangulation failed');
    ring.forEach(([x, z], i) => {
      const [X, Z] = ring[(i + 1) % ring.length];
      quad4(out, 'slats', [x, brim(x, z) - 1.6, z], [X, brim(X, Z) - 1.6, Z], [X, brim(X, Z), Z], [x, brim(x, z), z], front);
    });
    return;
  }
  const ts = EDGE.map((p) => p[0]);
  const [t0, t1] = [Math.min(...ts), Math.max(...ts)];
  const n = Math.round((t1 - t0) / options.pitch),
    pitch = (t1 - t0) / n,
    half = (pitch * options.band) / 2;
  for (let i = 0; i < n; i++) {
    const t = t0 + (i + 0.5) * pitch;
    const spans = chords(EDGE, t);
    // Below a hill only its rim is seen, from above and from below.
    const hidden = hills.flatMap((h) => {
      const own = chords(h.frame, t);
      if (!own.length) return [];
      const inset = options.step > 40 ? 6 : 9;
      const pair = [own[0][0] + inset, own.at(-1)[1] - inset];
      return pair[1] - pair[0] > 8 ? [pair] : [];
    });
    const parts = hidden.reduce(
      (list, [a, b]) => list.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(([u, v]) => v - u > 0.5))),
      spans,
    );
    for (const [a, b] of parts) {
      const count = Math.max(1, Math.round((b - a) / options.step));
      const ss = Array.from({ length: count + 1 }, (_, k) => lerp(a, b, k / count));
      const ys = ss.map((s) => brim(...toWorld(t, s)));
      const low = ys.map((y, k) => y - thickness(...toWorld(t, ss[k])));
      strip(out, 'slats', t - half, t + half, ss, ys, white[i % 3]);
      strip(out, 'slats', t - half, t + half, ss, low, under, false);
      if (options.band < 1) {
        const mid = ys.map((y) => y - 0.55);
        riser(out, 'slats', t - half, ss, low, ys, front, -1);
        riser(out, 'slats', t + half, ss, low, ys, back, 1);
        // Closed joints between the slats, but for the yard between the halls.
        const isOpen = (k) => i === n - 1 || k < 1 || k >= ss.length || openYard(...toWorld(t + pitch / 2, (ss[k - 1] + ss[k]) / 2));
        for (let k = 1; k < ss.length; k++) {
          if (isOpen(k)) continue;
          const pair = [ss.slice(k - 1, k + 1), mid.slice(k - 1, k + 1)];
          strip(out, 'louvre', t + half, t + pitch - half, ...pair, joint);
          const depth = pair[0].map((s) => thickness(...toWorld(t + pitch / 2, s)) - 0.75);
          strip(out, 'louvre', t + half, t + pitch - half, pair[0], pair[1].map((y, j) => y - depth[j] + 0.45), joint, false);
          // At the edge and where the yard begins, the closed part ends in a face of its own.
          for (const [e, way] of [[0, -1], [1, 1]]) {
            if (!isOpen(k + way)) continue;
            const p = (q, y) => {
              const [x, z] = toWorld(q, pair[0][e]);
              return [x, y, z];
            };
            const [T, U, y, Y] = [t + half, t + pitch - half, pair[1][e] - depth[e] + 0.45, pair[1][e]];
            const f = [p(T, y), p(U, y), p(U, Y), p(T, Y)];
            quad4(out, 'louvre', ...(way > 0 ? f : [f[1], f[0], f[3], f[2]]), joint);
          }
        }
      } else {
        riser(out, 'slats', t - half, ss, low, ys, front, -1);
        riser(out, 'slats', t + half, ss, low, ys, back, 1);
      }
      for (const [s, k, way] of [[a, 0, -1], [b, ss.length - 1, 1]]) {
        const p = (q, y) => {
          const [x, z] = toWorld(q, s);
          return [x, y, z];
        };
        const f = [p(t - half, low[k]), p(t + half, low[k]), p(t + half, ys[k]), p(t - half, ys[k])];
        quad4(out, 'slats', ...(way > 0 ? f : [f[1], f[0], f[3], f[2]]), front);
      }
    }
  }
}

/** A hall under its hill: a drum that leans in, slanting piers with glass between, some of it closed. */
function drum(out, h, options) {
  const [cx, cz] = h.center;
  const ring = h.ring;
  const lengths = ring.map((p, i) => Math.hypot(ring[(i + 1) % ring.length][0] - p[0], ring[(i + 1) % ring.length][1] - p[1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  const place = (f, scale, y, out_ = 0) => {
    let d = (((f % 1) + 1) % 1) * total,
      i = 0;
    while (d > lengths[i] && i < ring.length - 1) d -= lengths[i++];
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const [x, z] = [lerp(a[0], b[0], d / lengths[i]) - cx, lerp(a[1], b[1], d / lengths[i]) - cz];
    const r = Math.hypot(x, z);
    return [cx + x * (scale + out_ / r), y, cz + z * (scale + out_ / r)];
  };
  const n = options.piers ? Math.round(total / options.piers) : 14;
  const [low, high] = [0.97, 0.9];
  const head = (f) => {
    const [x, , z] = place(f, high, 0);
    return brim(x, z) - 3.6;
  };
  // Share of glass by direction, from the photographs: closed to the river and at the outer ends.
  const share = (f) => {
    const [x, , z] = place(f, 1, 0);
    const bearing = ((Math.atan2(x - cx, -(z - cz)) * 180) / Math.PI + 360) % 360;
    if (h.name === 'opera') return bearing > 215 && bearing < 325 ? 0 : 0.34;
    if (h.name === 'concert') return bearing > 80 && bearing < 150 ? 0 : bearing < 80 || bearing > 330 ? 0.55 : 0.34;
    return bearing > 235 && bearing < 325 ? 0.3 : 0.55;
  };
  // Rings run against the clock seen from above, so the outside lies to the right of +f.
  const turn = ring.reduce((a, p, i) => a + p[0] * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * p[1], 0) > 0 ? -1 : 1;
  const wall = (slot, f, F, color, proud = 0) => {
    const [a, b] = turn > 0 ? [f, F] : [F, f];
    const q = [place(a, low, DECK - 0.3, proud), place(b, low, DECK - 0.3, proud), place(b, high, head(b), proud), place(a, high, head(a), proud)];
    // The wall twists a little where the brim rises, so it is laid as two triangles.
    tri(out, slot, q[0], q[1], q[2], color);
    tri(out, slot, q[0], q[2], q[3], color);
  };
  for (let i = 0; i < n; i++) {
    const [f, F] = [i / n, (i + 1) / n];
    const open = share((f + F) / 2);
    if (!options.piers) {
      wall(open > 0.5 ? 'glass' : 'wall', f, F, open > 0.5 ? glass[0] : pier);
      continue;
    }
    if (open === 0) {
      wall('wall', f, F, pier, 0.7);
      for (const [g, need] of [[f, share(f - 0.5 / n)], [F, share(F + 0.5 / n)]]) {
        if (need === 0) continue;
        const side = [place(g, low, DECK - 0.3), place(g, low, DECK - 0.3, 0.7), place(g, high, head(g), 0.7), place(g, high, head(g))];
        const forward = (g === F) === turn > 0;
        quad4(out, 'wall', ...(forward ? [side[1], side[0], side[3], side[2]] : side), back);
      }
      continue;
    }
    const g = f + (F - f) * open;
    wall('glass', f, g, glass[i % 3]);
    wall('wall', g, F, pier, 0.7);
    for (const [e, forward] of [[g, turn < 0], [F, turn > 0]]) {
      const side = [place(e, low, DECK - 0.3), place(e, low, DECK - 0.3, 0.7), place(e, high, head(e), 0.7), place(e, high, head(e))];
      quad4(out, 'wall', ...(forward ? [side[1], side[0], side[3], side[2]] : side), back);
    }
  }
}

/** Wide stairs along a stretch of the base; `line` runs with the outside on its right. */
function stairs(out, line, depth, toe, options) {
  const n = options.stairs;
  const normals = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, d, y) => [line[i][0] + normals[i][0] * d, y, line[i][1] + normals[i][1] * d];
  for (let k = 0; k < n; k++) {
    const [d, D] = [(depth * (n - k)) / n, (depth * (n - k - 1)) / n];
    const [y, Y] = [lerp(toe, DECK - 0.02, k / n), lerp(toe, DECK - 0.02, (k + 1) / n)];
    for (let i = 1; i < line.length; i++) {
      quad4(out, 'plinth', at(i - 1, d, k ? y : BASE), at(i, d, k ? y : BASE), at(i, d, Y), at(i - 1, d, Y), stone);
      quad4(out, 'plinth', at(i - 1, d, Y), at(i, d, Y), at(i, D, Y), at(i - 1, D, Y), k % 2 ? tread : stone);
    }
    const e = line.length - 1;
    quad4(out, 'plinth', at(0, D, BASE), at(0, d, BASE), at(0, d, Y), at(0, D, Y), stone);
    quad4(out, 'plinth', at(e, d, BASE), at(e, D, BASE), at(e, D, Y), at(e, d, Y), stone);
  }
}

function build(out, detail) {
  const options = DETAIL[detail];
  extrude(out, 'plinth', venueOutline, BASE, DECK, stone, { topColor: tread });
  const p = venueOutline;
  // South between the opera and the concert hall, and east between the two smaller halls.
  stairs(out, [p[3], p[2], p[1], p[0], p[31], p[30]], 16, -3.1, options);
  stairs(out, [p[26], p[25], p[24], p[23], p[22]], 13, -3.4, options);
  for (const h of hills) {
    drum(out, h, options);
    hill(out, h, options);
  }
  canopy(out, options);
}
export const buildMaster = outward((out) => build(out, 'master'), { grade: BASE + 1 });
export const buildDistrict = outward((out) => build(out, 'district'), { grade: BASE + 1 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { grade: BASE + 1 });
export { build };
