import {
  facade,
  fbox,
  lathe,
  outwardRing,
  pointedArch,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/**
 * National railway museum of Pietrarsa. +X runs southeast along the paved works street, +Z points
 * to the sea, y = 0 is the paving. Halls, quay, tracks and gardens follow the mapped outlines;
 * heights were read from photographs that show the halls at known distances.
 */
const plain = (name, slot, roughness, metallic = 0) => ({
  localRef: 'palette:#ffffff',
  name,
  slot,
  roughness,
  metallic,
});
export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88, metallic: 0 },
  lava: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.93, metallic: 0 },
  paving: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.94, metallic: 0 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87, metallic: 0 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.86, metallic: 0 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.7, metallic: 0.05 },
  glass: plain('workshop glazing and skylights', 'window', 0.35, 0.05),
  green: plain('garden beds', 'foundation', 0.97),
};

const CREAM = rgb('dfcca2');
const CREAM2 = rgb('d5c196');
const GREY = rgb('96979c');
const PALE = rgb('b5b3ae');
const STONE = rgb('6d6763');
const QUAY = rgb('75716b');
const ROCKS = ['7b7872', '8a857d', '6a6865', '948d82'].map((h) => rgb(h));
const PAVE = rgb('8a8780');
const TILES = ['a35b44', 'a7604a', '9f5740', 'a55e46'].map((h) => rgb(h));
const TILE = TILES[0];
const LIGHT = rgb('c9cfce');
const PANE = rgb('4b555c');
const WHITE = rgb('e3e1d8');
const BROWN = rgb('4d322a');
const BLUE = rgb('8fa0a9');
const IRON = rgb('3a3c3e');
const RAIL = rgb('5a4a41');
const RED = rgb('c23c2b');
const BRICK = rgb('a4563f');
const GREEN = rgb('61733f');
const HEDGE = rgb('4c6236');

const DEEP = -6.4;
const LOW = -0.12;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a) => {
  const d = Math.hypot(...a);
  return a.map((v) => v / d);
};
const UP = [0, 1, 0];
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** Small repeatable number stream for rocks and shrubs. */
const stream = (seed) => {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

/** Convex planar polygon that faces along `toward`, whatever the point order. */
function poly(out, slot, points, color, toward) {
  let n = [0, 0, 0];
  for (let i = 1; i < points.length - 1; i++) {
    const c = cross(sub(points[i], points[0]), sub(points[i + 1], points[0]));
    n = n.map((v, k) => v + c[k]);
  }
  if (Math.hypot(...n) < 1e-6) return;
  const flip = dot(n, toward) < 0;
  const ring = flip ? points.toReversed() : points;
  const normal = unit(flip ? n.map((v) => -v) : n);
  if (ring.length === 4) {
    const uv = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ];
    out.addQuad(slot, 'palette:#ffffff', ring, normal, uv, color);
  } else out.addConvexPolygon(slot, 'palette:#ffffff', ring, normal, () => [0, 0], color);
}
const front = (f) => sub(f.P(0, 0, 1), f.P(0, 0, 0));
const rect = (out, slot, f, u0, u1, y0, y1, d, color) =>
  poly(
    out,
    slot,
    [f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d)],
    color,
    front(f),
  );

/** Upright walls around a ring with a flat top; the ring may be concave. */
function extrude(
  out,
  slot,
  ring,
  y0,
  y1,
  color,
  { top = true, topSlot = slot, topColor = color } = {},
) {
  const outer = outwardRing(ring);
  outer.forEach((a, i) => {
    const b = outer[(i + 1) % outer.length];
    const f = wallFace(a, b);
    if (f.length > 1e-3) rect(out, slot, f, 0, f.length, y0, y1, 0, color);
  });
  if (!top) return;
  // Ear clipping.
  const left = outer.slice();
  const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
  const holds = (a, b, c, p) =>
    area(a, b, p) <= 1e-9 && area(b, c, p) <= 1e-9 && area(c, a, p) <= 1e-9;
  while (left.length > 2) {
    const n = left.length;
    let best = -1;
    for (let i = 0; i < n && best < 0; i++) {
      const [a, b, c] = [left[(i + n - 1) % n], left[i], left[(i + 1) % n]];
      if (area(a, b, c) > -1e-7) continue;
      if (!left.some((p) => p !== a && p !== b && p !== c && holds(a, b, c, p))) best = i;
    }
    if (best < 0) break;
    const [a, b, c] = [left[(best + n - 1) % n], left[best], left[(best + 1) % n]];
    poly(
      out,
      topSlot,
      [a, b, c].map(([x, z]) => [x, y1, z]),
      topColor,
      UP,
    );
    left.splice(best, 1);
  }
}

const lineTop = (points) => (u) => {
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b] = [points[i], points[i + 1]];
    if (u <= b[0] + 1e-9 && b[0] > a[0]) return a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0]);
  }
  return points.at(-1)[1];
};

/** Head line of an opening: flat, segmental or round, from left to right. */
function head(o, grow = 0, steps = 4) {
  const half = o.w / 2 + grow;
  if (!o.rise)
    return [
      [o.u - half, o.y1 + grow],
      [o.u + half, o.y1 + grow],
    ];
  const rise = o.rise + (grow * o.rise) / (o.w / 2);
  const r = (half * half + rise * rise) / (2 * rise);
  const a = rise >= half - 1e-6 ? Math.PI / 2 : Math.asin(half / r);
  const spring = o.y1 - o.rise;
  return range(steps + 1).map((i) => {
    const t = -a + (2 * a * i) / steps;
    return [o.u + r * Math.sin(t), spring + r * Math.cos(t) - (r - rise)];
  });
}
const outline = (o, grow = 0, steps = 4, foot = o.y0) => [
  [o.u - o.w / 2 - grow, foot],
  ...head(o, grow, steps),
  [o.u + o.w / 2 + grow, foot],
];

/** Wall skin between a base line and a top line, with the openings left out. */
function skin(out, slot, f, d, bottom, top, color, holes = []) {
  const heads = holes.map((h) => ({ ...h, line: head(h) }));
  const cuts = [...top.map((p) => p[0]), ...heads.flatMap((h) => h.line.map((p) => p[0]))];
  const [first, last] = [top[0][0], top.at(-1)[0]];
  const us = [...new Set(cuts.map((v) => +v.toFixed(5)))]
    .filter((v) => v >= first - 1e-6 && v <= last + 1e-6)
    .sort((a, b) => a - b);
  const high = lineTop(top);
  const toward = front(f);
  for (let i = 0; i < us.length - 1; i++) {
    const [a, b] = [us[i], us[i + 1]];
    if (b - a < 1e-4) continue;
    const m = (a + b) / 2;
    let low = () => bottom;
    const piece = (from, to) => {
      const ring = [
        [a, from(a)],
        [b, from(b)],
        [b, to(b)],
        [a, to(a)],
      ];
      const clean = ring.filter((p, k) => {
        const q = ring[(k + 3) % 4];
        return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4;
      });
      if (clean.length > 2)
        poly(
          out,
          slot,
          clean.map(([u, y]) => f.P(u, y, d)),
          color,
          toward,
        );
    };
    const over = heads
      .filter((h) => m > h.u - h.w / 2 && m < h.u + h.w / 2)
      .sort((p, q) => p.y0 - q.y0);
    for (const h of over) {
      if (h.y0 - low(m) > 1e-4) piece(low, () => h.y0);
      low = lineTop(h.line);
    }
    piece(low, high);
  }
}

/** Raised band along an open line of [u, y] points. */
function strip(out, slot, f, line, wide, d0, d1, color, L) {
  const middle = [
    line.reduce((s, p) => s + p[0] / line.length, 0),
    line.reduce((s, p) => s + p[1] / line.length, 0),
  ];
  const outer = line.map((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
    if (n[0] * (p[0] - middle[0]) + n[1] * (p[1] - middle[1]) < 0) n = n.map((v) => -v);
    return [p[0] + n[0] * wide, p[1] + n[1] * wide];
  });
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b, c, e] = [line[i], line[i + 1], outer[i + 1], outer[i]];
    poly(out, slot, [f.P(...a, d1), f.P(...b, d1), f.P(...c, d1), f.P(...e, d1)], color, front(f));
    if (L < 3) continue;
    const away = sub(f.P(...mix(e, c, 0.5), 0), f.P(...mix(a, b, 0.5), 0));
    poly(out, slot, [f.P(...e, d1), f.P(...c, d1), f.P(...c, d0), f.P(...e, d0)], color, away);
  }
}

