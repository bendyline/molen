/**
 * Millennium Tower on the Bluff, in meters: +Y up from the ground, +Z the side that the slanting
 * edge of the cowl faces. Shapes, heights and colors are read from one open photograph of 2017,
 * scaled by the published height of 75 m (reference-rights/open-review.md).
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.91, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0.15 },
  paint: { graph: 'metal_painted', slot: 'roof', roughness: 0.6, metallic: 0.05 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'sea-green control room glazing',
    slot: 'window',
    roughness: 0.34,
    metallic: 0.1,
  },
};

const CONCRETE = rgb('b0a48f');
const RIM = rgb('a3967f');
const UNDER = rgb('8d8371');
const STEEL = rgb('74797c');
const RAIL = rgb('a9adac');
const DARK = rgb('4d5254');
const GLASS = rgb('3d7f79');
const GLASS_DARK = rgb('2f4648');
const WHITE = rgb('eceeec');
const RED = rgb('b4442f');
const YELLOW = rgb('d6a92a');

const FOOT = -4;
const COLUMNS = [
  { x: -3.3, z: 0, r: 2.05 },
  { x: 2.95, z: 0, r: 1.45 },
];

/** Rings of a turned shape: [radius, height, slot, color] with the look of the band above. */
function turned(out, rows, sides, [cx, cz] = [0, 0], from = 0, to = 2 * Math.PI) {
  const at = (r, i, y) => {
    const a = from + ((to - from) * i) / sides;
    return [cx + r * Math.sin(a), y, cz + r * Math.cos(a)];
  };
  for (let k = 0; k + 1 < rows.length; k++) {
    const [r0, y0, slot, color] = rows[k];
    const [r1, y1] = rows[k + 1];
    if (!slot) continue;
    for (let i = 0; i < sides; i++) {
      const [a, b, c, d] = [at(r0, i, y0), at(r0, i + 1, y0), at(r1, i + 1, y1), at(r1, i, y1)];
      if (r0 < 0.01) tri(out, slot, a, c, d, color);
      else if (r1 < 0.01) tri(out, slot, a, b, c, color);
      else quad4(out, slot, a, b, c, d, color);
    }
  }
}

function columns(out, detail) {
  const sides = [6, 10, 20][detail];
  for (const { x, z, r } of COLUMNS)
    turned(
      out,
      [
        [r, FOOT, 'concrete', CONCRETE],
        [r, 23.6],
      ],
      sides,
      [x, z],
    );
  turned(
    out,
    [
      [7, FOOT, 'concrete', UNDER],
      [7, 0.35, 'concrete', RIM],
      [0, 0.35],
    ],
    [8, 12, 24][detail],
  );
  if (!detail) return;
  // The open stair winds round the slimmer column, one turn every 3.6 m.
  const { x, z, r } = COLUMNS[1];
  const steps = detail > 1 ? 10 : 5;
  const turns = 6;
  const outer = r + 1.15;
  const point = (radius, i, y) => {
    const a = Math.PI + (2 * Math.PI * i) / steps;
    return [x + radius * Math.sin(a), y, z + radius * Math.cos(a)];
  };
  for (let i = 0; i < steps * turns; i++) {
    const [y0, y1] = [i, i + 1].map((k) => 0.4 + (3.6 * k) / steps);
    const [a, b, c, d] = [
      point(r - 0.05, i, y0),
      point(outer, i, y0),
      point(outer, i + 1, y1),
      point(r - 0.05, i + 1, y1),
    ];
    const down = (p) => [p[0], p[1] - 0.22, p[2]];
    quad4(out, 'steel', a, b, c, d, STEEL);
    quad4(out, 'steel', down(d), down(c), down(b), down(a), DARK);
    quad4(out, 'steel', down(b), down(c), c, b, STEEL);
    if (detail > 1) {
      const up = (p, h) => [p[0], p[1] + h, p[2]];
      tube(out, 'steel', up(b, 1), up(c, 1), 0.035, RAIL, 3);
      if (i % 2 === 0) tube(out, 'steel', b, up(b, 1), 0.03, RAIL, 3);
    }
  }
}

function railing(out, r, y, detail) {
  if (detail < 2) return;
  const count = 30;
  const at = (i, h) => {
    const a = (2 * Math.PI * i) / count;
    return [r * Math.sin(a), y + h, r * Math.cos(a)];
  };
  for (let i = 0; i < count; i++) {
    for (const h of [0.6, 1.15]) tube(out, 'steel', at(i, h), at(i + 1, h), 0.035, RAIL, 3);
    tube(out, 'steel', at(i, 0), at(i, 1.15), 0.04, RAIL, 3);
  }
}

