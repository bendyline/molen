/**
 * The sanctuary of Jupiter at Baalbek as it stands today, a ruin: the six columns with their
 * entablature on the south edge of the temple podium, the megalith courses round its foot (the
 * trilithon on the west), the medieval battlements on the north and west walls, the Great Court with
 * its broken exedrae, two altars, two basins and one standing granite column, the hexagonal
 * forecourt, the propylaea with their towers and stair, and the Mamluk tower beside the Temple of
 * Bacchus, which is a model of its own.
 *
 * Frame (footprint.json): the origin lies on the temple axis at the front edge of the podium. +X runs
 * down the axis to the propylaea in the east, +Z to the Temple of Bacchus. Y = 0 is 1142 m above sea
 * level, the levelled ground round the walls; the courts' floor stands 5.6 m and the podium 12.6 m
 * over it. Plan lines follow the mapped ruins; heights are scaled in the photographs listed in
 * reference-observations.json. One recipe draws four levels: 0 skyline, 1 district, 2 street,
 * 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  roundArch,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  block: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.98 },
  carved: { slot: 'trim', graph: 'stone_limestone', roughness: 0.94 },
  ground: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 1 },
};

// The palette of the Temple of Bacchus' model, so that the two read as one site (linear).
const STONE = [0.6, 0.462, 0.306],
  CORE = [0.5, 0.375, 0.243],
  CARVE = [0.69, 0.545, 0.36],
  PALE = [0.72, 0.595, 0.43],
  WARM = [0.66, 0.47, 0.27],
  DARK = [0.2, 0.146, 0.092],
  GRANITE = [0.4, 0.305, 0.262],
  EARTH = [0.47, 0.385, 0.262],
  GRASS = [0.42, 0.36, 0.2];

const COURT = 5.6,
  PODIUM = 12.6,
  FOOT = -1.4;

const pick = (d, ...values) => values[d];
const mix = (a, b, t) => a + (b - a) * t;
const shade = (c, t) => c.map((v) => v * t);
function rng(seed) {
  let s = Math.imul(9176 + Math.round(seed), 0x6eed0e9d);
  s = Math.imul(s ^ (s >>> 13), 0x3b9aca07);
  return ((s ^ (s >>> 15)) >>> 0) / 4294967295;
}
const tint = (c, seed, low = 0.88, high = 1.09) => shade(c, mix(low, high, rng(seed)));
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The height of a silhouette given as [u, Y] points. */
function heightAt(points, u) {
  if (u <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++)
    if (u <= points[i][0]) {
      const [a, A] = points[i - 1],
        [b, B] = points[i];
      return mix(A, B, (u - a) / (b - a));
    }
  return points.at(-1)[1];
}

/** Blocks a few centimetres proud of a wall face, in courses, up to the wall's own broken top. */
function courses(out, W, [u0, u1], [y0, y1], top, { size = [2, 1.1], seed = 1, color = STONE, keep = 0.62, holes = [] }) {
  const rows = Math.max(1, Math.round((y1 - y0) / size[1]));
  for (let j = 0; j < rows; j++) {
    const y = mix(y0, y1, j / rows),
      Y = mix(y0, y1, (j + 1) / rows);
    let u = u0 + (j % 2 ? size[0] * 0.45 : 0);
    for (let i = 0; u < u1 - 0.4; i++) {
      const key = seed * 977 + j * 389 + i * 53;
      const v = Math.min(u1, u + size[0] * mix(0.7, 1.35, rng(key)));
      const clear = holes.every((h) => v < h[0] || u > h[1] || Y < h[2] || y > h[3]);
      if (rng(key + 7) < keep && clear && v - u > 0.5 && Y < top(u) - 0.05 && Y < top(v) - 0.05)
        flat(out, 'block', W, u + 0.05, v - 0.05, y + 0.05, Y - 0.05, 0.035 + rng(key + 3) * 0.06, tint(color, key + 11, 0.84, 1.13));
      u = v;
    }
  }
}

/**
 * A standing length of ruined wall from a to b with a broken top. It faces to the left of its
 * direction seen from above with +Z down (see facade()), `t` thick behind that face. `p` is its
 * silhouette, [distance, Y] points; `holes` are doorways and windows [u0, u1, y0, y1].
 */
function wall(out, d, a, b, { t = 2.2, y0 = FOOT, p, jag = 0.9, crenel = 0, seed = 1, color = STONE, front, back, size, holes = [], step }) {
  const W = facade(a, [b[0] - a[0], b[1] - a[1]]),
    L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const wide = step ?? pick(d, 60, 13, 4.4, 2.3);
  const n = Math.max(1, Math.round(L / wide));
  const cuts = [...Array.from({ length: n + 1 }, (_, i) => (L * i) / n), ...(d < 2 ? [] : p.map(([u]) => u)), ...(d < 1 ? [] : holes.flatMap((h) => [h[0], h[1]]))]
    .filter((u) => u >= 0 && u <= L)
    .sort((x, y) => x - y);
  const us = cuts.filter((u, i) => i === 0 || u - cuts[i - 1] > 0.3 || holes.some((h) => h[0] === u || h[1] === u));
  if (L - us.at(-1) > 0.01) us.push(L);
  const parts = [];
  for (let i = 0; i + 1 < us.length; i++) {
    const [u, v] = [us[i], us[i + 1]];
    if (v - u < 0.02) continue;
    const mid = (u + v) / 2,
      base = heightAt(p, mid);
    let Y = base;
    if (d > 0 && jag) Y = Math.round((base + (rng(seed * 131 + i * 17) - 0.5) * 2 * jag) / 0.6) * 0.6;
    if (d > 1 && crenel && base > crenel) Y = base + (i % 2 ? 0.7 : -0.6);
    const hole = d > 0 ? holes.find((h) => mid > h[0] && mid < h[1]) : undefined;
    parts.push({ u, v, Y: Math.max(Y, y0 + 0.4), hole: hole && hole[3] < Y - 0.3 ? hole : undefined });
  }
  // Even stretches join into one.
  for (let i = parts.length - 1; i > 0; i--)
    if (Math.abs(parts[i].Y - parts[i - 1].Y) < 0.05 && !parts[i].hole && !parts[i - 1].hole) {
      parts[i - 1].v = parts[i].v;
      parts.splice(i, 1);
    }
  const solid = (q) => (q.hole ? q.hole[2] : q.Y);
  const P = W.P;
  for (const [i, q] of parts.entries()) {
    const Y = solid(q),
      c = d > 1 ? tint(color, seed * 7 + i, 0.94, 1.05) : color;
    if (Y > y0 + 0.02) {
      quad4(out, 'block', P(q.u, y0, 0), P(q.v, y0, 0), P(q.v, Y, 0), P(q.u, Y, 0), c);
      quad4(out, 'block', P(q.v, y0, -t), P(q.u, y0, -t), P(q.u, Y, -t), P(q.v, Y, -t), c);
      quad4(out, 'block', P(q.u, Y, 0), P(q.v, Y, 0), P(q.v, Y, -t), P(q.u, Y, -t), shade(c, 1.05));
    }
    if (q.hole) fbox(out, 'block', W, q.u, q.v, q.hole[3], q.Y, -t, 0, c, { bottom: true });
    const before = i ? solid(parts[i - 1]) : y0,
      after = i + 1 < parts.length ? solid(parts[i + 1]) : y0;
    if (Y > before + 0.01) quad4(out, 'block', P(q.u, before, -t), P(q.u, before, 0), P(q.u, Y, 0), P(q.u, Y, -t), c);
    if (Y > after + 0.01) quad4(out, 'block', P(q.v, after, 0), P(q.v, after, -t), P(q.v, Y, -t), P(q.v, Y, 0), c);
  }
  if (d < 2) return W;
  const top = (u) => parts.find((q) => u >= q.u - 1e-6 && u <= q.v + 1e-6)?.Y ?? y0;
  const least = (u) => Math.min(top(Math.max(0, u - 0.03)), top(Math.min(L, u + 0.03)));
  const block = size ?? [2.2, 1.15];
  const s = d === 3 ? block : [block[0] * 2.1, block[1] * 2];
  const high = Math.max(...parts.map((q) => q.Y));
  const keep = d === 3 ? 0.6 : 0.34;
  if (front !== undefined) courses(out, W, [0.1, L - 0.1], [front, high], least, { size: s, seed, color, keep, holes });
  if (d === 3 && back !== undefined) {
    const B = facade([P(L, 0, -t)[0], P(L, 0, -t)[2]], [a[0] - b[0], a[1] - b[1]]);
    courses(out, B, [0.1, L - 0.1], [back, high], (u) => least(L - u), { size: s, seed: seed + 5, color, keep, holes: holes.map((h) => [L - h[1], L - h[0], h[2], h[3]]) });
  }
  return W;
}

