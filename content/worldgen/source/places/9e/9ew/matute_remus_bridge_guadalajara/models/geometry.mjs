/** The joined, wholly suspended 165 m of the bridge and one divided girder span at each end. */
import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  stay: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.05 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93, metallic: 0 },
  stripe: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8, metallic: 0 },
};

const white = [0.8, 0.79, 0.74];
const shade = [0.6, 0.6, 0.57];
const concrete = [0.5, 0.48, 0.43];
const asphalt = [0.13, 0.135, 0.14];
const paint = [0.75, 0.74, 0.68];

export const joined = 82.5;
export const end = 127.5;
const pylonX = 41.25;
const inner = 2.5;
const outer = 13.1;
const foot = -5;
/** Road level: 7.3 m over the crossing and to the northwest, falling to the southeast ramp. */
export const level = (x) => 7.3 - (x > 0 ? 4 * (x / 295) ** 1.5 : 0);

const ring = (x, points) => points.map(([z, y]) => [x, y, z]);
/** A bar along +X with one cross-section, given in (z, y) and running clockwise when seen from +X. */
function run(out, slot, stations, section, color) {
  loft(
    out,
    slot,
    stations.map((x) => ring(x, section(level(x)))),
    color,
  );
}

const stationsFor = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

function carriageway(out, side, detail) {
  const z = (v) => side * v;
  const bar = (slot, stations, z0, z1, y0, y1, color, taper = 0) => {
    const [lo, hi] = [Math.min(z(z0), z(z1)), Math.max(z(z0), z(z1))];
    run(
      out,
      slot,
      stations,
      (y) => [
        [hi - taper, y + y0],
        [lo + taper, y + y0],
        [lo, y + y1],
        [hi, y + y1],
      ],
      color,
    );
  };
  const all = stationsFor(-end, end, [3, 6, 18, 18][detail]);
  bar('steel', all, inner, outer, -0.55, -0.03, white);
  bar('road', all, inner + 0.3, outer - 0.3, -0.06, 0, asphalt);
  // One box girder with sloping sides under each carriageway.
  bar('steel', all, 4.6, 11, -1.75, -0.5, shade, 1.1);
  // Barriers and hand rails on both edges.
  for (const edge of detail ? [inner + 0.12, outer - 0.12] : [outer - 0.12]) {
    bar('steel', all, edge - 0.13, edge + 0.13, -0.05, 0.55, white);
    if (detail) bar('steel', all, edge - 0.09, edge + 0.09, 0.92, 1.05, white);
    if (detail >= 2) {
      const step = detail === 3 ? 2.5 : 5;
      for (let x = -end + step / 2; x < end; x += step) {
        const y = level(x);
        box(
          out,
          'steel',
          [x - 0.09, y + 0.5, z(edge) - 0.07],
          [x + 0.09, y + 0.95, z(edge) + 0.07],
          white,
        );
      }
    }
  }
  if (detail < 2) return;
  // Three lanes: dashed lines between them, unbroken lines along the edges.
  const line = (v, xs) => {
    const [lo, hi] = [z(v) - 0.07, z(v) + 0.07];
    for (const [a, b] of xs)
      box(
        out,
        'stripe',
        [a, level((a + b) / 2) - 0.02, lo],
        [b, level((a + b) / 2) + 0.035, hi],
        paint,
      );
  };
  const dashes = [];
  for (let x = -end + 3; x < end - 5; x += detail === 3 ? 10 : 15) dashes.push([x, x + 4]);
  line(inner + 4, dashes);
  line(inner + 7.35, dashes);
}

/** Concrete column whose steel capital spreads into four arms. */
function column(out, x, side, detail) {
  const cz = side * 7.8;
  const top = level(x) - 1.75;
  box(out, 'foundation', [x - 1, foot, cz - 1.5], [x + 1, top - 1.9, cz + 1.5], concrete);
  if (!detail) return;
  for (const dx of [-1, 1])
    for (const dz of [-1, 1])
      beam(
        out,
        'steel',
        [x + dx * 0.5, top - 2.1, cz + dz * 0.8],
        [x + dx * 2.6, top + 0.12, cz + dz * 2],
        0.7,
        0.55,
        white,
      );
}

const legOuter = [
  [18.4, foot],
  [18.4, 0],
  [15, 15.6],
  [0, 40],
];
const legInner = [
  [15.6, foot],
  [15.6, 0],
  [11.4, 14.6],
  [0, 34],
];
const legDepth = [1.05, 1.05, 1.35, 0.7];

/** An inverted V that straddles both carriageways without touching them. */
function pylon(out, x, detail) {
  for (const side of [-1, 1]) {
    const rings = legOuter.map(([zo, yo], i) => {
      const [zi, yi] = legInner[i];
      const d = legDepth[i];
      const a = [side * zo, yo];
      const b = [side * zi, yi];
      const [hi, lo] = side > 0 ? [a, b] : [b, a];
      return [
        [x - d, hi[1], hi[0]],
        [x + d, hi[1], hi[0]],
        [x + d, lo[1], lo[0]],
        [x - d, lo[1], lo[0]],
      ];
    });
    loft(out, 'steel', rings, white, { cap: false });
    box(
      out,
      'foundation',
      [x - 1.9, foot, side * 17 - 2.3],
      [x + 1.9, 0.35, side * 17 + 2.3],
      concrete,
    );
  }
  // Damper block below the deck, on the middle line.
  box(out, 'foundation', [x - 1.3, foot, -1.7], [x + 1.3, 5, 1.7], concrete);
  if (detail >= 2) tube(out, 'stay', [x, 39.9, 0], [x, 40.2, 0], 0.05, shade, 4);
}

