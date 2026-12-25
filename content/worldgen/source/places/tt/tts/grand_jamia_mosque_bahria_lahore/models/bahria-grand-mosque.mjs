/**
 * Grand Jamia Mosque, Bahria Town, Lahore: a round brick prayer hall under one great and twenty small
 * domes, four square minarets and an arcaded garden court with three gates.
 *
 * Plan and minaret places come from the open map, the height of the minarets and the size and number
 * of the domes are published, and everything else is measured on open photographs
 * (reference-rights/open-review.md). +Z runs from the hall into the garden, +X to the west. The hall,
 * its portals and the minarets are turned a few degrees against the garden, as the map draws them.
 */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { graph: 'stone_sandstone', slot: 'foundation', roughness: 0.92 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86 },
  brick: { graph: 'brick', slot: 'wall', roughness: 0.9 },
  tile: { graph: 'clay_fired', slot: 'roof', roughness: 0.84 },
  panel: { graph: 'tile_ceramic', slot: 'trim', roughness: 0.7 },
  trim: { graph: 'tile_glazed', slot: 'trim', roughness: 0.5 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.75, metallic: 0 },
};

const tau = 2 * Math.PI;
const color = {
  brick: rgb('b7694c'),
  shaft: rgb('b0634a'),
  dome: rgb('a4664c'),
  smallDome: rgb('9c5d47'),
  floor: rgb('b98a75'),
  steps: rgb('a65f4d'),
  roof: rgb('b5937c'),
  teal: rgb('3f7f7b'),
  blue: rgb('3c5a78'),
  slate: rgb('6d6a75'),
  green: rgb('8c9170'),
  lattice: rgb('a45a40'),
  darkTile: rgb('55645b'),
  louvre: rgb('4b3a33'),
  dark: rgb('3a2a24'),
  open: rgb('d9dcd8'),
};

/** The hall's own axes against the garden's, and the ground levels: plaza 0, garden and platform. */
const turn = (3.5 * Math.PI) / 180;
const garden = 1.6;
const foot = -4.4;
const wallTop = 17.3;
const blockTop = 21.2;
const springing = 27;
const hallRadius = 39.3;
const portalRadius = 41;
const maximumHeight = 50.292;

const at = (angle, r) => [r * Math.cos(angle), r * Math.sin(angle)];
/** A wall touching the circle of radius `r`, looking out along `angle`. */
const tangent = (angle, r) => facade(at(angle, r), [Math.sin(angle), -Math.cos(angle)]);

function face(out, slot, points, hint, tint) {
  const n = normalFor(...points.slice(0, 3));
  const list = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0 ? points : [...points].reverse();
  const normal = normalFor(...list.slice(0, 3));
  const flat = Math.abs(normal[1]) > 0.9;
  const along = Math.abs(normal[0]) > Math.abs(normal[2]) ? 2 : 0;
  const uv = list.map((p) => (flat ? [p[0], p[2]] : [p[along], p[1]]));
  if (list.length === 3) out.addTriangle(slot, 'palette:#ffffff', list, normal, uv, tint);
  else out.addQuad(slot, 'palette:#ffffff', list, normal, uv, tint);
}

/** A body of rotation between two angles; each ring [height, radius, slot, tint] names the band below. */
function turned(out, [x, z], rings, sides, from = 0, to = tau) {
  const point = (i, [y, r]) => {
    const angle = from + ((to - from) * i) / sides;
    return [x + Math.cos(angle) * r, y, z + Math.sin(angle) * r];
  };
  for (let i = 0; i < sides; i++) {
    const mid = from + ((to - from) * (i + 0.5)) / sides;
    for (let j = 1; j < rings.length; j++) {
      const [low, high] = [rings[j - 1], rings[j]];
      const corners = low[1] ? [point(i, low), point(i + 1, low)] : [point(i, low)];
      if (high[1]) corners.push(point(i + 1, high), point(i, high));
      else corners.push(point(i, high));
      const level = high[0] === low[0];
      const hint = level ? [0, high[1] < low[1] ? 1 : -1, 0] : [Math.cos(mid), 0, Math.sin(mid)];
      face(out, high[2] ?? 'brick', corners, hint, high[3] ?? color.brick);
    }
  }
}

function pane(out, F, u, y, width, height, d, tint = color.dark, slot = 'glass') {
  const [a, b] = [u - width / 2, u + width / 2];
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, y + height, d), F.P(a, y + height, d), tint);
}

