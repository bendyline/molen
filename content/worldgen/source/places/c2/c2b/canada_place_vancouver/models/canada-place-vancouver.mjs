import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  panel: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.55 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  cloth: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.72 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
};
const tier = (detail, coarse, middle, fine) =>
  detail === 0 ? coarse : detail === 1 ? middle : fine;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Horizontal polygon with holes; `y` may be a function of (x, z) for one sloping plane. */
function cap(out, slot, ring, y, paint, { holes = [], down = false } = {}) {
  const points = [ring, ...holes].flat();
  const starts = [];
  let count = ring.length;
  for (const hole of holes) {
    starts.push(count);
    count += hole.length;
  }
  const at = ([x, z]) => [x, typeof y === 'function' ? y(x, z) : y, z];
  const ids = earcut(points.flat(), starts);
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [points[ids[i]], points[ids[i + 1]], points[ids[i + 2]]];
    const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0;
    if (up !== down) tri(out, slot, at(a), at(b), at(c), paint);
    else tri(out, slot, at(a), at(c), at(b), paint);
  }
}

/** Walls of a footprint ring with its roof; `skip` lists wall numbers hidden by a neighbor. */
function prism(out, slot, ring, y0, y1, paint, options = {}) {
  const { roof = slot, roofPaint = paint, top = true, bottom = false, skip = [] } = options;
  const r = outwardRing(ring);
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (skip.includes(i)) return;
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], paint);
  });
  if (top) cap(out, roof, r, y1, roofPaint);
  if (bottom) cap(out, slot, r, y0, paint, { down: true });
}
const rect = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];
const block = (out, slot, [x0, z0, x1, z1], y0, y1, paint, options) =>
  prism(out, slot, rect(x0, z0, x1, z1), y0, y1, paint, options);

/** `n` equal openings centered in the bays between u0 and u1. */
const bays = (n, u0, u1, item) =>
  Array.from({ length: n }, (_, i) => ({ ...item, u: u0 + ((i + 0.5) * (u1 - u0)) / n }));

/**
 * A wall from a to b with openings { u, w, y, h }: center along the wall, width, sill, height.
 * Near levels cut and recess them, the district level lays a pane on the wall, and the far level
 * joins the panes of a row into one band of the mean color. `join` names the side on which an
 * opening runs on into the next one.
 */
function wall(out, detail, slot, a, b, y0, y1, paint, openings = [], options = {}) {
  const F = wallFace(a, b);
  const { recess = 0.28, pane = 'glass', tint = glass, bar = frame } = options;
  const face = (s, u0, u1, v0, v1, d, color) =>
    quad4(out, s, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), color);
  if (detail < 2 || !openings.length) {
    face(slot, 0, F.length, y0, y1, 0, paint);
    if (detail === 1)
      for (const o of openings)
        face(o.pane ?? pane, o.u - o.w / 2, o.u + o.w / 2, o.y, o.y + o.h, 0.06, o.tint ?? tint);
    else if (detail === 0 && options.bands !== false) {
      const rows = new Map();
      for (const o of openings) {
        const key = `${o.y}:${o.h}`;
        rows.set(key, [...(rows.get(key) ?? []), o]);
      }
      for (const row of rows.values()) {
        const u0 = Math.min(...row.map((o) => o.u - o.w / 2)),
          u1 = Math.max(...row.map((o) => o.u + o.w / 2));
        const share = row.reduce((sum, o) => sum + o.w, 0) / (u1 - u0);
        face(
          slot,
          u0,
          u1,
          row[0].y,
          row[0].y + row[0].h,
          0.12,
          mix(paint, row[0].tint ?? tint, share),
        );
      }
    }
    return F;
  }
  const levels = [...new Set([y0, y1, ...openings.flatMap((o) => [o.y, o.y + o.h])])]
    .filter((y) => y >= y0 && y <= y1)
    .sort((p, q) => p - q);
  let from = y0,
    last;
  const strip = (v0, v1, cut) => {
    let u = 0;
    for (const o of cut) {
      if (o.u - o.w / 2 - u > 1e-3) face(slot, u, o.u - o.w / 2, v0, v1, 0, paint);
      u = o.u + o.w / 2;
    }
    if (F.length - u > 1e-3) face(slot, u, F.length, v0, v1, 0, paint);
  };
  for (let j = 0; j + 1 < levels.length; j++) {
    const cut = openings
      .filter((o) => o.y <= levels[j] + 1e-6 && o.y + o.h >= levels[j + 1] - 1e-6)
      .sort((p, q) => p.u - q.u);
    const same = last && cut.length === last.length && cut.every((o, i) => o === last[i]);
    if (last && !same) {
      strip(from, levels[j], last);
      from = levels[j];
    }
    last = cut;
  }
  strip(from, y1, last);
  for (const o of openings) {
    const d = -(o.recess ?? recess),
      u0 = o.u - o.w / 2,
      u1 = o.u + o.w / 2,
      v1 = o.y + o.h,
      side = o.side ?? paint;
    face(o.pane ?? pane, u0, u1, o.y, v1, d, o.tint ?? tint);
    quad4(out, slot, F.P(u0, o.y, 0), F.P(u0, o.y, d), F.P(u0, v1, d), F.P(u0, v1, 0), side);
    quad4(out, slot, F.P(u1, o.y, d), F.P(u1, o.y, 0), F.P(u1, v1, 0), F.P(u1, v1, d), side);
    if (o.join !== 'bottom')
      quad4(out, slot, F.P(u0, o.y, 0), F.P(u1, o.y, 0), F.P(u1, o.y, d), F.P(u0, o.y, d), side);
    if (o.join !== 'top')
      quad4(out, slot, F.P(u0, v1, d), F.P(u1, v1, d), F.P(u1, v1, 0), F.P(u0, v1, 0), side);
    const [nx, ny] = o.bars ?? [0, 0],
      t = o.bar ?? 0.05;
    for (let i = 1; i <= nx; i++) {
      const u = u0 + (o.w * i) / (nx + 1);
      face('trim', u - t, u + t, o.y, v1, d + 0.06, o.barTint ?? bar);
    }
    for (let i = 1; i <= ny; i++) {
      const v = o.y + (o.h * i) / (ny + 1);
      face('trim', u0, u1, v - t, v + t, d + 0.09, o.barTint ?? bar);
    }
  }
  return F;
}
const circle = (x, z, r, n, a0 = 0, turn = Math.PI * 2) =>
  Array.from({ length: n + (turn < 6.28 ? 1 : 0) }, (_, i) => {
    const a = a0 + (turn * i) / n;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });

