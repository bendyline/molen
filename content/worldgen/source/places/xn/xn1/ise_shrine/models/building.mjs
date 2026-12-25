/**
 * Ise Shrine's Naiku, the main sanctuary (Kotai Jingu) as rebuilt in 2013 on the western of its two lots:
 * the thatched main hall on its posts, with ten billets and crossed finials over the ridge, the two
 * treasure halls behind it, the thatched gates on the way in, the four fences round them, the torii at the
 * head of the stone stairs, and the empty eastern lot of white pebbles where the next one will stand.
 *
 * Frame (footprint.json): the main hall stands at the origin and faces south, +Z; Y = 0 is the inner
 * court. The court falls 1.5 m from z = 37 to the outer fence, and the stairs go down from there. The public
 * never enters; plan and heights come from OpenStreetMap, a published plan, a measured drawing of the hall
 * and photographs over the fences. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { box, flat, frame, lathe, patch, pick, post, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  thatch: { slot: 'roof', graph: 'thatch', roughness: 0.98 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.9 },
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.3 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  rock: { slot: 'foundation', graph: 'stone_drywall', roughness: 0.96 },
};

const THATCH = rgb('83776a'),
  CUT = rgb('5d5046'),
  WARM = rgb('b98550'),
  WALL = rgb('a8713f'),
  POSTS = rgb('8a7159'),
  GREY = rgb('8f8a82'),
  PALE = rgb('b5a68e'),
  CEDAR = rgb('a89a86'),
  GILT = rgb('d6a93f'),
  WHITE = rgb('e6e3db'),
  PEBBLE = rgb('b9b7b0'),
  ROCK = rgb('8b877c'),
  STEP = rgb('a5a298');

const BREAK = 37,
  SOUTH = 91.4,
  FALL = 1.5,
  FOOT = -4.7; // of the stairs
/** The height of the court at z. */
const floor = (z) => (z <= BREAK ? 0 : z >= SOUTH ? -FALL : (-FALL * (z - BREAK)) / (SOUTH - BREAK));

/** A box between two heights given at its south and north, for things on the falling court. */
const at = (x, z, dir) => frame(x, z, floor(z), dir);

/**
 * A hall in the shinmei manner: straight thatched gables with the ridge along local X, a free-standing post
 * under each end of the ridge, billets across it and the barge boards crossing over it.
 * L, D: the roof's length and depth; l, d: the walls'; deck: the floor's height.
 */
