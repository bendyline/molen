/**
 * Telangana Secretariat, Hyderabad: a white block round a court, with a domed tower in the middle of
 * each long side.
 *
 * The plan with its eight-sided pylons is the open map's; storey height, dome diameter, porch and
 * total height are published; heights, windows and domes are read from open photographs
 * (reference-rights/open-review.md). +Z is east, +X is north. Each front is drawn in its own frame:
 * u along the wall from its middle, d out of it.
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
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  sandstone: { slot: 'trim', graph: 'stone_sandstone', roughness: 0.88 },
  foundation: { slot: 'foundation', graph: 'stone_sandstone_raw', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.93 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.09 },
  finial: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.23 },
};

const color = {
  white: rgb('f3f1eb'),
  crown: rgb('f6f4ee'),
  shade: rgb('dedad2'),
  beige: rgb('e2d2bf'),
  red: rgb('bb8877'),
  tile: rgb('cd8068'),
  roof: rgb('cfc8bb'),
  glass: rgb('4f7389'),
  /** Windows and the wall between them, seen from afar. */
  bays: rgb('a7b2b8'),
  afar: rgb('cdd1d2'),
  shadow: rgb('5b6568'),
  bronze: rgb('4a4b4d'),
};

/** Wall planes, court walls, and how far the two towers stand forward. */
const W = 92.4;
const D = 46.9;
const courtX = 74;
const courtZ = 28.5;
const towerFront = { 1: 48.2, [-1]: 50.9 };
const towerBack = 26.4;
// Heights over the arrival level.
const foot = -2.5;
const base = 4.6;
const band = 12.8;
const storey = 4.2672;
const firstRow = 15.4;
const eave = 34.1;
const roof = 36.7;
const pylonTop = 38.9;
const stairTop = 43.5;
const towerTop = 52.6;
const maximumHeight = 80.772;
const towerHalf = 18.2;
const stairHalf = 26.2;

const levels = [
  { dome: 8, bun: 4, arch: 3 },
  { dome: 12, bun: 6, arch: 4, near: true },
  { dome: 20, bun: 10, arch: 8, near: true, fine: true },
];

const longBays = [
  [stairHalf, 44.8, 5],
  [56, 80.9, 7],
];
const shortBays = [
  [-35.3, -17, 5],
  [-5.7, 5.7, 3],
  [17, 35.3, 5],
];
/** Eight-sided pylons of the open map: middle, and the corner points round it. */
const octagon = (x, z, half, side) => [
  [x - side, z + half],
  [x + side, z + half],
  [x + half, z + side],
  [x + half, z - side],
  [x + side, z - half],
  [x - side, z - half],
  [x - half, z - side],
  [x - half, z + side],
];
const pylons = [];
for (const sx of [-1, 1])
  for (const sz of [-1, 1]) {
    pylons.push({ x: sx * 50.4, z: sz * 44.35, ring: octagon(sx * 50.4, sz * 44.35, 5.55, 2.35) });
    pylons.push({ x: sx * 90, z: sz * 11.35, ring: octagon(sx * 90, sz * 11.35, 5.55, 2.35) });
    const ring = [
      [84.4, 49.9],
      [89.8, 49.9],
      [95.6, 44.1],
      [95.6, 39.1],
      [92, 35.3],
      [84.1, 35.3],
      [80.9, 38.5],
      [80.9, 46.7],
    ].map(([x, z]) => [sx * x, sz * z]);
    pylons.push({ x: sx * 88.2, z: sz * 42.6, ring: sx * sz > 0 ? ring : ring.reverse() });
  }
/** Window faces of the pylons: the front they look along, and where on it. */
const pylonFaces = [];
for (const s of [-1, 1]) {
  for (const u of [-86.9, -50.4, 50.4, 86.9]) pylonFaces.push([longFront(s), u, 3]);
  for (const u of [-41.3, -11.35, 11.35, 41.3]) pylonFaces.push([shortFront(s), u, 95.6 - W]);
}

function longFront(side) {
  return facade([0, side * D], [side, 0]);
}
function shortFront(side) {
  return facade([side * W, 0], [0, -side]);
}

