/** UTEC's 2015 campus: leaning cross walls over the ravine, one roof slab, stepped rooms to the street. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  CANOPY,
  endWall,
  LEAN,
  LEANING_WALL,
  northFoot,
  PLINTH,
  pairs,
  rooms,
  STOREY,
  setbacks,
  southLine,
} from './campus-profile.mjs';

export const surfaces = {
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.9, metallic: 0 },
  tube: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.31, metallic: 0.15 },
  garden: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.94, metallic: 0 },
};

const concrete = rgb('b0ada6');
const wall = rgb('a6a39c');
const plinth = rgb('a3a099');
const deck = rgb('9b9790');
const window = rgb('39444a');
const plant = rgb('56683f');
const sign = rgb('24272a');
const ROOF = 43;
/** The recess wall behind the cross walls, meters from the foot. */
const RECESS = 9;
const FOOTING = -6;
/** How far the foot of the retaining wall comes out below the plinth. */
const BATTER = 1.3;
const tint = (color, m) => color.map((v) => v * m);

/** The ravine edge at x: its foot, and the wall line that leans out above the plinth. */
function foot(x) {
  const i = Math.max(
    1,
    northFoot.findIndex(([station]) => station >= x),
  );
  const [a, za] = northFoot[i - 1],
    [b, zb] = northFoot[i];
  return za + ((zb - za) * (x - a)) / (b - a);
}
const edge = (x, y) => foot(x) - (LEAN * Math.max(0, y - PLINTH)) / (CANOPY - PLINTH);
const recess = (x) => foot(x) + RECESS;

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

/** An upright block on any plan outline; `under` draws its underside. */
function slab(out, slot, outline, bottom, top, color, { under = true, topColor = color } = {}) {
  for (let i = 0; i < outline.length; i++) {
    const [x, z] = outline[i],
      [u, v] = outline[(i + 1) % outline.length];
    if (Math.abs(x - u) + Math.abs(z - v) < 0.02) continue;
    panel(
      out,
      slot,
      [
        [x, bottom, z],
        [x, top, z],
        [u, top, v],
        [u, bottom, v],
      ],
      color,
    );
  }
  const indices = earcut(outline.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const at = (y) => indices.slice(i, i + 3).map((k) => [outline[k][0], y, outline[k][1]]);
    const [a, b, c] = at(top);
    const up = normalFor(a, b, c)[1] > 0;
    tri(out, slot, ...(up ? [a, b, c] : [a, c, b]), topColor);
    if (!under) continue;
    const [d, e, f] = at(bottom);
    tri(out, slot, ...(up ? [d, f, e] : [d, e, f]), color);
  }
}

/** A wall across the building: an outline in z and y, `thick` meters wide at x. */
function crossWall(out, x, thick, section, color) {
  const at = (side) => section.map(([z, y]) => [x + (side * thick) / 2, y, z]);
  const [west, east] = [at(-1), at(1)];
  const indices = earcut(section.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3);
    const t = [west[a], west[b], west[c]];
    const out0 = normalFor(...t)[0] < 0;
    tri(out, 'concrete', ...(out0 ? t : [t[0], t[2], t[1]]), color);
    const s = [east[a], east[b], east[c]];
    tri(out, 'concrete', ...(out0 ? [s[0], s[2], s[1]] : s), color);
  }
  for (let i = 0; i < section.length; i++) {
    const j = (i + 1) % section.length;
    panel(out, 'concrete', [west[i], east[i], east[j], west[j]], color);
  }
}

const stations = (x0, x1) => [
  x0,
  ...northFoot.map(([x]) => x).filter((x) => x > x0 + 0.5 && x < x1 - 0.5),
  x1,
];