// Meters in the pier's own frame: +x along the pier towards its bow (east-northeast), +z towards
// the harbor basin on the south side. Level 0 is the sea.
const white = rgb('dfe3e4'),
  whiteLow = rgb('c9cfd1'),
  cloth = rgb('eef0ef'),
  concrete = rgb('a5a49e'),
  pile = rgb('4a4741'),
  dark = rgb('33383d'),
  glass = rgb('3c5360'),
  green = rgb('5d8f8a'),
  blue = rgb('4d6f82'),
  frame = rgb('d3d8da'),
  paving = rgb('a69c90'),
  roofing = rgb('c4c6c4'),
  letter = rgb('23303a');
const G = -7,
  WHARF = 4,
  DECK = 16,
  BLOCK = 25;

const sides = (ring) => {
  const r = outwardRing(ring);
  return r.map((a, i) => [a, r[(i + 1) % r.length]]);
};
/** Rectangle on a wall between two places along it and two heights. */
const put = (out, slot, F, u0, u1, v0, v1, d, paint) =>
  quad4(out, slot, F.P(u0, v0, d), F.P(u1, v0, d), F.P(u1, v1, d), F.P(u0, v1, d), paint);
/** Horizontal strip along a wall between two depths, seen from above or from below. */
function ledge(out, slot, F, y, d0, d1, paint, up = true) {
  const p = [F.P(0, y, d1), F.P(F.length, y, d1), F.P(F.length, y, d0), F.P(0, y, d0)];
  quad4(out, slot, ...(up ? p : p.reverse()), paint);
}
/** Even rows of single panes laid on a wall. */
function panes(out, F, u0, u1, n, y0, floor, rows, w, h, paint, d = 0.06) {
  const step = (u1 - u0) / n;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < n; i++) {
      const u = u0 + step * (i + 0.5);
      put(out, 'glass', F, u - w / 2, u + w / 2, y0 + j * floor, y0 + j * floor + h, d, paint);
    }
}
/** Curtain wall with fine floor lines and mullions. */
function curtain(out, detail, a, b, y0, y1, paint, floor = 2.86, step = 2.4) {
  const F = wallFace(a, b);
  put(out, 'glass', F, 0, F.length, y0, y1, 0, paint);
  if (detail < 2) return;
  const m = Math.max(1, Math.round((y1 - y0) / floor)),
    n = Math.max(1, Math.round(F.length / step));
  for (let i = 1; i <= m; i++) {
    const y = y0 + ((y1 - y0) * i) / m;
    put(out, 'trim', F, 0, F.length, y - 0.14, y, 0.05, mix(paint, frame, 0.45));
  }
  for (let i = 1; i < n; i++)
    put(
      out,
      'trim',
      F,
      (F.length * i) / n - 0.06,
      (F.length * i) / n + 0.06,
      y0,
      y1,
      0.09,
      mix(paint, frame, 0.35),
    );
}

// ---- Wharf and promenade deck --------------------------------------------------------------------
const APRON = [
  [-222, -70],
  [88, -70],
  [270, -3],
  [283, 2],
  [350, 28],
  [350, 35],
  [-134, 35],
  [-134, 20],
  [-150, 0],
  [-190, 0],
  [-222, -40],
];
const PIER = [
  [-236, -60.2],
  [87.8, -60],
  [116.8, -49.3],
  [148.7, -37.5],
  [169.9, -29.7],
  [212.7, -14],
  [235, -5.8],
  [266.8, 5.9],
  [270.5, 8.5],
  [272.5, 12.8],
  [272.2, 17.6],
  [269.5, 21.3],
  [264.8, 23.2],
  [83.8, 22.6],
  [-97.6, 22.6],
  [-134.1, 22.9],
  [-166.8, 49.1],
  [-183.4, 26],
  [-221.8, -25.5],
  [-249.5, -60.1],
];
function wharf(out, detail) {
  cap(out, 'base', APRON, WHARF, concrete);
  sides(APRON).forEach(([a, b]) => {
    const F = wallFace(a, b),
      sea =
        Math.max(a[1], b[1]) > 20
          ? Math.min(a[1], b[1]) >= 20 || a[0] > 300
          : Math.min(a[1], b[1]) < -2;
    if (!detail)
      return sea && put(out, 'base', F, 0, F.length, G, WHARF, 0, mix(concrete, pile, 0.6));
    put(out, 'base', F, 0, F.length, 2.2, WHARF, 0, mix(concrete, pile, 0.25));
    put(
      out,
      'base',
      F,
      0,
      F.length,
      G,
      2.2,
      detail === 2 && sea ? -1.2 : -0.1,
      mix(pile, dark, 0.5),
    );
    if (detail < 2 || !sea) return;
    ledge(out, 'base', F, 2.2, -1.2, 0, pile, false);
    const n = Math.round(F.length / 4.4);
    for (let i = 0; i < n; i++) {
      const u = (F.length * (i + 0.5)) / n;
      put(out, 'base', F, u - 0.32, u + 0.32, G, 2.2, -0.12, mix(pile, concrete, 0.3));
    }
  });
}
/**
 * Two-storey side of the pier: open bays below, a glazed gallery above, white columns through
 * both and a solid band under the promenade.
 */
