/** Aché Cultural complex: striped glass shaft, wavy color bands, stepped office wing, concrete arch. */
import '../../../../../../../../packages/worldgen/scripts/install-deterministic-math.mjs';
import { prism } from '../../../../../../../../packages/worldgen/scripts/attraction-structure-kit.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import authoring from '../authoring.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.85, metallic: 0 },
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.75, metallic: 0 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.05 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'wine, teal and dark glazing',
    roughness: 0.3,
    metallic: 0.1,
  },
  colored: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'painted metal cladding',
    roughness: 0.5,
    metallic: 0.05,
  },
};

const tint = {
  concrete: rgb('a9a59b'),
  panel: rgb('c2bfb6'),
  recess: rgb('23232a'),
  white: rgb('d8d4cc'),
  line: rgb('6d7378'),
  wine: rgb('7d3553'),
  teal: rgb('3d5a68'),
  crown: rgb('4a2f3d'),
  dark: rgb('20262e'),
  purple: rgb('5a60ae'),
  sky: rgb('86a8cb'),
  mid: rgb('5a7eb8'),
  pink: rgb('b88cb4'),
  red: rgb('a2364c'),
  fin: rgb('c0452f'),
  hall: rgb('9fb0b4'),
  roof: rgb('77777a'),
};

const [main, gallery, cultural, lower] = authoring.layout.parts;
const FOOT = -6.2;

/**
 * The shaft and the office wing share one long axis. Points below are (u, w): u across it toward
 * the wing, w along it toward the street, both in meters from the model origin.
 */
const AXIS = [0.474, 0.8805];
const at = ([u, w]) => [AXIS[1] * u + AXIS[0] * w, -AXIS[0] * u + AXIS[1] * w];
const alongAxis = ([x, z]) => AXIS[0] * x + AXIS[1] * z;

const shaft = { left: -25.6, right: -12.7, front: 7.4, tip: 13, rear: -39.6, tail: -44.8 };
const SHAFT_BOTTOM = 29.6;
const SHAFT_FLOORS = 22;
const CROWN = 105.6;

/** Plan curves of the five bands, from the smooth violet wall round the street corner. */
const bands = [
  {
    from: 8.4,
    to: 12.4,
    color: tint.red,
    curve: [
      [-30, 9.2], [-28.5, 11], [-26.5, 12], [-24.5, 11.3], [-23, 11.6], [-21.5, 13.6], [-18, 14.4],
      [-14, 14.2], [-10.5, 12.6], [-8.3, 9], [-7.9, 5], [-8.4, 0],
    ],
  },
  {
    from: 12.4,
    to: 15.1,
    color: tint.sky,
    curve: [
      [-29.6, 9.2], [-28, 11.2], [-26.3, 12.2], [-24.2, 11.3], [-22.5, 11.4], [-20.5, 13],
      [-17.5, 14], [-14.5, 13.2], [-12.5, 11], [-10.5, 9.6], [-9.4, 6], [-9.2, 0],
    ],
  },
  {
    from: 15.1,
    to: 19.4,
    color: tint.mid,
    curve: [
      [-29.2, 9.2], [-27.6, 11.4], [-25.8, 12], [-23.5, 10.6], [-21, 10.8], [-18, 12],
      [-14.5, 13.4], [-11, 13.4], [-8.2, 11], [-7.2, 7.5], [-7.8, 3.5], [-8.6, 0],
    ],
  },
  {
    from: 19.4,
    to: 22.2,
    color: tint.pink,
    curve: [
      [-28.8, 9.2], [-27.4, 11], [-25.4, 11.4], [-23, 10.5], [-20.5, 12], [-17.5, 13.6],
      [-13.5, 13.6], [-10, 12.6], [-7.9, 10], [-7.2, 6.5], [-8, 2.5], [-8.6, 0],
    ],
  },
  {
    from: 22.2,
    to: 27.3,
    color: tint.sky,
    curve: [
      [-28.6, 9.2], [-27.2, 11.6], [-24.8, 12.4], [-22.4, 11], [-20.2, 10.8], [-17.8, 13],
      [-14.8, 13.6], [-12, 12], [-10, 9.6], [-9.2, 6], [-9.2, 0],
    ],
  },
];

