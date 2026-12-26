/** Jawahar Kala Kendra, Jaipur: eight walled squares round an open court, a turned ninth square and a garden gate. */
import {
  facade,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.9 },
  plaster: { slot: 'wall', graph: 'plaster_lime', metallic: 0, roughness: 0.92 },
  coping: { slot: 'trim', graph: 'stone_limestone', metallic: 0, roughness: 0.86 },
  roof: { slot: 'roof', graph: 'concrete_plain', metallic: 0, roughness: 0.92 },
  floor: { slot: 'foundation', graph: 'stone_sandstone', metallic: 0, roughness: 0.94 },
  lawn: { slot: 'foundation', graph: 'plaster_lime', metallic: 0, roughness: 0.97 },
  opening: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Glass and dark openings',
    roughness: 0.5,
  },
};

const C = {
  stone: rgb('b26f56'),
  tones: ['b8765c', 'ae6a52', 'c08166', 'a9634c', 'b57358'].map(rgb),
  joint: rgb('7f4a38'),
  coping: rgb('c0b29c'),
  red: rgb('b05d47'),
  redDeep: rgb('9b4f3e'),
  white: rgb('d9d6cc'),
  cream: rgb('d3cab4'),
  roof: rgb('b9b1a1'),
  floor: rgb('b98268'),
  paving: rgb('a89484'),
  steps: rgb('b3705a'),
  stage: rgb('b87c69'),
  apron: rgb('cfb694'),
  lawn: rgb('6d8749'),
  glass: rgb('3f4a4e'),
  dark: rgb('4a3831'),
  door: rgb('5b3f30'),
  mark: rgb('eceae3'),
  frame: rgb('8d4a3a'),
  steel: rgb('c6c3b8'),
};

/** Lines of the grid of squares, wall top, roof and foundation; the forecourt lies at 0. */
const [A, B] = [46.7, 15.7];
const [IN, OUT] = [0.8, 0.5];
const [K, ROOF, FOOT] = [8.4, 7.2, -4.2];
const [STEP, RISE, COPE] = [1.24, 1.64, 0.28];
/** Outline moved out by d; the ring runs counterclockwise seen from above. */
function offset(ring, d) {
  if (!d) return ring;
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n];
    const b = ring[(i + 1) % n];
    const u = Math.hypot(p[0] - a[0], p[1] - a[1]);
    const v = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const m = [-(p[1] - a[1]) / u, (p[0] - a[0]) / u];
    const k = [-(b[1] - p[1]) / v, (b[0] - p[0]) / v];
    const s = 1 + m[0] * k[0] + m[1] * k[1];
    return [p[0] + ((m[0] + k[0]) * d) / s, p[1] + ((m[1] + k[1]) * d) / s];
  });
}

/** A molding run round a closed outline: profile points are [out from the wall, height]. */
function sweep(out, slot, ring, profile, color) {
  const lines = profile.map(([d, y]) => offset(ring, d).map(([x, z]) => [x, y, z]));
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i < ring.length; i++) {
      const k = (i + 1) % ring.length;
      quad4(out, slot, lines[j][i], lines[j][k], lines[j + 1][k], lines[j + 1][i], color);
    }
}
/** The same along an open line from left to right as seen from in front. */
function run(out, slot, line, profile, color) {
  const at = ([d, y]) =>
    line.map((p, i) => {
      const a = line[Math.max(0, i - 1)];
      const b = line[Math.min(line.length - 1, i + 1)];
      const n = (q, r) => {
        const l = Math.hypot(r[0] - q[0], r[1] - q[1]);
        return l ? [-(r[1] - q[1]) / l, (r[0] - q[0]) / l] : undefined;
      };
      const m = n(a, p) ?? n(p, b);
      const k = n(p, b) ?? m;
      const s = 1 + m[0] * k[0] + m[1] * k[1];
      return [p[0] + ((m[0] + k[0]) * d) / s, y, p[1] + ((m[1] + k[1]) * d) / s];
    });
  const lines = profile.map(at);
  for (let j = 0; j + 1 < lines.length; j++)
    for (let i = 0; i + 1 < line.length; i++)
      quad4(out, slot, lines[j][i], lines[j][i + 1], lines[j + 1][i + 1], lines[j + 1][i], color);
}
const walls = (out, slot, ring, y0, y1, color) =>
  sweep(
    out,
    slot,
    ring,
    [
      [0, y0],
      [0, y1],
    ],
    color,
  );
/** Flat roof or floor inside an outline of any shape. */
function deck(out, slot, ring, y, color) {
  const ix = earcut(ring.flat(), []);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => ring[ix[i + j]]),
      -1,
    );
    tri(out, slot, ...t.map(([x, z]) => [x, y, z]), color);
  }
}
const rect = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

const area = (r) =>
  r.reduce((s, p, i) => {
    const q = r[(i + 1) % r.length];
    return s + p[0] * q[1] - q[0] * p[1];
  }, 0);
const turned = (r, sign) => (Math.sign(area(r)) === sign ? r : r.slice().reverse());

/** Flat figure on a wall frame, d in front of it, with holes; outlines are [along, height]. */
function sheet(out, slot, F, d, outline, color, holes = []) {
  const rings = [turned(outline, 1), ...holes.map((h) => turned(h, -1))];
  const flat = rings.flat();
  const starts = [];
  let at = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(at);
    at += h.length;
  }
  const ix = earcut(flat.flat(), starts);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => flat[ix[i + j]]),
      1,
    );
    tri(out, slot, ...t.map(([u, y]) => F.P(u, y, d)), color);
  }
}
/** The same figure with thickness: front, outer edge and the reveals of its holes. */
function slab(out, slot, F, d0, d1, outline, color, holes = [], { back = false } = {}) {
  sheet(out, slot, F, d1, outline, color, holes);
  for (const r of [turned(outline, 1), ...holes.map((h) => turned(h, -1))])
    for (let i = 0; i < r.length; i++) {
      const [a, b] = [r[i], r[(i + 1) % r.length]];
      quad4(
        out,
        slot,
        F.P(a[0], a[1], d0),
        F.P(b[0], b[1], d0),
        F.P(b[0], b[1], d1),
        F.P(a[0], a[1], d1),
        color,
      );
    }
  if (back) {
    const B = facade(
      [F.P(0, 0, d0)[0], F.P(0, 0, d0)[2]],
      F.along.map((v) => -v),
    );
    const flip = (r) => r.map(([u, y]) => [-u, y]);
    sheet(out, slot, B, 0, flip(outline), color, holes.map(flip));
  }
}
const box4 = (u0, u1, y0, y1) => [
  [u0, y0],
  [u1, y0],
  [u1, y1],
  [u0, y1],
];
/** Opening outline: flat, round or cusped head; closed at the sill. */
function gap(u, y0, w, h, head, n) {
  const half = w / 2;
  if (head === 'flat') return box4(u - half, u + half, y0, y0 + h);
  const rise = head === 'round' ? half : half * 1.12;
  const spring = y0 + h - rise;
  let arch = roundArch(half, n).map(([a, b]) => [a, (b * rise) / half]);
  if (head === 'cusped') {
    const lobes = 9;
    arch = [];
    for (let i = 0; i < lobes; i++)
      for (let k = 0; k < n; k++) {
        const t = Math.PI - ((i + k / n) / lobes) * Math.PI;
        const swell = 0.9 + 0.1 * Math.sin((k / n) * Math.PI);
        const peak = 1 + 0.1 * Math.max(0, 1 - Math.abs(t - Math.PI / 2) / 0.35);
        arch.push([half * swell * Math.cos(t), rise * swell * Math.sin(t) * peak]);
      }
    arch.push([half * 0.9, 0]);
  }
  const heads = arch.map(([a, b]) => [u + a, spring + b]);
  return [
    [u + half * (head === 'cusped' ? 0.9 : 1), y0],
    ...heads.reverse(),
    [heads.at(-1)[0], y0],
  ];
}

