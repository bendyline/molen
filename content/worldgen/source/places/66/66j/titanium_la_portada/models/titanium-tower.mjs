/** Titanium La Portada from the mapped tower and podium shells and licensed exterior views. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.81, metallic: 0.02 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.36, metallic: 0.22 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.25, metallic: 0.2 },
};

// Local x/z outlines from the tagged OSM building parts. Points run clockwise from above.
const entryRing = [
  [-31.468, 10.3651],
  [-30.644, -10.932],
  [-24.8943, -14.9834],
  [-19.4714, -17.441],
  [-11.9948, -20.0351],
  [-4.662, -20.899],
  [1.4966, -21.318],
  [8.0807, -20.3011],
  [12.8238, -19.3537],
  [18.0518, -18.1628],
  [22.3497, -16.3292],
  [27.3297, -13.9661],
  [31.3434, -10.3673],
  [31.1309, -4.388],
  [30.5194, 10.9298],
  [26.439, 14.4517],
  [21.4172, 16.7234],
  [17.0819, 18.48],
  [11.8383, 19.5813],
  [7.0733, 20.4392],
  [0.4727, 21.3414],
  [-5.67, 20.8085],
  [-12.9836, 19.8102],
  [-20.4176, 17.08],
  [-25.7912, 14.5178],
].reverse();
const podiumOutline = [
  [51.3922, 1.3126],
  [31.1309, -4.388],
  [30.5194, 10.9298],
  [26.439, 14.4517],
  [21.4172, 16.7234],
  [17.0819, 18.48],
  [11.8383, 19.5813],
  [49.3671, 19.0208],
];
// Continue under the curtain to close the shared wall. The extension stays inside the mapped tower.
const podiumWall = [
  [51.3922, 1.3126],
  [31.1309, -4.388],
  [18, -4.1],
  [12, 13.8],
  [11.8383, 19.5813],
  [49.3671, 19.0208],
];

const coolGlass = [0.235, 0.368, 0.455];
const darkGlass = [0.097, 0.178, 0.223];
const lobbyGlass = [0.16, 0.25, 0.264];
const aluminum = [0.49, 0.54, 0.56];
const paleFrame = [0.81, 0.812, 0.778];
const paving = [0.58, 0.563, 0.514];
const slabRoof = [0.66, 0.68, 0.666];
const depth = -3.5;
const sill = 0.55;
const atrium = 12;
const parapet = 188.7;
const deck = 191.9;
const deckCenter = [1.4595, 0.8494];
const padCenters = [
  [-9.2488, 0.8494],
  [12.1679, 0.8494],
];

const tint = (rgb, factor) => rgb.map((value) => value * factor);
const ringsAt = (outline, elevations) => elevations.map((y) => outline.map(([x, z]) => [x, y, z]));
const panel = (out, slot, points, color) =>
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
const cap = (out, slot, points, color) =>
  out.addConvexPolygon(slot, 'palette:#ffffff', points, [0, 1, 0], (p) => [p[0], p[2]], color);

function envelope(u, y, side, offset = 0) {
  const t = (y - atrium) / (parapet - atrium);
  const halfLength = 30.5 - 1.8 * t;
  const halfWidth = (8 + 9 * (1 - u * u)) * (1 - 0.024 * t);
  return [u * halfLength + 1.6 * t, y, 0.45 * u + side * (halfWidth + offset)];
}

function shellRing(y, bays) {
  return [
    ...Array.from({ length: bays + 1 }, (_, i) => envelope(-1 + (2 * i) / bays, y, 1)),
    ...Array.from({ length: bays + 1 }, (_, i) => envelope(1 - (2 * i) / bays, y, -1)),
  ];
}

function curtain(out, bays, rows, detail) {
  for (const side of [1, -1]) {
    for (let bay = 0; bay < bays; bay++) {
      const a = -1 + (2 * bay) / bays;
      const b = -1 + (2 * (bay + 1)) / bays;
      const exposure = side === 1 ? 1.04 : 0.84;
      for (let row = 0; row < rows; row++) {
        const floorHeight = (parapet - atrium) / rows;
        const low = atrium + floorHeight * row;
        const high = low + floorHeight;
        const band = floorHeight * (detail ? 0.14 : 0.085);
        for (const [y0, y1, color] of [
          [low, high - band, tint(coolGlass, exposure * (0.9 + ((bay * 7 + row * 11) % 13) / 80))],
          [high - band, high, tint(darkGlass, exposure * 1.14)],
        ]) {
          const points = [
            envelope(a, y0, side),
            envelope(b, y0, side),
            envelope(b, y1, side),
            envelope(a, y1, side),
          ];
          panel(out, 'glass', side === 1 ? points : points.reverse(), color);
        }
      }
      if (!detail || bay === 0) continue;
      for (let row = 0; row < rows; row += 6) {
        const low = atrium + ((parapet - atrium) * row) / rows;
        const high = atrium + ((parapet - atrium) * Math.min(rows, row + 6)) / rows;
        const next = a + (b - a) * 0.026;
        const points = [
          envelope(a, low, side, 0.065),
          envelope(next, low, side, 0.065),
          envelope(next, high, side, 0.065),
          envelope(a, high, side, 0.065),
        ];
        panel(out, 'trim', side === 1 ? points : points.reverse(), tint(aluminum, 0.75));
      }
    }
  }
}

function serviceEdges(out, rows, detail) {
  for (const end of [-1, 1]) {
    const span = (fraction, y, offset) => {
      const [x, , left] = envelope(end, y, -1);
      const [, , right] = envelope(end, y, 1);
      return [x + end * offset, y, left + (right - left) * fraction];
    };
    const strip = (a, b, low, high, offset, slot, color) => {
      const points = [
        span(a, low, offset),
        span(b, low, offset),
        span(b, high, offset),
        span(a, high, offset),
      ];
      panel(out, slot, end === -1 ? points : points.reverse(), color);
    };
    strip(0, 1, atrium, parapet, 0, 'glass', tint(darkGlass, 0.77));
    const frame = end === -1 ? paleFrame : aluminum;
    strip(0.1, 0.18, atrium, parapet, 0.21, 'trim', frame);
    strip(0.82, 0.9, atrium, parapet, 0.21, 'trim', frame);
    const courses = end === -1 ? 17 : Math.ceil(rows / 2);
    for (let i = 0; i < courses; i++) {
      const y0 = atrium + ((parapet - atrium) * i) / courses;
      const y1 = atrium + ((parapet - atrium) * (i + 1)) / courses;
      strip(0.18, 0.82, y0, Math.min(y1, y0 + 0.54), 0.21, 'trim', frame);
      if (end === -1 && (detail || i % 2 === 0)) {
        const start = i % 2 ? 0.8 : 0.2;
        const finish = 1 - start;
        const low = span(start, y0 + 0.4, 0.35);
        const high = span(finish, y0 + (y1 - y0) * 0.44, 0.35);
        if (detail) beam(out, 'trim', low, high, 0.76, 0.3, frame);
        else {
          const brace = [
            low,
            high,
            [high[0], high[1] + 0.64, high[2]],
            [low[0], low[1] + 0.64, low[2]],
          ];
          panel(
            out,
            'trim',
            normalFor(...brace.slice(0, 3))[0] < 0 ? brace : brace.reverse(),
            frame,
          );
        }
      }
    }
  }
}

function arrival(out, bays, detail) {
  loft(out, 'base', ringsAt(entryRing, [depth, sill]), paving);
  const lobby = entryRing.map(([x, z]) => [x * 0.956, z * 0.944]);
  loft(out, 'glass', ringsAt(lobby, [sill, atrium - 0.65]), lobbyGlass, { cap: false });
  loft(out, 'base', ringsAt(entryRing, [atrium - 0.65, atrium - 0.22]), tint(paleFrame, 0.9));
  loft(out, 'glass', [shellRing(atrium - 0.22, bays), shellRing(atrium, bays)], darkGlass, {
    cap: false,
  });
  const count = detail ? 13 : bays < 8 ? 2 : 5;
  for (let i = 0; i < count; i++) {
    const x = -24 + (48 * i) / (count - 1);
    const z = 20.5 - 0.008 * x * x;
    box(out, 'trim', [x - 0.08, sill, z - 0.18], [x + 0.08, atrium - 0.67, z], aluminum);
  }
  box(out, 'trim', [-10.5, 4.28, 20.1], [11.7, 4.45, 21.47], paleFrame);
  for (const x of bays < 8 ? [-7.5, 10.5] : [-7.5, -1.5, 4.5, 10.5]) {
    box(out, 'trim', [x - 0.09, sill, 20.3], [x + 0.09, 4.28, 21.05], paleFrame);
  }
  const podiumLevels = detail ? 10 : 3;
  loft(out, 'base', ringsAt(podiumOutline, [depth, sill]), paving, { cap: false });
  for (let i = 0; i < podiumLevels; i++) {
    const y0 = sill + ((43.5 - sill) * i) / podiumLevels;
    const y1 = sill + ((43.5 - sill) * (i + 1)) / podiumLevels;
    loft(out, 'glass', ringsAt(podiumWall, [y0, y1 - 0.43]), tint(lobbyGlass, 1.05), {
      cap: false,
    });
    loft(out, 'trim', ringsAt(podiumWall, [y1 - 0.43, y1]), tint(aluminum, 0.67), { cap: false });
  }
  const roof = tint(slabRoof, 0.62);
  loft(out, 'roof', ringsAt(podiumWall, [43.5, 44]), roof, { cap: false });
  cap(out, 'roof', ringsAt(podiumWall, [44])[0], roof);
}

function helipad(out, bays, detail) {
  const segments = detail ? 32 : 13;
  loft(out, 'trim', [shellRing(parapet, bays), shellRing(parapet + 0.65, bays)], paleFrame, {
    cap: false,
  });
  cap(out, 'roof', shellRing(parapet + 0.65, bays), tint(slabRoof, 0.77));
  loft(
    out,
    'glass',
    [
      radialRing(parapet + 0.3, 20.8, 10.6, segments, deckCenter),
      radialRing(deck - 0.73, 20.8, 10.6, segments, deckCenter),
    ],
    tint(aluminum, 0.87),
  );
  loft(
    out,
    'roof',
    [
      radialRing(deck - 0.74, 22.4, 11.4, segments, deckCenter),
      radialRing(deck, 22.5, 11.5, segments, deckCenter),
    ],
    slabRoof,
  );
  if (!detail) return;
  for (const [x, z] of padCenters) {
    loft(
      out,
      'roof',
      [radialRing(deck - 0.04, 6, 6, 24, [x, z]), radialRing(deck + 0.009, 6, 6, 24, [x, z])],
      tint(slabRoof, 0.8),
    );
    for (const dx of [-0.97, 0.97]) {
      box(
        out,
        'trim',
        [x + dx - 0.14, deck + 0.01, z - 1.55],
        [x + dx + 0.14, deck + 0.017, z + 1.55],
        paleFrame,
      );
    }
    box(
      out,
      'trim',
      [x - 0.85, deck + 0.01, z - 0.14],
      [x + 0.85, deck + 0.017, z + 0.14],
      paleFrame,
    );
  }
}

function build(out, bays, rows, detail) {
  curtain(out, bays, rows, detail);
  serviceEdges(out, rows, detail);
  arrival(out, bays, detail);
  helipad(out, bays, detail);
}

export const buildMaster = (out) => build(out, 24, 51, true);
export const buildDistrict = (out) => build(out, 14, 18, false);
export const buildSkyline = (out) => build(out, 6, 6, false);