function face(out, slot, points, hint, tint) {
  const n = normalFor(...points.slice(0, 3));
  const list = n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0 ? points : [...points].reverse();
  const normal = normalFor(...list.slice(0, 3));
  const uv = list.map(([x, y, z]) => [x + z, y]);
  if (list.length === 3) out.addTriangle(slot, 'palette:#ffffff', list, normal, uv, tint);
  else out.addQuad(slot, 'palette:#ffffff', list, normal, uv, tint);
}

/** The ring moved out by `by` on every side. */
function grown(ring, by) {
  if (!by) return ring;
  const line = (a, b) => {
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const length = Math.sqrt(dx * dx + dz * dz);
    // Rings run from +z toward +x: their outside is on the left.
    return [-dz / length, dx / length];
  };
  return ring.map((p, i) => {
    const before = line(ring[(i + ring.length - 1) % ring.length], p);
    const after = line(p, ring[(i + 1) % ring.length]);
    const k = by / (1 + before[0] * after[0] + before[1] * after[1]);
    return [p[0] + (before[0] + after[0]) * k, p[1] + (before[1] + after[1]) * k];
  });
}

/** An upright body on a convex ring, wider or narrower at the top; `top` and `bottom` close it. */
function prism(out, slot, ring, y0, y1, tint, { low = 0, high = 0, top = true, bottom = false } = {}) {
  const [a, b] = [grown(ring, low), grown(ring, high)];
  let [cx, cz] = [0, 0];
  for (const [x, z] of ring) {
    cx += x / ring.length;
    cz += z / ring.length;
  }
  for (let i = 0; i < ring.length; i++) {
    const j = (i + 1) % ring.length;
    const hint = [(ring[i][0] + ring[j][0]) / 2 - cx, 0, (ring[i][1] + ring[j][1]) / 2 - cz];
    face(
      out,
      slot,
      [
        [a[i][0], y0, a[i][1]],
        [a[j][0], y0, a[j][1]],
        [b[j][0], y1, b[j][1]],
        [b[i][0], y1, b[i][1]],
      ],
      hint,
      tint,
    );
  }
  for (const [close, points, y, up] of [
    [top, b, y1, 1],
    [bottom, a, y0, -1],
  ])
    if (close)
      out.addConvexPolygon(
        slot,
        'palette:#ffffff',
        (up > 0 ? points : [...points].reverse()).map(([x, z]) => [x, y, z]),
        [0, up, 0],
        ([x, , z]) => [x, z],
        tint,
      );
}

/** A body of rotation; each ring is [height, radius, slot, tint] and names the band below it. */
function turned(out, x, z, rings, sides, start = 0) {
  const point = (i, [y, radius]) => {
    const angle = start + (i * 2 * Math.PI) / sides;
    return [x + Math.cos(angle) * radius, y, z + Math.sin(angle) * radius];
  };
  for (let i = 0; i < sides; i++) {
    const mid = start + ((i + 0.5) * 2 * Math.PI) / sides;
    for (let j = 1; j < rings.length; j++) {
      const [low, high] = [rings[j - 1], rings[j]];
      const corners = [point(i, low), point(i + 1, low)];
      if (high[1]) corners.push(point(i + 1, high), point(i, high));
      else corners.push(point(i, high));
      const flat = high[0] === low[0];
      const hint = flat ? [0, high[1] < low[1] ? 1 : -1, 0] : [Math.cos(mid), 0, Math.sin(mid)];
      face(out, high[2] ?? 'plaster', corners, hint, high[3] ?? color.crown);
    }
  }
}

/** A round dome on a low neck, with its spike. */
function bun(out, x, z, y, r, options) {
  const full = [
    [y, r * 0.93],
    [y + r * 0.2, r * 0.93],
    [y + r * 0.24, r * 1.02],
    [y + r * 0.6, r],
    [y + r * 0.98, r * 0.86],
    [y + r * 1.3, r * 0.6],
    [y + r * 1.55, r * 0.14],
    [y + r * 2.02, 0],
  ];
  const plain = options.near ? [full[0], full[3], full[5], [y + r * 1.62, 0]] : [full[0], [y + r * 1.7, 0]];
  turned(out, x, z, options.fine ? full : plain, options.bun);
}

function pane(out, F, u, y, width, height, d, tint = color.glass, slot = 'glass') {
  const a = u - width / 2;
  const b = u + width / 2;
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, y + height, d), F.P(a, y + height, d), tint);
}