const between = (points, y) => {
  for (let i = 1; i < points.length; i++) {
    const [z0, y0] = points[i - 1];
    const [z1, y1] = points[i];
    if (y <= y1) return z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
  }
  return 0;
};

/** 48 stays a pylon: eight each way to both deck edges and to the middle line. */
function stays(out, x, detail) {
  const count = 8;
  const pick = detail ? [0, 1, 2, 3, 4, 5, 6, 7] : [2, 7];
  const radius = [0.16, 0.12, 0.1, 0.1][detail];
  const wire = (a, b) => {
    if (detail < 2) beam(out, 'stay', a, b, radius * 1.8, radius * 1.8, white);
    else tube(out, 'stay', a, b, radius, white, detail === 3 ? 8 : 5);
    if (detail < 2) return;
    // Thicker sleeve at the lower anchor.
    const t = 1.5 / Math.hypot(...a.map((v, i) => v - b[i]));
    tube(
      out,
      'stay',
      b,
      b.map((v, i) => v + (a[i] - v) * t),
      radius * 1.9,
      white,
      detail === 3 ? 8 : 5,
    );
  };
  for (const way of [-1, 1])
    for (const i of pick) {
      const dx = way * (4.4 + i * 4.85);
      const y = 24.5 + (i / (count - 1)) * 11;
      const z = (between(legOuter, y) + between(legInner, Math.min(y, 33.9))) / 2;
      const deck = level(x + dx);
      const fin = deck + 0.9 + i * 0.13;
      const face = way * 0.6;
      for (const side of [-1, 1]) {
        wire([x + face, y, side * Math.max(z, 0.5)], [x + dx, fin, side * 13.45]);
        if (detail > 1 || (detail && i % 2))
          box(
            out,
            'steel',
            [x + dx - 0.5, deck - 0.4, side * 13.45 - 0.14],
            [x + dx + 0.5, fin + 0.15, side * 13.45 + 0.14],
            white,
          );
      }
      // The middle line takes its stays from both legs in turn.
      const side = i % 2 ? 1 : -1;
      wire(
        [x + face, y - 0.8, side * Math.max(between(legInner, Math.min(y - 0.8, 33.9)) + 0.4, 0.4)],
        [x + dx, fin - 0.3, side * 0.12],
      );
      if (detail > 1)
        box(
          out,
          'steel',
          [x + dx - 0.45, deck - 0.4, -0.3],
          [x + dx + 0.45, fin - 0.1, 0.3],
          white,
        );
    }
}

function joinedDeck(out, detail) {
  // Tubes ("torpedoes") that hold the lower anchors, and the ribs that join both carriageways.
  const n = [4, 8, 12, 12][detail];
  const sides = [5, 6, 10, 14][detail];
  for (const [z, r] of [[-13.45, 0.46], ...(detail ? [[0, 0.5]] : []), [13.45, 0.46]]) {
    const circle = (x, k) =>
      Array.from({ length: sides }, (_, i) => {
        const t = (2 * Math.PI * i) / sides;
        return [x, level(x) - 0.42 + r * k * Math.cos(t), z + r * k * Math.sin(t)];
      });
    const xs = stationsFor(-joined + 1, joined - 1, n);
    const rings = xs.map((x) => circle(x, 1));
    if (detail >= 2) {
      rings.unshift(circle(-joined + 0.4, 0.55));
      rings.push(circle(joined - 0.4, 0.55));
    }
    loft(out, 'steel', rings, white);
  }
  if (!detail) return;
  const step = detail === 1 ? 9.7 : 4.85;
  for (let x = -joined + step / 2; x < joined; x += step) {
    const y = level(x);
    box(out, 'steel', [x - 0.16, y - 1.25, -13.2], [x + 0.16, y - 0.5, 13.2], shade);
  }
  for (const s of [-1, 1])
    box(
      out,
      'steel',
      [s * joined - 0.35, level(joined) - 1.5, -13.3],
      [s * joined + 0.35, level(joined) - 0.5, 13.3],
      shade,
    );
}

function bridge(out, detail) {
  for (const side of [-1, 1]) {
    carriageway(out, side, detail);
    for (const x of [-end + 3.1, -joined - 1, joined + 1, end - 3.1]) column(out, x, side, detail);
  }
  joinedDeck(out, detail);
  for (const x of [-pylonX, pylonX]) {
    pylon(out, x, detail);
    stays(out, x, detail);
  }
}

export const buildSkyline = (out) => bridge(out, 0);
export const buildDistrict = (out) => bridge(out, 1);
export const buildStreet = (out) => bridge(out, 2);
export const buildCloseup = (out) => bridge(out, 3);