/** Fallen blocks strewn over a rectangle [x0, z0, x1, z1] standing on height y. */
function rubble(out, d, [x0, z0, x1, z1], y, count, seed, { size = [0.7, 2.1], color = PALE, sink = 0.35 } = {}) {
  const n = Math.round(count * pick(d, 0, 0.02, 0.2, 1));
  for (let i = 0; i < n; i++) {
    const k = seed * 613 + i * 41;
    const s = mix(size[0], size[1], Math.pow(rng(k), 1.7)) * (d === 1 ? 1.7 : 1);
    const x = mix(x0 + s, x1 - s, rng(k + 1)),
      z = mix(z0 + s, z1 - s, rng(k + 2)),
      a = rng(k + 3) * 3.14159;
    const F = facade([x, z], [Math.cos(a), Math.sin(a)]);
    const w = s * mix(0.7, 1.5, rng(k + 4)),
      e = s * mix(0.6, 1, rng(k + 5));
    fbox(out, 'carved', F, -w / 2, w / 2, y - sink, y + s * mix(0.4, 0.85, rng(k + 6)), -e / 2, e / 2, tint(color, k + 8, 0.78, 1.08));
  }
}

/** A drum of a fallen column lying along `angle`. */
function drum(out, d, [x, z], y, r, length, angle, color) {
  if (d < 2) return;
  const n = d === 3 ? 12 : 8,
    c = Math.cos(angle),
    s = Math.sin(angle);
  const at = (i, u) => {
    const a = (i / n) * 2 * Math.PI;
    return [x + c * u - s * r * Math.cos(a), y + r * 0.93 + r * Math.sin(a), z + s * u + c * r * Math.cos(a)];
  };
  const h = length / 2;
  for (let i = 0; i < n; i++) quad4(out, 'carved', at(i, -h), at(i + 1, -h), at(i + 1, h), at(i, h), color);
  fan(out, 'carved', Array.from({ length: n }, (_, i) => at(i, h)), shade(color, 1.05));
  fan(out, 'carved', Array.from({ length: n }, (_, i) => at(n - i, -h)), shade(color, 1.05));
}

/** Patches of trodden earth and dry grass lying on a floor. */
function patches(out, d, [x0, z0, x1, z1], y, cell, seed, share = 0.75) {
  if (d === 0) return;
  const s = cell * pick(d, 1, 3.4, 1.5, 1),
    nx = Math.max(1, Math.round((x1 - x0) / s)),
    nz = Math.max(1, Math.round((z1 - z0) / s));
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const k = seed + i * 97 + j * 1013;
      if (rng(k) > share) continue;
      const a = mix(x0, x1, i / nx),
        b = mix(x0, x1, (i + 1) / nx),
        e = mix(z0, z1, j / nz),
        f = mix(z0, z1, (j + 1) / nz);
      const w = (m) => (rng(k + m) - 0.5) * s * 0.5;
      const g = rng(k + 20);
      const c = tint(EARTH.map((v, m) => mix(v, GRASS[m], g * g * 0.45)), k + 21, 0.96, 1.05);
      const yy = y + 0.05 + (rng(k + 22) * 0.03);
      const p = [
        [a + Math.max(0, w(1)), f - Math.max(0, w(2))],
        [b - Math.max(0, w(3)), f - Math.max(0, w(4))],
        [b - Math.max(0, w(5)), e + Math.max(0, w(6))],
        [a + Math.max(0, w(7)), e + Math.max(0, w(8))],
      ];
      quad4(out, 'ground', ...p.map(([x, z]) => [x, yy, z]), c);
    }
}

/** A stair falling away in front of a facade: `flights` are [steps, run, landing] from the top. */
function stair(out, d, F, [u0, u1], [low, high], flights, color, seed) {
  const every = pick(d, 99, 5, 2, 1);
  const treads = []; // [far edge of the tread, its height]
  const total = flights.reduce((sum, f) => sum + f[0], 0);
  const rise = (high - low) / total;
  let far = 0,
    y = high;
  for (const [steps, run, landing] of flights) {
    const n = Math.max(1, Math.round(steps / every));
    for (let i = 0; i < n; i++) {
      far += run / n + (i === n - 1 ? landing : 0);
      treads.push([far, y]);
      y -= (rise * steps) / n;
    }
  }
  let near = 0;
  for (const [i, [edge, Y]] of treads.entries()) {
    const below = i + 1 < treads.length ? treads[i + 1][1] : low - 1.2;
    const c = tint(color, seed + i, 0.88, 1.08);
    quad4(out, 'carved', F.P(u0, Y, edge), F.P(u1, Y, edge), F.P(u1, Y, near), F.P(u0, Y, near), shade(c, 1.06));
    quad4(out, 'carved', F.P(u0, below, edge), F.P(u1, below, edge), F.P(u1, Y, edge), F.P(u0, Y, edge), shade(c, 0.9));
    quad4(out, 'carved', F.P(u0, low - 1.2, near), F.P(u0, low - 1.2, edge), F.P(u0, Y, edge), F.P(u0, Y, near), c);
    quad4(out, 'carved', F.P(u1, low - 1.2, edge), F.P(u1, low - 1.2, near), F.P(u1, Y, near), F.P(u1, Y, edge), c);
    near = edge;
  }
  return far;
}

// ------------------------------------------------------------------- the Temple of Jupiter

const ROW = 23.3, // the south colonnade's axis
  PITCH = 4.76;
const columnX = (k) => -88 + PITCH * k; // k = 0 at the south-west corner

/** A pedestal and base with nothing standing on it. */
function pedestal(out, d, x, z, seed, whole = true) {
  const c = tint(CARVE, seed, 0.82, 0.98);
  abox(out, 'carved', [x - 1.5, PODIUM - 0.4, z - 1.5], [x + 1.5, PODIUM + 1.5, z + 1.5], c, { bottom: false });
  if (d < 2 || !whole) return;
  lathe(out, 'carved', [x, z], d === 2 ? [[PODIUM + 1.45, 1.46, 1.46], [PODIUM + 1.8, 1.48, 1.48], [PODIUM + 2.38, 1.17, 1.17]] : [[PODIUM + 1.45, 1.46, 1.46], [PODIUM + 1.75, 1.5, 1.5], [PODIUM + 1.95, 1.3, 1.3], [PODIUM + 2.2, 1.34, 1.34], [PODIUM + 2.38, 1.17, 1.17]], pick(d, 0, 0, 10, 18), c);
}

function capital(out, d, [x, z], y, color) {
  const n = pick(d, 5, 7, 10, 16);
  if (d < 2) {
    lathe(out, 'carved', [x, z], d === 0 ? [[y, 1, 1], [y + 2.5, 1.6, 1.6]] : [[y, 1, 1], [y + 1.7, 1.25, 1.25], [y + 2.5, 1.62, 1.62]], n, color, { capTop: false });
    return;
  }
  lathe(out, 'carved', [x, z], [[y, 1.08, 1.08], [y + 0.16, 1.12, 1.12], [y + 0.2, 0.98, 0.98], [y + 1.3, 1.06, 1.06], [y + 2.06, 1.36, 1.36]], n, shade(color, 0.86));
  // Two rows of acanthus leaves, each bending out at its tip.
  const leaf = (a, low, high, w, out0, out1) => {
    const F = facade([x + Math.cos(a) * 1.0, z + Math.sin(a) * 1.0], [Math.sin(a), -Math.cos(a)]);
    const mid = mix(low, high, 0.68);
    const p = [
      [F.P(-w, low, 0.02), F.P(w, low, 0.02)],
      [F.P(-w * 0.95, mid, out0), F.P(w * 0.95, mid, out0)],
      [F.P(-w * 0.35, high, out1), F.P(w * 0.35, high, out1)],
    ];
    quad4(out, 'carved', p[0][0], p[0][1], p[1][1], p[1][0], color);
    quad4(out, 'carved', p[1][0], p[1][1], p[2][1], p[2][0], shade(color, 1.08));
    const back = F.P(0, mid - 0.1, -0.05);
    tri(out, 'carved', p[2][0], p[2][1], back, shade(color, 0.7));
    tri(out, 'carved', p[1][0], p[2][0], back, shade(color, 0.8));
    tri(out, 'carved', p[2][1], p[1][1], back, shade(color, 0.8));
    tri(out, 'carved', p[0][0], p[1][0], back, shade(color, 0.8));
    tri(out, 'carved', p[1][1], p[0][1], back, shade(color, 0.8));
  };
  const m = d === 3 ? 8 : 4;
  for (let i = 0; i < m; i++) {
    const a = ((i + 0.5) / m) * 2 * Math.PI;
    leaf(a, y + 0.2, y + 1.02, 0.36, 0.16, 0.42);
    if (d === 3) leaf(a + Math.PI / m, y + 0.55, y + 1.66, 0.36, 0.2, 0.52);
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    leaf(a, y + 1.05, y + 2.16, 0.24, 0.32, 0.86);
  }
  abox(out, 'carved', [x - 1.42, y + 2.06, z - 1.42], [x + 1.42, y + 2.5, z + 1.42], shade(color, 1.05));
}

