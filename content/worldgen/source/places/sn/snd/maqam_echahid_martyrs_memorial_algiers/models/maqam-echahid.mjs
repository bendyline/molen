/**
 * Maqam Echahid: three folded concrete palms on long tails, a turret with a small dome between them and
 * a bronze soldier at the foot of every palm.
 *
 * Every palm is described in its own axes: `r` out from the middle of the monument, `t` across the palm.
 * Its plan (tail length, width of the foot, soldiers) is the mapped outline; its rise is measured in open
 * photographs taken straight through two of the gaps between the palms.
 */
import {
  fan,
  fbox,
  facade,
  lathe,
  opening,
  quad4,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { tube } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.86, metallic: 0 },
  base: { graph: 'stone_granite', slot: 'foundation', roughness: 0.89, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.82, metallic: 0 },
  mast: { graph: 'metal_painted', slot: 'trim', roughness: 0.6, metallic: 0.15 },
  bronze: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.15 },
  window: {
    localRef: 'palette:#ffffff',
    name: 'openings of the turret',
    slot: 'window',
    roughness: 0.56,
    metallic: 0.02,
  },
};
const concrete = [0.66, 0.575, 0.41];
const drum = [0.6, 0.5, 0.33];
const paving = [0.42, 0.39, 0.33];
const granite = [0.3, 0.29, 0.28];
const dark = [0.05, 0.045, 0.04];
const lattice = [0.68, 0.58, 0.4];
const steel = [0.2, 0.2, 0.2];
const dish = [0.62, 0.6, 0.55];
const patina = [0.095, 0.11, 0.085];
const tint = (c, f) => c.map((v) => v * f);
const mix = (a, b, s) => a + (b - a) * s;
const sub = (a, b) => a.map((v, i) => v - b[i]);
const table = (rows, h) => {
  const last = rows.length - 1;
  if (h <= rows[0][0]) return rows[0].slice(1);
  if (h >= rows[last][0]) return rows[last].slice(1);
  const i = rows.findIndex((row) => row[0] > h) - 1;
  const s = (h - rows[i][0]) / (rows[i + 1][0] - rows[i][0]);
  return rows[i].slice(1).map((v, k) => mix(v, rows[i + 1][k + 1], s));
};
/** Height; inner edge r, t. */
const edge = [
  [0, 23.2, 10.7],
  [5, 21.5, 10.9],
  [10, 19.3, 11.1],
  [15, 16.8, 11],
  [20, 14.5, 10.8],
  [25, 12.5, 10.4],
  [30, 10.7, 9.9],
  [35, 9.5, 9.6],
  [40, 8.6, 9.4],
  [50, 8.1, 9.2],
  [60, 8.3, 9.1],
  [70, 8.7, 8.2],
  [80, 9.5, 6.6],
  [88, 10.5, 4.9],
  [92, 11, 3.9],
];
/** Height; the middle of the inner face: a trough at the foot, a fold towards the turret above. */
const fold = [
  [0, 24.2],
  [10, 20.6],
  [20, 15.8],
  [30, 11.4],
  [40, 8],
  [48, 5.8],
  [56, 5.1],
  [72, 5.1],
  [85, 5.8],
];
/** Height; the tail's ridge r and half its width; where its side meets the palm r, t; bulge of the palm r, t. */
const ridge = [
  [6.6, 40.6, 2.9, 40, 3.1, 31, 7.5],
  [8, 40.6, 2.8, 39, 3.1, 29.8, 7.5],
  [10, 38.5, 2.6, 36.4, 3, 28, 7.5],
  [12, 35.4, 2.5, 33.2, 3, 26.2, 7.5],
  [15, 31.6, 2.4, 29, 2.9, 23.4, 7.5],
  [20, 25.8, 2.3, 23.4, 2.8, 19.3, 7.3],
  [25, 21.2, 2.2, 19, 2.7, 16.2, 7],
  [30, 17.8, 2.1, 15.7, 2.6, 13.7, 6.8],
  [35, 15.3, 2, 13.4, 2.4, 11.9, 6.5],
  [40, 13.4, 1.9, 11.7, 2.2, 10.8, 6.3],
  [45, 11.9, 1.7, 10.5, 2, 10, 6.1],
  [50, 10.7, 1.5, 9.6, 1.8, 9.4, 6],
  [60, 8.9, 1.1, 8.3, 1.3, 8.6, 5.6],
  [70, 7.2, 0.7, 6.9, 0.9, 8.1, 4.9],
];
const thickness = 1.15;
function outerArm(h) {
  const [re, te] = table(edge, h),
    [rk] = table(fold, Math.min(h, 85));
  const len = Math.hypot(re - rk, te),
    nr = te / len,
    nt = -(re - rk) / len;
  return { re, te, rk, eo: [re + nr * thickness, te + nt * thickness], ko: rk + thickness * 1.1 };
}
/** The half section of a palm at height h, from the middle of its inner face round to the ridge. */
function section(h, detail) {
  const { re, te, rk, eo, ko } = outerArm(h);
  const strip = h < 46 ? [mix(re, rk, 0.02) - (h < 30 ? 0.5 : 0.2), te * 0.76] : [mix(re, rk, 0.24), te * 0.76];
  const [R, b, rc, tc, rm, tm] = table(ridge, h);
  const arm = (s) => [mix(ko, eo[0], s), mix(0, eo[1], s)];
  const outer =
    h < 70
      ? [[rm, tm], [Math.max(rc, arm(tc / eo[1])[0] + 0.02), tc], [Math.max(R, arm(b / eo[1])[0] + 0.03), b]]
      : [arm(0.6), arm(0.12), arm(0.08)];
  const points = [[rk, 0], strip, [re, te], eo, ...outer];
  return detail ? points : [points[0], points[2], points[4], points[5], points[6]];
}
const ring = (half) => [...half, ...half.slice(1).reverse().map(([r, t]) => [r, -t])];
function palmFrame(angle) {
  const s = Math.sin(angle),
    c = Math.cos(angle);
  return (r, t, y) => [r * s - t * c, y, r * c + t * s];
}
/** Walls between two sections with the same number of points, facing out. A panel is slightly twisted,
 * so both its triangles share one normal: the concrete is smooth, without a crease along the diagonal. */