/** Round body from a profile of [radius, height] points, from the foot up. */
const turn = (out, slot, x, z, profile, n, color, { capTop = false } = {}) =>
  lathe(
    out,
    slot,
    [x, z],
    profile.map(([r, y]) => [y, r, r]),
    n,
    color,
    { capTop },
  );
/** Repeatable scatter value from 0 to 1. */
const scatter = (a, b, c = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const at = (F, u, d) => {
  const p = F.P(u, 0, d);
  return [p[0], p[2]];
};
/** Roof or floor with openings. */
function plate(out, slot, ring, holes, y, color) {
  const rings = [turned(ring, 1), ...holes.map((h) => turned(h, -1))];
  const flat = rings.flat();
  const starts = [];
  let n = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(n);
    n += h.length;
  }
  const ix = earcut(flat.flat(), starts);
  for (let i = 0; i < ix.length; i += 3) {
    const t = turned(
      [0, 1, 2].map((j) => flat[ix[i + j]]),
      -1,
    );
    tri(out, slot, ...t.map(([x, z]) => [x, y, z]), color);
  }
}

/** Upper line of a wall of length l that steps down twice toward its low ends. */
function crestOf(l, low, far) {
  const line = [];
  const S = K - 2 * RISE;
  if (far) {
    const y = K - 1.5 * RISE;
    if (low[0]) line.push([0, y], [1.5 * STEP, y], [1.5 * STEP, K]);
    else line.push([0, K]);
    if (low[1]) line.push([l - 1.5 * STEP, K], [l - 1.5 * STEP, y], [l, y]);
    else line.push([l, K]);
    return line;
  }
  if (low[0]) line.push([0, S], [STEP, S], [STEP, S + RISE], [2 * STEP, S + RISE], [2 * STEP, K]);
  else line.push([0, K]);
  if (low[1])
    line.push(
      [l - 2 * STEP, K],
      [l - 2 * STEP, S + RISE],
      [l - STEP, S + RISE],
      [l - STEP, S],
      [l, S],
    );
  else line.push([l, K]);
  return line;
}
/** Height of the wall above a point. */
function crestAt(line, u) {
  for (let i = 0; i + 1 < line.length; i++)
    if (u >= line[i][0] && u <= line[i + 1][0] && line[i + 1][0] > line[i][0]) return line[i][1];
  return K;
}
/** Pale band along the top and the upright edges of the steps. */
function copingBand(out, F, d, line) {
  const inner = line.map(([u, y], i) => {
    const a = line[i - 1];
    const b = line[i + 1];
    const up = [a, b].some((q) => q && q[0] === u);
    if (!up) return [u, y - COPE];
    const v = a && a[0] === u ? a : b;
    const w = v === a ? b : a;
    const higher = y > v[1];
    const dir = Math.sign(w[0] - u);
    return [u + (higher ? dir : -dir) * COPE, y - COPE];
  });
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b, c, e] = [line[i], line[i + 1], inner[i + 1], inner[i]];
    sheet(out, 'coping', F, d, [a, b, c, e], C.coping);
  }
}
/** Sandstone slabs with joints: single slabs close by, a few courses at street distance. */
function slabs(out, F, l, line, holes, foot, detail, seed) {
  const n = Math.round(l / STEP);
  const w = l / n;
  const h = RISE / 2;
  const top = K - COPE;
  if (detail === 2) {
    for (let y = K - h; y > foot + 0.4; y -= 2 * h) {
      const [u0, u1] = [
        line.find((p, i) => line[i + 1] && line[i + 1][1] > y + 0.1 && p[1] >= y)?.[0] ?? 0,
        [...line].reverse().find((p) => p[1] > y + 0.1)?.[0] ?? l,
      ];
      const cuts = holes
        .map((q) => [
          Math.min(...q.map((p) => p[0])),
          Math.max(...q.map((p) => p[0])),
          Math.max(...q.map((p) => p[1])),
        ])
        .filter((q) => q[2] > y)
        .sort((a, b) => a[0] - b[0]);
      let u = u0;
      for (const [a, b] of [...cuts, [u1, u1]]) {
        if (a - u > 0.3) sheet(out, 'stone', F, 0.03, box4(u, a, y - 0.03, y + 0.03), C.joint);
        u = b;
      }
    }
    return;
  }
  for (let j = 0; j < n; j++) {
    const [ua, ub] = [j * w, (j + 1) * w];
    const crest = crestAt(line, (ua + ub) / 2);
    const left = j ? crestAt(line, ua - w / 2) : K;
    const right = j + 1 < n ? crestAt(line, ub + w / 2) : K;
    for (let i = 0; ; i++) {
      const y1 = Math.min(top, K - i * h) - (i ? 0.015 : 0);
      const y0 = Math.max(foot, K - (i + 1) * h + 0.015);
      if (y0 >= y1) break;
      const yb = Math.min(y1, crest - COPE);
      if (yb - y0 < 0.1) continue;
      const u0 = ua + (left < yb - 0.05 ? COPE : 0.015);
      const u1 = ub - (right < yb - 0.05 ? COPE : 0.015);
      const t = C.tones[Math.floor(scatter(j + seed * 31, i, seed) * C.tones.length)];
      let parts = [[u0, u1, y0, yb]];
      for (const q of holes) {
        const [a, b] = [Math.min(...q.map((p) => p[0])), Math.max(...q.map((p) => p[0]))];
        const [c, d] = [Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[1]))];
        parts = parts.flatMap(([p0, p1, v0, v1]) => {
          if (p1 <= a || p0 >= b || v1 <= c || v0 >= d) return [[p0, p1, v0, v1]];
          const [m0, m1] = [Math.max(p0, a), Math.min(p1, b)];
          return [
            [p0, a, v0, v1],
            [b, p1, v0, v1],
            [m0, m1, v0, c],
            [m0, m1, d, v1],
          ].filter((x) => x[1] - x[0] > 0.02 && x[3] - x[2] > 0.02);
        });
      }
      for (const [p0, p1, v0, v1] of parts)
        quad4(
          out,
          'stone',
          F.P(p0, v0, 0.03),
          F.P(p1, v0, 0.03),
          F.P(p1, v1, 0.03),
          F.P(p0, v1, 0.03),
          t,
        );
    }
  }
}
/**
 * Wall between two points, front to the right of nobody: seen from the front it runs from left to right.
 * front and back are 'stone', or a plaster color.
 */