/** One of the six: pedestal, attic base, three drums of plain shaft, Corinthian capital: 19.9 m. */
function column(out, d, k) {
  const x = columnX(k);
  if (d > 0) pedestal(out, d, x, ROW, k * 5);
  const y = PODIUM + (d < 2 ? 1.45 : 2.36),
    top = PODIUM + 17.4;
  const n = pick(d, 5, 7, 12, 24);
  const c = tint(WARM, k * 31, 0.94, 1.1);
  const cuts = pick(d, [0, 1], [0, 1], [0, 0.52, 1], [0, 0.04, 0.36, 0.365, 0.69, 0.695, 0.965, 1]);
  const r = (t) => mix(1.17, 1, t * t);
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    // The joints of the drums are a shade darker.
    const joint = d === 3 && b - a < 0.01;
    lathe(out, 'carved', [x, ROW], [[mix(y, top, a), r(a) - (joint ? 0.04 : 0), r(a) - (joint ? 0.04 : 0)], [mix(y, top, b), r(b) - (joint ? 0.04 : 0), r(b) - (joint ? 0.04 : 0)]], n, joint ? shade(c, 0.62) : tint(c, k * 7 + i, 0.93, 1.06), { capTop: false });
  }
  capital(out, d, [x, ROW], top, tint(CARVE, k * 13, 0.92, 1.04));
}

/** The entablature over the six: fasciae, frieze of brackets, dentils and a cornice broken once. */
function entablature(out, d) {
  const y = PODIUM + 19.9,
    a = columnX(4) - 1.35,
    b = columnX(9) + 1.35;
  const S = facade([a, ROW + 1.15], [1, 0]),
    L = b - a;
  const c = CARVE;
  if (d === 0) {
    fbox(out, 'carved', S, 0, L, y, y + 3.3, -2.3, 0, c, { bottom: true });
    fbox(out, 'carved', S, -0.9, L + 0.9, y + 3.3, y + 5.1, -2.5, 1.15, shade(c, 0.96), { bottom: true });
    return;
  }
  fbox(out, 'carved', S, 0, L, y, y + 0.55, -2.3, -0.08, shade(c, 0.93), { bottom: true });
  fbox(out, 'carved', S, 0, L, y + 0.55, y + 1.5, -2.3, 0, c);
  fbox(out, 'carved', S, -0.12, L + 0.12, y + 1.5, y + 1.78, -2.38, 0.22, shade(c, 1.08), { bottom: true });
  fbox(out, 'carved', S, 0, L, y + 1.78, y + 3.25, -2.3, -0.12, shade(c, 0.78));
  // Brackets of bulls' and lions' foreparts along the frieze.
  const n = pick(d, 0, 0, 18, 26);
  for (let i = 0; i < n; i++) {
    const u = mix(0.35, L - 0.35, i / (n - 1)),
      w = d === 2 ? 0.32 : 0.23;
    fbox(out, 'carved', S, u - w, u + w, y + 1.95, y + 3.25, -0.12, 0.14 + (i % 2) * 0.1, shade(c, 0.98), { bottom: true });
  }
  fbox(out, 'carved', S, -0.2, L + 0.2, y + 3.25, y + 3.6, -2.45, 0.3, shade(c, 1.04), { bottom: true });
  if (d > 2) {
    const teeth = 60;
    for (let i = 0; i < teeth; i++) {
      const u = mix(0, L, (i + 0.5) / teeth),
        w = 0.13;
      fbox(out, 'carved', S, u - w, u + w, y + 3.6, y + 3.92, 0, 0.5, shade(c, 0.95), { bottom: true });
    }
  }
  // Two lengths of cornice: a gap between the third and the fourth column, a worn upper edge.
  const split = columnX(6) + PITCH / 2 - a;
  for (const [i, [p, q]] of [[-0.9, split - 0.25], [split + 0.25, L + 0.9]].entries()) {
    fbox(out, 'carved', S, p, q, y + 3.58, y + 4.2, -2.35, 0.75, shade(c, 0.84), { bottom: true });
    const m = pick(d, 1, 2, 5, 8);
    for (let j = 0; j < m; j++) {
      const u = mix(p, q, j / m),
        v = mix(p, q, (j + 1) / m),
        k = i * 40 + j;
      fbox(out, 'carved', S, u, v, y + 4.2, y + 4.78 + rng(k + 3) * 0.5, -2.1 - rng(k + 9) * 0.35, 1.18 + rng(k) * 0.28, tint(c, k, 0.95, 1.12), { bottom: true });
    }
  }
}

function megaliths(out, d) {
  // South: the unfinished first course, blocks of about 10 m with a dressed slope.
  const south = facade([-100.5, 31], [1, 0]);
  if (d < 2) fbox(out, 'block', south, 0, 98.8, FOOT, 4, -5.4, 0, shade(STONE, 1.03));
  else {
    fbox(out, 'block', south, 0, 98.8, FOOT, 3.4, -5.4, -1.1, CORE);
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = (98.8 * i) / n + 0.12,
        b = (98.8 * (i + 1)) / n - 0.12,
        Y = i < 2 ? 3.2 : 4 + (rng(i) - 0.5) * 0.3,
        c = tint(STONE, i * 3 + 1, 0.98, 1.12),
        P = south.P;
      quad4(out, 'block', P(a, FOOT, 0.1), P(b, FOOT, 0.1), P(b, 2, 0), P(a, 2, 0), c);
      quad4(out, 'block', P(a, 2, 0), P(b, 2, 0), P(b, Y, -0.85), P(a, Y, -0.85), shade(c, 1.04));
      quad4(out, 'block', P(a, Y, -0.85), P(b, Y, -0.85), P(b, Y, -5.3), P(a, Y, -5.3), shade(c, 1.06));
      for (const [u, s] of [[a, -1], [b, 1]]) {
        const ring = [P(u, FOOT, 0.1), P(u, 2, 0), P(u, Y, -0.85), P(u, Y, -5.3), P(u, FOOT, -5.3)];
        fan(out, 'block', s > 0 ? ring.reverse() : ring, shade(c, 0.8));
      }
    }
  }
  // West: six blocks, then the three great ones of the trilithon, each some 19 m long.
  const west = facade([-101.4, -34.6], [0, 1]);
  const L = 65.5;
  fbox(out, 'block', west, 0.6, L - 0.6, FOOT, 4.2, -2, 0, shade(STONE, 1.02));
  const row = (n, y, Y, lift, c) => {
    for (let i = 0; i < n; i++) {
      const a = 2.6 + ((L - 5.2) * i) / n + 0.08,
        b = 2.6 + ((L - 5.2) * (i + 1)) / n - 0.08;
      fbox(out, 'block', west, a, b, y, Y, -2, lift, tint(c, i * 9 + y, 0.94, 1.1));
    }
  };
  if (d > 0) row(3, 4.2, 8.5, -0.32, PALE);
  else fbox(out, 'block', west, 1, L - 1, 4.2, 8.5, -2, -0.32, PALE);
  if (d > 1) row(6, 0.2, 4.05, 0.14, STONE);
  // North: the same course under the medieval wall.
  const north = facade([-1.7, -35.6], [-1, 0]);
  if (d < 2) fbox(out, 'block', north, 0, 98.8, FOOT, 4, -2, 0, STONE);
  else
    for (let i = 0; i < 10; i++) {
      const a = 9.88 * i + 0.08,
        b = 9.88 * (i + 1) - 0.08;
      fbox(out, 'block', north, a, b, FOOT, 4 + (rng(i + 50) - 0.5) * 0.4, -2, 0.1 + rng(i + 60) * 0.1, tint(STONE, i + 70, 0.92, 1.1));
    }
}

