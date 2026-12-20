/**
 * Aon Center's four browser levels, from its master's mapped outline and floors
 * (aon-los-angeles-model.mjs). The master draws its curtain wall bay by bay, 6,000 windows of five
 * boxes each, and simplification lost the mullions, then the bronze floor bands, then the crown. Here
 * bands run the length of a façade and mullions its height, so that street and closeup show the
 * whole grid and the far levels the same rhythm and tone with fewer, wider members.
 */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { perimeter } from '../../../../../../../../packages/worldgen/scripts/aon-los-angeles-model.mjs';
import { sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transform } from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  band,
  beam,
  box,
  ellipse,
  face,
  openBox,
  ribbon,
  shaft,
  strut,
} from '../../../../../../../../packages/worldgen/scripts/stadium-level-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.91, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.65, metallic: 0 },
  carvedstone: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.94, metallic: 0 },
  glass: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.22, metallic: 0 },
};

const bronze = [0.31, 0.28, 0.23],
  rib = [0.5, 0.46, 0.37],
  glass = [0.21, 0.24, 0.25],
  lobby = [0.24, 0.32, 0.34],
  white = [0.84, 0.83, 0.77],
  joint = [0.69, 0.7, 0.66],
  seam = [0.58, 0.59, 0.56],
  dark = [0.16, 0.18, 0.18],
  red = [0.75, 0.055, 0.19],
  deck = [0.67, 0.66, 0.59],
  pad = [0.77, 0.76, 0.71],
  plant = [0.65, 0.66, 0.61];
const mix = (a, b, t) => a.map((value, axis) => value + (b[axis] - value) * t);
const TOP = 261.5184,
  LOBBY = 8.9,
  VENT = 253.1,
  CROWN = 254.52,
  FLOOR = 4.065;

const details = [
  { floors: 12, tint: 0.17 },
  { floors: 60, mullions: 2, tint: 0.07 },
  { floors: 60, mullions: 1, round: 18, tint: 0 },
  { floors: 60, mullions: 1, round: 36, tint: 0 },
];

/** The outline's sides as the master walks them: each one with its own frame, +z looking out. */
const walls = perimeter.map((b, i) => {
  const a = perimeter[(i + 1) % perimeter.length];
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const length = Math.hypot(dx, dz);
  return { a, length, way: [dx / length, dz / length], angle: Math.atan2(-dz, dx) };
});
walls.forEach((wall, i) => {
  // How far a slab in front of this side runs on at each end, per meter that it stands out: 1 at an
  // outer corner, to meet its neighbor, 0 at an inner one. Beside a window wall it has an end.
  const normal = [-wall.way[1], wall.way[0]];
  const ends = [walls[(i + 1) % walls.length], walls.at(i - 1)];
  wall.reach = ends.map((next, end) => {
    if (next.length > 4) return undefined;
    const turn = next.way[0] * normal[0] + next.way[1] * normal[1];
    return (end ? -turn : turn) > 0 ? 1 : 0;
  });
});

const panel = (out, slot, [x0, x1], [y0, y1], z, color) =>
  face(
    out,
    slot,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ],
    color,
    [0, 0, 1],
  );

/** A long façade: lobby glass, sixty floors of glass over bronze, the vent slit and the crown. */
function facade(out, length, level) {
  const { floors, mullions, tint } = details[level];
  const across = [0, length];
  // From afar the walls meet at the mapped corners, without members in front of them.
  const plane = level ? 0.02 : 0;
  panel(out, 'glass', across, [0, LOBBY], plane, level ? lobby : mix(lobby, dark, 0.2));
  const near = level > 1;
  const pitch = (FLOOR * 60) / floors;
  const pane = mix(glass, rib, tint),
    spandrel = mix(bronze, rib, tint);
  if (level) panel(out, 'glass', across, [LOBBY, VENT], 0.02, pane);
  else panel(out, 'glass', across, [LOBBY, 9.15], plane, dark);
  for (let i = 0; i < floors; i++) {
    const y = 9.15 + i * pitch;
    if (!level) {
      // Five floors a band, alternately a little lighter and darker than their mean.
      const tone = mix(mix(glass, bronze, 0.28), rib, tint + (i % 2 ? 0.03 : -0.03));
      panel(out, 'glass', across, [y, Math.min(y + pitch, VENT)], plane, tone);
      continue;
    }
    if (!near) {
      panel(out, 'metal', across, [y - 0.05, y + 1.15], 0.1, spandrel);
      continue;
    }
    const strip = (y0, y1, front, color, hidden) =>
      openBox(out, 'metal', [0, y0, 0.02], [length, y1, front], color, `-x +x -z ${hidden}`);
    strip(y, y + 1.08, 0.074, bronze, '-y +y');
    strip(y + 1.08, y + 1.145, 0.117, rib, '');
    strip(y + 4.01, y + FLOOR, 0.105, rib, '');
  }
  openBox(out, 'metal', [0, VENT, 0], [length, CROWN, level ? 0.05 : 0.03], dark, '-y +y -z');
  openBox(out, 'concrete', [0, CROWN, 0], [length, TOP, 0.13], white, '-z');
  if (mullions) grid(out, length, level);
  if (!near) return;
  for (const y of [0.12, 3.05, 5.85, 8.78])
    openBox(out, 'metal', [0, y, 0.02], [length, y + 0.12, 0.15], dark, '-x +x -z');
  for (let x = 0; x < length; x += 0.85)
    panel(out, 'metal', [x, x + 0.022], [CROWN + 0.03, TOP], 0.15, joint);
  for (let x = 0.5; x < length - 0.2; x += 4)
    sphere(
      out,
      'metal',
      [x, 253.76, 0.16],
      [0.17, 0.17, 0.11],
      white,
      level > 2 ? 12 : 8,
      level > 2 ? 6 : 4,
    );
}