/** The flat pointed arch of the building: a quick curve at the sides, then nearly straight. */
const bow = [
  [-1, 0],
  [-0.84, 0.44],
  [-0.46, 0.76],
  [0, 1],
  [0.46, 0.76],
  [0.84, 0.44],
  [1, 0],
];
const arch = ({ u, half, spring, apex }, plain) =>
  (plain ? [bow[0], bow[1], bow[3], bow[5], bow[6]] : bow).map(([a, b]) => [u + a * half, spring + b * (apex - spring)]);

/** The arch as a flat panel. */
function niche(out, F, opening, sill, d, tint = color.dark, plain = false, slot = 'glass') {
  const edge = [
    [opening.u - opening.half, sill],
    [opening.u + opening.half, sill],
    ...arch(opening, plain).reverse(),
  ];
  out.addConvexPolygon(
    slot,
    'palette:#ffffff',
    edge.map(([u, y]) => F.P(u, y, d)),
    [F.normal[0], 0, F.normal[1]],
    ([x, y, z]) => [x + z, y],
    tint,
  );
}

/** A wall with arches cut into it, each `depth` deep and dark behind, or open where `through` says so. */
function archedWall(out, F, u0, u1, y0, y1, openings, depth, tint = color.brick) {
  const strip = (a, b, low, high) => {
    if (b - a > 1e-3) quad4(out, 'brick', F.P(a, low, 0), F.P(b, low, 0), F.P(b, high, 0), F.P(a, high, 0), tint);
  };
  let from = u0;
  for (const opening of [...openings].sort((a, b) => a.u - b.u)) {
    const { u, half, spring, sill = y0, through } = opening;
    strip(from, u - half, y0, y1);
    if (sill > y0) strip(u - half, u + half, y0, sill);
    const edge = arch(opening, opening.plain);
    const reach = -(through ?? depth);
    const inside = (a, b) =>
      face(
        out,
        'brick',
        [F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], b[1], reach), F.P(a[0], a[1], reach)],
        [F.P(u, 0, 0)[0] - F.P((a[0] + b[0]) / 2, 0, 0)[0], (sill + spring) / 2 - (a[1] + b[1]) / 2, F.P(u, 0, 0)[2] - F.P((a[0] + b[0]) / 2, 0, 0)[2]],
        color.shaft,
      );
    inside([u - half, sill], [u - half, spring]);
    inside([u + half, sill], [u + half, spring]);
    for (let i = 1; i < edge.length; i++) {
      const [a, b] = [edge[i - 1], edge[i]];
      quad4(out, 'brick', F.P(a[0], a[1], 0), F.P(b[0], b[1], 0), F.P(b[0], y1, 0), F.P(a[0], y1, 0), tint);
      inside(a, b);
    }
    if (through === undefined) niche(out, F, opening, sill, reach, color.dark, opening.plain);
    from = u + half;
  }
  strip(from, u1, y0, y1);
}

function dome(out, center, base, r, height, neck, options) {
  const steps = options.fine ? 5 : options.near ? 2 : 1;
  const rings = [[base, r * 0.97]];
  if (options.fine) rings.push([neck - 0.75, r * 0.97, 'brick', color.smallDome], [neck - 0.75, r * 1.02], [neck - 0.3, r * 1.02, 'trim', color.blue], [neck - 0.3, r]);
  rings.push([neck, r, 'tile', color.smallDome]);
  for (let i = 1; i <= steps; i++) {
    const angle = (i * Math.PI) / 2 / steps;
    rings.push([neck + height * Math.sin(angle), i === steps ? 0 : r * Math.cos(angle), 'tile', color.smallDome]);
  }
  turned(out, center, rings, options.dome);
}

