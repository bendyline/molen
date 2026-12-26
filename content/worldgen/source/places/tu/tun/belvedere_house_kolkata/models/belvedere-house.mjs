/**
 * Belvedere House, the former residence of the Lieutenant-Governors of Bengal: the low-storeyed
 * south front with its arcaded loggia, four-column portico and broad stone stair, the one-storey
 * terrace, the tall house behind it with two tiers of columned verandas, and the north portico.
 */
import { box, profile, tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  facade,
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  plaster: { graph: 'concrete_plain', slot: 'wall', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.68, metallic: 0 },
  pane: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.6, metallic: 0 },
};

const white = rgb('e6e8e4');
const trim = rgb('f0f1ed');
const relief = rgb('d3d7d4');
const joint = rgb('c3c8c5');
const terrace = rgb('a9a79c');
const iron = rgb('40332f');
const wood = rgb('83503f');
const blind = rgb('332e34');
const louvre = rgb('97664f');
const handrail = rgb('b0764a');
const dark = rgb('26292a');
const shade = rgb('8f938f');
const stone = rgb('8c8578');
const gold = rgb('c79d2f');

// Heights above the ground of the house. The photograph of the south front gives them relative to
// the 52 m of the mapped front (reference-rights/open-review.md).
const BASE = -4.2;
const FLOOR = 3.3;
const SPRING = FLOOR + 3.95;
const CORNICE = FLOOR + 7.35;
const PARAPET = FLOOR + 8.8;
const ATTIC = FLOOR + 10.2;
const HOUSE = FLOOR + 11.8;
// The mapped outline (OpenStreetMap way 143609614) in the model frame: +X east, +Z south.
const WEST = -26.7;
const EAST = 25.4;
const FRONT = 36.1;
const BACK = 18.3;
const LOGGIA = 31;
const PORTICO = { x: -0.65, half: 5.65, front: 37.3 };
const BAY = (EAST - WEST - 2 * PORTICO.half) / 12;
const STAIR = { x0: -6.6, x1: 5.4, top: 45.8, landing: 50.2, turn: 51.7, toe: 58.7, drop: 1.3 };
// North side after two photographs of 2011 and 2018: columned pavilion, a lower neck, the main range.
const NORTH = { x0: -9.8, x1: 8, front: -32.7, wall: -30.9, neck: -24.9, back: -21, toe: -38.7 };
const NOTCH = -16;
const LEDGE = FLOOR + 4.7;

/** Walls of a footprint with a flat roof; a concave footprint names the convex parts of its roof. */
function block(out, footprint, y0, y1, color, roofParts = [footprint]) {
  const ring = outwardRing(footprint);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    quad4(out, 'plaster', F.P(0, y0), F.P(F.length, y0), F.P(F.length, y1), F.P(0, y1), color);
  }
  for (const part of roofParts)
    fan(
      out,
      'roof',
      outwardRing(part).map(([x, z]) => [x, y1, z]),
      terrace,
    );
}

/** A flat panel on a facade, `d` in front of the wall. */
const panel = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);

/** An upright bar without the hidden ends. */
function post(out, slot, F, u0, u1, y0, y1, d0, d1, color, free = true) {
  panel(out, slot, F, u0, u1, y0, y1, d1, color);
  if (free) quad4(out, slot, F.P(u1, y0, d0), F.P(u0, y0, d0), F.P(u0, y1, d0), F.P(u1, y1, d0), color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** Low segmental-arched opening of the ground storey: dark reveal, wooden leaves. */
function groundWindow(out, F, u, width, y0, y1, leaf = wood, detail = true) {
  const outline = (half, bottom, top) => [
    [u - half, bottom],
    [u + half, bottom],
    [u + half, top - 0.32],
    [u + half * 0.55, top - 0.07],
    [u, top],
    [u - half * 0.55, top - 0.07],
    [u - half, top - 0.32],
  ];
  const at = (points, d) => points.map(([a, y]) => F.P(a, y, d));
  fan(out, 'pane', at(outline(width / 2, y0, y1), 0.035), detail ? dark : leaf);
  if (!detail) return;
  fan(out, 'pane', at(outline(width / 2 - 0.16, y0 + 0.05, y1 - 0.14), 0.07), leaf);
  for (const side of [-1, 1])
    panel(
      out,
      'pane',
      F,
      u + side * width * 0.2 - width * 0.12,
      u + side * width * 0.2 + width * 0.12,
      y0 + 0.75,
      y1 - 0.45,
      0.105,
      dark,
    );
}

/** Tall shuttered window with a small moulded head. */
function shutter(out, F, u, y0, width, height, color = wood, head = true) {
  panel(out, 'pane', F, u - width / 2, u + width / 2, y0, y0 + height, 0.04, color);
  if (head)
    fbox(out, 'plaster', F, u - width * 0.66, u + width * 0.66, y0 + height + 0.1, y0 + height + 0.28, 0, 0.16, trim);
}

/** Arcade wall with real openings: cells of [u0, u1, centre, half width]. */
function arcade(out, F, cells, thickness, steps, { spring = SPRING, top = CORNICE, detail = false } = {}) {
  for (const [u0, u1, centre, half] of cells) {
    const arc = Array.from({ length: steps + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / steps);
      return [centre + half * Math.cos(a), spring + half * Math.sin(a)];
    });
    panel(out, 'plaster', F, u0, centre - half, FLOOR, spring, 0, white);
    panel(out, 'plaster', F, centre + half, u1, FLOOR, spring, 0, white);
    panel(out, 'plaster', F, u0, centre - half, spring, top, 0, white);
    panel(out, 'plaster', F, centre + half, u1, spring, top, 0, white);
    for (let i = 0; i < steps; i++) {
      const [ua, ya] = arc[i];
      const [ub, yb] = arc[i + 1];
      quad4(out, 'plaster', F.P(ua, ya), F.P(ub, yb), F.P(ub, top), F.P(ua, top), white);
      quad4(out, 'plaster', F.P(ub, yb), F.P(ua, ya), F.P(ua, ya, -thickness), F.P(ub, yb, -thickness), relief);
    }
    // Jambs of the two piers.
    quad4(out, 'plaster', F.P(centre - half, FLOOR), F.P(centre - half, FLOOR, -thickness), F.P(centre - half, spring, -thickness), F.P(centre - half, spring), relief);
    quad4(out, 'plaster', F.P(centre + half, FLOOR, -thickness), F.P(centre + half, FLOOR), F.P(centre + half, spring), F.P(centre + half, spring, -thickness), relief);
    if (!detail) continue;
    for (let i = 0; i < steps; i++) {
      const k = (half + 0.2) / half;
      const [ua, ya] = arc[i];
      const [ub, yb] = arc[i + 1];
      const out2 = ([u, y]) => [centre + (u - centre) * k, spring + (y - spring) * k];
      const [uc, yc] = out2(arc[i + 1]);
      const [ud, yd] = out2(arc[i]);
      quad4(out, 'plaster', F.P(ua, ya, 0.07), F.P(ub, yb, 0.07), F.P(uc, yc, 0.07), F.P(ud, yd, 0.07), trim);
    }
    const keyTop = top - 1.15;
    fbox(out, 'plaster', F, centre - 0.17, centre + 0.17, spring + half + 0.12, keyTop, 0, 0.16, trim);
    // Iron railing between the piers.
    panel(out, 'frame', F, centre - half, centre + half, FLOOR + 0.08, FLOOR + 0.86, -0.3, iron);
    fbox(out, 'frame', F, centre - half, centre + half, FLOOR + 0.86, FLOOR + 0.95, -0.36, -0.24, iron);
  }
}

/** Moulded pier caps, medallions and garlands between the arches at the given u positions. */
function piers(out, F, places, top = CORNICE) {
  for (const [u, half, medallion] of places) {
    fbox(out, 'plaster', F, u - half - 0.1, u + half + 0.1, SPRING - 0.24, SPRING, -0.6, 0.12, trim, { bottom: true });
    fbox(out, 'plaster', F, u - half, u + half, FLOOR, FLOOR + 0.22, -0.6, 0.06, trim);
    panel(out, 'plaster', F, u - half * 0.45, u + half * 0.45, FLOOR + 0.75, SPRING - 0.75, 0.035, relief);
    if (!medallion) continue;
    const y = top - 1.75;
    const disc = (r, d) =>
      Array.from({ length: 8 }, (_, i) =>
        F.P(u + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4), d),
      );
    fan(out, 'plaster', disc(0.44, 0.05), joint);
    fan(out, 'plaster', disc(0.31, 0.09), trim);
    const swag = [
      [-1.35, top - 1.2],
      [-0.85, top - 1.52],
      [0, top - 1.18],
      [0.85, top - 1.52],
      [1.35, top - 1.2],
    ];
    for (let i = 0; i < 4; i++) {
      const [a, ya] = swag[i];
      const [b, yb] = swag[i + 1];
      quad4(out, 'plaster', F.P(u + a, ya - 0.2, 0.06), F.P(u + b, yb - 0.2, 0.06), F.P(u + b, yb, 0.06), F.P(u + a, ya, 0.06), joint);
    }
  }
}

