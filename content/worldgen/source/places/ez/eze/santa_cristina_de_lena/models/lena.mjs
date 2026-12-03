import { ShapeUtils, Vector2 } from 'three';
import {
  extrude,
  fbox,
  gableRoof,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './lena-fit.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.95 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  shadow: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.97 },
};
const wall = rgb('a49577'),
  ash = rgb('b2a286'),
  course = rgb('82755e'),
  dark = rgb('353125');
const redTile = rgb('a4775e'),
  grayTile = rgb('867660');
const xz = (u, v) => site.east.map((value, i) => value * u + site.south[i] * v);
const face = (p, q) => wallFace(xz(...p), xz(...q));
const west = -5.56,
  east = 5.22,
  north = -3.36,
  south = 3.15;
const threshold = -7.386,
  chapelHead = 7.235;
const half = (F) => F.length * 0.5;

function arch(F, y, spring, radius, rise, segments) {
  const u = half(F);
  return [
    [u - radius, y],
    ...roundArch(radius, segments).map(([x, h]) => [u + x, spring + (h * rise) / radius]),
    [u + radius, y],
  ];
}
function slit(u, y, width, height) {
  return [
    [u - width / 2, y],
    [u - width / 2, y + height],
    [u + width / 2, y + height],
    [u + width / 2, y],
  ];
}
function wallPanel(out, F, bottom, top, openings = [], gable = false) {
  const edge = gable
    ? [
        [0, bottom],
        [F.length, bottom],
        [half(F), top],
      ]
    : [
        [0, bottom],
        [F.length, bottom],
        [F.length, top],
        [0, top],
      ];
  const points = edge.concat(openings.flat());
  const vector = ([x, y]) => new Vector2(x, y);
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    edge.map(vector),
    openings.map((r) => r.map(vector)),
  )) {
    const [p, q, r] = [points[a], points[b], points[c]];
    const forward = (q[0] - p[0]) * (r[1] - p[1]) > (r[0] - p[0]) * (q[1] - p[1]);
    tri(out, 'masonry', F.P(...p), F.P(...(forward ? q : r)), F.P(...(forward ? r : q)), wall);
  }
}
function recess(out, F, ring, depth, gate = false) {
  const sum = ring.reduce(([x, y], [u, v]) => [x + u / ring.length, y + v / ring.length], [0, 0]);
  for (let j = 0; j < ring.length; j++) {
    const a = ring[j],
      b = ring[(j + 1) % ring.length];
    quad4(out, 'ashlar', F.P(...a), F.P(...a, -depth), F.P(...b, -depth), F.P(...b), course);
    tri(
      out,
      gate ? 'timber' : 'shadow',
      F.P(...b, -depth),
      F.P(...a, -depth),
      F.P(...sum, -depth),
      dark,
    );
  }
}
function frame(out, F, u, bottom, top, width, depth, lod) {
  fbox(out, 'ashlar', F, u - width * 0.5, u + width * 0.5, bottom, top, 0, depth, ash);
  if (lod === 0) return;
  fbox(
    out,
    'ashlar',
    F,
    u - width * 0.63,
    u + width * 0.63,
    bottom,
    bottom + 0.34,
    0.003,
    depth + 0.055,
    course,
  );
  fbox(
    out,
    'ashlar',
    F,
    u - width * 0.57,
    u + width * 0.57,
    top - 0.26,
    top - 0.12,
    0.005,
    depth + 0.053,
    ash,
  );
  if (lod === 3)
    for (let h = bottom + 0.63; h < top - 0.38; h += 0.47)
      fbox(
        out,
        'ashlar',
        F,
        u - width * 0.49,
        u + width * 0.49,
        h,
        h + 0.014,
        depth - 0.026,
        depth + 0.003,
        course,
      );
}
function squareWindow(out, F, u, y, lod) {
  if (lod === 0) return;
  const opening = slit(u, y, 0.4, 0.42);
  recess(out, F, opening, 0.11);
  for (const x of [u - 0.23, u + 0.23])
    fbox(out, 'ashlar', F, x - 0.043, x + 0.043, y - 0.057, y + 0.477, 0, 0.033, ash);
  for (const h of [y - 0.044, y + 0.434])
    fbox(out, 'ashlar', F, u - 0.24, u + 0.24, h - 0.034, h + 0.034, 0, 0.038, ash);
  if (lod > 1) {
    fbox(out, 'ashlar', F, u - 0.032, u + 0.032, y, y + 0.42, -0.09, 0.012, ash);
    fbox(out, 'ashlar', F, u - 0.18, u + 0.18, y + 0.174, y + 0.238, -0.09, 0.012, ash);
  }
}
function roof(out, a, b, width, eave, ridge, color, ends = [true, true]) {
  gableRoof(out, 'roof', xz(...a), xz(...b), width, eave, ridge, color, {
    overhang: 0.18,
    endSlot: 'masonry',
    endColor: wall,
    ends,
  });
}
function nave(out, lod) {
  const eave = 7.82,
    ridge = 9.45,
    mid = (north + south) * 0.5;
  const walls = [
    [
      [west, north],
      [west, south],
    ],
    [
      [west, south],
      [east, south],
    ],
    [
      [east, south],
      [east, north],
    ],
    [
      [east, north],
      [west, north],
    ],
  ];
  for (const [index, pair] of walls.entries()) {
    const F = face(...pair);
    const opening = index === 3 && lod > 0 ? [slit(F.length * 0.28, 5.47, 0.24, 0.88)] : [];
    wallPanel(out, F, -1.35, eave, opening);
    for (const ring of opening) recess(out, F, ring, 0.28);
    const stations =
      index % 2 === 0 ? [0.26, F.length - 0.26] : [0.42, 2.82, F.length - 2.77, F.length - 0.4];
    for (const u of stations)
      frame(out, F, u, -0.62, index % 2 === 0 ? 7.07 : 6.43, 0.43, 0.25, lod);
  }
  const rear = face([east, south], [east, north]),
    front = face([west, north], [west, south]);
  wallPanel(out, front, eave, ridge, [], true);
  const attic = lod > 0 ? [slit(half(rear), 7.94, 0.4, 0.42)] : [];
  wallPanel(out, rear, eave, ridge, attic, true);
  squareWindow(out, rear, half(rear), 7.94, lod);
  roof(out, [west, mid], [east, mid], south - north, eave, ridge, grayTile, [false, false]);
}
function wing(out, lod, { wallPoints, front, axis, width, eave, ridge, side, roofColor }) {
  const F = face(...front),
    u = half(F),
    parts = [3, 6, 10, 14][lod];
  const door = side === 'west' ? arch(F, 0.045, 1.73, 0.68, 0.7, parts) : null;
  const openings = door
    ? [
        door,
        ...(lod > 0 ? [slit(u - 0.24, 4.65, 0.15, 0.57), slit(u + 0.24, 4.65, 0.15, 0.57)] : []),
      ]
    : side === 'east' && lod > 0
      ? [slit(u - 0.16, 3.48, 0.18, 0.73), slit(u + 0.16, 3.48, 0.18, 0.73)]
      : [];
  wallPanel(out, F, -1.32, eave, openings);
  for (const ring of openings) recess(out, F, ring, ring === door ? 0.76 : 0.22, ring === door);
  if (door) {
    fbox(out, 'ashlar', F, u - 0.78, u + 0.78, -0.23, 0.054, -0.33, 0.45, ash);
    if (lod > 0) {
      const parts = door.slice(1, -1);
      const offset = ([x, y]) => [u + (x - u) * 1.24, 1.73 + (y - 1.73) * 1.22];
      for (let j = 1; j < parts.length; j++) {
        const a = parts[j - 1],
          b = parts[j];
        quad4(
          out,
          'ashlar',
          F.P(...b, 0.035),
          F.P(...a, 0.035),
          F.P(...offset(a), 0.035),
          F.P(...offset(b), 0.035),
          ash,
        );
      }
      for (const x of [-0.49, -0.33, -0.16, 0, 0.16, 0.33, 0.49])
        fbox(
          out,
          'timber',
          F,
          u + x - 0.018,
          u + x + 0.018,
          0.09,
          1.73 + Math.sqrt(0.68 * 0.68 - x * x) * 0.92,
          -0.75,
          -0.716,
          course,
        );
    }
  }
  for (const p of wallPoints) {
    const side = face(...p);
    wallPanel(out, side, -1.32, eave);
    frame(out, side, half(side), -0.57, eave - 0.17, 0.34, 0.22, lod);
  }
  for (const x of [Math.max(0.2, F.length * 0.12), F.length - Math.max(0.2, F.length * 0.12)])
    frame(out, F, x, -0.63, eave - 0.18, 0.46, 0.27, lod);
  roof(out, ...axis, width, eave, ridge, roofColor);
}
function build(out, lod) {
  let foundation = site.outline;
  if (lod > 0) foundation = site.native.outline;
  extrude(out, 'masonry', foundation, -1.62, -0.57, course, { top: false });
  nave(out, lod);
  wing(out, lod, {
    front: [
      [threshold, -1.67],
      [threshold, 1.56],
    ],
    wallPoints: [
      [
        [west, -1.67],
        [threshold, -1.67],
      ],
      [
        [threshold, 1.56],
        [west, 1.56],
      ],
    ],
    axis: [
      [threshold, -0.055],
      [west, -0.055],
    ],
    width: 3.23,
    eave: 5.68,
    ridge: 6.75,
    side: 'west',
    roofColor: grayTile,
  });
  wing(out, lod, {
    front: [
      [chapelHead, 1.43],
      [chapelHead, -2.11],
    ],
    wallPoints: [
      [
        [east, 1.43],
        [chapelHead, 1.43],
      ],
      [
        [chapelHead, -2.11],
        [east, -2.11],
      ],
    ],
    axis: [
      [east, -0.34],
      [chapelHead, -0.34],
    ],
    width: 3.54,
    eave: 5.23,
    ridge: 6.2,
    side: 'east',
    roofColor: redTile,
  });
  wing(out, lod, {
    front: [
      [2.31, -5.43],
      [-2.36, -5.43],
    ],
    wallPoints: [
      [
        [2.31, north],
        [2.31, -5.43],
      ],
      [
        [-2.36, -5.43],
        [-2.36, north],
      ],
    ],
    axis: [
      [-0.025, -5.43],
      [-0.025, north],
    ],
    width: 4.67,
    eave: 4.42,
    ridge: 5.4,
    side: 'north',
    roofColor: redTile,
  });
  wing(out, lod, {
    front: [
      [-2.61, 4.7],
      [2.61, 4.7],
    ],
    wallPoints: [
      [
        [2.61, 4.7],
        [2.61, south],
      ],
      [
        [-2.61, south],
        [-2.61, 4.7],
      ],
    ],
    axis: [
      [0, south],
      [0, 4.7],
    ],
    width: 5.22,
    eave: 4.49,
    ridge: 5.54,
    side: 'south',
    roofColor: redTile,
  });
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