function wall(out, a, b, t, detail, options) {
  const {
    front = 'stone',
    back = C.white,
    holes = [],
    low = [1, 1],
    foot = FOOT,
    inside = -0.6,
    seed = 1,
  } = options;
  const F = facade(a, [b[0] - a[0], b[1] - a[1]]);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const R = facade(at(F, l, -t), [a[0] - b[0], a[1] - b[1]]);
  const line = crestOf(l, low, detail === 0);
  const mirror = (r) => r.map(([u, y]) => [l - u, y]).reverse();
  const cuts = holes.map((h) => h.ring);
  for (const [G, style, crest, gaps, y0, s] of [
    [F, front, line, cuts, foot, seed],
    [R, back, mirror(line), cuts.map(mirror), inside, seed + 50],
  ]) {
    if (style === null) continue;
    const stone = style === 'stone';
    const ring = [[0, y0], [l, y0], ...crest.slice().reverse()];
    sheet(
      out,
      stone ? 'stone' : 'plaster',
      G,
      0,
      ring,
      stone ? (detail === 3 ? C.joint : C.stone) : style,
      gaps,
    );
    if (stone && detail > 1) slabs(out, G, l, crest, gaps, y0, detail, s);
    if (detail > 1 || (detail === 1 && stone)) copingBand(out, G, 0.05, crest);
  }
  const e = detail > 0 ? 0.05 : 0;
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]];
    if (detail === 0 && p[0] === q[0]) continue;
    quad4(
      out,
      'coping',
      F.P(p[0], p[1], e),
      F.P(q[0], q[1], e),
      F.P(q[0], q[1], -t - e),
      F.P(p[0], p[1], -t - e),
      C.coping,
    );
  }
  for (const h of holes) {
    const r = turned(h.ring, 1);
    const color = h.color ?? C.cream;
    for (let i = 0; i < r.length; i++) {
      const [p, q] = [r[i], r[(i + 1) % r.length]];
      quad4(out, 'plaster', F.P(...p, 0), F.P(...q, 0), F.P(...q, -t), F.P(...p, -t), color);
    }
    if (h.closed !== undefined)
      sheet(out, 'opening', F, h.closed > 0 ? -t + 0.06 : -t / 2, h.ring, h.fill ?? C.dark);
  }
  return { F, R, l };
}
const door = (u, w, h, y = 0) => box4(u - w / 2, u + w / 2, y, y + h);

/** Openings along the sides of a court. */
function openings(out, F, l, style, detail, seed) {
  if (detail < 1 || l < (detail === 1 ? 5 : 1.9)) return;
  if (style === 'white') {
    const [u0, u1] = [Math.min(0.5, l * 0.12), l - Math.min(0.5, l * 0.12)];
    sheet(out, 'opening', F, 0.03, box4(u0, u1, 0.25, 2.9), C.glass);
    const n = Math.max(1, Math.round((u1 - u0) / 1.5));
    if (detail === 3)
      for (let i = 0; i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n;
        fbox(out, 'plaster', F, u - 0.06, u + 0.06, 0.1, 2.95, 0, 0.09, C.steel);
      }
    if (detail > 1)
      fbox(out, 'plaster', F, u0 - 0.15, u1 + 0.15, 2.95, 3.12, 0, 0.45, C.cream, { bottom: true });
    const m = Math.max(1, Math.floor(l / 3.4));
    for (let i = 0; i < m; i++) {
      const u = ((i + 0.5) * l) / m;
      sheet(out, 'opening', F, 0.03, box4(u - 0.65, u + 0.65, 4.2, 5.5), C.glass);
      if (detail === 3) {
        fbox(out, 'plaster', F, u - 0.03, u + 0.03, 4.2, 5.5, 0, 0.07, C.steel);
        fbox(out, 'plaster', F, u - 0.8, u + 0.8, 5.55, 5.68, 0, 0.4, C.cream, { bottom: true });
      }
    }
    return;
  }
  const m = Math.max(1, Math.floor(l / 2.6));
  for (let i = 0; i < m; i++) {
    const u = ((i + 0.5) * l) / m;
    const k = scatter(seed, i, 7);
    if (k < 0.3 && l > 3) {
      sheet(out, 'opening', F, 0.03, door(u, 1.5, 2.5, 0.15), C.door);
      if (detail === 3)
        for (const y of [0.55, 1.05, 1.55, 2.05])
          fbox(out, 'opening', F, u - 0.7, u + 0.7, y - 0.04, y + 0.04, 0.02, 0.07, C.dark);
    } else if (k < 0.65) {
      lattice(out, F, u, 1.6, detail);
    } else sheet(out, 'opening', F, 0.03, door(u, 0.8, 0.9, 1.9), C.dark);
    if (scatter(seed, i, 3) < 0.5) lattice(out, F, u, 4.9, detail);
    else sheet(out, 'opening', F, 0.03, door(u, 0.75, 1.1, 5), C.glass);
  }
}
/** Small window box with a pierced stone screen. */
function lattice(out, F, u, y, detail) {
  fbox(out, 'plaster', F, u - 0.6, u + 0.6, y, y + 1.25, 0, 0.5, C.red, { bottom: true });
  sheet(out, 'plaster', F, 0.53, box4(u - 0.32, u + 0.32, y + 0.32, y + 0.98), C.redDeep);
  if (detail < 3) return;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      sheet(
        out,
        'opening',
        F,
        0.56,
        box4(u - 0.29 + i * 0.15, u - 0.17 + i * 0.15, y + 0.36 + j * 0.15, y + 0.48 + j * 0.15),
        C.dark,
      );
}

/** Open court inside a square: floor, walls round it with a low parapet, and its openings. */
function court(out, bounds, item, detail, seed) {
  const {
    ring,
    floor = C.paving,
    slot = 'floor',
    color = C.white,
    style = 'white',
    y = 0.05,
  } = item;
  const hole = turned(ring, 1);
  plate(out, slot, ring, [], y, floor);
  const [x0, x1, z0, z1] = bounds;
  const onEdge = (p, q) =>
    [x0, x1].some((x) => Math.abs(p[0] - x) < 0.06 && Math.abs(q[0] - x) < 0.06) ||
    [z0, z1].some((z) => Math.abs(p[1] - z) < 0.06 && Math.abs(q[1] - z) < 0.06);
  const top = item.top ?? ROOF + 0.4;
  // Mitred corners; the pointed tips of the crescent stay within 0.45 m
  const rim = offset(hole, -0.2).map(([x, z], i) => {
    const [px, pz] = hole[i];
    const far = Math.hypot(x - px, z - pz);
    const k = far > 0.45 ? 0.45 / far : 1;
    return [px + (x - px) * k, pz + (z - pz) * k];
  });
  for (let i = 0; i < hole.length; i++) {
    const [p, q] = [hole[i], hole[(i + 1) % hole.length]];
    if (onEdge(p, q) || item.skip?.(p, q)) continue;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const G = facade(p, [q[0] - p[0], q[1] - p[1]]);
    quad4(
      out,
      'plaster',
      G.P(0, y - 0.3, 0),
      G.P(l, y - 0.3, 0),
      G.P(l, top, 0),
      G.P(0, top, 0),
      color,
    );
    if (detail > 1) {
      const [a, b] = [rim[i], rim[(i + 1) % rim.length]];
      const v = (g, h) => [g[0], h, g[1]];
      quad4(out, 'coping', G.P(0, top, 0), G.P(l, top, 0), v(b, top), v(a, top), C.cream);
      quad4(out, 'plaster', v(b, ROOF), v(a, ROOF), v(a, top), v(b, top), color);
    }
    if (!item.bare) openings(out, G, l, item.styles?.[i] ?? style, detail, seed * 17 + i);
  }
}
const arc = (x, z, r, a0, a1, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
    return [x + r * Math.cos(a), z + r * Math.sin(a)];
  });
