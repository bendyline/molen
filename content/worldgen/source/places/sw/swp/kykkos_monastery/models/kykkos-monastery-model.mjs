/** Mapped Kykkos ranges, hillside belfry, domed basilica and two stone courts. */
import { readFileSync } from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import {
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { buildKykkosCourtyard } from './kykkos-courtyard.mjs';
import { hipRoof } from './kykkos-roofs.mjs';

const read = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url)));
const plan = read('plan-controls.json');
const map = read('map-frame.json');
const grade = read('terrain-grid.json');
const courts = read('courtyard-controls.json');
const section = plan.section;
const front = section.entranceFront;

const surfaces = {
  rubble: { slot: 'wall', graph: 'stone_drywall', roughness: 0.95, metallic: 0 },
  dress: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91, metallic: 0 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.86, metallic: 0 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.91, metallic: 0 },
  pave: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95, metallic: 0 },
  recess: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.83, metallic: 0 },
};
const tone = Object.fromEntries(
  Object.entries({
    rubble: 'b0a394',
    retaining: '928978',
    cream: 'e4d0ae',
    paleStone: 'c8b89e',
    cut: 'b7a487',
    tiles: 'cb865d',
    tileShade: 'a75d42',
    dusk: '534e43',
    glass: '676959',
    bronze: '68634f',
    floor: 'aca798',
    timber: '786149',
  }).map(([key, value]) => [key, rgb(value)]),
);

const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [xx, zz] = ring[(i + 1) % ring.length];
    return sum + x * zz - xx * z;
  }, 0);
const outward = (ring) => (area(ring) < 0 ? ring : [...ring].reverse());
const features = Object.fromEntries(
  map.features.map(({ role, points }) => [role, outward(points)]),
);
const envelope = features['main-monastery-envelope'];
const church = features['main-church'];
const campanile = features['western-bell-tower'];
const museum = features['museum-end-range'];
const courtRings = [courts.principal.points, courts.lower.points];
const ref = 'palette:#ffffff';
const average = (ring) =>
  ring.reduce(([x, z], [u, v]) => [x + u / ring.length, z + v / ring.length], [0, 0]);
const lerp = (a, b, t) => a + (b - a) * t;

/** Metres of plain wall below the visible foot, for terrain that lies lower than the bundle's field. */
const FOOTING = 4.7;

function relativeGround(x, z) {
  const u = (x - grade.origin[0]) / grade.stepMeters;
  const v = (z - grade.origin[1]) / grade.stepMeters;
  const a = Math.floor(u),
    b = Math.floor(v);
  const rows = grade.heightsMeters;
  return (
    lerp(
      lerp(rows[b][a], rows[b][a + 1], u - a),
      lerp(rows[b + 1][a], rows[b + 1][a + 1], u - a),
      v - b,
    ) - grade.modelDatumElevationMeters
  );
}

/** The ranges climb toward the museum end: the eaves rise evenly west of one line. */
const wingEaves = ([x]) =>
  section.wingEaves +
  Math.max(0, section.westernRiseStartsX - x) * section.westernRisePerMeter;
const upperEaves = () => courts.lower.eaves;

// The block round the lower court stands on higher ground and is taller than the ranges beside it:
// its walls rise above their roofs along three lines (upperBlock in courtyard-controls.json).
const block = courts.upperBlock;
const corner = ([x, z]) => {
  const i = envelope.findIndex((p) => Math.hypot(p[0] - x, p[1] - z) < 0.01);
  if (i < 0) throw Error(`The Kykkos outline has no corner at ${x}, ${z}`);
  return i;
};
/** Outline corners from one to another, in the order of the outline. */
const along = (from, to) => {
  const out = [];
  for (let i = corner(from); ; i = (i + 1) % envelope.length) {
    out.push(envelope[i]);
    if (i === corner(to)) return out;
  }
};
const inMuseum = (p) => museum.some((q) => q[0] === p[0] && q[1] === p[1]);
const [westNorth, westSouth] = block.westWall;
const onWestWall = (z) => [
  lerp(westNorth[0], westSouth[0], (z - westNorth[1]) / (westSouth[1] - westNorth[1])),
  z,
];
const northWest = onWestWall(block.northZ),
  southWest = onWestWall(block.southZ),
  southEast = [block.eastCorner[0], block.southZ];