/**
 * One window or door. Level 3 is a true recess with frames, level 2 a flat panel with a frame,
 * lower levels keep only the dark panel.
 */
function fill(out, f, o, L) {
  const door = o.kind === 'door';
  const pane = o.color ?? (door ? BLUE : PANE);
  const slot = o.slot ?? (door ? 'wood' : 'glass');
  const toward = front(f);
  if (L < 2) {
    if (L || !o.small)
      rect(out, slot, f, o.u - o.w / 2, o.u + o.w / 2, Math.max(o.y0, 0.02), o.y1, 0.1, pane);
    return;
  }
  const steps = 4;
  const back = L === 3 ? -(o.deep ?? 0.32) : 0.08;
  const ring = outline(o, 0, steps);
  poly(
    out,
    slot,
    ring.map(([u, y]) => f.P(u, y, back)),
    pane,
    toward,
  );
  const frame = o.trim ? (o.trim === 'lava' ? STONE : GREY) : null;
  if (L === 2) {
    if (frame)
      poly(
        out,
        o.trim === 'lava' ? 'lava' : 'trim',
        outline(o, o.band ?? 0.22, steps).map(([u, y]) => f.P(u, y, 0.04)),
        frame,
        toward,
      );
    if (!door) {
      rect(out, 'trim', f, o.u - 0.05, o.u + 0.05, o.y0, o.y1 - (o.rise ?? 0) * 0.4, 0.115, WHITE);
      const y = (o.y0 + o.y1) / 2;
      rect(out, 'trim', f, o.u - o.w / 2, o.u + o.w / 2, y - 0.05, y + 0.05, 0.115, WHITE);
    }
    return;
  }
  const closed = [...ring, ring[0]];
  const middle = f.P(o.u, (o.y0 + o.y1) / 2, 0);
  for (let i = 0; i < closed.length - 1; i++) {
    const [a, b] = [closed[i], closed[i + 1]];
    if (door && i === closed.length - 2 && o.y0 < 0.05) continue;
    const c = f.P((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0);
    poly(
      out,
      o.trim === 'lava' ? 'lava' : 'plaster',
      [f.P(...a, 0), f.P(...b, 0), f.P(...b, back), f.P(...a, back)],
      o.trim === 'lava' ? STONE : CREAM2,
      sub(middle, c),
    );
  }
  if (door) {
    const y = o.y1 - (o.rise ?? 0) - 0.25;
    rect(out, slot, f, o.u - o.w / 2, o.u + o.w / 2, y, y + 0.14, back + 0.05, IRON);
    rect(out, slot, f, o.u - 0.04, o.u + 0.04, Math.max(0.05, o.y0), y, back + 0.05, IRON);
  } else {
    const n = o.w > 1.8 ? 3 : 2;
    const top = lineTop(head(o));
    for (const i of range(n - 1)) {
      const u = o.u - o.w / 2 + (o.w * (i + 1)) / n;
      rect(out, 'trim', f, u - 0.035, u + 0.035, o.y0, top(u) - 0.02, back + 0.05, WHITE);
    }
    const rows = Math.max(1, Math.round((o.y1 - o.y0) / 0.85) - 1);
    for (const i of range(rows)) {
      const y = o.y0 + ((o.y1 - (o.rise ?? 0) - o.y0) * (i + 1)) / (rows + (o.rise ? 0 : 1));
      rect(out, 'trim', f, o.u - o.w / 2, o.u + o.w / 2, y - 0.035, y + 0.035, back + 0.05, WHITE);
    }
  }
  if (o.trim === 'hood') {
    const h = head(o, 0.18);
    const line = [[h[0][0], h[0][1] - 0.45], ...h, [h.at(-1)[0], h.at(-1)[1] - 0.45]];
    strip(out, 'trim', f, line, 0.17, 0, 0.14, GREY, L);
  } else if (frame)
    strip(
      out,
      o.trim === 'lava' ? 'lava' : 'trim',
      f,
      outline(o, 0, 4),
      o.band ?? 0.22,
      0,
      0.07,
      frame,
      L,
    );
  if (!door && o.sill !== false)
    fbox(
      out,
      'trim',
      f,
      o.u - o.w / 2 - 0.2,
      o.u + o.w / 2 + 0.2,
      o.y0 - 0.2,
      o.y0,
      0,
      0.16,
      GREY,
      {
        bottom: true,
      },
    );
}

/** Plastered wall with openings; `top` is a height or a line of [u, y] points. */
function wall(out, f, top, openings, L, { bottom = LOW, color = CREAM } = {}) {
  const line = Array.isArray(top)
    ? top
    : [
        [0, top],
        [f.length, top],
      ];
  skin(out, 'plaster', f, 0, bottom, line, color, L === 3 ? openings : []);
  for (const o of openings) fill(out, f, o, L);
}
/** Grey molding below an eave with a dark gutter in front. */
function eaves(out, f, y, L, u0 = 0, u1 = f.length) {
  if (L < 1) return;
  if (L === 1) return rect(out, 'trim', f, u0, u1, y - 0.5, y, 0.12, GREY);
  fbox(out, 'trim', f, u0, u1, y - 0.55, y - 0.05, 0, 0.2, GREY, { bottom: true });
  if (L === 3) fbox(out, 'iron', f, u0, u1, y - 0.16, y + 0.02, 0.24, 0.42, IRON, { bottom: true });
}
const pipe = (out, f, u, y, L) => {
  if (L === 3) fbox(out, 'iron', f, u - 0.07, u + 0.07, 0, y, 0.05, 0.2, IRON);
  else if (L === 2) rect(out, 'iron', f, u - 0.08, u + 0.08, 0, y, 0.12, IRON);
};
/** Grey corner strip with a small cap. */
function pier(out, f, u0, u1, y, L, { d = 0.22, slot = 'trim', color = GREY, cap = true } = {}) {
  if (L < 1) return;
  if (L === 1) return rect(out, slot, f, u0, u1, LOW, y, 0.14, color);
  fbox(out, slot, f, u0, u1, LOW, y, 0, d, color);
  if (cap && L === 3)
    fbox(out, slot, f, u0 - 0.12, u1 + 0.12, y - 0.32, y + 0.04, 0, d + 0.16, color, {
      bottom: true,
    });
}
const banner = (out, f, u, L) => {
  if (L < 2) return;
  fbox(out, 'iron', f, u - 0.5, u + 0.5, 1.2, 1.75, 0.1, 0.45, WHITE, { bottom: true });
  fbox(out, 'iron', f, u - 0.5, u + 0.5, 1.75, 5.1, 0.1, 0.45, RED);
};

/** Tiled slope from an eave line a→b up to a ridge line d→c, as a thin slab. */
function slope(out, a, b, c, d, L, { edge = [true, true, true] } = {}) {
  const n = L === 3 ? Math.max(1, Math.round(Math.hypot(...sub(b, a)) / 5.5)) : 1;
  for (const i of range(n)) {
    const [s, t] = [i / n, (i + 1) / n];
    const color = L === 3 ? TILES[(i * 7 + Math.round(Math.abs(a[2]))) % 4] : TILE;
    poly(out, 'tile', [mix(a, b, s), mix(a, b, t), mix(d, c, t), mix(d, c, s)], color, UP);
  }
  if (L < 1) return;
  const drop = (p) => [p[0], p[1] - 0.18, p[2]];
  const away = sub(mix(a, b, 0.5), mix(d, c, 0.5));
  const flat = [away[0], 0, away[2]];
  if (edge[0]) poly(out, 'tile', [a, b, drop(b), drop(a)], TILES[2], flat);
  if (edge[1]) poly(out, 'tile', [a, d, drop(d), drop(a)], TILES[2], sub(a, b));
  if (edge[2]) poly(out, 'tile', [b, c, drop(c), drop(b)], TILES[2], sub(b, a));
  if (L >= 2) {
    const inner = (p, q) => mix(drop(p), drop(q), 0.8 / Math.hypot(...sub(q, p)));
    poly(out, 'tile', [drop(a), drop(b), inner(b, c), inner(a, d)], TILES[2], [0, -1, 0]);
  }
}
/** Gabled roof with its ridge along x. */
function roofX(out, x0, x1, z0, z1, eave, ridge, L, { out: over = 0.4, ends = 0 } = {}) {
  const mid = (z0 + z1) / 2;
  const fall = ((ridge - eave) / (mid - z0)) * over;
  const [a, b] = [x0 - ends, x1 + ends];
  slope(
    out,
    [a, eave - fall, z1 + over],
    [b, eave - fall, z1 + over],
    [b, ridge, mid],
    [a, ridge, mid],
    L,
  );
  slope(
    out,
    [a, eave - fall, z0 - over],
    [b, eave - fall, z0 - over],
    [b, ridge, mid],
    [a, ridge, mid],
    L,
  );
  if (L >= 2)
    fbox(
      out,
      'tile',
      facade([a, mid + 0.18], [1, 0]),
      0,
      b - a,
      ridge - 0.08,
      ridge + 0.1,
      -0.36,
      0,
      TILES[3],
    );
}
/** Coping that follows a parapet line between depths d0 and d1. */
function coping(out, f, line, d0, d1, thick, color, L) {
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (Math.abs(a[0] - b[0]) < 1e-4) continue;
    const [p, q, r, s] = [f.P(...a, d1), f.P(...b, d1), f.P(...b, d0), f.P(...a, d0)];
    const up = (v) => [v[0], v[1] + thick, v[2]];
    poly(out, 'trim', [up(p), up(q), up(r), up(s)], color, UP);
    if (L < 1) continue;
    poly(out, 'trim', [p, q, up(q), up(p)], color, front(f));
    poly(
      out,
      'trim',
      [s, r, up(r), up(s)],
      color,
      front(f).map((v) => -v),
    );
    poly(out, 'trim', [p, q, r, s], color, [0, -1, 0]);
  }
}
/** Free standing or screen wall: front, back, both ends and the coping. */
function screen(out, f, line, openings, L, { thick = 0.7, back = 0, cope = 0.28 } = {}) {
  wall(out, f, line, openings, L);
  const g = facade(
    f.P(f.length, 0, -thick).filter((_, i) => i !== 1),
    f.along.map((v) => -v),
  );
  const turned = line.map(([u, y]) => [f.length - u, y]).toReversed();
  skin(out, 'plaster', g, 0, back, turned, CREAM2);
  for (const [u, s] of [
    [0, -1],
    [f.length, 1],
  ]) {
    const y = lineTop(line)(u);
    poly(
      out,
      'plaster',
      [f.P(u, LOW, 0), f.P(u, LOW, -thick), f.P(u, y, -thick), f.P(u, y, 0)],
      CREAM2,
      sub(f.P(s, 0, 0), f.P(0, 0, 0)),
    );
  }
  coping(out, f, line, -thick - 0.15, 0.2, cope, GREY, L);
}

