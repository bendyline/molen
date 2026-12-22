import { ShapeUtils, Vector2 } from 'three';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fbox,
  gableRoof,
  lathe,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './naranco-fit.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  ashlar: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.89 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.92 },
  ground: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.98 },
};

const [west, north, east, south] = site.body;
const eaves = 9.28,
  ridge = 11.06,
  floor = 3.54;
const cream = rgb('b5a68a'),
  stone = rgb('aa9a80'),
  pale = rgb('c4b394'),
  shade = rgb('807365');
const darkWood = rgb('45403a'),
  terra = rgb('aa684e'),
  roofEdge = rgb('995b43');
const xz = (u, v) => site.east.map((a, i) => a * u + site.south[i] * v);
const at = (u, y, v) => {
  const [x, z] = xz(u, v);
  return [x, y, z];
};
const face = (x, z, X, Z) => wallFace(xz(x, z), xz(X, Z));
const northFace = face(east, north, west, north),
  southFace = face(west, south, east, south);
const westFace = face(west, north, west, south),
  eastFace = face(east, south, east, north);

// Each arch is a genuine opening. A separate inset slab provides deep blind doors.
function wall(out, F, y0, y1, arches, lod, depth = 0.39, color = cream) {
  const outline = [
    [0, y0],
    [F.length, y0],
    [F.length, y1],
    [0, y1],
  ];
  const steps = [3, 6, 10, 14][lod];
  const holes = arches.map(({ u, base, spring, width, rise }) => {
    const half = width * 0.5;
    const crown = roundArch(half, steps).map(([a, b]) => [a + u, spring + (b * rise) / half]);
    return [[u - half, base], ...crown, [u + half, base]];
  });
  const vectors = ([x, y]) => new Vector2(x, y);
  const positions = [...outline, ...holes.flat()];
  const triangles = ShapeUtils.triangulateShape(
    outline.map(vectors),
    holes.map((ring) => ring.map(vectors)),
  );
  for (const [a, b, c] of triangles) {
    const A = positions[a],
      B = positions[b],
      C = positions[c];
    const front = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]) > 0;
    const p = F.P(...A),
      q = F.P(...(front ? B : C)),
      r = F.P(...(front ? C : B));
    tri(out, 'masonry', p, q, r, color);
    if (lod > 1)
      tri(
        out,
        'masonry',
        F.P(...A, -depth),
        F.P(...(front ? C : B), -depth),
        F.P(...(front ? B : C), -depth),
        shade,
      );
  }
  holes.forEach((ring, index) => {
    const arch = arches[index];
    for (let j = 0; j < ring.length; j++) {
      const a = ring[j],
        b = ring[(j + 1) % ring.length];
      quad4(out, 'ashlar', F.P(...a), F.P(...a, -depth), F.P(...b, -depth), F.P(...b), shade);
    }
    if (arch.closed) {
      const inside = [arch.u, (arch.base + arch.spring) * 0.5];
      for (let j = 0; j < ring.length; j++) {
        tri(
          out,
          'wood',
          F.P(...ring[(j + 1) % ring.length], -depth - 0.03),
          F.P(...ring[j], -depth - 0.03),
          F.P(...inside, -depth - 0.03),
          darkWood,
        );
      }
    }
    if (lod === 0 || arch.trim === false) return;
    const arc = ring.slice(1, -1);
    const outward = (point) => [
      arch.u + (point[0] - arch.u) * (1 + 0.16 / arch.width),
      arch.spring + (point[1] - arch.spring) * (1 + 0.09 / arch.rise),
    ];
    for (let j = 1; j < arc.length; j++) {
      quad4(
        out,
        'ashlar',
        F.P(...arc[j], 0.046),
        F.P(...arc[j - 1], 0.046),
        F.P(...outward(arc[j - 1]), 0.046),
        F.P(...outward(arc[j]), 0.046),
        pale,
      );
    }
  });
}