const museumStart = museum.find((p) => p[0] > -71 && p[1] < 50),
  museumEndPoint = museum.find((p) => p[0] < -77 && p[1] < 50);

/** Outer walls with their eaves; an edge is cut where its eaves step or begin to climb. */
const outerWalls = envelope.flatMap((a, edge) => {
  const b = envelope[(edge + 1) % envelope.length];
  if (inMuseum(a) && inMuseum(b)) return [];
  if (edge === corner(westNorth))
    return [
      { a, b: northWest, edge, top: wingEaves },
      { a: northWest, b: southWest, edge, top: upperEaves },
      { a: southWest, b, edge, top: wingEaves },
    ];
  const upper = along(block.eastCorner, block.northEnd);
  if (upper.includes(a) && upper.includes(b)) return [{ a, b, edge, top: upperEaves }];
  const fold = section.westernRiseStartsX;
  if ((a[0] - fold) * (b[0] - fold) >= 0) return [{ a, b, edge, top: wingEaves }];
  const cut = [fold, lerp(a[1], b[1], (fold - a[0]) / (b[0] - a[0]))];
  return [
    { a, b: cut, edge, top: wingEaves },
    { a: cut, b, edge, top: wingEaves },
  ];
});
const outlineSamples = outerWalls.flatMap(({ a, b }) => {
  const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
  return Array.from({ length: count + 1 }, (_, i) => [
    lerp(a[0], b[0], i / count),
    lerp(a[1], b[1], i / count),
  ]);
});
/** Lowest ground along the outer walls within the width of a range, so that both walls go as deep. */
const lowGround = ([x, z]) =>
  Math.min(
    ...outlineSamples
      .filter(([u, v]) => Math.hypot(u - x, v - z) < 18)
      .map(([u, v]) => relativeGround(u, v)),
  );

function triangles(ring, holes) {
  const raw = new MeshBufferBuilder();
  const ok = raw.addCap(
    'roof',
    ref,
    ring,
    holes,
    () => 0,
    [0, 1, 0],
    (p) => p,
    tone.tiles,
  );
  if (!ok) throw Error('Kykkos roof and courtyard footprint could not be triangulated');
  const { positions, indices } = raw.finalize();
  return Array.from(indices, (i) => [positions[i * 3], positions[i * 3 + 2]]);
}

const wingRoofs = [
  [
    [
      ...along(museumStart, block.eastCorner),
      southEast,
      southWest,
      ...along(westSouth, museumEndPoint),
    ],
    courts.principal.points,
  ],
  [[...along(block.northEnd, westNorth), northWest]],
].flatMap((rings) =>
  hipRoof(rings, triangles, {
    eave: wingEaves,
    pitch: 0.43,
    fold: section.westernRiseStartsX,
  }),
);
wingRoofs.push(
  ...hipRoof(
    [
      [...along(block.eastCorner, block.northEnd), northWest, southWest, southEast],
      courts.lower.points,
    ],
    triangles,
    { eave: upperEaves, pitch: 0.43 },
  ),
);
// The church has a gabled nave along its north wall, crossed by lower gables under the drum.
const nave = section.church;
const naveStart = nave.northWall[0];
const naveAlong = (() => {
  const [[a, b], [c, d]] = nave.northWall;
  const length = Math.hypot(c - a, d - b);
  return [(c - a) / length, (d - b) / length];
})();
const naveAcross = [naveAlong[1], -naveAlong[0]];
const churchPoint = (u, v) => [
  naveStart[0] + naveAlong[0] * u + naveAcross[0] * v,
  naveStart[1] + naveAlong[1] * u + naveAcross[1] * v,
];
const fromNorthWall = ([x, z]) =>
  (x - naveStart[0]) * naveAcross[0] + (z - naveStart[1]) * naveAcross[1];
