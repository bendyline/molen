/**
 * Flagey Radio House (Joseph Diongre, 1935-1938), Ixelles. Metres, +X east, +Z south, y = 0 at the
 * placement level; the square lies 1 to 2.6 m lower and the rue du Belvedere corner 1.8 m higher.
 * Levels, tower position and bay widths were measured in two open photographs (see
 * reference-rights/open-review.md) with cameras solved on the mapped outline of way 150276000.
 */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';

export const surfaces = {
  foundation: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92 },
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.86 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.93 },
  coping: { graph: 'stone_limestone', slot: 'trim', roughness: 0.85 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.65, metallic: 0.22 },
  window: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.28, metallic: 0.21 },
};
const BRICK = rgb('cdae82');
const BRICK_LOW = rgb('bda076');
const PIER = rgb('6d7986'); // blue-grey glazed brick between the windows
const SILL = rgb('cfc9bb');
const TILE = rgb('d6b795'); // pale tiles on canopies and on the ledge under the top floor
const COPING = rgb('5d5c58');
const PORTAL = rgb('a9aaa4');
const STONE = rgb('666c70');
const FRAME = rgb('4a453d');
const GLASS = rgb('3f4f60');
const SHOP = rgb('2f363c');
const NEW_GLASS = rgb('86a3b0');
const WHITE = rgb('e6e6e0');
const ROOF = rgb('8b8a84');

const FOOT = -4;
const CANOPY = 4.22;
const EDGE = 6.55; // lower edge of the brick front above the mezzanine
const LEDGE = 18.4;
const PARAPET = 22.7;
const FLOORS = [
  [8.1, 10.2],
  [11.8, 13.9],
  [15.55, 17.65],
];
const TOP = [19, 20.95];
const SET = -1; // the top floor stands one metre behind the front

// Mapped corners: north end of the front on the square, and east end of the rue du Belvedere side.
const NORTH = [6.8342, -43.9557];
const EAST = [41.7259, 21.867];
const REAR = [
  [32.6729, 8.4761],
  [13.8126, -21.1347],
  [14.3784, -21.3233],
  [13.4354, -22.8321],
  [18.3391, -26.0384],
];
const CORNER_W = [-44.47, -10.24];
const CORNER_S = [-11.82, 46.33];

const minus = (a, b) => [a[0] - b[0], a[1] - b[1]];
const unit = (v) => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l];
};
function fillet(before, corner, after, radius, steps) {
  const a = unit(minus(before, corner));
  const b = unit(minus(after, corner));
  const half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2;
  const mid = unit([a[0] + b[0], a[1] + b[1]]);
  const centre = corner.map((n, i) => n + (mid[i] * radius) / Math.sin(half));
  const tangent = radius / Math.tan(half);
  const from = corner.map((n, i) => n + a[i] * tangent - centre[i]);
  const turn = Math.PI - 2 * half;
  const sign = from[0] * b[1] - from[1] * b[0] > 0 ? 1 : -1;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (sign * turn * i) / steps;
    return [
      centre[0] + from[0] * Math.cos(t) - from[1] * Math.sin(t),
      centre[1] + from[0] * Math.sin(t) + from[1] * Math.cos(t),
    ];
  });
}

/** A wall line walked with the outside on the right hand; `push` moves out along mitred normals. */
function track(points, closed = false) {
  const n = points.length;
  const edges = closed ? n : n - 1;
  const normals = Array.from({ length: edges }, (_, i) => {
    const d = unit(minus(points[(i + 1) % n], points[i]));
    return [-d[1], d[0]];
  });
  const mitre = points.map((_, i) => {
    const a = normals[closed ? (i + edges - 1) % edges : Math.max(0, i - 1)];
    const b = normals[Math.min(i, edges - 1)];
    const k = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
  });
  const at = [0];
  for (let i = 0; i < edges; i++)
    at.push(at[i] + Math.hypot(...minus(points[(i + 1) % n], points[i])));
  const length = at.at(-1);
  const place = (i, push) => {
    const k = i % n;
    return [points[k][0] + mitre[k][0] * push, points[k][1] + mitre[k][1] * push];
  };
  const point = (s, push = 0) => {
    let i = 0;
    while (i < edges - 1 && at[i + 1] <= s + 1e-6) i++;
    const t = (s - at[i]) / (at[i + 1] - at[i]);
    const a = place(i, push);
    const b = place(i + 1, push);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const cuts = (s0, s1) => [s0, ...at.filter((s) => s > s0 + 1e-3 && s < s1 - 1e-3), s1];
  const near = (p) => {
    let best = [Infinity, 0];
    for (let i = 0; i < edges; i++) {
      const a = points[i];
      const d = minus(points[(i + 1) % n], a);
      const l2 = d[0] ** 2 + d[1] ** 2;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l2));
      const gap = Math.hypot(a[0] + d[0] * t - p[0], a[1] + d[1] * t - p[1]);
      if (gap < best[0]) best = [gap, at[i] + t * Math.sqrt(l2)];
    }
    return best[1];
  };
  return { point, cuts, near, length };
}