function temple(out, d) {
  // The podium, with earth on top of it, and the fill between it and the outer walls.
  abox(out, 'block', [-92.4, FOOT, -24.3], [0, PODIUM - 0.25, 25.9], STONE, { bottom: false });
  extrude(out, 'ground', [[-92.2, -24.1], [-0.2, -24.1], [-0.2, 21.5], [-92.2, 21.5]], PODIUM - 0.5, PODIUM, EARTH);
  abox(out, 'block', [-92.4, PODIUM - 0.5, 21.4], [0, PODIUM, 25.9], tint(STONE, 4), { bottom: false });
  extrude(out, 'ground', [[-99.5, -34], [-1.5, -34], [-1.5, -24.2], [-92.3, -24.2], [-92.3, 27], [-99.5, 27]], FOOT, 10.6, shade(EARTH, 0.95));
  if (d > 0) abox(out, 'block', [-98.8, 3, 26.9], [-92.2, 9.6, 30.2], tint(STONE, 6), { bottom: false });
  patches(out, d, [-91, -23.5, -1, 20.5], PODIUM, 5, 300, 0.6);
  if (d > 1) {
    const S = facade([-92.4, 25.9], [1, 0]);
    courses(out, S, [0.1, 92.3], [4, PODIUM], () => 99, { size: d === 3 ? [2, 1.23] : [4.4, 2.15], seed: 31, color: STONE, keep: d === 3 ? 0.8 : 0.5 });
    const E = facade([0, 25.9], [0, -1]);
    if (d === 3) courses(out, E, [0.1, 50], [COURT, PODIUM], () => 99, { size: [2, 1.2], seed: 32, color: STONE, keep: 0.5 });
  }
  megaliths(out, d);

  for (let k = 4; k <= 9; k++) column(out, d, k);
  entablature(out, d);
  // Bases whose columns have fallen: three west of the six, one east; and stumps of other rows.
  if (d === 0) abox(out, 'carved', [columnX(0), PODIUM - 0.4, ROW - 1.4], [columnX(10), PODIUM + 1.5, ROW + 1.4], CARVE, { bottom: false });
  else for (const k of [0, 1, 2, 3, 10]) pedestal(out, d, columnX(k), ROW, k * 5, k > 0);
  if (d > 0) {
    for (const [x, z] of [[-87.8, -17.6], [-87.8, -9], [-87.8, -1.5], [-87.8, 7.5], [-87.8, 15], [-1.9, -16.9], [-1.9, -12.2], [-1.9, -7.7], [-1.9, 5.2], [-1.9, 9.7], [-1.9, 14.7]])
      abox(out, 'carved', [x - 1.4, PODIUM - 0.4, z - 1.4], [x + 1.4, PODIUM + 0.9, z + 1.4], tint(CARVE, x + z * 7, 0.8, 0.95), { bottom: false });
    for (const [x, h] of [[-70, 3.6], [-45, 4.4], [-22, 5]])
      lathe(out, 'carved', [x, -19.4], [[PODIUM - 0.3, 1.16, 1.16], [PODIUM + h, 1.12, 1.12]], pick(d, 6, 7, 10, 16), tint(WARM, x, 0.9, 1));
  }
  // The medieval battlements on the outer walls.
  wall(out, d, [-1.7, -34.5], [-100.5, -34.5], { t: 2.1, p: [[0, 15.4], [18, 16], [40, 14.2], [52, 16.2], [80, 16.2], [98.8, 17]], crenel: 15, seed: 3, front: 4.2, back: 11 });
  wall(out, d, [-100.7, -34.5], [-100.7, 31], { t: 2.1, p: [[0, 17], [12, 16.4], [22, 13.6], [36, 14.4], [48, 15.6], [58, 17.4], [65.5, 15]], jag: 1.2, seed: 4, front: 8.7, back: 11 });
  rubble(out, d, [-90, -23, -2, 19], PODIUM, 60, 5, { color: CARVE });
  rubble(out, d, [-98, -31.5, -4, -25], 10.6, 46, 6);
  // Drums and entablature blocks lie along the southern ledge, one drum on the podium.
  for (const [i, x] of [-79, -75.6, -72.6, -69.8, -43, -28, -20, -9].entries())
    drum(out, d, [x, 28.3], 3.8, 1.05, i < 4 ? 1.9 : 3.4, i < 4 ? 0.2 + i * 0.12 : 0.1 + rng(i) * 0.5, tint(CARVE, i + 400, 0.9, 1.1));
  drum(out, d, [-34, 11], PODIUM, 1.1, 6.6, 0.55, tint(WARM, 9));
  rubble(out, d, [-66, 26.4, -2, 29.9], 4, 34, 7, { size: [1, 2.4] });

  // The front stair: the lower flights hold, the top is a slope of broken masonry.
  const front = facade([-0.4, 21.5], [0, -1]);
  stair(out, d, front, [0, 45], [COURT, PODIUM], [[9, 3.6, 1.6], [9, 3.4, 1.8], [9, 3.6, 0.6]], CARVE, 60);
  for (const [z0, z1, h] of [[21.5, 24.6, 9.4], [-26.6, -23.5, 10.4]])
    abox(out, 'block', [-1, COURT - 1, z0], [9.5, h, z1], CORE, { bottom: false });
  if (d > 0) rubble(out, d, [0.2, -4, 4.4, 21], PODIUM - 0.8, 40, 8, { size: [0.9, 2.2], sink: 2 });
}

// -------------------------------------------------------------------------- the Great Court

/** An arched or gabled niche on a wall: a dark hollow in a carved frame. */
function niche(out, d, F, u, y, w, h, gable, seed) {
  if (d === 0) return;
  const c = tint(CARVE, seed, 0.95, 1.1),
    half = w / 2;
  if (d === 1) {
    flat(out, 'block', F, u - half, u + half, y, y + h, 0.12, DARK);
    return;
  }
  if (d === 2) {
    flat(out, 'carved', F, u - half - 0.3, u + half + 0.3, y - 0.3, y + h + 0.3, 0.12, c);
    const top = gable ? [[-half, h], [half, h]] : roundArch(half, 3).map(([a, b]) => [a, h - half + b]);
    fan(out, 'block', [[-half, 0], ...top, [half, 0]].reverse().map(([a, b]) => F.P(u + a, y + b, 0.24)), shade(DARK, gable ? 1.5 : 1.25));
    return;
  }
  const arch = gable ? [[-half, h], [half, h]] : roundArch(half, 8).map(([a, b]) => [a, h - half + b]);
  fan(out, 'block', [[-half, 0], ...arch, [half, 0]].reverse().map(([a, b]) => F.P(u + a, y + b, 0.05)), shade(DARK, gable ? 1.5 : 1.25));
  const e = 0.26;
  fbox(out, 'carved', F, u - half - 0.4, u + half + 0.4, y - 0.36, y, 0, 0.42, c, { bottom: true });
  for (const s of [-1, 1]) fbox(out, 'carved', F, u + s * (half + e / 2) - e / 2, u + s * (half + e / 2) + e / 2, y, y + (gable ? h : h - half), 0, 0.24, c);
  if (gable) {
    fbox(out, 'carved', F, u - half - 0.5, u + half + 0.5, y + h, y + h + 0.3, 0, 0.46, c, { bottom: true });
    const [A, B, T] = [F.P(u - half - 0.5, y + h + 0.3, 0.46), F.P(u + half + 0.5, y + h + 0.3, 0.46), F.P(u, y + h + 1.05, 0.46)];
    const [a, b, t] = [F.P(u - half - 0.5, y + h + 0.3, 0), F.P(u + half + 0.5, y + h + 0.3, 0), F.P(u, y + h + 1.05, 0)];
    tri(out, 'carved', A, B, T, c);
    quad4(out, 'carved', T, B, b, t, shade(c, 1.08));
    quad4(out, 'carved', A, T, t, a, shade(c, 1.08));
    return;
  }
  const ring = roundArch(half + e, 8).map(([a, b]) => [a, h - half + b]);
  for (let i = 0; i + 1 < arch.length; i++) {
    const o = [arch[i], ring[i], ring[i + 1], arch[i + 1]];
    quad4(out, 'carved', ...[o[0], o[3], o[2], o[1]].reverse().map(([a, b]) => F.P(u + a, y + b, 0.24)), c);
    quad4(out, 'carved', F.P(u + ring[i][0], y + ring[i][1], 0), F.P(u + ring[i][0], y + ring[i][1], 0.24), F.P(u + ring[i + 1][0], y + ring[i + 1][1], 0.24), F.P(u + ring[i + 1][0], y + ring[i + 1][1], 0), shade(c, 1.05));
  }
}

/** A granite column of the porticoes: 8.4 m whole, or a stump. */
function granite(out, d, [x, z], y, h, whole, seed) {
  const n = pick(d, 4, 5, 7, 14),
    c = tint(GRANITE, seed, 0.88, 1.12);
  if (d === 3) abox(out, 'carved', [x - 0.68, y - 0.1, z - 0.68], [x + 0.68, y + 0.34, z + 0.68], CARVE, { bottom: false });
  if (d === 3) lathe(out, 'carved', [x, z], [[y + 0.34, 0.66, 0.66], [y + 0.5, 0.66, 0.66], [y + 0.66, 0.5, 0.5]], n, CARVE, { capTop: false });
  lathe(out, 'carved', [x, z], [[y, 0.46, 0.46], [y + (whole ? h - 0.95 : h), 0.42, 0.42]], n, c, { capTop: !whole });
  if (whole) lathe(out, 'carved', [x, z], d < 3 ? [[y + h - 0.95, 0.44, 0.44], [y + h, 0.76, 0.76]] : [[y + h - 0.95, 0.5, 0.5], [y + h - 0.85, 0.44, 0.44], [y + h - 0.35, 0.58, 0.58], [y + h - 0.16, 0.78, 0.78], [y + h, 0.78, 0.78]], n, CARVE);
}

/** The voussoirs round an arch, a hand's breadth proud of the wall. */
function flat3(out, F, m, y, p, q, R) {
  const s = (R + 0.75) / R,
    P = (v, d) => F.P(m + v[0], y + v[1], d),
    [p2, q2] = [p, q].map(([a, b]) => [a * s, b * s]);
  quad4(out, 'carved', P(p, 0.14), P(q, 0.14), P(q2, 0.14), P(p2, 0.14), CARVE);
}