/** A window of the upper floors: dark glass behind a white post and rail. */
function casement(out, F, u, middle, width, height, d) {
  pane(out, F, u, middle - height / 2, width, height, d);
  pane(out, F, u, middle - height / 2, 0.16, height, d + 0.05, color.white, 'plaster');
  pane(out, F, u, middle + height * 0.12, width, 0.14, d + 0.05, color.white, 'plaster');
}

function polygon(out, F, edge, d, tint) {
  out.addConvexPolygon(
    'glass',
    'palette:#ffffff',
    edge.map(([a, b]) => F.P(a, b, d)),
    [F.normal[0], 0, F.normal[1]],
    ([a, b, c]) => [a + c, b],
    tint,
  );
}

function arched(out, F, u, y, width, height, d, sides, tint = color.glass) {
  const spring = y + height - width / 2;
  const edge = [
    [u - width / 2, y],
    [u + width / 2, y],
  ];
  for (let i = 0; i <= sides; i++) {
    const angle = (i * Math.PI) / sides;
    edge.push([u + (width / 2) * Math.cos(angle), spring + (width / 2) * Math.sin(angle)]);
  }
  polygon(out, F, edge, d, tint);
}

function round(out, F, u, y, r, d) {
  const edge = Array.from({ length: 8 }, (_, i) => [
    u + r * Math.cos((i * Math.PI) / 4),
    y + r * Math.sin((i * Math.PI) / 4),
  ]);
  polygon(out, F, edge, d, color.glass);
}

/** A flat shaft against the wall: its front and its two sides. */
function shaft(out, F, a, b, y0, y1, d, depth, slot = 'plaster', tint = color.white) {
  quad4(out, slot, F.P(a, y0, d + depth), F.P(b, y0, d + depth), F.P(b, y1, d + depth), F.P(a, y1, d + depth), tint);
  quad4(out, slot, F.P(a, y0, d), F.P(a, y0, d + depth), F.P(a, y1, d + depth), F.P(a, y1, d), tint);
  quad4(out, slot, F.P(b, y0, d + depth), F.P(b, y0, d), F.P(b, y1, d), F.P(b, y1, d + depth), tint);
}

/** Two slim shafts side by side. */
function pair(out, F, u, y0, y1, d, options) {
  if (options.fine)
    for (const s of [-1, 1]) shaft(out, F, u + s * 0.4 - 0.24, u + s * 0.4 + 0.24, y0, y1, d, 0.65);
}

/** The storey of tall arched windows under every front, on the red base. */
function arcade(out, F, a, b, count, d, options) {
  const gap = (b - a) / count;
  if (!options.near) {
    pane(out, F, (a + b) / 2, base + 0.8, b - a, 6.6, d + 0.08, color.bays);
    return;
  }
  for (let i = 0; i < count; i++) {
    const u = a + (i + 0.5) * gap;
    if (!options.fine) {
      pane(out, F, u, base + 0.7, 1.75, 6, d + 0.06);
      continue;
    }
    arched(out, F, u, base + 0.7, 1.85, 6.4, d + 0.06, options.arch);
    if (i) shaft(out, F, u - gap / 2 - 0.5, u - gap / 2 + 0.5, base, band - 0.6, d, 0.6);
  }
}

/** A stretch of windows between two pylons, five floors under a red eave. */
function windowBays(out, F, a, b, count, options) {
  const gap = (b - a) / count;
  const middle = (a + b) / 2;
  arcade(out, F, a, b, count, 0, options);
  quad4(out, 'sandstone', F.P(a, eave + 0.5, 1.3), F.P(b, eave + 0.5, 1.3), F.P(b, roof, -1), F.P(a, roof, -1), color.tile);
  if (!options.near) {
    pane(out, F, middle, band + 0.8, b - a, eave - band - 1.2, 0.08, color.afar);
    return;
  }
  fbox(out, 'plaster', F, a, b, band - 0.6, band + 0.3, 0, 1, color.white, { bottom: true });
  fbox(out, 'plaster', F, a, b, eave, eave + 0.5, 0, 1.4, color.white, { bottom: true });
  if (options.fine) fbox(out, 'plaster', F, a, b, 30, 30.7, 0, 1.1, color.white, { bottom: true });
  for (let i = 0; i <= count; i++) {
    const u = a + i * gap + (i === 0 ? 0.65 : i === count ? -0.65 : 0);
    pair(out, F, u, band + 0.3, eave, 0, options);
    if (i === count) break;
    const at = a + (i + 0.5) * gap;
    if (!options.fine) pane(out, F, at, firstRow - 1.1, 1.7, 4 * storey + 2.2, 0.06, color.bays);
    else for (let row = 0; row < 5; row++) casement(out, F, at, firstRow + row * storey, 1.8, 2.2, 0.06);
  }
}