function strip(out, slot, line, s0, s1, y0, y1, push, color) {
  if (s1 - s0 < 1e-3 || y1 - y0 < 1e-3) return;
  const cut = line.cuts(s0, s1);
  for (let i = 1; i < cut.length; i++) {
    const [ax, az] = line.point(cut[i - 1], push);
    const [bx, bz] = line.point(cut[i], push);
    quad4(out, slot, [ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], color);
  }
}
/** Level surface between two offsets, seen from above (up) or from below. */
function shelf(out, slot, line, s0, s1, y, inner, outer, up, color) {
  const cut = line.cuts(s0, s1);
  for (let i = 1; i < cut.length; i++) {
    const [ax, az] = line.point(cut[i - 1], outer);
    const [bx, bz] = line.point(cut[i], outer);
    const [cx, cz] = line.point(cut[i], inner);
    const [dx, dz] = line.point(cut[i - 1], inner);
    const ring = [
      [ax, y, az],
      [bx, y, bz],
      [cx, y, cz],
      [dx, y, dz],
    ];
    quad4(out, slot, ...(up ? ring : ring.reverse()), color);
  }
}
function end(out, slot, line, s, y0, y1, inner, outer, forward, color) {
  const [ax, az] = line.point(s, outer);
  const [bx, bz] = line.point(s, inner);
  const ring = [
    [ax, y0, az],
    [bx, y0, bz],
    [bx, y1, bz],
    [ax, y1, az],
  ];
  quad4(out, slot, ...(forward ? ring : ring.reverse()), color);
}
/** Bar that follows the wall line: front, top, underside and both ends. */
function bar(out, slot, line, s0, s1, y0, y1, inner, outer, color, { ends = true } = {}) {
  strip(out, slot, line, s0, s1, y0, y1, outer, color);
  shelf(out, slot, line, s0, s1, y1, inner, outer, true, color);
  shelf(out, slot, line, s0, s1, y0, inner, outer, false, color);
  if (!ends) return;
  end(out, slot, line, s0, y0, y1, inner, outer, false, color);
  end(out, slot, line, s1, y0, y1, inner, outer, true, color);
}

/**
 * Brick wall with one row of windows: `openings` are [from, to, bay] along the line. The glass
 * lies back from the front, parted by blue-grey piers every `bay` metres, over a pale sill.
 */
function storey(out, line, tier, s0, s1, y0, y1, push, [sill, head], openings, options = {}) {
  const { color = BRICK, pier = PIER, half = 0.24, panes = 4, transom = 0.68 } = options;
  const deep = tier >= 2 ? 0.2 : 0;
  if (tier === 0) {
    // Skyline: one wall with the windows of a floor joined into long bands just in front of it.
    strip(out, 'brick', line, s0, s1, y0, y1, push, color);
    const bands = [];
    for (const [from, to] of openings) {
      if (bands.length && from - bands.at(-1)[1] < 2.5) bands.at(-1)[1] = to;
      else bands.push([from, to]);
    }
    for (const [from, to] of bands) strip(out, 'window', line, from, to, sill, head, push + 0.05, GLASS);
    return;
  }
  strip(out, 'brick', line, s0, s1, y0, sill, push, color);
  strip(out, 'brick', line, s0, s1, head, y1, push, color);
  let s = s0;
  for (const [from, to, bay = 3.55] of openings) {
    strip(out, 'brick', line, s, from, sill, head, push, color);
    s = to;
    strip(out, 'window', line, from, to, sill, head, push - deep, GLASS);
    if (tier < 2) continue;
    shelf(out, 'brick', line, from, to, head, push - deep, push, false, color);
    end(out, 'brick', line, from, sill, head, push - deep, push, true, color);
    end(out, 'brick', line, to, sill, head, push - deep, push, false, color);
    bar(out, 'coping', line, from - 0.05, to + 0.05, sill - 0.14, sill, push - deep, push + 0.07, SILL);
    const count = Math.max(1, Math.round((to - from) / bay));
    const step = (to - from) / count;
    for (let i = 0; i < count; i++) {
      const a = from + i * step;
      if (i > 0 && pier) {
        strip(out, 'coping', line, a - half, a + half, sill, head, push - 0.05, pier);
        end(out, 'coping', line, a - half, sill, head, push - deep, push - 0.05, false, pier);
        end(out, 'coping', line, a + half, sill, head, push - deep, push - 0.05, true, pier);
      }
      if (tier < 3) continue;
      const p = push - deep + 0.05;
      const lo = a + (i > 0 && pier ? half : 0);
      const hi = a + step - (i < count - 1 && pier ? half : 0);
      for (let j = 1; j < panes; j++) {
        const m = lo + ((hi - lo) * j) / panes;
        strip(out, 'metal', line, m - 0.035, m + 0.035, sill, head, p, FRAME);
      }
      const y = sill + (head - sill) * transom;
      strip(out, 'metal', line, lo, hi, y - 0.035, y + 0.035, p + 0.01, FRAME);
    }
  }
  strip(out, 'brick', line, s, s1, sill, head, push, color);
}

function flat(out, ring, y, color = ROOF) {
  extrudeCap(out, 'roof', ring, y, true, color);
}
/** Level cap over any simple ring, also with inward corners. */
function extrudeCap(out, slot, ring, y, up, color) {
  const index = earcut(ring.flat());
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = index.slice(i, i + 3).map((k) => [ring[k][0], y, ring[k][1]]);
    const rises = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0;
    if (rises === up) tri(out, slot, a, b, c, color);
    else tri(out, slot, a, c, b, color);
  }
}
function extrude(out, slot, ring, y0, y1, color, { top = true, bottom = false } = {}) {
  const line = track(outwardRing(ring), true);
  strip(out, slot, line, 0, line.length, y0, y1, 0, color);
  if (top) extrudeCap(out, slot, ring, y1, true, color);
  if (bottom) extrudeCap(out, slot, ring, y0, false, color);
}
/** Roof with a low upstand behind a dark coping; far levels keep the plain top. */
function roofed(out, tier, ring, y, color = BRICK) {
  if (tier < 2) return flat(out, ring, y);
  const line = track(outwardRing(ring), true);
  const inner = [];
  for (const s of line.cuts(0, line.length).slice(0, -1)) inner.push(line.point(s, -0.36));
  bar(out, 'coping', line, 0, line.length, y - 0.12, y, -0.36, 0.05, COPING, { ends: false });
  const back = track(inner, true);
  const cut = back.cuts(0, back.length);
  for (let i = 1; i < cut.length; i++) {
    const [ax, az] = back.point(cut[i - 1]);
    const [bx, bz] = i === cut.length - 1 ? inner[0] : back.point(cut[i]);
    quad4(out, 'brick', [bx, y - 0.6, bz], [ax, y - 0.6, az], [ax, y, az], [bx, y, bz], color);
  }
  flat(out, inner, y - 0.6);
}