/**
 * One side of the court: piers and exedrae in front of the outer wall. `bays` run along the facade:
 * [kind, width, top height over the court, options]. 'pier' is solid, 'rect' a square room open to the
 * court, 'semi' a round one, 'low' a stretch fallen to its lowest courses.
 */
function exedrae(out, d, F, depth, bays, seed) {
  if (d === 0) {
    // Far off: one long mass, its fallen end lower.
    const L = bays.reduce((sum, b) => sum + b[1], 0),
      gone = bays.filter((b) => b[0] === 'low').reduce((sum, b) => sum + b[1], 0);
    fbox(out, 'block', F, 0, gone ? L - gone - 25 : L, COURT - 0.8, COURT + 9.6, -depth, 0, shade(STONE, 0.94));
    if (gone) fbox(out, 'block', F, L - gone - 25, L - gone, COURT - 0.8, COURT + 5.6, -depth, 0, shade(STONE, 0.94));
    return;
  }
  let u = 0;
  const y0 = COURT - 0.8;
  const pt = (a, e) => {
    const p = F.P(a, 0, -e);
    return [p[0], p[2]];
  };
  for (const [i, [kind, w, h, more = {}]] of bays.entries()) {
    const a = u,
      b = u + w,
      Y = COURT + h,
      k = seed * 50 + i;
    const c = tint(STONE, k, 0.95, 1.06);
    u = b;
    if (kind === 'low') {
      if (d > 0) wall(out, d, pt(a, 0), pt(b, 0), { t: 1.6, y0, p: [[0, COURT + h], [w / 2, COURT + h * 0.5], [w, COURT + h * 0.8]], jag: 0.5, seed: k, color: c });
      continue;
    }
    if (kind === 'pier') {
      extrude(out, 'block', [pt(a, 0), pt(b, 0), pt(b, depth), pt(a, depth)], y0, Y, c);
      const top = more.top ?? 1;
      if (d > 1)
        for (let j = d === 2 ? 1 : 0; j < 3; j++) {
          const p = a + 0.1 + ((w - 0.2) * j) / 3;
          fbox(out, 'block', F, p, p + (w - 0.2) / 3, Y - 0.1, Y + 0.3 + rng(k + j * 7) * 1.5 * top, -depth * mix(0.45, 0.95, rng(k + j)), -0.1 - rng(k + j * 3) * 1.4, tint(c, k + j));
        }
      if (w > 3 && h > 7) {
        const m = w > 9 ? 2 : 1;
        for (let j = 0; j < m; j++) {
          const p = a + (w * (j + 0.5)) / m;
          niche(out, d, F, p, COURT + 1.5, 1.5, 2.9, false, k + j);
          if (h > 9 && d > 1) niche(out, d, F, p, COURT + 6.1, 1.4, 2.3, true, k + j + 3);
        }
      }
      if (d > 1) {
        for (const p of [a + 0.35, b - 0.35]) fbox(out, 'carved', F, p - 0.35, p + 0.35, COURT - 0.2, Math.min(Y, COURT + 9.2), 0, 0.2, shade(CARVE, 1.02));
        if (h > 5.4) fbox(out, 'carved', F, a - 0.1, b + 0.1, COURT + 4.95, COURT + 5.35, 0, 0.42, CARVE, { bottom: true });
        if (h > 9.9) fbox(out, 'carved', F, a - 0.15, b + 0.15, COURT + 9.2, COURT + 9.9, 0, 0.62, CARVE, { bottom: true });
      }
      continue;
    }
    const deep = kind === 'semi' ? w / 2 : depth - 2.2;
    const n = pick(d, 3, 5, 7, 9);
    const arc = kind === 'semi' ? Array.from({ length: n + 1 }, (_, j) => pt((a + b) / 2 - (w / 2) * Math.cos((j / n) * Math.PI), (w / 2) * Math.sin((j / n) * Math.PI))) : [pt(a, 0), pt(a, deep), pt(b, deep), pt(b, 0)];
    if (kind === 'semi') extrude(out, 'block', [...arc, pt(b, depth), pt(a, depth)], y0, Y, c);
    else extrude(out, 'block', [pt(a, deep), pt(b, deep), pt(b, depth), pt(a, depth)], y0, Y, c);
    if (more.arch && d > 0) {
      // The mouth of the half dome: an arch in the front wall, the shell behind it.
      const R = w / 2,
        m = (a + b) / 2,
        spring = COURT + h - 1.5 - R;
      const curve = roundArch(R, pick(d, 0, 4, 6, 10)),
        lid = Y - 0.7;
      const run = curve[0][0] < curve.at(-1)[0] ? curve : [...curve].reverse();
      for (let j = 0; j + 1 < run.length; j++) {
        const [p, q] = [run[j], run[j + 1]];
        quad4(out, 'block', F.P(m + p[0], spring + p[1], 0), F.P(m + q[0], spring + q[1], 0), F.P(m + q[0], lid, 0), F.P(m + p[0], lid, 0), tint(c, k + j, 0.94, 1.05));
        if (d > 1) flat3(out, F, m, spring, p, q, R);
      }
      fbox(out, 'block', F, a, b, lid, Y, -deep - 0.3, 0, c, { bottom: true });
      if (d > 1) {
        const rows = d === 3 ? 4 : 2,
          at = (j, i) => {
            const t = (j / n) * Math.PI,
              e = ((i / rows) * Math.PI) / 2;
            return F.P(m - R * Math.cos(t) * Math.cos(e), spring + R * Math.sin(e), -R * Math.sin(t) * Math.cos(e));
          };
        for (let j = 0; j < n; j++)
          for (let i = 0; i < rows; i++)
            if (i + 1 < rows) quad4(out, 'block', at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i + 1), tint(c, k + j * 3 + i, 0.8, 0.98));
            else tri(out, 'block', at(j, i), at(j + 1, i), at(j, rows), tint(c, k + j * 3 + i, 0.8, 0.98));
        for (let j = 0; j < 3; j++) fbox(out, 'block', F, a + (w * j) / 3, a + (w * (j + 1)) / 3, Y - 0.1, Y + 0.2 + rng(k + j * 5), -deep + rng(k + j) * 2, -0.2 - rng(k + j * 9), tint(c, k + j * 2));
      }
    }
    // Niches in the back of the room, on each facet of the round one.
    if (d > 0 && h > 6) {
      const inner = [];
      if (kind === 'semi') for (let j = 0; j < n; j++) if (d > 1 && j % 2 === 0) inner.push([arc[j], arc[j + 1]]);
      if (kind === 'rect') {
        const m = Math.max(2, Math.round(w / 4));
        for (let j = 0; j < m; j++) inner.push([pt(a + (w * j) / m, deep), pt(a + (w * (j + 1)) / m, deep)]);
      }
      for (const [j, [p, q]] of inner.entries()) {
        const G = facade(p, [q[0] - p[0], q[1] - p[1]]),
          l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        niche(out, d, G, l / 2, COURT + 1.4, Math.min(1.4, l * 0.62), 2.7, false, k + j);
        if (h > 9 && d > 1 && !more.arch) niche(out, d, G, l / 2, COURT + 5.9, Math.min(1.2, l * 0.5), 2, true, k + j + 9);
        if (d === 3 && !more.arch) fbox(out, 'carved', G, 0, l, COURT + 4.75, COURT + 5.1, 0, 0.3, CARVE, { bottom: true });
      }
    }
    if (d > 1 && !more.arch)
      for (let j = d === 2 ? 2 : 0; j < 4; j++) {
        const p = a + (w * j) / 4;
        fbox(out, 'block', F, p, p + w / 4, Y - 0.1, Y + 0.2 + rng(k + j * 5) * 1.4, -depth + 0.1, -Math.max(deep, 1) - 0.4, tint(c, k + j * 2));
      }
    for (const e of more.columns ?? []) {
      const p = pt(a + w * e, 0.7);
      granite(out, d, p, COURT + 0.4, 8.4, true, k + e * 100);
    }
    if (more.columns) {
      const [e0, e1] = more.beam ?? [0, 1];
      fbox(out, 'carved', F, a + w * e0, a + w * e1, COURT + 8.8, COURT + 10.2, -1.3, -0.1, CARVE, { bottom: true });
    }
  }
  return u;
}

/** The floor strip of a fallen portico with the stumps of its granite columns. */
function portico(out, d, F, [a, b], full, seed) {
  if (d === 0) return;
  fbox(out, 'carved', F, a, b, COURT - 0.5, COURT + 0.4, 0, 7, tint(CARVE, seed, 0.9, 1));
  if (d > 1) fbox(out, 'carved', F, a, b, COURT - 0.5, COURT + 0.2, 7, 7.5, shade(CARVE, 0.95));
  if (d < 2) return;
  const n = Math.round((b - a) / 3.05);
  for (let i = 0; i < n; i++) {
    const k = seed * 91 + i * 13,
      r = rng(k);
    if (r > 0.45 || (d === 2 && r > 0.3)) continue;
    const p = F.P(a + ((b - a) * (i + 0.5)) / n, 0, 6);
    granite(out, d, [p[0], p[2]], COURT + 0.4, full.includes(i) ? 8.4 : 0.8 + rng(k + 5) * 2.6, full.includes(i), k);
  }
}

