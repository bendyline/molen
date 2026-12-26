/** Hans Hollein's Interbank headquarters. Local +X is south and +Z is west; meters above the first floor. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'stone_drywall', slot: 'foundation', roughness: 0.92, metallic: 0 },
  granite: { graph: 'stone_granite', slot: 'wall', roughness: 0.55, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.45, metallic: 0.08 },
  deck: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.86, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.3, metallic: 0.06 },
};

// Linear tints read from the open daylight photographs.
const silver = [0.56, 0.58, 0.58];
const tube = [0.43, 0.41, 0.34];
const tubeFine = [0.27, 0.26, 0.23];
const ledge = [0.17, 0.142, 0.108];
const glazing = [0.074, 0.088, 0.118];
const lobbyGlass = [0.04, 0.05, 0.055];
const slab = [0.055, 0.061, 0.076];
const plum = [0.058, 0.034, 0.05];
const orange = [0.6, 0.075, 0.028];
const orangeDeep = [0.2, 0.024, 0.012];
const white = [0.86, 0.87, 0.85];
const louvre = [0.2, 0.192, 0.155];
const louvreDark = [0.09, 0.09, 0.08];
const spandrel = [0.5, 0.53, 0.51];
const cubeGlass = [0.34, 0.47, 0.5];
const soffit = [0.2, 0.2, 0.2];
const canopyGrey = [0.2, 0.21, 0.21];
const signGreen = [0.012, 0.36, 0.1];
const rubble = [0.17, 0.115, 0.095];
const granito = [0.36, 0.19, 0.15];
const concrete = [0.4, 0.39, 0.36];
const paving = [0.42, 0.41, 0.38];
const roof = [0.2, 0.2, 0.19];
const cooling = [0.045, 0.05, 0.055];
const tint = (color, factor) => color.map((value) => value * factor);
const pale = 'palette:#ffffff';

const datum = -8;
const FOOT = 5.5;
const FLOOR = 3.815;
const FLOORS = 19;
const ROOF = FOOT + FLOOR * FLOORS;
const CREST = 88;

const arc = [
  [-5.18, 51.13],
  [0.08, 46.46],
  [5.34, 39.74],
  [9.42, 33.03],
  [14.09, 24.27],
  [16.72, 15.8],
  [18.18, 8.5],
  [18.47, -0.55],
  [17.89, -7.56],
];
/** Mapped points of the far side with the place along the screen whose lean they share. */
const back = [
  [-6.34, 38.28, 0.22],
  [-7.22, 26.89, 0.4],
  [-10.14, 24.56, 0.46],
  [-3.42, 10.25, 0.7],
  [4, 0, 0.9],
];
const podium = [
  [-20.5, 37.5],
  [-14.5, 45.3],
  [-5.2, 51.2],
  [1.2, 47.5],
  [11.0, 38.4],
  [18.9, 27.5],
  [23.0, 16.7],
  [26.2, 5.4],
  [28.3, -8.8],
  [27.2, -23.2],
  [24, -35.4],
  [11.17, -42.59],
  [-16.27, -39.38],
  [-22.5, -24.5],
  [-18.2, 11.8],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function top(out, slot, points, color, up = true) {
  const indexes = earcut(points.flatMap(([x, , z]) => [x, z]));
  for (let index = 0; index < indexes.length; index += 3) {
    const corners = indexes.slice(index, index + 3).map((i) => points[i]);
    if (normalFor(...corners)[1] > 0 !== up) corners.reverse();
    out.addTriangle(
      slot,
      pale,
      corners,
      normalFor(...corners),
      corners.map(([x, , z]) => [x, z]),
      color,
    );
  }
}

function shell(out, slot, lower, upper, color, roofSlot = slot, roofColor = color, under = true) {
  for (let index = 0; index < lower.length; index++) {
    const next = (index + 1) % lower.length;
    face(out, slot, [lower[index], lower[next], upper[next], upper[index]], color);
  }
  if (under) top(out, slot, lower, color, false);
  top(out, roofSlot, upper, roofColor);
}

const atY = (ring, y) => ring.map(([x, z]) => [x, y, z]);
/** Rings in the order that makes `shell` and `wallPoint` face outward. */
const wallRing = (ring) => {
  const area = ring.reduce((sum, [x, z], i) => {
    const [nextX, nextZ] = ring[(i + 1) % ring.length];
    return sum + x * nextZ - nextX * z;
  }, 0);
  return area < 0 ? ring : ring.toReversed();
};

/** A point on the vertical wall from `a` to `b` of an outward ring: meters along, height, meters out. */
function wallPoint(a, b) {
  const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  return { length, at: (u, y, off) => [a[0] + dx * u - dz * off, y, a[1] + dz * u + dx * off] };
}

const patch = (out, slot, at, u0, u1, y0, y1, off, color) =>
  face(out, slot, [at(u0, y0, off), at(u1, y0, off), at(u1, y1, off), at(u0, y1, off)], color);

function arcPoint(t) {
  const s = Math.max(0, Math.min(arc.length - 1, t * (arc.length - 1)));
  const i = Math.min(arc.length - 2, Math.floor(s));
  return arc[i].map((value, axis) => value + (arc[i + 1][axis] - value) * (s - i));
}

function arcTangent(t) {
  const a = arcPoint(Math.max(0, t - 0.06));
  const b = arcPoint(Math.min(1, t + 0.06));
  const length = Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
}

/** The west edge of the screen leans out by the published 5 m; the east edge is almost upright. */
const tilt = (t, amount, y) => (amount * (1 - 0.7 * t * t) * Math.max(0, y - FOOT)) / (CREST - FOOT);
const FRONT = [0.932, 0.363];

/** Along the screen 0 (west) to 1 (east), at height `y`, `off` meters out from the mapped line. */
function facade(t, y, off = 0, amount = 5) {
  const [x, z] = arcPoint(t);
  const [dx, dz] = arcTangent(t);
  const shift = tilt(t, amount, y);
  return [x + FRONT[0] * shift - dz * off, y, z + FRONT[1] * shift + dx * off];
}

const crest = (t) => 71.5 + (CREST - 71.5) * (2 * t - t * t);
const bodyTop = (t) => Math.min(ROOF, crest(t) - 4);
/** The glass stands behind the screen and leans by the contractor's 3.4 m. */
const glass = (t, y, off = 0) => facade(t, y, off - 0.9, 3.4);

function screenFace(out, slot, points, color) {
  if (normalFor(points[0], points[1], points[2])[0] < 0) points.reverse();
  face(out, slot, points, color);
}

/** A pane that the sloping top of the building may cut to three corners. */
function pane(out, points, color) {
  const corners = points.filter(
    (point, i) => Math.abs(point[1] - points[(i + 3) % 4][1]) > 0.001 || i % 2 === 1,
  );
  if (corners.length === 4) return screenFace(out, 'glass', corners, color);
  if (normalFor(...corners)[0] < 0) corners.reverse();
  out.addTriangle(
    'glass',
    pale,
    corners,
    normalFor(...corners),
    corners.map(([x, y]) => [x, y]),
    color,
  );
}

/** One straight tube of the screen, climbing 115 m over the full width of the front. */
const CLIMB = 115;
function screenLine(out, base, width, off, color, steps) {
  const from = Math.max(0.012, (FOOT + 0.1 - base) / CLIMB);
  let to = Math.min(0.99, (CREST - base) / CLIMB);
  if (to <= from) return;
  if (base + CLIMB * to > crest(to) - 0.35) {
    let low = from;
    if (base + CLIMB * low > crest(low) - 0.35) return;
    for (let i = 0; i < 30; i++) {
      const middle = (low + to) / 2;
      if (base + CLIMB * middle > crest(middle) - 0.35) to = middle;
      else low = middle;
    }
  }
  const half = width * 1.05;
  for (let i = 0; i < steps; i++) {
    const a = Math.max(from, i / steps);
    const b = Math.min(to, (i + 1) / steps);
    if (b - a < 0.002) continue;
    const ya = base + CLIMB * a;
    const yb = base + CLIMB * b;
    screenFace(
      out,
      'metal',
      [
        facade(a, ya - half, off),
        facade(b, yb - half, off),
        facade(b, yb + half, off),
        facade(a, ya + half, off),
      ],
      color,
    );
  }
}

function screen(out, tier) {
  // Thirteen bright tubes, 13.5 m apart, with the finer tubes of the veil between them.
  const between = { master: 4, district: 1, skyline: 0 }[tier];
  const steps = tier === 'skyline' ? 4 : 8;
  for (let i = tier === 'skyline' ? 1 : 0; i < 13; i += tier === 'skyline' ? 2 : 1) {
    const base = -97 + 13.5 * i;
    screenLine(out, base, tier === 'master' ? 0.13 : tier === 'district' ? 0.2 : 0.34, 0.1, tube, steps);
    for (let j = 1; j <= between; j++)
      screenLine(out, base + (13.5 * j) / (between + 1), 0.075, 0, tubeFine, steps);
  }
  // Light frame: a rail along the rising crest and a post at either end.
  const parts = { master: 24, district: 12, skyline: 6 }[tier];
  for (let i = 0; i < parts; i++) {
    const a = i / parts;
    const b = (i + 1) / parts;
    const ring = (t) => [
      facade(t, crest(t) - 0.75, 0.3),
      facade(t, crest(t), 0.3),
      facade(t, crest(t), -0.4),
      facade(t, crest(t) - 0.75, -0.4),
    ];
    const [p, q] = [ring(a), ring(b)];
    for (let k = 0; k < 4; k++) face(out, 'metal', [p[k], q[k], q[(k + 1) % 4], p[(k + 1) % 4]], silver);
  }
  for (const t of [0, 1]) {
    const [dx, dz] = arcTangent(t);
    const side = t === 0 ? 1 : -1;
    const ring = (y) => {
      const outer = facade(t, y, 0.35);
      const inner = facade(t, y, -0.85);
      const move = ([x, , z]) => [x + side * 0.65 * dx, y, z + side * 0.65 * dz];
      return [outer, inner, move(inner), move(outer)];
    };
    const [p, q] = [ring(FOOT - 0.5), ring(crest(t))];
    for (let k = 0; k < 4; k++) face(out, 'metal', [p[k], p[(k + 1) % 4], q[(k + 1) % 4], q[k]], silver);
    face(out, 'metal', p, silver);
    face(out, 'metal', q, silver);
  }
  if (tier !== 'skyline')
    for (const t of [0.2, 0.4, 0.6, 0.8])
      beam(out, 'metal', glass(t, bodyTop(t)), facade(t, crest(t) - 0.4, -0.1), 0.22, 0.22, slab);
}

function officeFloors(out, tier) {
  const parts = { master: 24, district: 12, skyline: 6 }[tier];
  const rows = { master: 1, district: 2, skyline: FLOORS }[tier];
  for (let i = 0; i < parts; i++) {
    const a = i / parts;
    const b = (i + 1) / parts;
    for (let floor = 0; floor < FLOORS; floor += rows) {
      const lo = FOOT + floor * FLOOR;
      const hi = Math.min(ROOF, lo + rows * FLOOR);
      const clip = (t, y) => glass(t, Math.min(y, bodyTop(t)));
      if (lo >= bodyTop(a) && lo >= bodyTop(b)) continue;
      const shade = 0.8 + ((i * 3 + floor * 5) % 7) * 0.075;
      const color = tier === 'skyline' ? tint(glazing, 1.25) : tint(glazing, shade);
      pane(out, [clip(a, lo), clip(b, lo), clip(b, hi), clip(a, hi)], color);
    }
    // The walkways at every floor show as brown bands behind the screen.
    const bands = { master: 1, district: 1, skyline: 3 }[tier];
    for (let floor = 0; floor <= FLOORS; floor += bands) {
      const y = FOOT + floor * FLOOR;
      if (y > Math.min(bodyTop(a), bodyTop(b)) + 0.01) continue;
      const height = tier === 'skyline' ? 1.5 : 0.75;
      const ring = (t) => [glass(t, y, 0.62), glass(t, y - height, 0.62), glass(t, y - height, 0)];
      const [p, q] = [ring(Math.max(0.012, a)), ring(Math.min(0.985, b))];
      screenFace(out, 'metal', [p[0], q[0], q[1], p[1]], ledge);
      if (tier !== 'master') continue;
      const under = [p[1], q[1], q[2], p[2]];
      if (normalFor(...under.slice(0, 3))[1] > 0) under.reverse();
      face(out, 'metal', under, tint(ledge, 1.25));
      const over = [p[0], q[0], [q[2][0], y, q[2][2]], [p[2][0], y, p[2][2]]];
      if (normalFor(...over.slice(0, 3))[1] < 0) over.reverse();
      face(out, 'metal', over, tint(ledge, 1.1));
    }
  }

  // Far side of the floors, from the west edge round to the core.
  const rear = back.map(([x, z, t]) => (y) => {
    const shift = tilt(t, 3.4, y);
    return [x + FRONT[0] * shift, y, z + FRONT[1] * shift];
  });
  const line = [(y) => glass(0, y), ...rear, (y) => glass(1, y)];
  const tops = [bodyTop(0), ...back.map(([, , t]) => bodyTop(t)), ROOF];
  const colors = [plum, slab, slab, tint(slab, 1.3), slab, tint(cubeGlass, 0.62)];
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]];
    face(out, 'glass', [b(FOOT), a(FOOT), a(tops[i]), b(tops[i + 1])], colors[i]);
    // In the dark slot beside the core a pale fin steps from side to side with the floors.
    if (i === 3 && tier === 'master')
      for (let floor = 0; floor < FLOORS - 1; floor++) {
        const [y0, y1] = [FOOT + floor * FLOOR + 0.3, FOOT + (floor + 1) * FLOOR];
        const spot = (s, y) => {
          const [p, q] = [a(y), b(y)];
          const length = Math.sqrt((q[0] - p[0]) ** 2 + (q[2] - p[2]) ** 2);
          const away = [(p[2] - q[2]) / length, (q[0] - p[0]) / length];
          const sign = away[0] < 0 ? 0.08 : -0.08;
          return [p[0] + (q[0] - p[0]) * s + away[0] * sign, y, p[2] + (q[2] - p[2]) * s + away[1] * sign];
        };
        const s = 0.36 + (floor % 2) * 0.03;
        const fin = [spot(s, y0), spot(s + 0.03, y0), spot(s + 0.03, y1), spot(s, y1)];
        if (normalFor(...fin.slice(0, 3))[0] > 0) fin.reverse();
        face(out, 'metal', fin, tint(silver, 1.2));
      }
  }
  const rim = Array.from({ length: parts - 1 }, (_, i) => (parts - 1 - i) / parts);
  top(
    out,
    'roof',
    [...line.map((point, i) => point(tops[i])), ...rim.map((t) => glass(t, bodyTop(t)))],
    roof,
  );
  top(
    out,
    'metal',
    [...line.map((point) => point(FOOT)), ...rim.map((t) => glass(t, FOOT))],
    soffit,
    false,
  );
}