const churchTop = (p) => {
  const v = fromNorthWall(p),
    ridge = nave.ridgeFromNorthWall;
  const t = v < ridge ? v / ridge : (nave.depth - v) / (nave.depth - ridge);
  return lerp(section.churchEaves, nave.ridge, Math.max(0, t));
};
const churchWalls = church.flatMap((a, edge) => {
  const b = church[(edge + 1) % church.length];
  const u = fromNorthWall(a) - nave.ridgeFromNorthWall,
    v = fromNorthWall(b) - nave.ridgeFromNorthWall;
  if (u * v >= 0) return [{ a, b, edge, top: churchTop }];
  const cut = [lerp(a[0], b[0], u / (u - v)), lerp(a[1], b[1], u / (u - v))];
  return [
    { a, b: cut, edge, top: churchTop },
    { a: cut, b, edge, top: churchTop },
  ];
});
const churchRoof = [-1, 1].flatMap((side) => {
  const half = churchWalls
    .map(({ a }) => a)
    .filter((p) => (fromNorthWall(p) - nave.ridgeFromNorthWall) * side >= -1e-6);
  const flat = triangles(half, []);
  return Array.from({ length: flat.length / 3 }, (_, i) =>
    flat.slice(i * 3, i * 3 + 3).map((p) => [p[0], churchTop(p), p[1]]),
  );
});
const courtSlabs = courtRings.map((ring) => triangles(ring, []));

function roof(out, planes, tint) {
  for (const p of planes) triangle(out, 'tile', p, tint);
}

function rectangle(out, slot, a, b, y0, y1, z, color) {
  face(
    out,
    slot,
    [
      [a, y0, z],
      [b, y0, z],
      [b, y1, z],
      [a, y1, z],
    ],
    color,
  );
}

function glazedOpening(out, x, y, width, height, lod) {
  const a = x - width / 2,
    b = x + width / 2;
  rectangle(out, 'dress', a - 0.11, b + 0.11, y - 0.13, y + height + 0.11, 0.035, tone.cut);
  rectangle(out, 'recess', a, b, y, y + height, 0.07, tone.dusk);
  if (lod > 1) {
    rectangle(out, 'recess', a + 0.07, b - 0.07, y + 0.08, y + height - 0.08, 0.105, tone.glass);
    rectangle(out, 'timber', x - 0.038, x + 0.038, y + 0.06, y + height - 0.06, 0.14, tone.timber);
  }
}

/** One blind arch of the entrance front: a flat band with its two jambs, standing out of the wall. */
function blindArch(facade, x, { half, rise, crown, jambFoot }, lod) {
  const width = front.band,
    depth = lod > 1 ? front.relief : 0.06;
  const spring = crown - rise;
  const sides = [0, 6, 12, 16][lod];
  const at = (i, inset, z) => {
    const angle = Math.PI * (i / sides);
    return [
      x + Math.cos(angle) * (half - inset),
      spring + Math.sin(angle) * (rise - inset),
      z,
    ];
  };
  for (let i = 0; i < sides; i++) {
    const quadOf = (inset, z) => [at(i, inset, z), at(i + 1, inset, z)];
    const [p, q] = quadOf(0, depth),
      [u, v] = quadOf(width, depth);
    face(facade, 'dress', [u, p, q, v], tone.cream);
    if (lod < 2) continue;
    const [pp, qq] = quadOf(0, 0),
      [uu, vv] = quadOf(width, 0);
    face(facade, 'dress', [p, pp, qq, q], tone.cut);
    face(facade, 'dress', [uu, u, v, vv], tone.cut);
  }
  for (const sign of [-1, 1]) {
    const [a, b] = [x + sign * half, x + sign * (half - width)].sort((m, n) => m - n);
    const foot = jambFoot(a);
    if (lod > 1) box(facade, 'dress', [a, foot, 0], [b, spring, depth], tone.cream);
    else rectangle(facade, 'dress', a, b, foot, spring, depth, tone.cream);
  }
}