const meet = (p, d, q, e) => {
  const k = d[0] * e[1] - d[1] * e[0];
  const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / k;
  return [p[0] + d[0] * t, p[1] + d[1] * t];
};
const NW = unit(minus(CORNER_W, NORTH));
const SW = unit(minus(CORNER_S, CORNER_W));
const SE = unit(minus(EAST, CORNER_S));
const inward = (d, by) => [d[1] * by, -d[0] * by];
const shift = (p, v) => [p[0] + v[0], p[1] + v[1]];

function plan(tier) {
  const steps = [2, 5, 9, 12][tier];
  const line = track([
    NORTH,
    ...fillet(NORTH, CORNER_W, CORNER_S, 6, steps),
    ...fillet(CORNER_W, CORNER_S, EAST, 6.4, steps),
    EAST,
  ]);
  const west = line.near(CORNER_W);
  const south = line.near(CORNER_S);
  return {
    line,
    west,
    south,
    brickEnd: line.near([10.6, 36.1]),
    portal: [line.near([-32.7725, 11.871]), line.near([-25.0398, 25.0732])],
    bay: [line.near([-22.9651, -25.6611]), line.near([-31.0751, -20.3802])],
    along: (s0, s1, push) => line.cuts(s0, s1).map((s) => line.point(s, push)),
  };
}

/** Ground beside the front, for shop windows only: the square falls to the north, the south corner rises. */
const groundAt = (P, s) => {
  const stops = [
    [0, -2.6],
    [P.west, -0.7],
    [P.portal[0], -0.1],
    [P.portal[1], 0.65],
    [P.south, 1.85],
    [P.brickEnd, 1.5],
    [P.line.length, 0.3],
  ];
  const i = Math.max(1, stops.findIndex((e) => e[0] >= s));
  const [a, b] = [stops[i - 1], stops[i]];
  return a[1] + ((b[1] - a[1]) * (s - a[0])) / (b[0] - a[0]);
};

function lowerFront(out, tier, P) {
  const { line, west, south, portal, bay, brickEnd } = P;
  const back = -0.4;
  const total = line.length;
  // Street level: dark stone piers and shop glass under the canopies.
  strip(out, 'foundation', line, 0, total, FOOT, CANOPY - 0.3, back, STONE);
  // Mezzanine: broad brick piers between single windows; the front above projects over it.
  const single = (from, to, pitch, width) => {
    const count = Math.round((to - from) / pitch);
    return Array.from({ length: count }, (_, i) => {
      const middle = from + ((i + 0.5) * (to - from)) / count;
      return [middle - width / 2, middle + width / 2, 9];
    });
  };
  const rows = [
    ...single(0.3, bay[0] - 0.4, 5.5, 4.4),
    ...single(bay[1] + 0.4, west - 3, 5, 3.9),
    [west - 2.2, west + 2.2, 9],
    ...single(west + 3, portal[0] - 0.4, 5, 3.9),
    ...single(portal[1] + 0.6, south - 3.1, 5.2, 4.1),
    [south - 2.2, south + 2.2, 9],
    ...single(south + 3.1, brickEnd, 5, 3.8),
    ...single(brickEnd + 1, total - 1, 3.1, 1.5),
  ];
  storey(out, line, tier, 0, total, CANOPY - 0.3, EDGE, back, [4.85, 6.35], rows, {
    color: BRICK_LOW,
    transom: 0.99,
  });
  shelf(out, 'brick', line, 0, total, EDGE, back, 0, false, BRICK);
  // Brick returns close the recess at both ends of the front.
  for (const s of [0, total - 0.35]) bar(out, 'brick', line, s, s + 0.35, FOOT, EDGE, back, 0, BRICK_LOW);
  // Closes the slit between the canopies, which end at the front, and the recessed wall.
  bar(out, 'coping', line, 0, line.near([7, 39]), CANOPY - 0.3, CANOPY - 0.12, back, 0.03, TILE);
  if (tier > 0)
    for (const [from, to] of rows) {
      const middle = (from + to) / 2;
      if (middle > portal[0] && middle < portal[1]) continue;
      if (middle > bay[0] && middle < bay[1]) continue;
      const floor = Math.max(groundAt(P, from), groundAt(P, to)) + (middle > brickEnd ? 0.9 : 0.45);
      const head = middle > brickEnd ? 2.7 : 3.35;
      if (head - floor < 0.8) continue;
      strip(out, 'window', line, from, to, floor, head, back + 0.03, SHOP);
      if (tier < 3) continue;
      for (const m of [0.33, 0.67]) {
        const s = from + (to - from) * m;
        strip(out, 'metal', line, s - 0.04, s + 0.04, floor, head, back + 0.05, FRAME);
      }
    }
  // Doors on the square, under the projecting bay.
  const mid = (bay[0] + bay[1]) / 2;
  strip(out, 'window', line, mid - 3.2, mid + 3.2, groundAt(P, mid) - 0.1, 2.6, back + 0.03, SHOP);
  if (tier >= 2)
    for (let i = 0; i <= 6; i++) {
      const s = mid - 3.2 + (6.4 * i) / 6;
      strip(out, 'metal', line, s - 0.05, s + 0.05, groundAt(P, mid) - 0.1, 2.6, back + 0.06, FRAME);
    }
}