function core(out, tier) {
  // The dark core stands upright under the landing platform; its north face has round windows.
  const ring = wallRing([
    [-6.7, -2],
    [-3.42, 10.25],
    [6, 9],
    [13.2, -6.7],
    [12.6, -9.5],
  ]);
  shell(out, 'metal', atY(ring, 0.02), atY(ring, 77.4), slab, 'roof', roof);
  const crown = ring.map(([x, z]) => [x * 1.012 + 0.02, z * 1.012]);
  shell(out, 'deck', atY(crown, 77.4), atY(crown, 79.5), concrete, 'roof', roof);
  if (tier === 'master') {
    const i = ring.findIndex(([x]) => x === -6.7);
    const j = ring.findIndex(([x]) => x === -3.42);
    const forward = (i + 1) % ring.length === j;
    const wall = forward ? wallPoint(ring[i], ring[j]) : wallPoint(ring[j], ring[i]);
    const u = forward ? 2.6 : wall.length - 2.6;
    for (let floor = 0; floor < 18; floor++) {
      const y = FOOT + 1.9 + floor * FLOOR;
      const hex = Array.from({ length: 6 }, (_, k) =>
        wall.at(u + 0.42 * Math.cos((k * Math.PI) / 3), y + 0.42 * Math.sin((k * Math.PI) / 3), 0.06),
      );
      face(out, 'metal', [hex[0], hex[1], hex[2], hex[3]], tint(silver, 0.7));
      face(out, 'metal', [hex[0], hex[3], hex[4], hex[5]], tint(silver, 0.7));
    }
  }

  // Landing platform: a shallow dish on struts with a safety net round it.
  const [cx, cz] = [-1.7, 0.4];
  const count = { master: 32, district: 16, skyline: 10 }[tier];
  const circle = (r, y) =>
    Array.from({ length: count }, (_, i) => {
      const angle = (2 * Math.PI * i) / count;
      return [cx + r * Math.cos(angle), y, cz + r * Math.sin(angle)];
    });
  const rings = [circle(4.6, 82.4), circle(8.9, 84.1), circle(8.9, 84.6)];
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      face(
        out,
        'metal',
        [rings[k][j], rings[k][i], rings[k + 1][i], rings[k + 1][j]],
        k ? silver : tint(cooling, i % 2 ? 0.8 : 1.5),
      );
    }
  top(out, 'metal', rings[0], cooling, false);
  top(out, 'deck', rings[2], tint(paving, 0.55));
  const struts = { master: 8, district: 6, skyline: 3 }[tier];
  for (let i = 0; i < struts; i++) {
    const spot = (r, y, k) => {
      const angle = (2 * Math.PI * k) / struts;
      return [cx + r * Math.cos(angle), y, cz + r * Math.sin(angle)];
    };
    const size = tier === 'skyline' ? 0.7 : 0.3;
    beam(out, 'metal', spot(4.2, 79.3, i), spot(4.4, 82.6, i), size, size, tint(silver, 0.5));
    if (tier === 'master')
      beam(out, 'metal', spot(4.2, 79.4, i), spot(4.4, 82.5, i + 1), 0.18, 0.18, tint(silver, 0.5));
  }
  if (tier === 'skyline') return;
  const [low, high] = [circle(8.9, 84.35), circle(10, 85.1)];
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    const net = [low[i], low[j], high[j], high[i]];
    face(out, 'metal', net, tint(cubeGlass, 0.8));
    face(out, 'metal', net.toReversed(), tint(cubeGlass, 0.8));
  }
  for (const x of [-1.9, 1.9])
    box(out, 'metal', [cx + x - 0.3, 84.58, cz - 2.6], [cx + x + 0.3, 84.66, cz + 2.6], white);
  box(out, 'metal', [cx - 1.6, 84.58, cz - 0.3], [cx + 1.6, 84.66, cz + 0.3], white);
}