/** Entrance wall seen from the street: x, z, top, and the height of the arch where it is open. */
const arch = [
  [-25.2, 21.5, 3.6], [-24.6, 24.2, 3.6], [-23.6, 27, 3.6], [-21.5, 28.6, 3.9], [-18.5, 29.2, 4.1],
  [-15.8, 29.3, 4], [-13.6, 29.3, 3.5], [-11.8, 29.2, 3.2], [-10.1, 29.1, 4], [-7.95, 28.8, 4.8, 0],
  [-7.85, 28.78, 4.8, 1.7], [-7.1, 28.6, 5, 3.1], [-5.7, 28.3, 5.3, 3.5], [-4.3, 28.1, 5.5, 3.1],
  [-3.2, 27.5, 5.5, 2.4], [-2, 26.8, 5.2, 2.6], [-0.8, 26, 4.8, 3.1], [1, 24.1, 4.4, 3.2],
  [2.7, 21.4, 4.6, 2.5], [4.4, 18.5, 5.2, 1.3], [6, 14.8, 6, 0], [8.2, 7.6, 7.2], [9.6, 5.4, 7.2],
];

function face(out, slot, points, color) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
}

/** A level surface over a ring, facing up or down: a prism without its sides. */
function cap(out, slot, polygon, y, up, color) {
  const level = {
    addQuad: () => {},
    addTriangle: (part, group, points, normal, ...rest) => {
      if (normal[1]) out.addTriangle(part, group, points, normal, ...rest);
    },
  };
  prism(level, slot, polygon, up ? y - 1 : y, up ? y : y + 1, color, { top: up, bottom: !up });
}

const signedArea = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [nx, nz] = ring[(i + 1) % ring.length];
    return sum + x * nz - nx * z;
  }, 0);
const wound = (ring) => (signedArea(ring) > 0 ? ring : [...ring].reverse());

/** Vertical walls round a ring, one style per edge; `grow` lifts trim off the wall behind it. */
function walls(out, polygon, y0, y1, styleOf, grow = 0) {
  const ring = wound(polygon);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.02) continue;
    const n = [(b[1] - a[1]) / length, 0, -(b[0] - a[0]) / length];
    const style = styleOf(n, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    if (!style) continue;
    const p = ([x, z], y) => [x + n[0] * grow, y, z + n[2] * grow];
    face(out, style[0], [p(b, y0), p(a, y0), p(a, y1), p(b, y1)], style[1]);
  }
}

function smooth(points, steps) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map(
      (k) => points[Math.max(0, Math.min(points.length - 1, i + k))],
    );
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push(
        p1.map(
          (v, k) =>
            v +
            0.5 *
              t *
              (p2[k] -
                p0[k] +
                t * (2 * p0[k] - 5 * v + 4 * p2[k] - p3[k] + t * (3 * (v - p2[k]) + p3[k] - p0[k]))),
        ),
      );
    }
  }
  return [...out, points.at(-1)];
}

/** Rounded shaft plan; `inset` pulls every side in. */
function shaftRing(segments, inset = 0) {
  const middle = (shaft.left + shaft.right) / 2;
  const half = (shaft.right - shaft.left) / 2 - inset;
  const ring = [];
  for (let i = 0; i <= segments; i++) {
    const a = (Math.PI * i) / segments;
    ring.push([middle + half * Math.cos(a), shaft.front + (shaft.tip - shaft.front - inset) * Math.sin(a)]);
  }
  for (let i = 0; i <= segments; i++) {
    const a = Math.PI + (Math.PI * i) / segments;
    ring.push([middle + half * Math.cos(a), shaft.rear + (shaft.rear - shaft.tail - inset) * Math.sin(a)]);
  }
  return ring.map(at);
}