/** Cornice, dentils and balustraded parapet along one side; `posts` are the pier positions. */
function crown(out, F, u0, u1, posts, tier, { from = CORNICE, to = PARAPET } = {}) {
  fbox(out, 'plaster', F, u0 - 0.5, u1 + 0.5, from - 0.28, from, -0.3, 0.5, trim, { bottom: true });
  if (tier === 'skyline' || tier === 'district') {
    fbox(out, 'plaster', F, u0, u1, from, to, -0.45, 0, white);
    for (let i = 0; i + 1 < posts.length && tier === 'district'; i++)
      panel(out, 'plaster', F, posts[i] + 0.4, posts[i + 1] - 0.4, from + 0.42, to - 0.2, 0.05, joint);
    return;
  }
  fbox(out, 'plaster', F, u0, u1, from, from + 0.42, -0.45, 0, white);
  fbox(out, 'plaster', F, u0 - 0.06, u1 + 0.06, to - 0.2, to, -0.5, 0.06, trim, { bottom: true });
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    fbox(out, 'plaster', F, Math.max(u0, p - 0.4), Math.min(u1, p + 0.4), from + 0.42, to - 0.2, -0.42, 0, white);
    if (i + 1 === posts.length) continue;
    const a = p + 0.4;
    const b = posts[i + 1] - 0.4;
    const n = Math.max(0, Math.round((b - a) / (tier === 'master' ? 0.54 : 0.95)));
    for (let k = 0; k < n; k++) {
      const u = a + ((b - a) * (k + 0.5)) / n;
      post(out, 'plaster', F, u - 0.09, u + 0.09, from + 0.42, to - 0.2, -0.3, -0.12, trim);
    }
  }
  if (tier !== 'master') return;
  const n = Math.round((u1 - u0) / 1.25);
  for (let k = 0; k < n; k++) {
    const u = u0 + ((u1 - u0) * (k + 0.5)) / n;
    post(out, 'plaster', F, u - 0.24, u + 0.24, from - 0.52, from - 0.28, 0, 0.26, trim, false);
  }
}

function column(out, x, z, y0, y1, radius, tier) {
  if (tier === 'district' && radius < 0.4) {
    post(out, 'plaster', facade([x, z], [1, 0]), -radius, radius, y0, y1, -radius, radius, white);
    return;
  }
  const sides = { master: 12, upper: 8, engaged: 5 }[tier] ?? 6;
  const height = y1 - y0;
  const station = (y, r) => [y, r, r, 'plaster', white];
  profile(
    out,
    tier === 'master'
      ? [
          station(y0, radius * 1.35),
          station(y0 + 0.18, radius * 1.35),
          station(y0 + 0.24, radius),
          station(y0 + height * 0.4, radius * 0.98),
          station(y1 - 0.42, radius * 0.84),
          station(y1 - 0.36, radius * 1.2),
          station(y1, radius * 1.32),
        ]
      : [station(y0, radius * 1.1), station(y1 - 0.34, radius * 0.86), station(y1, radius * 1.3)],
    sides,
    [x, z],
  );
}

/** Iron railing with a wooden handrail between two points in space. */
function rail(out, a, b, tier) {
  const [ax, ay, az] = a;
  const [bx, by, bz] = b;
  const length = Math.hypot(bx - ax, bz - az);
  const F = facade([ax, az], [bx - ax, bz - az]);
  const rise = (u) => ay + ((by - ay) * u) / length;
  const bar = (u0, u1, lo, hi, d, slot, color) => {
    const c = [
      [u0, rise(u0) + lo],
      [u1, rise(u1) + lo],
      [u1, rise(u1) + hi],
      [u0, rise(u0) + hi],
    ];
    const front = c.map(([u, y]) => F.P(u, y, d));
    const back = c.map(([u, y]) => F.P(u, y, -d));
    quad4(out, slot, ...front, color);
    quad4(out, slot, back[1], back[0], back[3], back[2], color);
    quad4(out, slot, front[3], front[2], back[2], back[3], color);
    quad4(out, slot, back[0], back[1], front[1], front[0], color);
  };
  bar(0, length, 0.88, 1.0, 0.07, 'frame', handrail);
  if (tier !== 'master') {
    bar(0, length, 0.08, 0.8, 0.03, 'frame', iron);
    return;
  }
  bar(0, length, 0.08, 0.14, 0.03, 'frame', iron);
  bar(0, length, 0.72, 0.78, 0.03, 'frame', iron);
  const n = Math.max(2, Math.round(length / 0.56));
  for (let i = 0; i <= n; i++) {
    const u = (length * i) / n;
    const w = i % 8 === 0 || i === n ? 0.055 : 0.028;
    const p = (du, dd, y) => F.P(u + du, rise(u) + y, dd);
    quad4(out, 'frame', p(-w, w, 0), p(w, w, 0), p(w, w, 0.88), p(-w, w, 0.88), iron);
    quad4(out, 'frame', p(w, -w, 0), p(-w, -w, 0), p(-w, -w, 0.88), p(w, -w, 0.88), iron);
    quad4(out, 'frame', p(-w, -w, 0), p(-w, w, 0), p(-w, w, 0.88), p(-w, -w, 0.88), iron);
    quad4(out, 'frame', p(w, w, 0), p(w, -w, 0), p(w, -w, 0.88), p(w, w, 0.88), iron);
  }
}

