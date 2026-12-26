/** The Bangkok National Museum on its mapped Front Palace building footprints. */
import { readFileSync } from 'node:fs';
import { MeshBufferBuilder } from '../../../../../../../../packages/worldgen/dist/kernel.mjs';
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  transform,
  triangle,
} from '../../../../../../../../packages/worldgen/scripts/heritage-tower-detail-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { darkTile, gabledRoof, gilding, oldTile, paleRoof, tile } from './front-palace-roofs.mjs';

const read = (name) => JSON.parse(readFileSync(new URL('../' + name, import.meta.url)));
const plan = read('plan-controls.json');
const map = read('map-frame.json');
const section = plan.section;
// Every hall stands on one level court at model height 0; "foot" is the lower end of all foundations,
// posts and stairs. No height comes from terrain-grid.json: that data holds a false hill.
const { level: ground, foot, wingFloor, pavilionFloor, highPavilion } = plan.ground;
const ref = 'palette:#ffffff';
const surfaces = {
  lime: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94, metallic: 0 },
  stone: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.91, metallic: 0 },
  tiles: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.84, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88, metallic: 0 },
  paving: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.95, metallic: 0 },
  gold: { slot: 'trim', localRef: ref, roughness: 0.74, metallic: 0 },
};
const tint = Object.fromEntries(
  Object.entries({
    lime: 'e6e1d6',
    shade: 'cfc8b9',
    pale: 'e3ded2',
    chalk: 'eeeade',
    ash: 'b4ad9e',
    soil: '958677',
    red: '793c30',
    deepRed: '623128',
    dark: '343630',
    glass: '5a5e56',
    wood: '6c4b39',
    goldShade: '9c7437',
    softGrey: 'b2ab9c',
    laterite: '6b4a3d',
    pane: '343d44',
    celadon: '4f7263',
    white: 'eef0ec',
    slate: '4a4644',
    houseRed: '8c594c',
    houseTrim: '6f3b31',
    frame: '7f8a94',
    frameDark: '59626a',
  }).map(([key, value]) => [key, rgb(value)]),
);

const lerp = (a, b, t) => a + (b - a) * t;
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [xx, zz] = ring[(i + 1) % ring.length];
    return sum + x * zz - xx * z;
  }, 0);
const outward = (ring) => (area(ring) < 0 ? ring : [...ring].reverse());
const midpoint = (a, b) => [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)];
const features = Object.fromEntries(map.features.map((f) => [f.id, outward(f.points)]));
const courtRings = map.features
  .filter((f) => f.role === 'phra-wiman-interior-court')
  .map((f) => f.points);
const mainId = Object.values(section).flatMap((s) => s.feature ?? []);
const modernHalls = new Set([
  'way/83608614',
  'way/234366081',
  'way/234366150',
  'way/494616843',
  'way/1191199542',
]);
const chariotHangar = 'way/364438989';
const openPavilions = new Set(['way/364438974', 'way/1157161863', 'way/1157161864']);
const bounds = (ring) => {
  const x = ring.map((p) => p[0]),
    z = ring.map((p) => p[1]);
  return { x0: Math.min(...x), x1: Math.max(...x), z0: Math.min(...z), z1: Math.max(...z) };
};

function triangulation(ring, holes = []) {
  const raw = new MeshBufferBuilder();
  if (
    !raw.addCap(
      'roof',
      ref,
      ring,
      holes,
      () => 0,
      [0, 1, 0],
      (p) => p,
      tile,
    )
  )
    throw Error('Front Palace native ring could not be triangulated');
  const { positions, indices } = raw.finalize();
  return Array.from(indices, (i) => [positions[i * 3], positions[i * 3 + 2]]);
}
// The audience hall and its small south wing, east of this line, have low walls of their own.
const rangeEnd = section.audienceHall.x[0];
features[section.phraWiman.feature] = features[section.phraWiman.feature].filter(
  ([x]) => x < rangeEnd + 0.5,
);
const parts = Object.fromEntries(
  Object.entries(features).map(([id, ring]) => [
    id,
    triangulation(ring, id === section.phraWiman.feature ? courtRings : []),
  ]),
);