function upperFront(out, tier, P) {
  const { line, west, south, portal, bay, brickEnd } = P;
  const gap = 0.9;
  const cornerW = [west - 2.25, west + 2.25, 9];
  const cornerS = [south - 2.25, south + 2.25, 9];
  const east = [south + 2.25 + gap, line.near([5.4, 38.48]), 3.6];
  const last = [east[1] + 1.1, brickEnd - 0.9, 4];
  const square = [
    [0.5, bay[0] - 0.05, 3.55],
    [bay[1] - 0.35, cornerW[0] - gap, 3.4],
  ];
  FLOORS.forEach(([sill, head], floor) => {
    const y0 = floor === 0 ? EDGE : (FLOORS[floor - 1][1] + sill) / 2;
    const y1 = floor === 2 ? LEDGE : (head + FLOORS[floor + 1][0]) / 2;
    const side =
      floor === 0
        ? [
            [cornerW[1] + gap, portal[0] - 0.4, 3.55],
            [portal[1] + 0.35, cornerS[0] - gap, 3.6],
          ]
        : [[cornerW[1] + gap, cornerS[0] - gap, 3.57]];
    storey(out, line, tier, 0, brickEnd, y0, y1, 0, [sill, head], [
      ...square,
      cornerW,
      ...side,
      cornerS,
      east,
      ...(floor === 0 ? [] : [last]),
    ]);
  });
  // Top floor behind the tiled ledge.
  storey(out, line, tier, 0, brickEnd, LEDGE, PARAPET, SET, TOP, [
    ...square,
    cornerW,
    [cornerW[1] + gap, cornerS[0] - gap, 3.57],
    cornerS,
    east,
    last,
  ]);
  const ledge = (from, to) => {
    if (tier === 0) return bar(out, 'coping', line, from, to, LEDGE - 0.2, LEDGE + 0.1, SET, 0.4, TILE, { ends: false });
    shelf(out, 'coping', line, from, to, LEDGE + 0.25, SET, 0.1, true, TILE);
    strip(out, 'coping', line, from, to, LEDGE - 0.02, LEDGE + 0.25, 0.1, TILE);
    bar(out, 'coping', line, from, to, LEDGE - 0.3, LEDGE - 0.02, 0, 0.45, TILE);
  };
  ledge(0, bay[0]);
  ledge(bay[1], brickEnd);
}