function hall(out, f, o, detail) {
  const { L, D, l, d, yE, yR, thick = 0.62, billets = 0, chigi = true, deck = 0, over = 1.1, walls = true, rail = false, stairs = 0, doors = 0 } = o;
  const h = L / 2,
    w = D / 2,
    bulge = 0.07 * (yR - yE);
  // The thatch, a touch hollow at the eave and full in the middle.
  const top = detail > 1 ? [[0, yR], [w * 0.5, (yR + yE) / 2 + bulge], [w * 0.93, yE + (yR - yE) * 0.09], [w, yE - 0.12]] : [[0, yR], [w, yE]];
  const wIn = w - 0.42,
    low = [[wIn, yE - thick], [0, yR - thick * 1.25]];
  for (const s of [1, -1]) {
    for (let i = 0; i + 1 < top.length; i++) {
      const [a, b] = [top[i], top[i + 1]];
      quad(out, 'thatch', f, [-s * h, b[1], s * b[0]], [s * h, b[1], s * b[0]], [s * h, a[1], s * a[0]], [-s * h, a[1], s * a[0]], THATCH);
    }
    const e = top.at(-1);
    quad(out, 'thatch', f, [-s * h, low[0][1], s * low[0][0]], [s * h, low[0][1], s * low[0][0]], [s * h, e[1], s * e[0]], [-s * h, e[1], s * e[0]], CUT);
    if (detail) quad(out, detail > 1 ? 'wood' : 'thatch', f, [-s * h, low[1][1], 0], [s * h, low[1][1], 0], [s * h, low[0][1], s * low[0][0]], [-s * h, low[0][1], s * low[0][0]], detail > 1 ? WARM : CUT);
    // The cut end of the thatch.
    for (const x of [h, -h])
      for (let i = 0; i + 1 < top.length; i++) {
        const k = (z) => low[1][1] + ((low[0][1] - low[1][1]) * Math.min(z, wIn)) / wIn;
        const [a, b] = [top[i], top[i + 1]];
        const q = [[x, k(a[0]), s * Math.min(a[0], wIn)], [x, k(b[0]), s * Math.min(b[0], wIn)], [x, b[1], s * b[0]], [x, a[1], s * a[0]]];
        if (x * s > 0) q.reverse();
        patch(out, 'thatch', f, ...q, CUT);
      }
    if (detail > 1)
      for (const x of [h - 0.3, 0.3 - h]) {
        // Barge boards under the thatch.
        const u = [x, low[1][1] + 0.05, 0],
          v = [x, low[0][1] + 0.05, s * (wIn - 0.1)];
        for (const [dx, k] of [[0.14, 1], [-0.14, -1]]) {
          const q = [[x + dx, v[1] - 0.42, v[2]], [x + dx, u[1] - 0.5, 0], [x + dx, u[1], 0], [x + dx, v[1], v[2]]];
          if (k * s < 0) q.reverse();
          quad(out, 'wood', f, ...q, WARM);
        }
        const q = [[x - 0.14, v[1] - 0.42, v[2]], [x + 0.14, v[1] - 0.42, v[2]], [x + 0.14, u[1] - 0.5, 0], [x - 0.14, u[1] - 0.5, 0]];
        if (s > 0) q.reverse();
        quad(out, 'wood', f, ...q, WARM);
        if (detail === 3)
          for (let i = 0; i < 4; i++) {
            const t = 0.1 + i * 0.055,
              z = s * wIn * t * 1.5,
              y = low[1][1] - (low[1][1] - low[0][1]) * t * 1.5 - 0.62;
            const g = Math.sign(x);
            box(out, 'gold', f, [Math.min(x + g * 0.1, x + g * 0.85), y - 0.07, z - 0.07], [Math.max(x + g * 0.1, x + g * 0.85), y + 0.07, z + 0.07], GILT, { bottom: true });
          }
      }
  }
  // The ridge: boards, a long beam, the billets.
  box(out, 'wood', f, [-h - 0.1, yR - 0.35, -0.62], [h + 0.1, yR + 0.22, 0.62], detail > 1 ? CEDAR : GREY, { bottom: detail > 1 });
  const beam = h + over;
  if (detail > 1) box(out, 'wood', f, [-beam, yR + 0.2, -0.42], [beam, yR + 0.46, 0.42], PALE, { bottom: true });
  if (detail === 3) for (const x of [-beam, beam]) box(out, 'gold', f, [Math.min(x, x - Math.sign(x) * 0.3) - 0.03, yR + 0.17, -0.46], [Math.max(x, x - Math.sign(x) * 0.3) + 0.03, yR + 0.49, 0.46], GILT, { bottom: true });
  const r = o.r ?? 0.32,
    reach = o.reach ?? 1.3;
  const n = detail ? billets : 0;
  for (let i = 0; i < n; i++) {
    const x = (i - (billets - 1) / 2) * (o.gap ?? 1.38);
    log(out, f, x, yR + 0.42 + r, reach, r, detail);
  }
  if (!detail && billets) box(out, 'wood', f, [(-billets / 2) * (o.gap ?? 1.38), yR + 0.2, -reach], [(billets / 2) * (o.gap ?? 1.38), yR + 0.9, reach], PALE, { bottom: true });
  // The crossed finials.
  if (chigi) {
    const X = h - 0.95,
      up = o.rise ?? 2.5;
    for (const x of [X, -X])
      for (const s of [1, -1]) {
        const a = [x + s * 0.1, yR - 0.1, -s * 0.12],
          b = [x + s * 0.1, yR + up, s * (up + 0.5)];
        plank(out, f, a, b, 0.16, 0.44, CEDAR, detail);
        if (detail === 3) {
          const m = (t) => [a[0], a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          plank(out, f, m(0.93), [b[0], b[1] + 0.02, b[2]], 0.2, 0.5, GILT, detail, 'gold');
          for (const t of [0.42, 0.58, 0.74]) plank(out, f, m(t), m(t + 0.06), 0.2, 0.18, GILT, detail, 'gold');
        }
      }
  }
  // Walls between round posts.
  const x0 = l / 2,
    z0 = d / 2,
    head = yR - thick * 1.25 - ((yR - thick * 1.25 - (yE - thick)) * z0) / wIn; // where the roof's underside meets the wall
  if (walls) {
    const S = [side(f, [-x0, z0], [x0, z0]), side(f, [x0, z0], [x0, -z0]), side(f, [x0, -z0], [-x0, -z0]), side(f, [-x0, -z0], [-x0, z0])];
    S.forEach((s, k) => {
      if (k % 2 === 0) flat(out, 'wood', s, 0, l, deck ? deck - 0.1 : -0.6, head + 0.25, 0, WALL);
      else {
        flat(out, 'wood', s, 0, d, deck ? deck - 0.1 : -0.6, head, 0, WALL);
        tri(out, 'wood', f.p(...s.q(0, head, 0)), f.p(...s.q(d, head, 0)), f.p(...s.q(d / 2, yR - thick * 1.2, 0)), WALL);
        if (detail > 1) slab(out, 'wood', s, -0.2, d + 0.2, head - 0.3, head + 0.12, 0.02, 0.2, WARM);
      }
      if (detail === 3) for (let y = (deck || 0) + 0.45; y < head - 0.4; y += 0.55) flat(out, 'wood', s, 0.3, s.length - 0.3, y, y + 0.05, 0.04, POSTS);
    });
    if (doors && detail > 1) {
      flat(out, 'wood', S[0], x0 - doors / 2, x0 + doors / 2, deck, head - 0.5, 0.07, WARM);
      if (detail === 3) {
        flat(out, 'gold', S[0], x0 - 0.09, x0 + 0.09, deck + 0.9, deck + 1.4, 0.12, GILT);
        for (const u of [x0 - doors / 2 - 0.12, x0 + doors / 2 - 0.12]) slab(out, 'wood', S[0], u, u + 0.24, deck, head - 0.3, 0, 0.16, POSTS);
      }
    }
  }
  const sides = pick(detail, 4, 4, 8, 12);
  if (detail) {
    const R = o.post ?? 0.32,
      nx = o.nx ?? 3;
    for (let i = 0; i <= nx; i++)
      for (const z of walls ? [z0, -z0] : [z0, 0, -z0]) {
        if (detail === 1 && i % nx) continue;
        if (!walls && z === 0 && i % nx) continue;
        post(out, 'wood', f, -x0 + (l * i) / nx, z, -0.7, z ? head + 0.1 : yR - 1, R, sides, POSTS);
      }
    if (walls) for (const s of [1, -1]) {
      post(out, 'wood', f, s * x0, 0, -0.7, yR - 1, R, sides, POSTS);
      post(out, 'wood', f, s * (x0 + (o.out ?? 1.05)), 0, -0.7, yR - thick * 1.3 - 0.05, R * 1.12, sides, POSTS);
    }
  }
  if (!deck) return;
  // The raised floor, its posts and its railing.
  const e = o.edge ?? 1.6,
    X = x0 + e,
    Z = z0 + e;
  box(out, 'wood', f, [-X, deck - 0.36, -Z], [X, deck, Z], CEDAR, { bottom: true });
  if (detail === 1 || !detail) {
    box(out, 'wood', f, [-x0, -0.7, -z0], [x0, deck - 0.3, z0], POSTS, { top: false });
    return;
  }
  const nx = Math.round((2 * X) / 2.6),
    nz = Math.round((2 * Z) / 2.6);
  for (let i = 0; i <= nx; i++)
    for (let j = 0; j <= nz; j++) {
      if (i % nx && j % nz) continue;
      post(out, 'wood', f, -X + 0.25 + ((2 * X - 0.5) * i) / nx, -Z + 0.25 + ((2 * Z - 0.5) * j) / nz, -0.7, deck - 0.3, 0.17, detail === 3 ? 8 : 5, POSTS);
    }
  box(out, 'wood', f, [-x0 + 0.3, -0.7, -z0 + 0.3], [x0 - 0.3, deck - 0.3, z0 - 0.3], POSTS, { top: false });
  const gap = stairs / 2;
  if (rail) {
    const run = (a, b) => {
      const S = side(f, a, b);
      for (const y of [0.32, 0.72]) slab(out, 'wood', S, 0, S.length, deck + y, deck + y + 0.15, -0.09, 0.09, PALE);
      const m = Math.max(1, Math.round(S.length / 2));
      for (let i = 0; i <= m; i++) {
        const u = (S.length * i) / m;
        slab(out, 'wood', S, u - 0.1, u + 0.1, deck, deck + 0.86, -0.1, 0.1, PALE, { bottom: false });
        if (detail === 3) {
          const p = S.q(u, 0, 0);
          const [px, pz] = f.xz(p[0], p[2]);
          lathe(out, 'gold', [px, pz], [[f.y + deck + 0.84, 0.13, 0.13], [f.y + deck + 0.98, 0.17, 0.17], [f.y + deck + 1.16, 0, 0]], 6, GILT);
        }
      }
    };
    const a = X - 0.12,
      b = Z - 0.12;
    run([gap, b], [a, b]);
    run([a, b], [a, -b]);
    run([a, -b], [-a, -b]);
    run([-a, -b], [-a, b]);
    run([-a, b], [-gap, b]);
  }
  if (stairs) {
    const m = detail === 3 ? 10 : 5,
      depth = o.run ?? 3.4;
    for (let i = 0; i < m; i++) box(out, 'wood', f, [-gap, -0.7, Z - 0.05 + (depth * i) / m], [gap, deck - (deck * (i + 1)) / (m + 1), Z + (depth * (i + 1)) / m], CEDAR);
    for (const s of [-1, 1]) {
      const p = [s * (gap + 0.12), 0, 0];
      const a = [p[0], deck + 0.75, Z],
        b = [p[0], 0.95, Z + depth];
      plank(out, f, a, b, 0.16, 0.18, PALE, detail);
      plank(out, f, [a[0], a[1] - 0.45, a[2]], [b[0], b[1] - 0.45, b[2]], 0.12, 0.3, PALE, detail);
      box(out, 'wood', f, [p[0] - 0.19, -0.7, Z + depth - 0.19], [p[0] + 0.19, 1.25, Z + depth + 0.19], CEDAR);
      if (detail === 3) lathe(out, 'gold', f.xz(p[0], Z + depth), [[f.y + 1.2, 0.24, 0.24], [f.y + 1.45, 0.24, 0.24], [f.y + 1.62, 0.16, 0.16], [f.y + 1.78, 0.2, 0.2], [f.y + 2, 0, 0]], 8, GILT);
    }
  }
}

/** A billet lying across the ridge, gilt at both ends. */
function log(out, f, x, y, reach, r, detail) {
  if (detail < 3) {
    const n = 4;
    const p = Array.from({ length: n }, (_, i) => [Math.cos((i * 2 * Math.PI) / n) * r * 1.1, Math.sin((i * 2 * Math.PI) / n) * r * 1.1]);
    for (let i = 0; i < n; i++) {
      const [a, b] = [p[i], p[(i + 1) % n]];
      quad(out, 'wood', f, [x + a[0], y + a[1], reach], [x + a[0], y + a[1], -reach], [x + b[0], y + b[1], -reach], [x + b[0], y + b[1], reach], PALE);
    }
    for (const s of [1, -1]) quad(out, detail > 1 ? 'gold' : 'wood', f, ...(s > 0 ? p : p.slice().reverse()).map(([u, v]) => [x + u, y + v, s * reach]), detail > 1 ? GILT : PALE);
    return;
  }
  const n = 10;
  const ring = (z, k) => Array.from({ length: n }, (_, i) => [x + Math.cos((i * 2 * Math.PI) / n) * r * k, y + Math.sin((i * 2 * Math.PI) / n) * r * k, z]);
  const Z = [[-reach, 0.9], [-reach + 0.16, 0.95], [0, 1.02], [reach - 0.16, 0.95], [reach, 0.9]];
  for (let j = 0; j + 1 < Z.length; j++) {
    const a = ring(...Z[j]),
      b = ring(...Z[j + 1]),
      end = j === 0 || j === Z.length - 2;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      quad(out, end ? 'gold' : 'wood', f, b[i], a[i], a[k], b[k], end ? GILT : CEDAR);
    }
  }
  for (const s of [1, -1]) {
    const c = ring(s * reach, 0.9);
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      const t = [[x, y, s * reach], c[i], c[k]];
      if (s < 0) t.reverse();
      tri(out, 'gold', ...t.map((q) => f.p(...q)), GILT);
    }
  }
}