function cap(out, slot, triangles, y, color) {
  for (let i = 0; i < triangles.length; i += 3) {
    const ring = triangles.slice(i, i + 3);
    if (Math.abs(area(ring)) > 1e-5)
      triangle(
        out,
        slot,
        ring.map(([x, z]) => [x, y, z]),
        color,
      );
  }
}
function distance([x, z], ring) {
  let nearest = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = ring[i],
      [c, d] = ring[(i + 1) % ring.length];
    const dx = c - a,
      dz = d - b;
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
    nearest = Math.min(nearest, Math.hypot(x - a - t * dx, z - b - t * dz));
  }
  return nearest;
}
function hippedRoof(out, id, ring, base, rise, color, lod, holes = []) {
  const coarse = parts[id];
  if (lod === 0) {
    cap(out, 'tiles', coarse, base, color);
    return;
  }
  const lift = ([x, z]) => [
    x,
    base + Math.min(rise, Math.min(...[ring, ...holes].map((r) => distance([x, z], r))) * 0.54),
    z,
  ];
  const fill = (a, b, c, steps) => {
    if (!steps) {
      triangle(out, 'tiles', [lift(a), lift(b), lift(c)], color);
      return;
    }
    const ab = midpoint(a, b),
      bc = midpoint(b, c),
      ca = midpoint(c, a);
    fill(a, ab, ca, steps - 1);
    fill(ab, b, bc, steps - 1);
    fill(ca, bc, c, steps - 1);
    fill(ab, bc, ca, steps - 1);
  };
  for (let i = 0; i < coarse.length; i += 3) {
    const [a, b, c] = coarse.slice(i, i + 3);
    if (Math.abs(area([a, b, c])) > 1e-5) fill(a, b, c, lod > 1 ? 2 : 1);
  }
}
function rect(out, slot, a, b, y0, y1, z, color) {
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

function eastFrontage(out, ring) {
  const edges = ring
    .map((a, i) => [a, ring[(i + 1) % ring.length]])
    .filter(([a, b]) => Math.abs(a[1] - b[1]) > 2.5)
    .sort(([a, b], [c, d]) => c[0] + d[0] - a[0] - b[0]);
  const [a, b] = edges[0];
  const [x, z] = midpoint(a, b);
  const angle = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  return {
    facade: transform(out, angle, [x + 0.09 * Math.sin(angle), 0, z + 0.09 * Math.cos(angle)]),
    x,
    z,
  };
}

/** A plain painted panel. */
const rect2 = (out, a, b, y0, y1, z, color) => rect(out, 'gold', a, b, y0, y1, z, color);

function opening(
  out,
  x,
  y,
  width,
  height,
  lod,
  { ornate = false, door = false, gilded = false } = {},
) {
  const a = x - width / 2,
    b = x + width / 2,
    top = y + height;
  const size = door ? 0.13 : 0.11;
  rect(out, 'stone', a - size, b + size, y - size, top + size, 0.022, tint.pale);
  rect(out, 'gold', a, b, y, top, 0.043, door ? tint.dark : tint.glass);
  if (lod < 2) return;
  const surround = ornate || gilded ? gilding : tint.wood;
  if (ornate) {
    const taper = width * 0.085;
    for (const sign of [-1, 1]) {
      const bottom = x + sign * width * 0.56,
        head = bottom - sign * taper;
      face(
        out,
        'gold',
        [
          [bottom - 0.11, y, 0.08],
          [bottom + 0.11, y, 0.08],
          [head + 0.08, top, 0.08],
          [head - 0.08, top, 0.08],
        ],
        surround,
      );
    }
    const crest = top + width * (door ? 0.48 : 0.35);
    triangle(
      out,
      'gold',
      [
        [x - width * 0.52, top, 0.08],
        [x + width * 0.52, top, 0.08],
        [x, crest, 0.08],
      ],
      gilding,
    );
    triangle(
      out,
      'gold',
      [
        [x - width * 0.31, top + 0.055, 0.089],
        [x + width * 0.31, top + 0.055, 0.089],
        [x, crest - width * 0.12, 0.089],
      ],
      tint.goldShade,
    );
  }
  const divisions = lod === 3 && !door ? 3 : 1;
  for (let i = 1; i <= divisions; i++) {
    const u = lerp(a, b, i / (divisions + 1));
    rect(out, 'wood', u - 0.031, u + 0.031, y, top, 0.055, surround);
  }
}

function shell(
  out,
  ring,
  bottom,
  floor,
  eaves,
  lod,
  {
    wooden = false,
    white = false,
    barred = false,
    bayCount = 0,
    ornate = false,
    noWindows = false,
    blank = () => false,
    sill,
    tall,
    plinth = tint.pale,
  } = {},
) {
  const wallSlot = wooden ? 'wood' : 'lime',
    wallColor = wooden ? tint.houseRed : white ? tint.white : tint.lime;
  ring.forEach((p, i) => {
    const [x, z] = p,
      [xx, zz] = ring[(i + 1) % ring.length];
    const length = Math.hypot(xx - x, zz - z);
    const facade = transform(out, -Math.atan2(zz - z, xx - x), [x, 0, z]);
    if (lod === 0) {
      rect(facade, wallSlot, 0, length, bottom, eaves, 0, wallColor);
      return;
    }
    if (floor - bottom > 0.035) rect(facade, 'stone', 0, length, bottom, floor, -0.015, plinth);
    rect(facade, wallSlot, 0, length, floor, eaves, 0, wallColor);
    if (lod > 1)
      rect(
        facade,
        wooden ? 'wood' : 'stone',
        0,
        length,
        eaves - (wooden ? 0.27 : 0.19),
        eaves,
        0.04,
        wooden ? tint.houseTrim : white ? tint.frame : tint.pale,
      );
    // An open platform has no wall for the skirting to stand on.
    if (lod > 1 && eaves - floor > 0.3)
      rect(
        facade,
        wallSlot,
        0,
        length,
        floor + 0.025,
        floor + 0.21,
        0.025,
        wooden ? tint.houseTrim : white ? tint.frame : tint.shade,
      );
    if (noWindows || blank(p, [xx, zz]) || length < 4 || (lod === 1 && i % 2 === 1 && !bayCount))
      return;
    const count =
      length > (barred ? 30 : 14) && bayCount > 0
        ? bayCount
        : Math.max(1, Math.round(length / (lod > 1 ? 4.2 : 5.8)));
    for (let j = 0; j < count; j++) {
      const s = ((j + 0.5) * length) / count;
      const width = Math.min(wooden ? 0.82 : 1.25, (length / count) * 0.42);
      const height = wooden ? 1.2 : Math.min((eaves - floor) * 0.48, 2.8);
      if (barred) barredWindow(facade, s, floor + 1.25, 1.6, 1.8, lod);
      else
        opening(facade, s, sill ?? floor + (eaves - floor) * 0.31, width, tall ?? height, lod, {
          ornate,
        });
    }
  });
}

const sides = [
  [0, 0, -1],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
];
/** One side of a square post. */
function upright(out, slot, [x, z], [nx, , nz], r, low, high, color) {
  const at = (u, y) => [x + nx * r + nz * u, y, z + nz * r - nx * u];
  face(out, slot, [at(-r, low), at(r, low), at(r, high), at(-r, high)], color);
}
function squaredPost(out, x, z, base, top, width, lod, wood = false) {
  const slot = wood ? 'wood' : 'lime',
    color = wood ? tint.deepRed : tint.chalk,
    r = width / 2;
  if (lod < 2) {
    for (const side of sides) upright(out, slot, [x, z], side, r, base, top, color);
    return;
  }
  box(out, slot, [x - r, base, z - r], [x + r, top, z + r], color);
  if (lod > 1 && !wood) {
    const s = r + 0.13;
    box(out, 'stone', [x - s, base, z - s], [x + s, base + 0.21, z + s], tint.ash);
    box(out, 'stone', [x - s, top - 0.2, z - s], [x + s, top - 0.035, z + s], tint.pale);
  }
}

/** A flight that leaves a floor edge at [x, z] and goes down along x or, when alongZ, along z. */
function stair(out, x, z, sign, floor, width, lod, alongZ = false) {
  if (floor - ground < 0.11) return;
  const steps = lod > 1 ? Math.round((floor - ground) / 0.27) + 1 : 2;
  for (let k = 0; k < steps; k++) {
    const tread = lod > 1 ? 0.32 : 0.5;
    const run = [k * tread - 0.1, (k + 1) * tread - 0.09].map((d) => (alongZ ? z : x) + sign * d);
    const [a, b] = [Math.min(...run), Math.max(...run)];
    const upper = lerp(floor, ground, k / steps);
    box(
      out,
      'paving',
      alongZ ? [x - width / 2, foot, a] : [a, foot, z - width / 2],
      alongZ ? [x + width / 2, upper, b] : [b, upper, z + width / 2],
      tint.ash,
    );
  }
}

/** A flat face of three or four corners, turned to look `toward` a direction. */
function plane(out, slot, points, toward, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const looks =
    toward[0] * (u[1] * v[2] - u[2] * v[1]) +
    toward[1] * (u[2] * v[0] - u[0] * v[2]) +
    toward[2] * (u[0] * v[1] - u[1] * v[0]);
  const ordered = looks < 0 ? [...points].reverse() : points;
  if (points.length === 4) face(out, slot, ordered, color);
  else triangle(out, slot, ordered, color);
}
const corners = ([x0, x1, z0, z1]) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const rectRing = (rect) => outward(corners(rect));
/** A lean-to roof round a rectangle, from its outer edge up to an inner one, with an edge board and, where a wall is named, an underside back to it. */
function skirt(
  out,
  outer,
  low,
  inner,
  high,
  lod,
  { board = 0.3, under, roofTile = tile, edge = tint.red } = {},
) {
  const [a, b, c] = [outer, inner, under ?? inner].map(corners);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const at = (ring, k, y) => [ring[k][0], y, ring[k][1]];
    plane(
      out,
      'tiles',
      [at(a, i, low), at(a, j, low), at(b, j, high), at(b, i, high)],
      [0, 1, 0],
      roofTile,
    );
    plane(
      out,
      'wood',
      [at(a, i, low - board), at(a, j, low - board), at(a, j, low), at(a, i, low)],
      sides[i],
      edge,
    );
    if (under && lod > 0)
      plane(
        out,
        'wood',
        [
          at(a, i, low - board),
          at(a, j, low - board),
          at(c, j, low - board),
          at(c, i, low - board),
        ],
        [0, -1, 0],
        edge,
      );
    // The pale mortar lines on the hips.
    if (lod > 1)
      beamPath(out, 'lime', [at(a, i, low + 0.03), at(b, i, high + 0.03)], 0.2, 0.14, tint.pale);
  }
}

