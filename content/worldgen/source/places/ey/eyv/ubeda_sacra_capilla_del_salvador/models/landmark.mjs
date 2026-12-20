import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
  normalFor,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_limestone', roughness: 0.92 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  patina: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  lead: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  oak: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.77 },
};
const { localBody, front, frontZ, foundation, u, v } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const T = Object.fromEntries(
  Object.entries({
    wall: 'c4b9a5',
    relief: 'd0c1a7',
    ribs: 'cbbb9f',
    plinth: '9a907d',
    stoneShade: '918875',
    tile: '5d6259',
    dome: '8a8171',
    spires: '879093',
    dark: '4b4b44',
    glass: '4a5051',
    wood: '5c4038',
    metal: '414541',
    bronze: '6f624c',
  }).map(([key, value]) => [key, rgb(value)]),
);
const west = facade([front, frontZ], [0, 1]);
const barrel = [-0.1, -1.73];
const towerCenter = [-3.85, 6.85];
const door = { width: 3.55, height: 5.32, floor: 0.095, depth: 0.62 };
const eastY = 10.02;
/** Where the aisle roofs end: against the rotunda, and inside the bell tower. */
const aisleEnd = { north: -7.56, south: -6.9 };
const ring = (cx, cz, r, n, start = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = start + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
  });
function tower(out, slot, center, radius, sides, y0, y1, color, { rotation = 0, top = true } = {}) {
  lathe(
    out,
    slot,
    center,
    [
      [y0, radius, radius],
      [y1, radius, radius],
    ],
    sides,
    color,
    { rotation, capTop: top },
  );
}
const profile = (out, slot, F, u, y, rx, ry, depth, color, steps = 8) => {
  const points = ring(u, y, 1, steps).map(([x, h]) =>
    F.P(u + rx * (x - u), y + ry * (h - y), depth),
  );
  fan(out, slot, points, color);
};
function worldMesh(out) {
  const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  return Object.fromEntries(
    ['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [
      name,
      (slot, ref, positions, normal, uv, color) =>
        out[name](slot, ref, positions.map(rotate), rotate(normal), uv, color),
    ]),
  );
}
function panel(out, slot, F, left, right, base, top, depth, color) {
  if (right - left < 0.001 || top - base < 0.001) return;
  quad4(
    out,
    slot,
    F.P(left, base, depth),
    F.P(right, base, depth),
    F.P(right, top, depth),
    F.P(left, top, depth),
    color,
  );
}
function archedWall(out, F, span, low, high, base, width, height, recess, steps, back = 'oak') {
  const radius = width / 2,
    spring = base + height - radius;
  panel(out, 'ashlar', F, -span, -radius, low, high, 0, T.wall);
  panel(out, 'ashlar', F, radius, span, low, high, 0, T.wall);
  panel(out, 'ashlar', F, -radius, radius, low, base, 0, T.wall);
  const arch = roundArch(radius, steps).map(([x, y]) => [x, y + spring]);
  for (let i = 1; i < arch.length; i++) {
    const [a, b] = arch[i - 1],
      [c, d] = arch[i];
    quad4(out, 'ashlar', F.P(a, b), F.P(c, d), F.P(c, high), F.P(a, high), T.wall);
    quad4(out, 'cut', F.P(a, b), F.P(a, b, -recess), F.P(c, d, -recess), F.P(c, d), T.ribs);
  }
  quad4(
    out,
    'patina',
    F.P(radius, base),
    F.P(-radius, base),
    F.P(-radius, base, -recess),
    F.P(radius, base, -recess),
    T.plinth,
  );
  quad4(
    out,
    'cut',
    F.P(-radius, base),
    F.P(-radius, spring),
    F.P(-radius, spring, -recess),
    F.P(-radius, base, -recess),
    T.stoneShade,
  );
  quad4(
    out,
    'cut',
    F.P(radius, base, -recess),
    F.P(radius, spring, -recess),
    F.P(radius, spring),
    F.P(radius, base),
    T.stoneShade,
  );
  if (back)
    fan(
      out,
      back,
      [[-radius, base], [radius, base], ...arch.slice().reverse()].map(([x, y]) =>
        F.P(x, y, -recess),
      ),
      T.wood,
    );
}
/** A triangle that looks the given way. */
function facing(out, slot, points, direction, color) {
  const normal = normalFor(...points);
  if (Math.hypot(...normal) < 0.5) return;
  const back = normal.reduce((sum, n, i) => sum + n * direction[i], 0) < 0;
  tri(out, slot, ...(back ? points.toReversed() : points), color);
}
const UP = [0, 1, 0];
/**
 * What lies between the aisles, the bell tower, the stair turret and the rotunda: a stone ledge at the
 * head of the outer walls, and north of the rotunda the aisle's tiled slope, carried on round the
 * bend until it has met the rotunda's wall.
 */