const every = (from, to, n) => range(n).map((i) => from + ((to - from) * (i + 0.5)) / n);

/** Long hall beside the railway: single gable, and a higher parapet block at the statue end. */
function longHall(out, L) {
  const [x0, x1, z0, z1] = [-222.2, -67.4, -51.2, -24.4];
  const cut = -175;
  const [eave, ridge, tall] = [8.3, 15.2, 13.8];
  const street = wallFace([cut, z1], [x1, z1]);
  const at = (x) => x - cut;
  const doors = [-79.5, -128.5, -166].map((x) => at(x));
  const small = at(-100.5);
  const windows = every(0.4, street.length - 0.4, 23).filter(
    (u) => doors.every((d) => Math.abs(u - d) > 2.6) && Math.abs(u - small) > 1.6,
  );
  const holes = [
    ...windows.map((u) => ({ u, w: 1.7, y0: 2.1, y1: 4.9 })),
    ...doors.map((u) => ({
      u,
      w: 3,
      y0: 0,
      y1: 5.1,
      rise: 1.2,
      kind: 'door',
      trim: 'lava',
      band: 0.5,
    })),
    { u: small, w: 1.5, y0: 0, y1: 3.6, rise: 0.3, kind: 'door', trim: 'grey', color: WHITE },
  ];
  wall(out, street, eave, holes, L);
  eaves(out, street, eave, L);
  for (const u of every(0, street.length, 23).slice(1))
    if ([...doors, small].every((d) => Math.abs(u - 2.33 - d) > 2.1))
      pipe(out, street, u - 2.33, eave, L);
  for (const x of [-82.6, -98, -147]) banner(out, street, at(x), L);
  const rear = wallFace([x1, z0], [cut, z0]);
  wall(
    out,
    rear,
    eave,
    L ? every(2, rear.length - 2, 20).map((u) => ({ u, w: 1.7, y0: 3, y1: 5.4, small: true })) : [],
    L,
  );
  eaves(out, rear, eave, L);
  const end = wallFace([x1, z1], [x1, z0]);
  const mid = end.length / 2;
  const line = [
    [0, eave],
    [mid, ridge],
    [end.length, eave],
  ];
  wall(out, end, line, [], L);
  coping(out, end, line, -0.4, 0.14, 0.24, GREY, L);
  roofX(out, cut, x1 - 0.2, z0, z1, eave, ridge, L);
  // Office block with a flat parapet.
  const faces = [
    [wallFace([x0, z1], [cut, z1]), 9],
    [wallFace([cut, z0], [x0, z0]), 9],
    [wallFace([x0, z0], [x0, z1]), 5],
  ];
  for (const [f, n] of faces) {
    const us = every(1.6, f.length - 1.6, n);
    const low = us.map((u, i) =>
      i === (n - 1) / 2
        ? { u, w: 2.6, y0: 0, y1: 4.7, rise: 0.8, kind: 'door', trim: 'lava', band: 0.4 }
        : { u, w: 1.6, y0: 1.8, y1: 4.7 },
    );
    const high = us.map((u) => ({ u, w: 1.5, y0: 8, y1: 10.8, small: n === 5 }));
    wall(out, f, tall, [...low, ...high], L);
    pier(out, f, 0, 1.1, tall - 0.6, L, { cap: false });
    pier(out, f, f.length - 1.1, f.length, tall - 0.6, L, { cap: false });
    if (L)
      fbox(out, 'trim', f, -0.25, f.length + 0.25, tall - 0.6, tall, 0, 0.3, GREY, {
        bottom: true,
      });
    if (L > 1) fbox(out, 'trim', f, 0, f.length, 6.3, 6.55, 0, 0.12, GREY, { bottom: true });
    for (const i of [2, 6]) if (n === 9) pipe(out, f, (us[i] + us[i + 1]) / 2, tall - 0.6, L);
  }
  const inner = wallFace([cut, z1], [cut, z0]);
  skin(
    out,
    'plaster',
    inner,
    0,
    0,
    [
      [0, tall],
      [inner.length, tall],
    ],
    CREAM2,
  );
  if (L)
    fbox(out, 'trim', inner, 0, inner.length, tall - 0.6, tall, 0, 0.3, GREY, { bottom: true });
  poly(
    out,
    'tile',
    [
      [x0, tall, z0],
      [cut, tall, z0],
      [cut, tall, z1],
      [x0, tall, z1],
    ],
    PALE,
    UP,
  );
}

