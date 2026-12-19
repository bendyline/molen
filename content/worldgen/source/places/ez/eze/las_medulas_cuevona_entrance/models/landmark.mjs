import {
  face,
  floorSampler,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  rock: surface('wall', 'stone_sandstone_raw', 1),
  floor: surface('foundation', 'stone_sandstone_raw', 1),
};
const colors = palette({
  rock: 'b9713e',
  light: 'c17c47',
  layer: 'ac6539',
  shade: 'a9663c',
  floor: 'a17e59',
  pebble: 'b5906b',
});
const ground = floorSampler(site.grid);
const mix = (a, b, t) => a + (b - a) * t;
// The measured opening is 19.6 m wide and 20 m high. Its asymmetric lip follows the
// ordinary tourism photograph; the recess is a bounded exterior approximation.
const profile = [
  [9.8, 0],
  [9.5, 3],
  [8.9, 6.5],
  [8.3, 10],
  [6.6, 14.2],
  [3.5, 18.2],
  [0.5, 20],
  [-3.2, 19.4],
  [-5.8, 16.8],
  [-7.8, 12],
  [-8.8, 7],
  [-9.4, 3.1],
  [-9.8, 0],
];
const ridge = (t) => {
  const u = t * (profile.length - 1),
    i = Math.min(profile.length - 2, Math.floor(u));
  return profile[i].map((a, j) => mix(a, profile[i + 1][j], u - i));
};
const scarp = [
  [18, 0],
  [17.7, 3.9],
  [17.1, 8.7],
  [15.6, 12.5],
  [13.6, 18.3],
  [8.5, 23.6],
  [1.7, 25.1],
  [-4.4, 24.4],
  [-10.1, 22.5],
  [-13.3, 18.6],
  [-16, 12.1],
  [-17.4, 5.1],
  [-18.1, 0],
];
const envelope = (t) => {
  const u = t * (scarp.length - 1),
    i = Math.min(scarp.length - 2, Math.floor(u));
  return scarp[i].map((a, j) => mix(a, scarp[i + 1][j], u - i));
};
const variation = (a, b) => Math.sin(a * 3.17 + b * 1.39) * Math.sin(a * 1.31 - b * 0.63);
// Field notes put a secondary left opening after 17.4 m of solid wall. This
// short turn uses that transition to hide the bounded end of the exterior study.
// The continuation is not a reconstruction of the complete mine galleries.
export function recessFrame(d) {
  const u = Math.max(0, (d - 0.6) / 0.4),
    bend = u * u;
  const x = -13 * bend,
    z = -29 * d + 3.5 * bend;
  const dx = (-13 * 2 * u) / 0.4,
    dz = -29 + (3.5 * 2 * u) / 0.4;
  const yaw = Math.atan2(dx, -dz);
  const right = [Math.cos(yaw), Math.sin(yaw)];
  const v = Math.max(0, Math.min(1, (d - 0.4) / 0.25)),
    narrow = v * v * (3 - 2 * v);
  return { x, z, right, width: mix(1, 0.49, narrow), height: mix(1, 0.72, narrow) };
}
function inner(t, d, lod) {
  const [px, py] = ridge(t),
    frame = recessFrame(d),
    w = frame.width;
  const ragged = Math.sin(Math.PI * t) * variation(t * 11, d * 7) * [0.15, 0.22, 0.28, 0.28][lod];
  const floor = 0.1 + 0.45 * d + 0.1 * Math.sin(t * 9 + d * 4) - 0.8 * (1 - Math.sin(Math.PI * t));
  return [
    frame.x + px * w * frame.right[0],
    floor + py * frame.height + ragged,
    frame.z + px * w * frame.right[1] + 0.32 * Math.sin(t * 13) * Math.sin(Math.PI * t) * (1 - d),
  ];
}
function outer(t, d, lod) {
  const [px, py] = envelope(t),
    x = px * (1 - 0.3 * d) - 6 * d,
    z = -38 * d;
  const base = ground([x, z]);
  const rise = py * (1 - d * d);
  const ragged =
    Math.sin(Math.PI * t) *
    Math.sin(Math.PI * d) *
    variation(t * 13, d * 11) *
    [0.4, 0.7, 1.0, 1.0][lod];
  return [x, base + rise + ragged - 0.1, z];
}
function quad(out, slot, p, target, color) {
  face(out, slot, [p[0], p[1], p[2]], target, color);
  face(out, slot, [p[0], p[2], p[3]], target, color);
}
function tint(i, j) {
  const factor = 1 + 0.035 * variation(i * 0.12, j * 0.19);
  return colors.rock.map((c) => c * factor);
}
function build(out, lod) {
  const n = [16, 32, 64, 96][lod],
    rows = [6, 10, 18, 28][lod];
  // Open mouth lip joins the deep shaded rock wall to the exterior scarp, without
  // introducing an opaque front face across the entrance.
  const frontRows = [1, 2, 4, 6][lod];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < frontRows; j++) {
      const p = (k, r) =>
        inner(k / n, 0, lod).map(
          (a, axis) =>
            mix(a, outer(k / n, 0, lod)[axis], r / frontRows) +
            (axis === 2 ? 0.45 * Math.sin((k / n) * 13) * Math.sin((r / frontRows) * Math.PI) : 0),
        );
      quad(
        out,
        'rock',
        [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)],
        [0, 0, 1],
        tint(i, j),
      );
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const t = (i + 0.5) / n,
        d = (j + 0.5) / rows;
      const frame = recessFrame(d);
      quad(
        out,
        'rock',
        [
          inner(i / n, j / rows, lod),
          inner((i + 1) / n, j / rows, lod),
          inner((i + 1) / n, (j + 1) / rows, lod),
          inner(i / n, (j + 1) / rows, lod),
        ],
        [-Math.cos(t * Math.PI) * frame.right[0], -0.4, -Math.cos(t * Math.PI) * frame.right[1]],
        tint(i, j),
      );
      quad(
        out,
        'rock',
        [
          outer(i / n, j / rows, lod),
          outer((i + 1) / n, j / rows, lod),
          outer((i + 1) / n, (j + 1) / rows, lod),
          outer(i / n, (j + 1) / rows, lod),
        ],
        [Math.cos(t * Math.PI), 0.7, -0.1],
        tint(i + 11, j),
      );
    }
  // The visible recess closes in shadow behind the reviewed entrance scope. It is
  // not a reconstruction of the separate galleries or the complete mined cavity.
  const end = recessFrame(1),
    backBase = [end.x, 0.55, end.z];
  for (let i = 0; i < n; i++)
    face(
      out,
      'rock',
      [backBase, inner(i / n, 1, lod), inner((i + 1) / n, 1, lod)],
      [1, 0, 0.25],
      colors.shade,
    );
  // Floor meets the cutout boundary and untouched terrain along the public approach.
  const floorRows = [6, 10, 18, 28][lod],
    cols = [6, 12, 20, 32][lod];
  const fp = (i, j) => {
    const d = Math.max(0, ((j / floorRows) * 32.35 - 3.35) / 29),
      frame = recessFrame(d),
      r = 10.7 * frame.width,
      across = mix(-r, r, i / cols);
    const x = frame.x + across * frame.right[0],
      z = j === 0 ? 3.35 : frame.z + across * frame.right[1];
    const near = ground([Math.max(-20, Math.min(20, x)), 3.35]) + 0.12,
      y = mix(near, 0.8, Math.min(1, ((j / floorRows) * 32.35) / 5)) + 0.035 * variation(x, z);
    return [x, y, z];
  };
  for (let j = 0; j < floorRows; j++)
    for (let i = 0; i < cols; i++)
      quad(
        out,
        'floor',
        [fp(i, j), fp(i + 1, j), fp(i + 1, j + 1), fp(i, j + 1)],
        [0, 1, 0],
        colors.floor,
      );
  // Long irregular ledges on the right wall are visible in the photograph. They
  // remain integrated in the wall instead of reading as independent masonry.
  if (lod > 0)
    for (const h of [3.4, 6.8, 10.5, 13.2]) {
      const bandN = [0, 8, 14, 24][lod];
      for (let j = 0; j < bandN; j++) {
        const d0 = (j / bandN) * 0.67,
          d1 = ((j + 1) / bandN) * 0.67;
        const tFor = (d) => {
          let best = 0,
            delta = Infinity;
          for (let k = 0; k <= 240; k++) {
            const t = (k / 240) * 0.47,
              p = inner(t, d, lod),
              e = Math.abs(p[1] - h - 0.08 * Math.sin(d * 17));
            if (e < delta) {
              delta = e;
              best = t;
            }
          }
          return best;
        };
        const a = inner(tFor(d0), d0, lod),
          b = inner(tFor(d1), d1, lod),
          width = lod === 1 ? 0.14 : 0.2;
        const aLow = [a[0] - 0.1, a[1] - width, a[2]],
          bLow = [b[0] - 0.1, b[1] - width, b[2]];
        quad(out, 'rock', [a, b, bLow, aLow], [-1, -0.2, 0.1], colors.layer);
        quad(
          out,
          'rock',
          [[a[0] + 0.13, a[1], a[2]], [b[0] + 0.13, b[1], b[2]], b, a],
          [0, 1, 0],
          colors.light,
        );
      }
    }
  // Subordinate exposed conglomerate pebbles are geometry only in street/closeup.
  if (lod >= 2)
    for (let i = 0; i < [0, 0, 340, 1700][lod]; i++) {
      const t = 0.025 + ((i * 0.61803398875) % 1) * 0.95,
        d = ((i * 0.41421356237) % 1) * 0.81;
      const p = inner(t, d, lod),
        inward = [-Math.cos(t * Math.PI), -0.5, 0],
        r = 0.035 + 0.045 * ((i * 0.73205080757) % 1);
      const c = p.map((v, k) => v + inward[k] * 0.02);
      const a = [c[0] - r, c[1], c[2]],
        b = [c[0], c[1] + r * 0.7, c[2] - r * 0.5],
        e = [c[0] + r, c[1], c[2]],
        f = [c[0], c[1] - r * 0.55, c[2] + r * 0.6],
        tip = c.map((v, k) => v + inward[k] * r * 0.55);
      for (const pair of [
        [a, b],
        [b, e],
        [e, f],
        [f, a],
      ])
        face(
          out,
          'rock',
          [pair[0], pair[1], tip],
          inward,
          i % 5 === 0 ? colors.pebble : colors.rock,
        );
    }
}
export const buildSkyline = outward((out) => build(out, 0), { ground: ['rock'], grade: -2 });
export const buildDistrict = outward((out) => build(out, 1), { ground: ['rock'], grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { ground: ['rock'], grade: -2 });
export const buildCloseup = outward((out) => build(out, 3), { ground: ['rock'], grade: -2 });
export const buildMaster = buildCloseup;