/** A plank from a to b in a frame, `w` thick along X and `h` deep in its own slope (a and b share X). */
function plank(out, f, a, b, w, h, color, detail, slot = 'wood') {
  const L = Math.hypot(b[1] - a[1], b[2] - a[2]),
    n = [(-(b[2] - a[2]) / L) * (h / 2), ((b[1] - a[1]) / L) * (h / 2)];
  const q = (p, s, k) => [p[0] + (s * w) / 2, p[1] + k * n[0], p[2] + k * n[1]];
  const face = (p, q1, q2, q3) => quad(out, slot, f, p, q1, q2, q3, color);
  face(q(a, 1, -1), q(a, 1, 1), q(b, 1, 1), q(b, 1, -1));
  face(q(b, -1, -1), q(b, -1, 1), q(a, -1, 1), q(a, -1, -1));
  face(q(a, 1, 1), q(a, -1, 1), q(b, -1, 1), q(b, 1, 1));
  face(q(a, -1, -1), q(a, 1, -1), q(b, 1, -1), q(b, -1, -1));
  face(q(b, 1, -1), q(b, 1, 1), q(b, -1, 1), q(b, -1, -1));
}

// ---------------------------------------------------------------------------------- fences and torii

const G = frame(0, 0, 0);
/** A stretch of fence from a to b, standing on the court; kind: board, plank or rail. */
function fence(out, a, b, kind, h, detail) {
  const cut = a[1] < BREAK && b[1] > BREAK ? BREAK : b[1] < BREAK && a[1] > BREAK ? BREAK : null;
  if (cut !== null) {
    const m = [a[0] + ((b[0] - a[0]) * (cut - a[1])) / (b[1] - a[1]), cut];
    fence(out, a, m, kind, h, detail);
    fence(out, m, b, kind, h, detail);
    return;
  }
  const S = side(G, a, b),
    L = S.length,
    y = (u) => floor(a[1] + ((b[1] - a[1]) * u) / L);
  const sheet = (u0, u1, y0, y1, d, k, slot, c) => {
    const q = [S.q(u0, y(u0) + y0, d), S.q(u1, y(u1) + y0, d), S.q(u1, y(u1) + y1, d), S.q(u0, y(u0) + y1, d)];
    if (k < 0) q.reverse();
    quad(out, slot, G, ...q, c);
  };
  const bar = (a0, a1, y0, y1, d, c) => {
    const u0 = a0 - d,
      u1 = a1 + d;
    if (detail) {
      quad(out, 'wood', G, S.q(u1, y(u1) + y0, d), S.q(u1, y(u1) + y0, -d), S.q(u1, y(u1) + y1, -d), S.q(u1, y(u1) + y1, d), c);
      quad(out, 'wood', G, S.q(u0, y(u0) + y0, -d), S.q(u0, y(u0) + y0, d), S.q(u0, y(u0) + y1, d), S.q(u0, y(u0) + y1, -d), c);
    }
    sheet(u0, u1, y0, y1, d, 1, 'wood', c);
    sheet(u0, u1, y0, y1, -d, -1, 'wood', c);
    quad(out, 'wood', G, S.q(u0, y(u0) + y1, d), S.q(u1, y(u1) + y1, d), S.q(u1, y(u1) + y1, -d), S.q(u0, y(u0) + y1, -d), c);
    if (y0 > 0) quad(out, 'wood', G, S.q(u0, y(u0) + y0, -d), S.q(u1, y(u1) + y0, -d), S.q(u1, y(u1) + y0, d), S.q(u0, y(u0) + y0, d), c);
  };
  const C = kind === 'board' ? GREY : kind === 'plank' ? CEDAR : PALE;
  if (kind !== 'rail') {
    bar(0, L, -0.3, h, 0.09, C);
    if (detail) bar(0, L, h - (detail > 1 ? 0.02 : 0.1), h + 0.16, 0.24, kind === 'board' ? CEDAR : PALE);
    if (detail < 2) return;
    const step = kind === 'board' ? (detail === 3 ? 1.9 : 3.8) : detail === 3 ? 2.2 : 4.4,
      n = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= n; i++) {
      const u = (L * i) / n;
      for (const k of [1, -1]) {
        sheet(u - 0.13, u + 0.13, -0.3, h, k * 0.22, k, 'wood', POSTS);
        if (detail === 3) for (const e of [-0.13, 0.13]) {
          const q = [S.q(u + e, y(u) - 0.3, k * 0.22), S.q(u + e, y(u) - 0.3, k * 0.09), S.q(u + e, y(u) + h, k * 0.09), S.q(u + e, y(u) + h, k * 0.22)];
          if (e * k < 0) q.reverse();
          quad(out, 'wood', G, ...q, POSTS);
        }
      }
    }
    if (detail === 3) for (const k of [1, -1]) for (const v of kind === 'board' ? [0.34, 0.67] : [0.2, 0.8]) sheet(0, L, h * v - 0.05, h * v + 0.05, k * 0.14, k, 'wood', POSTS);
    return;
  }
  if (detail < 2) return bar(0, L, detail ? 0.9 : 0.4, 1.5, 0.12, C);
  for (const v of detail === 3 ? [0.55, 1.3] : [1.1]) bar(0, L, v, v + 0.24, 0.08, C);
  const n = Math.max(1, Math.round(L / (detail === 3 ? 1.5 : 3)));
  for (let i = 0; i <= n; i++) {
    const u = (L * i) / n;
    slab(out, 'wood', S, u - 0.17, u + 0.17, y(u) - 0.3, y(u) + (i % 2 ? h * 0.8 : h), -0.17, 0.17, CEDAR, { bottom: false });
  }
}
/** An Ise torii: round posts, a five-sided lintel laid straight on them, a tie beam between. */
function torii(out, x, z, half, h, detail, dir = [0, 1]) {
  const f = at(x, z, dir),
    n = pick(detail, 4, 4, 8, 12),
    r = half * 0.075;
  for (const s of [-1, 1]) post(out, 'wood', f, s * half * 0.72, 0, -0.5, h - 0.4, r, n, PALE);
  box(out, 'wood', f, [-half, h - 0.5, -r * 1.05], [half, h, r * 1.05], PALE, { bottom: true });
  if (detail) box(out, 'wood', f, [-half * 0.72, h * 0.72, -r * 0.5], [half * 0.72, h * 0.72 + 0.34, r * 0.5], PALE, { bottom: true });
}