/** The orange stair tower in the gap between core and screen: a red shaft behind upright bars. */
function stair(out, tier) {
  const ring = wallRing([
    [-6.34, 38.28],
    [-10.72, 33.32],
    [-7.22, 26.89],
    [1.5, 28],
    [1.5, 38],
  ]);
  const height = 70;
  shell(out, 'metal', atY(ring, 0.02), atY(ring, height), tier === 'skyline' ? tint(orange, 0.7) : orangeDeep);
  if (tier === 'skyline') return;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    if (a[0] > 0 || b[0] > 0) continue;
    const { length, at } = wallPoint(a, b);
    // The last 1.6 m towards the screen is a solid panel.
    const south = a[1] > 38 ? 0 : b[1] > 38 ? length : undefined;
    const start = south === 0 ? 1.6 : 0;
    const end = south === length ? length - 1.6 : length;
    if (south !== undefined)
      patch(out, 'metal', at, start ? 0 : end, start || length, 0.1, height + 0.6, 0.12, orange);
    const bars = Math.round((end - start) / (tier === 'master' ? 0.5 : 1.3));
    const width = tier === 'master' ? 0.11 : 0.36;
    for (let k = 0; k <= bars; k++) {
      const u = start + width + ((end - start - 2 * width) * k) / bars;
      patch(out, 'metal', at, u - width, u + width, 0.1, height + 0.4, 0.1, orange);
    }
    for (let floor = 1; floor * FLOOR < height; floor += tier === 'master' ? 1 : 2) {
      const y = floor * FLOOR;
      patch(out, 'metal', at, start, end, y - 0.17, y + 0.17, 0.17, tint(orange, 0.8));
    }
  }
}

