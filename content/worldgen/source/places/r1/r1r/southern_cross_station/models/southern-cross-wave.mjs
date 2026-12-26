/**
 * Southern Cross Station: the rolling roof over the platforms, its five light strips, the
 * forked columns under them, the glazed street fronts, the open corner toward Collins Street and
 * Spencer Street, and the platforms.
 * Local +Z faces Spencer Street, +X runs north along the tracks; y = 0 is 8.0 m above sea level,
 * just under the rails.
 */
import {
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';

export const surfaces = {
  roof: { graph: 'metal_painted', slot: 'roof', metallic: 0.05, roughness: 0.6 },
  strip: { localRef: 'palette:#ffffff', slot: 'window', metallic: 0.05, roughness: 0.35 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.05, roughness: 0.55 },
  slab: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
};

/**
 * Roof heights in decimeters above y = 0, sampled from the City of Melbourne 3D point cloud 2018
 * (CC BY 4.0). One row for each line across the tracks (X0..X1), one column for each roof line
 * (see `lines`).
 */
const HEIGHTS = [
  [
    180, 176, 181, 189, 199, 208, 209, 207, 196, 186, 179, 179, 189, 199, 208, 210, 207, 199, 186,
    180, 179, 192, 204, 210, 207, 197, 183, 181, 181, 181, 179, 179, 179, 179, 183,
  ],
  [
    183, 181, 180, 188, 199, 209, 212, 209, 200, 189, 180, 179, 188, 199, 209, 213, 210, 202, 189,
    180, 178, 191, 204, 212, 209, 197, 183, 181, 181, 180, 180, 179, 179, 180, 183,
  ],
  [
    187, 185, 181, 191, 203, 214, 218, 215, 205, 193, 181, 181, 190, 203, 216, 222, 219, 208, 193,
    181, 179, 194, 208, 216, 214, 199, 184, 180, 180, 180, 180, 179, 179, 181, 185,
  ],
  [
    190, 188, 183, 196, 212, 225, 228, 226, 213, 198, 184, 182, 193, 209, 224, 232, 228, 214, 197,
    184, 181, 199, 216, 225, 223, 206, 186, 182, 181, 181, 181, 181, 181, 185, 188,
  ],
  [
    194, 192, 187, 202, 221, 237, 244, 240, 223, 204, 188, 186, 196, 212, 227, 234, 230, 216, 201,
    188, 184, 205, 229, 240, 238, 215, 191, 184, 185, 184, 185, 185, 186, 189, 192,
  ],
  [
    196, 197, 191, 206, 226, 246, 260, 252, 230, 209, 191, 189, 198, 212, 223, 229, 226, 214, 202,
    191, 188, 211, 241, 257, 251, 221, 195, 188, 189, 189, 189, 189, 190, 192, 196,
  ],
  [
    196, 197, 191, 205, 226, 247, 261, 252, 231, 210, 192, 190, 199, 210, 222, 228, 225, 214, 202,
    192, 190, 212, 243, 260, 253, 221, 195, 190, 191, 191, 191, 191, 191, 193, 196,
  ],
  [
    193, 194, 187, 200, 221, 239, 249, 242, 225, 205, 190, 186, 197, 212, 227, 235, 231, 218, 203,
    189, 188, 208, 234, 246, 240, 215, 191, 187, 189, 189, 189, 189, 189, 190, 193,
  ],
  [
    189, 189, 183, 194, 211, 227, 234, 229, 215, 198, 185, 182, 196, 216, 237, 249, 242, 222, 202,
    185, 184, 200, 219, 228, 224, 206, 185, 181, 184, 185, 185, 185, 185, 186, 189,
  ],
  [
    184, 184, 180, 190, 203, 218, 223, 219, 207, 193, 182, 179, 195, 219, 245, 263, 253, 226, 201,
    181, 180, 194, 210, 217, 213, 200, 182, 178, 180, 181, 182, 182, 181, 183, 186,
  ],
  [
    184, 183, 180, 190, 203, 217, 221, 218, 207, 193, 182, 180, 195, 220, 246, 263, 255, 226, 200,
    181, 180, 195, 209, 215, 212, 199, 182, 178, 181, 181, 182, 181, 181, 183, 186,
  ],
  [
    187, 187, 183, 196, 211, 227, 231, 227, 215, 200, 185, 184, 196, 218, 239, 250, 246, 223, 201,
    184, 183, 200, 217, 225, 221, 204, 186, 180, 184, 185, 185, 184, 185, 186, 189,
  ],
  [
    193, 193, 188, 203, 221, 240, 247, 241, 225, 207, 190, 189, 198, 216, 231, 237, 235, 219, 202,
    189, 188, 208, 231, 244, 237, 212, 190, 184, 188, 190, 190, 189, 189, 190, 194,
  ],
  [
    196, 196, 191, 206, 226, 247, 261, 251, 231, 210, 193, 192, 199, 213, 224, 230, 228, 215, 202,
    192, 191, 213, 243, 260, 251, 218, 193, 188, 192, 194, 194, 193, 193, 194, 197,
  ],
  [
    189, 189, 185, 200, 222, 244, 259, 249, 227, 204, 188, 184, 195, 210, 222, 228, 225, 212, 197,
    187, 185, 208, 241, 258, 250, 217, 192, 188, 191, 193, 194, 193, 192, 193, 196,
  ],
  [
    171, 172, 168, 183, 207, 230, 241, 235, 213, 189, 171, 165, 183, 207, 225, 234, 229, 211, 187,
    170, 167, 190, 223, 238, 231, 205, 184, 179, 183, 186, 188, 186, 184, 185, 189,
  ],
  [
    148, 149, 144, 162, 187, 211, 221, 217, 195, 168, 149, 142, 167, 203, 234, 248, 240, 212, 174,
    147, 144, 168, 199, 213, 207, 189, 173, 167, 173, 177, 179, 176, 173, 174, 177,
  ],
  [
    129, 129, 126, 145, 172, 197, 208, 203, 181, 152, 130, 125, 153, 200, 244, 262, 251, 211, 161,
    127, 126, 152, 183, 196, 192, 179, 164, 160, 166, 171, 172, 170, 164, 165, 168,
  ],
  [
    122, 122, 120, 141, 170, 197, 208, 202, 179, 150, 122, 120, 145, 195, 241, 260, 250, 204, 153,
    121, 121, 148, 180, 193, 189, 177, 163, 160, 166, 172, 173, 169, 162, 163, 166,
  ],
  [
    125, 125, 122, 147, 178, 209, 220, 213, 188, 156, 126, 124, 144, 186, 225, 241, 233, 194, 150,
    124, 125, 155, 189, 203, 198, 183, 167, 164, 171, 178, 179, 176, 166, 167, 170,
  ],
  [
    133, 133, 128, 154, 190, 226, 241, 231, 202, 163, 133, 131, 147, 179, 208, 220, 213, 185, 152,
    131, 131, 166, 206, 220, 214, 192, 173, 170, 179, 188, 189, 184, 173, 173, 176,
  ],
  [
    137, 137, 134, 158, 198, 238, 258, 248, 212, 167, 137, 136, 150, 175, 197, 207, 201, 181, 155,
    136, 135, 174, 220, 236, 227, 198, 177, 175, 186, 196, 199, 189, 178, 177, 180,
  ],
  [
    137, 137, 134, 156, 197, 237, 258, 248, 212, 167, 137, 136, 151, 176, 197, 208, 201, 181, 154,
    137, 135, 174, 220, 235, 227, 197, 177, 176, 187, 199, 201, 188, 178, 177, 180,
  ],
  [
    132, 132, 129, 152, 189, 225, 240, 232, 201, 163, 133, 129, 148, 182, 207, 221, 212, 187, 153,
    133, 130, 165, 205, 220, 213, 189, 173, 171, 182, 196, 197, 183, 174, 173, 176,
  ],
  [
    126, 126, 123, 144, 177, 208, 220, 213, 187, 155, 126, 122, 146, 190, 227, 242, 231, 197, 152,
    126, 123, 155, 189, 202, 197, 180, 166, 165, 177, 191, 192, 177, 167, 167, 170,
  ],
  [
    121, 121, 119, 139, 168, 196, 208, 201, 178, 149, 122, 118, 146, 195, 243, 260, 248, 205, 152,
    121, 119, 148, 180, 192, 188, 175, 162, 161, 174, 187, 188, 174, 163, 162, 166,
  ],
  [
    121, 121, 118, 140, 170, 198, 210, 204, 179, 149, 122, 119, 147, 194, 243, 259, 247, 204, 152,
    121, 120, 148, 180, 193, 189, 176, 162, 162, 175, 186, 188, 174, 163, 163, 167,
  ],
  [
    126, 126, 122, 146, 180, 212, 225, 218, 190, 156, 127, 125, 147, 188, 226, 240, 230, 196, 151,
    126, 125, 156, 191, 204, 199, 181, 166, 166, 179, 190, 191, 178, 168, 168, 171,
  ],
  [
    132, 132, 129, 152, 192, 230, 245, 237, 203, 164, 133, 132, 148, 179, 207, 219, 211, 185, 152,
    132, 131, 167, 209, 222, 214, 190, 173, 172, 185, 196, 196, 184, 174, 174, 177,
  ],
  [
    137, 137, 134, 156, 200, 239, 261, 250, 213, 169, 137, 137, 151, 174, 196, 207, 200, 178, 153,
    137, 136, 173, 221, 237, 226, 198, 177, 177, 190, 203, 203, 188, 178, 178, 181,
  ],
  [
    137, 137, 133, 154, 197, 236, 259, 248, 212, 168, 137, 135, 151, 176, 196, 208, 201, 178, 153,
    137, 135, 170, 219, 235, 224, 197, 177, 176, 193, 212, 210, 190, 178, 177, 180,
  ],
  [
    131, 131, 128, 148, 185, 223, 240, 231, 201, 162, 132, 129, 149, 183, 209, 222, 213, 184, 152,
    132, 130, 162, 205, 218, 209, 189, 172, 170, 195, 221, 218, 192, 173, 173, 176,
  ],
  [
    124, 124, 121, 141, 172, 206, 219, 213, 187, 153, 125, 121, 147, 190, 228, 243, 232, 194, 151,
    125, 123, 154, 189, 201, 194, 179, 166, 164, 196, 229, 225, 194, 165, 166, 169,
  ],
  [
    120, 120, 119, 137, 164, 195, 206, 202, 178, 148, 122, 119, 148, 196, 243, 261, 249, 205, 154,
    121, 121, 151, 181, 192, 188, 174, 161, 160, 198, 233, 230, 194, 161, 162, 165,
  ],
  [
    126, 126, 126, 144, 170, 197, 208, 204, 181, 153, 129, 127, 156, 201, 244, 261, 250, 211, 163,
    128, 130, 157, 185, 195, 191, 176, 163, 163, 200, 234, 232, 195, 164, 165, 168,
  ],
  [
    144, 144, 146, 162, 186, 213, 222, 218, 195, 169, 147, 147, 170, 204, 235, 246, 239, 212, 177,
    148, 151, 172, 202, 211, 206, 186, 173, 173, 204, 230, 230, 199, 174, 175, 177,
  ],
  [
    167, 167, 168, 183, 206, 232, 242, 237, 214, 188, 170, 171, 186, 207, 226, 233, 229, 212, 190,
    171, 174, 193, 226, 237, 228, 201, 184, 185, 207, 226, 225, 204, 185, 186, 188,
  ],
  [
    184, 184, 184, 199, 220, 244, 259, 252, 227, 203, 186, 187, 197, 210, 222, 227, 225, 213, 199,
    188, 189, 210, 245, 258, 246, 212, 190, 191, 209, 224, 223, 206, 191, 192, 195,
  ],
  [
    189, 189, 189, 202, 223, 245, 260, 253, 230, 208, 191, 191, 201, 213, 224, 230, 227, 214, 202,
    192, 192, 215, 248, 259, 247, 214, 191, 191, 210, 227, 226, 207, 191, 192, 195,
  ],
  [
    187, 187, 187, 197, 215, 236, 247, 241, 222, 203, 188, 188, 198, 214, 228, 235, 231, 214, 200,
    189, 188, 209, 237, 245, 236, 209, 187, 187, 210, 232, 231, 208, 187, 188, 191,
  ],
  [
    183, 183, 183, 190, 206, 223, 231, 227, 212, 196, 184, 183, 194, 210, 225, 232, 227, 212, 196,
    184, 183, 200, 223, 230, 222, 200, 183, 183, 206, 230, 229, 204, 184, 184, 187,
  ],
  [
    181, 181, 181, 186, 199, 213, 219, 215, 204, 191, 181, 181, 189, 204, 216, 222, 218, 207, 193,
    181, 180, 194, 212, 219, 212, 194, 181, 180, 200, 220, 219, 198, 182, 181, 184,
  ],
  [
    179, 179, 178, 185, 196, 206, 211, 208, 200, 190, 180, 179, 187, 199, 209, 214, 211, 202, 191,
    180, 179, 191, 207, 212, 206, 192, 180, 179, 197, 212, 211, 194, 181, 180, 183,
  ],
  [
    179, 179, 177, 185, 194, 203, 208, 206, 199, 191, 180, 179, 186, 197, 206, 210, 208, 200, 190,
    180, 178, 190, 204, 210, 206, 192, 180, 179, 194, 207, 208, 193, 180, 180, 183,
  ],
];
const X0 = -110,
  X1 = 102.4,
  NX = HEIGHTS.length,
  EDGE = 108.7;
const HALF = 2.9; // half width of a light strip
/** Center line of the light strips over the platforms, at x. */
const STRIPS = [
  (x) => -25 - 0.219 * (x + 109),
  (x) => 23 - 0.2095 * (x + 109),
  (x) => 67.4 - 0.2114 * (x + 109),
];
const fourth = (x) => 98 - 0.203 * (x + 101);
const westEdge = (x) => -31.7 - 0.198 * (x + 108);
/** Roof lines at x from the tracks' west edge to Spencer Street. */
function lines(x) {
  const r = [westEdge(x)];
  const run = (to, n) => {
    const a = r[r.length - 1];
    for (let k = 1; k < n; k++) r.push(a + ((to - a) * k) / n);
  };
  STRIPS.forEach((center, i) => {
    let lo = center(x) - HALF;
    if (i === 0) lo = Math.max(lo, westEdge(x) + 0.9);
    else run(lo, 8);
    r.push(lo, center(x) + HALF);
  });
  const lo = Math.min(fourth(x) - HALF, 96),
    hi = Math.min(fourth(x) + HALF, 96.6);
  run(lo, 6);
  r.push(lo, hi);
  run(97.2, 5);
  r.push(97.2, 103, EDGE);
  return r;
}
/** Roof fields that are light strips: the field between lines k and k + 1. */
const LIGHT = new Set([1, 10, 19, 26, 32]);
const NZ = 35;

const white = rgb('ebe7de'),
  fascia = rgb('a59a86'),
  under = rgb('b5aa95'),
  rib = rgb('5a554c'),
  glaz = rgb('c3cfda'),
  steel = rgb('b9b7ae'),
  post = rgb('5b6361'),
  glass = rgb('42525c'),
  glassLight = rgb('5b6f7a'),
  dark = rgb('2f3639'),
  platform = rgb('a9a59c'),
  edge = rgb('d9c25a'),
  stone = rgb('8d8a84');

const mix = (a, b, t) => a + (b - a) * t;
/** Cubic through four equally spaced heights. */
const cubic = (a, b, c, d, t) =>
  b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
function heightAt(u, j) {
  const i = Math.min(NX - 2, Math.floor(u)),
    t = u - i;
  const h = (k) => HEIGHTS[Math.max(0, Math.min(NX - 1, k))][j] / 10;
  return t < 1e-9 ? h(i) : cubic(h(i - 1), h(i), h(i + 1), h(i + 2), t);
}
/** Points of the roof on the line across at index u (0..NX-1), `parts` pieces a field. */
function across(u, parts, keep) {
  const x = mix(X0, X1, u / (NX - 1)),
    z = lines(x),
    out = [];
  for (let k = 0; k < keep.length; k++) {
    const j = keep[k];
    out.push([x, heightAt(u, j), z[j]]);
    if (k + 1 === keep.length) break;
    const n = keep[k + 1],
      split = LIGHT.has(j) || n - j > 1 ? 1 : parts;
    for (let p = 1; p < split; p++) {
      const t = p / split,
        a = Math.max(0, j - 1),
        d = Math.min(NZ - 1, n + 1);
      out.push([
        x,
        cubic(heightAt(u, a), heightAt(u, j), heightAt(u, n), heightAt(u, d), t),
        mix(z[j], z[n], t),
      ]);
    }
  }
  return out;
}
/** Which of the points of `across` start a light strip. */
function stripFlags(parts, keep) {
  const flags = [];
  for (let k = 0; k + 1 < keep.length; k++) {
    const light = LIGHT.has(keep[k]);
    flags.push(light);
    if (!light && keep[k + 1] - keep[k] === 1) for (let p = 1; p < parts; p++) flags.push(false);
  }
  return flags;
}
const THICK = 0.95;
function roofSheet(out, us, parts, keep, below) {
  const grid = us.map((u) => across(u, parts, keep)),
    flags = stripFlags(parts, keep);
  const top = (p) => [p[0], p[1] + 0.12, p[2]];
  const bottom = (p) => [p[0], p[1] - THICK, p[2]];
  for (let i = 0; i + 1 < grid.length; i++)
    for (let j = 0; j + 1 < grid[i].length; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]];
      if (Math.min(b[2] - a[2], c[2] - d[2]) < 0.02 && Math.max(b[2] - a[2], c[2] - d[2]) < 0.2)
        continue;
      const slot = flags[j] ? 'strip' : 'roof';
      // The sheet is folded along its shorter diagonal, so that the dunes stay round.
      const turn = Math.abs(a[1] - c[1]) > Math.abs(b[1] - d[1]);
      const face = (p, q, r, s, color, on) => {
        if (turn) {
          tri(out, on, p, q, s, color);
          tri(out, on, q, r, s, color);
        } else {
          tri(out, on, p, q, r, color);
          tri(out, on, p, r, s, color);
        }
      };
      face(top(a), top(b), top(c), top(d), flags[j] ? glaz : white, slot);
      const rim = i === 0 || i + 2 === grid.length || a[2] > 96;
      if (below || rim)
        face(bottom(a), bottom(d), bottom(c), bottom(b), flags[j] ? glaz : under, slot);
    }
  if (below) {
    const low = (p, d, y) => [p[0] + d, p[1] - THICK - y, p[2]];
    // Ribs across the dunes and crossed bars under the light strips.
    if (parts > 1)
      for (let i = 1; i + 1 < grid.length; i += 2)
        for (let j = 0; j + 1 < grid[i].length; j++) {
          if (flags[j]) continue;
          const [a, b] = [grid[i][j], grid[i][j + 1]];
          quad4(
            out,
            'steel',
            low(a, -0.14, 0.09),
            low(a, 0.14, 0.09),
            low(b, 0.14, 0.09),
            low(b, -0.14, 0.09),
            rib,
          );
        }
    const every = parts > 1 ? 2 : 1;
    flags.forEach((light, j) => {
      if (!light) return;
      for (let i = 0; i + every < grid.length; i += every) {
        const [a, b, c, d] = [
          grid[i][j],
          grid[i][j + 1],
          grid[i + every][j + 1],
          grid[i + every][j],
        ];
        if (b[2] - a[2] < 1 || c[2] - d[2] < 1) continue;
        const e = (p) => low(p, 0, 0.35);
        member(out, e(a), e(c), 0.13, 0.13, 3, rib);
        if (parts > 1) member(out, e(b), e(d), 0.13, 0.13, 3, rib);
      }
    });
  }
  // Fascia all round.
  const wall = (p, q) => quad4(out, 'roof', bottom(p), bottom(q), top(q), top(p), fascia);
  const first = grid[0],
    last = grid[grid.length - 1],
    end = first.length - 1;
  for (let j = 0; j < end; j++) {
    wall(first[j], first[j + 1]);
    wall(last[j + 1], last[j]);
  }
  for (let i = 0; i + 1 < grid.length; i++) {
    wall(grid[i + 1][0], grid[i][0]);
    wall(grid[i][end], grid[i + 1][end]);
  }
}
/** Roof height at any place, for what stands under it. */
function roofAt(x, z) {
  const u = Math.max(0, Math.min(NX - 1, ((x - X0) / (X1 - X0)) * (NX - 1))),
    l = lines(x);
  let j = 0;
  while (j < NZ - 2 && l[j + 1] < z) j++;
  const t = Math.max(0, Math.min(1, (z - l[j]) / Math.max(0.01, l[j + 1] - l[j])));
  return mix(heightAt(u, j), heightAt(u, j + 1), t);
}