function shell(out, slot, at, low, high, y0, y1, color) {
  for (let i = 0; i < low.length; i++) {
    const j = (i + 1) % low.length;
    const a = at(...low[i], y0),
      b = at(...low[j], y0),
      c = at(...high[j], y1),
      d = at(...high[i], y1);
    const normal = normalize(cross(sub(c, a), sub(d, b)));
    for (const three of [
      [a, b, c],
      [a, c, d],
    ]) {
      const own = cross(sub(three[1], three[0]), sub(three[2], three[0]));
      if (Math.hypot(...own) < 1e-5) continue;
      out.addTriangle(slot, 'palette:#ffffff', three, normal, [[0, 0], [1, 0], [0, 1]], color);
    }
  }
}
/** A level face across a section; the sections are hollow in front, so they need real triangles. */
function flat(out, slot, at, points, y, up, color) {
  const ids = earcut(points.flat());
  for (let i = 0; i < ids.length; i += 3) {
    const [a, b, c] = [points[ids[i]], points[ids[i + 1]], points[ids[i + 2]]];
    const ccw = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0;
    const p = [at(...a, y), at(...b, y), at(...c, y)];
    if (ccw === up) p.reverse();
    tri(out, slot, ...p, color);
  }
}
function palm(out, angle, level) {
  const at = palmFrame(angle),
    detail = level !== 'skyline';
  const heights =
    level === 'master'
      ? [6.6, 8, 10, 12, 15, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35, 37.5, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85]
      : level === 'district'
        ? [6.6, 8, 10, 12, 15, 20, 25, 30, 35, 40, 50, 60, 70, 85]
        : [6.6, 10, 15, 22, 30, 42, 62, 85];
  const tone = (i) => tint(concrete, 1 + 0.022 * (((i * 5) % 4) - 1.5));
  for (let i = 0; i + 1 < heights.length; i++)
    shell(
      out,
      'concrete',
      at,
      ring(section(heights[i], detail)),
      ring(section(heights[i + 1], detail)),
      heights[i],
      heights[i + 1],
      tone(i),
    );
  flat(out, 'concrete', at, ring(section(6.6, detail)), 6.6, false, tint(concrete, 0.8));
  // Above the fold the two arms run on to their points.
  const { re, te, rk, eo, ko } = outerArm(85),
    [rh, th] = table(edge, 92);
  for (const s of [1, -1]) {
    const face = (slot, pts, color) => fan(out, slot, s > 0 ? pts : [...pts].reverse(), color);
    const inner = [at(rk, 0, 85), at(re, s * te, 85), at(rh, s * th, 92)],
      outer = [at(ko, 0, 85), at(eo[0], s * eo[1], 85), at(rh + 1.05, s * (th - 0.25), 92)];
    face('concrete', [inner[0], inner[1], inner[2]], concrete);
    face('concrete', [outer[1], outer[0], outer[2]], tint(concrete, 0.97));
    for (const [a, b, c] of [
      [inner[1], outer[1], outer[2]],
      [inner[1], outer[2], inner[2]],
      [inner[0], inner[2], outer[2]],
      [inner[0], outer[2], outer[0]],
    ])
      face('concrete', [a, b, c], tint(concrete, 1.05));
  }
  // The foot under the palm: a middle pier and two side piers with an arch between them, then solid.
  const foot = (h) => {
    const { re, te, rk } = outerArm(h);
    return { inner: rk, strip: [re - 0.5, te * 0.76], edge: [re, te], back: mix(27, 29.4, h / 6.6) };
  };
  const body = (h) => {
    const f = foot(h);
    return [[f.inner, 0], f.strip, f.edge, [f.edge[0] + 1.15, f.edge[1] - 0.2], [f.back - 1.4, 8], [f.back, 3]];
  };
  const spring = level === 'skyline' ? -0.6 : 2.9;
  const thin = (half) => (detail ? half : [half[0], half[2], half[4], half[5]]);
  shell(out, 'concrete', at, ring(thin(body(spring))), ring(thin(body(6.6))), spring, 6.6, tint(concrete, 0.98));
  if (detail) {
    flat(out, 'concrete', at, ring(body(spring)), spring, false, tint(concrete, 0.7));
    const pier = (points) => {
      const low = points(-0.6),
        high = points(spring);
      shell(out, 'concrete', at, low, high, -0.6, spring, tint(concrete, 0.96));
    };
    pier((h) => {
      const f = foot(h);
      return [[f.inner - 1.2, -2.7], [f.inner - 1.2, 2.7], [f.back - 0.05, 2.7], [f.back - 0.05, -2.7]];
    });
    for (const s of [1, -1])
      pier((h) => {
        const f = foot(h);
        const p = [f.strip, f.edge, [f.edge[0] + 1.15, f.edge[1] - 0.2], [f.back - 1.4, 8.05]];
        const q = p.map(([r, t]) => [r, s * t]);
        return s > 0 ? q : q.reverse();
      });
    // The broad flat rib up the middle of the trough.
    const rib = [2.9, 10, 20, 30, 38, 45];
    for (let i = 0; i + 1 < rib.length; i++) {
      const strip = (h) => {
        const [k] = table(fold, h),
          w = mix(2.7, 1.7, (h - 2.9) / 42);
        const proud = 1.2 * Math.min(1, (45 - h) / 8 + 0.12);
        return [[k - proud, -w], [k - proud, w], [k + 0.35, w], [k + 0.35, -w]];
      };
      shell(out, 'concrete', at, strip(rib[i]), strip(rib[i + 1]), rib[i], rib[i + 1], tint(concrete, 0.95));
    }
  }
  // The far end of the tail stands on a keel that leans in under it, with two flat pillars at its tip.
  if (detail) {
    const block = (h) => {
      const s = (h + 0.6) / 7.2;
      return [[mix(37.4, 33.6, s), -2.4], [mix(37.4, 33.6, s), 2.4], [39.7, 2.4], [39.7, -2.4]];
    };
    shell(out, 'concrete', at, block(-0.6), block(6.6), -0.6, 6.6, tint(concrete, 0.93));
    for (const s of [1, -1]) {
      const pillar = [[38.7, 1.35], [38.7, 3.3], [40.85, 3.3], [40.85, 1.35]].map(([r, t]) => [r, s * t]);
      const p = s > 0 ? pillar : pillar.reverse();
      shell(out, 'concrete', at, p, p, -0.6, 8.15, concrete);
      flat(out, 'concrete', at, p, 8.15, true, concrete);
    }
  } else {
    const p = [[36, -3], [36, 3], [40.6, 3], [40.6, -3]];
    shell(out, 'concrete', at, p, p, -0.6, 6.6, tint(concrete, 0.95));
  }
  soldier(out, at, level, angle);
}
/** A bronze soldier, 5.6 m tall with his raised torch, on a stone plinth before the tip of the tail. */
function soldier(out, at, level, angle) {
  const plate = (r0, r1, t0, t1) => [[r0, t0], [r0, t1], [r1, t1], [r1, t0]];
  const block = (slot, p, y0, y1, color) => {
    shell(out, slot, at, p, p, y0, y1, color);
    flat(out, slot, at, p, y1, true, color);
  };
  block('base', plate(40.9, 43.4, -1.5, 1.5), -0.6, 1.3, granite);
  if (level === 'skyline') return;
  block('base', plate(41.2, 43, -1, 1), 1.3, 1.75, tint(granite, 0.7));
  const limb = (a, b, radius) => tube(out, 'bronze', at(...a), at(...b), radius, patina, level === 'master' ? 6 : 4);
  const side = angle < 1 ? 1 : -1;
  limb([42.1, -0.42, 1.75], [42.05, -0.3, 4], 0.3);
  limb([42.1, 0.42, 1.75], [42.05, 0.3, 4], 0.3);
  limb([42.05, 0, 3.8], [42, 0, 5.75], 0.62);
  if (level === 'master') {
    limb([42, 0, 5.75], [42.02, 0, 6.05], 0.2);
    lathe(out, 'bronze', [at(42.03, 0, 0)[0], at(42.03, 0, 0)[2]], [[6, 0.27, 0.27], [6.35, 0.34, 0.34], [6.42, 0.42, 0.42], [6.68, 0.3, 0.3], [6.8, 0, 0]], 8, patina);
    limb([42, side * 0.6, 5.5], [42.2, side * 1.2, 5.95], 0.2);
    limb([42.2, side * 1.2, 5.95], [42.25, side * 1.25, 7.2], 0.16);
    limb([42.25, side * 1.25, 7.1], [42.25, side * 1.25, 7.65], 0.24);
    limb([42, side * -0.65, 5.5], [42.1, side * -0.95, 4.1], 0.19);
    limb([42.35, side * -1, 1.9], [42.35, side * -0.95, 4.9], 0.08);
  } else limb([42, 0, 5.7], [42.02, 0, 6.8], 0.34);
}
function turret(out, level) {
  const sides = level === 'master' ? 30 : level === 'district' ? 18 : 9;
  const wall = [[44.5, 1.6, 1.6], [47.5, 4.7, 4.7], [66.9, 4.75, 4.75], [71, 4.75, 4.75], [71.5, 5.15, 5.15], [72.7, 5.15, 5.15]];
  lathe(out, 'trim', [0, 0], level === 'skyline' ? [wall[1], wall[5]] : wall, sides, drum, { capBottom: true, rotation: Math.PI / sides });
  const dome = [[72.7, 4.35, 4.35], [74.4, 4, 4], [75.9, 2.95, 2.95], [76.8, 1.5, 1.5], [77.05, 0, 0]];
  lathe(out, 'trim', [0, 0], level === 'skyline' ? [dome[0], dome[2], dome[4]] : dome, sides, tint(concrete, 1.05), { rotation: Math.PI / sides });
  if (level === 'skyline') return;
  // Three arched openings over a pierced screen in every gap between the palms.
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3;
    const wing = level === 'master' ? [-0.42, 0, 0.42] : [0];
    for (const d of wing) {
      const n = a + d,
        F = facade([Math.sin(n) * 4.78, Math.cos(n) * 4.78], [Math.cos(n), -Math.sin(n)]);
      opening(out, F, 0, 67.6, level === 'master' ? 1.45 : 4.6, 3.1, {
        head: level === 'master' ? 'round' : 'flat',
        glassSlot: 'window',
        frameSlot: 'trim',
        glass: dark,
        frame: tint(drum, 1.1),
        frameWidth: level === 'master' ? 0.2 : 0,
        frameDepth: 0.2,
        sill: false,
        d: 0.06,
      });
    }
    const F = facade([Math.sin(a) * 4.72, Math.cos(a) * 4.72], [Math.cos(a), -Math.sin(a)]);
    fbox(out, 'trim', F, -1.05, 1.05, 48.4, 66.7, -0.35, 0.12, tint(drum, 1.12));
    quad4(out, 'window', F.P(-0.8, 48.7, 0.16), F.P(0.8, 48.7, 0.16), F.P(0.8, 66.4, 0.16), F.P(-0.8, 66.4, 0.16), dark);
    if (level === 'master') {
      const n = 10,
        step = 17.7 / n;
      for (let k = 0; k < n; k++) {
        const y = 48.7 + step * (k + 0.5);
        const bar = (u0, y0, u1, y1) => {
          const len = Math.hypot(u1 - u0, y1 - y0),
            ox = (-(y1 - y0) / len) * 0.13,
            oy = ((u1 - u0) / len) * 0.13;
          quad4(out, 'trim', F.P(u0 - ox, y0 - oy, 0.22), F.P(u1 - ox, y1 - oy, 0.22), F.P(u1 + ox, y1 + oy, 0.22), F.P(u0 + ox, y0 + oy, 0.22), lattice);
        };
        bar(-0.8, y - step / 2, 0.8, y + step / 2);
        bar(-0.8, y + step / 2, 0.8, y - step / 2);
        bar(-0.8, y, 0.8, y);
      }
    }
  }
}
function mast(out, level) {
  if (level === 'skyline') {
    lathe(out, 'mast', [0, 0], [[76.5, 1.5, 1.5], [83, 0.7, 0.7], [99, 0.45, 0.45]], 3, steel);
    return;
  }
  const legs = [[75.4, 2.9], [81, 1.35], [97.5, 0.85]];
  const corner = (k, [y, r]) => [r * Math.cos((k * Math.PI) / 2 + 0.6), y, r * Math.sin((k * Math.PI) / 2 + 0.6)];
  const levels = level === 'master' ? [75.4, 78.2, 81, 83.8, 86.5, 89.3, 92, 94.8, 97.5] : [75.4, 81, 97.5];
  const radius = (y) => table(legs, y)[0];
  for (let k = 0; k < 4; k++)
    for (let i = 0; i + 1 < levels.length; i++) {
      const [y0, y1] = [levels[i], levels[i + 1]];
      tube(out, 'mast', corner(k, [y0, radius(y0)]), corner(k, [y1, radius(y1)]), 0.13, steel, 4);
      if (level !== 'master') continue;
      const p = corner(k, [y0, radius(y0)]),
        q = corner(k + 1, [y1, radius(y1)]);
      tube(out, 'mast', p, q, 0.08, steel, 3);
      tube(out, 'mast', corner(k, [y1, radius(y1)]), q, 0.08, steel, 3);
    }
  for (const [x, z] of [[0.5, 0.3], [-0.5, -0.3]]) tube(out, 'mast', [x, 97.3, z], [x, 100.6, z], 0.14, [0.5, 0.12, 0.08], 4);
  if (level !== 'master') return;
  for (const [a, y, r] of [[0.3, 81.6, 1.15], [2.6, 83.2, 0.8], [4.4, 87.5, 0.6], [1.2, 91.5, 0.6], [3.4, 93.8, 0.6], [5.5, 95.6, 0.65]]) {
    const o = radius(y) + 0.25,
      c = [Math.cos(a), Math.sin(a)];
    tube(out, 'mast', [c[0] * o, y, c[1] * o], [c[0] * (o + 0.45), y, c[1] * (o + 0.45)], r, dish, 10);
  }
}
/** The terrace the palms stand on, with the low basin of the eternal flame in its middle. */
function terrace(out, level) {
  const n = level === 'master' ? 48 : level === 'district' ? 30 : 15;
  const disc = (r, y0, y1, color) =>
    lathe(out, 'base', [0, 0], [[y0, r, r], [y1, r, r], [y1, 0, 0]], n, color);
  disc(45.5, -12, 0.12, paving);
  if (level === 'skyline') return;
  disc(3.4, 0.12, 0.55, tint(granite, 1.2));
  lathe(out, 'bronze', [0, 0], [[0.55, 1.1, 1.1], [0.95, 1.5, 1.5], [1.1, 1.4, 1.4]], 12, patina);
}
function build(out, level) {
  terrace(out, level);
  turret(out, level);
  mast(out, level);
  for (const angle of [Math.PI / 3, Math.PI, -Math.PI / 3]) palm(out, angle, level);
}
export const buildMaster = outward((out) => build(out, 'master'), { maxTriangles: 15900 });
export const buildDistrict = outward((out) => build(out, 'district'), { maxTriangles: 3900 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { maxTriangles: 990 });