/** Arches and framed windows of the entrance front that lie on one piece of the wall. */
function entranceFront(facade, a, b, top, lod) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const place = (x) => ((x - a[0]) / (b[0] - a[0])) * length;
  const on = (s) => [lerp(a[0], b[0], s / length), lerp(a[1], b[1], s / length)];
  const inside = (x) => place(x) > 0 && place(x) < length;
  for (const { x, half, below, rise } of front.arches)
    if (inside(x)) {
      const crown = top(on(place(x))) - below;
      const jambFoot = (s) => relativeGround(...on(s)) - 0.5 - FOOTING;
      blindArch(facade, place(x), { half, rise, crown, jambFoot }, lod);
    }
  for (const [x, below] of front.windows)
    if (inside(x)) {
      const s = place(x),
        y = top(on(s)) - below;
      rectangle(facade, 'dress', s - 0.75, s + 0.75, y - 0.35, y + 1.7, 0.035, tone.cream);
      rectangle(facade, 'recess', s - 0.42, s + 0.42, y, y + 1.35, 0.07, tone.dusk);
      if (lod < 2) continue;
      rectangle(facade, 'recess', s - 0.35, s + 0.35, y + 0.08, y + 1.27, 0.105, tone.glass);
      rectangle(facade, 'dress', s - 0.04, s + 0.04, y + 0.06, y + 1.29, 0.14, tone.cream);
    }
}

function shell(out, walls, lod, { basilica = false } = {}) {
  const strip = ({ edge, a, b, top }) => {
    const [x, z] = a,
      [xx, zz] = b;
    const length = Math.hypot(xx - x, zz - z);
    const facade = transform(out, -Math.atan2(zz - z, xx - x), [x, 0, z]);
    const segments = Math.max(1, Math.ceil(length / [24, 12, 6.5, 6.5][lod]));
    const at = (f) => [lerp(x, xx, f), lerp(z, zz, f)];
    for (let j = 0; j < segments; j++) {
      const u = j / segments,
        v = (j + 1) / segments,
        p = at(u),
        q = at(v);
      const yp = top(p),
        yq = top(q);
      const base = ([gx, gz], y) => Math.min(y - 5.4, relativeGround(gx, gz) - 0.95);
      const foot0 = base(p, yp),
        foot1 = base(q, yq);
      // The footing goes on below the ledge: open terrain models differ by up to 4.2 m here.
      const deep = ([gx, gz], foot) =>
        (basilica ? foot : Math.min(foot, lowGround([gx, gz]) - 0.95)) - FOOTING;
      const floor0 = deep(p, foot0),
        floor1 = deep(q, foot1);
      const ledge0 = Math.min(yp - 3.45, foot0 + 2.8),
        ledge1 = Math.min(yq - 3.45, foot1 + 2.8);
      const x0 = u * length,
        x1 = v * length;
      if (lod === 0) {
        face(
          facade,
          'rubble',
          [
            [x0, floor0, 0],
            [x1, floor1, 0],
            [x1, yq, 0],
            [x0, yp, 0],
          ],
          tone.rubble,
        );
        continue;
      }
      face(
        facade,
        'rubble',
        [
          [x0, floor0, 0],
          [x1, floor1, 0],
          [x1, ledge1, 0],
          [x0, ledge0, 0],
        ],
        tone.retaining,
      );
      face(
        facade,
        basilica ? 'dress' : 'rubble',
        [
          [x0, ledge0, 0],
          [x1, ledge1, 0],
          [x1, yq, 0],
          [x0, yp, 0],
        ],
        basilica ? tone.paleStone : tone.rubble,
      );
      if (lod > 0)
        face(
          facade,
          'timber',
          [
            [x0, yp - 0.23, 0.045],
            [x1, yq - 0.23, 0.045],
            [x1, yq + 0.04, 0.045],
            [x0, yp + 0.04, 0.045],
          ],
          tone.timber,
        );
    }
    if (lod === 0 || length < 3.4) return;
    if (!basilica && Math.min(a[1], b[1]) > front.southOf) {
      entranceFront(facade, a, b, top, lod);
      return;
    }
    const count = Math.max(1, Math.round(length / (basilica ? 4.9 : 4.25)));
    for (let j = 0; j < count; j++) {
      const s = (j + 0.5) / count;
      const level = top(at(s));
      glazedOpening(
        facade,
        s * length,
        level - 2.9,
        basilica ? 0.75 : 0.98,
        basilica ? 1.77 : 1.34,
        lod,
      );
      if (!basilica && lod > 1 && j % 2 === 0 && level - relativeGround(...at(s)) > 5.3)
        glazedOpening(facade, s * length, level - 5.15, 0.85, 1.17, lod);
    }
    if (!basilica && lod > 1 && length > 13 && edge % 3 === 0) {
      for (const t of [0.12, 0.88]) {
        const h = relativeGround(...at(t));
        const w = t * length;
        if (h + 2.8 < top(at(t))) {
          box(facade, 'rubble', [w - 0.51, h - 0.5 - FOOTING, 0], [w + 0.51, h + 2.4, 0.54], tone.retaining);
        }
      }
    }
  };
  walls.forEach(strip);
}