/** Straight steel member between two points. */
function member(out, a, b, ra, rb, sides, color, slot = 'steel') {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    n = d.map((v) => v / l);
  const side = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  let u = [
    n[1] * side[2] - n[2] * side[1],
    n[2] * side[0] - n[0] * side[2],
    n[0] * side[1] - n[1] * side[0],
  ];
  const m = Math.hypot(...u);
  u = u.map((v) => v / m);
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const ring = (p, r) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (2 * Math.PI * (i + 0.5)) / sides;
      return p.map((c, k) => c + r * (Math.cos(t) * u[k] + Math.sin(t) * v[k]));
    });
  const [p, q] = [ring(a, ra), ring(b, rb)];
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    quad4(out, slot, p[i], p[j], q[j], q[i], color);
  }
}
function block(out, slot, x0, x1, y0, y1, z0, z1, color, top = color) {
  const p = (x, y, z) => [x, y, z];
  quad4(out, slot, p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), color);
  quad4(out, slot, p(x1, y0, z0), p(x0, y0, z0), p(x0, y1, z0), p(x1, y1, z0), color);
  quad4(out, slot, p(x1, y0, z1), p(x1, y0, z0), p(x1, y1, z0), p(x1, y1, z1), color);
  quad4(out, slot, p(x0, y0, z0), p(x0, y0, z1), p(x0, y1, z1), p(x0, y1, z0), color);
  quad4(out, slot, p(x0, y1, z1), p(x1, y1, z1), p(x1, y1, z0), p(x0, y1, z0), top);
}
/** Upright prism over a simple outline [x, z]. */
function prism(out, slot, ring, y0, y1, side, top) {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length];
    area += x * b - a * z;
  });
  const r = area < 0 ? ring : [...ring].reverse();
  r.forEach(([x, z], i) => {
    const [a, b] = r[(i + 1) % r.length];
    quad4(out, slot, [x, y0, z], [a, y0, b], [a, y1, b], [x, y1, z], side);
  });
  const t = earcut(r.flat());
  for (let i = 0; i < t.length; i += 3) {
    let [a, b, c] = [r[t[i]], r[t[i + 1]], r[t[i + 2]]];
    if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) [b, c] = [c, b];
    tri(out, slot, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], top);
  }
}