function tower(out, detail) {
  const master = detail === 'master';
  const segments = master ? 12 : detail === 'district' ? 6 : 4;
  const ring = shaftRing(segments);
  const floors = detail === 'skyline' ? 6 : SHAFT_FLOORS;
  const step = (CROWN - SHAFT_BOTTOM) / floors;
  prism(out, 'panel', shaftRing(segments, 2.6), 26.6, SHAFT_BOTTOM + 0.1, tint.recess, {
    top: false,
    bottom: false,
  });
  cap(out, 'colored', ring, SHAFT_BOTTOM, false, tint.recess);
  for (let floor = 0; floor < floors; floor++) {
    const y = SHAFT_BOTTOM + floor * step;
    walls(out, ring, y, y + step / 2, () => ['glass', tint.wine]);
    walls(out, ring, y + step / 2, y + step, () => ['glass', tint.teal]);
    if (detail === 'skyline') continue;
    walls(out, ring, y - 0.02, y + 0.16, () => ['steel', tint.white], 0.05);
    if (master)
      walls(out, ring, y + step / 2 - 0.08, y + step / 2 + 0.08, () => ['steel', tint.white], 0.05);
  }
  walls(out, ring, CROWN, 109.4, () => ['glass', tint.crown]);
  cap(out, 'roof', ring, 109.4, true, tint.roof);
  const [x, z] = at([-19.1, -16]);
  box(out, 'steel', [x - 3, 109.38, z - 5], [x + 3, main.height, z + 5], tint.line);

  // The core that swells out of the west side, and the red fin in front of it.
  const core = [
    [-25.4, -25], [-27.7, -22], [-29.2, -18.4], [-29.4, -15], [-28.7, -11.7], [-25.4, -11.7],
  ].map(at);
  prism(out, 'glass', detail === 'skyline' ? core.filter((_, i) => i !== 2) : core, 26.6, 107.4, tint.dark, {
    bottom: false,
  });
  const outer = (y) => -28.5 - ((y - 71) / 37.7) * 5.4;
  const fin = (u, y, w) => {
    const [px, pz] = at([u, w]);
    return [px, y, pz];
  };
  const [low, high, back, front] = [71, 108.7, -11.8, 9.5];
  const inner = -25.4;
  const corner = [
    [inner, low], [outer(low), low], [outer(high), high], [inner, high],
  ];
  const paint = tint.fin;
  face(out, 'colored', corner.map(([u, y]) => fin(u, y, front)).reverse(), paint);
  face(out, 'colored', corner.map(([u, y]) => fin(u, y, back)), paint);
  for (const [a, b] of corner.map((point, i) => [point, corner[(i + 1) % 4]]))
    face(out, 'colored', [fin(...a, back), fin(...b, back), fin(...b, front), fin(...a, front)].reverse(), paint);
}

function culturalBlocks(out, detail) {
  const steps = { master: 4, district: 1, skyline: 1 }[detail];
  const body = [
    ...cultural.ring.slice(0, 3), [-6.2, 9.3], [-9.5, 13], [-16, 15.5], [-25.5, 18], [-34.8, 6.6],
    ...cultural.ring.slice(18),
  ];
  prism(out, 'colored', body, FOOT, 27, tint.purple, { bottom: false });
  prism(out, 'panel', gallery.ring, FOOT, gallery.height, tint.panel, { bottom: false });
  const stair = [[-14, -7], [-8.9, -7], [-8.9, 1.5], [-14, 1.5]].map(at);
  prism(out, 'concrete', stair, 26.8, 30.6, tint.concrete, { bottom: false });
  const violet = smooth(
    [[-27.6, 10.4], [-29.5, 10.5], [-31.5, 10.2], [-33.4, 9], [-34.7, 6.5], [-34.9, 2], [-34.9, -11.8]],
    detail === 'master' ? 3 : 1,
  );
  prism(out, 'colored', [...violet, [-27.6, -11.8]].map(at), FOOT, 26.8, tint.purple, { bottom: false });
  for (const { from, to, color, curve } of bands) {
    const plan = smooth(detail === 'skyline' ? curve.filter((_, i) => i % 2 === 0 || i === 11) : curve, steps);
    const ring = [...plan, [-14, 0], [-27, 6]].map(at);
    walls(out, ring, from, to, (_, [x, z]) => {
      const u = AXIS[1] * x - AXIS[0] * z;
      // The top band stands free above the roof of the blocks behind it.
      const hidden = to < 27 && (alongAxis([x, z]) < 0.05 || (u < -14 && alongAxis([x, z]) < 7.9));
      return hidden ? null : ['colored', color];
    });
    cap(out, 'roof', ring, from, false, tint.recess);
    cap(out, 'roof', ring, to, true, tint.recess);
    if (detail !== 'master') continue;
    for (let i = 3; i < plan.length - 2; i += 2) {
      const [a, b, c] = [plan[i - 1], plan[i], plan[i + 1]].map(at);
      const length = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const t = [(c[0] - a[0]) / length, (c[1] - a[1]) / length];
      const n = [-t[1], t[0]];
      const p = (side, y) => [b[0] + t[0] * side * 0.035 + n[0] * 0.05, y, b[1] + t[1] * side * 0.035 + n[1] * 0.05];
      face(out, 'steel', [p(-1, from), p(1, from), p(1, to), p(-1, to)], tint.recess);
    }
  }
}