function eastRoofs(out, footprint) {
  const flat = earcut(footprint.flat());
  for (let i = 0; i < flat.length; i += 3)
    facing(
      out,
      'cut',
      [0, 1, 2].map((k) => {
        const [x, z] = footprint[flat[i + k]];
        return [x, eastY, z];
      }),
      UP,
      T.ribs,
    );
  const [step, corner, end, jamb, last] = [75, 74, 73, 72, 71].map((i) => localBody[i]);
  const between = (t) => corner.map((c, i) => c + (end[i] - c) * t);
  const eave = [[aisleEnd.north, step[1]], corner, between(0.33), between(0.67), end, jamb, last];
  const slope = eave.map(([x, z], i) => {
    if (i === 0) return [x, 11.82, frontZ - 6.83];
    const a = Math.atan2((z - barrel[1]) / 9.79, (x - barrel[0]) / 10.18);
    const top = [barrel[0] + 10.08 * Math.cos(a), barrel[1] + 9.69 * Math.sin(a)];
    return [top[0], eastY + 0.338 * Math.hypot(top[0] - x, top[1] - z), top[1]];
  });
  const low = eave.map(([x, z]) => [x, eastY, z]);
  for (let i = 1; i < eave.length; i++) {
    facing(out, 'tile', [low[i - 1], low[i], slope[i]], UP, T.tile);
    facing(out, 'tile', [low[i - 1], slope[i], slope[i - 1]], UP, T.tile);
  }
  for (const [i, direction] of [
    [0, [-1, 0, 0]],
    [eave.length - 1, [0, 0, 1]],
  ])
    facing(
      out,
      'ashlar',
      [low[i], slope[i], [slope[i][0], eastY, slope[i][2]]],
      direction,
      T.wall,
    );
}
function formSkin(out, level) {
  const ring =
    level === 0
      ? localBody.filter(([x], i) => i % 2 === 0 || Math.abs(x - front) < 0.035)
      : localBody;
  const footprint = outwardRing(ring);
  eastRoofs(out, footprint);
  for (let i = 0; i < footprint.length; i++) {
    const a = footprint[i],
      b = footprint[(i + 1) % footprint.length];
    if (Math.max(Math.abs(a[0] - front), Math.abs(b[0] - front)) < 0.035) continue;
    const F = wallFace(a, b);
    if (F.length < 0.019) continue;
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2;
    const southDoor = x > -26 && x < -18 && z > 9 && F.length > 7;
    const northDoor = z < -12 && x > -22 && x < -15 && F.length > 16;
    if ((southDoor || northDoor) && level > 0) {
      const center = facade(
        F.P(F.length * 0.5, 0).filter((_, axis) => axis !== 1),
        F.along,
      );
      archedWall(
        out,
        center,
        F.length / 2,
        foundation,
        eastY,
        0.08,
        2.03,
        3.95,
        0.38,
        level > 1 ? 8 : 5,
      );
      if (level > 1) {
        const surround = facade(
          center.P(0, 0, 0.11).filter((_, axis) => axis !== 1),
          center.along,
        );
        opening(out, surround, 0, 0.08, 2.02, 3.95, {
          head: 'round',
          glassSlot: 'oak',
          glass: T.wood,
          frameSlot: 'cut',
          frame: T.relief,
          frameWidth: 0.18,
          frameDepth: 0.13,
          sill: false,
          d: -0.52,
        });
        fbox(out, 'cut', center, -1.7, 1.7, 4.37, 4.61, 0.008, 0.17, T.relief);
        profile(out, 'cut', center, 0, 4.99, 0.53, 0.45, 0.105, T.ribs, 12);
        for (const offset of [-3.34, 3.34])
          opening(out, center, offset, 5.25, 0.95, 2.12, {
            head: 'round',
            glass: T.glass,
            frameSlot: 'cut',
            frame: T.ribs,
            frameWidth: 0.12,
            mullions: 1,
          });
      }
    } else panel(out, 'ashlar', F, 0, F.length, foundation, eastY, 0, T.wall);
    if (level > 1 && F.length > 2.25 && x < 2.5)
      fbox(out, 'patina', F, 0.006, F.length - 0.006, foundation, 0.68, 0, 0.075, T.plinth);
  }
  if (level === 0) {
    panel(out, 'ashlar', west, -9.52, 9.52, foundation, 18.67, 0, T.wall);
    opening(out, west, 0, door.floor, door.width, door.height, {
      head: 'round',
      glassSlot: 'oak',
      glass: T.wood,
      frameWidth: 0,
      sill: false,
    });
  } else
    archedWall(
      out,
      west,
      9.52,
      foundation,
      18.67,
      door.floor,
      door.width,
      door.height,
      door.depth,
      level > 1 ? 12 : 7,
    );
  // Side aisle roof slopes terminate where their ridge meets the central nave wall.
  for (const side of [-1, 1]) {
    const a = front + 0.28,
      b = side < 0 ? aisleEnd.north : aisleEnd.south,
      z0 = frontZ + side * 12.1,
      z1 = frontZ + side * 6.83;
    const land = [
      [a, eastY + 0.02, z0],
      [b, eastY + 0.02, z0],
      [b, 11.82, z1],
      [a, 11.82, z1],
    ];
    if (side < 0) land.reverse();
    quad4(out, 'tile', ...land, T.tile);
    const end = [
      [b, eastY - 0.08, z0],
      [b, eastY - 0.08, z1],
      [b, 11.82, z1],
      [b, eastY + 0.02, z0],
    ];
    if (side < 0) end.reverse();
    quad4(out, 'ashlar', ...end, T.wall);
    const F = facade(side < 0 ? [b, z1] : [a, z1], side < 0 ? [-1, 0] : [1, 0]);
    panel(out, 'ashlar', F, 0, b - a, 10, 18.67, 0, T.wall);
    if (level > 0) {
      for (let i = 0; i < 3; i++) {
        const x = ((i + 0.56) * (b - a)) / 3;
        opening(out, F, x, 13.15, 1.22, 3.65, {
          head: 'round',
          glass: T.glass,
          frameSlot: 'cut',
          frame: T.ribs,
          frameWidth: 0.16,
        });
      }
      for (const x of [7.65, 15.85]) {
        fbox(out, 'ashlar', F, x - 0.48, x + 0.48, 10.97, 18.41, 0.026, 1.1, T.wall);
        fbox(out, 'cut', F, x - 0.53, x + 0.53, 17.61, 18.03, 0.02, 1.19, T.ribs);
      }
    }
  }
  gableRoof(out, 'tile', [front - 0.03, frontZ], [-7.45, frontZ], 13.66, 18.67, 22.08, T.tile, {
    overhang: 0.15,
    endSlot: 'ashlar',
    endColor: T.wall,
    ends: [true, true],
  });
}
function wallTurrets(out, level) {
  for (const [cx, cz] of [
    [-31.32, -13.15],
    [-30.94, 10.16],
  ]) {
    const n = level === 0 ? 8 : level === 1 ? 14 : 24;
    tower(out, 'ashlar', [cx, cz], 2.045, n, foundation, 10.22, T.wall);
    const profile = [
      [9.6, 2.09, 2.09],
      [10.0, 2.24, 2.24],
      [10.28, 2.24, 2.24],
      [10.48, 1.63, 1.63],
      [11.33, 1.63, 1.63],
      [11.54, 1.77, 1.77],
      [11.77, 1.21, 1.21],
      [12.68, 1.21, 1.21],
      [12.87, 1.33, 1.33],
      [13.08, 0.7, 0.7],
      [13.57, 0.57, 0.57],
      [13.88, 0.38, 0.38],
      [14.1, 0.08, 0.08],
    ];
    lathe(
      out,
      'cut',
      [cx, cz],
      level === 0 ? [profile[0], profile[2], profile[5], profile[8], profile.at(-1)] : profile,
      n,
      T.ribs,
    );
    if (level > 1) {
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const pl = [cx + 1.57 * Math.cos(a), cz + 1.57 * Math.sin(a)];
        tower(out, 'cut', pl, 0.13, 7, 10.38, 11.0, T.ribs);
      }
    }
  }
}
function facadeRelief(out, level) {
  for (const y of [6.93, 12.5, 18.58])
    fbox(out, 'cut', west, -9.3, 9.25, y, y + 0.2, 0.002, 0.27, T.ribs);
  for (const [low, high] of [
    [-9.3, -2.16],
    [2.16, 9.25],
  ])
    fbox(out, 'cut', west, low, high, 1.06, 1.26, 0.002, 0.27, T.ribs);
  for (const [x, w, y, h] of [
    [0, 1.52, 13.33, 2.92],
    [-1.68, 1.02, 13.33, 2.22],
    [1.68, 1.02, 13.33, 2.22],
  ]) {
    opening(out, west, x, y, w, h, {
      head: 'round',
      glass: T.glass,
      frameSlot: 'cut',
      frame: T.ribs,
      frameWidth: level === 0 ? 0 : 0.19,
      sill: level > 0,
      mullions: level > 1 ? 1 : 0,
    });
  }
  if (level === 0) return;
  for (const x of [-4.7, -3.86, 3.86, 4.7]) {
    for (const [bottom, top] of [
      [0.98, 6.79],
      [7.28, 12.4],
    ]) {
      const center = west.P(x, 0, 0.21).filter((_, i) => i !== 1);
      const n = level > 1 ? 10 : 6;
      lathe(
        out,
        'cut',
        center,
        [
          [bottom, 0.34, 0.34],
          [bottom + 0.23, 0.32, 0.32],
          [bottom + 0.35, 0.226, 0.226],
          [top - 0.52, 0.19, 0.19],
          [top - 0.33, 0.24, 0.24],
          [top - 0.14, 0.34, 0.34],
          [top, 0.34, 0.34],
        ],
        n,
        T.ribs,
      );
    }
  }
  for (const [x, y, w, h] of [
    [0, 7.46, 6.86, 4.55],
    [-7.09, 4.15, 2.75, 3.41],
    [7.09, 4.15, 2.75, 3.41],
  ]) {
    fbox(out, 'cut', west, x - w / 2, x + w / 2, y, y + h, 0.03, 0.164, T.relief);
    const ys = y + h * 0.51;
    const central = x === 0;
    profile(
      out,
      'cut',
      west,
      x,
      ys,
      w * (central ? 0.19 : 0.29),
      h * 0.34,
      0.191,
      T.ribs,
      level > 1 ? 14 : 8,
    );
    if (level > 1) {
      const at = west.P(x, ys, 0.23);
      if (central) {
        sphere(out, 'cut', [at[0], at[1] + 0.18, at[2]], [0.17, 0.7, 0.28], T.relief, 8, 6);
        sphere(out, 'cut', [at[0] - 0.03, at[1] + 0.98, at[2]], [0.14, 0.16, 0.15], T.relief, 8, 6);
        for (const side of [-1, 1]) {
          beam(
            out,
            'cut',
            west.P(side * 0.18, ys + 0.54, 0.24),
            west.P(side * 0.65, ys + 0.82, 0.25),
            0.19,
            0.15,
            T.relief,
          );
          sphere(
            out,
            'cut',
            west.P(side * 1.42, ys - 0.51, 0.25),
            [0.13, 0.44, 0.38],
            T.ribs,
            7,
            5,
          );
        }
      } else {
        const shield = [
          [-0.58, 0.48],
          [0.58, 0.48],
          [0.48, -0.26],
          [0, -0.63],
          [-0.48, -0.26],
        ];
        fan(
          out,
          'cut',
          shield
            .slice()
            .reverse()
            .map(([du, dy]) => west.P(x + du, ys + dy, 0.237)),
          T.relief,
        );
        if (level > 2)
          for (const side of [-1, 1]) {
            const p = west.P(x + side * w * 0.29, ys, 0.25);
            sphere(out, 'cut', p, [0.15, 0.52, 0.19], T.ribs, 7, 5);
          }
      }
    }
  }
  const a = west.P(-7.04, 18.72, 0.135),
    b = west.P(0, 22.11, 0.135),
    c = west.P(7.04, 18.72, 0.135);
  beamPath(out, 'cut', [a, b, c], 0.22, 0.17, T.ribs);
  const O = facade(
    west.P(0, 0, 0.26).filter((_, i) => i !== 1),
    west.along,
  );
  opening(out, O, 0, door.floor, door.width + 0.1, door.height + 0.07, {
    head: 'round',
    glassSlot: 'oak',
    glass: T.wood,
    frameSlot: 'cut',
    frame: T.relief,
    frameWidth: 0.33,
    frameDepth: 0.22,
    sill: false,
    d: -door.depth - 0.31,
  });
  if (level < 2) return;
  const arch = roundArch(1.96, 13).map(([x, y]) => west.P(x, y + 3.64, 0.38));
  beamPath(out, 'cut', arch, 0.16, 0.19, T.ribs);
  for (const x of [-1.17, -0.58, 0, 0.58, 1.17])
    fbox(
      out,
      'bronze',
      west,
      x - 0.013,
      x + 0.013,
      0.22,
      4.4 - Math.abs(x) * 0.39,
      -door.depth + 0.027,
      -door.depth + 0.064,
      T.bronze,
    );
}
function rotunda(out, level) {
  const n = level === 0 ? 12 : level === 1 ? 26 : level === 2 ? 34 : 46;
  lathe(
    out,
    'ashlar',
    barrel,
    [
      [9.7, 10.18, 9.79],
      [17.41, 10.18, 9.79],
    ],
    n,
    T.wall,
    { capTop: false },
  );
  lathe(
    out,
    'cut',
    barrel,
    [
      [17.36, 10.16, 9.8],
      [17.53, 10.34, 9.92],
      [17.86, 10.34, 9.92],
      [18.03, 10.07, 9.67],
    ],
    n,
    T.ribs,
    { capTop: false },
  );
  lathe(
    out,
    'tile',
    barrel,
    [
      [18.0, 10.07, 9.68],
      [19.85, 7.3, 7.04],
      [21.79, 3.15, 3.08],
      [22.47, 1.68, 1.61],
    ],
    n,
    T.dome,
    { capTop: false },
  );
  tower(out, 'ashlar', barrel, 1.63, level === 0 ? 8 : 12, 22.32, 24.35, T.wall);
  lathe(
    out,
    'lead',
    barrel,
    [
      [24.16, 1.72, 1.69],
      [24.44, 1.61, 1.59],
      [25.16, 0.7, 0.67],
      [25.39, 0, 0],
    ],
    12,
    T.spires,
  );
  if (level > 0)
    for (const dir of [-0.81, 0.01, 0.81]) {
      const x = barrel[0] + 10.1 * Math.cos(dir),
        z = barrel[1] + 9.71 * Math.sin(dir);
      const F = facade([x, z], [Math.sin(dir), -Math.cos(dir)]);
      opening(out, F, 0, 12.77, 1.0, 2.72, {
        head: 'round',
        glass: T.glass,
        frameSlot: 'cut',
        frame: T.ribs,
        frameWidth: 0.16,
        frameDepth: 0.16,
        mullions: level > 1 ? 1 : 0,
      });
    }
  if (level > 1) {
    const corners = ring(...barrel, 1.48, 8);
    for (let i = 0; i < corners.length; i++) {
      const F = wallFace(corners[(i + 1) % corners.length], corners[i]);
      opening(out, F, F.length / 2, 22.88, 0.39, 0.94, {
        head: 'round',
        glass: T.glass,
        frameSlot: 'cut',
        frame: T.ribs,
        frameWidth: 0.069,
      });
    }
  }
}
function bellTower(out, level) {
  const n = 8,
    angle = Math.PI / 8;
  tower(out, 'ashlar', towerCenter, 3.34, n, foundation, 22.95, T.wall, {
    rotation: angle,
    top: false,
  });
  for (const y of [16.29, 22.92, 28.01])
    lathe(
      out,
      'cut',
      towerCenter,
      [
        [y, 3.35, 3.35],
        [y + 0.26, 3.52, 3.52],
        [y + 0.45, 3.47, 3.47],
        // Back to the wall over the molding; from afar its top is a hairline.
        ...(level > 0 ? [[y + 0.45, 3.3, 3.3]] : []),
      ],
      n,
      T.ribs,
      { rotation: angle, capTop: false },
    );
  const outline = outwardRing(ring(...towerCenter, 3.34, n, angle));
  for (let i = 0; i < outline.length; i++) {
    const e = wallFace(outline[i], outline[(i + 1) % outline.length]);
    const [x, , z] = e.P(e.length * 0.5, 0);
    const F = facade([x, z], e.along);
    if (i % 2 === 1)
      archedWall(
        out,
        F,
        e.length / 2,
        23.34,
        28.02,
        23.79,
        1.51,
        3.23,
        0.44,
        level > 1 ? 8 : level === 1 ? 5 : 3,
        null,
      );
    else panel(out, 'ashlar', F, -e.length / 2, e.length / 2, 23.34, 28.02, 0, T.wall);
  }
  const cap = [
    [28.44, 3.35, 3.35],
    [28.92, 3.1, 3.1],
    [29.56, 3.08, 3.08],
    [30.05, 2.69, 2.69],
    [30.58, 1.89, 1.89],
    [31.19, 0.85, 0.85],
    [31.55, 0.26, 0.26],
    [31.76, 0.128, 0.128],
  ];
  lathe(
    out,
    'lead',
    towerCenter,
    level === 0 ? cap.filter((_, i) => i % 2 === 0).concat([cap.at(-1)]) : cap,
    n,
    T.spires,
    { rotation: angle },
  );
  const [x, z] = towerCenter;
  beam(out, 'lead', [x, 31.57, z], [x, 33.01, z], 0.075, 0.075, T.metal);
  if (level > 1) {
    for (const along of [-1, 1]) {
      const site = [x + along * 1.14, z];
      lathe(
        out,
        'bronze',
        site,
        [
          [25.03, 0.47, 0.47],
          [25.16, 0.53, 0.53],
          [25.28, 0.46, 0.46],
          [25.78, 0.32, 0.32],
          [25.97, 0.2, 0.2],
        ],
        10,
        T.bronze,
        { capBottom: true },
      );
      beam(out, 'oak', [site[0], 25.98, site[1]], [site[0], 27.94, site[1]], 0.18, 0.17, T.wood);
    }
  }
}
function build(out, level) {
  const b = worldMesh(out);
  formSkin(b, level);
  wallTurrets(b, level);
  rotunda(b, level);
  bellTower(b, level);
  facadeRelief(b, level);
  abox(
    b,
    'patina',
    [front - 0.34, -0.13, frontZ - 2.24],
    [front + 0.15, 0.09, frontZ + 2.24],
    T.plinth,
  );
}
export const buildMaster = outward((out) => build(out, 3), { grade: -2 });
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