/** A round or pointed head on two straight sides, filled with one color. */
function archPanel(out, x, half, y0, spring, top, z, color, pointed = false) {
  rect(out, 'gold', x - half, x + half, y0, spring, z, color);
  const count = 6;
  const point = (i) => {
    const t = i / count;
    return pointed
      ? [x + half * (1 - 2 * t), lerp(spring, top, 1 - Math.abs(1 - 2 * t) ** 1.6), z]
      : [x + half * Math.cos(Math.PI * t), spring + (top - spring) * Math.sin(Math.PI * t), z];
  };
  for (let i = 0; i < count; i++)
    triangle(out, 'gold', [[x, spring, z], point(i), point(i + 1)], color);
}

/** A dark window with pale bars, as in the white halls. */
function barredWindow(out, x, y, width, height, lod) {
  const [a, b, top] = [x - width / 2, x + width / 2, y + height];
  if (lod > 1) rect(out, 'stone', a - 0.12, b + 0.12, y - 0.12, top + 0.12, 0.022, tint.chalk);
  rect(out, 'gold', a, b, y, top, 0.043, tint.pane);
  if (lod < 2) return;
  const count = lod === 3 ? 4 : 2;
  for (let i = 1; i < count; i++) {
    const u = lerp(a, b, i / count),
      v = lerp(y, top, i / count);
    rect(out, 'lime', u - 0.035, u + 0.035, y, top, 0.06, tint.chalk);
    rect(out, 'lime', a, b, v - 0.035, v + 0.035, 0.075, tint.chalk);
  }
}

/**
 * Siwamokkhaphiman, the old throne hall toward the street: a low white hall under three lean-to roofs and a steep
 * gable, with an arched white portal in the middle of the front.
 */
function throneHall(out, spec, lod) {
  const footprint = features[spec.feature];
  const { x0, x1, z0, z1 } = bounds(footprint);
  const { floor, eaves, ridge } = spec;
  shell(out, footprint, foot, floor - 0.1, floor, lod, { noWindows: true });
  cap(out, 'paving', parts[spec.feature], floor + 0.013, tint.ash);
  const wall = [x0 + 0.35, x1 - 2, z0 + 0.35, z1 - 0.35];
  const z = (z0 + z1) / 2,
    front = wall[1];
  shell(out, rectRing(wall), floor, floor, eaves, lod, {
    barred: true,
    bayCount: spec.bays,
    blank: (a, b) => Math.min(a[0], b[0]) > front - 1,
  });
  const edge = [wall[0] - 0.8, wall[1] + 0.9, wall[2] - 0.85, wall[3] + 0.85];
  const inset = (d) => [edge[0] + d * 0.85, edge[1] - d * 0.85, edge[2] + d, edge[3] - d];
  const tiers =
    lod === 0
      ? [[0, 8.3, eaves, 8.9]]
      : [
          [0, 4, eaves, 5.9],
          [3.7, 6.9, 6.15, 7.55],
          [6.6, 8.3, 7.8, 8.9],
        ];
  for (const [i, [from, to, low, high]] of tiers.entries())
    skirt(out, inset(from), low, inset(to), high, lod, {
      board: i ? 0.42 : 0.28,
      under: i ? undefined : wall,
    });
  const top = inset(8);
  const half = (top[3] - top[2]) / 2;
  gabledRoof(
    out,
    {
      x0: top[0],
      x1: top[1],
      z,
      width: half * 2,
      eave: 8.95,
      rise: ridge - 8.95,
      flank: [
        [half, 8.95],
        [half * 0.5, 11.7],
      ],
      gilt: true,
      gableTint: tint.red,
    },
    lod,
  );
  // The portal: a tall white block with a lean-to at either side and its own small gable.
  const face0 = front + 1.75;
  box(out, 'lime', [front - 0.2, floor - 0.2, z - 2.8], [face0, 6.6, z + 2.8], tint.lime);
  gabledRoof(
    out,
    {
      x0: front - 6,
      x1: face0 + 0.55,
      z,
      width: 7,
      eave: 6.5,
      rise: 4.4,
      flank: [
        [3.5, 6.5],
        [1.8, 8.3],
      ],
      gilt: true,
      lattice: true,
      gableTint: tint.red,
    },
    lod,
  );
  if (lod === 0) return;
  const side0 = front + 1.25;
  for (const s of [-1, 1]) {
    box(
      out,
      'lime',
      [front - 0.2, floor - 0.2, Math.min(z + s * 2.7, z + s * 4.9)],
      [side0, eaves, Math.max(z + s * 2.7, z + s * 4.9)],
      tint.lime,
    );
    const [near, far, a, b] = [z + s * 2.75, z + s * 5.3, front - 1.4, side0 + 0.4];
    const [low, high] = [eaves - 0.1, 5.95];
    plane(
      out,
      'tiles',
      [
        [a, low, far],
        [b, low, far],
        [b, high, near],
        [a, high, near],
      ],
      [0, 1, 0],
      tile,
    );
    plane(
      out,
      'wood',
      [
        [b, low - 0.2, far],
        [b, low - 0.2, near],
        [b, high, near],
        [b, low, far],
      ],
      [1, 0, 0],
      tint.red,
    );
    plane(
      out,
      'wood',
      [
        [a, low - 0.2, far],
        [b, low - 0.2, far],
        [b, low, far],
        [a, low, far],
      ],
      [0, 0, s],
      tint.red,
    );
    plane(
      out,
      'wood',
      [
        [a, low - 0.2, far],
        [b, low - 0.2, far],
        [b, low - 0.2, near],
        [a, low - 0.2, near],
      ],
      [0, -1, 0],
      tint.red,
    );
  }
  const portal = transform(out, Math.PI / 2, [face0, 0, z]);
  const wings = transform(out, Math.PI / 2, [side0, 0, z]);
  const wide = transform(out, Math.PI / 2, [front, 0, z]);
  if (lod > 1) archPanel(portal, 0, 1.75, floor + 0.05, 3.85, 5.7, 0.03, tint.chalk);
  archPanel(portal, 0, 1.55, floor + 0.05, 3.85, 5.5, 0.05, tint.pane);
  if (lod > 1) {
    for (const u of [-1.15, -0.76, 0.76, 1.15])
      rect(portal, 'lime', u - 0.04, u + 0.04, floor + 0.05, 4.7, 0.07, tint.chalk);
    for (const u of [-0.38, 0, 0.38])
      rect(portal, 'lime', u - 0.035, u + 0.035, 3.85, 5.3, 0.07, tint.chalk);
    for (const y of [1.45, 2.25, 3.05])
      for (const s of [-1, 1])
        rect(
          portal,
          'lime',
          s > 0 ? 0.76 : -1.55,
          s > 0 ? 1.55 : -0.76,
          y - 0.035,
          y + 0.035,
          0.085,
          tint.chalk,
        );
    for (const y of [3.85, 4.5])
      rect(portal, 'lime', -1.45, 1.45, y - 0.05, y + 0.05, 0.085, tint.chalk);
    for (const s of [-1, 1])
      rect(portal, 'stone', s * 2.45 - 0.22, s * 2.45 + 0.22, floor, 6.3, 0.05, tint.chalk);
  }
  for (const s of [-1, 1]) {
    if (lod > 1) archPanel(wings, s * 3.75, 0.66, floor + 1.15, 3.05, 3.95, 0.03, tint.chalk, true);
    archPanel(wings, s * 3.75, 0.54, floor + 1.27, 3.05, 3.8, 0.05, tint.pane, true);
    if (lod > 1) {
      rect(wings, 'lime', s * 3.75 - 0.035, s * 3.75 + 0.035, floor + 1.27, 3.7, 0.07, tint.chalk);
      for (const y of [2.2, 2.65, 3.05])
        rect(wings, 'lime', s * 3.75 - 0.5, s * 3.75 + 0.5, y - 0.03, y + 0.03, 0.085, tint.chalk);
    }
    for (const at of [6.5, 9.05, 11.6]) barredWindow(wide, s * at, floor + 1.25, 1.6, 1.8, lod);
  }
  stair(out, x1 - 0.05, z, 1, floor, 3.4, lod);
}