/** Boiler shop: three naves; both ends are screens with three gables. */
function boilerShop(out, L) {
  const [z0, a, b, z1] = [-12.2, 2.7, 17.2, 32.4];
  const [x0, x1, x2] = [-181.6, -150.4, -84.6];
  const [low, pierTop, peak] = [8.6, 12, 15.4];
  const gable = (from, to) => [
    [from, pierTop],
    [from + 1.2, pierTop],
    [(from + to) / 2, peak],
    [to - 1.2, pierTop],
  ];
  const twin = (u) =>
    [-0.85, 0.85].map((s) => ({ u: u + s, w: 1.15, y0: 9.1, y1: 11.9, rise: 0.4, sill: false }));
  const gate = (u, w) => ({
    u,
    w,
    y0: 0,
    y1: 5.7,
    rise: 0.75,
    kind: 'door',
    color: BROWN,
    trim: 'grey',
    band: 0.2,
  });
  const dress = (f, edges, us) => {
    if (L < 2) {
      for (const u of edges)
        pier(out, f, Math.max(0, u - 0.6), Math.min(f.length, u + 0.6), pierTop, L);
      return;
    }
    for (const u of edges) {
      const [p, q] = [Math.max(0, u - 0.6), Math.min(f.length, u + 0.6)];
      pier(out, f, p, q, pierTop, L, { cap: false });
      fbox(out, 'trim', f, p - 0.1, q + 0.1, 10, 10.35, 0, 0.36, GREY, { bottom: true });
      fbox(out, 'trim', f, p - 0.06, q + 0.06, LOW, 2.85, 0, 0.34, GREY);
      fbox(out, 'trim', f, p - 0.12, q + 0.12, pierTop - 0.25, pierTop + 0.1, 0, 0.4, GREY, {
        bottom: true,
      });
    }
    const stops = [
      ...edges.flatMap((u) => [u - 0.6, u + 0.6]),
      ...us.flatMap(([u, w]) => [u - w / 2 - 0.2, u + w / 2 + 0.2]),
    ]
      .filter((u) => u > 0 && u < f.length)
      .sort((p, q) => p - q);
    for (let i = 0; i < stops.length - 1; i += 2) {
      fbox(out, 'trim', f, stops[i], stops[i + 1], 2.65, 2.85, 0, 0.16, GREY, { bottom: true });
      fbox(out, 'lava', f, stops[i], stops[i + 1], LOW, 0.4, 0, 0.1, QUAY);
    }
    for (const u of edges.slice(1).map((e, i) => (e + edges[i]) / 2))
      fbox(out, 'trim', f, u - 1.7, u + 1.7, 8.9, 9.1, 0, 0.18, GREY, { bottom: true });
  };
  const n1 = z1 - b;
  const n2 = z1 - a;
  const whole = z1 - z0;
  const fr = wallFace([x2, z1], [x2, z0]);
  const gates = [
    [7.4, 4.4],
    [n1 + 3.4, 3.3],
    [n1 + 11.4, 3.3],
    [n2 + 3.5, 3.3],
    [40.1, 3.3],
  ];
  const line = [...gable(0, n1), ...gable(n1, n2), ...gable(n2, whole), [whole, pierTop]].filter(
    (p, i, all) => !i || p[0] - all[i - 1][0] > 1e-4,
  );
  const mids = [n1 / 2, (n1 + n2) / 2, (n2 + whole) / 2];
  screen(out, fr, line, [...gates.map(([u, w]) => gate(u, w)), ...mids.flatMap(twin)], L, {
    back: 8,
  });
  dress(fr, [0, n1, n2, whole], gates);
  banner(out, fr, 38, L);
  const f2 = wallFace([x0, z0], [x0, b]);
  const back2 = [...gable(0, a - z0), ...gable(a - z0, b - z0), [b - z0, pierTop]].filter(
    (p, i, all) => !i || p[0] - all[i - 1][0] > 1e-4,
  );
  const g2 = [
    [3.4, 3.3],
    [a - z0 + 7.2, 3.3],
  ];
  screen(
    out,
    f2,
    back2,
    [...g2.map(([u, w]) => gate(u, w)), ...[(a - z0) / 2, (a + b) / 2 - z0].flatMap(twin)],
    L,
    { back: 8 },
  );
  dress(f2, [0, a - z0, b - z0], g2);
  const f3 = wallFace([x1, b], [x1, z1]);
  screen(out, f3, [...gable(0, n1), [n1, pierTop]], [gate(n1 / 2, 4.4), ...twin(n1 / 2)], L, {
    back: 11,
  });
  dress(f3, [0, n1], [[n1 / 2, 4.4]]);
  // Street side: a stepped buttress base below two rows of windows.
  const ne = wallFace([x2 - 0.7, z0], [x0 + 0.7, z0]);
  const n = 31;
  const bay = (ne.length - 1.4) / n;
  const us = every(0.7, ne.length - 0.7, n);
  const doorAt = 5;
  const holes = us.flatMap((u, i) => [
    i === doorAt
      ? { u, w: 1.9, y0: 0, y1: 4.9, rise: 0.8, kind: 'door' }
      : { u, w: 1.15, y0: 3.3, y1: 5.2, rise: 0.4, trim: L > 2 ? 'hood' : undefined },
    { u, w: 1.05, y0: 6, y1: 7.2, rise: 0.25, small: true },
  ]);
  wall(out, ne, low, holes, L);
  eaves(out, ne, low, L);
  if (L < 2) {
    if (L) rect(out, 'trim', ne, 0, ne.length, 2.5, 2.8, 0.2, GREY);
  } else {
    const gap = [us[doorAt] - 1.1, us[doorAt] + 1.1];
    for (const [p, q] of [
      [0, gap[0]],
      [gap[1], ne.length],
    ]) {
      fbox(out, 'plaster', ne, p, q, LOW, 2.55, 0, 0.3, CREAM);
      fbox(out, 'trim', ne, p, q, 2.55, 2.8, 0, 0.42, GREY, { bottom: true });
    }
    for (const i of range(n + 1)) {
      const u = 0.7 + bay * i;
      if (L === 2 && i % 2) {
        pipe(out, ne, u, low, L);
        continue;
      }
      fbox(out, 'plaster', ne, u - 0.52, u + 0.52, LOW, 2.55, 0.3, 0.8, CREAM);
      if (L > 2)
        fbox(out, 'trim', ne, u - 0.6, u + 0.6, 2.55, 2.85, 0.3, 0.92, GREY, { bottom: true });
      if (i % 2) pipe(out, ne, u, low, L);
      else fbox(out, 'plaster', ne, u - 0.38, u + 0.38, 2.8, low - 0.5, 0, 0.28, CREAM);
    }
  }
  // Sea side; no open photograph shows it.
  const sw = wallFace([x1 + 0.7, z1], [x2 - 0.7, z1]);
  const seaWindows = (f, k, y0, y1) =>
    every(1, f.length - 1, k).map((u) => ({
      u,
      w: 1.5,
      y0,
      y1,
      rise: 0.45,
      trim: 'grey',
      band: 0.16,
    }));
  wall(
    out,
    sw,
    pierTop - 0.4,
    [...seaWindows(sw, 14, 2.6, 5.2), ...(L > 1 ? seaWindows(sw, 14, 7.2, 8.9) : [])],
    L,
  );
  eaves(out, sw, pierTop - 0.4, L);
  const sw2 = wallFace([x0 + 0.7, b], [x1, b]);
  wall(out, sw2, low, L ? seaWindows(sw2, 7, 2.6, 5.2) : [], L);
  eaves(out, sw2, low, L);
  for (const u of every(1, sw.length - 1, 14).slice(1))
    if (L > 1) pipe(out, sw, u - 2.27, pierTop - 0.4, L);
  // Roofs: the sea nave is higher than the other two.
  roofX(out, x0 + 0.6, x2 - 0.6, z0, a, low, 12.2, L, { out: 0.35 });
  roofX(out, x0 + 0.6, x2 - 0.6, a, b, low, 12.2, L, { out: 0 });
  roofX(out, x1 + 0.6, x2 - 0.6, b, z1, pierTop - 0.4, 15.1, L, { out: 0.35 });
  const step = wallFace([x2 - 0.6, b], [x1 + 0.6, b]);
  skin(
    out,
    'plaster',
    step,
    0,
    low - 0.4,
    [
      [0, pierTop - 0.4],
      [step.length, pierTop - 0.4],
    ],
    CREAM2,
  );
}