/** The upper block's walls above the lower roofs. */
function stepWalls(out, lod) {
  for (const [a, b] of [
    [southWest, southEast],
    [southEast, block.eastCorner],
    [block.northEnd, northWest],
  ]) {
    const facade = transform(out, -Math.atan2(b[1] - a[1], b[0] - a[0]), [a[0], 0, a[1]]);
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const top = upperEaves();
    rectangle(facade, 'rubble', 0, length, section.wingEaves - 0.05, top, 0, tone.rubble);
    if (lod > 0) rectangle(facade, 'timber', 0, length, top - 0.23, top + 0.04, 0.045, tone.timber);
  }
}

function portal(out, half, start, spring, clearance, top, depth, lod) {
  if (lod === 0) {
    for (const sign of [-1, 1]) {
      const x = sign * (half + 0.23);
      box(out, 'dress', [x - 0.23, start, -depth / 2], [x + 0.23, top, depth / 2], tone.paleStone);
    }
    box(
      out,
      'dress',
      [-half, spring + clearance * 0.53, -depth / 2],
      [half, top, depth / 2],
      tone.cream,
    );
    return;
  }
  const sides = [4, 6, 12, 16][lod];
  const outer = half + 0.15;
  for (let side = 0; side < 2; side++) {
    const z = side ? -depth / 2 : depth / 2;
    const draw = (slot, list, color) => face(out, slot, side ? [...list].reverse() : list, color);
    for (let i = 0; i < sides; i++) {
      const a = (i / sides) * Math.PI,
        b = ((i + 1) / sides) * Math.PI;
      const p = [Math.cos(a) * half, spring + Math.sin(a) * clearance, z];
      const q = [Math.cos(b) * half, spring + Math.sin(b) * clearance, z];
      const pp = [Math.cos(a) * outer, spring + Math.sin(a) * (clearance + 0.16), z];
      const qq = [Math.cos(b) * outer, spring + Math.sin(b) * (clearance + 0.16), z];
      draw('dress', [q, p, pp, qq], tone.cream);
      draw('rubble', [qq, pp, [pp[0], top, z], [qq[0], top, z]], tone.rubble);
      if (!side && lod > 1)
        face(out, 'dress', [p, q, [q[0], q[1], -z], [p[0], p[1], -z]], tone.cut);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * (half + 0.23);
    box(out, 'dress', [x - 0.23, start, -depth / 2], [x + 0.23, top, depth / 2], tone.paleStone);
  }
}

function cross(out, x, y, z, h, pale) {
  if (h < 0.2) return;
  const slot = pale ? 'dress' : 'recess',
    tint = pale ? tone.cream : tone.dusk;
  const w = h * 0.11;
  box(out, slot, [x - w / 2, y, z - w / 2], [x + w / 2, y + h, z + w / 2], tint);
  box(
    out,
    slot,
    [x - h * 0.29, y + h * 0.69, z - w / 2],
    [x + h * 0.29, y + h * 0.69 + w, z + w / 2],
    tint,
  );
}

function cap(out, x, z, y, rx, rz, rise) {
  const ring = (h, u, v) =>
    [
      [-1, -1],
      [-1, 1],
      [1, 1],
      [1, -1],
    ].map(([a, b]) => [x + a * u, h, z + b * v]);
  loft(out, 'tile', [ring(y, rx, rz), ring(y + rise, rx * 0.2, rz * 0.48)], tone.tiles);
}

function suspendedBell(out, x, y, z, r, lod) {
  const sides = lod > 2 ? 12 : 8;
  loft(
    out,
    'recess',
    [
      radialRing(y, r, r, sides, [x, z]),
      radialRing(y + r * 0.33, r * 0.8, r * 0.8, sides, [x, z]),
      radialRing(y + r * 1.32, r * 0.47, r * 0.47, sides, [x, z]),
    ],
    tone.bronze,
  );
}

function westernBellTower(out, lod) {
  const center = average(campanile);
  const native = map.features.find(({ role }) => role === 'western-bell-tower').points;
  const angle = -Math.atan2(native[1][1] - native[0][1], native[1][0] - native[0][0]);
  const tower = transform(out, angle, [center[0], courts.campanile.base, center[1]]);
  box(tower, 'rubble', [-5.82, -1.4 - FOOTING, -3.44], [5.82, 5.83, 3.44], tone.rubble);
  box(tower, 'dress', [-5.91, 5.79, -3.5], [5.91, 6.08, 3.5], tone.cream);
  for (const x of [-3.5, 3.5]) {
    const opening = transform(tower, 0, [x, 0, 0]);
    portal(opening, 1.43, 6.08, 7.96, 1.17, 9.62, 2.25, lod);
    box(opening, 'rubble', [-1.95, 6.06, -3.25], [-1.48, 9.63, 3.25], tone.rubble);
    box(opening, 'rubble', [1.48, 6.06, -3.25], [1.95, 9.63, 3.25], tone.rubble);
    box(opening, 'dress', [-2.07, 9.62, -3.34], [2.07, 9.83, 3.34], tone.cream);
    cap(opening, 0, 0, 9.8, 2.22, 3.5, 0.94);
    if (lod > 0) {
      suspendedBell(opening, 0, 7.1, 0, 0.61, lod);
      cross(opening, 0, 10.74, 0, 1.38, false);
    }
  }
  portal(tower, 1.04, 6.08, 7.35, 1.14, 8.89, 1.58, lod);
  box(tower, 'dress', [-1.42, 8.85, -0.9], [1.42, 9.03, 0.9], tone.cream);
  if (lod > 0) {
    cross(tower, 0, 9, 0, 2.1, false);
    glazedOpening(transform(tower, 0, [0, 0, 3.44]), 0, 2.62, 0.79, 1.48, lod);
  }
}

function dome(out, x, z, base, radius, lod, slopes) {
  const sides = [6, 8, 16, 16][lod];
  const rings = (entries) =>
    entries.map(([y, r]) => radialRing(base + y, radius * r, radius * r, sides, [x, z]));
  loft(
    out,
    'dress',
    rings([
      [0, 1.02],
      [0.29, 1.04],
      [0.44, 0.91],
      [slopes.drum, 0.91],
      [slopes.drum + 0.18, 1.025],
    ]),
    tone.paleStone,
  );
  const y = slopes.drum + 0.18;
  loft(
    out,
    'tile',
    rings([
      [y, 1.04],
      [y + radius * 0.27, 0.93],
      [y + radius * 0.57, 0.7],
      [y + radius * 0.76, 0.35],
      [y + radius * 0.82, 0.07],
    ]),
    tone.tiles,
  );
  if (lod > 0) {
    cross(out, x, base + y + radius * 0.82, z, slopes.cross, true);
    for (let i = 0; lod > 1 && i < 8; i++) {
      const a = (i / 8 + 0.0625) * Math.PI * 2;
      const r = radius * 0.91 * Math.cos(Math.PI / sides);
      const sash = transform(out, a, [x + r * Math.sin(a), 0, z + r * Math.cos(a)]);
      glazedOpening(sash, 0, base + slopes.drum * 0.25, radius * 0.19, slopes.drum * 0.52, lod);
    }
  }
}

/** Eight-sided drum with small windows under an eight-sided tiled roof. */
function churchDrum(out, lod) {
  const { along, radius, foot, eaves, overhang, rise, cross: height } = nave.drum;
  const center = churchPoint(along, nave.ridgeFromNorthWall);
  const ring = (y, size) => radialRing(y, size, size, 8, center);
  loft(out, 'dress', [ring(foot, radius), ring(eaves + 0.2, radius)], tone.cream);
  const slope = rise / overhang;
  loft(
    out,
    'tile',
    [ring(eaves - 0.1, overhang), ring(eaves + 0.08, overhang), ring(eaves + rise, 0.08)],
    tone.tiles,
  );
  loft(out, 'timber', [ring(eaves + 0.1, radius - 0.05), ring(eaves - 0.1, overhang)], tone.timber);
  if (lod === 0) return;
  cross(out, center[0], eaves + rise - slope * 0.1, center[1], height, true);
  if (lod < 2) return;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const r = radius * Math.cos(Math.PI / 8);
    const side = transform(out, a, [center[0] + r * Math.sin(a), 0, center[1] + r * Math.cos(a)]);
    glazedOpening(side, 0, eaves - 1.75, 0.6, 1.15, lod);
  }
}