function fences(out, detail) {
  const ring = (x0, x1, z0, z1, kind, h, south, north) => {
    // South and north sides open where the gate stands.
    fence(out, [x0, z1], [south[0], z1], kind, h, detail);
    fence(out, [south[1], z1], [x1, z1], kind, h, detail);
    fence(out, [x1, z1], [x1, z0], kind, h, detail);
    fence(out, [x1, z0], [north[1], z0], kind, h, detail);
    fence(out, [north[0], z0], [x0, z0], kind, h, detail);
    fence(out, [x0, z0], [x0, z1], kind, h, detail);
  };
  ring(-25.4, 28, -43.8, SOUTH, 'board', 2.7, [-5.2, 3], [-5.4, 1.3]);
  if (detail) ring(-23.4, 24.2, -34.9, 71.2, 'rail', 2, [-2.7, 6], [-5.2, 1.1]);
  if (detail) ring(-21.3, 21.1, -28.6, 36.7, 'plank', 2.3, [-4, 4.8], [-5.2, 1.1]);
  ring(-19.3, 18.7, -24.2, 27.1, 'plank', 2.5, [-3.4, 3.9], [-5.2, 1.1]);
  // The small court between the two inner gates.
  if (detail > 1) for (const x of [-10.4, 10.4]) fence(out, [x, 27.3], [x, 36.5], 'plank', 2.2, detail);
  torii(out, -1.1, SOUTH, 4.9, 5.6, detail);
  torii(out, 0.2, 50.7, 4.8, 5.4, detail);
  if (detail) {
    torii(out, -2.1, -43.8, 3.4, 4.2, detail);
    for (const x of [-25.4, 28]) torii(out, x, 45, 3, 4.2, detail, [1, 0]);
  }
}