/** Erecting shop: the big locomotive hall across the end of the street. */
function erectingShop(out, L) {
  const [x0, x1, z0, z1] = [62.4, 111.2, -60, 51];
  const [eave, ridge] = [11.6, 17.4];
  const opening = (u, door) =>
    door
      ? {
          u,
          w: 3.6,
          y0: 0,
          y1: 6.3,
          rise: 0.8,
          kind: 'door',
          trim: 'grey',
          band: 0.4,
          color: PANE,
          slot: 'glass',
        }
      : { u, w: 1.7, y0: 2.5, y1: 6.2, rise: 0.4, trim: 'grey', band: 0.36, sill: false };
  const upper = (u) => ({
    u,
    w: 1.75,
    y0: 8.7,
    y1: 10.4,
    rise: 0.4,
    trim: 'grey',
    band: 0.34,
    sill: false,
    small: true,
  });
  const side = (f, n, doors, gable) => {
    const us = every(1.3, f.length - 1.3, n);
    const line = gable
      ? [
          [0, eave],
          [f.length / 2, ridge],
          [f.length, eave],
        ]
      : eave;
    const spot = us.map((u) => doors.find((d) => Math.abs(d - u) < 2.4) ?? u);
    const holes = [...spot.map((u) => opening(u, doors.includes(u))), ...us.map(upper)];
    wall(out, f, line, holes, L);
    if (gable) coping(out, f, line, -0.4, 0.14, 0.24, GREY, L);
    else eaves(out, f, eave, L);
    pier(out, f, 0, 1.3, eave - 0.5, L, { cap: false });
    pier(out, f, f.length - 1.3, f.length, eave - 0.5, L, { cap: false });
    if (L > 0) {
      if (L === 1) rect(out, 'trim', f, 0, f.length, 7.6, 7.95, 0.12, GREY);
      else fbox(out, 'trim', f, 0, f.length, 7.6, 7.95, 0, 0.3, GREY, { bottom: true });
    }
    if (L > 1) {
      const pitch = (f.length - 2.6) / n;
      const stops = [1.3, ...doors.flatMap((d) => [d - 2.25, d + 2.25]), f.length - 1.3];
      for (let i = 0; i < stops.length; i += 2)
        fbox(out, 'lava', f, stops[i], stops[i + 1], LOW, 0.85, 0, 0.14, QUAY);
      for (const i of range(n - 1)) {
        const u = 1.3 + pitch * (i + 1);
        if (i % 3 === 2) pier(out, f, u - 0.42, u + 0.42, eave - 0.5, L, { d: 0.16, cap: false });
        else pipe(out, f, u, eave, L);
      }
    }
  };
  const street = wallFace([x0, z0], [x0, z1]);
  const track = -16.5 - z0;
  side(street, 23, [track, 95.4], false);
  banner(out, street, track - 3.2, L);
  side(wallFace([x1, z1], [x1, z0]), L ? 23 : 0, [], false);
  side(wallFace([x0, z1], [x1, z1]), 9, [], true);
  side(wallFace([x1, z0], [x0, z0]), 9, [], true);
  const mid = (x0 + x1) / 2;
  const run = mid - x0;
  const rise = (ridge - eave) / run;
  const over = 0.45;
  for (const s of [-1, 1]) {
    const x = mid + s * (run + over);
    const y = eave - rise * over;
    const [p, q] = [z0 + 0.2, z1 - 0.2];
    slope(out, [x, y, p], [x, y, q], [mid, ridge, q], [mid, ridge, p], L);
    if (!L) continue;
    for (const [from, to] of [
      [0.35, 1.9],
      [11.2, 13],
    ]) {
      const h = (t) => [mid + s * t, ridge - rise * t + 0.09];
      const [a, b] = [h(from), h(to)];
      const n = L === 3 ? 18 : 1;
      for (const i of range(n)) {
        const za = z0 + 2 + ((z1 - z0 - 4) * i) / n;
        const zb = z0 + 2 + ((z1 - z0 - 4) * (i + (L === 3 ? 0.94 : 1))) / n;
        poly(
          out,
          'glass',
          [
            [...a, za],
            [...b, za],
            [...b, zb],
            [...a, zb],
          ],
          LIGHT,
          UP,
        );
      }
    }
  }
}

/** Turnery: two higher end blocks and a long middle under one ridge line. */
function turnery(out, L) {
  const [x0, x1, z0, z1] = [-37, 42.5, -49.8, -30.4];
  const [p, q] = [-17.4, 23.4];
  const [low, high, rise] = [9.2, 12.3, 5.2];
  const mid = (z0 + z1) / 2;
  const window = (u) => ({ u, w: 1.45, y0: 1.95, y1: 5.1, rise: 0.6 });
  const door = (u) => ({
    u,
    w: 2.1,
    y0: 0,
    y1: 4.9,
    rise: 1.05,
    kind: 'door',
    trim: 'lava',
    band: 0.42,
  });
  const small = (u) => ({ u, w: 1, y0: 8.6, y1: 10.5, small: true });
  const block = (a, b) => {
    for (const f of [wallFace([a, z1], [b, z1]), wallFace([b, z0], [a, z0])]) {
      const c = f.length / 2;
      const us = [c - 4.7, c, c + 4.7];
      wall(out, f, high, [window(us[0]), door(us[1]), window(us[2]), ...us.map(small)], L);
      eaves(out, f, high, L);
      pier(out, f, 0, 1.1, high - 0.4, L);
      pier(out, f, f.length - 1.1, f.length, high - 0.4, L);
      for (const u of [c - 2.35, c + 2.35]) pipe(out, f, u, high, L);
    }
    for (const f of [wallFace([b, z1], [b, z0]), wallFace([a, z0], [a, z1])]) {
      const c = f.length / 2;
      const outside = f.P(0, 0, 0)[0] === x0 || f.P(0, 0, 0)[0] === x1;
      const line = [
        [0, high],
        [c, high + rise],
        [f.length, high],
      ];
      wall(
        out,
        f,
        line,
        outside ? [window(c - 5), door(c), window(c + 5), small(c - 2), small(c + 2)] : [],
        L,
      );
      if (outside) {
        pier(out, f, 0, 1.1, high - 0.4, L);
        pier(out, f, f.length - 1.1, f.length, high - 0.4, L);
      }
    }
    roofX(out, a, b, z0, z1, high, high + rise, L, { ends: 0.3 });
  };
  block(x0, p);
  block(q, x1);
  for (const f of [wallFace([p, z1], [q, z1]), wallFace([q, z0], [p, z0])]) {
    const us = every(0, f.length, 7);
    wall(
      out,
      f,
      low,
      us.map((u, i) => (i === 3 ? door(u) : window(u))),
      L,
    );
    eaves(out, f, low, L);
    for (const i of [0, 1, 2, 3, 4, 5]) pipe(out, f, (us[i] + us[i + 1]) / 2, low, L);
  }
  banner(out, wallFace([p, z1], [q, z1]), 18, L);
  slope(
    out,
    [p, low - 0.2, z1 + 0.4],
    [q, low - 0.2, z1 + 0.4],
    [q, low + rise, mid],
    [p, low + rise, mid],
    L,
  );
  slope(
    out,
    [p, low - 0.2, z0 - 0.4],
    [q, low - 0.2, z0 - 0.4],
    [q, low + rise, mid],
    [p, low + rise, mid],
    L,
  );
}

/** The pair of gatehouse fronts that face each other across the street. */
function gateFronts(out, L) {
  const [x0, x1] = [-61.9, -48.8];
  const w = x1 - x0;
  const line = [
    [0, 9.3],
    [1.2, 9.3],
    [1.21, 8.9],
    [3.6, 9.9],
    [3.61, 11],
    [w - 3.61, 11],
    [w - 3.6, 9.9],
    [w - 1.21, 8.9],
    [w - 1.2, 9.3],
    [w, 9.3],
  ];
  const oval = (f, y, L2) => {
    const n = L2 === 3 ? 16 : 8;
    const ring = (r, s, d) =>
      range(n).map((i) => {
        const a = (Math.PI * 2 * i) / n;
        return f.P(w / 2 + r * Math.cos(a), y + s * Math.sin(a), d);
      });
    poly(out, 'trim', ring(0.72, 1.2, 0.04), GREY, front(f));
    poly(out, 'glass', ring(0.56, 1.02, 0.08), PANE, front(f));
  };
  const entry = {
    u: w / 2,
    w: 2.1,
    y0: 0,
    y1: 4.8,
    rise: 0.55,
    kind: 'door',
    trim: 'lava',
    band: 0.45,
  };
  const near = wallFace([x0, -24.2], [x1, -24.2]);
  screen(out, near, line, [entry], L, { back: 6, cope: 0.22 });
  if (L > 1) oval(near, 7.2, L);
  for (const [a, b] of [
    [0, 1.1],
    [w - 1.1, w],
  ])
    pier(out, near, a, b, 9.1, L);
  // Building behind the north front.
  const [z0, z1] = [-37, -24.8];
  const side = wallFace([x1, z1], [x1, z0]);
  const arch = (u) => ({ u, w: 2.2, y0: 1.6, y1: 4.7, rise: 1.1 });
  wall(out, side, 7, [arch(2.7), arch(9)], L);
  pipe(out, side, 6, 7, L);
  eaves(out, side, 7, L);
  const other = wallFace([x0, z0], [x0, z1]);
  wall(out, other, 7, [], L);
  eaves(out, other, 7, L);
  const rear = wallFace([x1, z0], [x0, z0]);
  wall(
    out,
    rear,
    [
      [0, 7],
      [w / 2, 10.3],
      [w, 7],
    ],
    [arch(w / 2)],
    L,
  );
  const mid = (x0 + x1) / 2;
  for (const s of [-1, 1]) {
    const x = mid + s * (w / 2 + 0.35);
    const y = 7 - (3.3 / (w / 2)) * 0.35;
    slope(out, [x, y, z0 - 0.2], [x, y, z1], [mid, 10.3, z1], [mid, 10.3, z0 - 0.2], L);
  }
  // Passage wall between the long hall and the north front.
  const pass = wallFace([-67.4, -24.4], [x0, -24.4]);
  const gate = {
    u: 2.7,
    w: 3,
    y0: 0,
    y1: 4.7,
    rise: 0.6,
    kind: 'door',
    trim: 'grey',
    band: 0.45,
    color: STONE,
  };
  wall(out, pass, 6.6, [gate], L);
  const rearPass = wallFace([x0, -25], [-67.4, -25]);
  wall(out, rearPass, 6.6, [{ ...gate, u: 2.8 }], L);
  coping(
    out,
    pass,
    [
      [0, 6.6],
      [pass.length, 6.6],
    ],
    -0.75,
    0.18,
    0.22,
    GREY,
    L,
  );
  // Seaward front: a free standing wall with a pointed arch of brown stone on both sides.
  const [s0, s1] = [-10.2, -9.2];
  const faces = [wallFace([x1, s0], [x0, s0]), wallFace([x0, s1], [x1, s1])];
  for (const f of faces) {
    wall(out, f, line, [{ ...entry, deep: 0.45, color: STONE }], L);
    if (L < 2) continue;
    const arc = pointedArch(4.5, 6.6, L === 3 ? 6 : 3).map(([u, y]) => [w / 2 + u, 3 + y]);
    strip(
      out,
      'lava',
      f,
      [[arc[0][0], 0], ...arc, [arc.at(-1)[0], 0]],
      0.42,
      0,
      0.09,
      rgb('7c675a'),
      L,
    );
    oval(f, 7.2, L);
  }
  coping(out, faces[1], line, -1.15, 0.15, 0.22, GREY, L);
  for (const [a, b] of [
    [x0 - 0.6, x0 + 0.5],
    [x1 - 0.5, x1 + 0.6],
  ]) {
    const f = facade([a, -6.4], [1, 0]);
    fbox(out, 'plaster', f, 0, b - a, LOW, 9.2, -3.95, 0, CREAM);
    if (L > 1)
      fbox(out, 'trim', f, -0.15, b - a + 0.15, 9.2, 9.45, -4.1, 0.15, GREY, { bottom: true });
  }
}