function arcade(
  out,
  detail,
  a,
  b,
  {
    n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5.85),
    y0 = WHARF,
    y1 = DECK,
    floor = 9.5,
    sill = 10.3,
    head = 13.7,
    low = dark,
  } = {},
) {
  const F = wallFace(a, b),
    L = F.length;
  if (!detail) {
    put(out, 'panel', F, 0, L, y0 > WHARF ? y0 : G, y1, 0, white);
    put(out, 'panel', F, 0, L, y0, floor, 0.12, mix(low, white, 0.25));
    if (L > 20) put(out, 'panel', F, 0, L, sill, head, 0.12, mix(glass, white, 0.3));
    return;
  }
  const near = detail === 2;
  put(out, 'panel', F, 0, L, head, y1, 0, white);
  put(out, 'panel', F, 0, L, floor, sill, 0, white);
  put(out, 'glass', F, 0, L, sill, head, near ? -0.4 : -0.02, glass);
  put(out, 'panel', F, 0, L, y0, floor, near ? -1.6 : -0.02, low);
  if (near) {
    ledge(out, 'panel', F, head, -0.4, 0, whiteLow, false);
    ledge(out, 'panel', F, sill, -0.4, 0, white);
    ledge(out, 'panel', F, floor, -1.6, 0, whiteLow, false);
    put(out, 'trim', F, 0, L, 11.9, 12.02, -0.34, frame);
  }
  const m = near ? n : Math.round(n / 3);
  for (let i = 0; i <= m; i++) {
    const u = Math.min(L - 0.36, Math.max(0.36, (L * i) / m)),
      w = near ? 0.36 : 0.5;
    put(out, 'panel', F, u - w, u + w, y0, near ? y1 - 0.6 : head, near ? 0.16 : 0.08, white);
    if (!near) continue;
    quad4(
      out,
      'panel',
      F.P(u - w, y0, -1.6),
      F.P(u - w, y0, 0.16),
      F.P(u - w, y1 - 0.6, 0.16),
      F.P(u - w, y1 - 0.6, -0.4),
      whiteLow,
    );
    quad4(
      out,
      'panel',
      F.P(u + w, y0, 0.16),
      F.P(u + w, y0, -1.6),
      F.P(u + w, y1 - 0.6, -0.4),
      F.P(u + w, y1 - 0.6, 0.16),
      whiteLow,
    );
    if (i < m)
      for (const k of [1 / 3, 2 / 3])
        put(
          out,
          'trim',
          F,
          u + (L / m) * k - 0.05,
          u + (L / m) * k + 0.05,
          sill,
          head,
          -0.36,
          frame,
        );
  }
}
/** Railing: two bars and posts, visible from both sides. */
function railing(out, a, b, y, step = 5.85) {
  const F = wallFace(a, b);
  const both = (u0, u1, v0, v1) => {
    put(out, 'trim', F, u0, u1, v0, v1, -0.3, frame);
    quad4(
      out,
      'trim',
      F.P(u1, v0, -0.34),
      F.P(u0, v0, -0.34),
      F.P(u0, v1, -0.34),
      F.P(u1, v1, -0.34),
      frame,
    );
  };
  both(0, F.length, y + 1.02, y + 1.12);
  both(0, F.length, y + 0.5, y + 0.56);
  const n = Math.max(1, Math.round(F.length / step));
  for (let i = 0; i <= n; i++) {
    const u = Math.min(F.length - 0.05, Math.max(0.05, (F.length * i) / n));
    both(u - 0.05, u + 0.05, y, y + 1.02);
  }
}
function pier(out, detail) {
  cap(out, 'deck', PIER, DECK, paving);
  for (const [a, b] of sides(PIER)) {
    const land =
      Math.min(a[0], b[0]) < -221 ||
      (a[1] > 22.7 && a[0] < -97) ||
      (b[1] > 22.7 && b[0] < -97) ||
      Math.max(a[0], b[0]) < -183;
    const north = Math.abs(a[1] - b[1]) < 1 && a[1] < -59 && a[0] > 0;
    if (north) {
      // From the bow end of the straight side to the ramp from the city.
      arcade(out, detail, a, [-222, a[1]]);
      put(out, 'panel', wallFace([-222, a[1]], b), 0, -222 - b[0], G, DECK, 0, whiteLow);
    } else if (land)
      put(out, 'panel', wallFace(a, b), 0, wallFace(a, b).length, G, DECK, 0, whiteLow);
    else arcade(out, detail, a, b);
    if (detail === 2 && !land) railing(out, a, b, DECK);
  }
}
/** Glazed gallery and stair hall that stand on the wharf before the south side. */
function southGallery(out, detail) {
  const [x0, x1, x2, z0, z1] = [-75, 5, 46, 22.6, 30.4];
  const F = wallFace([x0, z1], [x1, z1]);
  const roof = (p, q, y0, y1) =>
    quad4(out, 'deck', [p, y0, z1], [q, y0, z1], [q, y1, z0], [p, y1, z0], roofing);
  put(out, 'panel', F, 0, F.length, 9, 14.2, 0, white);
  put(out, 'glass', F, 0.8, F.length - 0.8, 10.1, 13.2, 0.06, glass);
  roof(x0, x2, 14.2, 15.9);
  for (const [x, side] of [
    [x0, -1],
    [x2, 1],
  ]) {
    const low = side < 0 ? 9 : G;
    const p = [
      [x, low, z0],
      [x, low, z1],
      [x, 14.2, z1],
      [x, 15.9, z0],
    ];
    quad4(out, 'panel', ...(side < 0 ? p : p.reverse()), white);
  }
  quad4(out, 'panel', [x1, G, z0], [x1, G, z1], [x1, 9, z1], [x1, 9, z0], white);
  cap(out, 'panel', rect(x0, z0, x1, z1), 9, whiteLow, { down: true });
  const H = wallFace([x1, z1], [x2, z1]);
  put(out, 'panel', H, 0, H.length, G, 14.2, 0, white);
  for (const [u0, u1, v0, v1] of [
    [1.5, 12.5, 4.6, 9],
    [22, 39.5, 4.6, 8.2],
    [22, 39.5, 10, 13.2],
  ])
    put(out, 'glass', H, u0, u1, v0, v1, 0.06, glass);
  if (!detail) return;
  const n = detail === 2 ? 14 : 7;
  for (let i = 0; i <= n; i++) {
    const x = x0 + 0.5 + ((x1 - x0 - 1) * i) / n;
    prism(out, 'trim', circle(x, z1 - 0.7, 0.36, detail === 2 ? 6 : 4), G, 9, white, {
      top: false,
    });
    if (detail === 2) put(out, 'panel', F, x - x0 - 0.3, x - x0 + 0.3, 9, 14.2, 0.1, white);
  }
  // Open stair from the wharf to the promenade.
  const step = (u0, u1, v0, v1) => {
    quad4(
      out,
      'trim',
      H.P(u0, v0, 0.1),
      H.P(u1, v1, 0.1),
      H.P(u1, v1 + 1.5, 0.1),
      H.P(u0, v0 + 1.5, 0.1),
      whiteLow,
    );
  };
  step(9, 20, 5, 12.4);
  if (detail < 2) return;
  put(out, 'trim', F, 0.8, F.length - 0.8, 11.55, 11.67, 0.09, frame);
  for (let i = 1; i < 42; i++)
    if (i % 3)
      put(
        out,
        'trim',
        F,
        0.5 + (79 * i) / 42 - 0.05,
        0.5 + (79 * i) / 42 + 0.05,
        10.1,
        13.2,
        0.09,
        frame,
      );
  for (const [v0, v1] of [
    [4.6, 8.2],
    [10, 13.2],
  ]) {
    for (let i = 0; i <= 5; i++)
      put(out, 'trim', H, 22 + 3.5 * i - 0.12, 22 + 3.5 * i + 0.12, v0, v1, 0.09, white);
    put(out, 'trim', H, 22, 39.5, (v0 + v1) / 2 - 0.05, (v0 + v1) / 2 + 0.05, 0.1, frame);
  }
  for (let i = 1; i < 9; i++)
    put(out, 'trim', H, 9.4 + 1.2 * i, 9.5 + 1.2 * i, 5.3 + 0.8 * i, 6.7 + 0.8 * i, 0.13, glass);
}
/** Stair hall on the north wharf, with the long covered stair beside it. */
function northStair(out, detail) {
  const [x0, x1, z0, z1] = [-190, -166, -66, -60.2];
  block(out, 'panel', [x0, z0, x1, z1], G, 15.4, white, { roof: 'deck', roofPaint: roofing });
  const F = wallFace([x1, z0], [x0, z0]);
  for (const [u0, u1, v0, v1] of [
    [1, 11, 10.2, 13.6],
    [1, 11, 5.2, 8.8],
    [13, 23, 10.2, 13.6],
  ])
    put(out, 'glass', F, u0, u1, v0, v1, detail ? 0.06 : 0.12, glass);
  // The covered stair comes down towards the bow.
  const [p, q] = [
    [x1, 15.2, 9.4],
    [-145, 7.2, 4.2],
  ];
  const s = (x, y, z) => [x, y, z];
  quad4(
    out,
    'panel',
    s(q[0], G, z0 + 0.6),
    s(p[0], G, z0 + 0.6),
    s(p[0], p[1], z0 + 0.6),
    s(q[0], q[1], z0 + 0.6),
    white,
  );
  quad4(
    out,
    'deck',
    s(p[0], p[1], z0 + 0.6),
    s(p[0], p[1], z1),
    s(q[0], q[1], z1),
    s(q[0], q[1], z0 + 0.6),
    roofing,
  );
  quad4(
    out,
    'panel',
    s(q[0], G, z1),
    s(q[0], G, z0 + 0.6),
    s(q[0], q[1], z0 + 0.6),
    s(q[0], q[1], z1),
    white,
  );
  if (!detail) return;
  const S = (x, k) => [x, WHARF + 0.6 + (p[1] - WHARF - 1.4) * k, z0 + 0.54];
  const at = (x, up) => S(x, ((q[0] - x) / (q[0] - p[0])) * 0.72 + up);
  quad4(out, 'glass', at(-147.5, 0.06), at(-167, 0.06), at(-167, 0.24), at(-147.5, 0.24), glass);
  if (detail < 2) return;
  for (let i = 1; i < 8; i++) {
    const u = 1 + (i > 4 ? i + 0.8 : i) * 2.5;
    if (u < 23) put(out, 'trim', F, u - 0.06, u + 0.06, 5.2, 13.6, 0.1, white);
  }
}