function basin(out, d, [x0, z0, x1, z1]) {
  const t = 0.85,
    y = COURT - 0.3,
    Y = COURT + 1.15,
    ring = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]],
    hole = [[x0 + t, z0 + t], [x1 - t, z0 + t], [x1 - t, z1 - t], [x0 + t, z1 - t]];
  if (d === 0) return;
  extrude(out, 'carved', ring, y, Y, PALE, { holes: [hole] });
  quad4(out, 'ground', [x0 + t, COURT + 0.12, z1 - t], [x1 - t, COURT + 0.12, z1 - t], [x1 - t, COURT + 0.12, z0 + t], [x0 + t, COURT + 0.12, z0 + t], shade(EARTH, 0.72));
  if (d < 2) return;
  // Carved panels between little piers round the outside.
  for (const [a, b] of [[ring[3], ring[2]], [ring[1], ring[0]]]) {
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      n = d === 3 ? 12 : 6;
    for (let i = 0; i <= n; i++) {
      const u = mix(0.25, x1 - x0 - 0.25, i / n);
      fbox(out, 'carved', F, u - 0.24, u + 0.24, y, Y - 0.24, 0, 0.16, CARVE);
    }
    fbox(out, 'carved', F, -0.1, x1 - x0 + 0.1, Y - 0.24, Y + 0.02, 0, 0.26, CARVE, { bottom: true });
  }
}

function altars(out, d) {
  const y = COURT - 0.4;
  // The small altar before the temple stair: a block of masonry on a plinth, its top broken.
  abox(out, 'carved', [26.4, y, -2.6], [37.8, COURT + 0.9, 6.4], CARVE, { bottom: false });
  const S = facade([27.4, 5.4], [1, 0]),
    N = facade([36.8, -1.6], [-1, 0]),
    E = facade([36.8, 5.4], [0, -1]),
    W = facade([27.4, -1.6], [0, 1]);
  abox(out, 'block', [27.4, COURT + 0.8, -1.6], [36.8, COURT + 5, 5.4], STONE, { bottom: false });
  if (d > 0) {
    abox(out, 'block', [27.4, COURT + 4.9, -1.6], [33.4, COURT + 6.1, 5.4], tint(STONE, 5), { bottom: false });
    niche(out, d, S, 4.7, COURT + 1.9, 1.6, 2.7, false, 3);
    niche(out, d, W, 3.5, COURT + 1.9, 1.6, 2.7, false, 4);
    abox(out, 'carved', [37.6, y, 0.3], [42.2, COURT + 1.7, 6.3], tint(CARVE, 8, 0.85, 0.95), { bottom: false });
  }
  if (d > 1) {
    for (const [i, [F, l]] of [[S, 9.4], [N, 9.4], [E, 7], [W, 7]].entries()) {
      courses(out, F, [0.1, l - 0.1], [COURT + 1, COURT + 4.8], () => 99, { size: d === 3 ? [1.7, 0.9] : [3, 1.8], seed: 70 + i, keep: 0.55, holes: i === 0 || i === 3 ? [[l / 2 - 1.4, l / 2 + 1.4, COURT + 1.4, COURT + 5]] : [] });
      fbox(out, 'carved', F, -0.15, l + 0.15, COURT + 4.7, COURT + 5.02, 0, 0.3, CARVE, { bottom: true });
    }
  }
  // The great altar: its stepped base with the core of the tower on it.
  const tiers = d === 0 ? [[53.3, -5.5, 65.5, 13, 2.2]] : [[51.9, -6.6, 66.6, 14.2, 0.55], [53, -5.5, 65.5, 13, 1.5], [54.2, -4.6, 65.2, 11.2, 2.4]];
  for (const [i, [a, b, e, f, h]] of tiers.entries())
    abox(out, 'carved', [a, y, b], [e, COURT + h, f], tint(CARVE, i + 90, 0.88, 1.02), { bottom: false });
  // What is left of the tower itself: three stumps of masonry of different heights, open between.
  const stumps = [[56.2, -3.4, 63.8, -0.4, 4.6], [56.2, -0.5, 59.4, 5.4, 5.9], [60.9, 1.2, 64.4, 8.4, 3.9], [56.4, 6.8, 60, 9.8, 3.2]];
  for (const [i, [a, b, e, f, h]] of stumps.entries())
    if (d > 0 || i === 1) {
      abox(out, 'block', [a, COURT + 1.4, b], [e, COURT + h, f], tint(STONE, i + 77), { bottom: false });
      if (d < 2) continue;
      abox(out, 'block', [mix(a, e, 0.1 + 0.3 * rng(i)), COURT + h - 0.1, mix(b, f, 0.15)], [mix(a, e, 0.75), COURT + h + 0.7 + rng(i + 9) * 0.5, mix(b, f, 0.6)], tint(STONE, i + 97), { bottom: false });
      if (d === 3) courses(out, facade([a, f], [1, 0]), [0.1, e - a - 0.1], [COURT + 2.4, COURT + h], () => 99, { size: [1.5, 0.8], seed: 140 + i, keep: 0.6 });
      if (d === 3) courses(out, facade([a, b], [0, 1]), [0.1, f - b - 0.1], [COURT + 2.4, COURT + h], () => 99, { size: [1.5, 0.8], seed: 150 + i, keep: 0.6 });
    }
  rubble(out, d, [54.5, -4.4, 65, 11], COURT + 2.4, 26, 11, { size: [0.7, 1.7] });
  // Foundations east of it: rows of long blocks, never more than knee to head high.
  if (d === 1) for (const z of [-5, 5.6, 16]) abox(out, 'carved', [71, y, z], [93.5, COURT + 1, z + 2.2], CARVE, { bottom: false });
  if (d > 1)
    for (let i = 0; i < 6; i++)
      wall(out, d, [70 + (i % 2) * 1.6, -6.2 + i * 5.2], [94.5 - (i % 3) * 2, -6.2 + i * 5.2], { t: 1.7, y0: y, p: [[0, COURT + 1], [8, COURT + 0.4], [16, COURT + 1.3], [24, COURT + 0.6]], jag: 0.4, seed: 120 + i, color: shade(CARVE, 0.92), step: pick(d, 24, 12, 6, 2.6) });
  rubble(out, d, [68, -8, 97, 23], COURT, 70, 12, { size: [0.7, 1.9] });
}

