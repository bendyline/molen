/**
 * Mackinac Bridge, Michigan (David B. Steinman, 1957): the 1,158 m main span between two ivory steel
 * towers 168 m high, side spans of 549 m, the short backstay spans in which each cable runs down inside
 * the truss from its bent to the anchorage, the green open stiffening trusses, both anchorages with their
 * folded side blocks, and the deck trusses on concrete piers down to both shores.
 *
 * Frame (footprint.json): origin on the water midway between the towers, +X north to St. Ignace, -X south
 * to Mackinaw City, +Z east (Lake Huron), Y above the straits' water. The model's road ends at `SOUTH`
 * over Huron Avenue in Mackinaw City and at `NORTH` where the causeway begins; `deck(x)` is the road's height.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
};

const GREEN = rgb('1f7a5c'),
  GREEN_DARK = rgb('175c48'),
  GREEN_LIGHT = rgb('2f8f6d'),
  CABLE = rgb('2c8264');
const IVORY = rgb('e3dac2'),
  IVORY_DARK = rgb('c6bb9f'),
  IVORY_LIGHT = rgb('ece5d2');
const ROAD = rgb('b9b4a8'),
  GRATE = rgb('6d6f6c'),
  LINE = rgb('f1eee4');
const CONCRETE = rgb('cbc6ba'),
  CONCRETE_DARK = rgb('a9a498'),
  WET = rgb('7d766b'),
  LAMP = rgb('aeb2b0');

export const TOWER = 579.1; // towers at x = ±TOWER
export const BENT = 1128; // the cable bents
const FACE = 1277; // the anchorages' fronts
const BACK = 1316; // and backs
export const SOUTH = -3217;
export const NORTH = 2402;
const TRUSS = 10.36, // cables and stiffening trusses stand this far from the axis
  DEPTH = 11.6,
  CURB = 9.1,
  SADDLE = 165;

/** Top of the road: a parabola between the towers, then straight grades to each shore. */
export const deck = (x) => {
  if (Math.abs(x) <= TOWER) return 61 - 8 * (x / TOWER) ** 2;
  return x > 0
    ? 53 - (46.2 * (x - TOWER)) / (NORTH - TOWER)
    : 53 - (42.6 * (-x - TOWER)) / (-SOUTH - TOWER);
};
/** Middle of the cables over x. */
const cable = (x) => {
  const a = Math.abs(x),
    s = Math.sign(x) || 1;
  if (a <= TOWER) return SADDLE - 101.6 * (1 - (a / TOWER) ** 2);
  const foot = deck(s * BENT) + 1.3;
  if (a <= BENT) {
    const t = (a - TOWER) / (BENT - TOWER);
    return SADDLE + (foot - SADDLE) * t - 4 * 21 * t * (1 - t);
  }
  return foot + ((21.5 - foot) * (a - BENT)) / (FACE - BENT);
};

// Piers of the approaches, read from the orthoimage, with their form: true for one stem under a
// hammerhead, false for a pair of columns.
const PIERS_SOUTH = [
  [-1410, true], [-1530, true], [-1651, true], [-1755, true], [-1905, true], [-2067, true], [-2240, true],
  [-2388, false], [-2490, false], [-2605, false], [-2727, false], [-2823, false], [-2872, false],
];
const PIERS_NORTH = [
  [1412, true], [1535, true], [1653, true], [1755, true], [1853, true], [1973, false], [2091, false], [2192, false],
];
const BENTS_SOUTH = [-2932, -2998, -3042, -3086, -3130, -3174, -3215.6]; // the last stands between the lanes of Huron Avenue
const BENTS_NORTH = [2243, 2296, 2349];