function crossGables(out, lod) {
  const { along, halfWidth, rise } = nave.crossGable;
  const eave = section.churchEaves;
  const ridge = nave.ridgeFromNorthWall;
  const reach = (h) => ((h - eave) / (nave.ridge - eave)) * ridge + 0.4;
  const low = eave + 0.02,
    high = eave + rise;
  const at = (u, v, y) => {
    const [x, z] = churchPoint(u, v);
    return [x, y, z];
  };
  const front = -0.06;
  const [a, b] = [along - halfWidth, along + halfWidth];
  triangle(
    out,
    'dress',
    [at(a, front, low), at(b, front, low), at(along, front, high)],
    tone.paleStone,
  );
  face(
    out,
    'tile',
    [at(b, front, low), at(b, 0.4, low), at(along, reach(high), high), at(along, front, high)],
    tone.tiles,
  );
  face(
    out,
    'tile',
    [at(along, front, high), at(along, reach(high), high), at(a, 0.4, low), at(a, front, low)],
    tone.tiles,
  );
  if (lod > 1) {
    const [x, z] = churchPoint(along, front);
    const gable = transform(out, -Math.atan2(naveAlong[1], naveAlong[0]), [x, 0, z]);
    glazedOpening(gable, 0, eave + 0.25, 0.6, 0.9, lod);
  }
}