/** Panes, floor bands and posts of one glazed wall. */
function glazedWall(out, tier, wall, y0, y1, floors, bay, tones) {
  const { length, at } = wall;
  const step = (y1 - y0) / floors;
  const bays = Math.max(1, Math.round(length / bay));
  for (let floor = 0; floor < floors; floor++) {
    const y = y0 + floor * step;
    if (tones.band) patch(out, 'metal', at, 0, length, y, y + 0.95, 0.08, tones.band);
    if (floor && tones.gap && tier === 'master')
      patch(out, 'metal', at, 0, length, y - 0.28, y, 0.08, tones.gap);
    if (tones.line) patch(out, 'metal', at, 0, length, y - 0.07, y + 0.07, 0.14, tones.line);
    if (tones.pane && tier === 'master')
      for (let k = 0; k < bays; k++)
        if ((k * 5 + floor * 3) % 4 === 0)
          patch(
            out,
            'glass',
            at,
            (k * length) / bays,
            ((k + 1) * length) / bays,
            y + 0.95,
            y + step - 0.28,
            0.06,
            tones.pane,
          );
  }
  const every = tier === 'master' ? 1 : 2;
  for (let k = 0; k <= bays; k += every) {
    const u = Math.min(length - 0.09, Math.max(0.09, (k * length) / bays));
    patch(out, 'metal', at, u - 0.08, u + 0.08, y0, y1, 0.2, silver);
  }
}