/** A long member with one cross-section [y, z][] (above `line(x)`) through the stations `xs`. */
function sweep(out, slot, xs, line, section, color, cap = true) {
  loft(out, slot, xs.map((x) => section.map(([y, z]) => [x, line(x) + y, z])), color, { cap });
}
const rect = (y0, y1, z0, z1) => [[y0, z0], [y1, z0], [y1, z1], [y0, z1]];
const stations = (a, b, step) => {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
};
/** A bar in the plane z between two [x, y] points: a box (4 sides) or a three-sided prism. */
function bar(out, slot, a, b, z, width, depth, color, sides = 3) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    n = Math.hypot(dx, dy);
  const ox = -dy / n,
    oy = dx / n;
  const w = width / 2,
    d = depth / 2;
  const s = Math.sign(z) || 1;
  if (sides === 2) {
    // One flat face, for the levels where a lattice bar is only seen from the side; outward() backs it.
    const at = (q, u) => [q[0] + ox * u, q[1] + oy * u, z];
    const p = [at(a, -w), at(b, -w), at(b, w), at(a, w)];
    quad4(out, slot, ...(s > 0 === dx >= 0 ? p : p.reverse()), color);
    return;
  }
  const section = sides === 3 ? [[-w, d * s], [w, d * s], [0, -d * s]] : [[-w, -d], [w, -d], [w, d], [-w, d]];
  if (s > 0 && sides === 3) section.reverse();
  loft(out, slot, [a, b].map((q) => section.map(([u, v]) => [q[0] + ox * u, q[1] + oy * u, z + v])), color, { cap: false });
}
/** Stations of a run from a to b that follow the road's curve only where it curves. */
const run = (a, b, step) => {
  const marks = [a, -TOWER, TOWER, b].filter((x) => x >= a && x <= b).sort((p, q) => p - q);
  return marks.flatMap((x, i) => (i === 0 ? [x] : stations(marks[i - 1], x, Math.abs(x) <= TOWER && Math.abs(marks[i - 1]) <= TOWER ? step : 1e6).slice(1)));
};

// ------------------------------------------------------------------------------------ the road

function road(out, detail) {
  const step = [193, 145, 97, 72][detail];
  const thick = [2.2, 1.6, 1, 0.8][detail];
  sweep(out, 'road', run(SOUTH, NORTH, step), deck, rect(-thick, 0, -CURB, CURB), ROAD);
  // The two inner lanes of the suspended spans are open steel grating.
  const strip = (a, b, z0, z1, h, color) => {
    const xs = run(a, b, step);
    for (let i = 0; i + 1 < xs.length; i++) {
      const [p, q] = [xs[i], xs[i + 1]];
      quad4(out, 'road', [p, deck(p) + h, z1], [q, deck(q) + h, z1], [q, deck(q) + h, z0], [p, deck(p) + h, z0], color);
    }
  };
  strip(-BENT, BENT, -3.7, 3.7, 0.06, GRATE);
  if (detail < 2) return;
  strip(SOUTH + 1, -BENT, -0.3, 0.3, 0.06, LINE);
  strip(BENT, NORTH - 1, -0.3, 0.3, 0.06, LINE);
  strip(-BENT, BENT, -0.32, 0.32, 0.12, GREEN_DARK);
  // Railings, closed panels here, and the fascia under them.
  const rail = run(SOUTH, NORTH, step);
  for (const s of [1, -1]) {
    const z = s * (CURB - 0.12);
    sweep(out, 'steel', rail, deck, rect(detail === 3 ? 0.72 : 0.35, 1.1, z - 0.09, z + 0.09), GREEN);
    if (detail === 3) sweep(out, 'steel', rail, deck, rect(0.2, 0.42, z - 0.07, z + 0.07), GREEN);
  }
  if (detail < 3) return;
  for (let x = SOUTH + 6; x < NORTH - 6; x += 24)
    for (const s of [1, -1]) abox(out, 'steel', [x - 0.12, deck(x) - 0.4, s * (CURB - 0.12) - 0.12], [x + 0.12, deck(x) + 1.05, s * (CURB - 0.12) + 0.12], GREEN_DARK, { bottom: false });
  for (let x = SOUTH + 8; x < NORTH - 12; x += 24)
    for (const z of [-4.2, 4.2])
      if (Math.abs(x) > BENT + 2)
        quad4(out, 'road', [x, deck(x) + 0.05, z + 0.12], [x + 5, deck(x + 5) + 0.05, z + 0.12], [x + 5, deck(x + 5) + 0.05, z - 0.12], [x, deck(x) + 0.05, z - 0.12], LINE);
  // Lamp standards, on either side in turn.
  for (let k = 0, x = SOUTH + 30; x < NORTH - 20; k++, x += 48) {
    if (Math.abs(Math.abs(x) - TOWER) < 12) continue;
    const s = k % 2 ? 1 : -1,
      z = s * (CURB + 0.15),
      y = deck(x);
    lathe(out, 'steel', [x, z], [[y - 0.7, 0.17, 0.17], [y + 9.6, 0.1, 0.1]], 3, LAMP);
    abox(out, 'steel', [x - 0.09, y + 9.5, Math.min(z, z - s * 3)], [x + 0.09, y + 9.72, Math.max(z, z - s * 3)], LAMP);
  }
}