/** Every eight-sided pylon: red foot, white shaft, wide cornice, dome. */
function domedPylon(out, { x, z, ring }, options) {
  if (!options.near) {
    const [xs, zs] = [0, 1].map((axis) => ring.map((p) => p[axis]));
    const [lo, hi] = [Math.min, Math.max].map((pick) => [pick(...xs), pick(...zs)]);
    abox(out, 'foundation', [lo[0], foot, lo[1]], [hi[0], base, hi[1]], color.red, { bottom: false });
    abox(out, 'plaster', [lo[0], base, lo[1]], [hi[0], pylonTop, hi[1]], color.white, { bottom: false });
    bun(out, x, z, pylonTop, 3.75, options);
    return;
  }
  prism(out, 'foundation', ring, foot, base, color.red, { low: 0.35, high: 0.35 });
  prism(out, 'plaster', ring, base, pylonTop - 1.4, color.white, { top: false });
  if (options.fine) {
    prism(out, 'plaster', ring, pylonTop - 1.6, pylonTop - 0.6, color.shade, { low: 0, high: 1.5, top: false });
    prism(out, 'plaster', ring, pylonTop - 0.6, pylonTop, color.crown, { low: 1.7, high: 1.7, bottom: true });
    prism(out, 'plaster', ring, band - 0.6, band + 0.3, color.white, { low: 0.45, high: 0.45 });
  } else prism(out, 'plaster', ring, pylonTop - 1.4, pylonTop, color.crown, { low: 0, high: 1.7 });
  bun(out, x, z, pylonTop, 3.75, options);
}

function pylonWindows(out, F, u, d, options) {
  pane(out, F, u, 22, 2.1, 3.9, d + 0.06);
  if (!options.fine) return;
  fbox(out, 'plaster', F, u - 1.6, u + 1.6, 26.5, 27.1, d, d + 0.45, color.crown, { bottom: true });
  fbox(out, 'plaster', F, u - 1.5, u + 1.5, 21.1, 21.6, d, d + 0.35, color.crown, { bottom: true });
  pane(out, F, u, 22, 0.16, 3.9, d + 0.1, color.white, 'plaster');
  pane(out, F, u, 23.9, 2.1, 0.14, d + 0.1, color.white, 'plaster');
  round(out, F, u, 32.7, 0.85, d + 0.06);
  pane(out, F, u, 14.7, 1.6, 1.7, d + 0.06);
  arched(out, F, u, base + 0.7, 1.85, 6.4, d + 0.06, options.arch);
}

/** The blocks beside a tower, each with a dome at the front and one at the back. */
function stairBlock(out, F, u, front, back, options) {
  const [a, b] = u > 0 ? [towerHalf, stairHalf] : [-stairHalf, -towerHalf];
  fbox(out, 'foundation', F, a, b, foot, base, back, front + 0.35, color.red);
  fbox(out, 'plaster', F, a, b, base, stairTop - 0.6, back, front, color.white);
  fbox(out, 'plaster', F, a - 0.4, b + 0.4, stairTop - 0.6, stairTop, back - 0.4, front + 0.4, color.crown, { bottom: true });
  for (const d of [front - 4.3, back + 4]) {
    const [x, , z] = F.P(u, 0, d);
    bun(out, x, z, stairTop, 3.45, options);
  }
  if (!options.near) return;
  pane(out, F, u, 19.6, 2, 6.7, front + 0.06);
  pane(out, F, u, 33.7, 2, 3.8, front + 0.06);
  if (!options.fine) return;
  fbox(out, 'plaster', F, u - 1.6, u + 1.6, 27, 27.6, front, front + 0.45, color.crown, { bottom: true });
  round(out, F, u, 30.4, 0.8, front + 0.06);
  pane(out, F, u, 14.7, 1.6, 1.7, front + 0.06);
  for (const [y, h] of [
    [19.6, 6.7],
    [33.7, 3.8],
  ]) {
    pane(out, F, u, y, 0.16, h, front + 0.1, color.white, 'plaster');
    pane(out, F, u, y + h / 2, 2, 0.14, front + 0.1, color.white, 'plaster');
  }
}