/** A square pillar that narrows upward, as round the chapel. */
function taperedPillar(out, x, z, low, high, r0, r1, seen) {
  for (const toward of seen) {
    const i = sides.indexOf(toward);
    const at = (k, y, r) => {
      const [u, v] = corners([-r, r, -r, r])[k % 4];
      return [x + u, y, z + v];
    };
    plane(
      out,
      'lime',
      [at(i, low, r0), at(i + 1, low, r0), at(i + 1, high, r1), at(i, high, r1)],
      toward,
      tint.chalk,
    );
  }
}

/** The Buddhaisawan Chapel: a high hall on a plinth inside a ring of white pillars that carry a lean-to roof. */
function chapel(out, spec, lod) {
  const { x0, x1, z0, z1 } = bounds(features[spec.feature]);
  const { floor, eaves, ridge } = spec;
  const z = (z0 + z1) / 2;
  const plinth = [x0 + 0.55, x1 - 0.55, z - 8, z + 8];
  const hall = [x0 + 4.3, x1 - 4.3, z - 7.3, z + 7.3];
  const wallTop = 9.9;
  box(out, 'stone', [plinth[0], foot, plinth[2]], [plinth[1], floor, plinth[3]], tint.pale);
  plane(
    out,
    'paving',
    corners(plinth).map(([x, zz]) => [x, floor + 0.013, zz]),
    [0, 1, 0],
    tint.ash,
  );
  if (lod > 1)
    box(
      out,
      'stone',
      [plinth[0] - 0.12, foot, plinth[2] - 0.16],
      [plinth[1] + 0.12, 0.32, plinth[3] + 0.16],
      tint.softGrey,
    );
  shell(out, rectRing(hall), floor, floor, wallTop, lod, {
    ornate: true,
    bayCount: spec.bays,
    sill: floor + 0.8,
    tall: 2.9,
    blank: (a, b) => Math.abs(a[0] - b[0]) < 1,
  });
  for (const [x, sign] of [
    [hall[0], -1],
    [hall[1], 1],
  ]) {
    if (lod === 0) break;
    const wall = transform(out, (sign * Math.PI) / 2, [x + sign * 0.02, 0, z]);
    opening(wall, 0, floor + 0.1, 2.1, 3.5, lod, { ornate: true, door: true });
    if (lod > 1)
      for (const s of [-1, 1])
        opening(wall, s * 4.3, floor + 0.12, 1.6, 3.1, lod, { ornate: true, door: true });
    stair(out, (x + (sign > 0 ? plinth[1] : plinth[0])) / 2, plinth[2], -1, floor, 1.9, lod, true);
    stair(out, (x + (sign > 0 ? plinth[1] : plinth[0])) / 2, plinth[3], 1, floor, 1.9, lod, true);
  }
  // Six pillars at either end and eleven along each side stand on the court itself.
  const across = Array.from({ length: 6 }, (_, i) => lerp(z0 + 0.62, z1 - 0.62, i / 5));
  const along = Array.from({ length: 9 }, (_, i) => lerp(x0 + 0.62, x1 - 0.62, (i + 1) / 10));
  const pillars = [
    ...[x0 + 0.62, x1 - 0.62].flatMap((x) => across.map((zz) => [x, zz])),
    ...along.flatMap((x) => [across[0], across[5]].map((zz) => [x, zz])),
  ];
  for (const [x, zz] of pillars) {
    // From afar only the outer side of each pillar is seen.
    const seen = sides.filter(
      ([nx, , nz]) => lod > 0 || nx * (x - (x0 + x1) / 2) > 19 || nz * (zz - z) > 9,
    );
    taperedPillar(out, x, zz, foot, eaves - 0.25, 0.52, 0.4, seen);
  }
  if (lod === 3)
    for (const [x, zz] of pillars) {
      const side =
        zz === across[0] ? [0, -1] : zz === across[5] ? [0, 1] : [Math.sign(x - (x0 + x1) / 2), 0];
      beamPath(
        out,
        'gold',
        [
          [x + side[0] * 0.44, eaves - 1.35, zz + side[1] * 0.44],
          [x + side[0] * 0.85, eaves - 0.35, zz + side[1] * 0.85],
        ],
        0.13,
        0.16,
        gilding,
      );
    }
  if (lod > 1)
    for (const x of [plinth[0] + 0.16, plinth[1] - 0.16])
      for (const i of [1, 2, 3]) {
        const [a, b] = [across[i] + 0.5, across[i + 1] - 0.5];
        box(out, 'stone', [x - 0.15, floor, a], [x + 0.15, floor + 0.72, b], tint.pale);
        const sign = Math.sign(x - (x0 + x1) / 2);
        plane(
          out,
          'gold',
          [
            [x + sign * 0.18, floor + 0.2, a + 0.2],
            [x + sign * 0.18, floor + 0.2, b - 0.2],
            [x + sign * 0.18, floor + 0.55, b - 0.2],
            [x + sign * 0.18, floor + 0.55, a + 0.2],
          ],
          [sign, 0, 0],
          tint.celadon,
        );
      }
  skirt(out, [x0 - 0.5, x1 + 0.5, z0 - 0.5, z1 + 0.5], eaves, hall, 9.35, lod, { under: hall });
  // Two short lower gables before the long one.
  const half = 8.15;
  const roof = (a, b, lift, extra) =>
    gabledRoof(
      out,
      {
        x0: a,
        x1: b,
        z,
        width: half * 2,
        eave: 9.85 + lift,
        rise: ridge - 9.85,
        flank: [
          [half, 9.85 + lift],
          [half * 0.52, 12.75 + lift],
        ],
        gilt: true,
        gableTint: tint.red,
        ...extra,
      },
      lod,
    );
  if (lod === 0) {
    roof(hall[0] - 0.75, hall[1] + 0.75, 0.2);
    return;
  }
  roof(hall[0] - 0.75, hall[0] + 4.2, 0, { bare: 1 });
  roof(hall[1] - 4.2, hall[1] + 0.75, 0, { bare: -1 });
  roof(hall[0] + 4.2, hall[1] - 4.2, 0.5, { relief: false });
}

