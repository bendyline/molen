/** Original mesh of the restored outer gate and its short masonry shoulders. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { graph: 'brick', slot: 'wall', metallic: 0, roughness: 0.94 },
  arch: { graph: 'brick', slot: 'trim', metallic: 0, roughness: 0.94 },
  footing: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.91 },
  plaque: { graph: 'concrete_plain', slot: 'wall', metallic: 0.06, roughness: 0.76 },
};
const brick = [0.61, 0.34, 0.235],
  clay = [0.68, 0.4, 0.29],
  cut = [0.52, 0.3, 0.21];
const earth = [0.56, 0.46, 0.37],
  pale = [0.64, 0.61, 0.54];
const tint = (rgb, k) => rgb.map((v) => v * k);
const W = 2.33,
  spring = 2.73,
  apex = 2.51,
  halfDepth = 1.41;
/** Where the gate's own wall ends, over the splayed pier. */
const END = 5.29;
function surface(out, key, pts, dir, color) {
  const n = normalFor(...pts.slice(0, 3));
  const p = n.reduce((sum, v, i) => sum + v * dir[i], 0) >= 0 ? pts : [...pts].reverse();
  quad(out, key, p, normalFor(...p.slice(0, 3)), color);
}
const inner = (a, z) => [W * Math.cos(a), spring + apex * Math.sin(a), z];
const outer = (a, z) => [(W + 0.49) * Math.cos(a), spring + (apex + 0.43) * Math.sin(a), z];
const crown = (x) => 6.22 + 0.48 * (1 - (x * x) / (7.35 * 7.35));
function arch(out, tier) {
  const n = [11, 24, 48][tier];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n;
    for (const s of [-1, 1]) {
      const z = s * (halfDepth + 0.04),
        normal = [0, 0, s];
      const pa = inner(a, z),
        pb = inner(b, z),
        qa = outer(a, z),
        qb = outer(b, z);
      surface(out, 'arch', [pa, pb, qb, qa], normal, tint(clay, 0.88 + 0.047 * (i % 5)));
      // The ring stands 4 cm proud of the wall: its outer edge, back to the brick.
      const [ra, rb] = [outer(a, s * halfDepth), outer(b, s * halfDepth)];
      surface(out, 'arch', [qa, qb, rb, ra], [qa[0] + qb[0], qa[1] + qb[1] - 2 * spring, 0], clay);
      const x = (c) => c[0];
      const lip = (p) => [p[0], crown(p[0]), z - 0.04 * s];
      const lower = (p) => [x(p), p[1], z - 0.04 * s];
      surface(
        out,
        'brick',
        [lower(qa), lower(qb), lip(qb), lip(qa)],
        normal,
        tint(brick, 0.94 + 0.035 * (i % 4)),
      );
    }
    const [p, q, r, s] = [
      inner(a, -halfDepth - 0.04),
      inner(b, -halfDepth - 0.04),
      inner(b, halfDepth + 0.04),
      inner(a, halfDepth + 0.04),
    ];
    surface(out, 'brick', [p, q, r, s], [0, -1, 0], tint(cut, 0.92 + 0.032 * (i % 4)));
    const p0 = outer(a, 0),
      q0 = outer(b, 0);
    const top = (r, z) => [r[0], crown(r[0]), z];
    surface(
      out,
      'brick',
      [top(p0, halfDepth), top(q0, halfDepth), top(q0, -halfDepth), top(p0, -halfDepth)],
      [0, 1, 0],
      clay,
    );
  }
  for (const sign of [-1, 1]) {
    const loX = sign > 0 ? W : -END,
      hiX = sign > 0 ? END : -W;
    box(out, 'brick', [loX, 0, -halfDepth], [hiX, spring, halfDepth], brick);
    const sideX = sign > 0 ? W + 0.49 : -END,
      edgeX = sign > 0 ? END : -(W + 0.49);
    const lo = (x, z) => [x, spring, z],
      hi = (x, z) => [x, crown(x) - 0.09, z];
    for (const side of [-1, 1]) {
      const z = side * halfDepth;
      surface(
        out,
        'brick',
        [lo(sideX, z), lo(edgeX, z), hi(edgeX, z), hi(sideX, z)],
        [0, 0, side],
        brick,
      );
    }
    surface(
      out,
      'brick',
      [hi(sideX, -halfDepth), hi(edgeX, -halfDepth), hi(edgeX, halfDepth), hi(sideX, halfDepth)],
      [0, 1, 0],
      clay,
    );
    // The end of the wall over the splayed pier, up to the crest.
    const endX = sign * END;
    surface(
      out,
      'brick',
      [lo(endX, -halfDepth), lo(endX, halfDepth), hi(endX, halfDepth), hi(endX, -halfDepth)],
      [sign, 0, 0],
      brick,
    );
    const begin = sign > 0 ? W : -W - 0.49,
      end = begin + 0.49;
    for (const face of [-1, 1]) {
      const z = face * halfDepth;
      box(out, 'arch', [begin, 0, z - 0.051], [end, spring, z + 0.051], clay);
    }
  }
}
function buttress(out, s, tier) {
  const base = [
    [2.86, 0, -2.4],
    [7.4, 0, -2.4],
    [8.0, 0, 2.55],
    [2.86, 0, 2.55],
  ];
  const top = [
    [2.95, 5.6, -1.32],
    [4.99, 4.8, -1.14],
    [5.23, 4.64, 1.15],
    [2.95, 5.6, 1.34],
  ];
  const a = base.map(([x, y, z]) => [s * x, y, z]),
    b = top.map(([x, y, z]) => [s * x, y, z]);
  const dirs = [
    [0, 0, -1],
    [s, 0, 0],
    [0, 0, 1],
    [-s, 0, 0],
  ];
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    surface(out, 'brick', [a[i], a[j], b[j], b[i]], dirs[i], tint(brick, 0.89 + 0.025 * i));
  }
  surface(out, 'brick', b, [0, 1, 0], clay);
  // The wall returns run into the splayed pier, whose end leans away from them.
  const x0 = s === 1 ? END : -11.9,
    x1 = s === 1 ? 11.9 : -END;
  box(out, 'brick', [x0, 0, -0.85], [x1, 2.46, 0.85], brick);
  box(out, 'arch', [x0, 2.46, -0.91], [x1, 2.64, 0.91], clay);
  if (tier > 0) {
    const plateX = s === 1 ? 3.4 : -4.33;
    box(out, 'plaque', [plateX, 2.9, 1.77], [plateX + 0.84, 3.58, 1.82], pale);
  }
}
function build(out, tier) {
  arch(out, tier);
  for (const s of [-1, 1]) buttress(out, s, tier);
  box(out, 'footing', [-12.15, 0, -2.72], [12.15, 0.26, 2.82], earth);
  const levels = [1, 3, 7][tier];
  for (let i = 0; i < levels; i++) {
    const x = -5.12 + (10.24 * i) / levels,
      u = -5.12 + (10.24 * (i + 1)) / levels;
    const y = crown((x + u) / 2);
    box(out, 'arch', [x, y - 0.18, -1.56], [u, y + 0.04, 1.56], clay);
  }
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