function hall(out, options) {
  const n = options.round;
  // Terrace wall, platform, wall, roof, the low block under the domes.
  turned(
    out,
    [0, 0],
    options.near
      ? [
          [foot, 47],
          [0.5, 47, 'stone', color.steps],
          [0.5, 43.4, 'stone', color.floor],
          [garden, 43.4, 'stone', color.steps],
          [garden, hallRadius, 'stone', color.floor],
          [wallTop, hallRadius],
          [wallTop, hallRadius - 0.7],
          [wallTop - 0.8, hallRadius - 0.7],
          [wallTop - 0.8, 26.5, 'roof', color.roof],
          [blockTop, 26.5],
          [blockTop, 15.4, 'roof', color.roof],
        ]
      : [
          [foot, 45],
          [garden, 45, 'stone', color.steps],
          [garden, hallRadius, 'stone', color.floor],
          [wallTop, hallRadius],
          [wallTop, 26.5, 'roof', color.roof],
          [blockTop, 26.5],
          [blockTop, 15.4, 'roof', color.roof],
        ],
    n,
    turn,
    turn + tau,
  );
  // The great dome: 12.1 m high, 15.2 m from its middle to its edge.
  const steps = options.fine ? 9 : options.near ? 4 : 2;
  const shell = Array.from({ length: steps }, (_, i) => {
    const angle = ((i + 1) * Math.PI) / 2 / steps;
    return [springing + 12.1 * Math.sin(angle), i === steps - 1 ? 0 : 15.2 * Math.cos(angle), 'tile', color.dome];
  });
  turned(
    out,
    [0, 0],
    [
      [blockTop, 15.4],
      ...(options.near
        ? [
            [23.6, 15.4],
            [24.3, 15.4, 'trim', color.blue],
            [25.2, 15.4, 'tile', color.dome],
            [26.5, 15.4, 'trim', color.darkTile],
          ]
        : []),
      [springing, 15.3, 'tile', color.dome],
      ...shell,
    ],
    options.fine ? 40 : options.near ? 20 : 10,
  );
  // Twenty domes in a ring, the four on the axes larger.
  for (let i = 0; i < 20; i++) {
    const center = at(turn + (i * tau) / 20, 21.4);
    if (i % 5 === 0) dome(out, center, blockTop, 3.65, 4, 23.6, options);
    else dome(out, center, blockTop, 2.85, 2.8, 22.3, options);
  }
  if (options.fine)
    for (let i = 0; i < 40; i++) pane(out, tangent(turn + ((i + 0.5) * tau) / 40, 26.5 * Math.cos(Math.PI / n)), 0, 18.9, 1.7, 1.1, 0.05, i % 3 ? color.green : color.dark, i % 3 ? 'panel' : 'glass');
}

/** Two rows of windows between the portals. */
function hallWindows(out, options) {
  const wall = hallRadius * Math.cos(Math.PI / options.round);
  const places = [];
  for (const quarter of [0, 3]) for (const off of [-37, -27, -15, -5, 5, 15, 27, 37]) places.push([quarter, off]);
  for (const quarter of [1, 2]) for (const off of [-33, 33]) places.push([quarter, off]);
  for (const [quarter, off] of places) {
    const F = tangent(turn + (quarter * Math.PI) / 2 + (off * Math.PI) / 180, wall);
    const plain = !options.fine;
    const low = { u: 0, half: 0.95, spring: 4.6, apex: 5.7 };
    const high = { u: 0, half: 0.65, spring: 9, apex: 9.8 };
    if (options.fine) {
      pane(out, F, 0, 1.9, 2.9, 4.7, 0.05, color.blue, 'trim');
      pane(out, F, 0, 1.9, 2.6, 4.55, 0.09, color.brick, 'brick');
      pane(out, F, 0, 9.4, 1.9, 1.2, 0.05, color.slate, 'panel');
      pane(out, F, 0, 11, 1.7, 1.7, 0.05, color.green, 'panel');
    }
    niche(out, F, low, 2.2, 0.13, color.dark, plain);
    niche(out, F, high, 7.9, 0.09, color.dark, plain);
  }
}