/** The Red House: a timber house on a low laterite base, open along the whole north side behind posts and rails. */
function redHouse(out, lod) {
  const spec = section.redHouse;
  const { x0, x1, z0, z1 } = bounds(features[spec.feature]);
  const { floor, eaves, ridge } = spec;
  const body = [x0 + 0.15, x1 - 0.15, z0 + 0.3, z1 - 0.3];
  const room = [body[0], body[1], body[2] + 2.6, body[3]];
  box(out, 'stone', [body[0], foot, body[2]], [body[1], floor, body[3]], tint.laterite);
  plane(
    out,
    'wood',
    corners(body).map(([x, z]) => [x, floor + 0.013, z]),
    [0, 1, 0],
    tint.wood,
  );
  shell(out, rectRing(room), floor, floor, eaves, lod, {
    wooden: true,
    blank: (a, b) => Math.max(a[1], b[1]) < room[2] + 0.5,
  });
  const edge = [body[0] - 0.6, body[1] + 0.6, body[2] - 0.75, body[3] + 0.75];
  const inset = (d) => [edge[0] + d * 0.5, edge[1] - d * 0.5, edge[2] + d, edge[3] - d];
  const tiers =
    lod === 0
      ? [[0, 3, eaves, 6.35]]
      : [
          [0, 1.75, eaves, 4.85],
          [1.55, 3, 5.15, 6.35],
        ];
  for (const [i, [from, to, low, high]] of tiers.entries())
    skirt(out, inset(from), low, inset(to), high, lod, {
      board: i ? 0.46 : 0.24,
      under: i ? undefined : room,
      roofTile: oldTile,
    });
  const top = inset(2.8);
  const half = (top[3] - top[2]) / 2;
  gabledRoof(
    out,
    {
      x0: top[0],
      x1: top[1],
      z: (body[2] + body[3]) / 2,
      width: half * 2,
      eave: 6.4,
      rise: ridge - 6.4,
      flank: [
        [half, 6.4],
        [half * 0.52, 8.75],
      ],
      roofTile: oldTile,
      ridgeTint: tint.ash,
      horn: tint.houseTrim,
      gableTint: tint.houseRed,
    },
    lod,
  );
  // The verandah: end walls, nine posts, and rails in all bays but the two with a flight of steps.
  for (const x of [body[0] + 0.06, body[1] - 0.06])
    box(out, 'wood', [x - 0.06, floor, body[2]], [x + 0.06, eaves - 0.2, room[2]], tint.houseTrim);
  if (lod === 0) return;
  const inner = transform(out, Math.PI, [(body[0] + body[1]) / 2, 0, room[2]]);
  const span = body[1] - body[0];
  // The first and the last of the eight bays are narrower than the others.
  const narrow = 1.8;
  const post = (i) =>
    i === 0
      ? body[0] + 0.12
      : i === 8
        ? body[1] - 0.12
        : lerp(body[0] + narrow, body[1] - narrow, (i - 1) / 6);
  rect(inner, 'wood', -span / 2 + 0.1, span / 2 - 0.1, floor, eaves - 0.25, 0.02, tint.deepRed);
  for (const u of [-0.375, -0.19, 0, 0.19, 0.375])
    rect(
      inner,
      'gold',
      u * span - 0.5,
      u * span + 0.5,
      floor + 0.05,
      floor + 2.05,
      0.05,
      tint.dark,
    );
  const flights = [2, 5];
  for (let i = 0; i <= 8; i++) {
    const x = post(i);
    box(
      out,
      'wood',
      [x - 0.11, floor, body[2] + 0.02],
      [x + 0.11, eaves - 0.2, body[2] + 0.24],
      tint.houseTrim,
    );
    if (i === 8 || lod < 2 || flights.includes(i)) continue;
    const end = post(i + 1);
    for (const [low, high] of [
      [0.1, 0.19],
      [0.74, 0.84],
    ])
      box(
        out,
        'wood',
        [x + 0.1, floor + low, body[2] + 0.07],
        [end - 0.1, floor + high, body[2] + 0.19],
        tint.houseTrim,
      );
    const bars = lod === 3 ? 9 : 4;
    for (let k = 1; k < bars; k++) {
      const u = lerp(x + 0.1, end - 0.1, k / bars);
      box(
        out,
        'wood',
        [u - 0.035, floor + 0.18, body[2] + 0.1],
        [u + 0.035, floor + 0.75, body[2] + 0.17],
        tint.deepRed,
      );
    }
  }
  for (const i of flights) {
    const x = (post(i) + post(i + 1)) / 2;
    stair(out, x, body[2], -1, floor, 2.1, lod, true);
    if (lod > 1)
      for (const s of [-1, 1])
        box(
          out,
          'lime',
          [x + s * 1.2 - 0.14, foot, body[2] - 1.25],
          [x + s * 1.2 + 0.14, 0.62, body[2] - 0.02],
          tint.chalk,
        );
  }
}

/**
 * The hall of the royal chariots: two high white halls side by side with grey timber framing and pale roofs. The north
 * one stands forward between glazed aisles. Both have a tall dark door under a pointed window.
 */