/** Bell tower at the west end of the range between the two courts. */
function churchTower(out, lod) {
  const { center, foot, lift } = section.bellTower;
  const bell = transform(out, 0, [center[0], lift, center[1]]);
  box(bell, 'dress', [-2.25, foot - lift, -2.25], [2.25, 10.12, 2.25], tone.cream);
  box(bell, 'dress', [-2.75, 10.1, -2.75], [2.75, 10.48, 2.75], tone.paleStone);
  portal(bell, 1.56, 10.47, 12.62, 1.45, 14.66, 3.75, lod);
  box(bell, 'dress', [-2.11, 14.63, -2.12], [2.11, 14.93, 2.12], tone.cream);
  dome(bell, 0, 0, 14.89, 1.65, lod, { drum: 1.43, cross: 1.2 });
  if (lod === 0) return;
  suspendedBell(bell, 0, 11.57, 0, 0.64, lod);
  for (const s of [-1, 1]) {
    const [n, f] = [2.56 * s, 2.74 * s].sort((p, q) => p - q);
    box(bell, 'dress', [-2.74, 11.2, n], [2.74, 11.36, f], tone.cream);
    box(bell, 'dress', [n, 11.2, -2.55], [f, 11.36, 2.55], tone.cream);
    for (let i = 0; lod > 1 && i < 9; i++) {
      const w = lerp(-2.65, 2.65, i / 8);
      box(bell, 'dress', [w - 0.07, 10.47, n + 0.02], [w + 0.07, 11.21, f - 0.02], tone.cream);
      if (i % 8)
        box(bell, 'dress', [n + 0.02, 10.47, w - 0.07], [f - 0.02, 11.21, w + 0.07], tone.cream);
    }
  }
}

function basilica(out, lod) {
  shell(out, churchWalls, lod, { basilica: true });
  roof(out, churchRoof, tone.tiles);
  crossGables(out, lod);
  churchDrum(out, lod);
  churchTower(out, lod);
}

