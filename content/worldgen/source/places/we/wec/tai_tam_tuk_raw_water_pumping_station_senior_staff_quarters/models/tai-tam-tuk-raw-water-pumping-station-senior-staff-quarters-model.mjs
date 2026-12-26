import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { palette } from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  around,
  bounds,
  box,
  compoundModel,
  entryDoor,
  face,
  foundation,
  gabledRoof,
  hippedRoof,
  mix,
  plane,
  sash,
  sideWall,
  stair,
} from '../../../../../../../../packages/worldgen/scripts/tai-tam-pumping-compound-geometry.mjs';

const colors = palette({
  wall: 'f0eee6',
  trim: 'e6e4da',
  blue: '86bcd6',
  gutter: '6d8a80',
  door: '53726f',
  glass: '5b6f6a',
  iron: '607375',
  stone: 'a39e90',
  roof: 'a8644a',
  rib: '8b8077',
  ridge: '6e6660',
  soot: '3d3c3a',
});

// Heights below the gutter as the photograph of the west end shows them against its known width.
const WINDOW_HEAD = 1.12;
const UPPER_FLOOR = 3.15;

/** The rolled tile ribs that run down all four slopes of the hipped roof. */
function ribs(out, [left, right, front, back], eave, rise) {
  const [l, r, f, b] = around([left, right, front, back], 0.33);
  const run = Math.min((r - l) * 0.31, (b - f) * 0.46),
    middle = (f + b) / 2,
    half = (b - f) / 2;
  const lift = 0.05;
  const long = Math.round((r - l) / 0.6),
    short = Math.round((b - f) / 0.6);
  for (let i = 1; i < long; i++) {
    const x = mix(l, r, i / long);
    // On the end thirds the ribs stop at the hip, between them at the ridge.
    const t = Math.min(1, (x - l) / run, (r - x) / run);
    for (const side of [-1, 1])
      beam(
        out,
        'tile',
        [x, eave + lift, middle + side * half],
        [x, eave + rise * t + lift, middle + side * half * (1 - t)],
        0.11,
        0.1,
        colors.rib,
      );
  }
  for (let i = 1; i < short; i++) {
    const z = mix(f, b, i / short);
    const t = 1 - Math.abs(z - middle) / half;
    if (t < 0.08) continue;
    for (const [x, inward] of [
      [l, 1],
      [r, -1],
    ])
      beam(
        out,
        'tile',
        [x, eave + lift, z],
        [x + inward * run * t, eave + rise * t + lift, z],
        0.11,
        0.1,
        colors.rib,
      );
  }
}

/** A shallow pilaster with the blue blocks at the head and foot of the upper storey. */
function pilaster(out, lod, at, floor, high) {
  const cap = high - WINDOW_HEAD + 0.02;
  box(out, 'lime', at(0.24, 0.09), floor, cap, colors.wall);
  box(out, 'trim', at(0.33, 0.17), cap, cap + 0.16, colors.blue);
  if (lod > 0)
    box(
      out,
      'trim',
      at(0.29, 0.13),
      floor + UPPER_FLOOR - 0.08,
      floor + UPPER_FLOOR + 0.08,
      colors.blue,
    );
}