const box = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** The eight squares: outline inside the walls, courts read from the plan panel in the foyer. */
function squares(detail) {
  const e = 0.01;
  const [o, m0, m1] = [A - OUT, B + IN / 2, B - IN / 2];
  const n = detail === 3 ? 20 : 12;
  const far = detail === 0;
  const lawn = { floor: C.lawn, slot: 'lawn' };
  const red = { color: C.red, style: 'red', floor: C.floor };
  const list = [
    {
      bounds: [-o, -m0, -o, -m0],
      courts: [
        {
          ring: far
            ? box(-43.5, -34.3, -43.4, -30)
            : [
                [-43.5, -43.4],
                [-34, -43.4],
                [-34, -o + e],
                [-29.9, -o + e],
                [-29.9, -40.5],
                [-34.3, -40.5],
                [-34.3, -30],
                [-43.5, -30],
              ],
          ...lawn,
        },
      ],
    },
    {
      bounds: [-m1, m1, -o, -m0],
      corners: 1,
      courts: [
        {
          ring: far
            ? box(-10.6, 10.5, -33.5, -29.7)
            : [
                [-10.7, -33.5],
                [-4.7, -33.5],
                [-4.7, -36.8],
                [-2.7, -36.8],
                [-1.8, -35.2],
                [1.6, -35.2],
                [2.4, -36.8],
                [4.5, -36.8],
                [4.5, -33.5],
                [10.5, -33.5],
                [10.5, -29.7],
                [4.5, -29.7],
                [4.5, -27],
                [-4.7, -27],
                [-4.7, -29.7],
                [-10.7, -29.7],
              ],
          floor: C.apron,
        },
        { ring: box(-m1 + e, -11, -o + e, -42.3), corner: 1 },
        { ring: box(10.6, m1 - e, -o + e, -42.5), corner: 1 },
        { ring: box(-m1 + e, -10.9, -20.6, -m0 - e), corner: 1 },
        { ring: box(10.6, m1 - e, -20.6, -m0 - e), corner: 1 },
      ],
    },
    {
      bounds: [m0, o, -o, -m0],
      courts: [
        {
          ring: far
            ? box(26, 44, -29.9, -m0 - e)
            : [
                [29.6, -29.9],
                [40.7, -29.9],
                [40.7, -24],
                [o - e, -24],
                [o - e, -m0 - e],
                [24.1, -m0 - e],
                [24.1, -24],
                [29.6, -24],
              ],
          ...lawn,
        },
        { ring: box(18.8, 27.7, -o + e, -41.4), corner: 1 },
        { ring: box(35.5, 43.6, -o + e, -41.4), corner: 1 },
        { ring: box(m0 + e, 20.8, -24, -m0 - e), corner: 1 },
      ],
    },
    {
      bounds: [-o, -m0, -m1, m1],
      red: true,
      courts: [
        {
          ring: far
            ? box(-34, -29.8, -m1 + e, m1 - e)
            : [
                [-33, -m1 + e],
                [-29.9, -m1 + e],
                [-28.6, -6.5],
                [-24.6, -6.5],
                [-24.6, -1.9],
                [-19.8, -1.9],
                [-m0 - e, -1.9],
                [-m0 - e, 2.3],
                [-20, 2.3],
                [-27.9, 3.2],
                [-27.6, 6.6],
                [-29.8, 6.6],
                [-29.8, m1 - e],
                [-34.1, m1 - e],
                [-34.1, 10],
                [-35, 10],
                [-35.5, 6.9],
                [-34.2, 6.9],
                [-34.2, 2.7],
                [-36.8, 2.7],
                [-36.8, -1.3],
                [-32.3, -1.3],
                [-32.3, -2.9],
                [-31, -2.9],
                [-31, -6],
                [-32.3, -6],
                [-32.3, -7.6],
                [-33, -7.6],
              ],
          ...red,
          top: ROOF + 0.8,
          // The tower stands on these two sides.
          skip: (p, q) =>
            Math.max(p[0], q[0]) <= -19.7 &&
            Math.min(p[0], q[0]) >= -24.7 &&
            Math.min(p[1], q[1]) >= -6.6 &&
            Math.max(p[1], q[1]) <= -1.8,
        },
        { ring: box(-o + e, -40.9, -m1 + e, -9.5), corner: 1, ...red },
        { ring: box(-21.2, -m0 - e, -m1 + e, -10.5), corner: 1, ...red },
        { ring: box(-o + e, -41.9, 10.2, m1 - e), corner: 1, ...red },
        { ring: box(-21, -m0 - e, 10.2, m1 - e), corner: 1, ...red },
      ],
    },
    {
      bounds: [m0, o, -m1, m1],
      courts: [
        {
          ring: far
            ? box(25, 44, -m1 + e, -5.4)
            : [
                [25, -m1 + e],
                [36.9, -m1 + e],
                [36.9, -12.3],
                [41.1, -12.3],
                [41.1, -m1 + e],
                [o - e, -m1 + e],
                [o - e, -10.1],
                [43, -10.1],
                [43, -6.1],
                [o - e, -6.1],
                [o - e, -2.7],
                [44.5, -2.7],
                [43.5, -1.4],
                ...arc(31.2, 0, 5.3, -15.3, -164.7, n),
                [25, -1.4],
              ],
          ...lawn,
        },
        ...(far
          ? []
          : [
              {
                ring: [
                  [43.6, 1.6],
                  [45, 2.7],
                  [o - e, 2.7],
                  [o - e, 6.1],
                  [33.6, 6.1],
                  ...arc(31.2, 0, 5.3, 66, 17, n >> 1),
                ],
                ...lawn,
              },
              {
                ring: [[25, 1.4], ...arc(31.2, 0, 5.3, 164.7, 114, n >> 1), [29, 6.1], [25, 6.1]],
                ...lawn,
              },
            ]),
        { ring: box(m0 + e, 21, -m1 + e, -10.3), corner: 1 },
        { ring: box(m0 + e, 20.9, 10.2, m1 - e), corner: 1 },
      ],
    },
    {
      bounds: [-o, -m0, m0, o],
      courts: [
        {
          ring: far
            ? [...arc(-30.2, 30, 9.3, 205, 425, 7), ...arc(-34, 34.2, 8.9, 22, -112, 5)]
            : [
                [-33, m0 + e],
                [-29.9, m0 + e],
                ...arc(-30.2, 30, 9.3, -88, -53, n >> 2),
                [-24.4, 20.8],
                [-20.3, 20.8],
                [-20.3, 24.7],
                ...arc(-30.2, 30, 9.3, -34, -2, n >> 2),
                [-m0 - e, 29.8],
                [-m0 - e, 33],
                ...arc(-30.2, 30, 9.3, 19, 64.08, n >> 2),
                ...arc(-34, 34.2, 8.9, 27.91, -118, n).slice(1),
                ...arc(-30.2, 30, 9.3, 205, 252.5, n >> 2),
              ],
          color: C.cream,
          floor: C.paving,
        },
        { ring: box(-o + e, -41.9, m0 + e, 21), corner: 1 },
        { ring: box(-o + e, -41.9, 41.8, o - e), corner: 1 },
        { ring: box(-21.2, -m0 - e, 41.6, o - e), corner: 1 },
      ],
    },
    {
      bounds: [-m1, m1, m0, o],
      courts: [
        {
          ring: WAVE(detail, m0 + e, -m1 + e),
          color: C.cream,
          floor: C.paving,
          bare: true,
          wave: true,
        },
        { ring: box(-m1 + e, -9.2, 40.6, o - e), corner: 1 },
        { ring: box(3, 8.8, 40.6, o - e), corner: 1 },
      ],
    },
  ];
  return list.map((s) => ({ ...s, courts: s.courts.filter((c) => !far || !c.corner) }));
}
/** Court of the east square: two straight walls and a curved glass front. */
function WAVE(detail, z0, x0) {
  const line = [
    [3, 18],
    [2.6, 20],
    [1.5, 21.3],
    [0, 22.5],
    [-2, 23.6],
    [-3.6, 24.4],
    [-5, 26],
    [-6.3, 28.2],
    [-7.5, 30.2],
    [-9, 31.6],
    [-10.6, 32.5],
    [-12.5, 33],
  ];
  return [
    [x0, z0],
    [3, z0],
    ...(detail > 1 ? line : line.filter((_, i) => i % (detail ? 3 : 5) === 0)),
    [x0, 33],
  ];
}
/** Curved glass front, round columns and the slatted roof over the court. */
function waveCourt(out, detail) {
  const [x0, z0] = [-(B - IN / 2), B + IN / 2];
  if (detail === 0) return;
  const ring = WAVE(detail, z0, x0);
  const curve = ring.slice(1);
  const back = turned(ring, 1)[1][0] === ring[1][0] ? curve : curve.slice().reverse();
  for (let i = 0; i + 1 < back.length; i++) {
    const [p, q] = [back[i], back[i + 1]];
    const G = facade(p, [q[0] - p[0], q[1] - p[1]]);
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    sheet(out, 'opening', G, 0.04, box4(0, l, 0.2, 3.9), C.glass);
    if (detail === 3) {
      fbox(out, 'plaster', G, -0.04, 0.04, 0.1, 4, 0, 0.12, C.steel);
      fbox(out, 'plaster', G, 0, l, 2.05, 2.13, 0, 0.1, C.steel);
      if (l > 1.4) fbox(out, 'plaster', G, l / 2 - 0.04, l / 2 + 0.04, 0.1, 4, 0, 0.1, C.steel);
    }
  }
  const n = detail === 3 ? 14 : 8;
  for (const [x, z] of [
    [-9, 22.4],
    [-3, 22.4],
    [-9, 28.4],
  ]) {
    if (detail > 1)
      turn(
        out,
        'plaster',
        x,
        z,
        [
          [0.34, 0],
          [0.34, 6.7],
        ],
        n,
        C.cream,
        {},
      );
  }
  const edge = (z) => {
    for (let i = 0; i + 1 < curve.length; i++) {
      const [p, q] = [curve[i], curve[i + 1]];
      if (z >= p[1] && z <= q[1] && q[1] > p[1])
        return p[0] + ((q[0] - p[0]) * (z - p[1])) / (q[1] - p[1]);
    }
    return x0;
  };
  const beam = (a, b, w, y0, y1) => {
    const G = facade(a, [b[0] - a[0], b[1] - a[1]]);
    fbox(
      out,
      'plaster',
      G,
      0,
      Math.hypot(b[0] - a[0], b[1] - a[1]),
      y0,
      y1,
      -w / 2,
      w / 2,
      C.cream,
      { bottom: detail > 1 },
    );
  };
  for (const z of [22.4, 28.4]) beam([x0, z], [edge(z), z], 0.35, 6.55, 7.05);
  for (const x of [-9, -3]) {
    const z = x === -9 ? 31.6 : 24.1;
    beam([x, z0], [x, z], 0.35, 6.55, 7.05);
  }
  const step = detail === 3 ? 0.55 : detail === 2 ? 1.1 : 2.2;
  for (let z = z0 + 0.4; z < 32.4; z += step) {
    const x = edge(z);
    if (x - x0 > 0.5) beam([x0, z], [x, z], detail === 3 ? 0.16 : step * 0.4, 7.05, 7.17);
  }
}