const arch = (u, base, spring, width, rise, closed = false, trim = true) => ({
  u,
  base,
  spring,
  width,
  rise,
  closed,
  trim,
});
function end(out, F, side, lod) {
  const mid = F.length * 0.5;
  wall(out, F, -1.36, floor, [arch(mid, 0.09, 1.67, 0.94, 0.49, true)], lod);
  wall(
    out,
    F,
    floor,
    eaves,
    [
      arch(mid - 1.72, 3.72, 6.34, 1.29, 0.64),
      arch(mid, 3.72, 6.45, 1.48, 0.74),
      arch(mid + 1.72, 3.72, 6.34, 1.29, 0.64),
      ...(lod === 0
        ? []
        : [mid - 0.46, mid, mid + 0.46].map((u) => arch(u, 7.98, 8.52, 0.32, 0.17, false, false))),
    ],
    lod,
  );
  for (const u of [mid - 1.0, mid + 1.0]) {
    const p = F.P(u, 0, 0.09);
    const radii =
      lod === 0
        ? [
            [3.7, 0.13],
            [6.37, 0.13],
          ]
        : [
            [3.67, 0.19],
            [3.87, 0.19],
            [3.93, 0.12],
            [6.18, 0.12],
            [6.26, 0.2],
            [6.39, 0.2],
          ];
    lathe(
      out,
      'ashlar',
      [p[0], p[2]],
      radii.map(([y, r]) => [y, r, r]),
      lod > 1 ? 10 : 6,
      pale,
    );
  }
  fbox(out, 'ashlar', F, 0.16, F.length - 0.16, 3.47, 3.68, -0.14, 0.115, pale);
  const inner =
    side === 0
      ? face(west + 2.48, north + 0.25, west + 2.48, south - 0.25)
      : face(east - 2.48, south - 0.25, east - 2.48, north + 0.25);
  wall(
    out,
    inner,
    floor,
    8.62,
    lod === 0 ? [] : [arch(inner.length * 0.5, 3.68, 5.6, 1.16, 0.55, true, false)],
    lod,
    0.25,
    shade,
  );
}

function longWall(out, F, lod, northSide) {
  const length = F.length,
    middle = length * 0.5;
  const lower =
    lod === 0
      ? []
      : [
          arch(middle + 0.2, 0.09, 1.5, 0.86, 0.42, true),
          ...[1.22, 2.43, length - 1.22, length - 2.43].map((u) =>
            arch(u, 0.95, 1.46, 0.56, 0.28, false, false),
          ),
        ];
  wall(out, F, -1.36, floor, lower, lod);
  const openings = (
    lod === 0 ? [1.03, length - 1.03] : [1.03, 2.3, length - 1.03, length - 2.3]
  ).map((u) => arch(u, 4.19, 6.53, 0.78, 0.39));
  if (lod > 0) {
    openings.push(arch(middle + 0.235, 3.69, 5.83, 1.12, 0.56, true));
    for (const u of [5.04, length - 5.04]) openings.push(arch(u, 4.18, 5.83, 0.87, 0.43, true));
  }
  wall(out, F, floor, eaves, openings, lod);
  for (const u of [0.44, 3.12, 6.62, length - 6.62, length - 3.12, length - 0.44]) {
    fbox(out, 'ashlar', F, u - 0.18, u + 0.18, -0.75, 8.57, -0.03, 0.23, stone);
    if (lod > 0) {
      fbox(out, 'ashlar', F, u - 0.25, u + 0.25, 8.44, 8.76, 0.03, 0.3, pale);
      fbox(out, 'ashlar', F, u - 0.25, u + 0.25, -0.59, 0.2, -0.05, 0.34, stone);
    }
  }
  if (northSide || lod === 0) return;
  for (const u of [middle - 1.13, middle + 1.6])
    fbox(out, 'ashlar', F, u - 0.14, u + 0.14, 3.97, 7.41, -0.02, 0.18, pale);
}

function stairs(out, F, width, levels) {
  const step = F.length / levels.length;
  const top = levels.flatMap((height, index) => [
    [index * step, height],
    [(index + 1) * step, height],
  ]);
  const path = [[0, -0.27], [F.length, -0.27], ...top.toReversed()];
  const indices = ShapeUtils.triangulateShape(
    path.map(([u, y]) => new Vector2(u, y)),
    [],
  );
  for (const triangle of indices) {
    const [a, b, c] = triangle.map((i) => path[i]);
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(area) < 1e-7) continue;
    const f = area > 0 ? [a, b, c] : [a, c, b];
    tri(out, 'ashlar', ...f.map((p) => F.P(...p, width)), stone);
    tri(out, 'ashlar', ...f.toReversed().map((p) => F.P(...p, 0)), stone);
  }
  for (let i = 0; i < path.length; i++) {
    const a = path[i],
      b = path[(i + 1) % path.length];
    quad4(
      out,
      'ashlar',
      F.P(...a, 0),
      F.P(...b, 0),
      F.P(...b, width),
      F.P(...a, width),
      a[1] === b[1] ? pale : stone,
    );
  }
}

