import { readFileSync } from 'node:fs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  closed,
  edge,
  face,
  mix,
  pairs,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
const { east, south } = site.axes;
const { plan, base } = site;
const plaster = 'plaster',
  stone = 'stone',
  roof = 'roof',
  wood = 'wood',
  glass = 'glass';
const c = palette({
  wall: 'dddbcc',
  outer: 'd4cfc0',
  shadow: 'b6ac96',
  wing: 'e1dace',
  plinth: 'b7ae9d',
  band: 'b8b6a5',
  line: 'c8c6b6',
  pale: 'e9e3d2',
  wash: 'd4cebb',
  sill: 'a7a190',
  reveal: 'a39b86',
  brick: 'ae7864',
  brickDark: '886350',
  tile: '9f765e',
  paleTile: 'a78670',
  darkTile: '826855',
  timber: '4a3f34',
  red: '925242',
  redLit: 'ad6850',
  redDark: '754436',
  glass: '4d5146',
  shine: '79796c',
  iron: '413e36',
});
export const surfaces = {
  plaster: surface('wall', 'plaster_lime', 0.94),
  stone: surface('trim', 'stone_sandstone_raw', 0.92),
  roof: surface('roof', 'tile_ceramic', 0.89),
  wood: surface('trim', 'wood_plain', 0.88),
  glass: surface('trim', 'metal_painted', 0.66, 0.11),
};

const up = [0, 1, 0],
  down = [0, -1, 0];
const mainEave = 6.73,
  returnEave = 4.85,
  additionEave = 3.84;
const [a, b, d, e, f, g, h, j, k, m] = plan;
const mainJoint = [m[0], mix(b[1], d[1], (m[0] - b[0]) / (d[0] - b[0]))];
const at = ([x, z], y) => [x, y, z];
const world = ([x, y, z]) => [x * east[0] + z * south[0], y, x * east[1] + z * south[1]];
const wall = (a, b) => edge(a, b, areaSign(plan));
const front = wall(d, e);
const along = (z) => d[1] - z;
const block = (out, slot, x, X, z, Z, y, Y, color) => box(out, slot, [x, y, z], [X, Y, Z], color);
const slab = (out, slot, w, l, r, y, Y, depth, color) =>
  face(
    out,
    slot,
    [w.p(l, y, depth), w.p(r, y, depth), w.p(r, Y, depth), w.p(l, Y, depth)],
    w.normal,
    color,
  );
const field = (l, r, y, Y) => [
  [l, y],
  [r, y],
  [r, Y],
  [l, Y],
];

function faceWithHoles(out, slot, w, ring, holes, color, depth = 0) {
  const verts = [...ring, ...holes.flat()];
  const starts = holes.map(
    (_, i) => ring.length + holes.slice(0, i).reduce((s, row) => s + row.length, 0),
  );
  const triangles = earcut(verts.flat(), starts);
  for (let i = 0; i < triangles.length; i += 3)
    face(
      out,
      slot,
      triangles.slice(i, i + 3).map((j) => w.p(...verts[j], depth)),
      w.normal,
      color,
    );
}

function arch(u, r, y, spring, h, n) {
  return [
    [u - r, y],
    [u + r, y],
    ...Array.from({ length: n + 1 }, (_, i) => {
      const t = (i * Math.PI) / n;
      return [u + r * Math.cos(t), spring + h * Math.sin(t)];
    }),
  ];
}