function wing(out, tier) {
  const height = 25;
  const ring = wallRing([
    [4.46, -11.35],
    [-12.8, -9.3],
    [-16.27, -39.38],
    [11.17, -42.59],
    [12.63, -29.45],
  ]);
  shell(out, 'glass', atY(ring, 0.02), atY(ring, height), tier === 'skyline' ? tint(louvre, 1.5) : louvre, 'roof', roof);
  // Glazed end bay between the wing and the tower.
  const link = wallRing([
    [4, -11.6],
    [12.63, -11.94],
    [13.2, -6.7],
    [5, -6],
  ]);
  shell(out, 'glass', atY(link, 0.02), atY(link, height), louvreDark, 'roof', roof);
  // Six-storey range along Calle Carlos Villarán, 20 m high on the city map.
  const range = wallRing([
    [-17.73, 14.63],
    [-23.86, -31.5],
    [-15.5, -32.6],
    [-12.8, -9.3],
    [-10.3, -9.5],
    [-7.8, 13.46],
  ]);
  shell(out, 'glass', atY(range, 0.02), atY(range, 20), tint(louvre, 0.9), 'roof', roof);
  // Office cube hung out over the terrace: 16 m wide, three floors high.
  const cube = wallRing([
    [23.2, -27.5],
    [21.4, -43.5],
    [8.5, -42.1],
    [10.3, -26.1],
  ]);
  shell(out, 'glass', atY(cube, 15.9), atY(cube, 28.7), cubeGlass, 'roof', roof);
  for (let i = 0; i < 4; i++) {
    const wall = wallPoint(cube[i], cube[(i + 1) % 4]);
    const { length, at } = wall;
    const front = cube[i][0] > 20 && cube[(i + 1) % 4][0] > 20;
    if (tier === 'skyline') {
      if (front) patch(out, 'metal', at, 0, length, 15.9, 17.2, 0.14, silver);
      continue;
    }
    patch(out, 'metal', at, 0, length, 15.7, 17.1, 0.14, tint(silver, 0.85));
    patch(out, 'metal', at, 0, length, 27.5, 28.9, 0.14, tint(silver, 0.85));
    const bays = front ? 4 : 6;
    for (let k = 1; k < bays; k++)
      patch(out, 'metal', at, (k * length) / bays - 0.05, (k * length) / bays + 0.05, 17.1, 27.5, 0.1, tint(silver, 0.7));
    for (let k = 1; k < 5; k++) {
      const y = 17.1 + (10.4 * k) / 5;
      patch(out, 'metal', at, 0, length, y - 0.05, y + 0.05, 0.1, tint(silver, 0.7));
    }
    for (const u of [0.18, length - 0.18])
      patch(out, 'metal', at, u - 0.18, u + 0.18, 15.7, 28.9, 0.18, tint(silver, 0.85));
  }
  top(out, 'metal', atY(cube, 15.68), soffit, false);
  if (tier === 'skyline') return;
  const tones = {
    band: spandrel,
    gap: tint(cooling, 0.8),
    line: undefined,
    pane: louvreDark,
  };
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    // The west face stands against the core and the range.
    if (Math.max(a[1], b[1]) > -12 && Math.abs(a[1] - b[1]) < 4) continue;
    glazedWall(out, tier, wallPoint(a, b), 0.05, height, 6, 3.7, tones);
  }
  for (let i = 0; i < link.length; i++) {
    const [a, b] = [link[i], link[(i + 1) % link.length]];
    if (Math.max(a[0], b[0]) > 10 && Math.min(a[1], b[1]) < -11)
      glazedWall(out, tier, wallPoint(a, b), 0.05, height, 6, 3.7, tones);
  }
  for (let i = 0; i < range.length; i++) {
    const [a, b] = [range[i], range[(i + 1) % range.length]];
    if (Math.min(a[0], b[0]) > -13 && Math.max(a[1], b[1]) < 14) continue;
    glazedWall(out, tier, wallPoint(a, b), 0.05, 20, 5, 4.6, { band: tint(spandrel, 0.8) });
  }
  // Cooling plant along the terrace side of the roof.
  const { at } = wallPoint([12.63, -29.45], [4.46, -11.35]);
  for (const [u, size, tall] of [
    [17, 3.4, 3.2],
    [12.6, 2.6, 2.4],
    [8.8, 2.9, 2.8],
    [5.2, 2.9, 2.8],
  ]) {
    const [x, , z] = at(u, 0, 4.2);
    const [x2, , z2] = at(u, 0, -4.2);
    const [px, pz] = x < x2 ? [x, z] : [x2, z2];
    box(out, 'metal', [px - size / 2, height - 0.02, pz - size / 2], [px + size / 2, height + tall, pz + size / 2], u > 15 ? slab : tint(silver, 0.45));
    if (u < 15)
      box(out, 'metal', [px - size / 2 + 0.3, height + 0.4, pz - size / 2 - 0.05], [px + size / 2 + 0.05, height + tall - 0.5, pz + size / 2 - 0.3], cooling);
  }
}