/** Site edge as mapped: fence line, quay and the round place of the statue. */
const SITE = [
  [-224.5, -14.1],
  [-227.2, -13.4],
  [-229.6, -13.4],
  [-231.9, -14.4],
  [-233.7, -16.2],
  [-234.6, -18.5],
  [-234.5, -20.9],
  [-233.6, -23.2],
  [-231.8, -24.9],
  [-229.5, -25.8],
  [-227, -25.8],
  [-224.9, -25],
  [-222.6, -25],
  [-222.6, -51.6],
  [-67, -51.6],
  [-67, -52.7],
  [63, -52.7],
  [63, -60.4],
  [111.6, -60.4],
  [111.6, 51.3],
  [115.3, 51.3],
  [115.5, 69.9],
  [54, 66.6],
  [54.5, 49.8],
  [27.8, 48.8],
  [8.7, 45.7],
  [-38, 34.9],
  [-44.1, 29.4],
  [-46.8, 28.4],
  [-75.8, 27.9],
  [-75.7, 37.9],
  [-78.1, 37.9],
  [-78.3, 42],
  [-84.2, 42.2],
  [-84.4, 39],
  [-110.3, 38.9],
  [-110.6, 43.7],
  [-132.6, 43.5],
  [-132.7, 39.1],
  [-152.1, 38.9],
  [-161.8, 24.2],
  [-185.6, 23.9],
  [-185.6, 17.8],
  [-223, 16.5],
];
const QUAY_LINE = SITE.slice(19);

function quay(out, L) {
  if (!L) return extrude(out, 'lava', SITE, DEEP, 0, QUAY, { topSlot: 'paving', topColor: PAVE });
  extrude(out, 'lava', SITE, DEEP, -0.3, QUAY, { top: false });
  extrude(out, 'paving', SITE, -0.3, 0, PAVE);
  if (L < 3) return;
  const ring = outwardRing(QUAY_LINE);
  for (let i = 0; i < ring.length - 1; i++) {
    const f = wallFace(ring[i], ring[i + 1]);
    if (f.length < 1 || ring[i][0] > 60) continue;
    fbox(out, 'trim', f, 0, f.length, -0.02, 0.22, -0.5, 0.06, PALE, { bottom: true });
    const n = Math.max(1, Math.round(f.length / 3.2));
    for (const k of range(n)) {
      const u = (f.length * (k + 0.5)) / n;
      fbox(out, 'iron', f, u - 0.04, u + 0.04, 0.2, 1.2, -0.26, -0.18, IRON);
    }
    for (const y of [0.7, 1.16])
      fbox(out, 'iron', f, 0, f.length, y, y + 0.05, -0.25, -0.19, IRON, { bottom: true });
  }
}

/** Boulders between the quay and the water: pairs of quay and shore points. */
const SHORE = [
  [-223, 14, -240, 25],
  [-204, 15, -214, 32],
  [-186, 16, -196.4, 33.9],
  [-162, 20, -166.4, 45.1],
  [-150, 34, -138.7, 56.8],
  [-131, 36, -119, 57],
  [-110.4, 36, -100.2, 56.6],
  [-84, 36, -77.3, 50],
  [-74, 26, -62, 49],
  [-60, 25, -51, 48.8],
  [-44, 26, -40.3, 48.6],
  [-36, 31, -22, 50.2],
  [-14, 37, -2.6, 51.7],
  [8.7, 42, 14.1, 59.4],
  [27.8, 45, 33.8, 61.8],
  [56, 48, 43.3, 66.9],
  [56, 64, 40, 80],
  [68, 64, 62, 88],
  [84, 65, 82, 90.1],
  [113, 66, 126, 81],
  [113, 60, 146, 66],
  [113, 49, 138, 47],
  [110, 34, 122, 33],
  [110, 9, 123, 9],
];
function rocks(out, L) {
  if (!L) return;
  const [hi, lo] = [-1.6, -5.9];
  const at = (i, t) => {
    const [a, b, c, d] = SHORE[i];
    return [a + (c - a) * t, hi + (lo - hi) * t, b + (d - b) * t];
  };
  for (const i of range(SHORE.length - 1)) {
    const q = [at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1)];
    poly(out, 'lava', [q[0], q[1], q[2]], ROCKS[2], UP);
    poly(out, 'lava', [q[0], q[2], q[3]], ROCKS[2], UP);
  }
  // Skirts, so that the outer edge never hangs above the shore.
  const rim = [at(0, 0), ...range(SHORE.length).map((i) => at(i, 1)), at(SHORE.length - 1, 0)];
  for (let i = 0; i < rim.length - 1; i++) {
    const [a, b] = [rim[i], rim[i + 1]];
    const out3 = [b[2] - a[2], 0, a[0] - b[0]].map((v) => -v);
    poly(out, 'lava', [a, b, [b[0], -7, b[2]], [a[0], -7, a[2]]], ROCKS[2], out3);
  }
  if (L < 2) return;
  const next = stream(4711);
  for (const i of range(SHORE.length - 1)) {
    const a = at(i, 0);
    const b = at(i + 1, 0);
    const size = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.round(size * (L === 3 ? 2.7 : 0.7));
    for (const _ of range(n)) {
      const [t, s] = [next(), next() * 0.86 + 0.06];
      const p = mix(at(i, s), at(i + 1, s), t);
      const r = (L === 3 ? 0.85 : 1.4) + next() * 0.8;
      const turn = next() * Math.PI;
      const color = ROCKS[Math.floor(next() * 4)];
      const top = 0.55 + next() * 0.35;
      const ring = (k, h) =>
        range(4).map((j) => {
          const w = turn + (Math.PI * j) / 2 + (j % 2 ? 0.25 : 0);
          return [p[0] + Math.cos(w) * r * k, p[1] + h, p[2] + Math.sin(w) * r * k * 0.8];
        });
      const [low, high] = [ring(1.1, -0.7), ring(top, r * 0.75)];
      const mid = [p[0], p[1], p[2]];
      poly(out, 'lava', high, color, UP);
      for (const j of range(4)) {
        const e = (j + 1) % 4;
        const face = [low[j], low[e], high[e], high[j]];
        const c = face.reduce((m, v) => m.map((x, k) => x + v[k] / 4), [0, 0, 0]);
        poly(out, 'lava', face, color, sub(c, mid));
      }
    }
  }
}