/** Keep the part of a ring between two distances along the axis. */
function between(ring, low, high) {
  const cut = (points, inside, limit) => {
    const kept = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      const [wa, wb] = [alongAxis(a), alongAxis(b)];
      if (inside(wa)) kept.push(a);
      if (inside(wa) !== inside(wb)) {
        const t = (limit - wa) / (wb - wa);
        kept.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    return kept;
  };
  return cut(cut(ring, (w) => w >= low, low), (w) => w <= high, high);
}

/** Office wing: three flat soffits carry each upper part farther out over the ends. */
function wing(out, detail) {
  const [r0, r1, r2, r3, r4, , ...rest] = lower.ring;
  const plan = [r0, r1, r2, r3, r4, [-5, -4.8], [-8.2, -4.4], [-10.4, -5.6], [-12.2, -7.9], ...rest];
  const ring = detail === 'skyline' ? [r0, r1, r2, r4, [-9.8, -3.5], rest[0], rest[3], rest[6]] : plan;
  const steps = [
    [FOOT, 15, -48.1, 10.2],
    [15, 19, -53, 15.1],
    [19, 23.1, -57.9, 20],
    [23.1, 33.3, -90, 90],
  ];
  const style = (n, middle) => {
    const w = alongAxis(middle);
    const end = Math.abs(n[0] * AXIS[0] + n[2] * AXIS[1]) > 0.75 && (w > 5 || w < -46);
    return end ? ['panel', tint.panel] : ['glass', tint.dark];
  };
  for (const [y0, y1, low, high] of steps) {
    const level = between(ring, low, high);
    walls(out, level, y0, y1, style);
    if (y1 > 30) cap(out, 'roof', level, y1, true, tint.roof);
    if (y0 > 0) cap(out, 'panel', level, y0, false, tint.panel);
    if (detail === 'skyline') continue;
    const pitch = detail === 'master' ? 2.04 : 6.12;
    for (let y = 2.7; y < y1 - 0.2; y += pitch)
      if (y > y0 + 0.2)
        walls(out, level, y, y + (detail === 'master' ? 0.1 : 0.2), (n, m) =>
          style(n, m)[0] === 'glass' ? ['steel', tint.line] : null, 0.05);
  }
}

function entrance(out, detail) {
  const points = detail === 'skyline' ? arch.filter((p, i) => [0, 2, 5, 9, 12, 16, 20, 22].includes(i)) : arch;
  const inward = points.map((_, i) => {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / length, -(b[0] - a[0]) / length];
  });
  const p = (i, y, depth = 0) => [points[i][0] + inward[i][0] * depth, y, points[i][1] + inward[i][1] * depth];
  const thick = 0.4;
  for (let i = 0; i < points.length - 1; i++) {
    const j = i + 1;
    const [topA, topB] = [points[i][2], points[j][2]];
    const open = points[i][3] !== undefined && points[j][3] !== undefined;
    const [lowA, lowB] = open ? [points[i][3], points[j][3]] : [-1.6, -1.6];
    face(out, 'concrete', [p(i, lowA), p(j, lowB), p(j, topB), p(i, topA)], tint.concrete);
    face(out, 'concrete', [p(j, lowB, thick), p(i, lowA, thick), p(i, topA, thick), p(j, topB, thick)], tint.concrete);
    face(out, 'concrete', [p(i, topA), p(j, topB), p(j, topB, thick), p(i, topA, thick)], tint.concrete);
    if (open)
      face(out, 'concrete', [p(i, lowA, thick), p(j, lowB, thick), p(j, lowB), p(i, lowA)], tint.concrete);
  }

  // Skylit hall between the shaft and the wing, with the low vestibule in front of it.
  const hall = [
    [-7.5, 19.6], [-2, 18], [3, 13], [6.5, 7.8], [9.6, 5], [4.4, -3.7], [2.6, -6.9], [-9.4, -3.6],
    [-12.4, -6.5], [-6.2, 7.5], [-6.2, 9.3], [-9.5, 13],
  ];
  prism(out, 'glass', hall, -1.6, 6.7, tint.hall, { bottom: false });
  const back = (from, to, depth) =>
    points.map((_, i) => i).filter((i) => points[i][0] >= from && points[i][0] <= to)
      .map((i) => p(i, 0, depth)).map(([x, , z]) => [x, z]);
  const left = [...back(-26, -7.9, 0.3), [-8, 18], [-16, 15.5], [-25, 18]];
  prism(out, 'roof', left, 2.9, 3.05, tint.roof);
  const right = [...back(-7.96, 8.3, 0.3), [6.2, 7.9], [3, 12.9], [-2, 17.9], [-7.6, 19.5]];
  prism(out, 'roof', right, 3.75, 3.95, tint.roof);
  if (detail === 'skyline') return;
  const roofLine = (a, b, half = 0.09) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [(-(b[1] - a[1]) / length) * half, ((b[0] - a[0]) / length) * half];
    face(out, 'steel', [
      [a[0] + n[0], 6.76, a[1] + n[1]], [b[0] + n[0], 6.76, b[1] + n[1]],
      [b[0] - n[0], 6.76, b[1] - n[1]], [a[0] - n[0], 6.76, a[1] - n[1]],
    ], tint.white);
  };
  for (const [a, b] of [
    [[-10, -3], [-4, 18.2]], [[-10, -3], [2.4, 13]], [[-4, -4.6], [2.4, 13]], [[-4, -4.6], [6.2, 7.8]],
    [[2, -6], [6.2, 7.8]], [[-4, 18.2], [-6, 9]], [[-6, 9], [2.4, 13]], [[-6, 9], [6.2, 7.8]],
    [[-8, 2.6], [6, 0]], [[-9.6, -2], [4, -3.6]],
  ]) roofLine(a, b);
  walls(out, hall, 6.45, 6.7, () => ['steel', tint.white], 0.05);

  // Behind the arch: a dark steel screen with portholes, then the glazed doors.
  const screen = [[-8.6, 27.3], [-3.4, 26.4]];
  const doors = [[-3.4, 26.4], [0.2, 23.2], [3.4, 17.6], [5, 13.4]];
  const wallOf = (slot, color, line, y0, y1, forward = 0) => {
    for (let i = 0; i < line.length - 1; i++) {
      const [a, b] = [line[i], line[i + 1]];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
      const q = ([x, z], y) => [x + n[0] * forward, y, z + n[1] * forward];
      face(out, slot, [q(a, y0), q(b, y0), q(b, y1), q(a, y1)], color);
    }
  };
  wallOf('colored', tint.recess, screen, -1.6, 3.8);
  wallOf('glass', tint.dark, doors, -1.6, 3.8);
  // Their inner sides, seen from the side through the gap between the two roofs.
  wallOf('colored', tint.recess, [...screen].reverse(), -1.6, 3.8, 0.1);
  wallOf('glass', tint.dark, [...doors].reverse(), -1.6, 3.8, 0.1);
  wallOf('steel', tint.white, doors, 2.25, 2.5, 0.05);
  if (detail !== 'master') return;
  wallOf('steel', tint.white, doors, 3.1, 3.18, 0.05);
  for (let i = 0; i < doors.length - 1; i++)
    for (const t of [0.05, 0.5]) {
      const [a, b] = [doors[i], doors[i + 1]];
      const start = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const end = [start[0] + ((b[0] - a[0]) / length) * 0.09, start[1] + ((b[1] - a[1]) / length) * 0.09];
      wallOf('steel', tint.white, [start, end], 0, 3.8, 0.06);
    }
  for (const x of [-7.4, -6.6, -5.8, -5, -4.2]) {
    const z = 27.3 - ((x + 8.6) / 5.2) * 0.9 + 0.05;
    const disc = Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 8;
      return [x + 0.24 * Math.cos(a), 1.05 + 0.24 * Math.sin(a), z - 0.24 * Math.cos(a) * 0.173];
    });
    face(out, 'steel', disc.slice(0, 4), tint.white);
    face(out, 'steel', [disc[0], disc[3], disc[4], disc[7]], tint.white);
    face(out, 'steel', disc.slice(4), tint.white);
  }
}

function complex(out, detail) {
  culturalBlocks(out, detail);
  tower(out, detail);
  wing(out, detail);
  entrance(out, detail);
}

export const buildModel = (out) => complex(out, 'master');
export const buildDistrict = (out) => complex(out, 'district');
export const buildSkyline = (out) => complex(out, 'skyline');