/** The mapped columns [x, z], 2.2 m thick, each with two arms to the edges of its light strip. */
const COLUMNS = [
  [-103.2, 94.5],
  [-63.1, 96],
  [-23.1, 97.5],
  [16.9, 99],
  [57, 100.6],
  [97.1, 102.1],
  [-102, 63.9],
  [-100.1, 18.7],
  [-98.3, -26.6],
  [-62.8, 86.5],
  [-61.5, 56],
  [-59.7, 10.8],
  [-57.7, -34.5],
  [-46.8, -36.6],
  [-38.5, 6.6],
  [-30.1, 49.8],
  [-24.5, 79.1],
  [-7.5, -44.3],
  [0.9, -1.1],
  [9.2, 42.1],
  [14.8, 71.4],
  [31.9, -52],
  [40.3, -8.8],
  [48.6, 34.5],
  [54.2, 63.7],
  [71.3, -59.7],
  [93.6, 56],
];
function columns(out, tier) {
  const sides = [4, 5, 7, 12][tier];
  for (const [x, z] of tier > 1 ? COLUMNS : COLUMNS.slice(0, tier ? 6 : 2)) {
    const fork = roofAt(x, z) - THICK - 5;
    member(out, [x, -0.6, z], [x, fork + 0.6, z], 1.1, 0.95, sides, steel);
    for (const d of [-4.4, 4.4])
      member(
        out,
        [x, fork, z],
        [x, roofAt(x, z + d) - THICK + 0.3, z + d],
        0.75,
        0.5,
        Math.max(4, sides - 4),
        steel,
      );
  }
}