/** A straight run of steps along Z with solid side walls. */
function steps(out, x0, x1, z0, z1, y0, y1, count, sideFrom, color) {
  for (let i = 0; i < count; i++) {
    const za = z0 + ((z1 - z0) * i) / count;
    const zb = z0 + ((z1 - z0) * (i + 1)) / count;
    const top = y0 + ((y1 - y0) * i) / count;
    const next = y0 + ((y1 - y0) * (i + 1)) / count;
    const [n, f] = [Math.min(za, zb), Math.max(za, zb)];
    quad4(out, 'plaster', [x0, top, f], [x1, top, f], [x1, top, n], [x0, top, n], color);
    if (y1 < y0 && z1 > z0) quad4(out, 'plaster', [x0, next, zb], [x1, next, zb], [x1, top, zb], [x0, top, zb], color);
    if (y1 < y0 && z1 < z0) quad4(out, 'plaster', [x1, next, zb], [x0, next, zb], [x0, top, zb], [x1, top, zb], color);
    quad4(out, 'plaster', [x1, sideFrom, f], [x1, sideFrom, n], [x1, top, n], [x1, top, f], white);
    quad4(out, 'plaster', [x0, sideFrom, n], [x0, sideFrom, f], [x0, top, f], [x0, top, n], white);
  }
  const [zEnd, facing] = [z1, z1 > z0];
  const end = [
    [x0, sideFrom, zEnd],
    [x1, sideFrom, zEnd],
    [x1, y1, zEnd],
    [x0, y1, zEnd],
  ];
  quad4(out, 'plaster', ...(facing ? end : [end[1], end[0], end[3], end[2]]), color);
}

function southFront(out, tier) {
  const master = tier === 'master';
  const S = facade([WEST, FRONT], [1, 0]);
  const E = facade([EAST, FRONT], [0, -1]);
  const W = facade([WEST, 7.7], [0, 1]);
  const width = EAST - WEST;
  const depth = FRONT - BACK;
  const mid = PORTICO.x - WEST;
  const arcSteps = master ? 8 : 3;
  // Ground storey and the floor of the loggia.
  const footprint = [
    [WEST, FRONT],
    [EAST, FRONT],
    [EAST, BACK - 1],
    [WEST, BACK - 1],
  ];
  block(out, footprint, BASE, FLOOR, white);
  if (tier === 'skyline') {
    box(out, 'plaster', [WEST, FLOOR, BACK - 1], [EAST, CORNICE, FRONT], white);
    for (const [a, b] of [
      [0.7, mid - PORTICO.half - 0.4],
      [mid + PORTICO.half + 0.4, width - 0.7],
    ])
      panel(out, 'pane', S, a, b, FLOOR + 0.2, FLOOR + 4.6, 0.05, shade);
    panel(out, 'pane', S, mid - PORTICO.half, mid + PORTICO.half, FLOOR, FLOOR + 6, 0.05, dark);
  } else {
    // Rooms behind the loggia, its ceiling and the arcade in front.
    box(out, 'plaster', [WEST, FLOOR, BACK - 1], [EAST, CORNICE, LOGGIA], white);
    box(out, 'plaster', [WEST, CORNICE - 0.6, LOGGIA], [EAST, CORNICE, FRONT - 0.01], white);
    const cells = [];
    for (let i = 0; i < 6; i++) {
      const right = mid + PORTICO.half + BAY * (i + 0.5);
      const left = mid - PORTICO.half - BAY * (i + 0.5);
      for (const c of [left, right]) cells.push([c - BAY / 2, c + BAY / 2, c, 1.06]);
    }
    arcade(out, S, cells, 0.9, arcSteps, { detail: master });
    // The larger arch at either end of the loggia, then the wall of the rooms behind.
    const end = [[0, FRONT - LOGGIA, 3.1, 1.75]];
    arcade(out, E, end, 0.9, arcSteps, { detail: master });
    const westEnd = LOGGIA - 7.7;
    arcade(out, W, [[westEnd, FRONT - 7.7, FRONT - 7.7 - 3.1, 1.75]], 0.9, arcSteps, { detail: master });
    const inner = facade([WEST, LOGGIA], [1, 0]);
    for (const [, , c] of cells) panel(out, 'pane', inner, c - 0.62, c + 0.62, FLOOR, FLOOR + 3.2, 0.05, dark);
    for (const u of [-3.45, 0, 3.45])
      panel(out, 'pane', inner, mid + u - 0.95, mid + u + 0.95, FLOOR, FLOOR + 3.6, 0.05, dark);
    // Ground storey windows and joints.
    for (const [, , c] of cells) groundWindow(out, S, c, 1.95, 0.25, FLOOR - 0.95, wood, master);
    groundWindow(out, E, 2.1, 1.05, 0.25, FLOOR - 0.95, dark, master);
    groundWindow(out, E, 4.1, 1.05, 0.25, FLOOR - 0.95, dark, master);
    if (master) {
      const joints = (F, a, b) => {
        for (const y of [0.55, 1.15, 1.75, 2.35, FLOOR - 0.36]) panel(out, 'plaster', F, a, b, y, y + 0.05, 0.03, joint);
      };
      joints(S, 0, mid - PORTICO.half);
      joints(S, mid + PORTICO.half, width);
      joints(E, 0, 4.4);
      const places = [];
      for (const side of [-1, 1])
        for (let i = 0; i <= 6; i++) {
          const u = mid + side * (PORTICO.half + BAY * i);
          const half = i === 0 || i === 6 ? 0.36 : BAY / 2 - 1.06;
          places.push([i === 0 || i === 6 ? u + side * (i === 0 ? 0.36 : -0.36) : u, half, i > 0 && i < 6]);
        }
      piers(out, S, places);
      piers(out, E, [
        [0.66, 0.62, false],
        [5.4, 0.5, false],
      ]);
      fbox(out, 'plaster', S, 0, width, FLOOR - 0.16, FLOOR + 0.02, 0, 0.1, trim, { bottom: true });
      fbox(out, 'plaster', S, 0, width, CORNICE - 0.98, CORNICE - 0.88, 0, 0.09, trim, { bottom: true });
      fbox(out, 'plaster', E, 0, depth, CORNICE - 0.98, CORNICE - 0.88, 0, 0.09, trim, { bottom: true });
    }
    for (const z of [28.1, 24.5, 20.8]) shutter(out, E, FRONT - z, FLOOR + 0.2, 1.15, 3.25, wood, master);
    for (const z of [28.1, 24.5, 20.8, 17.1, 13.4, 9.9]) {
      shutter(out, W, z - 7.7, FLOOR + 0.9, 1.15, 2.55, wood, master);
      groundWindow(out, W, z - 7.7, 1.3, 0.4, FLOOR - 0.95, wood, master);
    }
  }
  const roofPost = (from, to, count) =>
    Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count);
  const westCount = 8;
  crown(out, S, 0, width, [
    ...roofPost(0, mid - PORTICO.half, 6),
    ...roofPost(mid - PORTICO.half, mid + PORTICO.half, 3).slice(1, 3),
    ...roofPost(mid + PORTICO.half, width, 6),
  ], tier);
  crown(out, E, 0, depth, roofPost(0, depth, 5), tier);
  crown(out, W, 0, FRONT - 7.7, roofPost(0, FRONT - 7.7, westCount), tier === 'master' ? 'attic' : tier);
  // Roof terrace and the balustraded attic over the hall.
  quad4(out, 'roof', [WEST, CORNICE + 0.1, FRONT], [EAST, CORNICE + 0.1, FRONT], [EAST, CORNICE + 0.1, 8], [WEST, CORNICE + 0.1, 8], terrace);
  const attic = facade([-13.5, 33], [1, 0]);
  const high = master ? 'attic' : tier;
  if (tier === 'skyline') box(out, 'plaster', [-13.5, CORNICE, 14], [12, ATTIC, 33], white);
  else {
    box(out, 'plaster', [-13.5, CORNICE, 14], [12, ATTIC - 1.2, 33], white);
    crown(out, attic, 0, 25.5, roofPost(0, 25.5, 8), high, { from: ATTIC - 1.4, to: ATTIC });
    crown(out, facade([12, 33], [0, -1]), 0, 14, roofPost(0, 14, 4), high, { from: ATTIC - 1.4, to: ATTIC });
    crown(out, facade([-13.5, 19], [0, 1]), 0, 14, roofPost(0, 14, 4), high, { from: ATTIC - 1.4, to: ATTIC });
  }
}