/** The middle of a long front: nine bays, a great arched window, the drum and its dome. */
function tower(out, F, front, options) {
  const back = towerBack - D;
  const middle = (front + back) / 2;
  const [cx, , cz] = F.P(0, 0, middle);
  const gap = (2 * towerHalf) / 9;
  const at = (i) => (i - 4) * gap;
  fbox(out, 'foundation', F, -towerHalf, towerHalf, foot, base, back, front + 0.35, color.red);
  fbox(out, 'plaster', F, -towerHalf, towerHalf, base, towerTop, back, front, color.beige);
  fbox(out, 'plaster', F, -towerHalf - 1.5, towerHalf + 1.5, towerTop, towerTop + 0.8, back - 1.5, front + 1.5, color.crown, { bottom: true });
  arcade(out, F, -towerHalf, towerHalf, 9, front, options);
  if (!options.near) pane(out, F, 0, band + 0.8, 2 * towerHalf, 21, front + 0.08, color.afar);
  else {
    for (const y of [band - 0.4, 25.5, 34.6]) {
      fbox(out, 'plaster', F, -towerHalf, towerHalf, y, y + 1.3, front, front + 0.9, y > band ? color.beige : color.white, { bottom: true });
      if (options.fine) fbox(out, 'plaster', F, -towerHalf, towerHalf, y + 1.3, y + 1.6, front, front + 1.15, color.white, { bottom: true });
    }
    for (let i = 0; i <= 9; i++) {
      const u = i === 0 ? -towerHalf + 0.65 : i === 9 ? towerHalf - 0.65 : at(i) - gap / 2;
      pair(out, F, u, band + 0.9, 34.6, front, options);
      if (i !== 4 && i !== 5) pair(out, F, i === 3 ? u - 0.2 : i === 6 ? u + 0.2 : u, 35.9, towerTop, front, options);
      if (i === 9) break;
      if (!options.fine) pane(out, F, at(i), firstRow - 1.1, 1.8, 4 * storey + 2.2, front + 0.06, color.bays);
      else for (let row = 0; row < 5; row++) casement(out, F, at(i), firstRow + row * storey, 1.9, 2.3, front + 0.06);
      if (Math.abs(i - 4) > 2)
        for (const y of [38.6, 45.4]) pane(out, F, at(i), y, 1.35, 3.6, front + 0.06);
      else if (Math.abs(i - 4) === 2 && options.fine)
        for (const y of [38, 41.6, 45.2, 48.8]) fbox(out, 'plaster', F, at(i) - 0.65, at(i) + 0.65, y, y + 1.3, front, front + 0.2, color.white);
    }
    fbox(out, 'plaster', F, -5.5, 5.5, 35.9, towerTop, front, front + 0.35, color.white);
  }
  const glazed = front + (options.near ? 0.41 : 0.1);
  arched(out, F, 0, 36.2, 8.8, 13.9, glazed, options.fine ? 14 : 6);
  if (options.fine) {
    for (const u of [-3, -1, 1, 3]) pane(out, F, u, 36.2, 0.14, 9.5, glazed + 0.05, color.white, 'plaster');
    for (const y of [39.4, 42.6, 45.7]) pane(out, F, 0, y, 8.8, 0.14, glazed + 0.05, color.white, 'plaster');
    for (const u of [-4, 4]) round(out, F, u, 51, 0.5, glazed);
  }
  // Toward the court the same window looks out over the lower roofs.
  const G = facade([F.P(0, 0, back)[0], F.P(0, 0, back)[2]], [-F.along[0], -F.along[1]]);
  arched(out, G, 0, 36.2, 8.8, 13.9, 0.08, options.arch);
  if (options.near)
    for (let i = 0; i < 9; i++) {
      if (!options.fine) pane(out, G, at(i), 6, 1.8, 27, 0.06, color.bays);
      else for (let row = -2; row < 5; row++) pane(out, G, at(i), firstRow + row * storey - 1.1, 1.9, 2.3, 0.06);
      if (Math.abs(i - 4) > 2) for (const y of [38.6, 45.4]) pane(out, G, at(i), y, 1.35, 3.6, 0.06);
    }
  // The two flanks above the roofs of the stair blocks.
  if (options.near)
    for (const s of [-1, 1]) {
      const from = F.P(s * towerHalf, 0, middle);
      const H = facade([from[0], from[2]], [F.normal[0] * -s, F.normal[1] * -s]);
      arched(out, H, 0, 45, 2.6, 5.4, 0.08, options.arch);
      for (const u of [-6.2, 6.2]) pane(out, H, u, 45.4, 1.35, 3.6, 0.06);
    }
  const y = towerTop + 0.8;
  for (const s of [-1, 1]) {
    // A block with two domes on each side of the drum.
    const [a, b] = s > 0 ? [9.8, towerHalf] : [-towerHalf, -9.8];
    fbox(out, 'plaster', F, a, b, y, y + 5, back + 1.2, front - 1.2, color.white);
    if (options.near) fbox(out, 'plaster', F, a - 1.1, b + 1.1, y + 5, y + 5.7, back, front, color.crown, { bottom: true });
    for (const d of [-4.4, 4.4]) {
      const [x, , z] = F.P((a + b) / 2, 0, middle + d);
      bun(out, x, z, y + (options.near ? 5.7 : 5), 3.75, options);
    }
    if (!options.near) continue;
    pane(out, F, (a + b) / 2, y + 0.9, 2.2, 3.2, front - 1.2 + 0.06);
    pane(out, G, (a + b) / 2, y + 0.9, 2.2, 3.2, -1.2 + 0.06);
    const from = F.P(s * towerHalf, 0, middle);
    const H = facade([from[0], from[2]], [F.normal[0] * -s, F.normal[1] * -s]);
    for (const u of [-5.2, 5.2]) pane(out, H, u, y + 0.9, 1.6, 3.2, 0.06);
  }
  if (options.fine)
    for (const [f, d] of [
      [F, front],
      [G, 0],
    ]) {
      fbox(out, 'plaster', f, -9.8, 9.8, y + 0.85, y + 1.05, d - 0.4, d - 0.05, color.crown, { bottom: true });
      for (let i = 0; i < 10; i++) shaft(out, f, -9.4 + i * 2.089 - 0.16, -9.4 + i * 2.089 + 0.16, y, y + 0.85, d - 0.3, 0.2);
    }
  dome(out, cx, cz, y, F.normal, options);
}