/** Four tall portals side by side: a deep arch, tiles round a small window, a door below. */
function portals(out, angle, options) {
  const step = (12.5 * Math.PI) / 180;
  const top = 14.4;
  const half = portalRadius * Math.tan(step / 2);
  const depth = 1.5;
  for (let i = 0; i < 4; i++) {
    const F = tangent(angle + (i - 1.5) * step, portalRadius);
    const opening = { u: 0, half: 3.35, spring: 8.5, apex: 11.4 };
    quad4(out, 'brick', F.P(-half, top, 0), F.P(half, top, 0), F.P(half * 0.94, top, -2.2), F.P(-half * 0.94, top, -2.2), color.shaft);
    if (!options.fine) {
      pane(out, F, 0, garden, 2 * half, top - garden, 0, color.brick, 'brick');
      niche(out, F, opening, garden, 0.08, color.dark, true);
      if (options.near) pane(out, F, 0, garden, 6.2, 5.6, 0.14, color.shaft, 'brick');
      if (options.near) pane(out, F, 0, garden, 2.3, 4, 0.2);
    } else {
      // The recess is drawn whole, and its back covered with tiles.
      archedWall(out, F, -half, half, garden, top, [{ ...opening, through: depth }], depth);
      const back = -depth;
      niche(out, F, opening, garden, back, color.brick, false, 'brick');
      for (const s of [-1, 1]) pane(out, F, s * 2.35, 7.5, 1.25, 2, back + 0.05, color.green, 'panel');
      niche(out, F, { u: 0, half: 1.6, spring: 9.4, apex: 10.7 }, 7.5, back + 0.05, color.lattice, false, 'panel');
      niche(out, F, { u: 0, half: 0.7, spring: 9, apex: 9.7 }, 7.9, back + 0.1);
      fbox(out, 'brick', F, -3.33, 3.33, garden, 7.3, back, -0.55, color.brick);
      pane(out, F, 0, 5.5, 3.1, 1, -0.5, color.slate, 'panel');
      pane(out, F, 0, 6.62, 3.1, 0.35, -0.5, color.green, 'panel');
      niche(out, F, { u: 0, half: 1.35, spring: 4.9, apex: 6 }, garden, -0.46, color.shaft, false, 'brick');
      niche(out, F, { u: 0, half: 1.1, spring: 4.6, apex: 5.6 }, garden, -0.42);
      for (const s of [-1, 1]) pane(out, F, s * 2.3, 2.1, 0.85, 1.5, -0.5, color.slate, 'panel');
    }
    if (i === 0 || i === 3) {
      const u = i === 0 ? half : -half;
      const low = F.P(u, garden, 0);
      const inner = F.P(u * 0.94, garden, -2.2);
      face(
        out,
        'brick',
        [low, inner, [inner[0], top, inner[2]], [low[0], top, low[2]]],
        [F.along[0] * u, 0, F.along[1] * u],
        color.brick,
      );
    }
  }
  if (!options.near) return;
  // Three small openings in the wall above.
  for (const off of [-4.4, 0, 4.4]) {
    const F = tangent(angle + (off * Math.PI) / 180, hallRadius * Math.cos(Math.PI / options.round));
    pane(out, F, 0, 14.75, 2.3, 1.9, 0.06, color.louvre);
    niche(out, F, { u: 0, half: 0.75, spring: 15.6, apex: 16.2 }, 14.95, 0.12, color.open, !options.fine);
  }
}

/** Broad stairs from the plaza up to the portals of the street side. */
function stairs(out, angle, options) {
  const count = options.fine ? 10 : 4;
  const spread = (27 * Math.PI) / 180;
  const bottom = -1.4;
  for (let i = 0; i < count; i++) {
    const high = garden - ((garden - bottom) * i) / count;
    const outer = 43.4 + (4.6 * (i + 1)) / count;
    turned(
      out,
      [0, 0],
      [
        [Math.max(foot, high - 1.5), outer],
        [high, outer, 'stone', color.steps],
        [high, outer - 4.7 / count, 'stone', color.floor],
      ],
      options.fine ? 12 : 8,
      angle - spread,
      angle + spread,
    );
  }
  // Planters divide the flight.
  for (const off of options.fine ? [-1, -0.42, 0.42, 1] : [-1, 1]) {
    const F = tangent(angle + off * spread, 48.4);
    fbox(out, 'brick', F, -0.6, 0.6, foot, -0.4, -2.4, 0, color.shaft);
    fbox(out, 'brick', F, -0.6, 0.6, foot, garden + 0.9, -5.2, -2.4, color.shaft);
  }
}

