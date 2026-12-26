/** Twelve lattice truss spans on tapered twin piers. Model Y = 0 is the drawn level of the Niger. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.15 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92, metallic: 0 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
};
const tint = (hex) =>
  [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const grey = tint('9a9fa1');
const shade = tint('7e8386');
const deep = tint('6a6e70');
const pale = tint('b9ab93');
const stained = tint('857965');
const asphalt = tint('5b5a59');
const path = tint('9b958a');
const white = tint('d9d8d0');

export const HALF = 706.4; // the ends of the mapped bridge
const SPANS = [95, 95, 128, 128, 128, 128, 128, 128, 128, 128, 95, 95];
const HEIGHT = 11.3;
const TRUSS = 6.1; // distance of each truss from the axis
const EDGE = 8.7;
/** Road level: 33 m above the sea on both banks and 44 m in the middle, less the river at 17.6 m. */
export const deck = (s) => 26.4 - 11 * (s / HALF) ** 2;

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mid = (points) => [0, 1, 2].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
function face(out, slot, points, color, hint) {
  const n = normalFor(points[0], points[1], points[2]);
  const p = dot(n, hint) < 0 ? points.toReversed() : points;
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
function block(out, slot, low, high, color, topColor = color, caps = true) {
  const c = mid([...low, ...high]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = [low[i], low[j], high[j], high[i]];
    face(out, slot, side, color, sub(mid(side), c));
  }
  if (!caps) return;
  face(out, slot, low, color, [0, -1, 0]);
  face(out, slot, high, topColor, [0, 1, 0]);
}
/** A member between two points of one truss plane: `w` across the member, `d` along Z. */
function member(out, a, b, w, d, color, slot = 'steel') {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  const [nx, ny] = [((-dy / l) * w) / 2, ((dx / l) * w) / 2];
  const end = (p) => [
    [p[0] - nx, p[1] - ny, p[2] - d / 2],
    [p[0] + nx, p[1] + ny, p[2] - d / 2],
    [p[0] + nx, p[1] + ny, p[2] + d / 2],
    [p[0] - nx, p[1] - ny, p[2] + d / 2],
  ];
  const p = end(a);
  const q = end(b);
  const c = mid([...p, ...q]);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const side = [p[i], p[j], q[j], q[i]];
    face(out, slot, side, color, sub(mid(side), c));
  }
}
/** A bar across the bridge between two points with the same height rule at both ends. */
function cross(out, s0, z0, s1, z1, y, h, w, color, slot = 'steel', caps = true) {
  const l = Math.hypot(s1 - s0, z1 - z0);
  const n = [((-(z1 - z0) / l) * w) / 2, (((s1 - s0) / l) * w) / 2];
  const ring = (dy) =>
    [
      [s0 - n[0], z0 - n[1]],
      [s0 + n[0], z0 + n[1]],
      [s1 + n[0], z1 + n[1]],
      [s1 - n[0], z1 - n[1]],
    ].map(([s, z], i) => [s, y(i < 2 ? s0 : s1) + dy, z]);
  block(out, slot, ring(0), ring(h), color, color, caps);
}
/** A flat member seen from both sides, for the far levels. */
function strip(out, a, b, w, color) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(dx, dy);
  const n = [((-dy / l) * w) / 2, ((dx / l) * w) / 2, 0];
  const p = [sub(a, n), sub(b, n), a, b].map((v) => v);
  p[2] = b.map((v, i) => v + n[i]);
  p[3] = a.map((v, i) => v + n[i]);
  face(out, 'steel', p, color, [0, 0, 1]);
  face(out, 'steel', p, color, [0, 0, -1]);
}