/** Mullions stand 26 cm out, over the whole height of the glass. */
function grid(out, length, level) {
  const { mullions } = details[level];
  const bays = Math.round(length / 1.48);
  const half = 0.067 * (level > 1 ? 1 : mullions * 0.9);
  for (let j = 0; j <= bays; j += mullions) {
    const x = (j * length) / bays;
    openBox(
      out,
      'metal',
      [x - half, 8.92, 0.02],
      [x + half, VENT, 0.26],
      rib,
      level > 1 ? '-z' : '-y +y -z',
    );
    if (level > 1)
      openBox(out, 'metal', [x - 0.042, 0.12, 0.02], [x + 0.042, 8.91, 0.18], dark, '-y +y -z');
  }
}

/** The four corners step back in pale concrete slabs, with a fine joint every 1.42 m. */
function corner(out, { length, reach }, level) {
  const [low, high] = reach.map((value) => value ?? 0);
  const across = (front) => [-low * front, length + high * front];
  const front = level ? 0.14 : 0;
  const [x0, x1] = across(front);
  const hidden = ['-x', '+x'].filter((_, end) => reach[end] !== undefined).join(' ');
  if (level) openBox(out, 'concrete', [x0, 0, 0], [x1, TOP, front], white, `-y -z ${hidden}`);
  else panel(out, 'concrete', [x0, x1], [0, TOP], front, white);
  if (level < 3) return;
  for (let y = 1.42; y < TOP; y += 1.42)
    panel(out, 'metal', across(0.16), [y, y + 0.017], 0.16, seam);
}

function roof(out, level) {
  perimeter.forEach(([x, z], i) => {
    const [u, w] = perimeter[(i + 1) % perimeter.length];
    const y = TOP - 0.15;
    const points = [
      [0, y, 0],
      [u, y, w],
      [x, y, z],
    ];
    out.addTriangle('concrete', 'palette:#ffffff', points, [0, 1, 0], points, deck);
  });
  const flat = ([x0, x1], [z0, z1], rise, slot, color) =>
    face(
      out,
      slot,
      [
        [x0, TOP + rise, z0],
        [x1, TOP + rise, z0],
        [x1, TOP + rise, z1],
        [x0, TOP + rise, z1],
      ],
      color,
      [0, 1, 0],
    );
  // The helicopter pad on the south-west half.
  openBox(out, 'concrete', [-23, TOP - 0.15, -14], [2, TOP - 0.03, 11], pad, '-y');
  const line = level > 1 ? 0.1 : 0.25;
  const above = level > 1 ? 0.01 : 0.05;
  for (const z of [-13.7, 10.7]) flat([-22.7, 1.7], [z - line, z + line], above, 'metal', red);
  for (const x of [-22.7, 1.7])
    flat([x - line, x + line], [-13.7 + line, 10.7 - line], above, 'metal', red);
  const around = (r) => (s) => {
    const [x, y, z] = ellipse(r, r, TOP + above)(s);
    return [x - 10.5, y, z - 1.5];
  };
  const wide = level > 1 ? 0.09 : 0.2;
  band(out, 'metal', [12, 24, 48, 96][level], around(7.3 - wide), around(7.3 + wide), red, 'up');
  const stroke = level > 1 ? 0.17 : 0.3;
  for (const x of [-12.6, -8.4]) flat([x - stroke, x + stroke], [-4.9, 1.9], above, 'metal', red);
  flat([-12.6 + stroke, -8.4 - stroke], [-1.5 - stroke, -1.5 + stroke], above, 'metal', red);
  // Screened services on the other half.
  for (const [x, z, w, d, h] of [
    [11, -8, 10, 7, 1.8],
    [12, 7, 9, 6, 1.5],
    [21, 0, 3, 9, 2],
    [5, 0, 3, 6, 1.2],
  ]) {
    const [lo, hi] = [x - w / 2, z + d / 2];
    openBox(out, 'metal', [lo, TOP - 0.15, z - d / 2], [x + w / 2, TOP + h, hi], plant, '-y');
    if (level > 1)
      for (let j = 0; j < Math.floor(w); j++)
        panel(
          out,
          'metal',
          [lo + j + 0.15, lo + j + 0.53],
          [TOP + 0.4, TOP + h - 0.12],
          hi + 0.05,
          dark,
        );
  }
  if (!level) return;
  for (const [x, z] of [
    [19, -10],
    [19, 10],
    [6, 12],
    [-24, -12],
  ]) {
    const thick = level > 1 ? 0.1 : 0.2;
    strut(out, 'metal', [x, TOP - 0.15, z], [x, TOP + 3.2, z], thick, thick, dark);
    sphere(out, 'carvedstone', [x, TOP + 3.26, z], [0.14, 0.15, 0.14], red, 8, level > 1 ? 6 : 4);
  }
}