function portico(out, tier) {
  const { x, half, front } = PORTICO;
  const master = tier === 'master';
  box(out, 'plaster', [x - half, BASE, FRONT - 0.5], [x + half, FLOOR, front], white);
  const S = facade([x - half, front], [1, 0]);
  const width = 2 * half;
  // Entablature, cornice and parapet break forward over the four columns.
  box(out, 'plaster', [x - half, FLOOR + 6.45, FRONT - 0.5], [x + half, CORNICE, front], white);
  crown(out, S, 0, width, [0.3, width / 3, (2 * width) / 3, width - 0.3], master ? 'master' : tier);
  quad4(out, 'roof', [x - half, CORNICE + 0.42, front - 0.4], [x + half, CORNICE + 0.42, front - 0.4], [x + half, CORNICE + 0.42, FRONT - 0.4], [x - half, CORNICE + 0.42, FRONT - 0.4], terrace);
  if (tier === 'skyline') return;
  const spacing = (width - 0.96) / 3;
  for (let i = 0; i < 4; i++) {
    const cx = x - half + 0.48 + spacing * i;
    column(out, cx, front - 0.52, FLOOR, FLOOR + 6.45, 0.42, tier);
    if (i === 3) continue;
    // Rolled-down dark blinds under the entablature.
    box(out, 'frame', [cx + 0.44, FLOOR + 5.1, front - 0.6], [cx + spacing - 0.44, FLOOR + 6.45, front - 0.52], blind);
  }
  if (!master) return;
  for (const side of [-1, 1]) column(out, x + side * (half - 0.48), FRONT - 1.4, FLOOR, FLOOR + 6.45, 0.4, tier);
  rail(out, [STAIR.x1, FLOOR, FRONT + 1.05], [x + half - 0.1, FLOOR, FRONT + 1.05], tier);
  // The gold capital of Ashoka over the middle of the parapet.
  box(out, 'plaster', [x - 0.85, PARAPET, front - 1.1], [x + 0.85, PARAPET + 0.45, front - 0.05], trim);
  profile(
    out,
    [
      [PARAPET + 0.45, 0.62, 0.45, 'plaster', gold],
      [PARAPET + 0.85, 0.66, 0.48, 'plaster', gold],
      [PARAPET + 0.86, 0.5, 0.4, 'plaster', gold],
      [PARAPET + 1.75, 0.56, 0.42, 'plaster', gold],
    ],
    8,
    [x, front - 0.6],
  );
  for (const side of [-1, 0, 1])
    profile(
      out,
      [
        [PARAPET + 1.6, 0.18, 0.18, 'plaster', gold],
        [PARAPET + 1.95, 0.31, 0.31, 'plaster', gold],
        [PARAPET + 2.35, 0.24, 0.24, 'plaster', gold],
        [PARAPET + 2.5, 0.08, 0.08, 'plaster', gold],
      ],
      7,
      [x + side * 0.36, front - 0.6 + (side === 0 ? 0.22 : 0)],
    );
  tube(out, 'frame', [x + 0.4, ATTIC, 31], [x + 0.4, ATTIC + 6.5, 31], 0.05, trim, 5);
}

function southStair(out, tier) {
  const { x0, x1, top, landing, turn, toe, drop } = STAIR;
  box(out, 'plaster', [x0, BASE, PORTICO.front - 0.4], [x1, FLOOR, top], white);
  quad4(out, 'plaster', [x0, FLOOR + 0.035, top], [x1, FLOOR + 0.035, top], [x1, FLOOR + 0.035, PORTICO.front], [x0, FLOOR + 0.035, PORTICO.front], stone);
  const mid = FLOOR - drop;
  if (tier === 'skyline') {
    for (const [za, zb, ya, yb] of [
      [top, landing, FLOOR, mid],
      [landing, turn, mid, mid],
      [turn, toe, mid, 0.12],
    ]) {
      quad4(out, 'plaster', [x0, yb, zb], [x1, yb, zb], [x1, ya, za], [x0, ya, za], stone);
      quad4(out, 'plaster', [x1, BASE, zb], [x1, BASE, za], [x1, ya, za], [x1, yb, zb], white);
      quad4(out, 'plaster', [x0, BASE, za], [x0, BASE, zb], [x0, yb, zb], [x0, ya, za], white);
    }
    quad4(out, 'plaster', [x0, BASE, toe], [x1, BASE, toe], [x1, 0.12, toe], [x0, 0.12, toe], stone);
    return;
  }
  const n = tier === 'master' ? [8, 12] : [4, 6];
  steps(out, x0, x1, top, landing, FLOOR, mid, n[0], BASE, stone);
  steps(out, x0, x1, landing, turn, mid, mid, 1, BASE, stone);
  steps(out, x0, x1, turn, toe, mid, 0.12, n[1], BASE, stone);
  const eastSide = facade([x1, toe], [0, -1]);
  const westSide = facade([x0, PORTICO.front], [0, 1]);
  for (const [F, at] of [
    [eastSide, (z) => toe - z],
    [westSide, (z) => z - PORTICO.front],
  ]) {
    groundWindow(out, F, at(41.6), 1.9, 0.1, FLOOR - 0.75, dark, false);
    groundWindow(out, F, at(48), 1.7, 0.1, FLOOR - 1.35, dark, false);
  }
  for (const [x, inside] of [
    [x0, 0.12],
    [x1, -0.12],
  ]) {
    const e = x + inside;
    rail(out, [e, FLOOR, PORTICO.front], [e, FLOOR, top - 0.5], tier);
    rail(out, [e, FLOOR, top + 0.45], [e, mid, landing], tier);
    rail(out, [e, mid, landing], [e, mid, turn], tier);
    rail(out, [e, mid, turn], [e, 0.9, turn + (toe - turn) * 0.62], tier);
    // Pedestals with lanterns at the head and foot of the stair.
    box(out, 'plaster', [x - 0.55, BASE, top - 0.5], [x + 0.55, FLOOR + 1.35, top + 0.5], white);
    box(out, 'plaster', [x - 0.68, FLOOR + 1.35, top - 0.63], [x + 0.68, FLOOR + 1.52, top + 0.63], trim);
    const foot = turn + (toe - turn) * 0.62;
    box(out, 'plaster', [x - 1.1, BASE, foot], [x + 1.1, 0.45, foot + 2.4], white);
    box(out, 'frame', [x - 0.95, 0.45, foot + 0.12], [x + 0.95, 1.35, foot + 2.28], iron);
    box(out, 'plaster', [x - 1.2, 1.35, foot - 0.1], [x + 1.2, 1.55, foot + 2.5], trim);
    if (tier !== 'master') continue;
    for (const [y, z, h] of [
      [FLOOR + 1.52, top, 2.6],
      [1.55, foot + 1.2, 2.4],
    ]) {
      tube(out, 'frame', [x, y, z], [x, y + h - 0.6, z], 0.06, iron, 5);
      box(out, 'frame', [x - 0.17, y + h - 0.6, z - 0.17], [x + 0.17, y + h - 0.12, z + 0.17], trim);
      box(out, 'frame', [x - 0.23, y + h - 0.12, z - 0.23], [x + 0.23, y + h, z + 0.23], iron);
    }
  }
}