/** Folded wedge of polished granite on Calle Villaran: a ramp that rises from the north, and in front of it a taller block whose south face leans back in a curve. */
function graniteWedge(out, tier) {
  const FOLD = 30.2;
  const joint = tint(granito, 0.55);
  const line = (points, width, color) => {
    const [a, b] = points;
    const normal = points[2];
    const along = [0, 1, 2].map((k) => b[k] - a[k]);
    const length = Math.sqrt(along.reduce((sum, v) => sum + v * v, 0));
    const across = [
      normal[1] * along[2] - normal[2] * along[1],
      normal[2] * along[0] - normal[0] * along[2],
      normal[0] * along[1] - normal[1] * along[0],
    ].map((v) => (v / length) * width);
    const lift = (q, s) => q.map((v, k) => v + normal[k] * 0.035 + across[k] * s);
    const q = [lift(a, -0.5), lift(b, -0.5), lift(b, 0.5), lift(a, 0.5)];
    const n = normalFor(q[0], q[1], q[2]);
    if (n[0] * normal[0] + n[1] * normal[1] + n[2] * normal[2] < 0) q.reverse();
    face(out, 'granite', q, color);
  };

  // The ramp: a triangle in plan that starts low at its north tip.
  const [tip, west, east] = [
    [-18.61, 22.81],
    [-19.5, FOLD],
    [-12.1, FOLD],
  ];
  const [low, high] = [1.6, 11.4];
  const crown = [
    [tip[0] + 0.15, low, tip[1] + 0.1],
    [west[0] + 0.9, high, west[1]],
    [east[0], high, east[1]],
  ];
  const plinth = [tip, west, east].map(([x, z]) => [x, 0.02, z]);
  const outside = (points, away) => {
    const n = normalFor(points[0], points[1], points[2]);
    face(out, 'granite', n[0] * away[0] + n[1] * away[1] + n[2] * away[2] < 0 ? points.toReversed() : points, granito);
  };
  outside([plinth[0], plinth[1], crown[1], crown[0]], [-1, 0, 0]);
  outside([plinth[0], plinth[2], crown[2], crown[0]], [1, 0, -1]);
  top(out, 'granite', crown, granito);
  if (tier === 'master') {
    const at = (s, y) => {
      const lean = y / (low + (high - low) * s);
      return [0, 1, 2].map((k) => {
        const [a, b] = [plinth[0][k] + (plinth[1][k] - plinth[0][k]) * s, crown[0][k] + (crown[1][k] - crown[0][k]) * s];
        return k === 1 ? y : a + (b - a) * lean;
      });
    };
    const normal = normalFor(plinth[0], plinth[1], crown[1]).map((v, _, n) => (n[0] < 0 ? v : -v));
    for (let k = 1; k < 7; k++) line([at(k / 7, 0.05), at(k / 7, low + ((high - low) * k) / 7), normal], 0.045, joint);
    for (let y = 1.15; y < high - 0.3; y += 1.15) line([at(Math.max(0, (y - low) / (high - low)), y), at(1, y), normal], 0.045, joint);
  }

  // The block in front: its plan draws back towards the fold as it rises.
  const plan = [
    [-20.3, FOLD],
    [-20.07, 33.61],
    [-18.9, 36.7],
    [-15.39, 37.4],
    [-11.6, 36.6],
    [-8.97, 35.36],
    [-10.2, 32.4],
    [-12.1, FOLD],
  ];
  const heights = tier === 'master' ? [2.3, 4.2, 7, 9.8, 11.6, 12.6] : [2.3, 7, 12.6];
  const depth = { 2.3: 1, 4.2: 0.92, 7: 0.76, 9.8: 0.55, 11.6: 0.38, 12.6: 0.24 };
  const outer = wallRing(plan);
  const level = (y) => outer.map(([x, z]) => [x, y, FOLD + (z - FOLD) * depth[y]]);
  const rings = heights.map(level);
  for (let i = 0; i + 1 < rings.length; i++)
    for (let k = 0; k < outer.length; k++) {
      const n = (k + 1) % outer.length;
      const wall = [rings[i][k], rings[i][n], rings[i + 1][n], rings[i + 1][k]];
      face(out, 'granite', wall, granito);
      const south = (outer[k][1] + outer[n][1]) / 2 > FOLD + 0.1;
      if (tier !== 'master' || !south) continue;
      const mix = (u, v) =>
        [0, 1, 2].map((q) => (wall[0][q] * (1 - u) + wall[1][q] * u) * (1 - v) + (wall[3][q] * (1 - u) + wall[2][q] * u) * v);
      const normal = normalFor(...wall.slice(0, 3));
      const width = Math.sqrt((outer[n][0] - outer[k][0]) ** 2 + (outer[n][1] - outer[k][1]) ** 2);
      const columnsHere = Math.max(1, Math.round(width / 1.15));
      for (let c = 0; c < columnsHere; c++) line([mix(c / columnsHere, 0), mix(c / columnsHere, 1), normal], 0.045, joint);
      const courses = Math.max(1, Math.round((heights[i + 1] - heights[i]) / 1.15));
      for (let r = 1; r <= courses; r++) if (r < courses || i + 2 < rings.length) line([mix(0, r / courses), mix(1, r / courses), normal], 0.045, joint);
    }
  top(out, 'granite', rings.at(-1), granito);
  // It hangs over a dark recess at street level.
  top(out, 'granite', rings[0], tint(granito, 0.6), false);
  const recess = wallRing(plan.map(([x, z]) => [-14.6 + (x + 14.6) * 0.84, FOLD + (z - FOLD) * 0.84]));
  recess.forEach(([x, z], k) => {
    const [u, v] = recess[(k + 1) % recess.length];
    face(out, 'granite', [[x, 0.02, z], [u, 0.02, v], [u, 2.3, v], [x, 2.3, z]], [0.02, 0.02, 0.023]);
  });
  // Grey steel plate that leans against the fold.
  if (tier === 'master') {
    const plate = [
      [-20.95, 0.05, 28.6],
      [-20.75, 0.05, 32.4],
      [-20.5, 4.6, 32],
      [-20.5, 4.6, 30.9],
      [-20.8, 2.9, 28.6],
    ];
    const steel = [0.26, 0.29, 0.33];
    const p = normalFor(...plate.slice(0, 3))[0] < 0 ? plate : plate.toReversed();
    for (let i = 1; i + 1 < p.length; i++) out.addTriangle('metal', pale, [p[0], p[i], p[i + 1]], normalFor(p[0], p[i], p[i + 1]), [p[0], p[i], p[i + 1]].map(([, y, z]) => [z, y]), steel);
    const back = p.toReversed();
    for (let i = 1; i + 1 < back.length; i++) out.addTriangle('metal', pale, [back[0], back[i], back[i + 1]], normalFor(back[0], back[i], back[i + 1]), [back[0], back[i], back[i + 1]].map(([, y, z]) => [z, y]), steel);
  }
}