// ---- Convention hall and the sails ---------------------------------------------------------------
const LETTERS = {
  A: [
    [0, 0, 0.5, 1],
    [0.5, 1, 1, 0],
    [0.22, 0.36, 0.78, 0.36],
  ],
  C: [
    [1, 1, 0, 1],
    [0, 1, 0, 0],
    [0, 0, 1, 0],
  ],
  D: [
    [0, 0, 0, 1],
    [0, 1, 1, 0.75],
    [1, 0.75, 1, 0.25],
    [1, 0.25, 0, 0],
  ],
  E: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [0, 0.5, 0.85, 0.5],
    [0, 0, 1, 0],
  ],
  L: [
    [0, 0, 0, 1],
    [0, 0, 1, 0],
  ],
  N: [
    [0, 0, 0, 1],
    [0, 1, 1, 0],
    [1, 0, 1, 1],
  ],
  P: [
    [0, 0, 0, 1],
    [0, 1, 1, 1],
    [1, 1, 1, 0.45],
    [1, 0.45, 0, 0.45],
  ],
};
/** Capital letters along a wall from u0, `pitch` meters apart. */
function write(out, F, text, u0, pitch, y, h) {
  const t = 0.19,
    w = pitch * 0.66;
  [...text].forEach((ch, i) => {
    for (const [x0, y0, x1, y1] of LETTERS[ch]) {
      const [ax, ay, bx, by] = [
        u0 + i * pitch + x0 * w,
        y + y0 * h,
        u0 + i * pitch + x1 * w,
        y + y1 * h,
      ];
      const l = Math.hypot(bx - ax, by - ay),
        [nx, ny] = [(-(by - ay) / l) * t, ((bx - ax) / l) * t];
      quad4(
        out,
        'trim',
        F.P(ax - nx, ay - ny, 0.1),
        F.P(bx - nx, by - ny, 0.1),
        F.P(bx + nx, by + ny, 0.1),
        F.P(ax + nx, ay + ny, 0.1),
        letter,
      );
    }
  });
}
const [HX0, HX1, HZ0, HZ1] = [-106, 88, -48.8, 21];
const PODS = [
  [-53.5, -41],
  [-4.7, 8],
  [43.8, 57],
];
function hall(out, detail) {
  const N = wallFace([HX1, HZ0], [HX0, HZ0]),
    U = (x) => HX1 - x;
  put(out, 'panel', N, 0, N.length, DECK, BLOCK, 0, white);
  const openings = detail
    ? [
        [-97, 13, 5],
        [-24, 13, 4.2],
        [33, 11, 4.2],
        [-58, 5, 2.4],
        [-6, 4, 2.4],
        [60, 5, 2.4],
      ].map(([x, w, h]) => ({ u: x - HX0, w, y: DECK + 0.4, h, tint: dark, recess: 2.2 }))
    : [];
  wall(out, detail, 'panel', [HX0, HZ1], [HX1, HZ1], DECK, 21.2, white, openings);
  // The terrace band stands out over the wall below it.
  const S = wallFace([HX0, HZ1 + 1.4], [HX1, HZ1 + 1.4]);
  put(out, 'panel', S, 0, S.length, 21.2, BLOCK + 0.9, 0, white);
  ledge(out, 'panel', S, 21.2, -1.4, 0, whiteLow, false);
  ledge(out, 'panel', S, BLOCK + 0.9, -0.4, 0, white);
  quad4(
    out,
    'panel',
    S.P(S.length, BLOCK, -0.4),
    S.P(0, BLOCK, -0.4),
    S.P(0, BLOCK + 0.9, -0.4),
    S.P(S.length, BLOCK + 0.9, -0.4),
    white,
  );
  for (const [x, a, b] of [
    [HX0, 0, 1],
    [HX1, 1, 0],
  ]) {
    const E = [
      [x, HZ1],
      [x, HZ1 + 1.4],
    ];
    quad4(
      out,
      'panel',
      [x, 21.2, E[a][1]],
      [x, 21.2, E[b][1]],
      [x, BLOCK + 0.9, E[b][1]],
      [x, BLOCK + 0.9, E[a][1]],
      white,
    );
  }
  const E = wallFace([HX1, HZ1], [HX1, HZ0]);
  put(out, 'panel', E, 0, E.length, DECK, BLOCK, 0, white);
  const W = wallFace([HX0, HZ0], [HX0, HZ1]);
  put(out, 'panel', W, 0, W.length, DECK, BLOCK, 0, white);
  cap(out, 'deck', rect(HX0, HZ0, HX1, HZ1 + 1.4), BLOCK, paving);
  block(out, 'panel', [HX0, -40, 72, 11], BLOCK, 29.6, white, { roof: 'deck', roofPaint: roofing });
  // White bays with a round window, and green glass canopies between them.
  for (const [a, b] of PODS) {
    block(out, 'panel', [a, -53, b, HZ0], DECK, 26.2, white);
    if (!detail) continue;
    const F = wallFace([b, -53], [a, -53]),
      c = F.length / 2,
      n = detail === 2 ? 16 : 8;
    const disk = (r, y, d) =>
      Array.from({ length: n }, (_, i) =>
        F.P(c + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n), d),
      );
    const [outer, inner] = [disk(2.75, 21.9, 0.06), disk(2.3, 21.9, 0.09)];
    for (let i = 1; i + 1 < n; i++) {
      tri(out, 'trim', outer[0], outer[i], outer[i + 1], whiteLow);
      tri(out, 'glass', inner[0], inner[i], inner[i + 1], mix(glass, white, 0.35));
    }
  }
  const spans = [
    [-100, PODS[0][0]],
    [PODS[0][1], PODS[1][0]],
    [PODS[1][1], PODS[2][0]],
    [PODS[2][1], 86],
  ];
  const bend = tier(detail, 1, 2, 4);
  const arc = Array.from({ length: bend + 1 }, (_, i) => {
    const t = (Math.PI / 2) * (i / bend);
    return [HZ0 - 3.9 * Math.cos(t), 17.2 + 4.6 * Math.sin(t)];
  });
  for (const [a, b] of spans) {
    for (let i = 0; i + 1 < arc.length; i++) {
      const [[z0, y0], [z1, y1]] = [arc[i], arc[i + 1]];
      quad4(out, 'glass', [b, y0, z0], [a, y0, z0], [a, y1, z1], [b, y1, z1], green);
      if (detail < 2) continue;
      const m = Math.round((b - a) / 3);
      const o = [0, 0.05, -0.05];
      const add = (p) => p.map((v, k) => v + o[k]);
      for (let j = 0; j <= m; j++) {
        const x = Math.min(b - 0.09, Math.max(a + 0.09, a + ((b - a) * j) / m));
        quad4(
          out,
          'trim',
          add([x + 0.09, y0, z0]),
          add([x - 0.09, y0, z0]),
          add([x - 0.09, y1, z1]),
          add([x + 0.09, y1, z1]),
          frame,
        );
      }
    }
    put(out, 'panel', wallFace([b, arc[0][0]], [a, arc[0][0]]), 0, b - a, DECK, 17.2, 0, white);
    for (const [x, turn] of [
      [a, 0],
      [b, 1],
    ]) {
      const side = [[x, DECK, HZ0], [x, DECK, arc[0][0]], ...arc.map(([z, y]) => [x, y, z])];
      for (let i = 1; i + 1 < side.length; i++)
        tri(
          out,
          'glass',
          side[0],
          ...(turn ? [side[i], side[i + 1]] : [side[i + 1], side[i]]),
          green,
        );
    }
  }
  if (detail < 2) return;
  write(out, N, 'CANADA', U(27.9), 2.5, 22.3, 2.1);
  write(out, N, 'PLACE', U(-21.4), 2.35, 22.3, 2.1);
  railing(out, [HX0, HZ1 + 1.4], [HX1, HZ1 + 1.4], BLOCK + 0.4);
}
// Ridge and valley heights along one sail, from the north mast to the south mast.
const PITCH = 24.5,
  RIDGE = [
    [0, 50],
    [4, 47],
    [8, 44],
    [12, 42],
    [16, 41],
    [20, 40.2],
    [40, 40],
  ],
  VALLEY = [
    [-41, 29.5],
    [-38, 29.5],
    [-34, 31],
    [-30, 33],
    [-26, 35],
    [-22, 36],
    [-14, 36],
    [-6, 35.5],
    [0, 33.5],
    [4, 32],
    [8, 30.5],
    [11, 29],
  ],
  EAST = [
    [-38.5, 17, 29.7],
    [-30, 19, 29.7],
    [-22, 21, 30],
    [-17, 23, 34],
    [-12, 22, 38],
    [-6, 15.5, 39.5],
    [0, 12.3, 38.5],
    [9.5, 11, 29.7],
  ];