/** Square brick towers with a sunk, tiled middle in every face. */
function minaret(out, [x, z], options) {
  const along = [Math.cos(turn), Math.sin(turn)];
  const F = facade([x, z], along);
  const cube = (slot, half, y0, y1, tint, close) => fbox(out, slot, F, -half, half, y0, y1, -half, half, tint, { bottom: close });
  if (!options.near) {
    cube('brick', 3.3, foot, 40, color.shaft);
    cube('brick', 2.1, 40, 48.2, color.shaft);
    turned(out, [x, z], [[48.2, 1.7], [maximumHeight, 0, 'tile', color.smallDome]], 4);
    return;
  }
  cube('stone', 3.55, foot, garden, color.steps);
  cube('brick', options.fine ? 3 : 3.3, garden, 39.7, color.shaft);
  if (options.fine)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const [u0, u1] = a > 0 ? [1.4, 3.3] : [-3.3, -1.4];
        const [d0, d1] = b > 0 ? [1.4, 3.3] : [-3.3, -1.4];
        fbox(out, 'brick', F, u0, u1, garden, 40.3, d0, d1, color.shaft);
      }
  cube('glass', 2.6, 39.7, 42.1, color.louvre);
  cube('brick', 1.95, 42.1, 47.3, color.shaft);
  cube('trim', 1.8, 47.3, 48.2, color.teal);
  const steps = options.fine ? 4 : 2;
  turned(
    out,
    [x, z],
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = (i * Math.PI) / 2 / steps;
      return [48.2 + (maximumHeight - 48.2) * Math.sin(angle), i === steps ? 0 : 1.65 * Math.cos(angle), 'tile', color.smallDome];
    }),
    options.fine ? 12 : 6,
  );
  for (let side = 0; side < 4; side++) {
    const c = Math.cos(turn + (side * Math.PI) / 2);
    const s = Math.sin(turn + (side * Math.PI) / 2);
    const G = facade([x, z], [c, s]);
    const d = options.fine ? 3 : 3.3;
    pane(out, G, 0, 18.5, 2.3, 8, d + 0.05, color.darkTile, 'panel');
    pane(out, G, 0, 26.5, 2.3, 5.2, d + 0.05, color.lattice, 'panel');
    pane(out, G, 0, 33.2, 2.3, 5.5, d + 0.05, color.slate, 'panel');
    niche(out, G, { u: 0, half: 0.75, spring: 43.6, apex: 44.4 }, 42.4, 1.95 + 0.1, color.dark, !options.fine);
    if (!options.fine) continue;
    fbox(out, 'glass', G, -0.65, 0.65, 34.7, 36.9, d, d + 0.5, color.louvre, { bottom: true });
    pane(out, G, 0, 42.3, 2.2, 2.6, 1.95 + 0.05, color.teal, 'trim');
    pane(out, G, 0, 45.5, 2.1, 1.1, 1.95 + 0.05, color.darkTile, 'panel');
    pane(out, G, 0, 5.4, 2.1, 2.7, d + 0.05, color.blue, 'trim');
    pane(out, G, 0, 5.75, 1.4, 2, d + 0.1, color.darkTile, 'panel');
    niche(out, G, { u: 0, half: 0.75, spring: 3.6, apex: 4.5 }, garden, d + 0.05);
    for (const u of [-0.8, 0, 0.8]) pane(out, G, u, 16.7, 0.4, 0.5, d + 0.05);
    for (const u of [-2.4, -0.8, 0.8, 2.4]) pane(out, G, u, 39.8, 0.4, 2.2, 2.65, color.shaft, 'brick');
  }
}

/** Openings of an arcade between two ends, leaving out what stands within `skip`. */
function bays(from, to, skip = []) {
  const count = Math.round((to - from) / 3.95);
  const pitch = (to - from) / count;
  const list = [];
  for (let i = 0; i < count; i++) {
    const u = from + (i + 0.5) * pitch;
    if (skip.every(([a, b]) => u + 1.7 < a || u - 1.7 > b)) list.push(u);
  }
  return list;
}

const galleryTop = garden + 5.8;
/** One face of the galleries: arches, a dark lattice over each and a teal line round both. */
function gallery(out, F, from, to, options, { skip = [], passage, gap } = {}) {
  const list = bays(from, to, gap ? [gap] : skip);
  if (!options.fine) {
    if (options.near)
      for (const u of list) {
        niche(out, F, { u, half: 1.05, spring: garden + 2.35, apex: garden + 3.4 }, garden, 0.06, color.dark, true);
        pane(out, F, u, garden + 4.75, 3.3, 0.25, 0.06, color.teal, 'trim');
      }
    else pane(out, F, (from + to) / 2, garden + 0.2, to - from - 2, 3, 0.1, color.lattice, 'panel');
    return;
  }
  const openings = list.map((u) => ({ u, half: 0.98, spring: garden + 2.35, apex: garden + 3.35, plain: true }));
  if (passage) openings.push(passage);
  // No wall where a gate or the porch stands in front, or it would close the way through.
  for (const [a, b] of gap ? [[from, gap[0]], [gap[1], to]] : [[from, to]]) {
    const here = openings.filter((o) => o.u > a && o.u < b).map((o) => ({ ...o, sill: garden }));
    archedWall(out, F, a, b, garden - 2.2, galleryTop, here, 0.7);
  }
  for (const u of list) {
    pane(out, F, u, garden + 3.72, 2.5, 0.72, 0.05);
    pane(out, F, u, garden + 4.72, 3.3, 0.18, 0.05, color.teal, 'trim');
    for (const s of [-1, 1]) pane(out, F, u + s * 1.56, garden + 2.9, 0.18, 1.82, 0.05, color.teal, 'trim');
  }
}