/** Ground beside the glazed fronts: Spencer Street, and Collins Street climbing to its bridge. */
const spencer = (x) => 1.7 + 0.006 * (x - X0);
const collins = (z) => (z > 95 ? 1.5 : Math.min(9.3, 1.5 + 0.0685 * (95 - z)));
/** Glazed front from a to b with white posts, seen from both sides. */
function front(out, a, b, foot, count, transoms, posts) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    l = Math.hypot(dx, dz),
    n = [-dz / l, dx / l];
  const at = (t, y, d) => [a[0] + dx * t + n[0] * d, y, a[1] + dz * t + n[1] * d];
  const head = (t) => {
    const [x, , z] = at(t, 0, 0);
    return roofAt(x, z) - THICK + 0.1;
  };
  for (let i = 0; i < count; i++) {
    const [s, t] = [i / count, (i + 1) / count];
    const levels = Array.from({ length: transoms + 1 }, (_, k) => k / transoms);
    const y = (q, f) => mix(foot(at(q, 0, 0)), head(q), f);
    for (let k = 0; k < transoms; k++) {
      const color = k === 0 ? dark : (i + k) % 3 === 0 ? glassLight : glass;
      const p = (q, f, d) => at(q, y(q, f), d);
      quad4(
        out,
        'strip',
        p(s, levels[k], 0),
        p(t, levels[k], 0),
        p(t, levels[k + 1], 0),
        p(s, levels[k + 1], 0),
        color,
      );
      quad4(
        out,
        'strip',
        p(t, levels[k], -0.25),
        p(s, levels[k], -0.25),
        p(s, levels[k + 1], -0.25),
        p(t, levels[k + 1], -0.25),
        color,
      );
      if (posts && k > 0)
        member(out, p(s, levels[k], 0.12), p(t, levels[k], 0.12), 0.08, 0.08, 4, post);
    }
    if (posts)
      member(out, at(s, y(s, 0) - 0.6, 0.2), at(s, y(s, 1) + 0.2, 0.2), 0.17, 0.17, 4, post);
  }
  // Closed ends.
  for (const q of [0, 1]) {
    const [y0, y1] = [foot(at(q, 0, 0)), head(q)];
    const c = [at(q, y0, 0), at(q, y0, -0.25), at(q, y1, -0.25), at(q, y1, 0)];
    if (posts) quad4(out, 'steel', ...(q ? c : c.reverse()), post);
  }
}
function fronts(out, tier) {
  const count = [5, 11, 43, 43][tier],
    transoms = [1, 2, 4, 5][tier],
    posts = tier > 1;
  const street = ([x]) => spencer(x) - 0.7,
    ramp = ([, , z]) => collins(z) - 0.7;
  // The glass stands under the roof edge, on the line of the mapped doors. The corner stays open.
  front(out, [-62, 97.3], [98.5, 97.3], street, Math.round(count * 0.8), transoms, posts);
  front(out, [-103.4, -31], [-103.4, 84.5], ramp, Math.round(count * 0.6), transoms, posts);
  // Toward the Bourke Street bridge the glass hangs above the deck, the tracks run out below.
  front(
    out,
    [98.5, 97.3],
    [98.5, 26],
    () => 8.6,
    Math.round(count * 0.4),
    Math.max(1, transoms - 1),
    posts,
  );
  gate(out, tier);
}
/** Pale letters, five by seven dots each. */
const DOTS = {
  S: ['01110', '10001', '10000', '01110', '00001', '10001', '01110'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  N: ['10001', '11001', '10101', '10101', '10101', '10011', '10001'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
};
/** The beam with the name over the open corner, between two slim posts. */
function gate(out, tier) {
  const [x0, x1, z] = [-98, -64.6, 96.6];
  block(out, 'steel', x0, x1, 7.2, 9, z - 0.4, z + 0.4, dark);
  block(out, 'strip', x0, x1, 5.6, 7.2, z - 0.25, z + 0.25, rgb('a9b9b4'));
  if (tier < 2) return;
  for (const x of [x0, x1])
    block(out, 'steel', x - 0.4, x + 0.4, 0, roofAt(x, z) - THICK + 0.2, z - 0.4, z + 0.4, post);
  if (tier < 3) return;
  const [size, pale] = [0.17, rgb('e8e6dc')];
  let x = -93.5;
  for (const letter of 'SOUTHERN CROSS STATION') {
    DOTS[letter]?.forEach((row, k) => {
      for (const run of row.matchAll(/1+/g)) {
        const [a, b] = [x + run.index * size, x + (run.index + run[0].length) * size],
          y = 8.7 - k * size;
        quad4(
          out,
          'slab',
          [a, y - size, z + 0.44],
          [b, y - size, z + 0.44],
          [b, y, z + 0.44],
          [a, y, z + 0.44],
          pale,
        );
      }
    });
    x += 6.6 * size;
  }
}

/** Platforms: 5 to 14 as mapped, 1 to 4 and 7/8 between the mapped tracks. */
const PLATFORMS = [
  [
    [-83.5, -7.1],
    [-69.5, -8.3],
    [-47.4, -12.1],
    [83.5, -39],
    [84.6, -34],
    [-42.4, -9.2],
    [-62.2, -5.3],
    [-83.1, -6],
  ],
  [
    [-83.5, -7.3],
    [-83.9, -9.7],
    [-54.6, -15.9],
    [22.2, -32.6],
    [82.5, -45.2],
    [83.5, -39.2],
    [-4.8, -21.1],
    [-47.4, -12.3],
    [-69.5, -8.5],
  ],
  [
    [-87, -28.8],
    [-87.8, -35.2],
    [-69.5, -38.9],
    [75.2, -69.1],
    [101.5, -74.2],
    [101.5, -63.3],
    [77.3, -57.2],
    [-43.3, -32.9],
    [-86.1, -23.1],
  ],
  [
    [-77.9, -49],
    [-78.9, -54.5],
    [-42.3, -62.1],
    [80.1, -86.7],
    [81, -77.2],
    [-46.4, -50.1],
    [-76.9, -43.5],
  ],
  [
    [-57.5, 31.1],
    [72.5, 3],
    [101.5, -3.4],
    [101.5, 8],
    [73.4, 13.4],
    [-55.9, 39.5],
  ],
  [
    [-52, 6.4],
    [22, -8.8],
    [101.5, -25.4],
    [101.5, -14.6],
    [25, 1.4],
    [-49.5, 16.6],
  ],
  [
    [-43, 49.7],
    [27, 34.9],
    [101.5, 18.8],
    [101.5, 28.4],
    [29, 43.1],
    [-41, 58.1],
  ],
  [
    [-39, 71.8],
    [-3, 64.8],
    [31, 57.8],
    [101.5, 43.2],
    [101.5, 53],
    [-39, 80],
  ],
];
function platforms(out, tier) {
  const cut = (ring) => ring.map(([x, z]) => [x, z]);
  for (const ring of PLATFORMS) prism(out, 'slab', cut(ring), -0.8, 1.45, stone, platform);
  // Concourse floor behind the Spencer Street and Collins Street fronts.
  if (tier >= 0)
    prism(
      out,
      'slab',
      [
        [-105.3, 103.3],
        [98.8, 103.3],
        [98.8, 60],
        [-36, 84],
        [-46, 84],
        [-60, 28],
        [-92, 28],
        [-92, -20],
        [-105.3, -20],
      ],
      -0.8,
      1.75,
      stone,
      rgb('b8b4ab'),
    );
}
/** The mapped shops on the concourse, as coloured boxes under the roof. */
function shops(out) {
  const box = (x0, x1, z0, z1, h, color) => block(out, 'slab', x0, x1, 1.6, h, z0, z1, rgb(color));
  box(-102.9, -82.8, 24.4, 33.6, 9.2, 'b7a53a');
  box(-102.9, -82, 33.9, 45.4, 9.8, '8c2f2c');
  box(-102.9, -81.6, 45.7, 67.6, 9.2, '4d6f8c');
  box(-76.4, -69.2, 55.3, 62.2, 5.2, '7f8a4a');
}

const ALL = Array.from({ length: NZ }, (_, j) => j);
const count = (n) => Array.from({ length: n + 1 }, (_, i) => (i * (NX - 1)) / n);
/** Lines kept on the far level: edges, strips and the crests between them. */
const FAR = [0, 1, 2, 4, 6, 8, 10, 11, 13, 15, 17, 19, 20, 23, 26, 27, 30, 32, 34];

export function buildSkyline(out) {
  roofSheet(out, count(13), 1, FAR, false);
  fronts(out, 0);
  columns(out, 0);
  platforms(out, 0);
}
export function buildDistrict(out) {
  roofSheet(out, count(36), 1, ALL, false);
  fronts(out, 1);
  columns(out, 1);
  platforms(out, 1);
  shops(out);
}
export function buildStreet(out) {
  roofSheet(out, count(43), 1, ALL, true);
  fronts(out, 2);
  columns(out, 2);
  platforms(out, 2);
  shops(out);
}
export function buildCloseup(out) {
  roofSheet(out, count(86), 2, ALL, true);
  fronts(out, 3);
  columns(out, 3);
  platforms(out, 3);
  for (const ring of PLATFORMS) edges(out, ring);
  shops(out);
}
/** Yellow safety line along the long sides of a platform. */
function edges(out, ring) {
  ring.forEach(([x, z], i) => {
    const [a, b] = ring[(i + 1) % ring.length],
      l = Math.hypot(a - x, b - z);
    if (l < 20) return;
    const n = [-(b - z) / l, (a - x) / l];
    let c = [0, 0];
    for (const p of ring) c = [c[0] + p[0] / ring.length, c[1] + p[1] / ring.length];
    const s = (c[0] - x) * n[0] + (c[1] - z) * n[1] > 0 ? 1 : -1;
    const p = (q, r, d) => [q + n[0] * s * d, 1.5, r + n[1] * s * d];
    const quad = [p(x, z, 0.6), p(a, b, 0.6), p(a, b, 0.85), p(x, z, 0.85)];
    if (s > 0) quad.reverse();
    quad4(out, 'slab', ...quad, edge);
  });
}