/** Bowed bay over the doors on the square: stone frame below, four round brick shafts above. */
function squareBay(out, tier, P) {
  const { line, bay } = P;
  const a = line.point(bay[0]);
  const b = line.point(bay[1]);
  const F = facade(a, minus(b, a));
  const width = Math.hypot(...minus(b, a));
  if (tier === 0) {
    fbox(out, 'coping', F, 0, width, CANOPY, 7.95, -1, 0.95, PORTAL);
    fbox(out, 'brick', F, 0.7, width - 0.7, 7.95, 22.9, -1.2, 0.8, BRICK);
    for (const [sill, head] of [...FLOORS, TOP])
      fbox(out, 'window', F, 1.4, width - 1.4, sill, head, 0, 0.85, GLASS);
    return;
  }
  // Openings as shares of the width, measured along the front: narrow, broad, narrow.
  const rows = [
    [1.62, 2.75],
    [3.35, 6.05],
    [6.6, 7.8],
  ].map((r) => r.map((n) => (n * width) / 9.67));
  const frame = track([
    F.P(0, 0, -0.42),
    F.P(0, 0, 0.75),
    F.P(1.2, 0, 0.95),
    F.P(width - 1.2, 0, 0.95),
    F.P(width, 0, 0.75),
    F.P(width, 0, -0.42),
  ].map(([x, , z]) => [x, z]));
  const uOf = (l, u, d) => {
    const [x, , z] = F.P(u, 0, d);
    return l.near([x, z]);
  };
  const stone = (l, y0, y1, d, sill, head, color, slot) => {
    const deep = tier >= 2 ? 0.25 : 0;
    strip(out, slot, l, 0, l.length, y0, sill, 0, color);
    strip(out, slot, l, 0, l.length, head, y1, 0, color);
    let s = 0;
    for (const [from, to] of rows) {
      const f = uOf(l, from, d);
      const t = uOf(l, to, d);
      strip(out, slot, l, s, f, sill, head, 0, color);
      strip(out, 'window', l, f, t, sill, head, -deep, GLASS);
      s = t;
      if (tier < 2) continue;
      shelf(out, slot, l, f, t, head, -deep, 0, false, color);
      shelf(out, slot, l, f, t, sill, -deep, 0, true, SILL);
      end(out, slot, l, f, sill, head, -deep, 0, true, color);
      end(out, slot, l, t, sill, head, -deep, 0, false, color);
      if (tier < 3) continue;
      const panes = to - from > 2 ? 4 : 2;
      for (let j = 1; j < panes; j++) {
        const m = f + ((t - f) * j) / panes;
        strip(out, 'metal', l, m - 0.035, m + 0.035, sill, head, -deep + 0.05, FRAME);
      }
      const y = sill + (head - sill) * 0.68;
      strip(out, 'metal', l, f, t, y - 0.035, y + 0.035, -deep + 0.06, FRAME);
    }
    strip(out, slot, l, s, l.length, sill, head, 0, color);
  };
  stone(frame, CANOPY - 0.3, 7.95, 0.95, 4.95, 6.7, PORTAL, 'coping');
  const lid = (l, y, slot, color) =>
    extrudeCap(out, slot, l.cuts(0, l.length).map((s) => l.point(s)), y, true, color);
  lid(frame, 7.95, 'coping', PORTAL);
  const bow = tier >= 2 ? 10 : 6;
  const curve = track([
    F.P(0.72, 0, -1.4),
    ...Array.from({ length: bow + 1 }, (_, i) => {
      const t = i / bow;
      return F.P(0.72 + (width - 1.44) * t, 0, 0.3 + 0.5 * Math.sin(Math.PI * t));
    }),
    F.P(width - 0.72, 0, -1.4),
  ].map(([x, , z]) => [x, z]));
  const levels = [...FLOORS, TOP];
  levels.forEach(([sill, head], i) => {
    const y0 = i === 0 ? 7.95 : (levels[i - 1][1] + sill) / 2;
    const y1 = i === 3 ? 22.9 : (head + levels[i + 1][0]) / 2;
    stone(curve, y0, y1, 0.7, sill, head, BRICK, 'brick');
  });
  lid(curve, 22.9, 'roof', ROOF);
  for (const u of [1.3, 3.05, 6.33, 8.1]) {
    const at = (u * width) / 9.67;
    const [x, , z] = F.P(at, 0, 0.3 + 0.5 * Math.sin((Math.PI * (at - 0.72)) / (width - 1.44)));
    lathe(out, 'brick', [x, z], [[7.95, 0.3, 0.3], [21.3, 0.3, 0.3]], tier >= 2 ? 10 : 5, BRICK);
  }
  if (tier === 3) {
    const rail = curve.cuts(1.8, curve.length - 1.8).map((s) => curve.point(s, -0.1));
    for (let i = 1; i < rail.length; i++) {
      beam(out, 'metal', [rail[i - 1][0], 23.45, rail[i - 1][1]], [rail[i][0], 23.45, rail[i][1]], 0.05, 0.05, WHITE);
      beam(out, 'metal', [rail[i][0], 22.9, rail[i][1]], [rail[i][0], 23.45, rail[i][1]], 0.04, 0.04, WHITE);
    }
  }
}

/** Main entrance on Place Sainte-Croix: three tall openings in a grey stone frame over the doors. */
function mainPortal(out, tier) {
  const a = [-32.7725, 11.871];
  const b = [-25.0398, 25.0732];
  const F = facade(a, minus(b, a));
  const w = Math.hypot(...minus(b, a));
  const top = 11.5;
  const box = (slot, u0, u1, y0, y1, d0, d1, color) =>
    fbox(out, slot, F, u0 * w, u1 * w, y0, y1, d0, d1, color, { bottom: true });
  const back = -1.3;
  if (tier === 0) {
    box('coping', 0, 1, FOOT, top, back, 0, PORTAL);
    box('window', 0.11, 0.89, 4.9, 10, -0.5, 0.05, GLASS);
    box('window', 0.28, 0.73, 0.3, 3.6, -0.5, 0.05, SHOP);
    return;
  }
  box('coping', 0, 0.276, FOOT, 4.8, back, 0, PORTAL);
  box('coping', 0.732, 1, FOOT, 4.8, back, 0, PORTAL);
  box('coping', 0.276, 0.732, 3.7, 4.8, back, 0, PORTAL);
  for (const [u0, u1] of [
    [0, 0.11],
    [0.23, 0.29],
    [0.7, 0.765],
    [0.89, 1],
  ])
    box('coping', u0, u1, 4.8, 10, back, 0, PORTAL);
  box('coping', 0, 1, 10, 10.95, back, 0, PORTAL);
  box('coping', -0.006, 1.006, 10.95, top, back, 0.14, PORTAL);
  // Tall windows set deep in the frame; a pale brick floor edge shows behind the glass.
  for (const [u0, u1, panes] of [
    [0.11, 0.23, 2],
    [0.29, 0.7, 6],
    [0.765, 0.89, 2],
  ]) {
    box('window', u0, u1, 4.8, 10, back, -0.6, GLASS);
    if (tier < 2) continue;
    box('brick', u0, u1, 6.9, 7.55, -0.62, -0.54, BRICK);
    for (let i = 1; i < panes; i++) {
      const u = u0 + ((u1 - u0) * i) / panes;
      fbox(out, 'metal', F, u * w - 0.04, u * w + 0.04, 4.8, 10, -0.6, -0.5, FRAME);
    }
    for (const y of [5.8, 8.7]) fbox(out, 'metal', F, u0 * w, u1 * w, y - 0.04, y + 0.04, -0.6, -0.51, FRAME);
  }
  // Doors behind the open porch, up three steps.
  box('window', 0.276, 0.732, 0.62, 3.7, back, -1.15, SHOP);
  for (let i = 0; i < 3; i++) box('foundation', 0.276, 0.732, FOOT, 0.2 + i * 0.14, back, -0.25 - i * 0.3, PORTAL);
  if (tier >= 2) {
    for (let i = 1; i < 8; i++) {
      const u = 0.276 + (0.456 * i) / 8;
      fbox(out, 'metal', F, u * w - 0.05, u * w + 0.05, 0.62, 3.7, -1.15, -1.05, FRAME);
    }
    for (const [u0, u1] of [
      [0.11, 0.225],
      [0.775, 0.888],
    ]) {
      box('window', u0, u1, 1.9, 3, -0.1, 0.03, SHOP);
      box('coping', u0 - 0.006, u1 + 0.006, 1.78, 1.9, -0.1, 0.12, SILL);
    }
  }
}