function door(out, w, lod, zone) {
  const { u, r, y, spring, h, opening } = zone;
  if (!lod) return faceWithHoles(out, wood, w, opening, [], c.red, -0.31);
  const depth = -0.36;
  faceWithHoles(out, wood, w, opening, [], c.red, depth);
  for (const [a, b] of pairs(closed(opening))) {
    const one = w.p(...a, 0),
      two = w.p(...b, 0),
      three = w.p(...b, depth),
      four = w.p(...a, depth);
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const toward = w.p(-dy, dx),
      origin = w.p(0, 0);
    face(
      out,
      stone,
      [one, two, three, four],
      toward.map((v, i) => v - origin[i]),
      c.reveal,
    );
  }
  const outer = arch(u, r + 0.23, y - 0.034, spring, h + 0.22, lod > 1 ? 14 : 8);
  faceWithHoles(out, stone, w, outer, [opening], c.sill, 0.024);
  if (lod === 3) {
    const edge = (t, extra) =>
      w.p(u + (r + extra) * Math.cos(t), spring + (h + extra) * Math.sin(t), 0.046);
    for (let i = 0; i < 14; i++) {
      const t = ((i + 0.045) * Math.PI) / 14,
        v = ((i + 0.955) * Math.PI) / 14;
      face(
        out,
        stone,
        [edge(t, 0.009), edge(v, 0.009), edge(v, 0.143), edge(t, 0.143)],
        w.normal,
        i % 4 ? c.sill : c.reveal,
      );
    }
    for (const side of [-1, 1]) {
      const xs = [u + side * (r + 0.012), u + side * (r + 0.14)];
      slab(out, stone, w, Math.min(...xs), Math.max(...xs), y + 0.038, spring, 0.048, c.sill);
    }
  }
  // The rails are raised wood on two recessed door leaves.
  slab(out, wood, w, u - 0.038, u + 0.038, y + 0.03, spring + h - 0.03, depth + 0.022, c.redDark);
  for (const Y of [y + 0.26, mix(y, spring, 0.42), spring - 0.16])
    slab(out, wood, w, u - r + 0.04, u + r - 0.04, Y, Y + 0.082, depth + 0.023, c.redLit);
  if (lod > 1) {
    for (const part of [-0.72, -0.36, 0.36, 0.72]) {
      const v = u + r * part;
      slab(out, wood, w, v, v + 0.023, y + 0.04, spring + h * 0.46, depth + 0.029, c.redDark);
    }
    for (const side of [-1, 1]) {
      const v = u + side * 0.14;
      slab(out, glass, w, v - 0.018, v + 0.018, y + 1.02, y + 1.19, depth + 0.053, c.iron);
    }
  }
}

function window(out, w, u, y, width, height, lod, { shutters = false, doorway = false } = {}) {
  const l = u - width * 0.5,
    r = u + width * 0.5,
    Y = y + height;
  slab(out, glass, w, l, r, y, Y, 0.054, c.glass);
  if (!lod) return;
  const slot = shutters ? wood : stone;
  const shade = shutters ? c.red : c.sill;
  for (const [a, b] of [
    [l - 0.108, l + 0.083],
    [r - 0.083, r + 0.108],
  ])
    slab(out, slot, w, a, b, y - 0.02, Y + 0.05, 0.084, shade);
  slab(out, slot, w, l - 0.14, r + 0.14, Y - 0.072, Y + 0.099, 0.085, shade);
  slab(out, stone, w, l - 0.18, r + 0.18, y - 0.084, y + 0.044, 0.125, c.reveal);
  const glazingFace = doorway ? c.shine : c.redDark;
  slab(out, wood, w, u - 0.042, u + 0.042, y + 0.03, Y - 0.056, 0.111, glazingFace);
  if (lod > 1) {
    for (const f of [0.34, 0.7]) {
      const m = mix(y, Y, f);
      slab(out, wood, w, l + 0.04, r - 0.04, m, m + 0.031, 0.101, c.redDark);
    }
    if (glazingFace === c.shine) {
      const shade = palette({ warm: '847974' }).warm;
      slab(out, glass, w, l + 0.14, u - 0.08, y + height * 0.5, Y - 0.13, 0.097, shade);
    }
  }
}

function flatPanel(out, w, u, y, Y, width, lod) {
  const l = u - width * 0.5,
    r = u + width * 0.5;
  slab(out, plaster, w, l, r, y, Y, 0.016, c.wash);
  slab(out, stone, w, l - 0.04, l + 0.055, y, Y, 0.029, c.line);
  slab(out, stone, w, r - 0.055, r + 0.04, y, Y, 0.029, c.line);
  if (lod > 1) {
    slab(out, stone, w, l - 0.07, r + 0.07, y, y + 0.091, 0.036, c.band);
    slab(out, stone, w, l - 0.07, r + 0.07, Y - 0.091, Y, 0.042, c.band);
  }
}

