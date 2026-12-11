import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  palette,
  face,
  ring,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
const C = palette({
  stone: 'ada58f',
  pale: 'd7cdb1',
  beam: 'e0d8be',
  cap: '8f8b79',
  red: '974b38',
  cream: 'd8cfad',
  dark: '263c3b',
  wood: '7a6545',
  floor: 'b0a58c',
  light: 'c4b99d',
});
export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.9 },
  concrete: { slot: 'trim', graph: 'concrete_plain', roughness: 0.87 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.85 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.8 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
};
const b = (o, s, x, y, z, X, Y, Z, c) => box(o, s, [x, y, z], [X, Y, Z], c);
function profile(o, slot, points, position, normal, color) {
  const t = earcut(points.flat());
  for (let i = 0; i < t.length; i += 3)
    face(
      o,
      slot,
      t.slice(i, i + 3).map((k) => position(...points[k])),
      normal,
      color,
    );
}
function griffin(o, place, sign, lod) {
  if (lod < 2) return;
  const P = [
    [-1.2, 0],
    [-0.6, 0.1],
    [0.18, 0.07],
    [0.56, 0.14],
    [0.49, 0.42],
    [0.43, 0.8],
    [0.41, 1.13],
    [0.52, 1.27],
    [0.65, 1.2],
    [0.7, 1.06],
    [0.56, 1.01],
    [0.62, 0.57],
    [0.94, 0.27],
    [1.21, 0.13],
    [0.95, 0.02],
    [0.45, -0.04],
    [-0.08, -0.06],
    [-0.67, -0.04],
    [-1.2, -0.09],
  ];
  profile(
    o,
    'plaster',
    P.map(([x, y]) => [x * sign, y]),
    place,
    place.normal,
    C.cream,
  );
  if (lod === 3) {
    for (let j = 0; j < 5; j++) {
      const y = 0.34 + j * 0.16;
      const points = Array.from({ length: 13 }, (_, i) => {
        const a = (i * Math.PI * 2) / 12;
        return place(sign * (0.49 + Math.cos(a) * 0.055), y + Math.sin(a) * 0.06);
      });
      for (let i = 1; i < points.length; i++)
        beam(o, 'plaster', points[i - 1], points[i], 0.012, 0.012, C.wood);
    }
  }
}
function build(o, lod) {
  // Floor covers only the owned enclosure; the smaller southern basin stays open.
  b(o, 'stone', -0.23, -0.22, -6.32, 4.13, 0, 6.32, C.floor);
  b(o, 'stone', -4.13, -0.22, 0.03, -0.23, 0, 6.32, C.floor);
  b(o, 'stone', -4.13, -0.22, -6.32, -0.23, 0, -4.85, C.floor);
  b(o, 'stone', -4.13, -1.03, -4.85, -0.23, -0.86, 0.03, C.floor);
  b(o, 'stone', -4.44, -1.1, -6.66, -4.08, 3.47, 6.66, C.stone);
  b(o, 'stone', 4.08, -1.1, -6.66, 4.44, 3.47, 6.66, C.stone);
  b(o, 'stone', -4.44, -1.1, -6.66, 4.44, 5.98, -6.22, C.stone);
  // Four real, unfilled east entrance openings with pale jambs and horizontal ties.
  for (const [x, X] of [
    [-4.44, -3.65],
    [-2.3, -1.95],
    [-0.6, -0.25],
    [1.1, 1.45],
    [2.8, 4.44],
  ])
    b(o, 'concrete', x, -0.6, 6.2, X, 2.56, 6.66, C.beam);
  for (const [y, Y, c] of [
    [2.56, 2.83, C.beam],
    [2.83, 3.24, C.pale],
    [3.24, 3.42, C.beam],
    [3.42, 3.63, C.cap],
  ])
    b(o, 'concrete', -4.47, y, 6.15, 4.47, Y, 6.7, c);
  b(o, 'concrete', -4.45, 3.42, 0.1, 4.45, 3.59, 6.68, C.cap);
  // Threshold slabs are entirely inside the roof owner, at the current plaza level.
  for (const [x, X] of [
    [-3.65, -2.3],
    [-1.95, -0.6],
    [-0.25, 1.1],
    [1.45, 2.8],
  ])
    b(o, 'stone', x, -0.34, 5.95, X, 0.035, 6.66, C.light);
  // Pale ceiling beams and red/ochre jamb strips visible through the entrance.
  if (lod > 0) {
    for (let i = 0; i < 7; i++) {
      const z = 0.25 + i * 0.9;
      b(o, 'wood', -4.08, 3.23, z, 4.08, 3.43, z + 0.14, C.beam);
    }
    for (const x of [-3.65, -2.3, -1.95, -0.6, -0.25, 1.1, 1.45, 2.8])
      b(o, 'plaster', x - 0.025, 0.12, 6.18, x + 0.025, 2.56, 6.24, C.red);
  }
  // Partition between antechamber and throne chamber has a broad open doorway.
  b(o, 'stone', -4.08, 0, -0.1, -1.45, 3.45, 0.22, C.stone);
  b(o, 'stone', 1.25, 0, -0.1, 4.08, 3.45, 0.22, C.stone);
  b(o, 'concrete', -1.45, 2.6, -0.15, 1.25, 3.45, 0.25, C.beam);
  b(o, 'concrete', -0.13, 3.42, -6.23, 4.08, 3.58, -0.1, C.beam);
  if (lod > 0)
    for (let i = 0; i < 7; i++) {
      const z = -6.1 + i * 0.86;
      b(o, 'wood', -0.13, 3.26, z, 4.08, 3.42, z + 0.13, C.beam);
    }
  // Higher roof reconstruction, stepped rubble cheeks and a two-light clerestory.
  b(o, 'concrete', -4.44, 5.86, -6.67, 4.44, 6.06, 0.15, C.cap);
  for (const [x, X] of [
    [-4.44, -4.02],
    [-2.45, -2.08],
    [-0.3, 0.1],
    [1.8, 4.44],
  ])
    b(o, 'concrete', x, 3.59, -0.13, X, 5.68, 0.15, C.pale);
  b(o, 'concrete', -4.44, 3.59, -0.13, 4.44, 4.1, 0.15, C.pale);
  b(o, 'concrete', -4.44, 5.35, -0.13, 4.44, 5.86, 0.15, C.beam);
  for (const x of [-4.43, 4.08])
    for (let j = 0; j < 5; j++) {
      const z = -6.6 + j * 1.34,
        Y = 6.25 - j * 0.52;
      b(o, 'stone', x, 3.46, z, x + 0.35, Y, z + 1.34, C.stone);
    }
  for (const [x, X] of [
    [-4.3, -3.93],
    [-2.65, -2.35],
    [-1.07, -0.7],
  ])
    b(o, 'concrete', x, 6.06, -4.67, X, 7.14, -0.85, C.pale);
  for (const [y, Y] of [
    [6.06, 6.36],
    [6.92, 7.15],
  ])
    b(o, 'concrete', -4.3, y, -4.67, -0.7, Y, -0.85, C.beam);
  b(o, 'concrete', -4.4, 7.15, -4.78, -0.6, 7.3, -0.74, C.cap);
  // Basin edge, three dark tapering columns, a small interior stair.
  b(o, 'stone', -0.42, -0.05, -5.95, -0.14, 0.4, -0.2, C.light);
  for (const z of [-5.45, -3.18, -0.83])
    ring(
      o,
      'plaster',
      [-0.28, z],
      [
        [0.4, 0.23],
        [0.52, 0.22],
        [2.75, 0.28],
        [2.88, 0.37],
        [3.01, 0.35],
        [3.13, 0.24],
      ],
      lod > 1 ? 12 : 6,
      C.dark,
    );
  for (let j = 0; j < 5; j++)
    b(
      o,
      'stone',
      -4.06,
      -0.87,
      -0.04 - j * 0.28,
      -2.78,
      -j * 0.17,
      -0.04 - (j - 1) * 0.28,
      C.light,
    );
  // Existing low stone benches and tall undulating gypsum throne against north wall.
  b(o, 'stone', 3.5, 0, -6.15, 4.08, 0.44, -0.2, C.light);
  b(o, 'stone', -0.13, 0, -6.18, 4.08, 0.44, -5.65, C.light);
  b(o, 'stone', 3.05, 0, -3.85, 4.06, 0.17, -2.44, C.light);
  b(o, 'stone', 3.4, 0.17, -3.65, 4.06, 0.62, -2.65, C.light);
  const throne = [
    [-0.5, 0],
    [-0.48, 1.48],
    [-0.35, 1.67],
    [-0.2, 1.64],
    [-0.09, 1.78],
    [0.06, 1.81],
    [0.19, 1.68],
    [0.32, 1.72],
    [0.47, 1.49],
    [0.5, 0],
  ];
  for (const x of [3.93, 4.02])
    profile(o, 'stone', throne, (u, y) => [x, y + 0.58, u - 3.15], [x < 4 ? -1 : 1, 0, 0], C.light);
  // Ground-level wall paintings: red field, pale bands, papyrus and paired griffins.
  if (lod > 0) {
    b(o, 'plaster', 4.055, 0.46, -6.15, 4.075, 3.4, -0.2, C.red);
    b(o, 'plaster', -0.12, 0.46, -6.225, 4.075, 3.4, -6.205, C.red);
    for (const y of [0.66, 2.6, 2.69, 3.08, 3.15]) {
      b(o, 'plaster', 4.045, y, -6.15, 4.054, y + 0.035, -0.2, C.cream);
      b(o, 'plaster', -0.12, y, -6.204, 4.05, y + 0.035, -6.194, C.cream);
    }
    for (const z of [-5.5, -0.93]) {
      const f = (u, y) => [4.04, y + 0.85, z + u];
      f.normal = [-1, 0, 0];
      griffin(o, f, z < -3 ? 1 : -1, lod);
    }
    const f = (u, y) => [1.9 + u, y + 0.85, -6.19];
    f.normal = [0, 0, 1];
    griffin(o, f, 1, lod);
    if (lod > 1)
      for (let j = 0; j < 11; j++) {
        const z = -6 + j * 0.53;
        beam(o, 'plaster', [4.035, 0.78, z], [4.035, 2.08, z + 0.04], 0.018, 0.018, C.cream);
        for (let q = 0; q < 3; q++)
          for (const sign of [-1, 1])
            beam(
              o,
              'plaster',
              [4.032, 1.3 + q * 0.23, z],
              [4.032, 1.51 + q * 0.23, z + sign * 0.16],
              0.018,
              0.018,
              C.cream,
            );
      }
    ring(
      o,
      'stone',
      [1.6, -2.9],
      [
        [0, 0.48],
        [0.08, 0.67],
        [0.23, 0.82],
        [0.35, 0.86],
        [0.4, 0.81],
        [0.32, 0.74],
        [0.15, 0.49],
        [0.12, 0.03],
      ],
      lod > 1 ? 20 : 8,
      C.cap,
    );
  }
  // Irregular low-frequency limestone joints, not a duplicated ashlar texture.
  if (lod > 0) {
    const pitch = lod === 1 ? 1.05 : 0.64;
    for (const x of [-4.46, 4.46])
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < Math.floor(13.1 / pitch); i++) {
          const z = -6.5 + i * pitch + (j % 2) * pitch * 0.3;
          if (z + pitch > 6.5) continue;
          const y = 0.15 + j * 0.48,
            w = pitch * (0.82 + 0.08 * Math.sin(i * 3 + j));
          const tone = C.stone.map(
            (v) => v * (0.89 + 0.13 * (0.5 + 0.5 * Math.sin(i * 13 + j * 7))),
          );
          b(
            o,
            'stone',
            x < 0 ? x - 0.015 : x - 0.035,
            y,
            z,
            x < 0 ? x + 0.035 : x + 0.015,
            y + 0.43,
            z + w,
            tone,
          );
        }
    if (lod > 1)
      for (let i = 0; i < 25; i++) {
        const x = -3.9 + (i % 5) * 1.55,
          z = 0.5 + Math.floor(i / 5) * 1.12;
        b(o, 'stone', x, 0.001, z, x + 1.49, 0.012, z + 1.06, i % 3 === 0 ? C.light : C.floor);
      }
  }
}
export const buildSkyline = (o) => build(o, 0),
  buildDistrict = (o) => build(o, 1),
  buildStreet = (o) => build(o, 2),
  buildCloseup = (o) => build(o, 3),
  buildMaster = buildCloseup;