function entrance(out, lod) {
  const apron = face(-11.15, north - 2.44, 11.15, north - 2.44);
  // The apron extends south from its outer edge to the north wall.
  fbox(out, 'ground', apron, 0, apron.length, -0.38, 0.042, 0, north - (north - 2.44), stone);
  const porchWest = -2.47,
    porchEast = 1.95,
    porchNorth = -4.73,
    inWall = north;
  const front = face(porchEast, porchNorth, porchWest, porchNorth);
  wall(
    out,
    front,
    -0.68,
    7.35,
    [
      arch(front.length * 0.5, 0.1, 1.56, 0.95, 0.46, true),
      arch(front.length * 0.5, 3.68, 5.77, 1.09, 0.57, false),
    ],
    lod,
    0.25,
    stone,
  );
  const platform = face(porchWest, porchNorth, porchEast, porchNorth);
  fbox(out, 'ashlar', platform, 0, platform.length, 3.24, floor, 0, inWall - porchNorth, pale);
  const stairCount = lod === 0 ? 4 : 14,
    run = 5.62;
  for (const sign of [-1, 1]) {
    const edge = sign < 0 ? porchWest : porchEast;
    const f =
      sign < 0
        ? face(edge - run, porchNorth + 0.08, edge, porchNorth + 0.08)
        : face(edge, porchNorth + 0.08, edge + run, porchNorth + 0.08);
    const levels = Array.from(
      { length: stairCount },
      (_, j) => ((sign < 0 ? j + 1 : stairCount - j) * floor) / stairCount,
    );
    stairs(out, f, inWall - porchNorth - 0.08, levels);
    const sides =
      sign < 0
        ? face(porchWest, porchNorth, porchWest, inWall)
        : face(porchEast, inWall, porchEast, porchNorth);
    wall(
      out,
      sides,
      floor,
      7.18,
      [arch(sides.length * 0.52, 3.73, 5.67, 0.85, 0.43)],
      lod,
      0.24,
      stone,
    );
    if (sign < 0)
      tri(
        out,
        'masonry',
        sides.P(0, 7.18),
        sides.P(sides.length, 7.18),
        sides.P(sides.length, 7.73),
        stone,
      );
    else
      tri(out, 'masonry', sides.P(0, 7.18), sides.P(sides.length, 7.18), sides.P(0, 7.73), stone);
  }
  const porchRoof = [
    at(porchWest - 0.23, 7.29, porchNorth - 0.24),
    at(porchEast + 0.22, 7.29, porchNorth - 0.24),
    at(porchEast + 0.22, 7.91, inWall + 0.1),
    at(porchWest - 0.23, 7.91, inWall + 0.1),
  ];
  const roofRim = [porchRoof[0], porchRoof[3], porchRoof[2], porchRoof[1]];
  const under = roofRim.map(([x, y, z]) => [x, y - 0.16, z]);
  quad4(out, 'roof', ...roofRim, terra);
  quad4(out, 'roof', ...under.toReversed(), roofEdge);
  for (let j = 0; j < roofRim.length; j++) {
    const next = (j + 1) % roofRim.length;
    quad4(out, 'roof', roofRim[next], roofRim[j], under[j], under[next], terra);
  }
  fbox(
    out,
    'ashlar',
    southFace,
    southFace.length * 0.5 - 2.48,
    southFace.length * 0.5 + 1.96,
    -1.22,
    0.16,
    -0.13,
    1.99,
    stone,
  );
}

function roof(out, lod) {
  const width = south - north;
  gableRoof(out, 'roof', xz(west, 0), xz(east, 0), width, eaves, ridge, terra, {
    overhang: 0.24,
    endSlot: 'masonry',
    endColor: cream,
  });
  if (lod < 2) return;
  const bays = lod === 2 ? 45 : 62;
  for (let i = 0; i < bays; i++) {
    const u = west - 0.18 + ((east - west + 0.36) * (i + 0.5)) / bays;
    for (const side of [-1, 1])
      beam(
        out,
        'roof',
        at(u, eaves - 0.13, side * (width * 0.5 + 0.2)),
        at(u, ridge + 0.008, 0),
        0.063,
        0.077,
        i % 2 === 0 ? terra : roofEdge,
      );
  }
}

function build(out, lod) {
  end(out, westFace, 0, lod);
  end(out, eastFace, 1, lod);
  longWall(out, northFace, lod, true);
  longWall(out, southFace, lod, false);
  fbox(out, 'ground', southFace, 0, southFace.length, -1.45, -0.33, -5.96, 0, shade);
  fbox(out, 'ashlar', southFace, 0.06, southFace.length - 0.06, 3.33, floor, -5.96, 0, stone);
  entrance(out, lod);
  roof(out, lod);
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