function house(out, lod, area, floor, high, roofRise, grade) {
  const [left, right, front, back] = area;
  foundation(out, area, floor, grade, colors.stone);
  box(out, 'lime', area, floor, high, colors.wall);
  box(out, 'trim', around(area, 0.3), high, high + 0.13, colors.gutter);
  hippedRoof(out, lod, area, high + 0.13, roofRise, colors.roof, colors.ridge);
  if (lod > 2) ribs(out, area, high + 0.13, roofRise);
  // The tall white chimney over the back slope.
  const stack = [2.75, 4.65, back - 1.25, back - 0.2];
  box(out, 'lime', stack, high - 0.2, high + 1.45, colors.soot);
  box(out, 'lime', around(stack, 0.04), high + 1.45, high + 3.15, colors.wall);
  if (lod > 0)
    box(out, 'trim', around(stack, 0.17), high + 3.02, high + 3.24, colors.trim);

  // Pairs of casements between the pilasters, on both storeys.
  const pair = (wall, u) => {
    for (const [low, top] of [
      [floor + 0.7, floor + 2.5],
      [high - WINDOW_HEAD - 1.8, high - WINDOW_HEAD],
    ])
      if (lod > 0)
        for (const side of [-0.4, 0.4]) sash(out, lod, wall, u + side, low, top, 0.66, colors);
      else sash(out, lod, wall, u, low, top, 1.5, colors);
  };
  for (const [z, orientation] of [
    [front, -1],
    [back, 1],
  ]) {
    const wall = plane(z, orientation);
    for (const x of [-6.6, -3.05, 3.05, 6.6]) {
      if (orientation > 0 && x === 6.6) continue; // the covered walk starts here
      pair(wall, x);
    }
    for (const side of [-0.4, 0.4])
      sash(out, lod, wall, side, high - WINDOW_HEAD - 1.8, high - WINDOW_HEAD, 0.66, colors);
    for (const x of [-8.45, -4.75, -1.42, 1.42, 4.75, 8.45])
      pilaster(
        out,
        lod,
        (half, d) => [x - half, x + half, z < 0 ? z - d : z - 0.02, z < 0 ? z + 0.02 : z + d],
        floor,
        high,
      );
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? left : right,
      wall = sideWall(x, side);
    for (const z of [-2.75, 0, 2.75]) pair(wall, z);
    for (const z of [-4.05, -1.4, 1.4, 4.05])
      pilaster(
        out,
        lod,
        (half, d) => [side < 0 ? x - d : x - 0.02, side < 0 ? x + 0.02 : x + d, z - half, z + half],
        floor,
        high,
      );
  }
  const porch = [-1.93, 1.93, front - 2.34, front + 0.1];
  box(out, 'stone', porch, floor - 0.55, floor + 0.1, colors.stone);
  entryDoor(out, lod, plane(front, -1), 0, floor + 0.08, 1.46, 2.44, colors);
  box(
    out,
    'trim',
    [-2.03, 2.03, front - 2.47, front + 0.08],
    floor + 2.76,
    floor + 2.98,
    colors.trim,
  );
  for (const x of [-1.68, 1.46])
    box(
      out,
      'lime',
      [x, x + 0.22, front - 2.23, front - 2.01],
      floor + 0.09,
      floor + 2.78,
      colors.wall,
    );
}

/** A gabled roof whose ridge runs away from the house. */
function crossRoof(out, lod, [left, right, front, back], eave, rise) {
  const [l, r, f, b] = around([left, right, front, back], 0.28),
    x = (left + right) / 2,
    top = eave + rise;
  for (const [edge, tilt] of [
    [l, -0.3],
    [r, 0.3],
  ])
    face(
      out,
      'tile',
      [
        [edge, eave, f],
        [edge, eave, b],
        [x, top, b],
        [x, top, f],
      ],
      [tilt, 1, 0],
      colors.roof,
    );
  for (const [z, out2] of [
    [f, -1],
    [b, 1],
  ])
    face(
      out,
      'lime',
      [
        [l, eave - 0.02, z],
        [r, eave - 0.02, z],
        [x, top - 0.05, z],
      ],
      [0, 0, out2],
      colors.wall,
    );
  if (lod > 0) box(out, 'ridge', [x - 0.09, x + 0.09, f, b], top - 0.08, top + 0.08, colors.trim);
}