function along(table, x, k = 1) {
  let i = 0;
  while (i + 2 < table.length && table[i + 1][0] < x) i++;
  const [a, b] = [table[i], table[i + 1]],
    t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
  return a[k] + (b[k] - a[k]) * t;
}
function sails(out, detail) {
  const S = tier(
    detail,
    [0, 0.25, 0.75, 1],
    [0, 0.12, 0.33, 0.67, 0.88, 1],
    [0, 0.05, 0.1, 0.17, 0.25, 0.36, 0.5, 0.64, 0.75, 0.83, 0.9, 0.95, 1],
  );
  const T = tier(detail, [0, 0.35, 1], [0, 0.2, 0.55, 1], [0, 0.06, 0.15, 0.27, 0.43, 0.68, 1]);
  const across = [
    ...T.slice(1)
      .reverse()
      .map((t) => -t),
    ...T,
  ];
  for (let k = 0; k < 5; k++) {
    const [ax, bx] = [-61.5 + PITCH * k, -13.2 + PITCH * k];
    const point = (s, t) => {
      const x = ax + (bx - ax) * s,
        z = -40.1 + 51.3 * s,
        d = Math.min(s, 1 - s) * Math.hypot(bx - ax, 51.3);
      const top = along(RIDGE, d);
      const last = k === 4 && t > 0;
      const low = last ? along(EAST, z, 2) : k === 0 && t < 0 ? 29.7 : along(VALLEY, z);
      const width = last ? along(EAST, z) : PITCH / 2;
      const p = 1.1 + Math.max(0, (top - low - 4) / 16) * 0.42;
      return [x + t * width, low + (top - low) * (1 - Math.abs(t)) ** p, z];
    };
    const net = S.map((s) => across.map((t) => point(s, t)));
    for (let j = 0; j + 1 < net.length; j++)
      for (let i = 0; i + 1 < across.length; i++)
        quad4(out, 'cloth', net[j][i], net[j + 1][i], net[j + 1][i + 1], net[j][i + 1], cloth);
    // The ends stand almost upright behind the masts and are tied to the terrace.
    for (const [row, z, south] of [
      [net[0], -40.3, 0],
      [net[net.length - 1], 11.4, 1],
    ])
      for (let i = 0; i + 1 < row.length; i++) {
        const [p, q] = south ? [row[i], row[i + 1]] : [row[i + 1], row[i]];
        quad4(out, 'cloth', [p[0], BLOCK, z], [q[0], BLOCK, z], q, p, cloth);
      }
    // Upright edge of the last sail towards the round hall.
    if (k === 4)
      for (let j = 0; j + 1 < net.length; j++) {
        const [p, q] = [net[j + 1], net[j]].map((row) => row[row.length - 1]);
        quad4(out, 'cloth', [p[0], BLOCK, p[2]], [q[0], BLOCK, q[2]], q, p, cloth);
      }
    if (k === 0 || k === 4)
      for (const [row, z] of [
        [net[0], -40.3],
        [net[net.length - 1], 11.4],
      ]) {
        const p = row[k ? row.length - 1 : 0],
          t = [[p[0], BLOCK, z], [p[0], BLOCK, p[2]], p];
        const flip = z < 0 === (k === 4);
        tri(out, 'cloth', t[0], ...(flip ? [t[2], t[1]] : [t[1], t[2]]), cloth);
      }
    for (const [x, z, sign] of [
      [ax, -40.95, -1],
      [bx, 12.05, 1],
    ]) {
      const n = detail === 2 ? 8 : 4;
      if (!detail) {
        spire(out, 'trim', [x, z], 0.9, 3, BLOCK, 30.3, white);
        continue;
      }
      prism(out, 'trim', circle(x, z, 0.62, n), BLOCK, 53.4, white, { top: false });
      spire(out, 'trim', [x, z], 0.62, n, 53.4, 1.9, white);
      if (detail === 2)
        prism(out, 'trim', circle(x, z, 0.95, 8), 49.6, 50.5, whiteLow, { bottom: true });
      for (const dx of [-7.5, 7.5]) {
        const far = sign < 0 ? -48 : 21.8;
        const [a, b] = [
          [x, 53, z],
          [x + dx, BLOCK + (sign < 0 ? 0 : 0.9), far],
        ];
        if (detail === 2) beam(out, 'trim', a, b, 0.13, 0.13, whiteLow);
      }
    }
  }
  // Round hall at the bow end, below the last sail.
  const n = tier(detail, 8, 16, 28),
    ring = circle(85.5, -4.5, 15.7, n);
  prism(out, 'panel', ring, 21, 37.6, white, { roof: 'cloth', roofPaint: cloth });
}