/** Battered retaining wall over the ravine and the plinth that meets the street. */
function base(out, tier) {
  const line = stations(-59.6, 60.4);
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const at = (x, y, d) => [x, y, foot(x) - d];
    panel(
      out,
      'foundation',
      [at(a, PLINTH, 0), at(b, PLINTH, 0), at(b, -1, BATTER), at(a, -1, BATTER)],
      plinth,
    );
    panel(
      out,
      'foundation',
      [at(a, -1, BATTER), at(b, -1, BATTER), at(b, FOOTING, BATTER), at(a, FOOTING, BATTER)],
      plinth,
    );
  }
  for (const x of [-59.6, 60.4])
    panel(
      out,
      'foundation',
      [
        [x, PLINTH, foot(x)],
        [x, -1, foot(x) - BATTER],
        [x, FOOTING, foot(x) - BATTER],
        [x, FOOTING, foot(x)],
      ],
      plinth,
    );
  const rows = tier === 'skyline' ? farLine : southLine;
  const south = rows.toReversed().flatMap(([a, b, z]) => [
    [b, z],
    [a, z],
  ]);
  slab(
    out,
    'foundation',
    [...line.map((x) => [x, foot(x)]), [60.4, 15], ...south, [-51, 18.3], [-59.6, 18.3]],
    FOOTING,
    PLINTH,
    plinth,
    { under: false, topColor: deck },
  );
  // Street rooms: dark glazing under the plain upper half of the plinth.
  for (const [a, b, z] of [
    [-49.6, -31, 24.2],
    [-27.4, -4, 26.6],
    [0.4, 12.4, 21],
    [29.4, 37.8, 21.5],
  ]) {
    panel(
      out,
      'glass',
      [
        [a, 0.35, z + 0.07],
        [b, 0.35, z + 0.07],
        [b, 3.9, z + 0.07],
        [a, 3.9, z + 0.07],
      ],
      window,
    );
    if (tier === 'skyline') continue;
    const count = Math.round((b - a) / (tier === 'master' ? 2.4 : 7));
    for (let i = 0; i <= count; i++) {
      const x = a + ((b - a) * i) / count;
      box(out, 'tube', [x - 0.08, 0.35, z], [x + 0.08, 3.9, z + 0.18], tint(wall, 0.6));
    }
  }
  // Landings at the two street entrances.
  box(out, 'foundation', [-57, -0.76, 18.35], [-51.05, 0.21, 26.5], deck);
  box(out, 'foundation', [-51.05, -0.76, 24.25], [-44, 0.21, 26.5], deck);
  box(out, 'foundation', [4.5, -0.76, 21.05], [18.5, 0.21, 29.2], deck);
}

/** The far level joins neighboring rooms and the storeys that share a street line. */
const farLine = [
  [-51, -29.1, 24.2],
  [-29.1, -1.7, 26.6],
  [-1.7, 24.1, 19.8],
  [24.1, 38.9, 19.5],
  [38.9, 59, 15],
];
const farStoreys = new Map([
  [0, 1],
  [1, 2],
  [3, 2],
  [5, 1],
  [6, 1],
  [7, 1],
]);

/** Street line of one storey, stepped back and pushed in and out room by room. */
function streetEdge(storey, i, rows) {
  const [x0, x1, z] = rows[i];
  const push = storey < 3 ? ((storey + i) % 3) * 0.7 : ((storey * 5 + i * 3) % 4) * 1.1 - 1.6;
  return Math.max(z - setbacks[storey] + push, Math.max(recess(x0), recess(x1)) + 5.5);
}

function streetSide(out, tier) {
  const skyline = tier === 'skyline';
  const rows = skyline ? farLine : southLine;
  for (let storey = 0; storey < setbacks.length; storey++) {
    if (skyline && !farStoreys.has(storey)) continue;
    const y = PLINTH + storey * STOREY,
      top = y + STOREY * (skyline ? farStoreys.get(storey) : 1);
    const line = stations(-51, 59);
    const south = rows
      .map(([a, b], i) => [
        [b, streetEdge(storey, i, rows)],
        [a, streetEdge(storey, i, rows)],
      ])
      .toReversed()
      .flat();
    slab(
      out,
      'concrete',
      [...line.map((x) => [x, recess(x)]), ...south],
      y,
      top,
      tint(concrete, 0.95 + (storey % 3) * 0.04),
      { topColor: deck },
    );
    for (const [i, [x0, x1]] of rows.entries()) {
      const z = streetEdge(storey, i, rows),
        [a, b] = [x0 + (i === 0 ? 1.4 : 0.6), x1 - 0.6];
      if (b - a < 4) continue;
      const [low, high] = storey === 0 ? [y + 0.5, y + 3.6] : [y + 1.35, y + 3.3];
      panel(
        out,
        'glass',
        [
          [a, low, z + 0.07],
          [b, low, z + 0.07],
          [b, high, z + 0.07],
          [a, high, z + 0.07],
        ],
        tint(window, 0.9 + ((storey + i) % 3) * 0.14),
      );
      if (skyline && farStoreys.get(storey) === 2)
        panel(
          out,
          'glass',
          [
            [a, low + STOREY, z + 0.07],
            [b, low + STOREY, z + 0.07],
            [b, high + STOREY, z + 0.07],
            [a, high + STOREY, z + 0.07],
          ],
          window,
        );
      if (skyline) continue;
      // The parapet of the terrace above throws the shadow over the windows.
      if (storey > 0)
        box(
          out,
          'concrete',
          [x0 + 0.05, high, z - 0.4],
          [x1 - 0.05, top + 0.9, z + 0.55],
          concrete,
        );
      const count = Math.round((b - a) / (tier === 'master' ? 1.75 : 5.2));
      for (let k = 1; k < count; k++) {
        const x = a + ((b - a) * k) / count,
          half = tier === 'master' ? 0.17 : 0.3;
        panel(
          out,
          'concrete',
          [
            [x - half, low, z + 0.42],
            [x + half, low, z + 0.42],
            [x + half, high, z + 0.42],
            [x - half, high, z + 0.42],
          ],
          wall,
        );
        for (const side of [-1, 1])
          panel(
            out,
            'concrete',
            [
              [x + side * half, low, z + 0.07],
              [x + side * half, low, z + 0.42],
              [x + side * half, high, z + 0.42],
              [x + side * half, high, z + 0.07],
            ],
            wall,
          );
      }
      if (storey > 0 && storey < 5 && (storey * 2 + i) % 3 !== 0)
        box(
          out,
          'garden',
          [a + 0.4, top + 0.7, z - 1.5],
          [b - 0.6, top + 1.35, z + 0.2],
          tint(plant, 0.85 + ((storey + i) % 4) * 0.1),
        );
    }
  }
}

