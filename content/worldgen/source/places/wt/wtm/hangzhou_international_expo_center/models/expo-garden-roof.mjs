/** Original expo podium, planted roof and ceremonial portico facing the river park. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  ribbon,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  canopy,
  entryDeck,
  gardenBeds,
  hallOutline,
  shellApertures,
  towerWings,
} from './alignment.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.28, roughness: 0.61 },
  frame: { graph: 'metal_painted', slot: 'trim', metallic: 0.22, roughness: 0.65 },
  deck: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.86 },
  grove: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.97 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0.19, roughness: 0.35 },
  bronze: { graph: 'metal_bronze_cast', slot: 'trim', metallic: 0.27, roughness: 0.76 },
};
const silver = rgb('d9dad3');
const lowerSilver = rgb('b3b5ae');
const concrete = rgb('acaba0');
const warmStone = rgb('bbad92');
const gold = rgb('b5a78e');
const timber = rgb('765447');
const glass = rgb('6b8792');
const darkGlass = rgb('55717e');
const gardenLow = rgb('7f8a61');
const gardenMid = rgb('6d8258');
const gardenHigh = rgb('557251');
const turf = rgb('91a06b');
const pathColor = rgb('aea389');
const water = rgb('527175');
const terraceY = 44;

function face(out, key, points, direction, color) {
  const normal = normalFor(...points.slice(0, 3));
  const oriented =
    normal.reduce((sum, n, i) => sum + n * direction[i], 0) >= 0 ? points : [...points].reverse();
  if (oriented.length === 3)
    out.addTriangle(
      key,
      'palette:#ffffff',
      oriented,
      normalFor(...oriented),
      [
        [0, 0],
        [1, 0],
        [1, 1],
      ],
      color,
    );
  else quad(out, key, oriented, normalFor(...oriented.slice(0, 3)), color);
}
const up = [0, 1, 0],
  down = [0, -1, 0];
const front = [0, 0, 1],
  back = [0, 0, -1];
const side = [1, 0, 0];
const lift = ([x, y, z], dy) => [x, y + dy, z];
const mix = (a, b, t) => a + (b - a) * t;
const shade = (color, f) => color.map((x) => x * f);
const rect = (x0, z0, x1, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];

function façades(sink, detail) {
  const out = withFootprintCaps(sink);
  extrude(out, 'deck', hallOutline, -5.4, 4.0, concrete, { top: false });
  extrude(out, 'glass', hallOutline, 4.0, 42.4, darkGlass, { top: false });
  extrude(out, 'frame', hallOutline, 42.36, 44, warmStone, { topSlot: 'deck', topColor: concrete });
  for (const [low, high] of [
    [13.3, 14.2],
    [27.0, 28.3],
    [40.9, 42.45],
  ])
    ribbon(out, 'frame', hallOutline, low, high, warmStone, {
      offset: 0.65,
      minLength: 9,
      inset: 0.15,
    });
  const outline = outwardRing(hallOutline);
  for (const [i, a] of outline.entries()) {
    const b = outline[(i + 1) % outline.length],
      span = wallFace(a, b);
    if (span.length < 7) continue;
    const bays = Math.max(1, Math.floor(span.length / detail.façade));
    for (let j = 0; j < bays; j++) {
      const start = ((j + 0.5) * span.length) / bays;
      const color = shade(gold, 0.94 + 0.04 * (j % 3));
      face(
        out,
        'frame',
        [
          span.P(start - 0.67, 4.05, 0.76),
          span.P(start + 0.67, 4.05, 0.76),
          span.P(start + 0.67, 41.3, 0.76),
          span.P(start - 0.67, 41.3, 0.76),
        ],
        [span.normal[0], 0, span.normal[1]],
        color,
      );
      if (detail.tier < 2) continue;
      const x = start + (span.length / bays) * 0.31;
      if (x + 1.0 < span.length)
        face(
          out,
          'glass',
          [
            span.P(x - 0.78, 14.8, 0.15),
            span.P(x + 0.78, 14.8, 0.15),
            span.P(x + 0.78, 27.0, 0.15),
            span.P(x - 0.78, 27.0, 0.15),
          ],
          [span.normal[0], 0, span.normal[1]],
          glass,
        );
    }
  }
}

const ribbonSection = [
  [-167, 45.7],
  [-150, 55.1],
  [-131, 69.6],
  [-111, 77.8],
  [-86, 70.3],
  [-62, 61.8],
  [-35, 58.4],
  [-9, 59.1],
  [16, 57.8],
  [42, 54.8],
  [62, 52.7],
  [78, 49.5],
  [85.5, 46],
  [93.8, 41.6],
  [97.4, 37.85],
];
function profile(z) {
  const j = ribbonSection.findIndex(([station]) => station >= z);
  if (j === 0) return ribbonSection[0][1];
  if (j < 0) return ribbonSection.at(-1)[1];
  const [a, lo] = ribbonSection[j - 1],
    [b, hi] = ribbonSection[j];
  return mix(lo, hi, (z - a) / (b - a));
}
// The silver ribbon fills the gap between the two mapped roof gardens: its edges are straight-line
// fits to the east edge of OSM way 582138512 and the west edge of OSM way 1016020304.
const leftAt = (z) => -183.363 + (z + 167) * 0.03804;
const rightAt = (z) => -98.094 + (z + 167) * 0.03791;
function roofPoint(x, z) {
  const u = (x - leftAt(z)) / (rightAt(z) - leftAt(z));
  return [x, profile(z) + 8.15 * Math.sin(Math.PI * Math.max(0, Math.min(1, u))), z];
}
function patch(out, xl0, xr0, z0, xl1, xr1, z1, divisions, soffit) {
  for (let i = 0; i < divisions; i++) {
    const a = i / divisions,
      b = (i + 1) / divisions;
    const p = roofPoint(mix(xl0, xr0, a), z0),
      q = roofPoint(mix(xl0, xr0, b), z0);
    const r = roofPoint(mix(xl1, xr1, b), z1),
      s = roofPoint(mix(xl1, xr1, a), z1);
    face(out, 'roof', [p, q, r, s], up, shade(silver, 0.973 + (i % 5) * 0.006));
    if (soffit)
      face(
        out,
        'roof',
        [lift(p, -1.32), lift(q, -1.32), lift(r, -1.32), lift(s, -1.32)],
        down,
        lowerSilver,
      );
  }
}
function shell(out, detail) {
  const holes = shellApertures.slice(0, detail.tier === 0 ? 3 : 5);
  const marks = ribbonSection.flatMap(([z], i) =>
    i === 0 || detail.tier === 0 ? [z] : [(z + ribbonSection[i - 1][0]) / 2, z],
  );
  for (const [x, z, rx, rz] of holes)
    for (let i = 0; i <= detail.hole; i++)
      marks.push(z - rz * Math.cos((i * Math.PI) / detail.hole));
  const rows = [...new Set(marks.map((z) => +z.toFixed(5)))].sort((a, b) => a - b);
  const within = (z) => holes.find(([, k, , rz]) => Math.abs(z - k) < rz);
  const half = (z, cz, r, rz) => r * Math.sqrt(Math.max(0, 1 - Math.pow((z - cz) / rz, 2)));
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1],
      b = rows[i];
    const hole = within((a + b) / 2);
    if (hole) {
      const [x, z, r, rz] = hole,
        ha = half(a, z, r, rz),
        hb = half(b, z, r, rz);
      const count = Math.max(1, Math.floor(detail.cross / 2));
      patch(out, leftAt(a), x - ha, a, leftAt(b), x - hb, b, count, detail.tier > 0);
      patch(out, x + ha, rightAt(a), a, x + hb, rightAt(b), b, count, detail.tier > 0);
    } else
      patch(out, leftAt(a), rightAt(a), a, leftAt(b), rightAt(b), b, detail.cross, detail.tier > 0);
    for (const [edge, n] of [
      [leftAt, [-1, 0, 0]],
      [rightAt, side],
    ]) {
      const p = roofPoint(edge(a), a),
        q = roofPoint(edge(b), b);
      face(out, 'frame', [p, q, lift(q, -1.33), lift(p, -1.33)], n, silver);
    }
  }
  for (const [z, direction] of [
    [rows[0], back],
    [rows.at(-1), front],
  ]) {
    for (let k = 0; k < detail.cross; k++) {
      const p = roofPoint(mix(leftAt(z), rightAt(z), k / detail.cross), z);
      const q = roofPoint(mix(leftAt(z), rightAt(z), (k + 1) / detail.cross), z);
      face(out, 'frame', [p, q, lift(q, -1.33), lift(p, -1.33)], direction, silver);
    }
  }
  // Slender outward braces carry the visible ribbon over both rooftop decks.
  if (detail.tier > 0)
    for (const z of [-148, -121, -96, -70, -44, -18, 8, 35, 61]) {
      for (const x of [leftAt(z) + 2.8, rightAt(z) - 2.8]) {
        const [, high] = roofPoint(x, z);
        face(
          out,
          'frame',
          [
            [x - 1.2, terraceY, z - 4],
            [x + 1.2, terraceY, z - 4],
            [x + 3.7, high - 1.3, z + 6],
            [x + 1.3, high - 1.3, z + 6],
          ],
          side,
          lowerSilver,
        );
      }
    }
}

function dome(out, detail) {
  const [x, z] = shellApertures[0];
  const count = detail.tier === 0 ? 12 : detail.tier === 1 ? 20 : 36;
  const rings = detail.tier === 0 ? 2 : detail.tier === 1 ? 4 : 7;
  const p = (a, t) => [
    x + 30 * Math.sin(t) * Math.cos(a),
    57.1 + 23.5 * Math.cos(t),
    z + 30 * Math.sin(t) * Math.sin(a),
  ];
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count,
      b = ((i + 1) * 2 * Math.PI) / count;
    face(
      out,
      'glass',
      [[x, 80.6, z], p(a, Math.PI / (2 * rings)), p(b, Math.PI / (2 * rings))],
      up,
      glass,
    );
    for (let j = 1; j < rings; j++) {
      const t = (j * Math.PI) / (2 * rings),
        u = ((j + 1) * Math.PI) / (2 * rings);
      face(
        out,
        'glass',
        [p(a, t), p(a, u), p(b, u), p(b, t)],
        up,
        shade(glass, 0.93 + ((i + j) % 4) * 0.027),
      );
    }
  }
}

function wing(out, bounds, detail) {
  const {
    bounds: [x0, z0, x1, z1],
    height,
  } = bounds;
  const n = detail.tier === 0 ? 5 : detail.tier === 1 ? 9 : 17;
  const high = (u) => 44 + (height - 44) * Math.sin(0.5 * Math.PI * Math.min(1, u * 1.05));
  const floorColor = shade(warmStone, 0.92);
  box(out, 'deck', [x0, -4.4, z0], [x1, 44, z1], warmStone);
  if (detail.tier > 0)
    for (let y = 4.65; y < 38.4; y += detail.tier === 1 ? 7.2 : 4.25) {
      for (const [z, facing] of [
        [z0 - 0.14, back],
        [z1 + 0.14, front],
      ])
        face(
          out,
          'glass',
          [
            [x0 + 1.4, y, z],
            [x1 - 1.4, y, z],
            [x1 - 1.4, y + 2.45, z],
            [x0 + 1.4, y + 2.45, z],
          ],
          facing,
          darkGlass,
        );
    }
  for (let k = 0; k < n; k++) {
    const u = k / n,
      v = (k + 1) / n,
      a = mix(x0, x1, u),
      b = mix(x0, x1, v);
    const ha = high(u),
      hb = high(v);
    face(
      out,
      'roof',
      [
        [a, ha, z0],
        [a, ha, z1],
        [b, hb, z1],
        [b, hb, z0],
      ],
      up,
      shade(gold, 1.11),
    );
    for (const [z, normal] of [
      [z0, back],
      [z1, front],
    ]) {
      if (k === 0)
        face(
          out,
          'frame',
          [
            [a, 44, z],
            [b, 44, z],
            [b, hb, z],
          ],
          normal,
          gold,
        );
      else
        face(
          out,
          'frame',
          [
            [a, 44, z],
            [b, 44, z],
            [b, hb, z],
            [a, ha, z],
          ],
          normal,
          gold,
        );
      if (detail.tier > 0)
        for (let y = 48; y < Math.min(ha, hb) - 1.1; y += detail.tier === 1 ? 6.1 : 4.25) {
          const off = z + normal[2] * 0.15;
          face(
            out,
            'glass',
            [
              [a + 0.28, y, off],
              [b - 0.28, y, off],
              [b - 0.28, y + 2.43, off],
              [a + 0.28, y + 2.43, off],
            ],
            normal,
            darkGlass,
          );
        }
    }
  }
  const highSide = high(1);
  face(
    out,
    'frame',
    [
      [x1, 44, z0],
      [x1, highSide, z0],
      [x1, highSide, z1],
      [x1, 44, z1],
    ],
    side,
    floorColor,
  );
  if (detail.tier > 0)
    for (let y = 47.5; y < highSide - 2.5; y += detail.tier === 1 ? 6.1 : 4.25)
      face(
        out,
        'glass',
        [
          [x1 + 0.12, y, z1 - 1.0],
          [x1 + 0.12, y, z0 + 1.0],
          [x1 + 0.12, y + 2.6, z0 + 1.0],
          [x1 + 0.12, y + 2.6, z1 - 1.0],
        ],
        side,
        glass,
      );
}

function grove(out, x, z, r, h, color) {
  const Y = terraceY + 0.26;
  const t = [x, Y + h, z],
    b = [x, Y + 0.34, z];
  const rim = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3;
    return [x + r * Math.cos(a), Y + h * 0.58, z + r * Math.sin(a)];
  });
  for (let k = 0; k < rim.length; k++) {
    const a = rim[k],
      q = rim[(k + 1) % rim.length];
    face(out, 'grove', [t, a, q], up, color);
    face(out, 'grove', [b, a, q], down, shade(color, 0.86));
  }
}
function gardens(sink, detail) {
  const out = withFootprintCaps(sink);
  for (const [i, bed] of gardenBeds.entries()) {
    const xs = bed.map((p) => p[0]),
      zs = bed.map((p) => p[1]),
      x0 = Math.min(...xs),
      x1 = Math.max(...xs);
    const z0 = Math.min(...zs),
      z1 = Math.max(...zs);
    // The skyline level uses each mapped garden's bounding rectangle to stay within budget.
    const shape = detail.tier ? bed : rect(x0, z0, x1, z1);
    extrude(out, 'grove', shape, terraceY - 0.05, terraceY + 0.26, i ? gardenMid : turf);
    if (!detail.tier) continue;
    const shrubRows = detail.tier === 1 ? 3 : 6;
    for (let t = 0; t < shrubRows; t++) {
      for (const [i, [fraction, size]] of [
        [0.24, 4.2],
        [0.49, 3.8],
        [0.72, 4.3],
      ].entries()) {
        const x = mix(x0, x1, fraction) + 4.1 * Math.sin((i + 1) * (t + 1) * 1.61);
        const z =
          mix(z0, z1, 0.17 + (0.69 * (t + 0.5)) / shrubRows) +
          4.6 * Math.sin((t + 1) * (i + 2) * 0.77);
        grove(
          sink,
          x,
          z,
          size + (t % 3) * 1.1,
          4.3 + ((i + t) % 4) * 1.2,
          t % 3 === 0 ? gardenLow : gardenHigh,
        );
      }
    }
  }
  if (detail.tier > 0) {
    // Generic garden layout: per mapped garden, one straight path along its length at 20% of its
    // width east of centre, and one oval pond 15% of its width west of centre.
    const promenades = gardenBeds.map((bed) => {
      const xs = bed.map((p) => p[0]),
        zs = bed.map((p) => p[1]);
      const x = mix(Math.min(...xs), Math.max(...xs), 0.7),
        z0 = Math.min(...zs),
        z1 = Math.max(...zs);
      return [
        [x, mix(z0, z1, 0.1)],
        [x, mix(z0, z1, 0.9)],
      ];
    });
    for (const route of promenades) {
      const edges = route.map(([x, z], i) => {
        const a = route[Math.max(0, i - 1)],
          b = route[Math.min(route.length - 1, i + 1)];
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          q = 1.47 / Math.hypot(dx, dz);
        return [
          [x - dz * q, 44.31, z + dx * q],
          [x + dz * q, 44.31, z - dx * q],
        ];
      });
      for (let i = 1; i < edges.length; i++) {
        const [a, b] = edges[i - 1],
          [c, d] = edges[i];
        face(out, 'deck', [a, b, d, c], up, pathColor);
      }
    }
    const feature = gardenBeds.map((bed) => {
      const xs = bed.map((p) => p[0]),
        zs = bed.map((p) => p[1]);
      const w = Math.max(...xs) - Math.min(...xs),
        l = Math.max(...zs) - Math.min(...zs);
      return [
        mix(Math.min(...xs), Math.max(...xs), 0.35),
        mix(Math.min(...zs), Math.max(...zs), 0.5),
        0.12 * w,
        0.06 * l,
      ];
    });
    for (const [x, z, a, b] of feature) {
      const ring = Array.from({ length: 12 }, (_, i) => [
        x + a * Math.cos((i * Math.PI) / 6),
        z + b * Math.sin((i * Math.PI) / 6),
      ]);
      extrude(out, 'glass', ring, terraceY + 0.24, terraceY + 0.3, water);
      ribbon(out, 'deck', ring, terraceY + 0.28, terraceY + 0.45, pathColor);
    }
  }
}

function entryPiers(out, x, z, sign, detail) {
  const low = 2.43,
    high = 17.14;
  const n = detail.tier === 0 ? 2 : detail.tier === 1 ? 5 : 8;
  const ring = (t) => {
    const center = x + sign * 3.15 * Math.sin(Math.PI * t);
    const half = 1.35 + 1.0 * Math.abs(2 * t - 1);
    return [
      [center - half, low + (high - low) * t, z - 1.38],
      [center - half, low + (high - low) * t, z + 1.38],
      [center + half, low + (high - low) * t, z + 1.38],
      [center + half, low + (high - low) * t, z - 1.38],
    ];
  };
  for (let k = 0; k < n; k++) {
    const a = ring(k / n),
      b = ring((k + 1) / n);
    for (let j = 0; j < a.length; j++) {
      const next = (j + 1) % a.length;
      face(
        out,
        'frame',
        [a[j], b[j], b[next], a[next]],
        [[1, 0, 0], front, [-1, 0, 0], back][j],
        silver,
      );
    }
  }
}
function frontEntry(sink, detail) {
  const out = withFootprintCaps(sink);
  extrude(out, 'deck', entryDeck, -4.2, 2.4, concrete, { topColor: shade(concrete, 1.12) });
  extrude(out, 'glass', canopy, 17.25, 17.67, glass, { topColor: shade(glass, 1.22) });
  const xs = canopy.map((p) => p[0]),
    zs = canopy.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  for (const z of [92.4, 105.4, 117.1]) {
    entryPiers(out, x0 + 4, z, 1, detail);
    entryPiers(out, x1 - 4, z, -1, detail);
    box(out, 'bronze', [x0 + 1.8, 16.25, z - 1.2], [x1 - 1.8, 17.3, z + 1.2], timber);
  }
  const bands = detail.tier === 0 ? 3 : detail.tier === 1 ? 17 : 42;
  for (let i = 0; i < bands; i++) {
    const x = mix(x0 + 1, x1 - 1, i / (bands - 1));
    box(out, 'frame', [x - 0.3, 17.05, z0], [x + 0.3, 17.65, z1], silver);
  }
  for (const z of [z0, z1]) box(out, 'frame', [x0, 17.23, z - 0.42], [x1, 17.98, z + 0.42], silver);
  const door = 88.5;
  box(out, 'bronze', [x0 + 8, 2.39, door - 0.55], [x1 - 7, 15.0, door], timber);
  box(out, 'glass', [x0 + 9.5, 2.42, door + 0.02], [x1 - 8.5, 14.25, door + 0.35], darkGlass);
  for (let i = 0; i < 7; i++) {
    const x = mix(x0 + 9.7, x1 - 8.6, i / 6);
    box(out, 'bronze', [x - 0.11, 2.41, door + 0.21], [x + 0.11, 14.4, door + 0.55], timber);
  }
}

function build(out, detail) {
  façades(out, detail);
  for (const tower of towerWings) wing(out, tower, detail);
  gardens(out, detail);
  shell(out, detail);
  dome(out, detail);
  frontEntry(out, detail);
}
export const buildSkyline = (out) => build(out, { tier: 0, hole: 3, cross: 2, façade: 60 });
export const buildDistrict = (out) => build(out, { tier: 1, hole: 4, cross: 6, façade: 20 });
export const buildStreet = (out) => build(out, { tier: 2, hole: 7, cross: 10, façade: 10 });
export const buildMaster = (out) => build(out, { tier: 3, hole: 9, cross: 13, façade: 7.3 });
