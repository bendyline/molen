import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  stone: { slot: 'trim', graph: 'plaster_lime', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.39 },
};
// Weathered lime plaster: gray-brown with ochre remains, darker on the parapets.
const plaster = ['aa9f86', 'a4987d', 'afa58e', 'a1977f', 'ab9d7c'].map(rgb),
  low = ['958a72', '9a8f77', '91866f'].map(rgb),
  parapet = ['8f8778', '978f7f', '8a8375'].map(rgb),
  cornice = rgb('7d776b'),
  ochre = rgb('b09c6e'),
  darkCap = rgb('6f6a61'),
  tiles = ['a65a3c', 'b06343', '9c5237'].map(rgb),
  ridge = rgb('b7ab98'),
  pane = rgb('343a3a'),
  leaf = rgb('2f3130'),
  metal = rgb('55534e');

// OSM way 129307811: a circle of 12.5 m radius; way 129307812: the inner drum of 6 m.
const R = 12.5,
  r = 6,
  BAYS = 14,
  FOOT = -2.2,
  CORNICE = 5,
  PARAPET = 5.9,
  EAVES = 7.2,
  TOP = 9.2;
const pt = (y, radius, a) => [Math.sin(a) * radius, y, Math.cos(a) * radius];
/** Wall plane at an angle from the door, counted toward the right of someone who faces it. */
const at = (a, radius) =>
  facade([Math.sin(a) * radius, Math.cos(a) * radius], [Math.cos(a), -Math.sin(a)]);

/** Ring of flat facets between two heights and radii; a facet's middle stands on the radius. */
function ring(out, slot, sides, y0, y1, r0, r1, colors) {
  const half = Math.PI / sides,
    k = 1 / Math.cos(half);
  for (let i = 0; i < sides; i++) {
    const a = (2 * i - 1) * half,
      b = (2 * i + 1) * half;
    quad4(
      out,
      slot,
      pt(y0, r0 * k, a),
      pt(y0, r0 * k, b),
      pt(y1, r1 * k, b),
      pt(y1, r1 * k, a),
      colors[(i * 7 + ((i * i) % 5)) % colors.length],
    );
  }
}
/** A course that stands out from the wall, with its top and underside. */
function course(out, sides, radius, over, y0, y1, colors, slot = 'stone') {
  ring(out, slot, sides, y0, y0, radius - 0.05, radius + over, colors);
  ring(out, slot, sides, y0, y1, radius + over, radius + over, colors);
  ring(out, slot, sides, y1, y1, radius + over, radius - 0.05, colors);
}

/** Window or door under a low curved head: glass, a raised surround and optional bars. */
function lowArch(out, F, u, y0, w, h, rise, o) {
  const half = w / 2,
    steps = o.steps ?? 4,
    spring = y0 + h - rise;
  const head = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (2 * i) / steps - 1;
    return [u + t * half, spring + rise * (1 - t * t)];
  });
  const line = [[u - half, y0], ...head, [u + half, y0]];
  fan(
    out,
    'glass',
    [line[0], line.at(-1), ...head.slice().reverse()].map(([a, y]) => F.P(a, y, o.d ?? 0.04)),
    o.glass,
  );
  const wide = line.map(([a, y], i) =>
    i === 0 || i === line.length - 1
      ? [a + (i ? 1 : -1) * o.frame, y]
      : [u + (a - u) * (1 + o.frame / half), y + o.frame * (1 - 0.2 * Math.abs(a - u))],
  );
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, e] = [line[i], line[i + 1], wide[i + 1], wide[i]];
    const P = ([x, y], d) => F.P(x, y, d);
    quad4(out, o.slot, P(a, o.depth), P(b, o.depth), P(c, o.depth), P(e, o.depth), o.color);
    quad4(out, o.slot, P(a, 0), P(b, 0), P(b, o.depth), P(a, o.depth), o.color);
    quad4(out, o.slot, P(e, o.depth), P(c, o.depth), P(c, 0), P(e, 0), o.color);
  }
}