/** One-storey terrace south-east of the front, with a balustrade along its open edges. */
function eastTerrace(out, tier) {
  const ring = [
    [EAST, 31.75],
    [31.9, 31.85],
    [31.95, 24.75],
    [53, 25.05],
    [53.1, BACK - 1],
    [EAST, BACK - 1],
  ];
  block(out, ring, BASE, FLOOR + 0.12, white, [
    [ring[0], ring[1], ring[2], [EAST, 24.6]],
    [[EAST, 24.6], ring[2], ring[3], ring[4], ring[5]],
  ]);
  const edges = [
    [ring[0], ring[1]],
    [ring[1], ring[2]],
    [ring[2], ring[3]],
    [ring[3], [53.1, BACK]],
  ];
  for (const [a, b] of edges) {
    const F = wallFace(a, b);
    fbox(out, 'plaster', F, 0, F.length, FLOOR - 0.12, FLOOR + 0.12, 0, 0.16, trim, { bottom: true });
    if (tier === 'skyline') {
      fbox(out, 'plaster', F, 0, F.length, FLOOR + 0.12, FLOOR + 1.15, -0.3, 0, white);
      continue;
    }
    fbox(out, 'plaster', F, 0, F.length, FLOOR + 1.0, FLOOR + 1.15, -0.34, 0.04, trim, { bottom: true });
    fbox(out, 'plaster', F, 0, F.length, FLOOR + 0.12, FLOOR + 0.3, -0.3, 0, white);
    const bays = Math.max(1, Math.round(F.length / 3.4));
    for (let i = 0; i <= bays; i++) {
      const u = Math.min(F.length - 0.24, Math.max(0.24, (F.length * i) / bays));
      fbox(out, 'plaster', F, u - 0.24, u + 0.24, FLOOR + 0.3, FLOOR + 1.0, -0.32, 0.02, white);
      if (i === bays) break;
      const a2 = u + 0.24;
      const b2 = Math.min(F.length, (F.length * (i + 1)) / bays) - 0.24;
      if (tier !== 'master') {
        fbox(out, 'plaster', F, a2, b2, FLOOR + 0.3, FLOOR + 1.0, -0.2, -0.1, relief);
        continue;
      }
      const n = Math.round((b2 - a2) / 0.54);
      for (let k = 0; k < n; k++) {
        const v = a2 + ((b2 - a2) * (k + 0.5)) / n;
        post(out, 'plaster', F, v - 0.09, v + 0.09, FLOOR + 0.3, FLOOR + 1.0, -0.24, -0.07, trim);
      }
    }
    const doors = Math.max(1, Math.floor(F.length / 5.5));
    for (let i = 0; i < doors; i++)
      groundWindow(out, F, (F.length * (i + 0.5)) / doors, 1.15, 0.2, FLOOR - 0.75, dark, tier === 'master');
  }
}

/** Rows of shuttered windows on a plain wall. */
function windowRows(out, a, b, rows, spacing, tier) {
  const F = wallFace(a, b);
  const count = Math.max(1, Math.round(F.length / spacing));
  for (const [y, w, h, kind] of rows)
    for (let i = 0; i < count; i++) {
      const u = (F.length * (i + 0.5)) / count;
      if (kind === 'ground' && tier === 'master') groundWindow(out, F, u, w, y, y + h, wood, false);
      else if (kind === 'ground') panel(out, 'pane', F, u - w / 2, u + w / 2, y, y + h - 0.1, 0.04, wood);
      else shutter(out, F, u, y, w, h, wood, tier === 'master');
    }
}

/** The tall house behind the south front with its two tiers of columned verandas. */
function house(out, tier) {
  const range = [
    [-22.85, BACK - 0.6],
    [53.1, BACK - 0.6],
    [53.1, 13.5],
    [57.2, 13.5],
    [57.2, -21.65],
    [NOTCH, -21.05],
    [NOTCH, -13.9],
    [-43.4, -13.96],
    [-43.7, 7.55],
    [-22.85, 7.65],
  ];
  block(out, range, BASE, HOUSE - 0.35, white, [
    [range[0], range[1], range[2], [-22.85, 13.5]],
    [[-22.85, 13.5], range[3], [57.2, -13.9], [-22.85, -13.9]],
    [[57.2, -13.9], range[4], range[5], range[6]],
    [range[9], [-22.85, -13.9], range[7], range[8]],
  ]);
  const low = [
    // One-storey corner beside the north pavilion; east pavilion, its bay and the south-east rooms
    // have estimated heights.
    [[-22.8, -13.85], [NOTCH, -13.85], [NOTCH, -21.05], [-22.8, -21], LEDGE + 0.3],
    [[57, 6.75], [66.35, 6.85], [66.6, -23.8], [57.1, -23.85], FLOOR + 8.6],
    [[66.2, -3.1], [70.83, -2.9], [70.87, -13.9], [66.3, -14.1], FLOOR + 6.2],
    [[53, 20.1], [60.6, 20.2], [60.85, 6.7], [53, 6.6], FLOOR + 6.4],
  ];
  for (const [a, b, c, d, y] of low) block(out, [a, b, c, d], BASE, y, white);
  const cornices = [
    [[-22.8, 7.65], [-22.85, BACK - 0.6], HOUSE],
    [[53.1, BACK - 0.6], [53.1, 13.5], HOUSE],
    [[57.2, 13.5], [57.2, -21.65], HOUSE],
    [[57.2, -21.65], [NORTH.x1, -21.25], HOUSE],
    [[NORTH.x0, -21.1], [NOTCH, -21.05], HOUSE, 'tripartite'],
    [[NOTCH, -21.05], [NOTCH, -13.9], HOUSE, 'corner'],
    [[NOTCH, -13.9], [-22.8, -13.93], HOUSE, 'corner'],
    [[-22.8, -13.93], [-43.4, -13.96], HOUSE, 'arches'],
    [[-43.4, -13.96], [-43.7, 7.55], HOUSE, 'arches'],
    [[-43.7, 7.55], [WEST, 7.63], HOUSE, 'arches'],
    [[57.2, 6.75], [66.35, 6.85], FLOOR + 8.6],
    [[66.35, 6.85], [66.6, -23.8], FLOOR + 8.6],
    [[66.6, -23.8], [57.1, -23.85], FLOOR + 8.6],
    [[70.83, -2.9], [70.87, -13.9], FLOOR + 6.2],
    [[53, 20.1], [60.6, 20.2], FLOOR + 6.4],
    [[60.6, 20.2], [60.85, 6.7], FLOOR + 6.4],
  ];
  for (const [a, b, y, kind] of cornices) {
    const F = wallFace(a, b);
    if (y === HOUSE) {
      // Cornice below a balustraded parapet, 13.5 and 14.8 m above the ground in the photographs.
      fbox(out, 'plaster', F, 0, F.length, y - 1.65, y - 1.35, -0.2, 0.42, trim, { bottom: true });
      fbox(out, 'plaster', F, 0, F.length, y - 0.36, y - 0.1, -0.35, 0.06, trim);
      if (tier === 'skyline') continue;
      const bays = Math.max(1, Math.round(F.length / 4.4));
      for (let i = 0; i < bays; i++)
        panel(out, 'plaster', F, (F.length * i) / bays + 0.35, (F.length * (i + 1)) / bays - 0.35, y - 1.2, y - 0.45, 0.04, joint);
    } else {
      fbox(out, 'plaster', F, 0, F.length, y - 0.6, y - 0.32, -0.2, 0.35, trim, { bottom: true });
      fbox(out, 'plaster', F, 0, F.length, y - 0.32, y + 0.25, -0.3, 0.02, white);
      if (tier === 'skyline') continue;
    }
    if (kind) {
      archedStoreys(out, F, kind, tier);
      continue;
    }
    const rows = [
      [0.4, 1.25, FLOOR - 1.35, 'ground'],
      [FLOOR + 0.9, 1.25, 2.6, 'shutter'],
    ];
    if (y > FLOOR + 10) rows.push([LEDGE + 0.9, 1.2, 2.3, 'shutter']);
    windowRows(out, a, b, rows, tier === 'master' ? 4.5 : 6, tier);
  }
  // Two tiers of giant columns facing south over the terrace, closed with louvres.
  const V = facade([EAST, BACK], [1, 0]);
  const length = 53.1 - EAST;
  const bays = 8;
  const bay = length / bays;
  const tiers = [
    [FLOOR + 0.12, FLOOR + 5.25, FLOOR + 2.55],
    [FLOOR + 6.15, FLOOR + 10.65, FLOOR + 8.45],
  ];
  fbox(out, 'plaster', V, 0, length, tiers[0][1], tiers[1][0], -0.7, 0.25, white, { bottom: true });
  fbox(out, 'plaster', V, 0, length, tiers[1][1], HOUSE - 0.3, -0.7, 0.15, white, { bottom: true });
  fbox(out, 'plaster', V, -0.3, length + 0.3, HOUSE - 0.3, HOUSE + 0.1, -0.7, 0.55, trim, { bottom: true });
  for (const [from, to, half] of tiers) {
    if (tier === 'skyline') {
      panel(out, 'pane', V, 0, length, from, half, -0.55, dark);
      panel(out, 'pane', V, 0, length, half, to, -0.55, louvre);
      continue;
    }
    for (let i = 0; i <= bays; i++) {
      const u = Math.min(length - 0.4, Math.max(0.4, bay * i));
      const [x, , z] = V.P(u, 0, -0.32);
      column(out, x, z, from, to, 0.36, tier === 'master' ? 'upper' : tier);
      if (i === bays) break;
      const a = bay * i;
      const b = bay * (i + 1);
      panel(out, 'pane', V, a, b, from, half, -0.52, dark);
      panel(out, 'pane', V, a, b, half, to, -0.52, louvre);
      fbox(out, 'frame', V, a, b, half - 0.12, half + 0.12, -0.52, -0.42, wood);
      if (tier !== 'master') continue;
      for (let k = 1; k < 6; k++) {
        const v = a + (bay * k) / 6;
        panel(out, 'frame', V, v - 0.045, v + 0.045, from, to, -0.46, iron);
      }
      fbox(out, 'frame', V, a, b, from, from + 0.85, -0.52, -0.38, iron);
    }
  }
}