const doors = [
  { u: along(1.48), r: 1.71, y: 0.018, spring: 3.34, h: 0.84 },
  { u: along(-14.43), r: 1.36, y: 0.46, spring: 3.56, h: 0.64 },
];
function gardenFacade(out, lod) {
  const entries = doors.map(({ u, r, y, spring, h }) => ({
    u,
    r,
    y,
    spring,
    h,
    opening: arch(u, r, y, spring, h, lod > 1 ? 14 : 8),
  }));
  faceWithHoles(
    out,
    plaster,
    front,
    field(0, front.length, base, mainEave),
    entries.map((gate) => gate.opening),
    c.wall,
  );
  for (const entry of entries) door(out, front, lod, entry);
  for (const [z, y, wide, high] of [
    [21.2, 0.44, 1.23, 1.68],
    [15.65, 0.55, 1.36, 2.09],
    [9.55, 0.63, 1.42, 2.12],
    [-4.93, 0.89, 1.39, 2.06],
    [-9.81, 1.02, 1.26, 1.9],
    [-20.0, 1.19, 1.18, 1.81],
  ])
    window(out, front, along(z), y, wide, high, lod, { shutters: true, doorway: true });
  slab(out, stone, front, 0, front.length, mainEave - 0.43, mainEave - 0.2, 0.085, c.band);
  slab(out, plaster, front, 0, front.length, mainEave - 0.2, mainEave - 0.038, 0.043, c.pale);
  if (lod > 0) {
    for (const z of [23.98, 18.68, 12.67, 6.1, -1.73, -7.45, -12.33, -17.63, -22.15])
      flatPanel(out, front, along(z), 1.03, 5.46, 0.42, lod);
    for (const z of [24.73, 7.35, -2.7, -19.05])
      slab(out, plaster, front, along(z), along(z) + 0.16, -0.41, mainEave - 0.52, 0.013, c.pale);
    for (const z of [25.8, -23.75])
      slab(
        out,
        stone,
        front,
        Math.max(0, along(z) - 0.1),
        Math.min(front.length, along(z) + 0.42),
        base,
        mainEave - 0.25,
        0.075,
        c.line,
      );
  }
}

function side(out, w, tier, low, high, color, windows = []) {
  slab(out, plaster, w, 0, w.length, low, high, 0, color);
  if (tier > 0) slab(out, stone, w, 0, w.length, high - 0.25, high - 0.1, 0.047, c.line);
  for (const [u, y, width, height, shutters] of windows)
    window(out, w, u * w.length, y, width, height, tier, { shutters });
}

function shell(out, lod) {
  gardenFacade(out, lod);
  side(out, wall(mainJoint, d), lod, base, mainEave, c.wing, [
    [0.62, -0.85, 0.9, 1.36, false],
    [0.62, 2.68, 1.29, 1.81, true],
  ]);
  side(out, wall(e, f), lod, base, mainEave, c.wall, [[0.43, 0.72, 1.15, 1.42, false]]);
  side(out, wall(f, g), lod, base, mainEave, c.outer, [[0.58, 2.8, 1.08, 1.3, false]]);
  side(out, wall(g, h), lod, base, returnEave, c.outer);
  side(out, wall(h, j), lod, base, returnEave, c.wing, [
    [0.24, 0.55, 1.17, 1.32, false],
    [0.73, 0.46, 1.12, 1.42, false],
  ]);
  side(out, wall(j, k), lod, base, returnEave, c.wing);
  side(out, wall(k, m), lod, base, mainEave, c.outer, [[0.48, 0.54, 1.23, 1.77, false]]);
  side(out, wall(m, a), lod, base, additionEave, c.outer, [
    [0.25, 0.12, 0.92, 1.31, false],
    [0.7, 0.18, 1.09, 1.44, false],
  ]);
  side(out, wall(a, b), lod, base, additionEave, c.outer, [
    [0.22, -0.18, 0.92, 1.59, false],
    [0.65, -0.26, 0.9, 1.5, false],
  ]);
  side(out, wall(b, mainJoint), lod, base, additionEave, c.wing, [
    [0.17, -0.81, 0.85, 1.53, false],
    [0.46, -0.65, 0.89, 1.52, false],
    [0.75, -0.62, 1.02, 1.41, false],
  ]);
  side(out, wall(g, k), lod, returnEave, mainEave, c.wing);
  side(out, wall(m, mainJoint), lod, additionEave, mainEave, c.wing);
}