/** Open floors with solid parapets in the bays, seen between the cross walls. */
function openFloor(out, x0, x1, y, front, height = 1.55) {
  const at = (x) => [x, Math.max(edge(x, y) + front, edge(x, y) + 0.5)];
  slab(
    out,
    'concrete',
    [at(x0), at(x1), [x1, recess(x1) + 0.2], [x0, recess(x0) + 0.2]],
    y - 0.45,
    y - 0.45 + height,
    wall,
    { topColor: deck },
  );
}

function ravineSide(out, tier) {
  const skyline = tier === 'skyline';
  // The dark open storeys on the recess wall.
  for (let storey = 0; storey < setbacks.length; storey++) {
    const y = PLINTH + storey * STOREY;
    for (const [x0, x1] of [
      [-50.8, -36],
      [-22.7, -0.7],
      [4.7, 26.3],
      [31.7, 53.5],
    ]) {
      const line = stations(x0, x1);
      for (let i = 1; i < line.length; i++) {
        const [a, b] = [line[i - 1], line[i]];
        panel(
          out,
          'glass',
          [
            [b, y + 1.1, recess(b) - 0.07],
            [a, y + 1.1, recess(a) - 0.07],
            [a, y + 3.75, recess(a) - 0.07],
            [b, y + 3.75, recess(b) - 0.07],
          ],
          tint(window, 0.8),
        );
      }
      if (skyline || storey === 0) continue;
      openFloor(out, x0, x1, y, 5.2 + ((storey * 2 + Math.round(x1)) % 3) * 0.9);
    }
    if (storey === 0 || (skyline && storey % 2)) continue;
    // Stairs and landings fill the slot of each pair, and the bay behind the end wall.
    for (const [a, b] of pairs) openFloor(out, a + 0.45, b - 0.45, y, 1.5);
    const [low, high] = [
      [endWall[5], endWall[4]],
      [endWall[5], endWall[4]],
    ];
    const slope = Math.min(12.6, low[0][0] + ((y - low[0][1]) * (high[1][0] - low[0][0])) / 28.4);
    const south = slope + (storey % 2 ? 2.4 : 0.9);
    slab(
      out,
      'concrete',
      [
        [-58.5, edge(-58.5, y) + 1.2],
        [-50.4, edge(-50.4, y) + 1.6],
        [-50.4, south + 0.8],
        [-58.5, south],
      ],
      y - 0.45,
      y + 1.1,
      wall,
      { topColor: deck },
    );
  }
  for (const [x0, x1, y0, y1, back, glazed] of rooms) {
    const mid = (y0 + y1) / 2,
      at = (x) => [x, edge(x, mid) + back];
    slab(
      out,
      'concrete',
      [at(x0), at(x1), [x1, recess(x1) + 0.2], [x0, recess(x0) + 0.2]],
      y0,
      y1,
      concrete,
      { topColor: deck },
    );
    const [low, high] = [y0 + 0.9, Math.min(y1 - 1, y0 + 3.9)];
    if (glazed) {
      const inner = (x, y, d) => [x, y, at(x)[1] - d];
      const [a, b] = [x0 + 0.7, x1 - 0.7];
      panel(
        out,
        'glass',
        [inner(b, low, 0.07), inner(a, low, 0.07), inner(a, high, 0.07), inner(b, high, 0.07)],
        window,
      );
      const count = skyline ? 0 : Math.round((b - a) / (tier === 'master' ? 1.5 : 4.5));
      for (let k = 1; k < count; k++) {
        const x = a + ((b - a) * k) / count;
        box(out, 'concrete', [x - 0.16, low, at(x)[1] - 0.36], [x + 0.16, high, at(x)[1]], wall);
      }
    }
    if (!skyline && y1 < 20)
      slab(
        out,
        'garden',
        [
          [x0 + 0.5, at(x0 + 0.5)[1] + 0.3],
          [x1 - 0.5, at(x1 - 0.5)[1] + 0.3],
          [x1 - 0.5, at(x1 - 0.5)[1] + 2],
          [x0 + 0.5, at(x0 + 0.5)[1] + 2],
        ],
        y1 - 0.1,
        y1 + 1.1,
        plant,
        { under: false },
      );
  }
  // The blind wall, the slim pier and its beams beside the leaning wall.
  slab(
    out,
    'concrete',
    [
      [-36, foot(-36) + 6.6],
      [-28.6, foot(-28.6) + 6.6],
      [-28.6, recess(-28.6) + 0.2],
      [-36, recess(-36) + 0.2],
    ],
    PLINTH,
    CANOPY,
    concrete,
    { under: false },
  );
  box(out, 'concrete', [-42.4, 14, foot(-41.5) + 2.4], [-41, 33.1, foot(-41.5) + 5], concrete);
  if (!skyline)
    for (const y of [20.2, 26.4])
      slab(
        out,
        'concrete',
        [
          [-49, foot(-49) + 1.6],
          [-42.4, foot(-42.4) + 2.8],
          [-42.4, foot(-42.4) + 3.8],
          [-49, foot(-49) + 2.6],
        ],
        y,
        y + 1.1,
        concrete,
      );
  // Cross walls lean out over the ravine and carry the roof slab.
  for (const x of pairs.flat())
    crossWall(
      out,
      x,
      0.95,
      [
        [foot(x) + 0.15, PLINTH - 0.1],
        [edge(x, CANOPY) + 0.15, CANOPY + 0.1],
        [recess(x) + 0.4, CANOPY + 0.1],
        [recess(x) + 0.4, PLINTH - 0.1],
      ],
      concrete,
    );
  const x = LEANING_WALL;
  crossWall(
    out,
    x,
    2.2,
    [
      [foot(x) + 0.15, PLINTH - 0.1],
      [edge(x, CANOPY) + 0.15, CANOPY + 0.1],
      [edge(x, CANOPY) + 4.4, CANOPY + 0.1],
      [foot(x) + 5.4, PLINTH - 0.1],
    ],
    concrete,
  );
}