/** The farthest level: both chords and one zigzag in each truss. */
function farSpan(out, s0, length) {
  const at = (f, h, z) => [s0 + 0.35 + (length - 0.7) * f, deck(s0 + length * f) + h, z];
  const top = HEIGHT - 0.4;
  const zigzag = [
    [0, 0],
    [0.07, top],
    [0.3, 0],
    [0.5, top],
    [0.7, 0],
    [0.93, top],
    [1, 0],
  ];
  for (const z of [-TRUSS, TRUSS]) {
    strip(out, at(0, -0.5, z), at(1, -0.5, z), 1.1, shade);
    strip(out, at(0.07, top, z), at(0.93, top, z), 0.8, grey);
    for (let i = 0; i < 6; i++) strip(out, at(...zigzag[i], z), at(...zigzag[i + 1], z), 1.6, grey);
  }
}
function trussSpan(out, s0, length, detail) {
  if (detail === 0) {
    farSpan(out, s0, length);
    return;
  }
  const real = length > 100 ? 12 : 9;
  const n = detail > 1 ? real : Math.round(real / 2);
  const p = length / n;
  const a = s0 + 0.35;
  const l = length - 0.7;
  const at = (k, h, z) => {
    const s = a + (l * k) / n;
    return [s, deck(s) + h, z];
  };
  const bold = [1.5, 0.95, 0.62, 0.62][detail];
  const thick = 0.42;
  // flat members of the far levels lie 5 cm apart, so that crossing looks never share a plane
  const link = (u, v, color, layer = 0) => {
    const m = [0, 0, layer * 0.05];
    const [f, t] = [u, v].map((c) => c.map((w, i) => w + m[i]));
    if (detail < 2) strip(out, f, t, bold, color);
    else member(out, u, v, bold, thick, color);
  };
  for (const side of [-1, 1]) {
    const z = side * TRUSS;
    // chords
    const steps = [1, 2, 3, n][detail];
    for (let k = 0; k < steps; k++) {
      const [f, t] = [(k * n) / steps, ((k + 1) * n) / steps];
      member(out, at(f, -0.55, z), at(t, -0.55, z), 0.95, 0.62, shade);
      const [g, u] = [Math.max(f, 0.5), Math.min(t, n - 0.5)];
      member(out, at(g, HEIGHT - 0.3, z), at(u, HEIGHT - 0.3, z), 0.6, 0.62, grey);
    }
    // crossing diagonals with a post through every crossing, half a pattern at both ends
    for (let k = 0; k <= n; k++) {
      const legs = [
        [k - 0.5, 0, k, HEIGHT / 2],
        [k, HEIGHT / 2, k + 0.5, HEIGHT - 0.3],
        [k + 0.5, 0, k, HEIGHT / 2],
        [k, HEIGHT / 2, k - 0.5, HEIGHT - 0.3],
      ];
      const whole = k > 0 && k < n;
      if (whole) {
        for (const s of [1, -1]) {
          const u = at(k - 0.5 * s, 0, z);
          const v = at(k + 0.5 * s, HEIGHT - 0.3, z);
          if (detail < 3) link(u, v, s > 0 ? grey : shade, s);
          else {
            // two channels with battens, as on the bridge
            for (const d of [-0.22, 0.22]) {
              const m = [0, 0, d];
              member(
                out,
                u.map((c, i) => c + m[i]),
                v.map((c, i) => c + m[i]),
                0.5,
                0.12,
                s > 0 ? grey : shade,
              );
            }
            for (let i = 1; i < 6; i++) {
              const f = i / 6;
              if (i === 3) continue;
              const c = u.map((w, j) => w + (v[j] - w) * f);
              const e = u.map((w, j) => w + (v[j] - w) * (f + 0.05));
              member(out, c, e, 0.3, 0.36, grey);
            }
          }
        }
        link(at(k, 0, z), at(k, HEIGHT - 0.3, z), grey);
      } else {
        for (const [k0, h0, k1, h1] of legs)
          if (k0 >= 0 && k1 >= 0 && k0 <= n && k1 <= n) link(at(k0, h0, z), at(k1, h1, z), grey);
        link(at(k, 0, z), at(k, HEIGHT / 2 + 0.3, z), grey);
      }
      if (detail > 2) {
        const h = HEIGHT / 2;
        const e = whole ? 0 : k ? -0.02 : 0.02;
        const c = at(k + e, h - 0.95, z);
        member(out, c, at(k + e, h + 0.95, z), 1, thick + 0.14, shade);
      }
    }
  }
  // overhead beams and wind bracing
  const y = (h) => (s) => deck(s) + h;
  const S = (k) => a + (l * k) / n;
  const caps = detail > 2;
  for (let k = 1; k < n; k += detail > 1 ? 1 : 2) {
    cross(
      out,
      S(k),
      -TRUSS + 0.3,
      S(k),
      TRUSS - 0.3,
      y(HEIGHT - 1.15),
      0.8,
      0.3,
      grey,
      'steel',
      caps,
    );
    if (detail > 1 && k + 1 < n)
      for (const s of [-1, 1])
        cross(
          out,
          S(k),
          s * (TRUSS - 0.3),
          S(k + 1),
          -s * (TRUSS - 0.3),
          y(HEIGHT - 0.42 - (s > 0 ? 0.12 : 0)),
          0.1,
          0.22,
          shade,
          'steel',
          caps,
        );
  }
  if (detail > 1)
    for (const k of [0.5, n - 0.5])
      cross(out, S(k), -TRUSS + 0.3, S(k), TRUSS - 0.3, y(HEIGHT - 0.95), 0.7, 0.3, grey);
  // floor: cross girders under the road and brackets under the walkways
  if (detail > 1)
    for (let k = 0; k <= n; k++) {
      cross(out, S(k), -TRUSS + 0.3, S(k), TRUSS - 0.3, y(-1.85), 1.35, 0.4, deep, 'steel', caps);
      if (detail > 2)
        for (const s of [-1, 1]) {
          const x = S(k);
          const d = deck(x);
          const o = (h, z) => [x, d + h, s * z];
          const w = 0.16;
          const low = [
            o(-1.3, TRUSS + 0.3),
            o(-0.42, EDGE - 0.1),
            o(-0.36, EDGE - 0.1),
            o(-0.36, TRUSS + 0.3),
          ];
          const f = low.map(([q, r, t]) => [q - w, r, t]);
          const b = low.map(([q, r, t]) => [q + w, r, t]);
          face(out, 'steel', f, shade, [-1, 0, 0]);
          face(out, 'steel', b, shade, [1, 0, 0]);
          face(out, 'steel', [f[0], f[1], b[1], b[0]], shade, [0, -1, 0]);
        }
    }
}