/** The servants' quarters on their mapped L-shaped outline and the covered steps that lead to them. */
function serviceWing(out, lod, floor, wing, grade) {
  const y = wing.floor,
    high = y + wing.wallHeight;
  const [main, arm] = wing.areas;
  for (const area of wing.areas) {
    foundation(out, area, y, grade, colors.stone);
    box(out, 'lime', area, y, high, colors.wall);
    // The eaves close the walls below the tiles.
    box(out, 'trim', around(area, 0.26), high - 0.02, high + 0.06, colors.trim);
  }
  gabledRoof(out, lod, main, high + 0.06, wing.roofRise, colors.roof, colors.trim);
  // Plastered gables stand just before the tile-patterned ones of the shared roof.
  for (const [x, side] of [
    [main[0] - 0.285, -1],
    [main[1] + 0.285, 1],
  ])
    face(
      out,
      'lime',
      [
        [x, high - 0.14, main[2] - 0.31],
        [x, high - 0.14, main[3] + 0.31],
        [x, high + wing.roofRise - 0.06, (main[2] + main[3]) / 2],
      ],
      [side, 0, 0],
      colors.wall,
    );
  // The roof of the arm starts under the ridge of the main range, so that the two meet in valleys.
  const ridge = (main[2] + main[3]) / 2;
  crossRoof(out, lod, [arm[0], arm[1], ridge + 0.28, arm[3]], high + 0.05, wing.roofRise);
  const window = (wall, u) => sash(out, lod, wall, u, y + 0.95, y + 2.2, 0.8, colors);
  for (const u of [0.32, 0.56, 0.82])
    window(plane(main[2], -1), mix(main[0], main[1], u));
  window(plane(main[3], 1), mix(main[0], arm[0], 0.5));
  for (const u of [0.3, 0.72]) window(sideWall(arm[1], 1), mix(main[2], arm[3], u));
  window(plane(arm[3], 1), (arm[0] + arm[1]) / 2);
  entryDoor(out, lod, sideWall(arm[0], -1), mix(main[3], arm[3], 0.55), y, 0.95, 2.2, colors);
  entryDoor(out, lod, sideWall(main[0], -1), 14.25, y, 0.95, 2.2, colors);

  // From the corner of the house up to the west door.
  const [l, r, z0, z1] = wing.steps,
    landing = [l, main[0] + 0.02, z1 - 0.02, wing.landingBack];
  stair(out, lod, wing.steps, floor + 0.045, y + 0.02, colors);
  box(out, 'stone', landing, floor - 0.4, y + 0.02, colors.stone);
  const head = 2.45,
    x = (l + r) / 2,
    wide = r - l + 0.5;
  beam(
    out,
    'tile',
    [x, floor + head, z0 + 0.02],
    [x, y + head, z1],
    wide,
    0.12,
    colors.roof,
  );
  box(
    out,
    'tile',
    [l - 0.25, main[0] - 0.02, z1 - 0.06, wing.landingBack + 0.25],
    y + head - 0.06,
    y + head + 0.06,
    colors.roof,
  );
  const posts = [0.04, 0.35, 0.68, 0.98].map((t) => [mix(z0, z1, t), mix(floor, y, t)]);
  for (const [z, level] of posts)
    for (const u of [l + 0.02, r - 0.1])
      box(out, 'metal', [u, u + 0.08, z, z + 0.08], level, level + head, colors.iron);
  for (const u of [l + 0.02, r + 0.6])
    box(
      out,
      'metal',
      [u, u + 0.08, wing.landingBack - 0.1, wing.landingBack - 0.02],
      y,
      y + head,
      colors.iron,
    );
}

function draw(out, lod, { outline, floor, wallHeight, roofRise, servantsWing }, grade) {
  house(out, lod, bounds(outline), floor, floor + wallHeight, roofRise, grade);
  serviceWing(out, lod, floor, servantsWing, grade);
}
const asset = compoundModel(
  import.meta.url,
  {
    category: 'house',
    scale: 0.44,
    yaw: 3.7,
    slots: ['lime', 'trim', 'stone', 'tile', 'ridge', 'glazing', 'door', 'metal'],
    camera: [-30, 17, -30],
    lookAt: [4, 3.4, 5.5],
    brief:
      'Senior Staff Quarters at the Tai Tam Tuk pumping station, a white two-storey house of 1905 with blue pilaster heads and a hipped tile roof, and covered steps to the servants’ quarters.',
    views: [
      { name: 'blue-trim-and-seaward-porch', position: [7, 7.5, -22], lookAt: [0, 3.3, 0] },
      { name: 'west-end-and-hipped-roof', position: [-27, 5, -8], lookAt: [0, 4.4, 0] },
      {
        name: 'covered-walkway-and-servants-quarters',
        position: [-9, 17, 33],
        lookAt: [11.5, 3.6, 13],
      },
    ],
  },
  draw,
);
export const { model, skyline, district, street, closeup } = asset;