/** Closed roof of a square, with the walls of its rooms where the outer wall steps down at the corners. */
function square(out, item, detail, seed) {
  const [x0, x1, z0, z1] = item.bounds;
  plate(
    out,
    'roof',
    box(x0, x1, z0, z1),
    item.courts.map((c) => c.ring),
    ROOF,
    C.roof,
  );
  item.courts.forEach((c, i) => court(out, item.bounds, c, detail, seed * 10 + i));
  if (detail === 0) return;
  const color = item.red ? C.red : C.white;
  const s = 2 * STEP + 0.4;
  const e = 0.03;
  for (const [x, z, sx, sz] of [
    [x0, z0, 1, 1],
    [x1, z0, -1, 1],
    [x1, z1, -1, -1],
    [x0, z1, 1, -1],
  ]) {
    const open = item.courts.some((c) => {
      const [p, q] = [x + sx * 0.4, z + sz * 0.4];
      const xs = c.ring.map((r) => r[0]);
      const zs = c.ring.map((r) => r[1]);
      return (
        p > Math.min(...xs) &&
        p < Math.max(...xs) &&
        q > Math.min(...zs) &&
        q < Math.max(...zs) &&
        (c.corner || c.ring.some((r) => Math.hypot(r[0] - x, r[1] - z) < 0.2))
      );
    });
    if (open) continue;
    const [px, pz] = [x + sx * e, z + sz * e];
    const pts =
      sx * sz < 0
        ? [
            [px, pz + sz * s],
            [px, pz],
            [px + sx * s, pz],
          ]
        : [
            [px + sx * s, pz],
            [px, pz],
            [px, pz + sz * s],
          ];
    run(
      out,
      'plaster',
      pts,
      [
        [0, 4.6],
        [0, ROOF + 0.3],
        [-0.2, ROOF + 0.3],
        [-0.2, ROOF],
      ],
      color,
    );
  }
}

/** Central court: lawn, crossing paths, round stage, and irregular stone tiers round it. */
function middle(out, detail) {
  const m = B - IN / 2;
  const [grass, y0] = [-0.55, -0.62];
  plate(out, 'lawn', box(-m, m, -m, m), [], grass, C.lawn);
  const flat = (x0, x1, z0, z1, y, color, slot = 'floor') =>
    plate(out, slot, box(x0, x1, z0, z1), [], y, color);
  flat(-4.55, 4.55, -4.55, 4.55, grass + 0.05, C.apron);
  for (const s of [-1, 1]) {
    flat(
      Math.min(s * 4.55, s * 11.4),
      Math.max(s * 4.55, s * 11.4),
      -0.9,
      0.9,
      grass + 0.05,
      C.steps,
    );
    flat(
      -0.9,
      0.9,
      Math.min(s * 4.55, s * 11.4),
      Math.max(s * 4.55, s * 11.4),
      grass + 0.05,
      C.steps,
    );
  }
  turn(
    out,
    'floor',
    0,
    0,
    [
      [3.7, grass],
      [3.7, grass + 0.35],
    ],
    detail === 3 ? 40 : detail === 2 ? 24 : detail ? 12 : 8,
    C.stage,
    { capTop: true },
  );
  const tiers = [-0.25, 0.05, 0.35, 0.65, 0.95];
  const list = detail > 1 ? [0, 1, 2, 3, 4] : detail ? [1, 4] : [2];
  const parts = detail === 3 ? 4 : detail === 2 ? 2 : 1;
  const reach = (side, k, t) =>
    4.1 - t * 0.75 + (detail > 1 ? (scatter(side * 13 + k, t, 5) - 0.5) * 0.9 : 0);
  for (let side = 0; side < 4; side++) {
    const c = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ][side];
    const G = facade([-c[0] * m + c[1] * -m * 1, -c[1] * m + c[0] * m], [c[1], -c[0]]);
    const long = side % 2 === 0;
    for (const t of list) {
      for (let h = 0; h < 2; h++) {
        for (let p = 0; p < parts; p++) {
          const end = long ? 0 : reach((side + (h ? 1 : 3)) % 4, 0, t) * 0 + 4.1 - t * 0.75;
          const w = m - 1.55 - end;
          const [a, b] = [end + (w * p) / parts, end + (w * (p + 1)) / parts];
          const [u0, u1] = h ? [2 * m - b, 2 * m - a] : [a, b];
          const d = p === 0 && long ? 4.1 - t * 0.75 : reach(side, h * parts + p, t);
          fbox(out, 'floor', G, u0, u1, y0, tiers[t], 0, d, C.steps);
        }
      }
    }
    if (detail > 0) {
      fbox(out, 'floor', G, m - 1.55, m + 1.55, y0, 0.05, 0, 2.6, C.steps);
      fbox(out, 'floor', G, m - 1.55, m + 1.55, y0, -0.25, 0, 3.3, C.steps);
    }
  }
}