function dome(out, cx, cz, y, normal, options) {
  const outerAngle = normal[1] > 0 ? Math.PI / 2 : -Math.PI / 2;
  const sides = options.near ? 18 : 8;
  turned(
    out,
    cx,
    cz,
    options.near
      ? [
          [y, 9.2],
          [61.6, 9.2],
          [61.6, 9.9],
          [63.2, 9.9],
          [63.2, 8.9],
        ]
      : [
          [y, 9.4],
          [63.2, 9.4],
        ],
    sides,
    outerAngle - Math.PI / sides,
  );
  if (options.near)
    for (let i = 0; i < 9; i++) {
      // One tall window in every ninth of the drum; the first looks straight out.
      const angle = outerAngle + (i * 2 * Math.PI) / 9;
      const [nx, nz] = [Math.cos(angle), Math.sin(angle)];
      const r = 9.2 * Math.cos(Math.PI / 18);
      const H = facade([cx + nx * r, cz + nz * r], [nz, -nx]);
      arched(out, H, 0, y + 1.1, 2.7, 6, 0.06, options.arch);
      if (!options.fine) continue;
      const ring = 8.9 * Math.cos(Math.PI / 18);
      round(out, facade([cx + nx * ring, cz + nz * ring], [nz, -nx]), 0, 64.1, 0.55, 0.06);
    }
  const r = 8.2296;
  const steps = options.fine ? 6 : options.near ? 3 : 2;
  const shell = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i * 1.42) / steps;
    return [68.4 + 7.75 * Math.sin(angle), r * Math.cos(angle)];
  });
  turned(
    out,
    cx,
    cz,
    options.fine
      ? [[63.2, 8.9], [65, 8.9], [65, 8.6], [67.7, 8.6], [68, 8.85], [68.4, 8.85], ...shell]
      : [[63.2, 8.8], ...shell],
    options.near ? options.dome : sides,
  );
  turned(
    out,
    cx,
    cz,
    [
      [76, 1.35],
      [76.8, 1.35],
      [76.8, 1.05, 'finial', color.bronze],
      [78.3, 0.85, 'finial', color.bronze],
      [78.6, 1.2, 'finial', color.bronze],
      [80.3, 1.15, 'finial', color.bronze],
      [maximumHeight, 0.7, 'finial', color.bronze],
    ].filter((_, i) => options.fine || [0, 1, 4, 6].includes(i)),
    options.fine ? 10 : 4,
  );
  const top = options.fine ? 10 : 4;
  const cap = Array.from({ length: top }, (_, i) => {
    const angle = (-i * 2 * Math.PI) / top;
    return [cx + 0.7 * Math.cos(angle), maximumHeight, cz + 0.7 * Math.sin(angle)];
  });
  out.addConvexPolygon('finial', 'palette:#ffffff', cap, [0, 1, 0], ([x, , z]) => [x, z], color.bronze);
}