/** A gate or porch front: three bays, the middle one open. */
function front(out, F, half, top, passage, tall, options) {
  const side = tall ? 4.4 : 4.35;
  const low = { half: tall ? 1.05 : 0.85, spring: garden + (tall ? 3.7 : 2.7), apex: garden + (tall ? 4.85 : 3.6) };
  const sides = [-side, side].map((u) => ({ ...low, u, sill: garden + (tall ? 0 : 0.5) }));
  const upper = { u: 0, half: passage.half, spring: passage.apex + (tall ? 1.3 : 0.9), apex: passage.apex + (tall ? 2 : 1.7) };
  if (!options.fine) {
    for (const o of [...sides, passage])
      if (options.near) niche(out, F, o, garden, 0.06, color.dark, true);
      else pane(out, F, o.u, garden, 1.9 * o.half, (o.spring + o.apex) / 2 - garden, 0.1);
    if (options.near) niche(out, F, upper, passage.apex + 0.35, 0.06, color.dark, true);
    return;
  }
  archedWall(out, F, -half, half, garden - 2.2, top, [...sides, { ...passage, sill: garden }], 0.9);
  niche(out, F, upper, passage.apex + 0.35, 0.05);
  for (const s of [-1, 1])
    if (tall) pane(out, F, s * side, garden + 5.3, 2.8, 2.5, 0.05);
    else pane(out, F, s * side, garden + 5, 2.3, 0.95, 0.05, color.louvre, 'panel');
}

const west = 27.5;
const east = -54.2;
const inner = { west: 15, east: -48.8, south: 67.2, north: 156.2 };
const outer = { south: 62, north: 161 };
const gateHalf = 6.65;
const gateTop = garden + 7.1;
const porch = { x: -2.5, half: 6.65, front: 67.7, back: 47, top: garden + 9 };
const gateOpening = { half: 1.15, spring: garden + 3.2, apex: garden + 4.2 };
const porchOpening = { half: 1.2, spring: garden + 4, apex: garden + 5.15 };
const gates = {
  north: { x: -16.8, z: 167.35 },
  east: { x: -60.6, z: 114.05 },
  west: { x: 28.05, z: 113.7 },
};

/** Walls round a block, with its flat roof a hand below the edge. */
function block(out, [x0, z0], [x1, z1], top, low = garden - 2.2) {
  abox(out, 'brick', [x0 + 0.02, low, z0 + 0.02], [x1 - 0.02, top - 0.02, z1 - 0.02], color.brick, { bottom: false });
  abox(out, 'roof', [x0 + 0.4, top - 0.02, z0 + 0.4], [x1 - 0.4, top + 0.08, z1 - 0.4], color.roof, { bottom: false });
}

/** Only roofs and what no arcade covers: a passage must stay free of solid blocks. */
function roofOver(out, [x0, z0], [x1, z1], top) {
  face(out, 'roof', [[x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1]], [0, 1, 0], color.roof);
}