/** Two rails let into the paving along a line of points. */
function track(out, points, L) {
  if (L < 2) return;
  for (let i = 0; i < points.length - 1; i++) {
    const f = wallFace(points[i], points[i + 1]);
    for (const s of [-0.75, 0.75]) {
      const q = [
        f.P(0, 0.035, s - 0.07),
        f.P(f.length, 0.035, s - 0.07),
        f.P(f.length, 0.035, s + 0.07),
        f.P(0, 0.035, s + 0.07),
      ];
      poly(out, 'iron', q, RAIL, UP);
    }
  }
}
const sector = (pivot, r, from, to, n) => [
  pivot,
  ...range(n + 1).map((i) => {
    const a = ((from + ((to - from) * i) / n) * Math.PI) / 180;
    return [pivot[0] + r * Math.cos(a), pivot[1] + r * Math.sin(a)];
  }),
];
const BEDS = [
  {
    h: 0.35,
    ring: [
      [-57.5, 8.6],
      [-57, -5.2],
      [-75.5, -6],
      [-76, 7.9],
    ],
  },
  {
    h: 0.55,
    hedge: 16,
    ring: [
      [-48.2, -7.4],
      [-48, -11.3],
      [-37.6, -11.6],
      [-21.8, -11.6],
      [1, 9.7],
      [-0.5, 11.3],
      [-17, 2.3],
      [-30.5, -2.7],
      [-41.3, -5.9],
    ],
  },
  {
    h: 0.4,
    hedge: 9,
    ring: [
      [-46.6, 12.6],
      [-34, 13],
      [-34.1, 16.1],
      [-28.1, 16.4],
      [-27.7, 10],
      [-31.2, 9.7],
      [-30.9, 1.4],
      [-18.7, 5.2],
      [-13, 7.9],
      [-2.6, 14.1],
      [-5.3, 24.3],
      [-38, 24.1],
      [-38.1, 21.3],
      [-41, 21.1],
      [-41, 18.2],
      [-46.7, 15],
    ],
  },
  {
    h: 0.4,
    hedge: 8,
    ring: [
      [-32.2, 29.4],
      [-32.4, 27.5],
      [-5.7, 27.8],
      [-5.4, 30.2],
      [13.8, 30.6],
      [17.5, 33.6],
      [22.9, 33.6],
      [27.6, 27.4],
      [27.7, 24.6],
      [33.3, 24.4],
      [40.5, 31.7],
      [40.7, 43.8],
      [21.4, 41.4],
      [20.1, 37.9],
      [17.8, 36.2],
      [11.2, 38.8],
    ],
  },
  {
    h: 1.1,
    hedge: 16,
    ring: [
      [6.8, -8.3],
      [6.9, -11.1],
      [35.8, -11.1],
      [41.5, -12.7],
      [46.2, -7.9],
      [45.9, 16.6],
      [42.3, 16.6],
      [42.1, 2.9],
      [31.8, -7.3],
      [20.2, -7.3],
      [19.7, 0.9],
      [15.9, 1.2],
    ],
  },
];
const inside = (ring, x, z) => {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = [ring[i], ring[j]];
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0])
      hit = !hit;
  }
  return hit;
};
function yard(out, L) {
  track(
    out,
    [
      [-211.5, -19],
      [-79.5, -17.7],
      [-25.6, -17.2],
      [62.3, -16.5],
    ],
    L,
  );
  if (L > 1) {
    track(
      out,
      [
        [-84.3, -7.7],
        [-62.2, -7.4],
        [-46.9, -5.5],
        [-41, -4.5],
        [-22.1, 1.5],
        [-3, 11.7],
        [1.1, 14.4],
      ],
      L,
    );
    track(
      out,
      [
        [-25.6, -17.2],
        [3.7, 10.9],
      ],
      L,
    );
    track(
      out,
      [
        [-84.3, 25.2],
        [-44.8, 25.6],
        [-2.8, 26.2],
      ],
      L,
    );
    track(
      out,
      [
        [-210.8, -9],
        [-181.8, -8.8],
      ],
      L,
    );
    track(
      out,
      [
        [-39.6, -51.7],
        [54, -51.7],
      ],
      L,
    );
    for (const [pivot, r, a, b] of [
      [[20.8, 27], 23.4, 182, 226],
      [[-61.8, -51.6], 22, 1, 48],
    ])
      poly(
        out,
        'iron',
        sector(pivot, r, a, b, 7).map(([x, z]) => [x, 0.07, z]),
        rgb('77706a'),
        UP,
      );
  }
  const next = stream(97);
  for (const bed of BEDS) {
    if (L < 1) continue;
    extrude(out, 'lava', bed.ring, L > 1 ? LOW : 0, bed.h, STONE, {
      topSlot: 'green',
      topColor: GREEN,
    });
    if (L < 2) continue;
    const xs = bed.ring.map((p) => p[0]);
    const zs = bed.ring.map((p) => p[1]);
    let left = Math.round((bed.hedge ?? 0) * (L === 3 ? 1.5 : 0.7));
    for (let tries = 0; left > 0 && tries < 900; tries++) {
      const x = Math.min(...xs) + next() * (Math.max(...xs) - Math.min(...xs));
      const z = Math.min(...zs) + next() * (Math.max(...zs) - Math.min(...zs));
      const r = 0.8 + next() * 0.7;
      const free = range(8).every((i) =>
        inside(bed.ring, x + r * Math.cos(i * 0.785), z + r * Math.sin(i * 0.785)),
      );
      if (!free) continue;
      left--;
      lathe(
        out,
        'green',
        [x, z],
        [
          [bed.h - 0.05, r, r],
          [bed.h + r * 0.75, r * 0.95, r * 0.95],
          [bed.h + r * 1.25, r * 0.45, r * 0.45],
        ],
        L === 3 ? 7 : 5,
        next() > 0.5 ? HEDGE : GREEN,
      );
    }
  }
  if (L > 1) {
    // Brick steps up to the raised garden with the small open-air theatre.
    const f = facade([46.2, -7.9], [-0.7071, -0.7071]);
    for (const i of range(6))
      fbox(
        out,
        'trim',
        f,
        0.9,
        5.8,
        LOW,
        1.12 - i * 0.18,
        i ? 0.36 * i : -1.5,
        0.36 * (i + 1),
        BRICK,
      );
  }
}

/** Cast iron statue of Ferdinand II on its stepped pedestal. */
function statue(out, L) {
  if (!L) return;
  const [x, z] = [-228.1, -19.6];
  const f = facade([x, z], [0, -1]);
  const box = (w, y0, y1, d = w) =>
    fbox(out, 'iron', f, -w, w, y0, y1, -d, d, IRON, { bottom: false });
  if (L > 1) {
    box(2.9, LOW, 0.35);
    box(2.35, 0.3, 0.68);
    box(1.85, 0.6, 1.02);
  }
  box(1.35, L > 1 ? 1 : 0, 1.6);
  box(1.12, 1.6, 4);
  box(1.4, 4, 4.35);
  const n = L === 3 ? 10 : 5;
  const y = 4.35;
  const body = (cu, cd, layers) => {
    const c = f.P(cu, 0, cd);
    lathe(out, 'iron', [c[0], c[2]], layers, n, IRON);
  };
  if (L < 2)
    return body(0, 0, [
      [y, 0.7, 0.6],
      [y + 2.6, 0.75, 0.5],
      [y + 4.4, 0.2, 0.2],
    ]);
  body(0, 0, [
    [y, 0.85, 0.85],
    [y + 0.2, 0.85, 0.85],
  ]);
  for (const s of [-0.24, 0.26])
    body(s, 0.1, [
      [y + 0.15, 0.17, 0.17],
      [y + 0.55, 0.19, 0.19],
      [y + 1.15, 0.2, 0.2],
      [y + 2.25, 0.3, 0.3],
    ]);
  body(0, 0, [
    [y + 2, 0.5, 0.42],
    [y + 2.5, 0.44, 0.52],
    [y + 3.3, 0.5, 0.68],
    [y + 3.72, 0.38, 0.66],
    [y + 3.85, 0.16, 0.18],
  ]);
  body(0, 0, [
    [y + 3.8, 0.16, 0.16],
    [y + 4, 0.25, 0.23],
    [y + 4.35, 0.26, 0.24],
    [y + 4.58, 0.12, 0.12],
  ]);
  // Cloak behind the left side and the right arm held out.
  const P = (u, h, d) => f.P(u, y + h, d);
  const cloak = [
    P(-0.1, 3.75, -0.4),
    P(0.85, 3.6, -0.15),
    P(1.05, 1.9, -0.2),
    P(0.75, 1.1, -0.5),
    P(-0.9, 0.2, -0.75),
  ];
  poly(out, 'iron', [cloak[0], cloak[1], cloak[2]], IRON, front(f));
  poly(out, 'iron', [cloak[0], cloak[2], cloak[3]], IRON, front(f));
  poly(out, 'iron', [cloak[0], cloak[3], cloak[4]], IRON, front(f));
  const away = front(f).map((v) => -v);
  poly(out, 'iron', [cloak[0], cloak[1], cloak[2]], IRON, away);
  poly(out, 'iron', [cloak[0], cloak[2], cloak[3]], IRON, away);
  poly(out, 'iron', [cloak[0], cloak[3], cloak[4]], IRON, away);
  const limb = (a, b, r) => {
    const dir = unit(sub(b, a));
    const s = unit(cross(dir, UP));
    const t = cross(s, dir);
    const ring = (c) =>
      range(4).map((i) => {
        const w = (Math.PI * i) / 2;
        return c.map((v, k) => v + r * (Math.cos(w) * s[k] + Math.sin(w) * t[k]));
      });
    const [p, q] = [ring(a), ring(b)];
    for (const i of range(4)) {
      const j = (i + 1) % 4;
      const face = [p[i], p[j], q[j], q[i]];
      const c = mix(mix(p[i], p[j], 0.5), mix(q[i], q[j], 0.5), 0.5);
      poly(out, 'iron', face, IRON, sub(c, mix(a, b, 0.5)));
    }
    poly(out, 'iron', q, IRON, dir);
    poly(
      out,
      'iron',
      p,
      IRON,
      dir.map((v) => -v),
    );
  };
  limb(P(-0.55, 3.5, 0), P(-0.95, 2.75, 0.1), 0.18);
  limb(P(-0.95, 2.75, 0.1), P(-1.45, 2.35, 0.3), 0.14);
  limb(P(0.55, 3.5, 0), P(0.8, 2.7, 0.1), 0.18);
}