/** Road, walkways and their rails, drawn as straight pieces along the crest curve. */
function floor(out, detail) {
  const pieces = [4, 12, 22, 88][detail];
  for (let i = 0; i < pieces; i++) {
    const s0 = -HALF + (2 * HALF * i) / pieces;
    const s1 = -HALF + (2 * HALF * (i + 1)) / pieces;
    const slab = (slot, z0, z1, low, high, color, topColor) => {
      const ring = (h) => [
        [s0, deck(s0) + h, z0],
        [s1, deck(s1) + h, z0],
        [s1, deck(s1) + h, z1],
        [s0, deck(s0) + h, z1],
      ];
      const [l, h] = [ring(low), ring(high)];
      const c = mid([...l, ...h]);
      // the joints between two pieces stay open; only the two ends of the bridge are closed
      for (const k of [0, ...(i === pieces - 1 ? [1] : []), 2, ...(i === 0 ? [3] : [])]) {
        const j = (k + 1) % 4;
        const side = [l[k], l[j], h[j], h[k]];
        face(out, slot, side, color, sub(mid(side), c));
      }
      face(out, slot, l, color, [0, -1, 0]);
      face(out, slot, h, topColor, [0, 1, 0]);
    };
    if (detail === 0) {
      slab('road', -EDGE, EDGE, -0.5, 0, deep, asphalt);
      continue;
    }
    slab('road', -5.5, 5.5, -0.5, 0, deep, asphalt);
    for (const s of [-1, 1]) {
      const span = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      slab('concrete', ...span(5.46, EDGE), -0.36, 0.16, shade, path);
      if (detail === 1) continue;
      slab('rail', ...span(EDGE - 0.1, EDGE - 0.02), 1.12, 1.22, grey, grey);
      slab('rail', ...span(5.5, 5.62), 0.75, 1.02, grey, grey);
      if (detail > 2) slab('rail', ...span(EDGE - 0.09, EDGE - 0.03), 0.62, 0.7, grey, grey);
    }
    if (detail > 2 && i % 2 === 0) {
      const m = [s0 + 2, s0 + 2 + (s1 - s0) * 0.35];
      const line = [
        [m[0], deck(m[0]) + 0.05, -0.08],
        [m[1], deck(m[1]) + 0.05, -0.08],
        [m[1], deck(m[1]) + 0.05, 0.08],
        [m[0], deck(m[0]) + 0.05, 0.08],
      ];
      face(out, 'road', line, white, [0, 1, 0]);
    }
  }
  if (detail < 3) return;
  const posts = 440;
  for (let i = 0; i <= posts; i++) {
    const s = -HALF + 0.3 + ((2 * HALF - 0.6) * i) / posts;
    for (const z of [-(EDGE - 0.06), EDGE - 0.06])
      member(out, [s, deck(s) + 0.1, z], [s, deck(s) + 1.14, z], 0.09, 0.07, grey, 'rail');
  }
}