function chariotHall(out, id, ring, lod) {
  const floor = wingFloor;
  shell(out, ring, foot, floor - 0.1, floor, lod, { noWindows: true });
  cap(out, 'paving', parts[id], floor + 0.013, tint.ash);
  const { x0, x1, z0, z1 } = bounds(ring);
  const back = x0 + 0.9,
    step = x0 + 22.4,
    front = x1 - 0.8;
  const lower = [back, step, z1 - 13.9, z1 - 0.3];
  const nave = [back, front, z1 - 24.9, z1 - 15.6];
  const walls = (rect, high) =>
    shell(out, rectRing(rect), floor, floor, high, lod, { noWindows: true, white: true });
  const roof = (rect, eave, ridge) =>
    gabledRoof(
      out,
      {
        x0: rect[0] - 0.5,
        x1: rect[1] + 0.7,
        z: (rect[2] + rect[3]) / 2,
        width: rect[3] - rect[2] + 1.3,
        eave: eave - 0.1,
        rise: ridge - eave,
        roofTile: paleRoof,
        ridgeTint: tint.slate,
        gableTint: tint.white,
        trimTint: tint.slate,
      },
      lod,
    );
  walls(lower, 9.7);
  roof(lower, 9.7, 15.4);
  walls(nave, 9.9);
  roof(nave, 9.9, 14.9);
  // Lean-to aisles: [x0, x1, outer z, inner z, eave].
  const aisles = [
    [step - 0.3, front - 0.35, nave[2] - 5.4, nave[2], 6.7],
    [step - 0.3, front - 0.35, nave[3] + 5.4, nave[3], 6.7],
    [back, step - 0.3, z0 + 0.4, nave[2], 5.6],
    [back, step - 0.3, nave[3] + 1.8, nave[3], 8.2],
  ];
  for (const [a, b, far, near, eave] of aisles) {
    walls([a, b, Math.min(far, near), Math.max(far, near)], eave);
    const s = Math.sign(far - near);
    const [u, v, w] = [a - 0.2, b + 0.5, far + s * 0.5];
    const high = 8.6;
    plane(
      out,
      'tiles',
      [
        [u, eave, w],
        [v, eave, w],
        [v, high, near],
        [u, high, near],
      ],
      [0, 1, 0],
      paleRoof,
    );
    if (lod > 0) {
      plane(
        out,
        'wood',
        [
          [u, eave - 0.22, w],
          [v, eave - 0.22, w],
          [v, eave, w],
          [u, eave, w],
        ],
        [0, 0, s],
        tint.slate,
      );
      plane(
        out,
        'wood',
        [
          [u, eave - 0.22, w],
          [v, eave - 0.22, w],
          [v, eave - 0.22, near],
          [u, eave - 0.22, near],
        ],
        [0, -1, 0],
        tint.slate,
      );
    }
    plane(
      out,
      'wood',
      [
        [v, eave - 0.22, w],
        [v, eave - 0.22, near],
        [v, high, near],
        [v, eave, w],
      ],
      [1, 0, 0],
      tint.white,
    );
    plane(
      out,
      'wood',
      [
        [u, eave - 0.22, w],
        [u, eave - 0.22, near],
        [u, high, near],
        [u, eave, w],
      ],
      [-1, 0, 0],
      tint.white,
    );
  }
  if (lod === 0) return;
  // One gable front: posts, rails and braces, the door and the pointed window above it.
  const gable = (rect, eave, ridge, door) => {
    const half = (rect[3] - rect[2]) / 2;
    const wall = transform(out, Math.PI / 2, [rect[1] + 0.03, 0, (rect[2] + rect[3]) / 2]);
    const upper = transform(out, Math.PI / 2, [rect[1] + 0.76, 0, (rect[2] + rect[3]) / 2]);
    rect2(wall, -door, door, floor, 6.6, 0.02, tint.dark);
    rect2(wall, -1.25, 1.25, 6.6, eave - 0.3, 0.02, tint.dark);
    triangle(
      upper,
      'gold',
      [
        [-1.25, eave - 0.2, 0.01],
        [1.25, eave - 0.2, 0.01],
        [0, ridge - 2.1, 0.01],
      ],
      tint.dark,
    );
    if (lod < 2) return;
    for (const u of [-half + 0.12, -door - 0.1, door + 0.1, half - 0.12])
      rect2(wall, u - 0.12, u + 0.12, floor, eave - 0.2, 0.05, tint.frame);
    for (const s of [-1, 1]) {
      rect2(wall, s > 0 ? 1.25 : -1.45, s > 0 ? 1.45 : -1.25, 6.6, eave - 0.2, 0.05, tint.frame);
      for (const y of [6.6, 7.9])
        rect2(wall, s > 0 ? 1.4 : -half, s > 0 ? half : -1.4, y - 0.1, y + 0.1, 0.06, tint.frame);
      beamPath(
        upper,
        'wood',
        [
          [s * 1.35, eave - 0.2, 0.02],
          [s * 0.05, ridge - 1.95, 0.02],
        ],
        0.05,
        0.2,
        tint.frame,
      );
      if (half > 3)
        beamPath(
          upper,
          'wood',
          [
            [s * (half - 1.6), eave, 0.02],
            [s * 1.6, eave + 1.7, 0.02],
          ],
          0.05,
          0.16,
          tint.frame,
        );
    }
    rect2(wall, -half, half, eave - 0.36, eave - 0.18, 0.06, tint.frame);
    for (const u of [-door / 2, 0, door / 2])
      rect2(wall, u - 0.06, u + 0.06, floor, 6.6, 0.04, tint.frameDark);
    for (const y of [2.4, 4.5, 6.4])
      rect2(wall, -door, door, y - 0.06, y + 0.06, 0.05, tint.frameDark);
  };
  gable(lower, 9.7, 15.4, 2.1);
  gable(nave, 9.9, 14.9, 2.6);
  // The aisles are glazed in tall bays between grey posts, toward the front and along the lawn.
  const glazed = (wall, a, b, low, high, bays) => {
    rect2(wall, a, b, low, high, 0.03, tint.pane);
    for (let i = 0; i <= bays; i++) {
      const u = lerp(a, b, i / bays);
      rect2(wall, u - 0.1, u + 0.1, floor, high + 0.3, 0.06, tint.frame);
    }
    if (lod > 1)
      for (const y of [low, (low + high) / 2, high - 0.9, high])
        rect2(wall, a, b, y - 0.06, y + 0.06, 0.075, tint.frame);
  };
  for (const [, b, far, near] of aisles.slice(0, 2)) {
    const wall = transform(out, Math.PI / 2, [b + 0.02, 0, (far + near) / 2]);
    rect2(wall, -1.5, 1.5, floor, 5.6, 0.02, tint.dark);
    for (const u of [-2.6, -1.6, 1.6, 2.6])
      rect2(wall, u - 0.1, u + 0.1, floor, 6.5, 0.05, tint.frame);
    for (const s of [-1, 1])
      rect2(wall, s > 0 ? 1.7 : -2.5, s > 0 ? 2.5 : -1.7, 1.3, 5.6, 0.03, tint.pane);
    if (lod > 1) rect2(wall, -2.6, 2.6, 5.6, 5.8, 0.06, tint.frame);
  }
  for (const [a, b, far, near] of aisles.slice(0, 2)) {
    const s = Math.sign(far - near);
    const wall = transform(out, s > 0 ? 0 : Math.PI, [(a + b) / 2, 0, far]);
    const w = (b - a) / 2;
    glazed(wall, -w + 0.2, w - 0.2, 1.4, 6.1, 5);
  }
  // High windows along the south side of the south hall.
  const lawn = transform(out, 0, [(lower[0] + lower[1]) / 2, 0, lower[3]]);
  const w = (lower[1] - lower[0]) / 2;
  glazed(lawn, -w + 0.2, w - 0.2, 6.4, 8.9, 6);
}

/**
 * Itsarawinitchai, the audience hall: low white walls under a lean-to roof along both sides, a steep main roof, and an
 * open porch of five square columns before three dark gilded doors. A small wing stands on its south side.
 */