// ------------------------------------------------------------------------------- the trusses

/** One truss of the suspended spans, from a to b, in `n` panels: chords, posts and a V in each panel. */
function stiffening(out, a, b, n, detail) {
  const every = [1e6, 6, 2, 1][detail];
  const xs = stations(a, b, (b - a) / Math.max(2, Math.round(n / every)));
  const chord = run(a, b, [193, 145, 97, 72][detail]);
  const t = [1.6, 1.3, 1, 0.92][detail];
  for (const s of [1, -1]) {
    const z = s * TRUSS;
    sweep(out, 'steel', chord, deck, rect(-1 - t / 2, -0.35, z - 0.45, z + 0.45), GREEN);
    sweep(out, 'steel', chord, deck, rect(-DEPTH, -DEPTH + t, z - 0.45, z + 0.45), GREEN);
    if (detail === 0) continue;
    const w = [0, 1.5, 0.8, 0.62][detail],
      d = [0, 0.7, 0.5, 0.5][detail],
      sides = [0, 2, 3, 4][detail];
    for (let i = 0; i + 1 < xs.length; i++) {
      const [p, q] = [xs[i], xs[i + 1]],
        m = (p + q) / 2;
      const lo = (x) => deck(x) - DEPTH + 0.7,
        hi = (x) => deck(x) - 0.9;
      bar(out, 'steel', [p, lo(p)], [m, hi(m)], z, w, d, GREEN_LIGHT, sides);
      bar(out, 'steel', [m, hi(m)], [q, lo(q)], z, w, d, GREEN_LIGHT, sides);
      if (detail > 1) bar(out, 'steel', [p, lo(p)], [p, hi(p)], z, w * 0.75, d * 0.8, GREEN, detail);
      if (detail === 3) {
        // Floor beam under the road and the lateral strut between the lower chords.
        abox(out, 'steel', [p - 0.3, deck(p) - 2.5, -TRUSS + 0.4], [p + 0.3, deck(p) - 0.75, TRUSS - 0.4], GREEN_DARK);
        if (s > 0 && i % 2 === 0) abox(out, 'steel', [p - 0.25, deck(p) - DEPTH + 0.2, -TRUSS + 0.4], [p + 0.25, deck(p) - DEPTH + 0.7, TRUSS - 0.4], GREEN_DARK);
      }
    }
  }
}

/** Depth of an approach truss under the road at x, deeper over the piers of the longer spans. */
function approachDepth(x, p, q) {
  const span = Math.abs(q - p),
    base = span > 130 ? 8.6 : 7.4,
    near = Math.min(Math.abs(x - p), Math.abs(x - q));
  return span > 110 ? base + 3.2 * Math.max(0, 1 - near / 26) : base;
}

function approach(out, marks, detail) {
  const z0 = 6.6;
  for (let k = 0; k + 1 < marks.length; k++) {
    const [a, b] = [marks[k], marks[k + 1]].sort((p, q) => p - q);
    const span = b - a;
    const n = detail < 2 ? 4 : Math.max(4, 2 * Math.round(span / (detail === 3 ? 25 : 38)));
    const xs = stations(a + 0.4, b - 0.4, span / n);
    const low = (x) => deck(x) - approachDepth(x, a, b);
    for (const s of [1, -1]) {
      const z = s * z0;
      const t = [0, 1.5, 1, 0.9][detail];
      sweep(out, 'steel', detail === 1 ? [xs[0], xs.at(-1)] : xs, detail === 1 ? (x) => deck(x) - (span > 130 ? 9.6 : 8) : low, rect(0, t, z - 0.42, z + 0.42), GREEN);
      if (detail > 1) sweep(out, 'steel', [xs[0], xs.at(-1)], deck, rect(-1.75, -0.7, z - 0.42, z + 0.42), GREEN);
      const w = [0, 1.3, 0.8, 0.62][detail],
        d = [0, 0.7, 0.5, 0.5][detail],
        sides = [0, 2, 2, 4][detail];
      for (let i = 0; i + 1 < xs.length; i++) {
        const [p, q] = [xs[i], xs[i + 1]];
        const lo = (x) => low(x) + 0.5,
          hi = (x) => deck(x) - 1.1;
        if (i % 2 === 0) bar(out, 'steel', [p, lo(p)], [q, hi(q)], z, w, d, GREEN_LIGHT, sides);
        else bar(out, 'steel', [p, hi(p)], [q, lo(q)], z, w, d, GREEN_LIGHT, sides);
        if (detail > 1) bar(out, 'steel', [q, lo(q)], [q, hi(q)], z, w * 0.75, d * 0.8, GREEN, detail);
        if (detail === 3) {
          abox(out, 'steel', [p - 0.3, deck(p) - 2, -CURB + 0.5], [p + 0.3, deck(p) - 0.75, CURB - 0.5], GREEN_DARK);
          if (s > 0) abox(out, 'steel', [p - 0.2, low(p) + 0.2, -z0 + 0.4], [p + 0.2, low(p) + 0.6, z0 - 0.4], GREEN_DARK);
        }
      }
      if (detail > 1) bar(out, 'steel', [xs[0], low(xs[0]) + 0.5], [xs[0], deck(xs[0]) - 1.1], z, w * 1.2, d, GREEN, 3);
    }
  }
}