/** The four wings, their flat roofs and the galleries toward the court. */
function wings(out, options) {
  const boxes = [];
  for (const s of [-1, 1]) {
    const across = (lo, hi) => (s > 0 ? [lo, hi] : [-hi, -lo]);
    const [z0, z1] = across(courtZ, D);
    const [x0, x1] = across(courtX, W);
    boxes.push([-W, z0, W, z1], [x0, -courtZ, x1, courtZ]);
    // A square block with round windows carries the largest of the roof domes.
    for (const x of [-68.5, 68.5]) {
      const z = s * 37.8;
      abox(out, 'plaster', [x - 5.25, roof, z - 4.5], [x + 5.25, roof + 2.6, z + 4.5], color.white, { bottom: false });
      if (options.near) abox(out, 'plaster', [x - 6.2, roof + 2.6, z - 5.5], [x + 6.2, roof + 3.3, z + 5.5], color.crown);
      bun(out, x, z, roof + (options.near ? 3.3 : 2.6), 4.85, options);
      if (!options.fine) continue;
      const F = facade([x, z + s * 4.5], [s, 0]);
      for (const u of [-3, 0, 3]) round(out, F, u, roof + 1.45, 0.6, 0.06);
    }
    if (!options.near) continue;
    const long = facade([0, s * courtZ], [-s, 0]);
    const short = facade([s * courtX, 0], [0, s]);
    for (const [F, from, to, count] of [
      [long, stairHalf, courtX, 12],
      [long, -courtX, -stairHalf, 12],
      [short, -courtZ, courtZ, 13],
    ]) {
      const gap = (to - from) / count;
      for (let row = 0; row < 7; row += options.fine ? 1 : 2)
        pane(out, F, (from + to) / 2, 6.2 + row * storey, to - from - 0.6, options.fine ? 2.5 : 4.4, 0.06, options.fine ? color.shadow : color.bays);
      if (options.fine)
        for (let i = 1; i < count; i++) shaft(out, F, from + i * gap - 0.3, from + i * gap + 0.3, base, roof - 0.6, 0, 0.45);
    }
  }
  for (const [x0, z0, x1, z1] of boxes) {
    abox(out, 'foundation', [x0 - 0.3, foot, z0 - 0.3], [x1 + 0.3, base, z1 + 0.3], color.red, { bottom: false });
    abox(out, 'plaster', [x0, base, z0], [x1, roof, z1], color.white, { bottom: false });
    if (options.near) abox(out, 'roof', [x0 + 1, roof, z0 + 0.5], [x1 - 1, roof + 0.2, z1 - 0.5], color.roof, { bottom: false });
  }
}