/** Red tower over the craft studios, with its half-round balcony. */
function tower(out, detail) {
  const [x0, x1, z0, z1] = [-24.6, -19.8, -6.5, -1.9];
  const top = K + 6.7;
  const sides = [
    facade([x0, z1], [1, 0]),
    facade([x1, z1], [0, -1]),
    facade([x1, z0], [-1, 0]),
    facade([x0, z0], [0, 1]),
  ];
  const base = detail ? 0 : ROOF;
  for (const [i, F] of sides.entries()) {
    const w = i % 2 ? z1 - z0 : x1 - x0;
    const holes =
      detail > 1
        ? [
            i === 1
              ? box4(0.6, 1.7, top - 1.9, top - 0.8)
              : i % 2
                ? box4(w - 1.5, w - 0.7, top - 1.9, top - 0.8)
                : box4(0.6, 1.9, top - 1.9, top - 0.8),
          ]
        : [];
    sheet(out, 'plaster', F, 0, box4(0, w, base, top), C.red, holes);
    if (detail > 1) {
      for (const h of holes)
        for (let k = 0; k < 4; k++) {
          const [p, q] = [h[k], h[(k + 1) % 4]];
          quad4(
            out,
            'plaster',
            F.P(...p, 0),
            F.P(...q, 0),
            F.P(...q, -0.3),
            F.P(...p, -0.3),
            C.redDeep,
          );
        }
      sheet(out, 'opening', F, -0.3, holes[0], C.dark);
      if (detail === 3)
        for (let k = 1; k < 3; k++) {
          const u = holes[0][0][0] + ((holes[0][1][0] - holes[0][0][0]) * k) / 3;
          fbox(out, 'opening', F, u - 0.03, u + 0.03, top - 1.9, top - 0.8, -0.2, -0.14, C.door);
        }
    }
  }
  plate(out, 'plaster', box(x0, x1, z0, z1), [], top, C.redDeep);
  if (detail < 2) return;
  const S = sides[0];
  const w = x1 - x0;
  sheet(out, 'opening', S, 0.03, door(w / 2, 1.7, 2.6, 0.15), C.door);
  for (const s of [-1, 1])
    sheet(out, 'opening', S, 0.03, door(w / 2 + s * 1.5, 0.5, 0.6, 1.9), C.dark);
  lattice(out, S, w / 2, 4.6, detail);
  const n = detail === 3 ? 10 : 6;
  const c = [x0, (z0 + z1) / 2 + 0.6];
  const half = arc(c[0], c[1], 1.1, 90, 270, n).reverse();
  run(
    out,
    'plaster',
    half,
    [
      [-1, 8.5],
      [0, 9],
      [0, 10.1],
      [-0.14, 10.1],
      [-0.14, 9.2],
    ],
    C.red,
  );
  plate(out, 'plaster', half, [], 9.2, C.cream);
}
/** Outside stair in the lane between the studios, and the covered way to the central court. */
function stair(out, detail) {
  if (detail < 1) return;
  const cover = facade([-20, 2.3], [1, 0]);
  fbox(out, 'plaster', cover, 0, 3.9, 3.1, ROOF + 0.8, -4.2, 0, C.red, { bottom: true });
  if (detail < 2) return;
  const F = facade([-36.8, 2.7], [1, 0]);
  const n = detail === 3 ? 18 : 7;
  const [l, h] = [4.7, 3.4];
  for (let i = 0; i < n; i++) {
    const u = l - ((i + 1) * l) / n;
    fbox(out, 'floor', F, u, u + l / n, 0, ((i + 1) * h) / n, -1.5, -0.2, C.dark);
  }
  const m = detail === 3 ? 6 : 3;
  for (let i = 0; i < m; i++) {
    const u = l - ((i + 1) * l) / m;
    fbox(out, 'plaster', F, u, u + l / m, 0, ((i + 1) * h) / m + 0.75, -0.2, 0, C.red);
  }
}
/** Round hall behind the entrance: shallow dome with an open lantern. */
function dome(out, detail) {
  const [x, z] = [31.2, 0];
  const n = [10, 16, 28, 40][detail];
  const cap = [];
  const steps = [2, 3, 5, 7][detail];
  const R = 6.4;
  const a0 = Math.asin(5.25 / R);
  const a1 = Math.asin(1.7 / R);
  const y = 7.75;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    cap.push([R * Math.sin(a), y + R * (Math.cos(a) - Math.cos(a0))]);
  }
  const top = cap[cap.length - 1][1];
  turn(
    out,
    'coping',
    x,
    z,
    [
      [5.3, ROOF],
      [5.3, y],
      ...cap,
      [1.7, top + 0.75],
      ...(detail > 1
        ? [
            [1.85, top + 0.75],
            [1.85, top + 0.95],
            [1.35, top + 0.95],
            [1.35, top + 0.3],
          ]
        : []),
    ],
    n,
    C.cream,
    detail > 1 ? {} : { capTop: true },
  );
  if (detail > 1)
    plate(out, 'opening', arc(x, z, 1.35, 0, 360, n).slice(0, n), [], top + 0.3, C.glass);
}
/** Entrance in the garden wall: stepped stone frames and the white square of the ninth part. */
function portal(out, F, u, detail) {
  if (detail === 0) return;
  const frames =
    detail > 1
      ? [
          [2.85, 4.4, 1.3],
          [2.35, 3.95, 1.05],
          [1.95, 3.6, 0.8],
        ]
      : [[2.85, 4.4, 1.3]];
  let last = 0;
  frames.forEach(([w, h, d], i) => {
    const next = frames[i + 1] ?? [1.7, 3.35];
    for (const s of [-1, 1])
      fbox(
        out,
        'stone',
        F,
        s > 0 ? u + next[0] : u - w,
        s > 0 ? u + w : u - next[0],
        -0.6,
        h,
        0,
        d,
        i % 2 ? C.stone : C.frame,
      );
    fbox(out, 'stone', F, u - next[0], u + next[0], next[1], h, 0, d, i % 2 ? C.stone : C.frame, {
      bottom: true,
    });
    last = d;
  });
  sheet(out, 'coping', F, 0.07, box4(u - 0.85, u + 0.85, 5.4, 7), C.mark);
  fbox(out, 'floor', F, u - 3.2, u + 3.2, -0.6, 0.02, 0, last + 1.8, C.steps);
}
/** White signs on the walls of the central court. */
function signs(out, detail) {
  if (detail < 2) return;
  const m = B - IN / 2;
  const West = facade([-m, -m], [1, 0]);
  const South = facade([-m, m], [0, -1]);
  const d = 0.08;
  // Arrow of the west square, pointing up.
  sheet(out, 'coping', West, d, box4(m - 0.11, m + 0.11, 3.9, 7.2), C.mark);
  tri(out, 'coping', West.P(m - 0.34, 7.1, d), West.P(m + 0.34, 7.1, d), West.P(m, 7.6, d), C.mark);
  for (let i = 0; i < 3; i++)
    for (const s of [-1, 1])
      quad4(
        out,
        'coping',
        ...(s > 0
          ? [
              [0.1, 4.25 + i * 0.22],
              [0.38, 3.97 + i * 0.22],
              [0.38, 4.1 + i * 0.22],
              [0.1, 4.38 + i * 0.22],
            ]
          : [
              [-0.38, 3.97 + i * 0.22],
              [-0.1, 4.25 + i * 0.22],
              [-0.1, 4.38 + i * 0.22],
              [-0.38, 4.1 + i * 0.22],
            ]
        ).map(([u, y]) => West.P(m + u, y, d)),
        C.mark,
      );
  // Bow of the south square, tilted.
  const bow = [
    [-1.05, 5.0],
    [-1.12, 5.7],
    [-0.92, 6.15],
    [-0.6, 6.3],
    [-0.36, 6.12],
    [-0.1, 6.35],
    [-0.14, 6.7],
    [0.04, 7.0],
    [0.45, 7.18],
    [1.05, 7.12],
  ];
  for (let i = 0; i + 1 < bow.length; i++) {
    const [p, q] = [bow[i], bow[i + 1]];
    const k = 0.085 / Math.hypot(q[0] - p[0], q[1] - p[1]);
    const o = [(q[1] - p[1]) * k, -(q[0] - p[0]) * k];
    sheet(
      out,
      'coping',
      South,
      d,
      [
        [p[0] + o[0], p[1] + o[1]],
        [q[0] + o[0], q[1] + o[1]],
        [q[0] - o[0], q[1] - o[1]],
        [p[0] - o[0], p[1] - o[1]],
      ].map(([u, y]) => [m + u, y]),
      C.mark,
    );
  }
  sheet(
    out,
    'coping',
    South,
    d,
    [
      [-1.04, 5.0],
      [-1.0, 4.96],
      [1.07, 7.08],
      [1.03, 7.12],
    ].map(([u, y]) => [m + u, y]),
    C.mark,
  );
}
/** Wall with three tall openings and a window box between the two north courts. */
function gardenWall(out, detail) {
  const [x0, x1] = [B, A];
  const u = (x) => x - x0;
  const opts = (x, w, h, y = 0) => ({ ring: door(u(x), w, h, y), color: C.white });
  const holes =
    detail > 0
      ? [opts(26.9, 2.3, 5.2), opts(31, 2.3, 5.2), opts(35, 2.3, 5.2), opts(39, 2.9, 2.2, 1.7)]
      : [];
  // Front looks to +z, into the court of the round hall.
  const { F } = wall(out, [x0, -B + IN / 2], [x1, -B + IN / 2], IN, detail, {
    front: C.red,
    back: C.white,
    holes,
    foot: -0.6,
    seed: 9,
  });
  if (detail < 2) return;
  const strip = (r) => fbox(out, 'coping', F, ...r, 0, 0.07, C.mark);
  for (const x of [26.9, 31, 35]) {
    const c = u(x);
    strip([c - 1.65, c - 1.52, 0, 6.35]);
    strip([c + 1.52, c + 1.65, 0, 6.35]);
    strip([c - 1.52, c + 1.52, 6.22, 6.35]);
    if (detail < 3) continue;
    strip([c - 0.32, c + 0.32, 7.32, 7.42]);
    strip([c - 0.32, c + 0.32, 6.78, 6.88]);
    strip([c - 0.32, c - 0.22, 6.88, 7.32]);
    strip([c + 0.22, c + 0.32, 6.88, 7.32]);
  }
  // Projecting frame of the window.
  const c = u(39);
  const [w, d] = [2.1, 2.6];
  const G = facade(at(F, c - w, d), [1, 0]);
  const ring = box4(0, 2 * w, -0.3, 4.9);
  const hole = [
    [0.62, 1.7],
    [3.58, 1.7],
    [3.58, 3.4],
    [3.1, 3.4],
    [3.1, 3.9],
    [1.1, 3.9],
    [1.1, 3.4],
    [0.62, 3.4],
  ];
  slab(out, 'plaster', G, -0.4, 0, ring, C.red, [hole], { back: true });
  for (const s of [-1, 1])
    fbox(
      out,
      'plaster',
      F,
      s > 0 ? c + w - 0.35 : c - w,
      s > 0 ? c + w : c - w + 0.35,
      -0.3,
      4.9,
      0,
      d - 0.4,
      C.red,
    );
  quad4(
    out,
    'plaster',
    F.P(c - w, 4.9, d - 0.4),
    F.P(c + w, 4.9, d - 0.4),
    F.P(c + w, 4.9, 0),
    F.P(c - w, 4.9, 0),
    C.cream,
  );
  quad4(
    out,
    'plaster',
    F.P(c - w, 4.7, 0),
    F.P(c + w, 4.7, 0),
    F.P(c + w, 4.7, d - 0.4),
    F.P(c - w, 4.7, d - 0.4),
    C.white,
  );
  for (const [u0, u1, y0, y1] of [
    [0, 0.13, 0, 4.9],
    [2 * w - 0.13, 2 * w, 0, 4.9],
    [0.13, 2 * w - 0.13, 4.77, 4.9],
  ])
    fbox(out, 'coping', G, u0, u1, y0, y1, 0, 0.05, C.mark);
}