function pier(out, s, detail) {
  const top = deck(s) - 1.15;
  const water = Math.abs(s) < 400;
  const foot = -14;
  for (const side of [-1, 1]) {
    const ring = (y, along, inner, outer) =>
      [
        [s - along, inner],
        [s + along, inner],
        [s + along, outer],
        [s - along, outer],
      ].map(([x, z]) => [x, y, side * z]);
    // the legs are widest at the foot, along the bridge and towards the outside
    const base = water ? 4.2 : 0.5;
    const taper = (y) => 1.5 + ((top - y) * 1.75) / 22;
    const out2 = (y) => 7.3 + ((top - y) * 1.5) / 22;
    if (detail === 0) {
      block(
        out,
        'concrete',
        ring(foot, 3.7, 4.3, 9.3),
        ring(top, 1.5, 4.8, 7.3),
        pale,
        pale,
        false,
      );
      continue;
    }
    block(
      out,
      'concrete',
      ring(base, taper(base), 4.6, out2(base)),
      ring(top, 1.5, 4.8, 7.3),
      pale,
      pale,
      detail > 1,
    );
    block(
      out,
      'concrete',
      ring(foot, 3.9, 3.9, 9.6),
      ring(base + 0.02, 3.6, 4.1, 9.3),
      stained,
      pale,
    );
  }
  if (detail < 1) return;
  cross(out, s, -4.9, s, 4.9, () => top - 1.5, 0.9, 1.2, shade);
  if (water && detail > 1) cross(out, s, -4.2, s, 4.2, () => 1.6, 1.6, 2, stained);
}
/** Abutment with wing walls that hold the approach road above the low bank. */
function abutment(out, end, detail) {
  const x = (s) => end * s;
  const box = (s0, s1, z0, z1, y0, y1, color) => {
    const ring = (y) => [
      [x(s0), y, z0],
      [x(s1), y, z0],
      [x(s1), y, z1],
      [x(s0), y, z1],
    ];
    block(out, 'concrete', ring(y0), ring(y1), color, color, detail > 0);
  };
  const y = deck(HALF);
  box(698.5, HALF - 0.05, -EDGE, EDGE, -1, y - 0.52, pale);
  if (detail === 0) return;
  for (const [s1, z1] of [
    [655, -46],
    [655, 46],
  ]) {
    const z0 = Math.sign(z1) * 8.6;
    const [ds, dz] = [s1 - 699, z1 - z0];
    const l = Math.hypot(ds, dz);
    const n = [(-dz / l) * 0.35, (ds / l) * 0.35];
    const ring = (h0, h1) => [
      [x(699 - n[0]), h0, z0 - n[1]],
      [x(s1 - n[0]), h1, z1 - n[1]],
      [x(s1 + n[0]), h1, z1 + n[1]],
      [x(699 + n[0]), h0, z0 + n[1]],
    ];
    block(out, 'concrete', ring(-1, -1), ring(y + 0.35, 11.6), pale);
  }
}

function build(out, detail) {
  let s = -702;
  SPANS.forEach((length, i) => {
    trussSpan(out, s, length, detail);
    s += length;
    if (i < SPANS.length - 1) pier(out, s, detail);
  });
  floor(out, detail);
  for (const end of [-1, 1]) abutment(out, end, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