/** Plate girders of the last spans at each shore. */
function girders(out, a, b, detail, depth = 2.4) {
  for (const z of detail < 2 ? [0] : [-7.2, -2.4, 2.4, 7.2]) {
    const half = detail < 2 ? 7.4 : 0.3;
    sweep(out, 'steel', [a, b], deck, rect(-depth, -0.7, z - half, z + half), detail < 2 ? GREEN_DARK : GREEN);
  }
}

// ------------------------------------------------------------------------------- the cables

function cables(out, detail) {
  const r = [1.15, 0.85, 0.5, 0.36][detail],
    sides = [3, 3, 4, 6][detail];
  const ring = Array.from({ length: sides }, (_, k) => {
    const a = (2 * Math.PI * (k + 0.5)) / sides;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const main = stations(-TOWER, TOWER, [116, 97, 48, 12][detail]);
  const side = stations(TOWER, BENT, [137, 110, 50, 12][detail]);
  for (const s of [1, -1]) {
    const section = ring.map(([y, v]) => [y, s * TRUSS + v]);
    sweep(out, 'steel', main, cable, section, CABLE);
    for (const e of [1, -1]) {
      const xs = [...side, FACE + 1.5].map((x) => e * x);
      sweep(out, 'steel', e > 0 ? xs : xs.reverse(), cable, section, CABLE);
    }
  }
  if (detail === 0) return;
  // Suspender ropes, one drawn for each pair.
  const w = [0, 0.5, 0.32, 0.2][detail],
    every = [0, 8, 2, 1][detail];
  const hang = (xs) => {
    for (const x of xs) {
      const y0 = deck(x) - 0.6,
        y1 = cable(x);
      if (y1 - y0 < 1.6 || Math.abs(Math.abs(x) - TOWER) < 6) continue;
      for (const s of [1, -1]) bar(out, 'steel', [x, y0], [x, y1], s * TRUSS, w, w, CABLE);
    }
  };
  hang(stations(-TOWER, TOWER, (2 * TOWER * every) / 96));
  for (const e of [1, -1]) hang(stations(TOWER, BENT, ((BENT - TOWER) * every) / 46).map((x) => e * x));
}

// ------------------------------------------------------------------------------- the towers

const legX = (y) => 4 - 1.5 * ((y - 6) / 160); // half the leg along the bridge
const legZ = (y) => 1.95 - 0.35 * ((y - 6) / 160); // and across it
const STRUTS = [
  [38.2, 30],
  [93.5, 85],
  [131.5, 123],
  [165.3, 156],
]; // top, and underside at the middle

function tower(out, e, detail) {
  const cx = e * TOWER;
  for (const s of [1, -1]) {
    const cz = s * TRUSS;
    const section = (y, grow = 0) => {
      const a = legX(y) + grow,
        b = legZ(y) + grow,
        c = detail < 2 ? 0 : 0.55;
      const p = c
        ? [[-a + 1.1, -b], [a - 1.1, -b], [a - 1.1, -b + c], [a, -b + c], [a, b - c], [a - 1.1, b - c], [a - 1.1, b], [-a + 1.1, b], [-a + 1.1, b - c], [-a, b - c], [-a, -b + c], [-a + 1.1, -b + c]]
        : [[-a, -b], [a, -b], [a, b], [-a, b]];
      return p.map(([x, z]) => [cx + x, y, cz + z]).reverse();
    };
    loft(out, 'steel', [section(5), section(166.4)], IVORY, { cap: detail < 2 });
    const box = (y0, y1, g, color) => {
      const a = legX(y0) + g,
        b = legZ(y0) + g;
      abox(out, 'steel', [cx - a, y0, cz - b], [cx + a, y1, cz + b], color);
    };
    if (detail > 1) {
      box(166.1, 167, 0.2, IVORY_LIGHT); // cap
      box(5.2, 7, 0.35, IVORY_DARK); // plinth
      // The hoods over the side stairs, a little above the road.
      for (const f of [1, -1]) {
        const a = legX(62);
        abox(out, 'steel', [cx + Math.min(f * (a - 0.3), f * (a + 1.2)), 58.6, cz - 1.9], [cx + Math.max(f * (a - 0.3), f * (a + 1.2)), 63.4, cz + 1.9], IVORY_LIGHT);
      }
      lathe(out, 'steel', [cx, cz], [[166.9, 1.5, 1.2], [168.6, 0.9, 0.8]], detail === 3 ? 8 : 4, IVORY_DARK, { rotation: Math.PI / 4 });
    }
    if (detail === 3) {
      for (let y = 18; y < 160; y += 12.2) {
        const a = legX(y) + 0.07,
          b = legZ(y) - 0.45;
        abox(out, 'steel', [cx - a, y - 0.16, cz - b], [cx + a, y + 0.16, cz + b], IVORY_DARK);
      }
      lathe(out, 'steel', [cx, cz], [[168.5, 0.3, 0.3], [170.6, 0.12, 0.12]], 4, LAMP);
    }
    // The round pedestal, its dark waterline and the base under water.
    const n = [6, 6, 10, 24][detail];
    lathe(out, 'concrete', [cx, cz], [[-14, 6.6, 6.6], [detail < 2 ? 5.6 : 1.7, 6.6, 6.6]], n, detail < 2 ? CONCRETE : WET, { capTop: detail < 2 });
    if (detail > 1) lathe(out, 'concrete', [cx, cz], [[1.7, 6.6, 6.6], [1.7, 6.3, 6.3], [5.2, 6.3, 6.3], [5.6, 5.9, 5.9]], n, CONCRETE);
  }
  for (const [top, crown] of STRUTS) strut(out, cx, top, crown, detail);
}

/** A strut between the legs: a plate with an arched underside, and three X panels cut out above it. */
function strut(out, cx, top, crown, detail) {
  const w = TRUSS - legZ(crown) + 0.4,
    half = 1.7,
    r = 4.6;
  const under = (z) => {
    const c = Math.max(0, Math.abs(z) - (w - r)) / r;
    return crown - 0.9 * (z / w) ** 2 - r * (1 - Math.sqrt(Math.max(0, 1 - c * c)));
  };
  const steps = [2, 4, 8, 24][detail];
  const zs = detail === 0 ? [-w, -w + r * 0.6, w - r * 0.6, w] : stations(-w, w, (2 * w) / steps);
  const open = detail > 1;
  const band = open ? crown + 1.7 : top;
  for (let k = 0; k + 1 < zs.length; k++) {
    const [a, b] = [zs[k], zs[k + 1]];
    const [ya, yb] = [a, b].map((z) => (detail === 0 && Math.abs(z) > w - 0.1 ? crown - 4 : under(z)));
    for (const s of [1, -1]) {
      const x = cx + s * half;
      const p = [[x, ya, a], [x, band, a], [x, band, b], [x, yb, b]];
      quad4(out, 'steel', ...(s > 0 ? p : p.reverse()), IVORY);
    }
    quad4(out, 'steel', [cx - half, ya, a], [cx + half, ya, a], [cx + half, yb, b], [cx - half, yb, b], IVORY_DARK);
  }
  quad4(out, 'steel', [cx - half, band, -w], [cx - half, band, w], [cx + half, band, w], [cx + half, band, -w], IVORY_LIGHT);
  if (!open) return;
  abox(out, 'steel', [cx - half, top - 1.5, -w], [cx + half, top, w], IVORY);
  const posts = [-w + 1, -w / 3 + 0.35, w / 3 - 0.35, w - 1];
  for (const z of posts) abox(out, 'steel', [cx - half + 0.05, band - 0.1, z - 0.75], [cx + half - 0.05, top - 1.4, z + 0.75], IVORY, { bottom: false });
  for (let i = 0; i < 3; i++) {
    const a = posts[i] + 0.7,
      b = posts[i + 1] - 0.7;
    for (const f of [0, 1]) {
      const [y0, y1] = f ? [band, top - 1.5] : [top - 1.5, band];
      const t = 0.62;
      const ring = (x) => {
        return [[x, y0 - t, a], [x, y0 + t, a], [x, y1 + t, b], [x, y1 - t, b]];
      };
      const g = 0.03 * f; // the two diagonals cross without sharing a plane
      loft(out, 'steel', [ring(cx - half + 0.15 + g).reverse(), ring(cx + half - 0.15 - g).reverse()].map((q) => q.reverse()), IVORY_DARK, { cap: true });
    }
  }
}

// ------------------------------------------------------------------- anchorages, bents, piers

/** Prism across the bridge from a profile in x and y; `e` turns it to either side. */
function prism(out, slot, e, pts, z0, z1, color) {
  const p = pts.map(([x, y]) => [e * x, y]);
  if (e < 0) p.reverse();
  loft(out, slot, [z0, z1].map((z) => p.map(([x, y]) => [x, y, z])), color);
}

function anchorage(out, e, detail) {
  const top = (x) => deck(e * x) + 0.6;
  const seat = Math.min(deck(e * FACE), deck(e * BACK)) - 13.4;
  // The body under the trusses and the taller blocks at either side, their fronts folded forward low down.
  prism(out, 'concrete', e, [[FACE + 1, -14], [BACK - 0.2, -14], [BACK - 0.2, seat], [FACE + 1, seat]], -9.8, 9.8, CONCRETE_DARK);
  for (const s of [1, -1]) {
    const [a, b] = s > 0 ? [9.45, 17.6] : [-17.6, -9.45];
    prism(out, 'concrete', e, [[FACE - 2, -14], [BACK, -14], [BACK, top(BACK)], [FACE, top(FACE)], [FACE - 4.6, 21]], a, b, CONCRETE);
    if (detail > 1) prism(out, 'concrete', e, [[FACE - 2.4, -13.5], [BACK + 0.35, -13.5], [BACK + 0.35, 1.8], [FACE - 2.7, 1.8]], Math.min(a, b) - 0.35, Math.max(a, b) + 0.35, WET);
    if (detail < 2) continue;
    const z = s * 17.6;
    for (let k = 0; k < 6; k++) {
      const x = FACE + 3 + k * 6.6;
      prism(out, 'concrete', e, [[x, 2.6], [x + 0.5, 2.6], [x + 0.5, top(x) - 1.6], [x, top(x) - 1.6]], Math.min(z - 0.1, z + s * 0.14), Math.max(z - 0.1, z + s * 0.14), CONCRETE_DARK);
    }
    // Parapet round the top of the block.
    prism(out, 'concrete', e, [[FACE + 0.1, top(FACE) - 0.2], [BACK - 0.1, top(BACK) - 0.2], [BACK - 0.1, top(BACK) + 0.95], [FACE + 0.1, top(FACE) + 0.95]], Math.min(z - s * 0.6, z - s * 0.1), Math.max(z - s * 0.6, z - s * 0.1), CONCRETE);
  }
}

function cableBent(out, e, detail) {
  const x = e * BENT,
    y = deck(x) - DEPTH - 0.4,
    n = [4, 6, 10, 18][detail];
  for (const s of [1, -1]) {
    lathe(out, 'concrete', [x, s * 9.6], [[-14, 3.1, 3.1], [y - 3.4, 2.9, 2.9]], n, CONCRETE, { capTop: false });
    if (detail > 2) lathe(out, 'concrete', [x, s * 9.6], [[-13.5, 3.4, 3.4], [1.8, 3.4, 3.4]], n, WET);
    // The rocker post that lifts the cable to the road.
    abox(out, 'steel', [x - 1.1, y - 0.1, s * TRUSS - 0.75], [x + 1.1, deck(x) + 1.6, s * TRUSS + 0.75], GREEN);
  }
  abox(out, 'concrete', [x - 3.4, y - 3.6, -13], [x + 3.4, y, 13], CONCRETE);
}

function pier(out, x, hammer, low, detail) {
  const n = [4, 4, 8, 14][detail];
  if (detail === 1) {
    if (!hammer) return abox(out, 'concrete', [x - 2.4, -14, -8.6], [x + 2.4, low, 8.6], CONCRETE_DARK, { bottom: false });
    abox(out, 'concrete', [x - 2.4, -14, -6.6], [x + 2.4, low - 2.4, 6.6], CONCRETE, { bottom: false });
    abox(out, 'concrete', [x - 2.7, low - 2.6, -9.6], [x + 2.7, low, 9.6], CONCRETE);
    return;
  }
  if (hammer) {
    // A stem under a hammerhead whose ends taper.
    abox(out, 'concrete', [x - 2.2, 1.5, -5.4], [x + 2.2, low - 2.6, 5.4], CONCRETE, { bottom: false });
    abox(out, 'concrete', [x - 3.2, -14, -7], [x + 3.2, 1.6, 7], WET);
    loft(out, 'concrete', [-2.5, 2.5].map((d) => [[-10, low - 1.9], [-5.4, low - 4], [5.4, low - 4], [10, low - 1.9], [10, low], [-10, low]].map(([z, y]) => [x + d, y, z]).reverse()).reverse().map((r) => r.reverse()), CONCRETE);
    return;
  }
  for (const s of [1, -1]) {
    lathe(out, 'concrete', [x, s * 6.4], [[-14, 2.5, 2.5], [low - 2, 2.4, 2.4]], n, CONCRETE, { capTop: false });
    if (detail > 2) lathe(out, 'concrete', [x, s * 6.4], [[-13.5, 2.9, 2.9], [1.5, 2.9, 2.9]], n, WET);
  }
  abox(out, 'concrete', [x - 2.7, low - 2.2, -9.3], [x + 2.7, low, 9.3], CONCRETE);
}

function shoreBent(out, x, detail) {
  const y = deck(x) - (x < -3140 ? 1.7 : 2.4);
  if (detail === 1) return abox(out, 'concrete', [x - 0.9, -3, -7.4], [x + 0.9, y, 7.4], CONCRETE_DARK, { bottom: false });
  abox(out, 'concrete', [x - 0.9, y - 1.4, -8.4], [x + 0.9, y, 8.4], CONCRETE);
  for (const z of detail < 2 ? [-6, 6] : [-6.6, 0, 6.6]) abox(out, 'concrete', [x - 0.7, -3, z - 0.8], [x + 0.7, y - 1.3, z + 0.8], CONCRETE, { bottom: false });
}

/**
 * The far level, drawn on its own: towers, cables, the road on its open pair of lower chords, the solid
 * anchorages and the line of piers under one long girder.
 */
function skyline(out) {
  const box = (slot, x, X, y, Y, z, Z, color, bottom = false) => abox(out, slot, [x, y, z], [X, Y, Z], color, { bottom });
  const main = stations(-TOWER, TOWER, 290);
  const parts = [[SOUTH, -FACE], [-FACE, -TOWER], main, [TOWER, FACE], [FACE, NORTH]];
  parts.forEach((xs, i) => {
    const wide = i > 0 && i < 4;
    sweep(out, 'steel', xs, deck, wide ? rect(-2.6, -0.1, -10.8, 10.8) : rect(-7.6, -0.1, -7, 7), wide ? GREEN : GREEN_DARK);
    for (let k = 0; k + 1 < xs.length; k++) {
      const [p, q] = [xs[k], xs[k + 1]];
      quad4(out, 'road', [p, deck(p) + 0.4, CURB], [q, deck(q) + 0.4, CURB], [q, deck(q) + 0.4, -CURB], [p, deck(p) + 0.4, -CURB], ROAD);
    }
    if (wide) for (const s of [1, -1]) sweep(out, 'steel', xs, deck, rect(-DEPTH, -DEPTH + 2, s * TRUSS - 0.7, s * TRUSS + 0.7), GREEN);
  });
  const ring = [0, 1, 2].map((k) => [1.3 * Math.cos((2 * Math.PI * k) / 3), 1.3 * Math.sin((2 * Math.PI * k) / 3)]);
  for (const s of [1, -1]) {
    const section = ring.map(([y, v]) => [y, s * TRUSS + v]);
    sweep(out, 'steel', stations(-TOWER, TOWER, 193), cable, section, CABLE, false);
    for (const e of [1, -1]) {
      const xs = [TOWER, 740, 920, BENT, FACE + 1].map((x) => e * x);
      sweep(out, 'steel', e > 0 ? xs : xs.reverse(), cable, section, CABLE, false);
    }
  }
  for (const e of [1, -1]) {
    const cx = e * TOWER;
    for (const s of [1, -1]) {
      const at = (y) => [[-legX(y), -legZ(y)], [legX(y), -legZ(y)], [legX(y), legZ(y)], [-legX(y), legZ(y)]].map(([x, z]) => [cx + x, y, s * TRUSS + z]).reverse();
      loft(out, 'steel', [at(5), at(167)], IVORY);
      box('concrete', cx - 6, cx + 6, -14, 5.6, s * TRUSS - 6, s * TRUSS + 6, CONCRETE);
      box('concrete', e * BENT - 3, e * BENT + 3, -14, deck(e * BENT) - 13, s * 9.6 - 3, s * 9.6 + 3, CONCRETE);
      const top = deck(e * 1296) + 1;
      box('concrete', Math.min(e * (FACE - 3), e * BACK), Math.max(e * (FACE - 3), e * BACK), -14, top, Math.min(s * 9.45, s * 17.6), Math.max(s * 9.45, s * 17.6), CONCRETE);
    }
    for (const [top, crown] of STRUTS) {
      const [y, w] = [crown - 1, TRUSS - 1];
      for (const f of [1, -1]) {
        const p = [[cx + f * 1.7, y, -w], [cx + f * 1.7, top, -w], [cx + f * 1.7, top, w], [cx + f * 1.7, y, w]];
        quad4(out, 'steel', ...(f > 0 ? p : p.reverse()), IVORY);
      }
      quad4(out, 'steel', [cx - 1.7, top, -w], [cx - 1.7, top, w], [cx + 1.7, top, w], [cx + 1.7, top, -w], IVORY);
      quad4(out, 'steel', [cx - 1.7, y, -w], [cx + 1.7, y, -w], [cx + 1.7, y, w], [cx - 1.7, y, w], IVORY_DARK);
    }
    box('concrete', Math.min(e * (FACE + 1), e * (BACK - 0.4)), Math.max(e * (FACE + 1), e * (BACK - 0.4)), -14, deck(e * BACK) - 12, -9.8, 9.8, CONCRETE_DARK);
    box('concrete', e * BENT - 3.4, e * BENT + 3.4, deck(e * BENT) - 15.6, deck(e * BENT) - 11.5, -13, 13, CONCRETE, true);
  }
  for (const [x] of [...PIERS_SOUTH, ...PIERS_NORTH]) box('concrete', x - 2.6, x + 2.6, -14, deck(x) - 7.4, -8, 8, CONCRETE);
}

function build(out, detail) {
  road(out, detail);
  // Panels: 96 in the main span, 46 in each side span, 12 in each backstay span.
  const g = 3.4; // the trusses stop short of the tower legs
  stiffening(out, -TOWER + g, TOWER - g, 96, detail);
  stiffening(out, TOWER + g, BENT - 0.6, 46, detail);
  stiffening(out, -BENT + 0.6, -TOWER - g, 46, detail);
  stiffening(out, BENT + 0.6, FACE + 1.5, 12, detail);
  stiffening(out, -FACE - 1.5, -BENT - 0.6, 12, detail);
  cables(out, detail);
  for (const e of [-1, 1]) {
    tower(out, e, detail);
    anchorage(out, e, detail);
    cableBent(out, e, detail);
  }
  const south = [-FACE - 2, ...PIERS_SOUTH.map((p) => p[0])],
    north = [FACE + 2, ...PIERS_NORTH.map((p) => p[0])];
  approach(out, south, detail);
  approach(out, north, detail);
  for (const [marks, list] of [
    [south, PIERS_SOUTH],
    [north, PIERS_NORTH],
  ])
    list.forEach(([x, hammer], i) => {
      const next = marks[i + 2] ?? marks[i];
      const low = deck(x) - Math.max(approachDepth(x, marks[i], x), approachDepth(x, x, next)) - 0.3;
      pier(out, x, hammer, low, detail);
    });
  girders(out, -3130, PIERS_SOUTH.at(-1)[0], detail);
  girders(out, SOUTH, -3130, detail, 1.7);
  girders(out, PIERS_NORTH.at(-1)[0], NORTH, detail);
  if (detail > 0) for (const x of [...BENTS_SOUTH, ...BENTS_NORTH]) shoreBent(out, x, detail);
  // The northern abutment, at the head of the causeway; the southern one is the map's.
  abox(out, 'concrete', [NORTH - 2.6, -4, -9.6], [NORTH + 0.4, deck(NORTH) - 0.85, 9.6], CONCRETE);
}

const wrap = (draw, maxTriangles) =>
  layered(outward(draw, { maxTriangles }), { over: ['steel', 'concrete', 'road'] });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