/** Old station canopy on iron columns, set up as an exhibit. */
function canopy(out, L) {
  const [x0, x1, z0, z1] = [-212.2, -190.2, -7.5, -0.6];
  const f = facade([x0, z1], [1, 0]);
  const [w, d] = [x1 - x0, z1 - z0];
  fbox(out, 'iron', f, 0, w, 4.1, 4.5, -d, 0, PALE, { bottom: true });
  if (L < 2) return;
  const top = (u, e, y) => f.P(u, y, e);
  const [a, b, c, e] = [
    top(-0.1, 0.1, 4.5),
    top(w + 0.1, 0.1, 4.5),
    top(w + 0.1, -d - 0.1, 4.5),
    top(-0.1, -d - 0.1, 4.5),
  ];
  const [p, q] = [top(3.2, -d / 2, 5.4), top(w - 3.2, -d / 2, 5.4)];
  poly(out, 'iron', [a, b, q, p], PALE, UP);
  poly(out, 'iron', [c, e, p, q], PALE, UP);
  poly(out, 'iron', [b, c, q], PALE, UP);
  poly(out, 'iron', [e, a, p], PALE, UP);
  for (const u of every(0.6, w - 0.6, 6))
    for (const s of [-1.5, -d + 1.5]) {
      const v = f.P(u, 0, s);
      const layers = [
        [LOW, 0.2, 0.2],
        [0.8, 0.13, 0.13],
        [3.6, 0.1, 0.1],
        [4.12, 0.28, 0.28],
      ];
      lathe(out, 'iron', [v[0], v[2]], layers, L === 3 ? 8 : 4, IRON);
    }
}

/** Letter strokes on a 2 by 4 grid, for the sign over the entrance gate. */
const LETTERS = {
  M: ['04 00', '04 12', '12 24', '24 20'],
  U: ['04 00', '00 20', '20 24'],
  S: ['24 04', '04 02', '02 22', '22 20', '20 00'],
  E: ['24 04', '04 00', '00 20', '02 22'],
  O: ['04 00', '00 20', '20 24', '24 04'],
  N: ['00 04', '04 20', '20 24'],
  A: ['00 14', '14 20', '01 21'],
  Z: ['04 24', '24 00', '00 20'],
  I: ['14 10'],
  L: ['04 00', '00 20'],
  F: ['24 04', '04 00', '02 22'],
  R: ['00 04', '04 24', '24 22', '22 02', '02 20'],
  V: ['04 10', '10 24'],
  D: ['04 00', '00 10', '10 21', '21 23', '23 14', '14 04'],
  P: ['00 04', '04 24', '24 22', '22 02'],
  T: ['04 24', '14 10'],
};
/** Entrance from the level crossing: two rusticated posts, an iron gate and the sign. */
function entrance(out, L) {
  if (L < 1) return;
  const f = wallFace([62.3, -52.6], [54, -52.6]);
  for (const u of [0.95, 7.2]) {
    const [cx, , cz] = f.P(u, 0, -0.55);
    const post = facade([cx, cz], f.along);
    const box = (w, y0, y1) => fbox(out, 'lava', post, -w, w, y0, y1, -w, w, STONE);
    if (L === 1) {
      box(0.55, 0, 4.3);
      continue;
    }
    for (const i of range(L === 3 ? 4 : 1)) {
      const h = L === 3 ? 0.88 : 3.6;
      box(0.55 - i * 0.02, i * 0.9 + (i ? 0 : LOW), i * 0.9 + h);
    }
    box(0.44, 0, 3.75);
    box(0.62, 3.7, 3.95);
    box(0.5, 3.95, 4.25);
  }
  if (L < 2) return;
  fbox(out, 'iron', f, -0.1, 8, 4.3, 4.44, -0.6, -0.5, IRON, { bottom: true });
  for (const y of [0.9, 2.9])
    fbox(out, 'iron', f, 1.5, 6.65, y, y + 0.08, -0.6, -0.54, IRON, { bottom: true });
  if (L < 3) return;
  for (const i of range(26)) {
    const u = 1.55 + (5.05 * i) / 25;
    fbox(out, 'iron', f, u - 0.02, u + 0.02, 0.1, 3.05, -0.59, -0.55, IRON);
  }
  fbox(out, 'iron', f, 1.5, 6.65, 0.1, 0.9, -0.59, -0.55, IRON);
  const text = 'MUSEO NAZIONALE FERROVIARIO DI PIETRARSA';
  const step = 7.9 / text.length;
  for (const [i, ch] of [...text].entries())
    for (const s of LETTERS[ch] ?? []) {
      const [a, b] = s
        .split(' ')
        .map((v) => [0.02 + i * step + +v[0] * 0.065, 4.5 + +v[1] * 0.075]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [(-(b[1] - a[1]) / len) * 0.018, ((b[0] - a[0]) / len) * 0.018];
      const q = [
        [a[0] - n[0], a[1] - n[1]],
        [b[0] - n[0], b[1] - n[1]],
        [b[0] + n[0], b[1] + n[1]],
        [a[0] + n[0], a[1] + n[1]],
      ];
      poly(
        out,
        'iron',
        q.map(([u, y]) => f.P(u, y, -0.52)),
        IRON,
        front(f),
      );
      poly(
        out,
        'iron',
        q.map(([u, y]) => f.P(u, y, -0.58)),
        IRON,
        front(f).map((v) => -v),
      );
    }
}

/** Water crane for steam engines on the lawn. */
function waterCrane(out, L) {
  if (L < 3) return;
  const [x, z] = [-65.9, 1.7];
  const layers = [
    [0.2, 0.5, 0.5],
    [0.55, 0.42, 0.42],
    [0.7, 0.24, 0.24],
    [3.1, 0.21, 0.21],
    [3.2, 0.32, 0.32],
    [3.35, 0.2, 0.2],
    [4.1, 0.17, 0.17],
  ];
  lathe(out, 'iron', [x, z], layers, 10, IRON);
  fbox(out, 'iron', facade([x, z + 0.13], [1, 0]), 0, 3.1, 3.7, 3.96, -0.26, 0, IRON, {
    bottom: true,
  });
  fbox(out, 'iron', facade([x + 2.9, z + 0.13], [1, 0]), 0, 0.26, 3.2, 3.7, -0.26, 0, IRON, {
    bottom: true,
  });
}

function build(out, L) {
  quay(out, L);
  rocks(out, L);
  longHall(out, L);
  boilerShop(out, L);
  erectingShop(out, L);
  turnery(out, L);
  gateFronts(out, L);
  yard(out, L);
  statue(out, L);
  canopy(out, L);
  entrance(out, L);
  waterCrane(out, L);
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