function court(out, options) {
  const build = options.fine ? roofOver : block;
  // Galleries round the garden; the western one is two rooms deep.
  build(out, [east, outer.south], [inner.east, outer.north], galleryTop);
  build(out, [inner.west, outer.south], [west, outer.north], galleryTop);
  build(out, [inner.east, outer.south], [inner.west, inner.south], galleryTop);
  build(out, [inner.east, inner.north], [inner.west, outer.north], galleryTop);
  const S = facade([0, inner.south], [1, 0]);
  const N = facade([0, inner.north], [-1, 0]);
  const E = facade([inner.east, 0], [0, -1]);
  const W = facade([inner.west, 0], [0, 1]);
  const open = (gate, u, depth) => ({ skip: [[u - 1.7, u + 1.7]], passage: { ...gate, u, through: depth } });
  gallery(out, S, inner.east, inner.west, options, { gap: [porch.x - porch.half, porch.x + porch.half] });
  gallery(out, N, -inner.west, -inner.east, options, open(gateOpening, -gates.north.x, 0.7));
  gallery(out, E, -inner.north, -inner.south, options, open(gateOpening, -gates.east.z, 0.7));
  gallery(out, W, inner.south, inner.north, options, open(gateOpening, gates.west.z, 0.7));
  // Their outer faces.
  const around = (u) => [u - gateHalf, u + gateHalf];
  gallery(out, facade([0, outer.north], [1, 0]), east, west, options, { gap: around(gates.north.x) });
  gallery(out, facade([0, outer.south], [-1, 0]), -west, -east, options, { gap: [-16.8, 14.3] });
  gallery(out, facade([east, 0], [0, 1]), outer.south, outer.north, options, { gap: around(gates.east.z) });
  gallery(out, facade([west, 0], [0, -1]), -outer.north, -outer.south, options, { gap: around(-gates.west.z) });

  // Three gates, thirteen meters square, with a way through the middle.
  const fronts = {
    north: [[1, 0], outer.north, 'z'],
    east: [[0, 1], east, 'x'],
    west: [[0, -1], west, 'x'],
  };
  for (const [name, gate] of Object.entries(gates)) {
    const lo = [gate.x - gateHalf, gate.z - gateHalf];
    const hi = [gate.x + gateHalf, gate.z + gateHalf];
    build(out, lo, hi, gateTop);
    const [along] = fronts[name];
    const F = facade(
      name === 'north' ? [gate.x, hi[1]] : [name === 'west' ? hi[0] : lo[0], gate.z],
      along,
    );
    front(out, F, gateHalf, gateTop, { ...gateOpening, u: 0, through: 0.9 }, false, options);
    for (const s of [-1, 1]) {
      const middle = F.P(s * gateHalf, 0, -gateHalf);
      const G = facade([middle[0], middle[2]], [-F.normal[0] * s, -F.normal[1] * s]);
      front(out, G, gateHalf, gateTop, { ...gateOpening, u: 0 }, false, options);
    }
    if (!options.fine) continue;
    // Back wall over the gallery roof, and the vaulted way from front to garden.
    quad4(
      out,
      'brick',
      F.P(gateHalf, galleryTop, -2 * gateHalf),
      F.P(-gateHalf, galleryTop, -2 * gateHalf),
      F.P(-gateHalf, gateTop, -2 * gateHalf),
      F.P(gateHalf, gateTop, -2 * gateHalf),
      color.brick,
    );
    const last = name === 'north' ? hi[1] - inner.north : name === 'west' ? hi[0] - inner.west : inner.east - lo[0];
    way(out, F, gateOpening, 0.9, last - 0.7);
  }

  // The tall porch on the garden axis and the covered way behind it, between two low wings.
  build(out, [porch.x - porch.half, porch.back], [porch.x + porch.half, porch.front], porch.top);
  build(out, [-14.3, 48.6], [16.8, outer.south], galleryTop - 0.1);
  const P = facade([porch.x, porch.front], [1, 0]);
  front(out, P, porch.half, porch.top, { ...porchOpening, u: 0, through: 0.9 }, true, options);
  for (const [a, b] of [
    [[-14.3, 48.6], [0, 1]],
    [[16.8, outer.south], [0, -1]],
  ])
    gallery(out, facade(a, b), 0, outer.south - 48.6, options);
  if (!options.fine) return;
  way(out, P, porchOpening, 0.9, porch.front - porch.back);
  const back = facade([porch.x, porch.back], [-1, 0]);
  archedWall(out, back, -porch.half, porch.half, garden - 2.2, porch.top, [{ ...porchOpening, u: 0, sill: garden, through: 0.2 }], 0.2);
  for (const s of [-1, 1]) {
    const F = facade([porch.x + s * porch.half, 0], [0, -s]);
    const [u0, u1] = s > 0 ? [-porch.front, -porch.back] : [porch.back, porch.front];
    quad4(out, 'brick', F.P(u0, garden - 2.2, 0), F.P(u1, garden - 2.2, 0), F.P(u1, porch.top, 0), F.P(u0, porch.top, 0), color.brick);
    for (let i = 0; i < 4; i++) pane(out, F, u0 + 2.6 + i * 5, galleryTop + 0.8, 2.2, 1.5, 0.05, color.louvre, 'panel');
  }
  const wings = facade([0, 48.6], [-1, 0]);
  for (const [a, b] of [
    [-16.8, -porch.x - porch.half],
    [-porch.x + porch.half, 14.3],
  ])
    quad4(out, 'brick', wings.P(a, garden - 2.2, 0), wings.P(b, garden - 2.2, 0), wings.P(b, galleryTop - 0.1, 0), wings.P(a, galleryTop - 0.1, 0), color.brick);
}

