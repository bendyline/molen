import {
  areaSign,
  at,
  cap,
  closed,
  edge,
  face,
  pairs,
  palette,
  panel,
  planarMid,
  shell,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import {
  churchModel,
  crossAt,
  halfway,
  plinth,
} from '../../../../../../../../packages/worldgen/scripts/tytuvenai-ensemble-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const SHARP_CORNER = 0.45;
const c = palette({
  plaster: 'e5ddca',
  band: 'ece2cb',
  stone: 'ada493',
  brick: 'b77958',
  roof: 'ad664f',
  cap: '9e5d47',
  iron: '475044',
});

function innerWall([a, b], against) {
  const w = edge(a, b);
  const mid = halfway([a, b]),
    out = halfway(against);
  return w.normal[0] * (mid[0] - out[0]) + w.normal[2] * (mid[1] - out[1]) > 0 ? w : edge(a, b, -1);
}

function pier(out, w, low, high, bottom, top, width, color) {
  const q = (u, y, d) => w.p(u, y, d);
  const corners = [
    q(low, bottom, 0),
    q(high, bottom, 0),
    q(high, bottom, -width),
    q(low, bottom, -width),
  ];
  const tops = [q(low, top, 0), q(high, top, 0), q(high, top, -width), q(low, top, -width)];
  const toward = [w.normal[2], 0, -w.normal[0]];
  for (const [i, n] of [
    [0, w.normal],
    [1, toward],
    [2, w.normal.map((v) => -v)],
    [3, toward.map((v) => -v)],
  ]) {
    const j = (i + 1) % 4;
    face(out, 'plaster', [corners[i], corners[j], tops[j], tops[i]], n, color);
  }
}

/** A wall's face from `top` down into the ground, which falls up to a meter along the court. */
function footed(out, slot, w, low, high, top, floor, grade, depth, color) {
  const foot = (u) => {
    const [x, , z] = w.p(u, 0);
    return Math.min(floor - 0.26, grade([x, z]) - 0.5);
  };
  face(
    out,
    slot,
    [w.p(low, foot(low), depth), w.p(high, foot(high), depth), w.p(high, top, depth), w.p(low, top, depth)],
    w.normal,
    color,
  );
}

function bays(out, lod, w, count, floor, eave) {
  const step = w.length / count,
    spring = floor + 1.87,
    rise = 1.02;
  const width = step * 0.7,
    offsets = [4, 6, 8, 12][lod];
  const u0 = (i) => i * step;
  for (let i = 0; i < count; i++) {
    const mid = u0(i) + step / 2;
    const first = mid - width / 2;
    const end = mid + width / 2;
    if (lod > 0) pier(out, w, u0(i), first, floor, eave, 0.48, c.plaster);
    // Far off, one flat face stands for the two half piers between neighboring arches.
    else if (i === 0) panel(out, 'plaster', w, 0, first, floor, eave, 0, c.plaster);
    const q = (j) => {
      const t = (j * Math.PI) / offsets;
      return [mid - (Math.cos(t) * width) / 2, spring + Math.sin(t) * rise];
    };
    for (let j = 0; j < offsets; j++) {
      const [a, y] = q(j),
        [b, z] = q(j + 1);
      face(out, 'plaster', [w.p(a, y), w.p(b, z), w.p(b, eave), w.p(a, eave)], w.normal, c.plaster);
      if (lod > 0) {
        const inner = w.normal.map((v, k) => (k === 1 ? -1 : v * 0.15));
        face(
          out,
          'plaster',
          [w.p(a, y), w.p(a, y, -0.48), w.p(b, z, -0.48), w.p(b, z)],
          inner,
          c.plaster,
        );
        if (lod > 1)
          face(
            out,
            'plaster',
            [w.p(a, y, 0.05), w.p(b, z, 0.05), w.p(b, z + 0.125, 0.05), w.p(a, y + 0.125, 0.05)],
            w.normal,
            c.band,
          );
      }
    }
    if (lod > 0) pier(out, w, end, u0(i + 1), floor, eave, 0.48, c.plaster);
    else {
      const next = i + 1 < count ? u0(i + 1) + (step - width) / 2 : w.length;
      panel(out, 'plaster', w, end, next, floor, eave, 0, c.plaster);
    }
  }
  if (lod > 0) panel(out, 'plaster', w, 0, w.length, eave - 0.28, eave, 0.075, c.band);
}

function westGate(out, lod, w, floor, eave) {
  const u = w.length * 0.49;
  const radius = 1.28,
    spring = floor + 2.32,
    top = eave + 1.34;
  for (const [a, b] of [
    [u - 2.21, u - radius],
    [u + radius, u + 2.21],
  ])
    panel(out, 'plaster', w, a, b, floor + 0.03, eave + 0.23, 0.055, c.plaster);
  for (let i = 0; i < 6; i++) {
    const q = (j) => {
      const t = (j * Math.PI) / 6;
      return [u - Math.cos(t) * radius, spring + Math.sin(t) * 0.9];
    };
    const [a, y] = q(i),
      [b, z] = q(i + 1);
    face(
      out,
      'plaster',
      [w.p(a, y, 0.057), w.p(b, z, 0.057), w.p(b, eave + 0.23, 0.057), w.p(a, eave + 0.23, 0.057)],
      w.normal,
      c.plaster,
    );
  }
  face(
    out,
    'plaster',
    [w.p(u - 2.24, eave + 0.16, 0.075), w.p(u + 2.24, eave + 0.16, 0.075), w.p(u, top, 0.075)],
    w.normal,
    c.plaster,
  );
  panel(out, 'plaster', w, u - 2.24, u + 2.24, eave, eave + 0.21, 0.11, c.band);
  if (lod > 1)
    for (const x of [u - 1.95, u + 1.6])
      panel(out, 'plaster', w, x, x + 0.36, floor + 0.28, eave - 0.14, 0.17, c.band);
  crossAt(out, w.p(u, top - 0.05, 0.17), 0.76, 0.53, c.iron);
}

function run(out, lod, run, floor, eave, rise, grade) {
  const { inner, outer } = run;
  const [a, b] = inner,
    [c0, d] = outer;
  const m = halfway([a, c0]),
    n = halfway([b, d]);
  const w = innerWall(inner, outer);
  const outside = innerWall(outer, inner);
  face(
    out,
    'tile',
    [at(a, eave), at(b, eave), at(n, eave + rise), at(m, eave + rise)],
    [0, 1, 0],
    c.roof,
  );
  face(
    out,
    'tile',
    [at(m, eave + rise), at(n, eave + rise), at(d, eave), at(c0, eave)],
    [0, 1, 0],
    c.roof,
  );
  const lo = floor - 0.26;
  const western = run.name === 'west';
  const gate = outside.length * 0.49;
  const ranges = western
    ? [
        [0, gate - 1.28],
        [gate + 1.28, outside.length],
      ]
    : [[0, outside.length]];
  const inside = {
    normal: outside.normal.map((value) => -value),
    p: (u, y, d = 0) => outside.p(u, y, -d),
  };
  for (const [left, right] of ranges) {
    footed(out, 'brick', outside, left, right, eave, floor, grade, 0, c.brick);
    // Stop the inner face short of the sharp corner the south-east walls meet in.
    const end = run.name === 'east' && right === outside.length ? right - SHARP_CORNER : right;
    panel(out, 'plaster', inside, left, end, lo, eave, 0.24, c.plaster);
  }
  if (western) westGate(out, lod, outside, floor, eave);
  if (lod > 0) panel(out, 'plaster', outside, 0, outside.length, eave - 0.24, eave, 0.08, c.band);
  bays(out, lod, w, run.bays, floor, eave);
  footed(out, 'stone', w, 0, w.length, floor, floor, grade, 0, c.stone);
  cap(out, 'stone', [a, b, d, c0], floor + 0.012, c.stone);
}

/**
 * The gallery turns each corner of the court: a short bay with its own arch cuts the corner off, as
 * the inner outline is mapped, and the tiled roof runs round it from one wing's ridge to the next.
 * `walled` corners have no chapel outside them, so the brick wall goes round too.
 */
function corner(out, lod, { inner, outer, walled }, floor, eave, rise, grade) {
  const [a, b] = inner,
    [c0, d] = outer;
  const turn = Math.hypot(c0[0] - d[0], c0[1] - d[1]) > 0.01;
  const ridges = [halfway([a, c0]), halfway([b, d])].map((p) => at(p, eave + rise));
  for (const triangle of [
    [at(a, eave), at(b, eave), ridges[1]],
    [at(a, eave), ridges[1], ridges[0]],
    [at(c0, eave), ridges[0], ridges[1]],
    ...(turn ? [[at(c0, eave), ridges[1], at(d, eave)]] : []),
  ])
    face(out, 'tile', triangle, [0, 1, 0], c.roof);
  const w = innerWall(inner, turn ? outer : [c0, c0]);
  bays(out, lod, w, 1, floor, eave);
  footed(out, 'stone', w, 0, w.length, floor, floor, grade, 0, c.stone);
  cap(out, 'stone', turn ? [a, b, d, c0] : [a, b, c0], floor + 0.012, c.stone);
  if (!walled) return;
  const outside = innerWall(outer, inner);
  const inside = {
    normal: outside.normal.map((value) => -value),
    p: (u, y, depth = 0) => outside.p(u, y, -depth),
  };
  footed(out, 'brick', outside, 0, outside.length, eave, floor, grade, 0, c.brick);
  panel(out, 'plaster', inside, SHARP_CORNER, outside.length, floor - 0.26, eave, 0.24, c.plaster);
  if (lod > 0) panel(out, 'plaster', outside, 0, outside.length, eave - 0.24, eave, 0.08, c.band);
}

/**
 * The plan's wings and chapels with their corners brought together. The south wing's outer wall is
 * mapped 3 m north of the chapel at its west end, and two chapels stand on the wings' own corners.
 */
function ensemble({ runs, chapelettes }) {
  const [west, north, east, south] = ['west', 'north', 'east', 'south'].map((name) =>
    runs.find((r) => r.name === name),
  );
  const southWest = [-29.874, 33.38];
  const wings = {
    west: { ...west, outer: [west.outer[0], southWest] },
    north,
    east,
    south: { ...south, outer: [southWest, south.outer[1]] },
  };
  const join = (p, i, q, j, walled = false) => ({
    inner: [p.inner[i], q.inner[j]],
    outer: [p.outer[i], q.outer[j]],
    walled,
  });
  const [northEast, northWest, third] = chapelettes;
  return {
    runs: Object.values(wings),
    corners: [
      join(wings.west, 0, north, 0),
      join(north, 1, east, 0),
      join(east, 1, wings.south, 1, true),
      join(wings.south, 0, wings.west, 1),
    ],
    chapelettes: [
      [...northEast.slice(0, 4), north.outer[1], east.outer[0]],
      [north.outer[0], ...northWest.slice(1, 5), west.outer[0]],
      third,
    ],
  };
}

function cornerChapel(out, lod, outline, floor, eave, grade) {
  plinth(out, outline, floor, grade, c.stone);
  shell(out, outline, () => floor, eave, { wall: 'plaster', color: c.plaster });
  const center = planarMid(outline);
  for (const [a, b] of pairs(closed(outline))) {
    face(out, 'tile', [at(a, eave), at(b, eave), at(center, eave + 2.68)], [0, 1, 0], c.cap);
    if (lod > 1) {
      const wall = edge(a, b, areaSign(outline));
      panel(out, 'plaster', wall, 0, wall.length, eave - 0.19, eave, 0.045, c.band);
    }
  }
  crossAt(out, at(center, eave + 2.66), 0.6, 0.42, c.iron);
}

function draw(out, lod, dimensions, grade) {
  const { floor, wallHeight, roofRise } = dimensions;
  const { runs, corners, chapelettes } = ensemble(dimensions);
  const eave = floor + wallHeight;
  for (const r of runs) run(out, lod, r, floor, eave, roofRise, grade);
  for (const turn of corners) corner(out, lod, turn, floor, eave, roofRise, grade);
  for (const outline of chapelettes) cornerChapel(out, lod, outline, floor, eave, grade);
}

const asset = churchModel(
  import.meta.url,
  {
    slots: ['plaster', 'brick', 'stone', 'tile', 'metal'],
    scale: 0.82,
    yaw: -0.68,
    camera: [-83, 64, 73],
    lookAt: [0, 1.6, 0],
    sun: [-360, 465, 280],
    brief:
      'Four runs of pale inward-facing Baroque arches enclose the Tytuvėnai churchyard. Red clay tile roofs, the west portal and polygonal corner chapels carry the exterior silhouette.',
    views: [
      { name: 'tile-roofed-gallery-around-the-court', position: [29, 75, 34], lookAt: [0, 2, 0] },
      { name: 'open-arches-and-recessed-paving', position: [-3, 5, -3], lookAt: [-13, 2, -26] },
      { name: 'west-portal-and-corner-chapel', position: [-55, 8, 32], lookAt: [-27, 2.8, 11] },
    ],
  },
  outward(draw, { maxTriangles: [1000, 4000, 16000, 64000] }),
);
export const { model, skyline, district, street, closeup } = asset;