function mass(out, tier, P) {
  const { line, brickEnd, along, bay } = P;
  const total = line.length;
  // Lower body over the whole plan; the studios in the middle are kept as one plain roof.
  const cutSE = line.point(brickEnd);
  const innerSE = shift(cutSE, inward(SE, 3.5));
  const farEast = meet(innerSE, SE, EAST, minus(REAR[0], EAST));
  const body = [...along(0, brickEnd, 0), innerSE, farEast, ...REAR];
  flat(out, body, LEDGE);
  const rear = outwardRing([...along(0, total, 0), ...REAR]);
  const start = rear.findIndex((p) => Math.hypot(...minus(p, EAST)) < 1e-6);
  const walk = [...rear.slice(start), ...rear.slice(0, start)].slice(0, REAR.length + 2);
  // The low studio roof beside the street ends at `farEast`; the end wall steps up there.
  const steps = [walk[0], farEast, ...walk.slice(1)];
  for (let i = 1; i < steps.length; i++) {
    const [a, b] = [steps[i - 1], steps[i]];
    const top = i === 1 ? 15.6 : LEDGE;
    quad4(out, 'foundation', [a[0], FOOT, a[1]], [b[0], FOOT, b[1]], [b[0], 1, b[1]], [a[0], 1, a[1]], STONE);
    quad4(out, 'brick', [a[0], 1, a[1]], [b[0], 1, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], BRICK_LOW);
  }
  // Rue du Belvedere: plain studio wall with small windows, a glazed storey set back above it.
  const wallTop = 15.6;
  const high = tier >= 2 ? 0.02 : 0.03;
  strip(out, 'brick', line, brickEnd, total, EDGE, wallTop, 0, BRICK);
  flat(out, [cutSE, EAST, farEast, innerSE], wallTop);
  quad4(out, 'brick', [cutSE[0], wallTop, cutSE[1]], [innerSE[0], wallTop, innerSE[1]], [innerSE[0], LEDGE, innerSE[1]], [cutSE[0], LEDGE, cutSE[1]], BRICK);
  if (tier > 0) {
    bar(out, 'coping', line, brickEnd, total, EDGE - 0.02, EDGE + 0.2, 0, 0.12, SILL);
    strip(out, 'coping', line, brickEnd + 5, total - 3, 11.1, 14.1, high, rgb('8d7c60'));
    for (let s = brickEnd + 2.5; s < total - 1; s += 6.5) strip(out, 'window', line, s, s + 0.7, 8.2, 9.2, high, GLASS);
  }
  if (tier === 3)
    for (let y = 11.3; y < 14; y += 0.3) bar(out, 'metal', line, brickEnd + 5, total - 3, y, y + 0.08, 0.02, 0.1, FRAME);
  const depth = inward(SE, 11);
  // The end wall follows the slanting boundary with the neighbour.
  const farBack = meet(shift(innerSE, depth), SE, EAST, minus(REAR[0], EAST));
  const glass = track([innerSE, farEast]);
  const roof = 22.4;
  extrude(out, 'brick', [shift(innerSE, inward(SE, 0.06)), shift(farEast, inward(SE, 0.06)), farBack, shift(innerSE, depth)], wallTop, roof, BRICK_LOW, { top: false });
  flat(out, [innerSE, farEast, farBack, shift(innerSE, depth)], roof);
  strip(out, 'window', glass, 0, glass.length, wallTop, roof, 0, NEW_GLASS);
  if (tier > 0)
    for (const y of [wallTop + 0.1, 18.9, 19.3, roof - 0.15]) bar(out, 'metal', glass, 0, glass.length, y, y + 0.14, 0, 0.12, WHITE);
  if (tier === 3) {
    for (let s = 0; s <= glass.length; s += 1.6) strip(out, 'metal', glass, s, Math.min(glass.length, s + 0.07), wallTop, roof, 0.03, WHITE);
    for (const y of [18, 18.3, 21.4, 21.7]) bar(out, 'metal', glass, 0, glass.length, y, y + 0.05, 0.35, 0.6, WHITE);
  }

  // Top floor round the two street fronts, 13 to 15 m deep.
  const rearWall = unit(minus(REAR.at(-1), NORTH));
  const northTop = line.point(0, SET);
  const innerNW = shift(NORTH, inward(NW, 13.5));
  const innerSW = shift(CORNER_W, inward(SW, 15));
  const innerS = shift(CORNER_S, inward(SE, 13));
  const top = [
    ...along(0, brickEnd, SET),
    meet(line.point(brickEnd), inward(SE, 1), innerS, SE),
    meet(innerS, SE, innerSW, SW),
    meet(innerNW, NW, innerSW, SW),
    meet(innerNW, NW, NORTH, rearWall),
  ];
  const outer = track(top, true);
  const front = outer.near(line.point(brickEnd, SET));
  strip(out, 'brick', outer, front, outer.length, LEDGE - 0.01, PARAPET, 0, BRICK);
  roofed(out, tier, top, PARAPET);
  // Lift and stair heads, the seventh storey over the square and its plant room.
  const cap = line.near([-30.05, -19.7]);
  const e = line.point(cap, SET);
  const upper = [northTop, e, shift(e, inward(NW, 12)), meet(innerNW, NW, NORTH, rearWall)];
  const wing = track(upper, true);
  const square = track([northTop, e]);
  storey(out, square, tier, 0, square.length, PARAPET, 26, 0, [22.95, 24.65], [
    [0.5, bay[0] - 0.05, 3.55],
    [bay[0] + 1.7, bay[0] + 6.1, 9],
  ]);
  strip(out, 'brick', wing, square.length, wing.length, PARAPET - 0.6, 26, 0, BRICK);
  roofed(out, tier, upper, 26);
  const Q = facade(northTop, minus(e, northTop));
  const w = square.length;
  fbox(out, 'metal', Q, w - 11.5, w - 0.4, 25.35, 26.85, -7, -0.6, rgb('8f9291'));
  fbox(out, 'brick', Q, w, w + 4.2, PARAPET - 0.6, 24.2, -6, -2.4, BRICK);
}