// ---- Bow building and gangways -------------------------------------------------------------------
const TERRACE = [
  [86, -42],
  [118, -36.5],
  [150, -28.5],
  [186, -14],
  [206, -3.6],
  [209, 5],
  [204, 14],
  [186, 18.6],
  [165, 21.4],
  [86, 21.4],
];
const LOUNGE = [
  [121, -32],
  [187, -8],
  [201, -3],
  [205, 4],
  [203, 11],
  [197, 13.5],
  [139, 13],
  [105, 12.8],
  [108, -20],
];
function bow(out, detail) {
  for (const [a, b] of sides(TERRACE)) {
    if (Math.max(a[0], b[0]) < 87) continue;
    const F = wallFace(a, b);
    put(out, 'panel', F, 0, F.length, DECK, 22.4, 0, white);
    if (detail || F.length > 20)
      put(out, 'glass', F, 0.7, F.length - 0.7, 17.3, 20.4, detail ? 0.06 : 0.12, glass);
    if (!detail) continue;
    ledge(out, 'panel', F, 22.4, -0.35, 0, white);
    quad4(
      out,
      'panel',
      F.P(F.length, 21.5, -0.35),
      F.P(0, 21.5, -0.35),
      F.P(0, 22.4, -0.35),
      F.P(F.length, 22.4, -0.35),
      white,
    );
    if (detail < 2) continue;
    const n = Math.max(1, Math.round(F.length / 2.9));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(F.length - 0.5, Math.max(0.5, (F.length * i) / n)),
        w = i % 2 ? 0.06 : 0.3;
      put(out, 'trim', F, u - w, u + w, 17.3, 20.4, 0.1, white);
    }
    put(out, 'trim', F, 0.7, F.length - 0.7, 18.8, 18.92, 0.09, frame);
  }
  cap(out, 'deck', TERRACE, detail ? 21.5 : 22.4, paving);
  // Lounge with a glass front under a flat white vault.
  const c = [158, 0],
    eave = detail ? 25.5 : 24.9;
  const ring = outwardRing(LOUNGE),
    wide = detail ? ring.map(([x, z]) => [x + (x - c[0]) * 0.012, z + (z - c[1]) * 0.06]) : ring,
    inner = ring.map(([x, z]) => [c[0] + (x - c[0]) * 0.86, c[1] + (z - c[1]) * 0.62]);
  ring.forEach((a, i) => {
    const k = (i + 1) % ring.length,
      b = ring[k];
    curtain(out, detail, a, b, 21.5, 24.9, mix(green, glass, 0.4), 3.4, 3);
    const [p, q, s, t] = [wide[i], wide[k], inner[k], inner[i]];
    if (detail)
      quad4(
        out,
        'cloth',
        [p[0], 24.9, p[1]],
        [q[0], 24.9, q[1]],
        [q[0], 25.5, q[1]],
        [p[0], 25.5, p[1]],
        cloth,
      );
    quad4(
      out,
      'cloth',
      [p[0], eave, p[1]],
      [q[0], eave, q[1]],
      [s[0], 27.1, s[1]],
      [t[0], 27.1, t[1]],
      cloth,
    );
  });
  if (detail) cap(out, 'panel', wide, 24.9, whiteLow, { down: true });
  cap(out, 'cloth', inner, 27.1, cloth);
}
/** White steel towers with an arched gangway, on the south wharf. */
function gangways(out, detail) {
  if (!detail) return;
  for (const x of [56, 97, 141, 186, 243]) {
    const z = 29.5,
      B = (a, b, w = 0.4) => beam(out, 'trim', a, b, w, w, white);
    for (const dx of [-3, 3])
      for (const dz of detail === 2 ? [-2.6, 2.6] : [0])
        B([x + dx, WHARF, z + dz], [x + dx, dz > 0 ? 18 : 24.5, z + dz], 0.45);
    if (detail < 2) {
      block(out, 'trim', [x - 3, z - 2.6, x + 3, z + 2.6], 11, 13, white, { bottom: true });
      continue;
    }
    block(out, 'trim', [x - 3.4, z - 3, x + 3.4, z + 3], 11.6, 12.1, whiteLow, { bottom: true });
    for (const dz of [-2.6, 2.6]) {
      B([x - 3, 17.4, z + dz], [x + 3, 17.4, z + dz]);
      B([x - 3, 12, z + dz], [x + 3, 17.4, z + dz], 0.26);
      // Arched truss of the gangway, coming down along the ship's side.
      const arch = [
        [3, 14.6],
        [7, 15],
        [11, 13.6],
        [15, 10.6],
        [18, 7],
      ];
      for (let i = 0; i + 1 < arch.length; i++) {
        const [[u0, v0], [u1, v1]] = [arch[i], arch[i + 1]];
        B([x + u0, v0, z + dz * 0.5], [x + u1, v1, z + dz * 0.5], 0.3);
        B([x + u0, v0 - 2.4, z + dz * 0.5], [x + u1, v1 - 2.4, z + dz * 0.5], 0.3);
      }
    }
    B([x - 3, 17.4, z - 2.6], [x - 3, 17.4, z + 2.6]);
    B([x + 3, 17.4, z - 2.6], [x + 3, 17.4, z + 2.6]);
  }
}