function roof(out) {
  const line = stations(-59.6, 60.4);
  slab(
    out,
    'concrete',
    [
      ...line.map((x) => [x, edge(x, CANOPY) - 0.45]),
      ...line.toReversed().map((x) => [x, foot(x) + 4.8]),
    ],
    CANOPY,
    ROOF - 0.04,
    concrete,
    { topColor: deck },
  );
  // Lift and stair heads on the top terrace.
  box(out, 'concrete', [-45, 41, -4.6], [-39.5, ROOF - 0.04, 0.4], concrete);
  box(out, 'concrete', [8, 41, -15.6], [15, ROOF - 0.4, -11], concrete);
}

/** Dark "UTEC" letters on the end wall, read from the west with north on the left. */
function lettering(out) {
  const x = -59.68,
    [y0, y1, w, bar] = [30.4, 32.7, 1.55, 0.46];
  const strokes = {
    U: [
      [0, y0, bar, y1],
      [w - bar, y0, w, y1],
      [bar, y0, w - bar, y0 + bar],
    ],
    T: [
      [0, y1 - bar, w, y1],
      [(w - bar) / 2, y0, (w + bar) / 2, y1 - bar],
    ],
    E: [
      [0, y0, bar, y1],
      [bar, y0, w, y0 + bar],
      [bar, y1 - bar, w, y1],
      [bar, (y0 + y1 - bar) / 2, w * 0.85, (y0 + y1 + bar) / 2],
    ],
    C: [
      [0, y0, bar, y1],
      [bar, y0, w, y0 + bar],
      [bar, y1 - bar, w, y1],
    ],
  };
  for (const [i, letter] of [...'UTEC'].entries())
    for (const [a, low, b, high] of strokes[letter]) {
      const z = -3 + i * 2.05;
      panel(
        out,
        'tube',
        [
          [x, low, z + a],
          [x, low, z + b],
          [x, high, z + b],
          [x, high, z + a],
        ],
        sign,
      );
    }
}

function campus(out, tier) {
  base(out, tier);
  streetSide(out, tier);
  ravineSide(out, tier);
  roof(out);
  crossWall(out, -59.05, 1.14, endWall, concrete);
  if (tier !== 'skyline') lettering(out);
}

const LAYERS = { over: ['roof', 'garden', 'glass', 'tube'], grade: 0 };
export const buildMaster = layered(
  outward((out) => campus(out, 'master'), { grade: 0 }),
  LAYERS,
);
export const buildDistrict = layered(
  outward((out) => campus(out, 'district'), { grade: 0, maxTriangles: 4000 }),
  LAYERS,
);
export const buildSkyline = layered(
  outward((out) => campus(out, 'skyline'), { grade: 0, maxTriangles: 1000 }),
  LAYERS,
);