function clocks(out, P) {
  for (const s of [P.west - 5.2, P.west + 5.2]) {
    const [x, z] = P.line.point(s, SET);
    const [x1, z1] = P.line.point(s + 0.5, SET);
    const F = facade([x, z], [x1 - x, z1 - z]);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      const at = (r) => F.P(r * Math.sin(a), 21.85 + r * Math.cos(a), 0.06);
      beam(out, 'metal', at(0.55), at(0.78), 0.1, 0.06, FRAME);
    }
    beam(out, 'metal', F.P(0, 21.85, 0.07), F.P(-0.3, 22.15, 0.07), 0.09, 0.05, FRAME);
    beam(out, 'metal', F.P(0, 21.85, 0.07), F.P(0.4, 21.6, 0.07), 0.07, 0.05, FRAME);
  }
}

const circle = (centre, radius, facets, start) =>
  track(
    Array.from({ length: facets }, (_, i) => {
      const a = (start * Math.PI) / 180 - (i * 2 * Math.PI) / facets;
      return [centre[0] + radius * Math.cos(a), centre[1] + radius * Math.sin(a)];
    }),
    true,
  );
/** Round storey with a window band between two compass angles (0 east, 90 south). */
function round(out, tier, centre, radius, y0, y1, row, [from, to], facets) {
  // The ring runs from the end of the window band back to its beginning, then round the rear.
  const line = circle(centre, radius, facets, to);
  const band = (line.length * (to - from)) / 360;
  storey(out, line, tier, 0, line.length, y0, y1, 0, row, [[0, band, 1.7]], { pier: FRAME, half: 0.09, panes: 2 });
  if (tier > 0) bar(out, 'coping', line, 0, line.length, y1 - 0.1, y1, -0.2, 0.08, COPING, { ends: false });
  extrudeCap(out, 'roof', line.cuts(0, line.length).slice(0, -1).map((e) => line.point(e)), y1 - 0.02, true, ROOF);
}

function tower(out, tier) {
  const facets = [8, 14, 24, 32][tier];
  const wide = [73, 321];
  const base = PARAPET - 0.6;
  for (const [centre, radius, y0, y1, row] of [
    [[-36.9, -9.85], 3.87, base, 26.2, [23.1, 24.85]],
    [[-36.85, -9.8], 3.85, 26.1, 29.5, [26.65, 28.3]],
    [[-36.8, -9.6], 3.6, 29.4, 33.1, [30.15, 31.65]],
    [[-36.95, -9.45], 2.85, 33, 36.8, [34, 35.25]],
  ])
    round(out, tier, centre, radius, y0, y1, row, wide, facets);
  // Stair head beside the round storeys, and the slim shaft with its glazed corner.
  const F = facade([-33.05, -7.4], [-NW[0], -NW[1]]); // +u north-east, +d south-east
  const box = (slot, u0, u1, y0, y1, d0, d1, color) => fbox(out, slot, F, u0, u1, y0, y1, d0, d1, color);
  box('brick', -3.4, 0.4, base, 36.1, -2.1, 1.35, BRICK);
  box('brick', -1.25, 1.25, base, 36.1, -1.25, 1.25, BRICK);
  const slot = [-1.25, 0.05, -1.25, -0.55];
  box('brick', slot[1], 1.25, 36.1, 43.9, -1.25, 1.25, BRICK);
  box('brick', -1.25, slot[1], 36.1, 43.9, slot[3], 1.25, BRICK);
  box('window', slot[0] + 0.12, slot[1] + 0.02, 36.1, 43.3, slot[2] + 0.12, slot[3] + 0.02, GLASS);
  box('brick', slot[0], slot[1], 43.3, 43.9, slot[2], slot[3], BRICK);
  if (tier >= 2) {
    for (let y = 36.8; y < 43.2; y += 0.95) box('metal', slot[0] + 0.08, slot[1], y, y + 0.08, slot[2] + 0.08, slot[3], FRAME);
    for (const y of [26.9, 30.4, 34]) box('window', -2.6, -1.75, y, y + 1.3, 1.2, 1.38, GLASS);
    for (const y of [27, 30.5, 34.1]) box('window', -1.1, -0.35, y, y + 1.3, -2.13, -1.9, GLASS);
  }
  const hub = [-33.05, -7.4];
  const sides = [4, 6, 8, 12][tier];
  lathe(out, 'coping', hub, [[43.9, 1.5, 1.5], [44.1, 1.8, 1.8], [44.3, 1.8, 1.8]], tier >= 2 ? 8 : 6, COPING, { capBottom: true });
  lathe(out, 'metal', hub, [[44.3, 0.45, 0.45], [49.4, 0.33, 0.33], [51.2, 0.3, 0.3], [51.25, 0.05, 0.05], [53.2, 0.04, 0.04]], sides, WHITE);
  if (tier < 2) return;
  lathe(out, 'metal', hub, [[49.5, 0.4, 0.4], [49.6, 0.95, 0.95], [49.75, 0.95, 0.95]], sides, WHITE, { capBottom: true });
  const rail = (radius, y0, y1, count) => {
    const at = (i, y) => {
      const a = (i * 2 * Math.PI) / count;
      return [hub[0] + radius * Math.cos(a), y, hub[1] + radius * Math.sin(a)];
    };
    for (let i = 0; i < count; i++) {
      beam(out, 'metal', at(i, y0), at(i, y1), 0.05, 0.05, WHITE);
      for (const y of [y1, (y0 + y1) / 2]) beam(out, 'metal', at(i, y), at(i + 1, y), 0.05, 0.05, WHITE);
    }
  };
  rail(1.7, 44.3, 45.4, 8);
  if (tier === 3) {
    rail(0.9, 49.75, 50.7, 8);
    for (const d of [0.62, 0.95]) beam(out, 'metal', [hub[0] + d, 44.3, hub[1]], [hub[0] + d, 50.3, hub[1]], 0.05, 0.05, WHITE);
    for (let y = 44.7; y < 50.2; y += 0.45) beam(out, 'metal', [hub[0] + 0.62, y, hub[1]], [hub[0] + 0.95, y, hub[1]], 0.04, 0.04, WHITE);
  }
}