/** Ninth square, turned sixteen degrees and set beyond the garden. */
const TURNED = [
  [50.4, 21.3],
  [41.3, 50.5],
  [69.9, 59.1],
  [78.9, 29.8],
];
function theatre(out, detail) {
  const q = TURNED;
  const inset = offset(q, -OUT);
  const yard = [
    [48.6, 41.4],
    [46.6, 48.6],
    [52.2, 50.3],
    [54.4, 43.1],
  ];
  plate(out, 'roof', inset, detail ? [yard] : [], ROOF, C.roof);
  if (detail) court(out, [-999, -999, -999, -999], { ring: yard }, detail, 97);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [q[i], q[(i + 1) % 4]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const holes =
      i === 0 && detail
        ? [{ ring: door(l * 0.53, 3, 3.1), closed: 0, fill: C.dark, color: C.cream }]
        : [];
    wall(out, a, b, OUT, detail, { holes, inside: 4.6, seed: 40 + i, back: C.cream });
  }
  if (detail < 1) return;
  // Raised roof over the hall.
  const hall = [
    [61.3, 42.5],
    [58.3, 54.3],
    [69.5, 57.3],
    [73.6, 45.9],
  ];
  walls(out, 'plaster', hall, ROOF - 0.05, ROOF + 1, C.cream);
  plate(out, 'roof', hall, [], ROOF + 1, C.roof);
  // Rooms behind the low corners.
  for (let i = 0; i < 4; i++) {
    const [p, a, n] = [inset[(i + 3) % 4], inset[i], inset[(i + 1) % 4]];
    const go = (x, y, s) => {
      const l = Math.hypot(y[0] - x[0], y[1] - x[1]);
      return [x[0] + ((y[0] - x[0]) * s) / l, x[1] + ((y[1] - x[1]) * s) / l];
    };
    run(
      out,
      'plaster',
      offset([go(a, p, 3), a, go(a, n, 3)], 0),
      [
        [-0.03, 4.6],
        [-0.03, ROOF + 0.3],
        [-0.23, ROOF + 0.3],
        [-0.23, ROOF],
      ],
      C.white,
    );
  }
}