// ---- Hotel ---------------------------------------------------------------------------------------
const NZ = -49,
  SZ = 26.6;
const WEST = {
  a: [
    [-189, NZ],
    [-191, -6],
    [-189, 1],
    [-169.5, SZ],
  ],
  b: [
    [-183.5, NZ],
    [-185.5, -6],
    [-184, 1],
    [-166, SZ],
  ],
  c: [
    [-178, NZ],
    [-180, -5],
    [-162.5, SZ],
  ],
};
const EASTS = {
  a: [
    [-95, SZ],
    [-95, 18],
    [-86, 16],
    [-77, 10],
    [-77, -9],
    [-110, NZ],
  ],
  b: [
    [-100.5, SZ],
    [-100.5, 16.5],
    [-91, 14.5],
    [-82.5, 8],
    [-82.5, -8],
    [-115, NZ],
  ],
  c: [
    [-106, SZ],
    [-106, 15],
    [-95, 13],
    [-88, 7],
    [-88, -7],
    [-120, NZ],
  ],
};
/** One step of the hotel's lower body: walls with window bands and a flat roof. */
function tierOf(out, detail, west, east, y0, y1, bands, paint = white) {
  const ring = [...west, ...east];
  for (const [a, b] of sides(ring)) {
    const F = wallFace(a, b);
    const mid = (a[1] + b[1]) / 2;
    const own = bands(
      mid < NZ + 1 ? 'N' : mid > SZ - 1 ? 'S' : (a[0] + b[0]) / 2 < -150 ? 'W' : 'E',
    );
    put(out, 'panel', F, 0, F.length, y0, y1, 0, paint);
    if (!detail && F.length < 20) continue;
    for (const [v0, v1, tint = blue, u0 = 0, u1 = 1] of own) {
      const [p, q] = [Math.max(0.05, F.length * u0), Math.min(F.length - 0.05, F.length * u1)];
      put(out, 'glass', F, p, q, v0, v1, detail ? 0.06 : 0.12, tint);
      if (detail < 2) continue;
      const n = Math.max(1, Math.round((q - p) / 2.6));
      for (let i = 1; i < n; i++)
        put(
          out,
          'trim',
          F,
          p + ((q - p) * i) / n - 0.05,
          p + ((q - p) * i) / n + 0.05,
          v0,
          v1,
          0.1,
          mix(tint, frame, 0.4),
        );
    }
  }
  cap(out, 'deck', ring, y1, roofing);
}
/** Ring with a half round east end. */
const rounded = (detail, x0, z0, cx, r, z1 = z0 + 2 * r) => {
  const n = tier(detail, 4, 6, 10);
  return [[x0, z1], [x0, z0], ...circle(cx, (z0 + z1) / 2, r, n, -Math.PI / 2, Math.PI)];
};
function hotel(out, detail) {
  // Set back ground floor behind round columns.
  const foot = [
    [-184, -42],
    [-185, -5],
    [-164, 20],
    [-104, 20],
    [-104, -42],
  ];
  prism(out, 'panel', foot, DECK, 27.6, white, { top: false });
  for (const [a, b] of sides(foot)) {
    if (Math.max(a[0], b[0]) <= -104 && Math.min(a[0], b[0]) >= -104.1) continue;
    const F = wallFace(a, b);
    if (detail) put(out, 'glass', F, 1.2, F.length - 1.2, DECK + 0.6, 20.4, 0.06, glass);
    if (detail) put(out, 'glass', F, 1.2, F.length - 1.2, 22.4, 25.6, 0.06, glass);
  }
  cap(out, 'panel', [...WEST.a, ...EASTS.a], 27.6, whiteLow, { down: true });
  if (detail) {
    const post = (x, z) => {
      prism(
        out,
        'panel',
        circle(x, z, 0.8, detail === 2 ? 8 : 4),
        DECK,
        detail === 2 ? 25.6 : 27.6,
        white,
        { top: false },
      );
      if (detail < 2) return;
      const [lo, hi] = [circle(x, z, 0.8, 8), circle(x, z, 1.5, 8)];
      lo.forEach((p, i) => {
        const k = (i + 1) % 8;
        quad4(
          out,
          'panel',
          [lo[k][0], 25.6, lo[k][1]],
          [p[0], 25.6, p[1]],
          [hi[i][0], 27.6, hi[i][1]],
          [hi[k][0], 27.6, hi[k][1]],
          white,
        );
      });
    };
    for (let i = 0; i < 10; i++) post(-186.5 + i * 8.1, NZ + 1.7);
    for (let i = 0; i < 9; i++) post(-166 + i * 8.6, SZ - 1.7);
    for (let i = 1; i < 5; i++) post(-187 - i * 0.35, NZ + 1.7 + i * 8.6);
  }
  tierOf(out, detail, WEST.a, EASTS.a, 27.6, 40, (s) =>
    s === 'S'
      ? [
          [30, 32.4],
          [34.6, 37],
        ]
      : s === 'N'
        ? [[36.4, 38.6, blue, 0.02, 0.86]]
        : s === 'W'
          ? [
              [30.2, 32.2, glass, 0.1, 0.55],
              [36, 38, glass, 0.12, 0.8],
            ]
          : [
              [30, 32.4],
              [34.6, 37],
            ],
  );
  tierOf(out, detail, WEST.b, EASTS.a, 40, 44, () => [[40.9, 43.1]]);
  tierOf(out, detail, WEST.c, EASTS.b, 44, 47.6, (s) =>
    s === 'W' ? [[44.9, 46.9]] : [[44.05, 47.2]],
  );
  tierOf(out, detail, WEST.c, EASTS.c, 47.6, 51.7, (s) =>
    s === 'W' ? [[48.6, 50.8]] : [[47.65, 51.3]],
  );

  // Tower: curtain walls to the city and the harbor, white wing with single windows to the east.
  const T0 = 51.7,
    T1 = 95,
    FLOOR = 2.86;
  const g = (a, b, y1 = T1, y0 = T0) =>
    curtain(out, detail, a, b, y0, y1, blue, FLOOR * (detail === 2 ? 1 : 3), 2.6);
  g([-146, -17], [-175, -17]);
  g([-140, -10], [-146, -17]);
  g([-134, -5], [-140, -10]);
  g([-175, -17], [-179.2, -12]);
  g([-179.2, -12], [-178.6, -3]);
  g([-178.6, -3], [-168.5, 13]);
  g([-168.5, 13], [-164, 13]);
  g([-164, 13], [-136, 13]);
  const n = tier(detail, 4, 6, 10);
  const nose = circle(-111, 4, 9, n, -Math.PI / 2, Math.PI);
  const wing = (a, b, cols, w = 1.9) => {
    const F = wallFace(a, b);
    put(out, 'panel', F, 0, F.length, T0, T1, 0, white);
    if (detail === 2) panes(out, F, 0.4, F.length - 0.4, cols, T0 + 1.6, FLOOR, 14, w, 1.55, glass);
    else
      for (let j = 0; j < (detail ? 7 : 2); j++) {
        const dy = 40 / (detail ? 7 : 2);
        put(
          out,
          detail ? 'glass' : 'panel',
          F,
          0.6,
          F.length - 0.6,
          T0 + 1.6 + j * dy,
          T0 + 1.6 + (j + 0.4) * dy,
          detail ? 0.06 : 0.12,
          mix(white, glass, 0.5),
        );
      }
  };
  wing([-111, -5], [-134, -5], 7);
  wing([-136, 13], [-111, 13], 8);
  for (let i = 0; i < n; i++) {
    const [a, b] = [nose[i + 1], nose[i]];
    wing(a, b, 1, 1.8);
  }
  const plan = [
    [-175, -17],
    [-179.2, -12],
    [-178.6, -3],
    [-168.5, 13],
    ...nose.slice().reverse(),
    [-134, -5],
    [-140, -10],
    [-146, -17],
  ];
  cap(out, 'deck', plan, T1, roofing);
  // Lower steps round the nose, the glass bay on the south side and the shoulder on the north.
  for (const [cx, y] of [
    [-107, 72],
    [-103, 57.4],
  ]) {
    const ring = rounded(detail, -112, -5, cx, 9.01);
    prism(out, 'panel', ring, T0, y, white, { roof: 'deck', roofPaint: roofing });
    if (detail < 2) continue;
    const end = circle(cx, 4, 9.01, n, -Math.PI / 2, Math.PI);
    for (let i = 0; i < n; i++)
      panes(
        out,
        wallFace(end[i + 1], end[i]),
        0.3,
        Math.hypot(end[i + 1][0] - end[i][0], end[i + 1][1] - end[i][1]) - 0.3,
        1,
        T0 + 1.6,
        FLOOR,
        y > 60 ? 6 : 1,
        1.8,
        1.55,
        glass,
      );
  }
  const bay = [
    [-164, 16.4],
    [-140, 16.4],
    [-140, 13],
    [-164, 13],
  ];
  for (const [a, b] of sides(bay))
    if (Math.max(a[1], b[1]) > 14) curtain(out, detail, a, b, T0, 73, blue, FLOOR, 2.6);
  cap(out, 'deck', bay, 73, roofing);
  const rim = [
    [-173, -17],
    [-173, -20.6],
    [-148, -20.6],
    [-148, -17],
  ];
  for (const [a, b] of sides(rim))
    if (Math.min(a[1], b[1]) < -18) curtain(out, detail, a, b, T0, 86, blue, FLOOR, 2.6);
  cap(out, 'deck', rim, 86, roofing);
  // White round shaft at the city corner.
  const m = tier(detail, 5, 8, 14),
    shaft = circle(-180, -4, 4.6, m);
  prism(out, 'panel', shaft, 44, 90, white, { roof: 'deck', roofPaint: roofing });
  if (detail === 2)
    for (const [a, b] of sides(shaft))
      if ((a[0] + b[0]) / 2 < -179)
        panes(out, wallFace(a, b), 0.2, 1.85, 1, T0 - 4.12, FLOOR, 15, 1.1, 1.55, glass);
  // Glass dome over the top floor, and the small sail on the nose.
  const k = tier(detail, 6, 12, 20),
    up = tier(detail, 2, 3, 5);
  const level = (j) => {
    const t = (Math.PI / 2) * (j / up);
    return circle(-161, -5.5, 9.4 * Math.cos(t), k).map(([x, z]) => [
      x,
      97.6 + 9.2 * Math.sin(t),
      z,
    ]);
  };
  prism(out, 'panel', circle(-161, -5.5, 9.6, k), T1, 97.6, white, {
    roof: 'deck',
    roofPaint: roofing,
  });
  for (let j = 0; j < up; j++) {
    const [p, q] = [level(j), level(j + 1)];
    for (let i = 0; i < k; i++) {
      const e = (i + 1) % k;
      if (j + 1 < up) quad4(out, 'glass', p[e], p[i], q[i], q[e], mix(blue, glass, 0.4));
      else tri(out, 'glass', p[e], p[i], [-161, 106.8, -5.5], mix(blue, glass, 0.4));
      if (detail === 2 && i % 2 === 0 && j + 1 < up)
        beam(out, 'trim', p[i], q[i], 0.16, 0.16, frame);
    }
  }
  const mast = [-112, 102.4, 4];
  const feet = [
    [-106.5, T1, 0.5],
    [-106.5, T1, 7.5],
    [-117, T1, 4],
  ];
  feet.forEach((p, i) => {
    const q = feet[(i + 1) % 3];
    tri(out, 'cloth', q, p, mast, cloth);
  });
  // Glass vaults over the entrance court.
  if (!detail) return;
  for (const z of [-15, -3]) {
    const s = tier(detail, 3, 5, 8);
    const line = Array.from({ length: s + 1 }, (_, i) => [
      z + 5.4 * Math.cos((Math.PI * i) / s),
      20.4 + 4.6 * Math.sin((Math.PI * i) / s),
    ]);
    for (let i = 0; i < s; i++) {
      const [[z0, y0], [z1, y1]] = [line[i], line[i + 1]];
      quad4(out, 'glass', [-203, y0, z0], [-184, y0, z0], [-184, y1, z1], [-203, y1, z1], green);
      tri(out, 'glass', [-203, 20.4, z], [-203, y0, z0], [-203, y1, z1], mix(green, white, 0.2));
      tri(out, 'glass', [-184, 20.4, z], [-184, y1, z1], [-184, y0, z0], mix(green, white, 0.2));
      if (detail === 2)
        for (const x of [-202.9, -198, -193, -188])
          beam(out, 'trim', [x, y0, z0], [x, y1, z1], 0.16, 0.16, frame);
    }
    cap(out, 'panel', rect(-203, z - 5.4, -184, z + 5.4), 20.4, whiteLow, { down: true });
    if (detail)
      for (const x of [-202.4, -193])
        for (const dz of [-5, 5])
          block(
            out,
            'trim',
            [x - 0.25, z + dz - 0.25, x + 0.25, z + dz + 0.25],
            DECK,
            20.4,
            white,
            { top: false },
          );
  }
}

function make(out, detail) {
  wharf(out, detail);
  pier(out, detail);
  southGallery(out, detail);
  northStair(out, detail);
  hall(out, detail);
  sails(out, detail);
  bow(out, detail);
  gangways(out, detail);
  hotel(out, detail);
}
export function buildSkyline(out) {
  make(out, 0);
}
export function buildDistrict(out) {
  make(out, 1);
}
export function buildMaster(out) {
  make(out, 2);
}