/** The three stacked decks of rooms. */
function decks(out, detail) {
  const sides = [12, 20, 40][detail];
  turned(
    out,
    [
      [0, 23.3, 'concrete', UNDER],
      [5.3, 23.3, 'concrete', UNDER],
      [6.3, 24.2, 'concrete', RIM],
      [6.3, 25.35, 'concrete', RIM],
      [5.1, 25.36, 'concrete', CONCRETE],
      [5.1, 31.3, 'concrete', UNDER],
      [7.05, 31.35, 'concrete', RIM],
      [7.05, 32.5, 'concrete', RIM],
      [6.15, 32.52, 'glass', GLASS],
      [6.75, 35.9, 'concrete', UNDER],
      [7.05, 35.95, 'concrete', RIM],
      [7.05, 36.75, 'concrete', RIM],
      [0, 36.8],
    ].filter((_, i) => detail || ![2, 3].includes(i)),
    sides,
  );
  // Round bay on one side of the middle deck, facing away from the open stair.
  turned(
    out,
    [
      [4.9, 27.7, 'concrete', UNDER],
      [6.4, 27.9, 'concrete', CONCRETE],
      [7, 28.5, 'concrete', CONCRETE],
      [7, 31.36],
    ],
    detail > 1 ? 10 : 4,
    [0, 0],
    0.32 * Math.PI,
    0.72 * Math.PI,
  );
  const end = (a, flip) => {
    const p = (r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
    const ring = [p(4.9, 27.7), p(6.4, 27.9), p(7, 28.5), p(7, 31.36), p(4.9, 31.36)];
    for (let i = 1; i + 1 < ring.length; i++) {
      const [b, c] = flip ? [ring[i + 1], ring[i]] : [ring[i], ring[i + 1]];
      tri(out, 'concrete', ring[0], b, c, CONCRETE);
    }
  };
  end(0.32 * Math.PI, false);
  end(0.72 * Math.PI, true);
  if (!detail) return;
  // Window bands of the middle and lower deck.
  const band = (r, y0, y1, from, to, count, color) => {
    for (let i = 0; i < count; i++) {
      const gap = 0.06 / r;
      const [a, b] = [i, i + 1].map((k) => from + ((to - from) * k) / count);
      const at = (t, y) => [r * Math.sin(t), y, r * Math.cos(t)];
      quad4(
        out,
        'glass',
        at(a + gap, y0),
        at(b - gap, y0),
        at(b - gap, y1),
        at(a + gap, y1),
        color,
      );
    }
  };
  const count = detail > 1 ? 9 : 4;
  band(5.16, 29.05, 31.05, -0.55 * Math.PI, 0.06 * Math.PI, count, GLASS_DARK);
  band(5.16, 27.15, 28.1, -0.55 * Math.PI, 0.2 * Math.PI, count, GLASS_DARK);
  band(5.16, 29.05, 31.05, 0.85 * Math.PI, 1.35 * Math.PI, count, GLASS_DARK);
  if (detail > 1)
    for (let i = 0; i < 28; i++) {
      const a = (2 * Math.PI * i) / 28;
      const at = (r, y) => [r * Math.sin(a), y, r * Math.cos(a)];
      tube(out, 'steel', at(6.17, 32.5), at(6.77, 35.95), 0.06, DARK, 3);
    }
  railing(out, 6.2, 25.35, detail);
  railing(out, 6.95, 32.5, detail);
}

/** Radius of the turning cowl at a height. */
const SHAPE = [
  [37.3, 7],
  [45, 6.65],
  [55, 5.85],
  [62, 5.4],
  [69, 4.6],
];
function radius(y) {
  for (let i = 1; i < SHAPE.length; i++) {
    const [[y0, r0], [y1, r1]] = [SHAPE[i - 1], SHAPE[i]];
    if (y <= y1 || i === SHAPE.length - 1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
}
/** The slanting cut runs from 41 m in front to 68.7 m at the back. */
const cut = (y) => 6.85 - ((y - 41) * 11.45) / 27.7;
const onCowl = (a, y) => [radius(y) * Math.sin(a), y, radius(y) * Math.cos(a)];
function rimAt(a) {
  let [low, high] = [40, 69.5];
  for (let i = 0; i < 40; i++) {
    const mid = (low + high) / 2;
    if (radius(mid) * Math.cos(a) < cut(mid)) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

function cowl(out, detail) {
  const count = [8, 16, 32][detail];
  const wire = [0.13, 0.11, 0.075][detail];
  const step = [7.9, 3.95, 1.58][detail];
  const base = 37.3;
  const angle = (i) => (2 * Math.PI * i) / count;
  const tops = Array.from({ length: count }, (_, i) => rimAt(angle(i)));
  const rows = [];
  for (let y = base; y < 68; y += step) rows.push(y);
  for (let i = 0; i < count; i++) {
    // Upright, bent where the shell bends.
    const stops = [base, ...SHAPE.slice(1, -1).map(([y]) => y), 99].filter((y) => y < tops[i]);
    stops.push(tops[i]);
    for (let k = 0; k + 1 < stops.length; k++)
      tube(
        out,
        'steel',
        onCowl(angle(i), stops[k]),
        onCowl(angle(i), stops[k + 1]),
        wire * 1.3,
        STEEL,
        3,
      );
    // Hoops between this upright and the next, as far as both reach.
    const next = tops[(i + 1) % count];
    for (const y of rows)
      if (y > base && y < Math.min(tops[i], next))
        tube(out, 'steel', onCowl(angle(i), y), onCowl(angle(i + 1), y), wire, STEEL, 3);
    if (detail > 1 && i % 2 === 0) {
      // Bracing in the lowest rows and up the back.
      const reach = Math.abs(angle(i) - Math.PI) < 0.3 ? 18 : 2;
      for (let k = 0; k < reach && rows[k + 1] < Math.min(tops[i], next); k++) {
        const flip = k % 2;
        tube(
          out,
          'steel',
          onCowl(angle(i + flip), rows[k]),
          onCowl(angle(i + 1 - flip), rows[k + 1]),
          0.05,
          STEEL,
          3,
        );
      }
    }
  }
  // Turning ring at the foot of the cowl.
  turned(
    out,
    [
      [6.7, 36.85, 'steel', DARK],
      [7.12, 36.95, 'steel', DARK],
      [7.12, 37.4, 'steel', STEEL],
      [6.7, 37.45, 'steel', DARK],
      [6.7, 36.85],
    ],
    [12, 20, 32][detail],
  );
  // The white band along the slanting edge.
  const parts = [14, 24, 48][detail];
  const edge = Array.from({ length: parts }, (_, i) => {
    const a = (2 * Math.PI * i) / parts;
    // More points where the edge is steep in front and behind.
    const t = a + 0.35 * Math.sin(2 * a);
    return onCowl(t, rimAt(t));
  });
  const middle = [0, 54.8, 1.1];
  const slope = Math.hypot(11.45, 27.7);
  const normal = [0, 11.45 / slope, 27.7 / slope];
  const outward = (p) => {
    const v = p.map((c, k) => c - middle[k]);
    const len = Math.hypot(...v);
    return v.map((c) => c / len);
  };
  const ring = edge.map((p) => {
    const o = outward(p);
    const at = (r, d) => p.map((c, k) => c + o[k] * r + normal[k] * d);
    return [at(-0.36, 0.14), at(0.3, 0.14), at(0.3, -0.14), at(-0.36, -0.14)];
  });
  for (let i = 0; i < parts; i++) {
    const [p, q] = [ring[i], ring[(i + 1) % parts]];
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      quad4(out, 'paint', p[k], p[m], q[m], q[k], WHITE);
    }
  }
}

/** Fixed mast in red and white bands with the yellow tide collar, and the yellow vane. */
function mast(out, detail) {
  const sides = [5, 8, 12][detail];
  turned(
    out,
    [
      [0.75, 36.8, 'steel', DARK],
      [0.55, 40.5, 'paint', YELLOW],
      [0.62, 43.3, 'paint', YELLOW],
      [0.82, 43.32, 'paint', YELLOW],
      [0.82, 44.7, 'paint', YELLOW],
      [0.54, 44.72, 'paint', WHITE],
      [0.54, 49.2, 'paint', RED],
      [0.53, 53.6, 'paint', WHITE],
      [0.51, 58.1, 'paint', RED],
      [0.49, 62.6, 'paint', WHITE],
      [0.46, 67, 'paint', RED],
      [0.42, 74.7, 'paint', WHITE],
      [0, 75],
    ],
    sides,
  );
  // Vane that hangs from the front of the white band.
  const top = [-3.45, 43, 6.35];
  const low = [-2.35, 38.4, 7.35];
  const box = (p, w, d) => [
    [p[0] - w, p[1], p[2] + d],
    [p[0] + w, p[1], p[2] + d],
    [p[0] + w, p[1], p[2] - d],
    [p[0] - w, p[1], p[2] - d],
  ];
  const [u, v] = [box(low, 0.7, 0.4), box(top, 0.55, 0.3)];
  for (let k = 0; k < 4; k++)
    quad4(out, 'paint', u[k], u[(k + 1) % 4], v[(k + 1) % 4], v[k], YELLOW);
  quad4(out, 'paint', ...v, YELLOW);
  quad4(out, 'paint', ...u.toReversed(), YELLOW);
  if (!detail) return;
  turned(
    out,
    [
      [0.4, 65.95, 'paint', WHITE],
      [1.15, 66, 'paint', WHITE],
      [1.15, 66.2, 'paint', WHITE],
      [0.4, 66.25],
    ],
    detail > 1 ? 12 : 6,
  );
  if (detail < 2) return;
  // Truss that carries the drive under the collar, and two arms to the shell.
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12;
    const b = a + Math.PI / 12;
    const at = (r, t, y) => [r * Math.sin(t), y, r * Math.cos(t)];
    tube(out, 'steel', at(6.6, a, 37.5), at(0.8, a, 40.6), 0.08, STEEL, 3);
    tube(out, 'steel', at(6.5, b, 39.2), at(0.8, a, 40.6), 0.06, STEEL, 3);
    tube(out, 'steel', at(3.6, a, 37), at(3.6, a, 39.1), 0.06, STEEL, 3);
  }
  for (const y of [42.8, 45.9])
    tube(
      out,
      'steel',
      [0.4, y, -0.2],
      [radius(y) * Math.sin(1.9), y, radius(y) * Math.cos(1.9)],
      0.16,
      RAIL,
      4,
    );
}

function build(out, detail) {
  columns(out, detail);
  decks(out, detail);
  cowl(out, detail);
  mast(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