function audienceHall(out, spec, lod) {
  const {
    floor,
    eaves,
    ridge,
    x: [x0, wallX, x1],
    z: [z0, z1],
    wing,
  } = spec;
  const z = (z0 + z1) / 2,
    half = (z1 - z0) / 2,
    upper = 6.35;
  const windows = { sill: floor + 0.75, tall: 2.05 };
  shell(out, rectRing([x0, wallX, z0, z1]), foot, floor, eaves, lod, {
    ...windows,
    blank: (a, b) => Math.abs(a[0] - b[0]) < 1,
  });
  // The front rises above the porch roof, up to the foot of the gable.
  for (const [x, sign] of [
    [wallX, 1],
    [x0, -1],
  ]) {
    const at = (w, y) => [x, y, z + w];
    plane(
      out,
      'lime',
      [at(-half, eaves), at(half, eaves), at(8.3, 5.85), at(-8.3, 5.85)],
      [sign, 0, 0],
      tint.lime,
    );
    plane(
      out,
      'lime',
      [at(-8.3, 5.85), at(8.3, 5.85), at(8.3, upper), at(-8.3, upper)],
      [sign, 0, 0],
      tint.lime,
    );
  }
  for (const s of [-1, 1]) {
    const strip = [
      [x0, 5.7, z + s * 8.2],
      [wallX, 5.7, z + s * 8.2],
      [wallX, upper, z + s * 8.2],
      [x0, upper, z + s * 8.2],
    ];
    plane(out, 'lime', strip, [0, 0, s], tint.lime);
    const [low, high, a, b] = [z + s * (half + 0.65), z + s * 8.2, x0, wallX + 0.35];
    const under = z + s * half,
      board = eaves - 0.25;
    plane(
      out,
      'tiles',
      [
        [a, eaves, low],
        [b, eaves, low],
        [b, 5.95, high],
        [a, 5.95, high],
      ],
      [0, 1, 0],
      tile,
    );
    plane(
      out,
      'wood',
      [
        [a, board, low],
        [b, board, low],
        [b, eaves, low],
        [a, eaves, low],
      ],
      [0, 0, s],
      tint.red,
    );
    plane(
      out,
      'wood',
      [
        [a, board, low],
        [b, board, low],
        [b, board, under],
        [a, board, under],
      ],
      [0, -1, 0],
      tint.red,
    );
    plane(
      out,
      'wood',
      [
        [b, board, low],
        [b, board, under],
        [b, 5.75, high],
        [b, 5.95, high],
      ],
      [1, 0, 0],
      tint.red,
    );
    plane(
      out,
      'wood',
      [
        [b, board, low],
        [b, 5.95, high],
        [b, eaves, low],
      ],
      [1, 0, 0],
      tint.red,
    );
    plane(
      out,
      'wood',
      [
        [wallX, board, under],
        [b, board, under],
        [b, 5.75, high],
        [wallX, 5.75, high],
      ],
      [0, -1, 0],
      tint.red,
    );
    if (lod > 1)
      beamPath(
        out,
        'gold',
        [
          [b, eaves + 0.06, low],
          [b, 6.02, high],
        ],
        0.16,
        0.16,
        gilding,
      );
  }
  gabledRoof(
    out,
    {
      x0: x0 - 13,
      x1: wallX + 0.9,
      z,
      width: 17.4,
      eave: upper,
      rise: ridge - upper,
      flank: [
        [8.7, upper],
        [4.6, 9.1],
      ],
      gilt: true,
      ridgeTint: tint.pale,
      gableTint: tint.red,
    },
    lod,
  );
  shell(out, rectRing(wing), foot, floor, eaves - 0.1, lod, {
    ...windows,
    blank: (a, b) => Math.max(a[1], b[1]) < z1 + 1,
  });
  gabledRoof(
    out,
    {
      x0: wing[0] - 0.4,
      x1: wing[1] + 0.6,
      z: (wing[2] + wing[3]) / 2,
      width: wing[3] - wing[2] + 1.2,
      eave: eaves - 0.1,
      rise: 3.9,
      gilt: true,
      gableTint: tint.red,
    },
    lod,
  );
  // The porch.
  box(out, 'stone', [wallX - 0.3, foot, z0 + 0.05], [x1, floor, z1 - 0.05], tint.pale);
  plane(
    out,
    'paving',
    corners([wallX, x1, z0 + 0.05, z1 - 0.05]).map(([x, zz]) => [x, floor + 0.013, zz]),
    [0, 1, 0],
    tint.ash,
  );
  const [low, high, board] = [eaves - 0.02, 5.4, 0.25];
  const [a, b, c, d] = [wallX, x1 + 0.45, z0 - 0.35, z1 + 0.35];
  plane(
    out,
    'tiles',
    [
      [b, low, c],
      [b, low, d],
      [a, high, d - 2.6],
      [a, high, c + 2.6],
    ],
    [0, 1, 0],
    tile,
  );
  for (const [zz, s] of [
    [c, -1],
    [d, 1],
  ]) {
    plane(
      out,
      'tiles',
      [
        [b, low, zz],
        [a, low, zz],
        [a, high, zz - s * 2.6],
      ],
      [0, 1, 0],
      tile,
    );
    plane(
      out,
      'wood',
      [
        [a, low - board, zz],
        [b, low - board, zz],
        [b, low, zz],
        [a, low, zz],
      ],
      [0, 0, s],
      tint.red,
    );
    if (lod > 1)
      beamPath(
        out,
        'lime',
        [
          [b, low + 0.04, zz],
          [a + 0.1, high + 0.04, zz - s * 2.6],
        ],
        0.24,
        0.16,
        tint.pale,
      );
  }
  plane(
    out,
    'wood',
    [
      [b, low - board, c],
      [b, low - board, d],
      [b, low, d],
      [b, low, c],
    ],
    [1, 0, 0],
    tint.red,
  );
  plane(
    out,
    'wood',
    [
      [a, low - board, c],
      [b, low - board, c],
      [b, low - board, d],
      [a, low - board, d],
    ],
    [0, -1, 0],
    tint.red,
  );
  if (lod === 0) return;
  const post = (i) => lerp(z0 + 0.5, z1 - 0.5, i / 4);
  for (let i = 0; i < 5; i++)
    squaredPost(out, x1 - 0.5, post(i), floor, low - board + 0.02, 0.78, Math.min(lod, 1));
  // Low rails with celadon tiles close the outer bays and the two ends.
  if (lod > 1)
    for (const s of [-1, 1]) {
      const [from, to] = s < 0 ? [post(0), post(1)] : [post(3), post(4)];
      box(
        out,
        'stone',
        [x1 - 0.65, floor, from + 0.38],
        [x1 - 0.35, floor + 0.62, to - 0.38],
        tint.chalk,
      );
      plane(
        out,
        'gold',
        [
          [x1 - 0.32, floor + 0.17, from + 0.7],
          [x1 - 0.32, floor + 0.17, to - 0.7],
          [x1 - 0.32, floor + 0.47, to - 0.7],
          [x1 - 0.32, floor + 0.47, from + 0.7],
        ],
        [1, 0, 0],
        tint.celadon,
      );
      const end = s < 0 ? post(0) : post(4);
      box(
        out,
        'stone',
        [wallX, floor, end - 0.15],
        [x1 - 0.88, floor + 0.62, end + 0.15],
        tint.chalk,
      );
    }
  const wall = transform(out, Math.PI / 2, [wallX + 0.02, 0, z]);
  opening(wall, 0, floor + 0.06, 1.7, 2.9, lod, { door: true, gilded: true });
  for (const s of [-1, 1])
    opening(wall, s * 4.3, floor + 0.06, 1.5, 2.9, lod, { door: true, gilded: true });
  if (lod > 1) for (const s of [-1, 0, 1]) barredWindow(wall, s * 3.8, 5.62, 1, 0.5, 2);
  stair(out, x1 - 0.05, z, 1, floor, 9.6, lod);
}