function terrace(out, tier) {
  const ring = wallRing(podium);
  shell(out, 'stone', atY(ring, datum), atY(ring, 0), rubble, 'deck', paving);
  const lobby = wallRing([
    [-9, 14],
    [-6.5, 37.5],
    [-3.4, 46.3],
    [3.4, 38.6],
    [7.4, 31.8],
    [11.9, 23.4],
    [14.4, 15.2],
    [15.8, 8],
    [16.1, -0.6],
    [15.6, -6.8],
    [-5, -8],
  ]);
  shell(out, 'glass', atY(lobby, 0.02), atY(lobby, 5.45), lobbyGlass);
  if (tier !== 'skyline') {
    for (let i = 0; i < lobby.length; i++) {
      const [a, b] = [lobby[i], lobby[(i + 1) % lobby.length]];
      if (a[0] < -3.5 || b[0] < -3.5) continue;
      const { length, at } = wallPoint(a, b);
      patch(out, 'metal', at, 0, length, 4.6, 5.46, 0.12, tint(spandrel, 0.8));
      if (tier === 'district') continue;
      patch(out, 'metal', at, 0, length, 3.05, 3.17, 0.07, slab);
      const bays = Math.round(length / 2.4);
      for (let k = 0; k < bays; k++)
        patch(out, 'metal', at, (k * length) / bays, (k * length) / bays + 0.12, 0.05, 4.6, 0.07, slab);
    }
  }
  const columns = { master: 7, district: 5, skyline: 3 }[tier];
  for (let i = 0; i < columns; i++) {
    const [x, , z] = facade(0.03 + (0.94 * i) / (columns - 1), FOOT, -1.35);
    const sides = tier === 'master' ? 10 : 5;
    const round = Array.from({ length: sides }, (_, k) => {
      const angle = (2 * Math.PI * k) / sides;
      return [x + 0.55 * Math.cos(angle), z + 0.55 * Math.sin(angle)];
    });
    prism(out, 'deck', round, 0, FOOT, tint(concrete, 0.55));
  }

  // Crescent canopy, pointed at both ends, that runs out past the west edge of the screen.
  const inner = [0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.02].map((t) => facade(t, 0, 0.2)).map(([x, , z]) => [x, z]);
  const outer = [
    [-10.5, 52.6],
    [-6.6, 55.1],
    [-1.8, 55.3],
    [3.6, 52.0],
    [9.1, 45.4],
    [13.6, 37.4],
    [16.4, 29.8],
    [17.4, 23.4],
  ];
  const plan = [...inner, ...outer];
  const canopy = (inside, outside) =>
    plan.map(([x, z], i) => [x, i < inner.length ? inside : outside, z]);
  const lower = canopy(4.9, 5.05);
  const upper = canopy(5.45, 5.25);
  if (wallRing(plan) !== plan) {
    lower.reverse();
    upper.reverse();
  }
  shell(out, 'metal', lower, upper, canopyGrey);

  graniteWedge(out, tier);
  // Glazed doors between the wedge and the north range.
  box(out, 'glass', [-12.98, 0.02, 14.8], [-8.6, 3.4, 22.8], lobbyGlass);
  box(out, 'metal', [-13.4, 3.4, 14.8], [-8.5, 3.75, 23.1], canopyGrey);
  if (tier === 'master')
    for (const z of [14.9, 16.8, 18.8, 20.8, 22.7])
      box(out, 'metal', [-13.06, 0.03, z - 0.06], [-12.9, 3.42, z + 0.06], silver);
}