/** Free-standing garden gate with nine white squares. */
function gate(out, detail) {
  const [x, z] = [31.1, 58];
  const y = 0.4;
  const F = facade([x, z + 0.45], [1, 0]);
  const ring = [
    [-4.1, -3],
    [-3.1, -3],
    [-3.1, y + 5.3],
    [-2.2, y + 5.3],
    [-2.2, y + 6.15],
    [2.2, y + 6.15],
    [2.2, y + 5.3],
    [3.1, y + 5.3],
    [3.1, -3],
    [4.1, -3],
    [4.1, y + 7.2],
    [1.15, y + 7.2],
    [1.15, y + 8.1],
    [-1.15, y + 8.1],
    [-1.15, y + 7.2],
    [-4.1, y + 7.2],
  ];
  if (detail === 0) {
    for (const s of [-1, 1])
      fbox(
        out,
        'coping',
        F,
        s > 0 ? 3.1 : -4.1,
        s > 0 ? 4.1 : -3.1,
        -2,
        y + 5.3,
        -0.9,
        0,
        C.coping,
      );
    fbox(out, 'coping', F, -4.1, 4.1, y + 5.3, y + 7.4, -0.9, 0, C.coping, { bottom: true });
    return;
  }
  slab(out, 'coping', F, -0.9, 0, ring, C.apron, [], { back: true });
  const R = facade([x, z - 0.45], [-1, 0]);
  for (const G of [F, R]) {
    if (detail > 1) {
      const t = 0.16;
      for (const [u0, u1, y0, y1] of [
        [-4.1, -4.1 + t, -3, y + 7.2 - t],
        [4.1 - t, 4.1, -3, y + 7.2 - t],
        [-3.1 - t, -3.1, -3, y + 5.3 + t],
        [3.1, 3.1 + t, -3, y + 5.3 + t],
        [-4.1, -1.15, y + 7.2 - t, y + 7.2],
        [1.15, 4.1, y + 7.2 - t, y + 7.2],
        [-1.15, 1.15, y + 8.1 - t, y + 8.1],
        [-1.15, -1.15 + t, y + 7.2, y + 8.1 - t],
        [1.15 - t, 1.15, y + 7.2, y + 8.1 - t],
        [-3.1, -2.2 - t, y + 5.3, y + 5.3 + t],
        [2.2 + t, 3.1, y + 5.3, y + 5.3 + t],
        [-2.2 - t, -2.2, y + 5.3, y + 6.15 + t],
        [2.2, 2.2 + t, y + 5.3, y + 6.15 + t],
        [-2.2, 2.2, y + 6.15, y + 6.15 + t],
      ])
        sheet(out, 'stone', G, 0.03, box4(u0, u1, y0, y1), C.stone);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          sheet(
            out,
            'coping',
            G,
            0.03,
            box4(-0.72 + i * 0.49, -0.26 + i * 0.49, y + 6.46 + j * 0.49, y + 6.92 + j * 0.49),
            C.mark,
          );
      sheet(out, 'stone', G, 0.06, arc(0, y + 7.18, 0.07, 0, 360, 6).slice(0, 6), C.stone);
    } else sheet(out, 'coping', G, 0.03, box4(-0.75, 0.75, y + 6.4, y + 7.95), C.mark);
  }
}

/** Walls between and around the squares. */
function enclosure(out, detail) {
  const e = detail > 0;
  const h = (u, w = 2.9, y = 2.7, more = {}) => ({ ring: door(u, w, y), color: C.cream, ...more });
  const shut = { closed: 0, fill: C.dark };
  const small = (l, seed) =>
    detail > 1
      ? [0.24, 0.5, 0.78].map((k, i) => ({
          ring:
            i === 1
              ? door(l * k, 1.9, 1.7, 1.2)
              : door(l * k, 0.8, 0.8, 4.6 + (i ? 0.8 : 0) * (scatter(seed, i) > 0.5 ? 1 : 0)),
          color: C.redDeep,
          closed: 0,
          fill: C.dark,
        }))
      : [];
  const L = [-A, -B, B, A];
  const run3 = (i, make, count = 3, from = 0) => {
    for (let k = from; k < count; k++) make(L[k], L[k + 1], k, i);
  };
  // Outside walls: south, west, north, east; seen from outside they run from left to right.
  run3(0, (a, b, k) =>
    wall(out, [-A, a], [-A, b], OUT, detail, {
      holes: small(b - a, k + 1),
      seed: 2 + k,
      back: k === 1 ? C.red : C.white,
    }),
  );
  const past = (v, k) => (k === 1 ? v + IN / 2 : v);
  run3(1, (a, b, k) =>
    wall(out, [b, -A], [a, -A], OUT, detail, { holes: small(b - a, k + 5), seed: 6 + k }),
  );
  run3(
    2,
    (a, b, k) =>
      wall(out, [A, past(b, k)], [A, a], OUT, detail, { holes: small(b - a, k + 9), seed: 10 + k }),
    2,
  );
  run3(
    3,
    (a, b, k) =>
      wall(out, [a, A], [past(b, k), A], OUT, detail, {
        holes: small(b - a, k + 13),
        seed: 14 + k,
      }),
    2,
  );
  // Walls round the central court, stone toward the court.
  const s = B - IN / 2;
  const mid = (a, b, back, holes, seed) =>
    wall(out, a, b, IN, detail, { back, holes: e ? holes : [], foot: -0.6, seed });
  mid([-B, -s], [B, -s], C.white, [h(B, 2.9, 2.7, shut)], 20);
  mid([-s, B], [-s, -B], C.red, [h(B)], 21);
  mid([B, s], [-B, s], C.cream, [h(B, 2.9, 2.7, shut)], 22);
  mid([s, -B], [s, B], C.white, [h(B, 2.9, 2.7, shut)], 23);
  // Garden sides of the north and east squares.
  const south = wall(out, [B, B + IN / 2], [A, B + IN / 2], IN, detail, {
    holes: e ? [{ ring: door(31 - B, 3.4, 3.35), color: C.frame, closed: 1, fill: C.dark }] : [],
    seed: 24,
  });
  portal(out, south.F, 31 - B, detail);
  wall(out, [B + IN / 2, A], [B + IN / 2, B], IN, detail, {
    holes: e ? [h(15.5, 2.6, 2.7, shut)] : [],
    seed: 25,
    back: C.cream,
  });
  // Plain walls between the other squares.
  const inner = (a, b, front, back, holes, seed) =>
    wall(out, a, b, IN, detail, { front, back, holes: e ? holes : [], foot: -0.6, seed });
  inner([-s, -B], [-s, -A], C.white, C.white, [], 30);
  inner([s, -A], [s, -B], C.white, C.white, [], 31);
  inner([-s, A], [-s, B], C.cream, C.cream, [h(A - 31.4, 3.2, 3)], 32);
  inner([-A, -s], [-B, -s], C.red, C.white, [h(A - 31.45, 2.6, 2.7, shut)], 33);
  inner([-B, s], [-A, s], C.red, C.cream, [h(31.45 - B, 2.6, 2.7)], 34);
}

/** One paved floor under all squares, under the openings and between the walls. */
function floors(out) {
  const b = B + IN / 2;
  plate(
    out,
    'floor',
    [
      [-A, -A],
      [A, -A],
      [A, b],
      [b, b],
      [b, A],
      [-A, A],
    ],
    [box(IN / 2 - B, B - IN / 2, IN / 2 - B, B - IN / 2)],
    -0.05,
    C.paving,
  );
  plate(out, 'floor', TURNED, [], -0.05, C.paving);
}

function build(out, detail) {
  floors(out);
  for (const [i, s] of squares(detail).entries()) square(out, s, detail, i + 1);
  waveCourt(out, detail);
  middle(out, detail);
  enclosure(out, detail);
  gardenWall(out, detail);
  tower(out, detail);
  stair(out, detail);
  dome(out, detail);
  signs(out, detail);
  theatre(out, detail);
  gate(out, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildMaster = (out) => build(out, 3);