function southPavilion(out, tier) {
  round(out, tier, [-9.77, 40.04], 4, PARAPET - 0.6, 26.1, [23.35, 24.75], [-40, 250], [8, 14, 24, 32][tier]);
}

function roofEdge(out, P) {
  const from = P.west + 6;
  const to = P.brickEnd - 1;
  const cut = P.line.cuts(from, to);
  const place = (s, y) => {
    const [x, z] = P.line.point(s, SET - 0.2);
    return [x, y, z];
  };
  for (let i = 1; i < cut.length; i++) beam(out, 'metal', place(cut[i - 1], 23.35), place(cut[i], 23.35), 0.05, 0.05, WHITE);
  for (let s = from; s <= to; s += 2.4) beam(out, 'metal', place(s, PARAPET), place(s, 23.35), 0.05, 0.05, WHITE);
  for (let i = 0; i < 5; i++) {
    const s = P.west + 10 + i * 6.6;
    beam(out, 'metal', place(s, PARAPET), place(s, 28.2), 0.1, 0.1, WHITE);
  }
}

/** The mapped tiled canopies: ways 1059808748, 1059808749, 1059808751, 1059808752 and 1329891338. */
const canopies = [
  { top: 4.55, bottom: 3.9, outer: [[-32.7725, -23.0207], [-28.8118, -25.6611], [-28.8118, -25.5077], [-24.6626, -28.113]], inner: [[-22.9651, -25.6611], [-31.0751, -20.3802]] },
  { top: CANOPY, bottom: 3.76, outer: [[-23.5309, -26.4156], [5.8912, -45.4645]], inner: [[6.8342, -43.9557], [-22.5879, -24.7181]] },
  { top: CANOPY, bottom: 3.78, outer: [[-44.0887, -4.1603], [-44.8431, -6.9894], [-44.6545, -9.4412], [-44.2773, -10.9501], [-42.9571, -13.2133], [-40.6939, -15.2879], [-31.4523, -21.1347]], inner: [[-30.5093, -19.6258], [-40.5053, -12.8361], [-41.2597, -11.8931], [-42.2027, -9.6298], [-42.3913, -7.3666], [-41.6369, -5.292], [-31.8295, 11.3052], [-34.2813, 12.6254]] },
  { top: 4.58, bottom: 3.9, outer: [[-34.0927, 16.9633], [-30.3207, 23.5644]], inner: [[-28.8118, 22.81], [-28.8118, 22.6768], [-27.1144, 21.6784], [-28.8118, 18.7079], [-28.8118, 18.6607], [-30.8865, 15.0772]] },
  { top: CANOPY + 0.03, bottom: 3.76, outer: [[7.0229, 39.5957], [-6.9338, 46.1968], [-8.254, 47.1398], [-10.5173, 46.9512], [-12.7805, 46.3854], [-14.2894, 45.4424], [-16.1754, 43.5564], [-26.5486, 25.8276]], inner: [[-24.2853, 24.5074], [-14.478, 41.6703], [-12.9691, 43.1792], [-11.4603, 44.1222], [-9.0085, 44.4994], [-6.5566, 43.9336], [6.2684, 38.0869]] },
];
function canopySlabs(out, tier) {
  for (const { top, bottom, outer, inner } of canopies) {
    const ring = [...outer, ...inner];
    extrude(out, 'coping', ring, bottom, top, TILE, { bottom: tier > 0 });
  }
}

function build(out, tier) {
  const P = plan(tier);
  lowerFront(out, tier, P);
  upperFront(out, tier, P);
  squareBay(out, tier, P);
  mainPortal(out, tier);
  mass(out, tier, P);
  southPavilion(out, tier);
  tower(out, tier);
  canopySlabs(out, tier);
  if (tier < 3) return;
  clocks(out, P);
  roofEdge(out, P);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