// ---------------------------------------------------------------------------------- the ground

/** A court of pebbles over a wall of boulders; z0..z1 follows the fall of the ground. */
function court(out, x0, x1, z0, z1, detail, { rock = true } = {}) {
  const row = [z0, BREAK, z1];
  for (let i = 0; i + 1 < row.length; i++) {
    const [a, b] = [row[i], row[i + 1]];
    quad(out, 'gravel', G, [x0, floor(b), b], [x1, floor(b), b], [x1, floor(a), a], [x0, floor(a), a], PEBBLE);
    if (!rock) continue;
    const t = detail > 1 ? 0.9 : 0.5,
      base = -3.4;
    quad(out, 'rock', G, [x1 + t, base, b], [x1 + t, base, a], [x1, floor(a), a], [x1, floor(b), b], ROCK);
    quad(out, 'rock', G, [x0 - t, base, a], [x0 - t, base, b], [x0, floor(b), b], [x0, floor(a), a], ROCK);
  }
  if (!rock) return;
  const t = detail > 1 ? 0.9 : 0.5;
  quad(out, 'rock', G, [x0 - t, -5.4, z1 + t], [x1 + t, -5.4, z1 + t], [x1, floor(z1), z1], [x0, floor(z1), z1], ROCK);
  quad(out, 'rock', G, [x1 + t, -3.4, z0 - t], [x0 - t, -3.4, z0 - t], [x0, 0, z0], [x1, 0, z0], ROCK);
  // The corners, closed.
  for (const [x, sx] of [[x0, -1], [x1, 1]]) {
    const a = [x, floor(z1), z1],
      p = [x + sx * t, -5.4, z1],
      q = [x + sx * t, -5.4, z1 + t];
if (sx > 0) tri(out, 'rock', q, p, a, ROCK);
    else tri(out, 'rock', p, q, a, ROCK);
    const c = [x, 0, z0],
      d = [x + sx * t, -3.4, z0],
      e = [x + sx * t, -3.4, z0 - t];
    if (sx > 0) tri(out, 'rock', d, e, c, ROCK);
    else tri(out, 'rock', e, d, c, ROCK);
  }
}
/** White pebbles laid over the grey. */
function white(out, x0, x1, z0, z1, detail) {
  if (z0 < BREAK && z1 > BREAK) {
    white(out, x0, x1, z0, BREAK, detail);
    white(out, x0, x1, BREAK, z1, detail);
    return;
  }
  const u = 0.12;
  quad(out, 'gravel', G, [x0, floor(z1) + u, z1], [x1, floor(z1) + u, z1], [x1, floor(z0) + u, z0], [x0, floor(z0) + u, z0], WHITE);
}
/** Broad stone stairs between boulder walls, down from the outer torii. */
function steps(out, x, half, z0, z1, detail) {
  const n = pick(detail, 1, 1, 10, 20),
    y0 = -FALL,
    dy = (FOOT - y0) / n,
    dz = (z1 - z0) / n;
  if (n === 1) quad(out, 'rock', G, [x - half, FOOT, z1], [x + half, FOOT, z1], [x + half, y0, z0], [x - half, y0, z0], STEP);
  else
    for (let i = 0; i < n; i++) {
      const y = y0 + dy * i,
        z = z0 + dz * i;
      quad(out, 'rock', G, [x - half, y, z + dz], [x + half, y, z + dz], [x + half, y, z], [x - half, y, z], STEP);
      quad(out, 'rock', G, [x - half, y + dy, z + dz], [x + half, y + dy, z + dz], [x + half, y, z + dz], [x - half, y, z + dz], ROCK);
    }
  for (const s of [-1, 1]) {
    const a = x + s * half,
      b = x + s * (half + 1.4);
    const [l, r] = s > 0 ? [a, b] : [b, a];
    const top = (z) => y0 + 0.5 + ((FOOT + 0.5 - y0) * (z - z0)) / (z1 - z0);
    quad(out, 'rock', G, [l, top(z1), z1], [r, top(z1), z1], [r, top(z0), z0], [l, top(z0), z0], ROCK);
    quad(out, 'rock', G, [r, FOOT - 1, z1], [r, FOOT - 1, z0], [r, top(z0), z0], [r, top(z1), z1], ROCK);
    quad(out, 'rock', G, [l, FOOT - 1, z0], [l, FOOT - 1, z1], [l, top(z1), z1], [l, top(z0), z0], ROCK);
    quad(out, 'rock', G, [l, FOOT - 1, z1], [r, FOOT - 1, z1], [r, top(z1), z1], [l, top(z1), z1], ROCK);
  }
}