/** A window under a blind round arch: `y0` to `y1` the opening, the arch springs just above it. */
function archedWindow(out, F, u, width, y0, y1, color, tier) {
  panel(out, 'pane', F, u - width / 2, u + width / 2, y0, y1, 0.05, color);
  if (tier !== 'master') return;
  const half = width / 2 + 0.28;
  const n = 5;
  const arc = (r, d) =>
    Array.from({ length: n + 1 }, (_, i) =>
      F.P(u + r * Math.cos((i * Math.PI) / n), y1 + 0.14 + r * Math.sin((i * Math.PI) / n), d),
    );
  const outer = arc(half + 0.2, 0.09);
  const inner = arc(half, 0.09);
  for (let i = 0; i < n; i++) quad4(out, 'plaster', inner[i], outer[i], outer[i + 1], inner[i + 1], trim);
  fan(out, 'plaster', arc(half, 0.04), relief);
  fbox(out, 'plaster', F, u - half - 0.2, u + half + 0.2, y1 + 0.02, y1 + 0.14, 0, 0.12, trim);
}

/** Main floor and upper floor of the north-west walls, as the photographs show them. */
function archedStoreys(out, F, kind, tier) {
  const master = tier === 'master';
  const upper = LEDGE + 0.6;
  fbox(out, 'plaster', F, 0, F.length, LEDGE, LEDGE + 0.3, 0, 0.3, trim, { bottom: true });
  if (kind === 'tripartite') {
    // The wide window in three parts beside the neck of the pavilion.
    for (const [y, h] of [
      [FLOOR + 0.55, 1.75],
      [upper, 2.35],
    ]) {
      archedWindow(out, F, 2.9, 1.35, y, y + h, wood, tier);
      for (const side of [-1, 1]) panel(out, 'pane', F, 2.9 + side * 1.25 - 0.27, 2.9 + side * 1.25 + 0.27, y, y + h - 0.1, 0.05, wood);
    }
    return;
  }
  const bay = kind === 'corner' ? F.length : F.length / Math.round(F.length / 4.1);
  for (let i = 0; bay * (i + 0.5) < F.length; i++) {
    const u = bay * (i + 0.5);
    archedWindow(out, F, u, 1.25, upper, upper + 1.9, wood, tier);
    if (kind === 'corner') continue;
    archedWindow(out, F, u, 1.5, FLOOR + 0.12, FLOOR + 2.65, wood, tier);
    if (master) groundWindow(out, F, u, 1.7, 0.2, FLOOR - 1.15, dark, false);
    else panel(out, 'pane', F, u - 0.85, u + 0.85, 0.2, FLOOR - 1.25, 0.04, dark);
    // Engaged columns on pedestals between the bays.
    const [x, , z] = F.P(bay * i + 0.3, 0, 0.12);
    if (!master) post(out, 'plaster', F, bay * i + 0.05, bay * i + 0.55, FLOOR, LEDGE, 0, 0.25, white, false);
    else {
      fbox(out, 'plaster', F, bay * i - 0.05, bay * i + 0.65, FLOOR, FLOOR + 0.95, 0, 0.45, white);
      column(out, x, z, FLOOR + 0.95, LEDGE, 0.27, 'engaged');
      panel(out, 'plaster', F, bay * i + 0.08, bay * i + 0.52, LEDGE + 0.3, HOUSE - 1.65, 0.1, trim);
    }
  }
}

/** White stone balustrade between two points, level or along a stair. */
function balustrade(out, a, b, tier) {
  const [ax, ay, az] = a;
  const [bx, by, bz] = b;
  const length = Math.hypot(bx - ax, bz - az);
  const F = facade([ax, az], [bx - ax, bz - az]);
  const rise = (u) => ay + ((by - ay) * u) / length;
  const bar = (u0, u1, lo, hi, d, color) => {
    const at = (u, y, side) => F.P(u, rise(u) + y, side * d);
    quad4(out, 'plaster', at(u0, lo, 1), at(u1, lo, 1), at(u1, hi, 1), at(u0, hi, 1), color);
    quad4(out, 'plaster', at(u1, lo, -1), at(u0, lo, -1), at(u0, hi, -1), at(u1, hi, -1), color);
    quad4(out, 'plaster', at(u0, hi, 1), at(u1, hi, 1), at(u1, hi, -1), at(u0, hi, -1), color);
  };
  bar(0, length, 0.8, 0.98, 0.17, trim);
  bar(0, length, -0.1, 0.16, 0.15, white);
  if (tier !== 'master') {
    bar(0, length, 0.16, 0.8, 0.07, joint);
    return;
  }
  const n = Math.max(1, Math.round(length / 0.46));
  for (let i = 0; i < n; i++) {
    const u = (length * (i + 0.5)) / n;
    const p = (du, dd, y) => F.P(u + du, rise(u) + y, dd);
    const w = 0.085;
    for (const [e, f, g, h] of [
      [-w, w, w, w],
      [w, -w, -w, -w],
      [-w, -w, -w, w],
      [w, w, w, -w],
    ])
      quad4(out, 'plaster', p(e, f, 0.12), p(g, h, 0.12), p(g, h, 0.82), p(e, f, 0.82), trim);
  }
}