/** A vaulted passage from `from` to `to` behind a front. */
function way(out, F, opening, from, to) {
  const edge = [[-opening.half, garden], ...arch({ ...opening, u: 0 }), [opening.half, garden]];
  const middle = (garden + opening.spring) / 2;
  for (let i = 1; i < edge.length; i++) {
    const [a, b] = [edge[i - 1], edge[i]];
    const at0 = F.P((a[0] + b[0]) / 2, 0, 0);
    const mid = F.P(0, 0, 0);
    face(
      out,
      'brick',
      [F.P(a[0], a[1], -from), F.P(b[0], b[1], -from), F.P(b[0], b[1], -to), F.P(a[0], a[1], -to)],
      [mid[0] - at0[0], middle - (a[1] + b[1]) / 2, mid[2] - at0[2]],
      color.shaft,
    );
  }
  face(out, 'stone', [F.P(-opening.half, garden, 0), F.P(opening.half, garden, 0), F.P(opening.half, garden, -to), F.P(-opening.half, garden, -to)], [0, 1, 0], color.floor);
}

/** The rim of the mapped basin; the map's own water lies inside. */
function basin(out, options) {
  if (!options.near) return;
  const [x0, x1, z0, z1] = [-21.9, -10.15, 103.5, 123.5];
  for (const [lo, hi] of [
    [[x0 - 0.3, z0 - 0.3], [x1 + 0.3, z0 + 0.3]],
    [[x0 - 0.3, z1 - 0.3], [x1 + 0.3, z1 + 0.3]],
    [[x0 - 0.3, z0 + 0.3], [x0 + 0.3, z1 - 0.3]],
    [[x1 - 0.3, z0 + 0.3], [x1 + 0.3, z1 - 0.3]],
  ])
    abox(out, 'stone', [lo[0], garden - 0.8, lo[1]], [hi[0], garden + 0.35, hi[1]], color.steps, { bottom: false });
}

/** Middles of the four mapped towers. */
const minarets = [
  [-35.3, 25.2],
  [-33.6, -30.2],
  [29.3, 35.4],
  [31.2, -31.8],
];
/** The far level is drawn without materials, which darken brick and roofs: its own tints make up for it. */
const plainTint = { brick: [0.62, 0.52, 0.5], roof: [0.55, 0.48, 0.42], stone: [0.8, 0.75, 0.72] };
function withoutMaterials(out) {
  const toned = Object.create(out);
  for (const method of ['addTriangle', 'addQuad', 'addConvexPolygon'])
    toned[method] = (slot, material, points, normal, uv, tint) =>
      out[method](slot, material, points, normal, uv, tint.map((v, i) => v * (plainTint[slot]?.[i] ?? 1)));
  return toned;
}

const levels = [
  { round: 18, dome: 4 },
  { round: 30, dome: 6, near: true },
  { round: 60, dome: 10, near: true, fine: true },
];

function build(target, tier) {
  const options = levels[tier];
  const out = options.near ? target : withoutMaterials(target);
  hall(out, options);
  if (options.near) hallWindows(out, options);
  // Portals look on the garden and on the street; the prayer wall in the west has windows only.
  for (const quarter of [1, 2]) portals(out, turn + (quarter * Math.PI) / 2, options);
  if (options.near) stairs(out, turn + Math.PI, options);
  for (const center of minarets) minaret(out, center, options);
  court(out, options);
  basin(out, options);
}

const over = { over: ['stone', 'roof', 'brick', 'tile', 'panel', 'trim', 'glass'], grade: -3 };
const drawn = (tier, maxTriangles) =>
  layered(outward((out) => build(out, tier), { grade: -3, maxTriangles, dropUnseen: true }), { ...over, maxTriangles });

export const buildSkyline = drawn(0, 1000);
export const buildDistrict = drawn(1, 4000);
export const buildMaster = drawn(2, 16000);