const NEXT = [32, 82.6, -42.7, 86.2]; // the empty lot
function ground(out, detail) {
  court(out, -26.3, 28.9, -44.7, 92.3, detail);
  white(out, -21.3, 21.1, -28.6, 36.7, detail);
  white(out, -2.2, 3.2, 36.7, 66.6, detail);
  court(out, NEXT[0], NEXT[1], NEXT[2], NEXT[3], detail);
  white(out, 41.5, 73.5, -28.6, 46, detail);
  white(out, 54.8, 59.4, 46, 72, detail);
  steps(out, -1.2, 4.2, 92.3, 104.1, detail);
  steps(out, 62.7, 4.2, 92.3, 104.1, detail);
  // A landing carries the second stairs' head to the empty lot.
  quad(out, 'gravel', G, [57.1, -FALL, 92.4], [68.3, -FALL, 92.4], [68.3, floor(86.2), 86.1], [57.1, floor(86.2), 86.1], PEBBLE);
  for (const [x, s] of [[57.1, -1], [68.3, 1]]) {
    const q = [[x, -5, 92.4], [x, -5, 86], [x, floor(86.2), 86.1], [x, -FALL, 92.4]];
    if (s < 0) q.reverse();
    quad(out, 'rock', G, ...q, ROCK);
  }
  for (const [a, b] of [[57.1, 57.2], [68.2, 68.3]]) quad(out, 'rock', G, [a, -5, 92.4], [b, -5, 92.4], [b, -FALL, 92.4], [a, -FALL, 92.4], ROCK);
}