/** Lower arched bay that continues the south front to the west, without a balustrade. */
function westBay(out, tier) {
  const left = WEST - 3.9;
  const top = CORNICE - 0.45;
  block(out, [[left, FRONT], [WEST, FRONT], [WEST, LOGGIA], [left, LOGGIA]], BASE, FLOOR, white);
  const S = facade([left, FRONT], [1, 0]);
  const W = facade([left, LOGGIA], [0, 1]);
  box(out, 'plaster', [left - 0.35, top - 0.3, LOGGIA - 0.35], [WEST, top, FRONT + 0.35], trim);
  if (tier === 'skyline') {
    box(out, 'plaster', [left, FLOOR, LOGGIA], [WEST, top - 0.3, FRONT], white);
    return;
  }
  const master = tier === 'master';
  const steps = master ? 8 : 4;
  arcade(out, S, [[0, 3.9, 1.95, 1.06]], 0.9, steps, { top: top - 0.3, detail: master });
  arcade(out, W, [[0, FRONT - LOGGIA, 2.5, 1.5]], 0.9, steps, { top: top - 0.3, detail: master });
  quad4(out, 'plaster', [left, FLOOR, LOGGIA + 0.05], [WEST, FLOOR, LOGGIA + 0.05], [WEST, top - 0.3, LOGGIA + 0.05], [left, top - 0.3, LOGGIA + 0.05], relief);
  quad4(out, 'plaster', [WEST, FLOOR, LOGGIA], [left, FLOOR, LOGGIA], [left, top - 0.3, LOGGIA], [WEST, top - 0.3, LOGGIA], white);
  groundWindow(out, S, 1.95, 1.5, 0.25, FLOOR - 0.95, dark, false);
}

/** One-storey corner of the north range and the carriage entrance below its terrace. */
function northCorner(out, tier) {
  const x0 = -17.6;
  const x1 = NORTH.x0;
  const z0 = -24.3;
  const z1 = -21;
  box(out, 'plaster', [x0, BASE, z0], [x1, FLOOR, z1], white);
  const N = facade([-22.8 + 13, -21], [-1, 0]);
  const W = facade([-22.8, -21], [0, 1]);
  for (const F of [N, W]) {
    const [a, b] = F === N ? [0, 13] : [0, 7.1];
    fbox(out, 'plaster', F, a, b, LEDGE, LEDGE + 0.3, 0, 0.35, trim, { bottom: true });
  }
  if (tier === 'skyline') {
    for (const [x, z, dx, dz] of [
      [NOTCH, -20.8, -6.8, 0],
      [-22.6, -20.8, 0, 6.8],
    ])
      balustrade(out, [x, LEDGE + 0.3, z], [x + dx, LEDGE + 0.3, z + dz], tier);
    return;
  }
  archedWindow(out, N, 2.9, 1.35, FLOOR + 0.55, FLOOR + 2.3, wood, tier);
  for (const side of [-1, 1]) panel(out, 'pane', N, 2.9 + side * 1.25 - 0.27, 2.9 + side * 1.25 + 0.27, FLOOR + 0.55, FLOOR + 2.2, 0.05, wood);
  archedWindow(out, N, 8.4, 1.25, FLOOR + 0.55, FLOOR + 2.3, dark, tier);
  archedWindow(out, N, 11.4, 1.1, FLOOR + 0.55, FLOOR + 2.3, relief, tier);
  for (const u of [1.8, 5.2]) archedWindow(out, W, u, 1, FLOOR + 0.55, FLOOR + 2.3, wood, tier);
  balustrade(out, [NOTCH - 0.2, LEDGE + 0.3, -20.8], [-22.6, LEDGE + 0.3, -20.8], tier);
  balustrade(out, [-22.6, LEDGE + 0.3, -20.8], [-22.6, LEDGE + 0.3, -14.1], tier);
  // Terrace over the two openings for carriages.
  const T = facade([x1, z0], [-1, 0]);
  const S = facade([x0, z0], [0, 1]);
  panel(out, 'pane', T, 4.7, 7.1, 0, 2.6, 0.04, dark);
  panel(out, 'pane', S, 0.7, 3.1, 0, 2.6, 0.04, dark);
  for (const u of [0.9, 2.2, 3.5]) panel(out, 'pane', T, u - 0.35, u + 0.35, 0.9, 2, 0.04, wood);
  balustrade(out, [x1, FLOOR, z0 + 0.2], [x0 + 0.2, FLOOR, z0 + 0.2], tier);
  balustrade(out, [x0 + 0.2, FLOOR, z0 + 0.2], [x0 + 0.2, FLOOR, z1], tier);
}