/** Red Aon letters at the right end of each crown face. */
function signs(out, level) {
  const { round } = details[level];
  for (const [angle, width, z] of [
    [0, 45.95, 17.69],
    [Math.PI, 45.95, 17.54],
    [Math.PI / 2, 27.15, 26.88],
    [-Math.PI / 2, 27.15, 26.88],
  ]) {
    const side = transform(out, angle);
    const at = ([u, v]) => [width / 2 - 7.1 + u, 256 + v, z];
    const bars = [
      [
        [-2.8, 0],
        [-1.42, 4],
      ],
      [
        [-1.42, 4],
        [-0.02, 0],
      ],
      [
        [-2.24, 1.4],
        [-0.58, 1.4],
      ],
      [
        [3.21, 0],
        [3.21, 2.88],
      ],
      [
        [3.21, 2.88],
        [5.05, 0],
      ],
      [
        [5.05, 0],
        [5.05, 2.88],
      ],
    ];
    const count = round ?? (level ? 12 : 6);
    for (let i = 0; i < count; i++)
      bars.push(
        [i, i + 1].map((k) => {
          const a = (k * Math.PI * 2) / count;
          return [1.53 + Math.cos(a) * 1.13, 1.48 + Math.sin(a) * 1.42];
        }),
      );
    for (const [a, b] of bars)
      if (level > 1) beam(side, 'metal', at(a), at(b), 0.32, 0.18, red);
      else ribbon(side, 'metal', at(a), at(b), level ? 0.36 : 0.45, red, [0, 0, 1]);
  }
}

/** Glass canopy and three revolving doors in the Wilshire front. */
function entrance(out, level) {
  const front = transform(out, 0, [0, 0, 17.3]);
  box(front, 'metal', [-8.5, 4.15, 0.2], [8.5, 4.39, 2.55], white);
  if (!level) return;
  if (level === 1)
    openBox(front, 'glass', [-8.4, 4.39, 0.2], [8.4, 4.48, 2.5], [0.31, 0.42, 0.42], '-y -z');
  else
    for (let x = -8.4; x < 8.3; x += 1.4)
      openBox(front, 'glass', [x, 4.39, 0.2], [x + 1.32, 4.435, 2.5], [0.31, 0.42, 0.42], '-y -z');
  const around = details[level].round ?? 12;
  for (const x of [-5.3, 0, 5.3]) {
    const drum = (slot, r, y0, y1, color) =>
      shaft(
        front,
        slot,
        [x, 0.16],
        around,
        [
          [y0, r],
          [y1, r],
        ],
        color,
      );
    drum('glass', 1.05, 0, 3.45, [0.27, 0.33, 0.33]);
    if (level > 1) drum('metal', 1.1, 0, 0.13, dark);
    drum('metal', 1.1, 3.36, 3.51, dark);
    const lid = Array.from({ length: around }, (_, i) => {
      const [u, y, w] = ellipse(1.1, 1.1, 3.51)(i / around);
      return [x + u, y, 0.16 + w];
    });
    front.addConvexPolygon('metal', 'palette:#ffffff', lid, [0, 1, 0], (p) => [p[0], p[2]], dark);
  }
}

function build(out, level) {
  for (const side of walls) {
    const wall = transform(out, side.angle, [side.a[0], 0, side.a[1]]);
    if (side.length < 4) corner(wall, side, level);
    else facade(wall, side.length, level);
  }
  roof(out, level);
  signs(out, level);
  entrance(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { maxTriangles: 64000 });