function hip(out, outline, eave, ridge, span, lod, colors, inset = 0.32) {
  const mid = outline.reduce(([x, z], [a, b]) => [x + a * 0.25, z + b * 0.25], [0, 0]);
  const corners = outline.map(([x, z]) => [
    x + (x > mid[0] ? inset : -inset),
    z + (z > mid[1] ? inset : -inset),
  ]);
  const rim = corners.map((p) => at(p, eave + 0.105));
  const [A, B, C, D] = rim;
  const [P, Q] = span.map(([x, z]) => [x, ridge, z]);
  for (const [i, points] of [
    [A, B, P],
    [B, C, Q, P],
    [C, D, Q],
    [D, A, P, Q],
  ].entries())
    face(out, roof, points, up, colors[i]);
  face(
    out,
    wood,
    corners.map((p) => at(p, eave - 0.015)),
    down,
    c.timber,
  );
  for (const [a, b] of pairs(closed(rim))) {
    const [x, , z] = a,
      [X, , Z] = b;
    face(out, stone, [[x, eave - 0.021, z], [X, eave - 0.021, Z], b, a], [Z - z, 0, x - X], c.sill);
  }
  if (lod > 0) beam(out, roof, P, Q, 0.17, 0.13, c.darkTile);
}

function roofs(out, lod) {
  hip(
    out,
    [mainJoint, d, e, f],
    mainEave,
    8.02,
    [
      [6.04, 22.73],
      [6.04, -21.8],
    ],
    lod,
    [c.paleTile, c.tile, c.paleTile, c.darkTile],
  );
  hip(
    out,
    [j, k, g, h],
    returnEave,
    6.37,
    [
      [0.22, -0.35],
      [-0.02, -15.81],
    ],
    lod,
    [c.tile, c.paleTile, c.tile, c.darkTile],
    0.29,
  );
  const corners = [b, mainJoint, m, a];
  const rim = corners.map(([x, z]) => [
    x + (x < -5 ? -0.32 : 0.22),
    additionEave + 0.1,
    z + (z > 20 ? 0.31 : -0.34),
  ]);
  const [A, B, C, D] = rim;
  const P = [0.9, 5.31, 19.92],
    Q = [-10.88, 5.31, 19.92];
  for (const [points, color] of [
    [[A, B, P, Q], c.paleTile],
    [[B, C, P], c.darkTile],
    [[C, D, Q, P], c.tile],
    [[D, A, Q], c.tile],
  ])
    face(out, roof, points, up, color);
  face(
    out,
    wood,
    rim.map(([x, , z]) => [x, additionEave - 0.015, z]),
    down,
    c.timber,
  );
  for (const [a, b] of pairs(closed(rim))) {
    const [x, , z] = a,
      [X, , Z] = b;
    face(
      out,
      stone,
      [[x, additionEave - 0.021, z], [X, additionEave - 0.021, Z], b, a],
      [Z - z, 0, x - X],
      c.sill,
    );
  }
  if (lod > 0) {
    beam(out, roof, P, Q, 0.15, 0.12, c.darkTile);
    for (const [x, z, y, w] of [
      [-8.58, 21.15, 5.04, 0.44],
      [5.77, -18.94, 7.86, 0.39],
      [5.98, 17.53, 7.85, 0.41],
    ]) {
      block(out, stone, x - w * 0.5, x + w * 0.5, z - 0.19, z + 0.19, y - 0.21, y + 0.56, c.sill);
      block(out, roof, x - w * 0.6, x + w * 0.6, z - 0.25, z + 0.25, y + 0.46, y + 0.59, c.brick);
    }
  }
  if (lod > 1) {
    for (const z of [-22.12, -11.05, 5.94, 14.41, 24.24]) {
      const x = site.front - 0.31;
      block(
        out,
        stone,
        x - 0.11,
        x + 0.11,
        z - 0.1,
        z + 0.1,
        mainEave + 0.01,
        mainEave + 0.36,
        c.band,
      );
      block(
        out,
        roof,
        x - 0.15,
        x + 0.15,
        z - 0.15,
        z + 0.15,
        mainEave + 0.3,
        mainEave + 0.42,
        c.brick,
      );
    }
  }
}

function build(out, lod) {
  const local = {
    addConvexPolygon: (slot, ref, p, n, uv, c) =>
      out.addConvexPolygon(slot, ref, p.map(world), world(n), uv, c),
    addQuad: (slot, ref, p, n, uv, c) => out.addQuad(slot, ref, p.map(world), world(n), uv, c),
    addTriangle: (slot, ref, p, n, uv, c) =>
      out.addTriangle(slot, ref, p.map(world), world(n), uv, c),
  };
  shell(local, lod);
  roofs(local, lod);
}

export const buildSkyline = outward((out) => build(out, 0), { grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