function court(out, d) {
  // Court, forecourt and propylaea stand on one platform; only its walls show from outside.
  const ring = [
    [-1.7, -59.3], [122.3, -59.3], [122.3, -33.4], [131.6, -37.5], [145.8, -28.6], [156.6, -28.6], [156.6, -38.3],
    [172.2, -38.3], [172.2, 35.6], [156.6, 35.6], [156.6, 26], [145.5, 27.4], [130.6, 36], [117, 30.6], [117, 56.8], [-1.7, 56.8],
  ];
  extrude(out, 'block', ring, FOOT, COURT, STONE, { topSlot: 'ground', topColor: EARTH });
  patches(out, d, [14, -43, 97, 39], COURT, 5, 500, 0.6);
  patches(out, d, [112, -18, 150, 17], COURT, 5, 700, 0.6);

  const N = facade([6.9, -50.6], [1, 0]),
    S = facade([99.2, 46.6], [-1, 0]),
    E = facade([99.2, -50.6], [0, 1]);
  // North side: the best kept, two storeys of niches under the medieval wall.
  exedrae(out, d, N, 6.7, [
    ['pier', 3.6, 6], ['rect', 14, 7.4], ['pier', 4.4, 9.4], ['semi', 11, 10.4, { columns: [0.33, 0.67], beam: [0, 1] }], ['pier', 5, 11],
    ['rect', 16.4, 10.4, { columns: [0.2, 0.4, 0.6, 0.8] }], ['pier', 5, 11.2], ['semi', 11, 10.4], ['pier', 4.4, 10.6], ['rect', 14, 9.6], ['pier', 3.6, 10],
  ], 1);
  // South side: ruined to its footings in the west.
  exedrae(out, d, S, 7.9, [
    ['pier', 3.6, 10], ['rect', 14, 9.4], ['pier', 4.4, 10.4], ['semi', 11, 9.6], ['pier', 5, 9], ['rect', 16.4, 6.2], ['pier', 5, 6.4], ['low', 12, 2.6], ['pier', 4, 3.4, { top: 0.6 }], ['low', 17, 1.4],
  ], 2);
  // East side, either side of the way in from the forecourt.
  exedrae(out, d, E, 9.4, [['pier', 5.6, 10], ['semi', 10, 9.8, { arch: true }], ['pier', 6.4, 9.6], ['rect', 7.2, 7.6], ['pier', 4, 9.8]], 3);
  exedrae(out, d, facade([99.2, 13.4], [0, 1]), 9.4, [['pier', 4, 9.4], ['rect', 7.2, 7], ['pier', 6.4, 9.8], ['semi', 10, 9.6, { arch: true }], ['pier', 5.6, 9.8]], 4);
  portico(out, d, N, [2, 90], [], 21);
  portico(out, d, S, [2, 90], [], 22);
  portico(out, d, E, [8, 34], [], 23);
  portico(out, d, E, [64, 90], [], 24);

  // The outer walls, medieval above, battlements on the north.
  wall(out, d, [122.4, -59.5], [-1.8, -59.5], { t: 2.3, p: [[0, 17], [22, 17.6], [40, 18.2], [70, 18], [96, 17.2], [112, 15], [124, 16.4]], crenel: 16.4, seed: 6, front: 0.2, back: COURT + 7, size: [2.3, 1.3] });
  wall(out, d, [-1.8, -59.5], [-1.8, -34.4], { t: 2.2, p: [[0, 16.4], [12, 14], [25, 15.6]], seed: 7, front: 0.2, back: COURT });
  wall(out, d, [122.4, -33], [122.4, -59.5], { t: 2.2, p: [[0, 14.6], [14, 13], [26.5, 17]], seed: 8, front: 0.2, back: COURT });
  wall(out, d, [-1.8, 57], [117.2, 57], { t: 2.2, p: [[0, 6.6], [22, 6.8], [38, 9], [50, 12.4], [66, 14.2], [96, 15.2], [119, 14]], jag: 1.2, seed: 9, front: 0.2, back: COURT, size: [2.3, 1.3] });
  wall(out, d, [117.2, 57], [117.2, 30.6], { t: 2.2, p: [[0, 14.4], [15, 12.6], [26, 13.6]], seed: 10, front: 0.2, back: COURT });

  altars(out, d);
  basin(out, d, [33.3, -32.9, 51.9, -27.9]);
  basin(out, d, [37.3, 31.5, 55.9, 36.4]);
  // The one granite column that stands free, on a pedestal.
  if (d > 0) abox(out, 'carved', [55, COURT - 0.3, -22], [57, COURT + 1.5, -20], CARVE, { bottom: false });
  if (d > 0) granite(out, d, [56, -21], COURT + 1.5, 8.2, false, 5);
  rubble(out, d, [12, -43, 97, -34.5], COURT + 0.15, 90, 13, { size: [0.6, 1.9] });
  rubble(out, d, [18, 24, 97, 39], COURT + 0.1, 100, 14, { size: [0.6, 2] });
  rubble(out, d, [90, -34, 98.5, -18], COURT, 22, 15);
  for (const [i, [x, z, a]] of [[22, -38, 0.2], [74, -36, 1.1], [83, 33, 0.5], [66, 27, 2.2], [30, 36, 0.1], [88, -14, 1.4]].entries())
    drum(out, d, [x, z], COURT, 0.44, 3.6 + rng(i) * 3, a, tint(GRANITE, i, 0.9, 1.15));
}

// ------------------------------------------------------------- forecourt and propylaea

function forecourt(out, d) {
  // Outer walls of the hexagon: north side high, south side lower.
  const north = [[156.8, -28.8], [145.8, -28.8], [131.6, -37.7], [122.3, -33.4]],
    south = [[117.2, 30.8], [130.6, 36.2], [145.5, 27.6], [156.7, 26.2]];
  const p = [[[0, 16], [11, 17.5]], [[0, 17.4], [16.8, 18]], [[0, 18], [10.2, 15]]],
    q = [[[0, 13], [14.4, 14.6]], [[0, 14.6], [9, 11], [17.2, 13]], [[0, 13], [11.3, 14]]];
  for (let i = 0; i < 3; i++) {
    const L = Math.hypot(north[i + 1][0] - north[i][0], north[i + 1][1] - north[i][1]);
    const windows = i === 1 ? [[4, 5.3, COURT + 6.4, COURT + 8.6], [7.6, 8.9, COURT + 6.4, COURT + 8.6], [11.2, 12.5, COURT + 6.4, COURT + 8.6]] : [];
    wall(out, d, north[i], north[i + 1], { t: 2.2, p: p[i], jag: 1.1, seed: 30 + i, front: 0.2, back: COURT, holes: windows });
    if (d > 1 && L > 14) {
      const B = facade([north[i + 1][0], north[i + 1][1]], [north[i][0] - north[i + 1][0], north[i][1] - north[i + 1][1]]);
      const G = { ...B, P: (u, y, e = 0) => B.P(u, y, e + 2.2) };
      for (const u of [4.6, 8.4, 12.2]) niche(out, d, G, u, COURT + 0.4, 2.4, 3.9, false, u);
    }
    wall(out, d, south[i], south[i + 1], { t: 2.2, p: q[i], jag: 1.1, seed: 40 + i, front: 0.2, back: COURT });
  }
  // The wall towards the Great Court: two high fragments with doorways, the middle door gone.
  wall(out, d, [111, 14], [111, -17], { t: 2.4, y0: COURT - 0.5, p: [[0, 14.8], [9.4, 15.6], [10.4, 7.2], [20, 6.6], [21, 14.2], [31, 16.4]], seed: 50, front: COURT, back: COURT, holes: [[3, 5.6, COURT, COURT + 5], [25, 27.6, COURT, COURT + 5.2]] });
  // Its inner ring of columns: a hexagonal step with stumps.
  if (d > 0) {
    const c = [131.2, -0.8],
      ring = (r) => Array.from({ length: 6 }, (_, i) => [c[0] + r * Math.sin((i * Math.PI) / 3), c[1] + r * Math.cos((i * Math.PI) / 3)]);
    extrude(out, 'carved', ring(19), COURT - 0.4, COURT + 0.35, tint(CARVE, 3, 0.86, 0.94), { holes: [ring(15.4)] });
    const at = ring(17);
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        const k = 900 + i * 17 + j * 5;
        if (d === 1 || rng(k) > (d === 2 ? 0.4 : 0.55)) continue;
        const t = (j + 0.5) / 4,
          a = at[i],
          b = at[(i + 1) % 6];
        granite(out, d, [mix(a[0], b[0], t), mix(a[1], b[1], t)], COURT + 0.35, 0.7 + rng(k + 2) * 2.4, false, k);
      }
  }
  rubble(out, d, [114, -24, 154, 22], COURT, 110, 16, { size: [0.7, 2.2] });
}