function museumEnd(out, lod) {
  const [x, z] = average(museum);
  const ring = (y, factor) => museum.map(([u, v]) => [lerp(x, u, factor), y, lerp(z, v, factor)]);
  const roofBase = 22.25;
  const footing = Math.min(...museum.map(([x, z]) => relativeGround(x, z))) - 0.6;
  loft(out, 'rubble', [ring(footing, 1), ring(courts.museum.floor, 1)], tone.retaining);
  loft(out, 'rubble', [ring(courts.museum.floor, 1), ring(roofBase, 1)], tone.rubble);
  loft(out, 'dress', [ring(roofBase - 0.27, 1.016), ring(roofBase, 1.016)], tone.cream);
  loft(out, 'tile', [ring(roofBase, 1.04), ring(roofBase + 3.8, 0.07)], tone.tileShade);
  if (lod === 0) return;
  for (let i = 0; i < museum.length; i++) {
    const [a, b] = museum[i],
      [c, d] = museum[(i + 1) % museum.length];
    const wall = transform(out, -Math.atan2(d - b, c - a), [(a + c) / 2, 0, (b + d) / 2]);
    for (const height of [courts.museum.floor + 2.5, roofBase - 3.6])
      glazedOpening(wall, 0, height, 1.26, 1.72, lod);
  }
}

function courtyard(out, key, lod) {
  const { points, floor, eaves, well, plainNorthOf } = courts[key];
  const flat = courtSlabs[key === 'principal' ? 0 : 1];
  for (let i = 0; i < flat.length; i += 3) {
    const p = flat.slice(i, i + 3);
    if (Math.abs(area(p)) > 1e-5)
      triangle(
        out,
        'pave',
        p.map(([x, z]) => [x, floor, z]),
        tone.floor,
      );
  }
  buildKykkosCourtyard(out, points, floor, eaves, lod, { well, plainNorthOf });
}

function build(out, lod) {
  shell(out, outerWalls, lod);
  stepWalls(out, lod);
  roof(out, wingRoofs, tone.tiles);
  courtyard(out, 'principal', lod);
  courtyard(out, 'lower', lod);
  basilica(out, lod);
  westernBellTower(out, lod);
  museumEnd(out, lod);
}

export const kykkosSkyline = (out) => build(out, 0);
export const kykkosDistrict = (out) => build(out, 1);
export const kykkosStreet = (out) => build(out, 2);
export const kykkosCloseup = (out) => build(out, 3);

const camera = [92, 66, 144];
const lookAt = [-12, 12, 19];
const recipe = 'kykkos-monastery-model.mjs';
export const kykkosModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs'],
  surfaces,
  category: 'landmark',
  build: kykkosCloseup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Kykkos Monastery in the Troodos mountains, with arcaded rubble-stone courts, clay-tile roofs, a domed basilica and the 1882 mountainside campanile.',
  camera,
  lookAt,
  sunDirection: [15, 28, 18],
  mediumFiContext: {
    scale: 1,
    groundY: 0,
    terrain: { descriptor: 'terrain-review.terrain.json', heightmap: 'terrain-review.height.png' },
  },
  embeddedCanonicalGraphs: [
    'stone_drywall',
    'stone_limestone_raw',
    'tile_ceramic',
    'wood_plain',
    'stone_ashlar',
  ],
  qaCameras: [
    { name: 'main-courtyard-arcades', position: [36, 5.2, 33.4], lookAt: [12, 5.6, 35.3] },
    { name: 'well-and-stone-galleries', position: [-10.6, 7.1, 24.23], lookAt: [-1.05, 7.6, 15.6] },
    { name: 'basilica-and-campanile', position: [1, 22, -64], lookAt: [-32, 16, -4] },
    { name: 'church-tower-and-both-courts', position: [4, 52, -72], lookAt: [-6, 8, 6] },
    { name: '1882-belfry', position: [-37, 34, -11], lookAt: [-62, 28.4, -6.8] },
    { name: 'entrance-front-blind-arches', position: [70, 13, 92], lookAt: [17, 6, 48] },
    { name: 'museum-end-and-hillside-wings', position: [-97, 28, 91], lookAt: [-53, 15, 43] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'monastery-hillside-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'kykkosSkyline',
    errorMeters: 0.68,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'kykkosDistrict', 0.29],
        ['street', 'kykkosStreet', 0.118],
        ['closeup', 'kykkosCloseup', 0.044],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under repository license. Three verified public-domain photographs by Olavfin informed the architecture; further openly licensed Commons photographs served as reference only. Native OpenStreetMap geometry under ODbL 1.0.',
};