/** Strokes of the letters in a box one unit high: [x1, y1, x2, y2]; `width` is the advance. */
const glyphs = {
  I: { width: 0.36, strokes: [[0.09, 0, 0.09, 1]] },
  n: {
    width: 0.74,
    strokes: [
      [0.09, 0, 0.09, 0.7],
      [0.09, 0.58, 0.34, 0.66],
      [0.34, 0.66, 0.52, 0.5],
      [0.52, 0.5, 0.52, 0],
    ],
  },
  t: {
    width: 0.56,
    strokes: [
      [0.18, 0.12, 0.18, 0.94],
      [0.04, 0.63, 0.44, 0.63],
      [0.18, 0.12, 0.42, 0.06],
    ],
  },
  e: {
    width: 0.72,
    strokes: [
      [0.09, 0.35, 0.55, 0.35],
      [0.55, 0.35, 0.46, 0.6],
      [0.46, 0.6, 0.2, 0.6],
      [0.2, 0.6, 0.09, 0.35],
      [0.09, 0.35, 0.2, 0.08],
      [0.2, 0.08, 0.52, 0.08],
    ],
  },
  r: {
    width: 0.52,
    strokes: [
      [0.09, 0, 0.09, 0.7],
      [0.09, 0.5, 0.4, 0.64],
    ],
  },
  b: {
    width: 0.74,
    strokes: [
      [0.09, 0, 0.09, 1],
      [0.09, 0.62, 0.4, 0.62],
      [0.4, 0.62, 0.54, 0.35],
      [0.54, 0.35, 0.4, 0.07],
      [0.4, 0.07, 0.09, 0.07],
    ],
  },
  a: {
    width: 0.74,
    strokes: [
      [0.54, 0, 0.54, 0.7],
      [0.54, 0.62, 0.22, 0.62],
      [0.22, 0.62, 0.09, 0.35],
      [0.09, 0.35, 0.22, 0.07],
      [0.22, 0.07, 0.54, 0.07],
    ],
  },
  k: {
    width: 0.66,
    strokes: [
      [0.09, 0, 0.09, 1],
      [0.09, 0.28, 0.52, 0.68],
      [0.24, 0.42, 0.56, 0],
    ],
  },
};

/** Flat strokes, 0.16 of the cap height wide. `place(u, v)` turns letter units into a point. */
function lettering(out, place, color) {
  let offset = 0;
  for (const letter of 'Interbank') {
    for (const [x1, y1, x2, y2] of glyphs[letter].strokes) {
      const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
      const [nx, ny] = [(-(y2 - y1) / length) * 0.08, ((x2 - x1) / length) * 0.08];
      // Strokes run on a little so that the corners close.
      const [ex, ey] = [((x2 - x1) / length) * 0.03, ((y2 - y1) / length) * 0.03];
      const points = [
        [x1 - ex + nx, y1 - ey + ny],
        [x1 - ex - nx, y1 - ey - ny],
        [x2 + ex - nx, y2 + ey - ny],
        [x2 + ex + nx, y2 + ey + ny],
      ].map(([u, v]) => place(offset + u, v));
      face(out, 'metal', points, color);
    }
    offset += glyphs[letter].width;
  }
}

function signs(out, tier) {
  // Name and square emblem on the screen; one unit of the front is 66 m wide.
  const at = (u, y) => facade(u / 66, y, 0.4);
  const mark = [
    [4.8, 64.2],
    [11, 65.2],
    [11, 72.1],
    [4.8, 70.8],
  ];
  const hole = [
    [6.3, 66],
    [9.5, 66.6],
    [9.5, 70.2],
    [6.3, 69.4],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    screenFace(
      out,
      'metal',
      [mark[i], hole[i], hole[j], mark[j]].map(([u, y]) => at(u, y)),
      white,
    );
  }
  if (tier === 'skyline') {
    const band = [
      [13, 66.6],
      [43.5, 66.6],
      [43.5, 69.2],
      [13, 69.2],
    ];
    screenFace(
      out,
      'metal',
      band.map(([u, y]) => at(u, y)),
      tint(white, 0.75),
    );
  } else lettering(out, (u, v) => at(13 + u * 5.35, 66 + v * 5.1), white);

  // Light sign on an arm, 19 m long, that sticks out from the north edge of the core.
  const [x, z] = [-6.4, -1.2];
  const [dx, dz] = [-0.6, -0.8];
  const half = 0.55;
  const ring = wallRing(
    [
      [0, -half],
      [19, -half],
      [19, half],
      [0, half],
    ].map(([u, v]) => [x + dx * u - dz * v, z + dz * u + dx * v]),
  );
  shell(out, 'metal', atY(ring, 73.4), atY(ring, 77), tint(slab, 1.4));
  for (let i = 0; i < 4; i++) {
    const wall = wallPoint(ring[i], ring[(i + 1) % 4]);
    if (wall.length < 5) continue;
    patch(out, 'metal', wall.at, 0.25, 18.75, 73.75, 76.7, 0.06, signGreen);
    if (tier === 'master')
      lettering(out, (u, v) => wall.at(5 + u * 1.75, 74.45 + v * 1.6, 0.12), white);
  }
}

function interbank(out, tier) {
  terrace(out, tier);
  wing(out, tier);
  officeFloors(out, tier);
  core(out, tier);
  stair(out, tier);
  screen(out, tier);
  signs(out, tier);
}

export const buildMaster = outward((out) => interbank(out, 'master'), { maxTriangles: 16000 });
export const buildDistrict = outward((out) => interbank(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => interbank(out, 'skyline'), { maxTriangles: 1000 });