/** Columned pavilion on the north side: six columns in each of two storeys over a broad white stair. */
function northPavilion(out, tier) {
  const { x0, x1, front, wall, neck, back, toe } = NORTH;
  const master = tier === 'master';
  const skyline = tier === 'skyline';
  const upper = FLOOR + 6.4;
  const beam = FLOOR + 10.6;
  const top = FLOOR + 11.7;
  const crest = FLOOR + 12.4;
  const width = x1 - x0;
  box(out, 'plaster', [x0, BASE, front], [x1, FLOOR, wall + 0.1], white);
  box(out, 'plaster', [x0, BASE, wall], [x1, top - 0.1, neck], white);
  box(out, 'plaster', [x0, BASE, neck - 0.1], [x1, FLOOR + 9.6, back + 0.5], white);
  // Floor between the storeys, entablature, cornice and parapet.
  box(out, 'plaster', [x0 - 0.25, LEDGE, front - 0.25], [x1 + 0.25, LEDGE + 0.35, neck], trim);
  box(out, 'plaster', [x0 - 0.06, LEDGE + 0.35, front], [x1 + 0.06, LEDGE + 1.05, neck], white);
  box(out, 'plaster', [x0 - 0.06, beam, front], [x1 + 0.06, top - 0.3, neck + 0.06], white);
  box(out, 'plaster', [x0 - 0.5, top - 0.3, front - 0.45], [x1 + 0.5, top, neck + 0.4], trim);
  box(out, 'plaster', [x0, top, front + 0.05], [x1, crest, neck], white);
  quad4(out, 'roof', [x0 + 0.4, crest + 0.04, neck - 0.4], [x1 - 0.4, crest + 0.04, neck - 0.4], [x1 - 0.4, crest + 0.04, front + 0.45], [x0 + 0.4, crest + 0.04, front + 0.45], terrace);
  const N = facade([x1, front], [-1, 0]);
  const face = facade([x1, wall], [-1, 0]);
  if (skyline) {
    panel(out, 'pane', face, 1, width - 1, FLOOR + 0.2, LEDGE - 0.4, 0.05, shade);
    panel(out, 'pane', face, 1, width - 1, upper + 0.2, beam - 0.4, 0.05, shade);
  }
  const spacing = (width - 1.1) / 5;
  for (let i = 0; i < 6 && !skyline; i++) {
    const at = 0.55 + spacing * i;
    const [x, , z] = N.P(at, 0, -0.5);
    column(out, x, z, FLOOR, LEDGE, 0.36, master ? 'upper' : tier);
    fbox(out, 'plaster', N, at - 0.5, at + 0.5, LEDGE + 1.05, upper, -0.95, 0, white);
    column(out, x, z, upper, beam, 0.31, master ? 'upper' : tier);
    if (i === 5) break;
    const u = 0.55 + spacing * (i + 0.5);
    archedWindow(out, face, u, 1.5, FLOOR, FLOOR + 2.7, wood, tier);
    shutter(out, face, u, upper + 0.2, 1.2, 2.5, wood, master);
    if (master) {
      const rail0 = [...N.P(at + 0.5, LEDGE + 1.0, -0.25)];
      balustrade(out, rail0, [...N.P(at + spacing - 0.5, LEDGE + 1.0, -0.25)], tier);
    }
  }
  // Three bays on either flank: round-arched windows below, straight ones above, a balcony and the
  // pedimented crest in the middle.
  const depth = neck - wall;
  for (const F of skyline ? [] : [facade([x0, wall], [0, 1]), facade([x1, neck], [0, -1])]) {
    fbox(out, 'plaster', F, depth / 2 - 0.95, depth / 2 + 0.95, crest, crest + 0.25, -0.5, 0.04, white);
    fbox(out, 'plaster', F, depth / 2 - 0.7, depth / 2 + 0.7, crest + 0.25, crest + 0.85, -0.45, 0, white);
    tri(out, 'plaster', F.P(depth / 2 - 0.95, crest + 0.85, 0.05), F.P(depth / 2 + 0.95, crest + 0.85, 0.05), F.P(depth / 2, crest + 1.4, 0.05), trim);
    tri(out, 'plaster', F.P(depth / 2 + 0.95, crest + 0.85, -0.45), F.P(depth / 2 - 0.95, crest + 0.85, -0.45), F.P(depth / 2, crest + 1.4, -0.45), trim);
    for (const side of [-1, 1]) {
      const e = side * 0.95;
      const slope = [F.P(depth / 2 + e, crest + 0.85, 0.05), F.P(depth / 2 + e, crest + 0.85, -0.45), F.P(depth / 2, crest + 1.4, -0.45), F.P(depth / 2, crest + 1.4, 0.05)];
      quad4(out, 'plaster', ...(side > 0 ? slope : [slope[1], slope[0], slope[3], slope[2]]), trim);
    }
    for (const k of [1, 3, 5]) {
      const u = (depth * k) / 6;
      archedWindow(out, F, u, 0.95, FLOOR + 0.35, FLOOR + 2.45, wood, tier);
      shutter(out, F, u, upper + 0.05, 0.95, 2.05, wood, master);
      groundWindow(out, F, u, 0.8, 0.9, 2.2, wood, false);
      if (master && k < 5) {
        const p = (depth * (k + 1)) / 6;
        for (const [lo, hi] of [
          [FLOOR, LEDGE],
          [LEDGE + 1.05, beam],
        ])
          post(out, 'plaster', F, p - 0.17, p + 0.17, lo, hi, 0, 0.1, trim, false);
      }
    }
    if (!master) continue;
    fbox(out, 'plaster', F, depth / 2 - 1, depth / 2 + 1, LEDGE + 0.75, LEDGE + 1.05, 0, 0.75, trim, { bottom: true });
    balustrade(out, [...F.P(depth / 2 - 0.9, LEDGE + 1.05, 0.6)], [...F.P(depth / 2 + 0.9, LEDGE + 1.05, 0.6)], tier);
    // Blind arches of the neck.
    for (const k of [0.6, 1.95, 3.3]) {
      const u = F.P(0, 0)[2] < F.P(1, 0)[2] ? depth + k : -k;
      fan(
        out,
        'plaster',
        [
          [u + 0.45, FLOOR + 6.5],
          [u + 0.45, FLOOR + 8.2],
          [u + 0.32, FLOOR + 8.52],
          [u, FLOOR + 8.65],
          [u - 0.32, FLOOR + 8.52],
          [u - 0.45, FLOOR + 8.2],
          [u - 0.45, FLOOR + 6.5],
        ].map(([a, y]) => F.P(a, y, 0.04)),
        joint,
      );
    }
  }
  northStair(out, front, toe, tier);
}

/** Two flights of white steps between balustrades with pedestals and lanterns. */
function northStair(out, front, toe, tier) {
  const x0 = -6;
  const x1 = 4.2;
  const mid = 1.7;
  const landing = [front - 2.5, front - 3.5];
  if (tier === 'skyline') {
    const side = [[front, FLOOR], [landing[0], mid], [landing[1], mid], [toe, 0.12]];
    for (let i = 0; i < 3; i++) {
      const [za, ya] = side[i];
      const [zb, yb] = side[i + 1];
      quad4(out, 'plaster', [x1, yb, zb], [x0, yb, zb], [x0, ya, za], [x1, ya, za], shade);
      quad4(out, 'plaster', [x1, BASE, za], [x1, BASE, zb], [x1, yb, zb], [x1, ya, za], white);
      quad4(out, 'plaster', [x0, BASE, zb], [x0, BASE, za], [x0, ya, za], [x0, yb, zb], white);
    }
    quad4(out, 'plaster', [x1, BASE, toe], [x0, BASE, toe], [x0, 0.12, toe], [x1, 0.12, toe], shade);
    return;
  }
  const n = tier === 'master' ? 9 : 4;
  steps(out, x0, x1, front, landing[0], FLOOR, mid, n, BASE, relief);
  steps(out, x0, x1, landing[0], landing[1], mid, mid, 1, BASE, relief);
  steps(out, x0, x1, landing[1], toe, mid, 0.12, n, BASE, relief);
  for (const x of [x0 + 0.2, x1 - 0.2]) {
    balustrade(out, [x, FLOOR, front - 0.4], [x, mid, landing[0]], tier);
    balustrade(out, [x, mid, landing[0]], [x, mid, landing[1]], tier);
    balustrade(out, [x, mid, landing[1]], [x, 0.15, toe + 0.3], tier);
    for (const [z, y] of [
      [front - 0.2, FLOOR],
      [landing[1], mid],
      [toe + 0.35, 0.1],
    ]) {
      box(out, 'plaster', [x - 0.34, BASE, z - 0.34], [x + 0.34, y + 1.2, z + 0.34], white);
      if (tier !== 'master') continue;
      tube(out, 'frame', [x, y + 1.2, z], [x, y + 2.1, z], 0.07, iron, 5);
      box(out, 'frame', [x - 0.14, y + 2.1, z - 0.14], [x + 0.14, y + 2.6, z + 0.14], trim);
    }
  }
}

function mansion(out, tier) {
  southFront(out, tier);
  portico(out, tier);
  southStair(out, tier);
  eastTerrace(out, tier);
  westBay(out, tier);
  house(out, tier);
  northCorner(out, tier);
  northPavilion(out, tier);
}

export const buildMaster = (out) => mansion(out, 'master');
export const buildDistrict = (out) => mansion(out, 'district');
export const buildSkyline = (out) => mansion(out, 'skyline');