/** East the published canopy, 39.24 by 23.87 m with 12 m under it; west a smaller one. */
function porches(out, options) {
  const half = 19.62;
  const [z0, z1] = [towerFront[1], towerFront[1] + 23.87];
  abox(out, 'plaster', [-half, 12, z0], [half, 13.6, z1], color.white);
  const ring = [
    [-half, z1],
    [half, z1],
    [half, z0],
    [-half, z0],
  ];
  prism(out, 'plaster', ring, 13.6, 15.2, color.crown, { low: -0.6, high: -3.2 });
  // A curved gable over the middle of the front.
  const gable = [
    [-7.5, 13.6],
    [7.5, 13.6],
    [7.5, 14.9],
    [3.6, 15.6],
    [1.5, 17],
    [-1.5, 17],
    [-3.6, 15.6],
    [-7.5, 14.9],
  ];
  const F = facade([0, z1 - 0.4], [1, 0]);
  for (let i = 1; i < (options.near ? gable.length - 1 : 0); i++) {
    const [a, b] = [gable[i], gable[i + 1]];
    face(out, 'plaster', [F.P(...a, 0), F.P(...b, 0), F.P(...b, -1), F.P(...a, -1)], [a[0] + b[0], 4, 0], color.crown);
  }
  for (const [d, list] of [
    [0, gable],
    [-1, [...gable].reverse()],
  ])
    if (options.near)
      out.addConvexPolygon('plaster', 'palette:#ffffff', list.map(([u, y]) => F.P(u, y, d)), [0, 0, d ? -1 : 1], ([x, y]) => [x, y], color.white);
  for (const x of options.near ? [-17.6, -9, 9, 17.6] : [])
    for (const z of [z0 + 5, z1 - 2]) {
      abox(out, 'plaster', [x - 0.65, foot, z - 0.65], [x + 0.65, 12, z + 0.65], color.white, { bottom: false });
      if (options.fine) abox(out, 'sandstone', [x - 0.95, foot, z - 0.95], [x + 0.95, 0.7, z + 0.95], color.red, { bottom: false });
    }
  const west = towerFront[-1];
  abox(out, 'plaster', [-14, 10.2, -west - 4.8], [14, 11.4, -west], color.white);
  for (const x of [-12.6, -4.2, 4.2, 12.6])
    abox(out, 'plaster', [x - 0.5, foot, -west - 4.4], [x + 0.5, 10.2, -west - 3.4], color.white, { bottom: false });
  if (!options.near) return;
  // Steps up to both doors; the ground on the west side lies 3.6 m higher.
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const front = towerFront[s];
      const reach = front + 3 - i * 0.7;
      const [a, b] = s > 0 ? [front - 0.2, reach] : [-reach, -front + 0.2];
      abox(out, 'sandstone', [-9.4, foot, a], [9.4, (s > 0 ? 0 : 3.6) + 0.21 * (i + 1), b], color.beige, { bottom: false });
    }
  for (const s of [-1, 1]) {
    const F2 = longFront(s);
    for (const u of [-4.05, 0, 4.05]) pane(out, F2, u, s > 0 ? 0.86 : 4.46, 2.6, 3.4, towerFront[s] - D + 0.35 + 0.06, color.shadow);
  }
}

function build(out, tier) {
  const options = levels[tier];
  wings(out, options);
  for (const pylon of pylons) domedPylon(out, pylon, options);
  if (options.near) for (const [F, u, d] of pylonFaces) pylonWindows(out, F, u, d, options);
  for (const s of [-1, 1]) {
    const F = longFront(s);
    for (const [a, b, count] of longBays)
      for (const side of [-1, 1]) windowBays(out, F, ...(side > 0 ? [a, b] : [-b, -a]), count, options);
    for (const [a, b, count] of shortBays) windowBays(out, shortFront(s), a, b, count, options);
    const front = towerFront[s] - D;
    for (const u of [-22.2, 22.2]) stairBlock(out, F, u, front + 0.4, towerBack - D, options);
    tower(out, F, front, options);
  }
  porches(out, options);
}

const over = { over: ['roof', 'foundation', 'sandstone', 'glass', 'plaster', 'finial'], grade: foot };
const drawn = (tier, maxTriangles) =>
  layered(outward((out) => build(out, tier), { grade: foot, maxTriangles, dropUnseen: true }), { ...over, maxTriangles });

export const buildSkyline = drawn(0, 1000);
export const buildDistrict = drawn(1, 4000);
export const buildMaster = drawn(2, 16000);