function make(out, detail) {
  const n = [28, 42, 84][detail],
    m = [16, 28, 56][detail];
  // Outer wall with its cornice, parapet and coping.
  ring(out, 'wall', n, FOOT, 0.9, R, R, low);
  ring(out, 'wall', n, 0.9, CORNICE, R, R, plaster);
  course(out, n, R, 0.24, CORNICE - 0.05, CORNICE + 0.28, [cornice]);
  ring(out, 'wall', n, CORNICE + 0.28, PARAPET - 0.12, R + 0.06, R + 0.06, parapet);
  if (detail) ring(out, 'stone', n, PARAPET - 0.12, PARAPET - 0.12, R + 0.04, R + 0.14, [darkCap]);
  ring(out, 'stone', n, PARAPET - 0.12, PARAPET, R + 0.14, R + 0.14, [darkCap]);
  ring(out, 'stone', n, PARAPET, PARAPET, R + 0.14, R - 0.36, [darkCap]);
  ring(out, 'wall', n, PARAPET, PARAPET - 0.5, R - 0.36, R - 0.36, parapet);
  // Tiled ring roof, inner drum and its low cone.
  ring(out, 'roof', detail ? 28 : 14, PARAPET - 0.55, EAVES, R - 0.3, r - 0.05, tiles);
  ring(out, 'wall', m, EAVES - 0.4, TOP - 0.55, r, r, plaster);
  ring(out, 'wall', m, TOP - 0.55, TOP - 0.38, r, r + 0.16, parapet);
  ring(out, 'wall', m, TOP - 0.38, detail ? TOP - 0.2 : TOP, r + 0.16, r + 0.16, parapet);
  ring(out, 'stone', m, detail ? TOP - 0.2 : TOP, detail ? TOP - 0.2 : TOP, r + 0.16, r - 0.3, [
    darkCap,
  ]);
  ring(out, 'wall', m, TOP - 0.2, TOP - 0.6, r - 0.3, r - 0.3, parapet);
  ring(out, 'roof', detail ? 28 : 14, TOP - 0.5, 10.55, r - 0.28, 0.3, tiles);
  lathe(
    out,
    'stone',
    [0, 0],
    detail === 2
      ? [
          [10.4, 0.62, 0.62],
          [10.62, 0.6, 0.6],
          [10.72, 0.24, 0.24],
          [11.05, 0.17, 0.17],
          [11.3, 0.32, 0.32],
          [11.5, 0.34, 0.34],
          [11.7, 0.14, 0.14],
          [12, 0.1, 0.1],
          [12.2, 0.045, 0.045],
          [13.4, 0.015, 0.015],
        ]
      : [
          [10.4, 0.6, 0.6],
          [11.4, 0.34, 0.34],
          [13.4, 0.03, 0.03],
        ],
    detail === 2 ? 10 : 5,
    metal,
  );
  // The paired pillars beside the door rise over the parapet.
  const door = at(0, R);
  for (const s of [-1, 1]) {
    const F = at(s * 0.152, R),
      box = (u, y0, y1, d, color, slot = 'wall') =>
        fbox(out, slot, F, -u, u, y0, y1, -0.4, d, color, { bottom: true });
    box(0.62, FOOT, 1.6, 0.34, ochre);
    if (detail) {
      box(0.68, 1.6, 1.85, 0.44, ochre);
      box(0.56, 1.85, CORNICE - 0.1, 0.26, ochre);
      box(0.68, 4.1, CORNICE - 0.1, 0.36, plaster[1]);
    } else box(0.6, 1.6, CORNICE - 0.1, 0.3, ochre);
    box(0.72, CORNICE - 0.1, CORNICE + 0.3, 0.5, cornice, 'stone');
    box(0.62, CORNICE + 0.3, 6.45, 0.36, darkCap);
    if (detail) box(0.7, 6.3, 6.5, 0.44, darkCap, 'stone');
    if (detail === 2) {
      box(0.5, 6.5, 6.68, 0.26, darkCap, 'stone');
      fbox(out, 'wall', F, -0.28, 0.28, 3.05, 4.1, 0.2, 0.33, plaster[3]);
    }
  }
  fbox(out, 'wall', door, -1.25, 1.25, 3.7, CORNICE, -0.3, 0.12, plaster[4]);
  // Glass door under a flat arch, in an ochre frame.
  lowArch(out, door, 0, 0, 2.6, 3.5, 0.4, {
    slot: 'wall',
    d: 0.16,
    depth: 0.26,
    frame: 0.2,
    glass: leaf,
    color: ochre,
    steps: [2, 4, 8][detail],
  });
  if (detail === 2) fbox(out, 'stone', door, -0.04, 0.04, 0, 3.4, 0.14, 0.22, metal);
  if (detail === 2) fbox(out, 'stone', door, -1.28, 1.28, 2.55, 2.63, 0.14, 0.22, metal);
  // Fourteen bays: the door, windows, and two plain doors at the back left.
  for (let k = 1; k < BAYS; k++) {
    const a = (k * 2 * Math.PI) / BAYS,
      F = at(a, R),
      plainDoor = k === BAYS - 4 || k === BAYS - 5;
    const [y0, h, w] = plainDoor ? [0, 3.15, 0.95] : [1.65, 1.75, 0.92];
    opening(out, F, 0, y0, w, h, {
      head: 'round',
      d: 0.05,
      glass: pane,
      frameSlot: 'wall',
      frame: parapet[1],
      frameWidth: detail === 2 ? 0.09 : 0,
      frameDepth: 0.08,
      sill: false,
      mullions: detail === 2 ? 1 : 0,
      transoms: detail === 2 ? 2 : 0,
      mullionColor: metal,
    });
    if (detail && !plainDoor)
      fbox(out, 'stone', F, -0.62, 0.62, y0 - 0.2, y0, 0, 0.2, cornice, { bottom: true });
  }
  if (!detail) return;
  // Flat strips between the bays, with a small knob on the parapet.
  for (let k = 1; k < BAYS - 1; k++) {
    const F = at(((k + 0.5) * 2 * Math.PI) / BAYS, R);
    fbox(out, 'wall', F, -0.17, 0.17, FOOT, CORNICE, 0, 0.1, plaster[k % 5]);
    if (detail === 2)
      fbox(out, 'stone', F, -0.26, 0.26, 1.7, 1.9, 0, 0.18, cornice, { bottom: true });
  }
  // Half-round windows of the drum.
  for (const k of [1, 2, 3, 4, 5, 6, 7]) {
    const F = at((k * Math.PI) / 4, r);
    opening(out, F, 0, EAVES - 0.05, 0.96, 0.62, {
      head: 'round',
      d: 0.06,
      glass: pane,
      frameSlot: 'wall',
      frame: parapet[0],
      frameWidth: detail === 2 ? 0.1 : 0,
      frameDepth: 0.1,
      sill: false,
    });
  }
  // Battlements of the drum on small corbels.
  const teeth = detail === 2 ? 56 : 28;
  for (let i = 0; i < teeth; i++) {
    const F = at(((i + 0.5) * 2 * Math.PI) / teeth, r + 0.16),
      w = detail === 2 ? 0.2 : 0.42;
    fbox(out, 'wall', F, -w, w, TOP - 0.2, TOP + 0.08, -0.42, 0.03, parapet[i % 3]);
    if (detail === 2)
      fbox(out, 'wall', F, -0.09, 0.09, TOP - 0.72, TOP - 0.38, -0.2, 0.02, plaster[i % 5], {
        bottom: true,
      });
  }
  if (detail < 2) return;
  // Mortar ribs on the ring roof and the dentils under the cornice.
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / 14,
      [s, c] = [Math.sin(a), Math.cos(a)],
      w = 0.09;
    const edge = (radius, y, side) => [s * radius + side * w * c, y, c * radius - side * w * s];
    quad4(
      out,
      'stone',
      edge(R - 0.4, PARAPET - 0.45, -1),
      edge(R - 0.4, PARAPET - 0.45, 1),
      edge(r, EAVES + 0.07, 1),
      edge(r, EAVES + 0.07, -1),
      ridge,
    );
  }
  for (let i = 0; i < 168; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / 168;
    if (Math.min(a, 2 * Math.PI - a) < 0.22) continue;
    fbox(out, 'wall', at(a, R), -0.1, 0.1, CORNICE - 0.27, CORNICE - 0.05, 0, 0.1, plaster[2], {
      bottom: true,
    });
  }
}
const wrap = (detail, maxTriangles) =>
  layered(
    outward((out) => make(out, detail), { grade: FOOT, maxTriangles }),
    { over: ['base', 'roof', 'wall', 'stone', 'glass'], grade: FOOT },
  );
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildMaster = wrap(2, 16000);