// ---------------------------------------------------------------------------------- the halls

function halls(out, detail) {
  hall(out, frame(0, 0, 0), { L: 16.7, D: 12, l: 12.2, d: 5.6, yE: 5.35, yR: 10.15, billets: 10, deck: 2.35, rail: true, stairs: 4.6, doors: 2.6, over: 1.8, edge: 1.75, r: 0.34 }, detail);
  for (const x of [-11.5, 11.4]) hall(out, frame(x, -16, 0), { L: 10.8, D: 8.7, l: 7, d: 4.2, yE: 3.7, yR: 7.1, thick: 0.5, billets: 6, deck: 1.35, edge: 0.75, gap: 1.3, r: 0.28, reach: 1.05, rise: 1.9, post: 0.26, out: 0.85, over: 1.2 }, detail);
  const gate = (x, z, L, D, yE, yR, o) => hall(out, at(x, z), { L, D, l: L - 3.4, d: D - 3.6, yE, yR, walls: false, thick: 0.45, rise: 1.6, r: 0.25, reach: 0.9, gap: 1.25, over: 0.9, post: 0.24, nx: 2, ...o }, detail);
  gate(0.3, 28.8, 10.1, 7.7, 3.4, 6.3, { billets: 6 });
  gate(0.4, 39, 12.6, 9.4, 3.6, 7.2, { billets: 6 });
  gate(1.7, 71.2, 11.6, 9.1, 3.5, 7, { billets: 6 });
  if (detail) {
    for (const z of [-24.2, -28.6, -34.9]) gate(-2.1, z, 7, 3.3, 3, 4.3, { chigi: false, d: 1.4, l: 4.4 });
    hall(out, at(16.2, 61), { L: 15, D: 12.3, l: 11.6, d: 8, yE: 3.5, yR: 8.2, chigi: false, walls: false, thick: 0.5, nx: 4, over: 0.4 }, detail);
    // The two guardhouses, boarded and shingled.
    for (const [x, z, L, D] of [[9.5, -40.4, 8.6, 5.6], [-15.4, 81.6, 9, 6]]) {
      const f = at(x, z);
      box(out, 'wood', f, [-L / 2 + 0.7, -0.6, -D / 2 + 0.8], [L / 2 - 0.7, 3, D / 2 - 0.8], WALL, { top: false });
      hall(out, f, { L, D, l: L - 1.4, d: D - 1.6, yE: 2.9, yR: 4.6, chigi: false, thick: 0.3, over: 0.1, post: 0.14, out: -0.3 }, Math.min(detail, 2));
    }
  }
  // Over the buried post of the empty lot: a boarded hut.
  const k = frame(56.7, 0, 0);
  hall(out, k, { L: 3.4, D: 3, l: 2, d: 1.8, yE: 1.6, yR: 2.5, chigi: false, thick: 0.2, over: 0, post: 0.12, out: 0.2 }, Math.min(detail, 1));
}

function build(out, detail) {
  halls(out, detail);
  fences(out, detail);
  ground(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['rock', 'gravel', 'thatch', 'wood', 'gold'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