function phraWiman(out, lod) {
  const spec = section.phraWiman,
    ring = features[spec.feature];
  shell(out, ring, foot, spec.floor, spec.eaves, lod, {
    blank: (a, b) => Math.min(a[0], b[0]) > rangeEnd - 1,
  });
  hippedRoof(out, spec.feature, ring, spec.eaves, 1.53, tile, lod, courtRings);
  for (const court of courtRings) {
    shell(out, [...outward(court)].reverse(), spec.courtFloor - 0.1, spec.floor, spec.eaves, lod);
    cap(out, 'paving', triangulation(court), spec.courtFloor, tint.ash);
  }
  for (const [a, b, z, rise] of spec.residentialRidges)
    gabledRoof(
      out,
      {
        x0: a,
        x1: b,
        z,
        width: 12.15,
        eave: spec.eaves + 0.18,
        rise,
        steps: 2,
        gilt: true,
        gableTint: tint.red,
      },
      lod,
    );
  audienceHall(out, section.audienceHall, lod);
}

function pavilion(out, id, ring, lod) {
  const { x0, x1, z0, z1 } = bounds(ring),
    z = (z0 + z1) / 2;
  const floor = id === highPavilion.feature ? highPavilion.floor : pavilionFloor,
    eave = floor + 3.57;
  shell(out, ring, foot, floor - 0.07, floor, lod, { noWindows: true });
  cap(out, 'paving', parts[id], floor + 0.02, tint.ash);
  for (const [x, zz] of ring)
    squaredPost(
      out,
      lerp(x, (x0 + x1) / 2, 0.14),
      lerp(zz, z, 0.14),
      floor,
      eave - 0.07,
      0.37,
      lod,
    );
  gabledRoof(
    out,
    {
      x0: x0 - 0.3,
      x1: x1 + 0.3,
      z,
      width: z1 - z0 + 0.56,
      eave,
      rise: (z1 - z0) * 0.46,
      steps: 2,
      gilt: lod > 0,
      gableTint: tint.red,
    },
    lod,
  );
  if (lod > 0) stair(out, x1 - 0.1, z, 1, floor, 2.2, lod);
}

function museumWing(out, id, ring, lod) {
  const modern = modernHalls.has(id);
  const floor = wingFloor;
  const { x0, x1, z0, z1 } = bounds(ring);
  const large = Math.max(x1 - x0, z1 - z0) > 28;
  const residence = id === 'way/234366110';
  const eave = floor + (modern ? (large ? 6.1 : 4.2) : residence ? 7.1 : 4.7);
  shell(out, ring, foot, floor, eave, lod, { ornate: residence });
  hippedRoof(
    out,
    id,
    ring,
    eave,
    residence ? 4.2 : modern ? 2.5 : 3.2,
    modern ? tile : darkTile,
    lod,
  );
  if (residence && lod > 1) {
    const { facade, x, z } = eastFrontage(out, ring);
    opening(facade, 0, floor + 0.11, 2.53, 3.1, lod, { door: true, ornate: true });
    stair(out, x, z, 1, floor, 3.43, lod);
  }
}

function build(out, lod) {
  throneHall(out, section.throneHall, lod);
  chapel(out, section.chapel, lod);
  redHouse(out, lod);
  phraWiman(out, lod);
  for (const [id, ring] of Object.entries(features)) {
    if (
      mainId.includes(id) ||
      map.features.find((f) => f.id === id).role === 'phra-wiman-interior-court'
    )
      continue;
    if (openPavilions.has(id)) pavilion(out, id, ring, lod);
    else if (id === chariotHangar) chariotHall(out, id, ring, lod);
    else museumWing(out, id, ring, lod);
  }
}

export const museumSkyline = (out) => build(out, 0);
export const museumDistrict = (out) => build(out, 1);
export const museumStreet = (out) => build(out, 2);
export const museumCloseup = (out) => build(out, 3);

const camera = [105, 119, 161],
  lookAt = [-82, 5, -1];
const recipe = 'bangkok-national-museum-model.mjs';
export const museumModel = {
  id: plan.model,
  key: plan.model,
  title: plan.title,
  cell: plan.cell,
  wikidataId: plan.wikidataId,
  recipe,
  recipeDependencies: ['heritage-tower-detail-mesh.mjs'],
  surfaces,
  category: 'landmark',
  build: museumCloseup,
  quality: 'medium-fi-exterior',
  reviewStatus: 'review-in-qa.json',
  geographicStatus: 'active-geographic-preview',
  orientationPolicy: 'approximate-visualization',
  progressLedger: 'qualla-003.PROGRESS.md',
  brief:
    'Bangkok National Museum’s surviving Front Palace compounds on one level court, with stepped Thai roofs: the white throne hall Siwamokkhaphiman with its arched portal, the Buddhaisawan Chapel inside a ring of white pillars, the timber Red House behind its open verandah, the audience hall with its columned porch, the white half-timbered chariot halls, the connected Phra Wiman residences and later exhibition halls.',
  camera,
  lookAt,
  sunDirection: [32, 35, 24],
  portableGroundY: -0.18,
  mediumFiContext: { scale: 1, groundY: 0 },
  embeddedCanonicalGraphs: [
    'plaster_lime',
    'stone_limestone_raw',
    'tile_ceramic',
    'wood_plain',
    'stone_ashlar',
  ],
  qaCameras: [
    { name: 'siwamokkhaphiman-throne-hall', position: [46, 12, 9], lookAt: [6, 7, 37] },
    { name: 'buddhaisawan-royal-chapel', position: [13, 9.3, 18], lookAt: [-27, 6.5, 0.7] },
    { name: 'red-house-and-chapel', position: [-27, 5.2, 15.5], lookAt: [-46, 2.2, 30] },
    { name: 'audience-hall-front-and-pavilion', position: [-36, 7, -27], lookAt: [-57, 2.4, -8] },
    { name: 'chariot-halls', position: [-27, 4, -21], lookAt: [-66, 5.5, -45] },
    { name: 'phra-wiman-courts-and-ridges', position: [-82, 29, -39], lookAt: [-131, 8, 0] },
  ],
  qaLodCameras: ['skyline', 'district', 'street', 'closeup'].map((reviewLod) => ({
    name: 'front-palace-' + reviewLod,
    position: camera,
    lookAt,
    reviewLod,
  })),
  runtimeLodOverlay: {
    module: `content/worldgen/source/places/${plan.cell}/${plan.model}/models/${recipe}`,
    level: 'skyline',
    export: 'museumSkyline',
    errorMeters: 0.63,
    surfaces,
    authoredLevels: Object.fromEntries(
      [
        ['district', 'museumDistrict', 0.28],
        ['street', 'museumStreet', 0.11],
        ['closeup', 'museumCloseup', 0.042],
      ].map(([level, name, errorMeters]) => [level, { export: name, errorMeters, surfaces }]),
    ),
  },
  limitations: plan.limitations,
  sourceLicense:
    'Original geometry under repository license. Three CC0 original photos by Iudexvivorum inform architectural details. The forms, colors, floors and steps of the halls follow openly licensed photographs named in reference-rights/open-review.md. Native OpenStreetMap geometry under ODbL 1.0.',
};