function propylaea(out, d) {
  const DECK = COURT,
    X = 172.4;
  const east = facade([X, 35.8], [0, -1]);
  // The front of the terrace: great squared blocks below the column bases.
  if (d > 1) courses(out, east, [0.1, 74.1], [FOOT + 0.6, DECK], () => 99, { size: d === 3 ? [2.6, 1.35] : [5, 2.2], seed: 55, color: CORE, keep: 0.8, holes: [[29.6, 44.6, -9, 99]] });
  if (d > 0) fbox(out, 'carved', east, 10.6, 63.6, DECK - 0.4, DECK + 0.05, -3.4, 0.18, CARVE, { bottom: true });
  // Back wall with its three doorways.
  wall(out, d, [159.3, 25], [159.3, -27.6], { t: 2.4, y0: DECK - 0.5, p: [[0, 12.6], [9, 13.4], [20, 12], [27, 14.8], [38, 14.8], [52.6, 15.6]], crenel: 14.7, seed: 56, front: DECK, back: DECK, holes: [[9.4, 11.6, DECK, DECK + 4], [23.9, 28.3, DECK, DECK + 6], [41, 43.2, DECK, DECK + 4]] });
  // Two towers. The northern keeps broken walls that end in high points.
  const tower = (z0, z1, front, side, other, rear, seed) => {
    if (d === 0) {
      const Y = Math.min(front[0][1], front.at(-1)[1]);
      abox(out, 'block', [157, FOOT, z0], [X, Y, z1], STONE, { bottom: false });
      if (seed === 60) abox(out, 'block', [165, Y - 0.1, z0], [X, 20, z0 + 4], STONE, { bottom: false });
      return;
    }
    wall(out, d, [X, z1], [X, z0], { t: 2, p: front, jag: 1.3, seed, front: 0.4, back: DECK });
    wall(out, d, [X, z0], [157, z0], { t: 2, p: side, jag: 1.2, seed: seed + 1, front: 0.4, back: DECK });
    wall(out, d, [157, z0], [157, z1], { t: 2, p: rear, jag: 1, seed: seed + 2, front: DECK, back: DECK });
    wall(out, d, [157, z1], [X, z1], { t: 2, y0: DECK - 0.6, p: other, jag: 1.2, seed: seed + 3, front: DECK, back: DECK, holes: [[7, 9, DECK, DECK + 4.2]] });
  };
  tower(-38.4, -27.4, [[0, 14], [5, 17], [11, 21.6]], [[0, 21.4], [7, 18], [15.4, 17]], [[0, 16], [6, 21], [10, 17.6], [15.4, 13.6]], [[0, 17], [11, 16]], 60);
  tower(24.8, 35.7, [[0, 15.4], [6, 13.4], [10.9, 12]], [[0, 12], [8, 15], [15.4, 13.4]], [[0, 13], [15.4, 15.4]], [[0, 13.4], [10.9, 13]], 70);
  if (d > 1) {
    niche(out, d, east, 67.4, DECK + 1.4, 1.5, 2.8, false, 5);
    niche(out, d, east, 5.4, DECK + 1.4, 1.5, 2.8, false, 6);
    for (const u of [0, 63.2]) {
      fbox(out, 'carved', east, u - 0.1, u + 11.1, DECK - 0.35, DECK + 0.1, 0, 0.35, CARVE, { bottom: true });
      fbox(out, 'carved', east, u - 0.1, u + 11.1, DECK + 5.2, DECK + 5.7, 0, 0.4, CARVE, { bottom: true });
    }
  }
  // Twelve columns stood between them: four still do, under their architrave.
  const z = (i) => -24.6 + i * 3.93;
  for (let i = 0; i < 12; i++) {
    const at = [170.6, z(i)],
      whole = i > 1 && i < 6;
    if (d === 0 && !whole) continue;
    const c = tint(CARVE, i + 33, 0.88, 1.02);
    if (d > 0) abox(out, 'carved', [at[0] - 0.95, DECK - 0.3, at[1] - 0.95], [at[0] + 0.95, DECK + 1.1, at[1] + 0.95], c, { bottom: false });
    const n = pick(d, 4, 6, 8, 16);
    if (d > 1) lathe(out, 'carved', at, [[DECK + 1.1, 0.85, 0.85], [DECK + 1.35, 0.85, 0.85], [DECK + 1.6, 0.6, 0.6]], n, c, { capTop: i > 5 });
    if (i > 5) continue;
    const Y = whole ? DECK + (d === 0 ? 9.7 : 8.7) : DECK + 1.6 + pick(i, 3.2, 2.7);
    lathe(out, 'carved', at, [[DECK + (d === 0 ? 0 : 1), 0.55, 0.55], [Y, 0.49, 0.49]], n, tint(GRANITE, i * 7, 0.94, 1.12), { capTop: !whole });
    if (whole && d > 0) lathe(out, 'carved', at, [[Y, 0.54, 0.54], [Y + 0.5, 0.58, 0.58], [Y + 1, 0.8, 0.8]], n, c);
  }
  const A = facade([171.3, z(5) + 0.9], [0, -1]),
    L = z(5) - z(2) + 1.8;
  fbox(out, 'carved', A, 0, L, DECK + 9.7, DECK + 11, -1.4, 0, CARVE, { bottom: true });
  if (d > 1) {
    fbox(out, 'carved', A, -0.1, L + 0.1, DECK + 10.6, DECK + 11.02, -1.55, 0.16, shade(CARVE, 1.06), { bottom: true });
    for (const [u, w, h] of [[2.6, 1.3, 1], [4.8, 2, 1.9], [7.4, 1.6, 1.5]]) fbox(out, 'carved', A, u, u + w, DECK + 10.95, DECK + 11 + h, -1.3, 0.3, tint(PALE, u), { bottom: false });
  }
  // The rebuilt stair in the middle, between low walls.
  const u0 = 35.8 + 1.3 - 6.5;
  stair(out, d, east, [u0, u0 + 13], [-0.4, DECK], [[11, 4.4, 1.6], [11, 4.6, 0.8]], PALE, 80);
  for (const u of d === 0 ? [] : [u0 - 0.9, u0 + 12.9]) {
    const n = pick(d, 1, 2, 4, 6);
    for (let i = 0; i < n; i++) fbox(out, 'block', east, u, u + 1, FOOT, mix(DECK + 0.9, 0.9, d === 0 ? 0.4 : (i + 0.4) / n), (11.6 * i) / n, (11.6 * (i + 1)) / n, tint(STONE, i + 5));
  }
}

// --------------------------------------------------------------------- medieval works, south

function medieval(out, d) {
  // The Mamluk tower at the south-east corner of the Temple of Bacchus: 24 m square, blind, blunt.
  const [x0, z0, x1, z1] = [22.3, 98.6, 45.4, 122.4],
    foot = -6.5;
  const slits = (u) => [[u - 0.25, u + 0.25, 5.4, 7.6]];
  const top = [[[0, 15.4], [10, 16], [24, 15]], [[0, 15], [16, 15.8], [23, 13.6]], [[0, 13.6], [12, 15.2], [24, 15.8]], [[0, 15.8], [9, 14.2], [23, 15.4]]];
  const corners = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  abox(out, 'block', [x0 + 0.5, foot, z0 + 0.5], [x1 - 0.5, 13.1, z1 - 0.5], tint(CORE, 5), { bottom: false });
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4];
    const F = wall(out, d, a, b, { t: 1.6, y0: foot, p: top[i], jag: 0.7, seed: 84 + i, color: tint(STONE, i + 2, 0.94, 1.02), front: -2.4, size: [1.9, 1.05], step: pick(d, 99, 8, 3.4, 2) });
    if (d > 0)
      for (const u of [6.4, 16.6])
        for (const [, , y, Y] of slits(u)) flat(out, 'block', F, u - 0.3, u + 0.3, y, Y, 0.13, DARK);
  }
  // The wall round the yard of the Temple of Bacchus, west side, with its bastion.
  const line = [[-102.2, 56.6], [-76.7, 109.4], [-79.9, 114.7], [-70.3, 120.9], [-64.6, 111.9], [-46, 111]];
  wall(out, d, [-100.8, 31], line[0], { t: 2, y0: -6.5, p: [[0, 13], [8, 10], [25.6, 8.4]], jag: 1, seed: 90, front: -2, back: -2 });
  const h = [[[0, 8.4], [30, 5], [58.6, 5.6]], [[0, 5.8], [6, 6]], [[0, 6], [11, 5.4]], [[0, 5.4], [10, 3.4]], [[0, 3], [18.6, 1.4]]];
  for (let i = 0; i + 1 < line.length; i++) if (d > 0 || i === 0) wall(out, d, line[i], line[i + 1], { t: 1.9, y0: -7.5, p: h[i], jag: 0.8, seed: 91 + i, front: -4.6, back: i === 0 ? -4.2 : undefined, size: [1.9, 1.05] });
  if (d === 0) return;
  // Rooms west of the temple, and the yard's low walls on the east.
  const rooms = [[-68.5, 72.8], [-81.4, 74.4], [-72.6, 104.6]];
  wall(out, d, rooms[1], rooms[0], { t: 1.8, y0: -7, p: [[0, -0.6], [7, -1.6], [13, 0.4]], jag: 0.9, seed: 97, front: -4 });
  wall(out, d, rooms[1], rooms[2], { t: 1.8, y0: -7.5, p: [[0, -0.6], [10, -2], [20, -0.8], [31, -2.4]], jag: 1, seed: 98, back: -4.4 });
  wall(out, d, [51.3, 107.6], [100, 106.1], { t: 1.5, y0: -4, p: [[0, 3], [20, 2.4], [48.7, 1.8]], jag: 0.5, seed: 99, front: 0 });
  wall(out, d, [127.2, 71.5], [127.4, 50], { t: 1.5, y0: -2, p: [[0, 3.4], [21.5, 4]], jag: 0.5, seed: 100, front: 0.4 });
  // Two groups of Roman foundations farther south: only their mapped outlines, knee to breast high.
  const low = (points, closed, seed) => {
    for (let i = 0; i + 1 < points.length + (closed ? 1 : 0); i++) {
      const [a, A] = points[i],
        [b, B] = points[(i + 1) % points.length],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      wall(out, d, a, b, { t: 1.3, y0: -9, p: [[0, A + 1.6], [L / 2, (A + B) / 2 + 1], [L, B + 1.6]], jag: 0.5, seed: seed + i, color: PALE, step: pick(d, 40, 20, 7, 3) });
    }
  };
  low([[[9.6, 188.4], -2.6], [[-22.4, 169.2], -3], [[-43.4, 186.6], -3], [[-22.7, 217.5], -1.6]], true, 200);
  if (d > 1) low([[[-34, 178], -3], [[-6, 203], -2.2]], false, 210);
  low([[[-59.6, 174.5], -4], [[-71.9, 174.4], -4.3], [[-79.7, 159.9], -5], [[-101.3, 170.3], -5], [[-94.5, 190.7], -4.2], [[-79, 213.9], -3.2], [[-57.8, 209.5], -2.9]], true, 220);
  if (d > 1) low([[[-97, 182], -4.6], [[-59, 188], -3.8]], false, 230);
}

function build(out, d) {
  temple(out, d);
  court(out, d);
  forecourt(out, d);
  propylaea(out, d);
  medieval(out, d);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['ground', 'block', 'carved'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
