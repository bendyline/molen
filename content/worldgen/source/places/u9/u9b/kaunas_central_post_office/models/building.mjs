import {
  abox,
  extrude as shell,
  fbox,
  quad4,
  outwardRing,
  wallFace,
  rgb,
  lathe,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { parts } from './outline-data.mjs';
export const surfaces = {
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.88 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.77 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.58 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.74 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.15 },
};
const cream = rgb('d8c3a0'),
  rear = rgb('ded5bf'),
  pink = rgb('9b8780'),
  dark = rgb('343c3b'),
  glass = rgb('637678'),
  roof = rgb('777e7b'),
  white = rgb('dddcd1');
function extrude(out, ...args) {
  const capped = {
    ...out,
    addCap(slot, ref, outer, holes, height, normal, uv, color) {
      const points = [...outer, ...holes.flat()],
        starts = [];
      let count = outer.length;
      for (const ring of holes) {
        starts.push(count);
        count += ring.length;
      }
      const ids = earcut(points.flat(), starts, 2);
      for (let i = 0; i < ids.length; i += 3) {
        const p = ids
          .slice(i, i + 3)
          .map((id) => [points[id][0], height(points[id]), points[id][1]]);
        const y =
          (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
        if (y * normal[1] < 0) [p[1], p[2]] = [p[2], p[1]];
        out.addTriangle(
          slot,
          ref,
          p,
          normal,
          p.map((v) => [v[0], v[2]]),
          color,
        );
      }
      return ids.length > 0;
    },
  };
  shell(capped, ...args);
}
function beam(out, slot, a, b, r, color) {
  const d = b.map((v, i) => v - a[i]),
    len = Math.hypot(...d),
    n = d.map((v) => v / len),
    q = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    u = [n[1] * q[2] - n[2] * q[1], n[2] * q[0] - n[0] * q[2], n[0] * q[1] - n[1] * q[0]],
    ul = Math.hypot(...u);
  for (let i = 0; i < 3; i++) u[i] /= ul;
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]],
    at = (p, t) => p.map((x, i) => x + r * (u[i] * Math.cos(t) + v[i] * Math.sin(t)));
  for (let k = 0; k < 4; k++) {
    const t = (k * Math.PI) / 2,
      t1 = ((k + 1) * Math.PI) / 2;
    quad4(out, slot, at(a, t), at(a, t1), at(b, t1), at(b, t), color);
  }
}
function window(out, F, u, y, w, h, tier, color = glass) {
  const a = u - w / 2,
    b = u + w / 2;
  if (tier)
    quad4(
      out,
      'frame',
      F.P(a - 0.07, y - 0.06, 0.019),
      F.P(b + 0.07, y - 0.06, 0.019),
      F.P(b + 0.07, y + h + 0.07, 0.019),
      F.P(a - 0.07, y + h + 0.07, 0.019),
      dark,
    );
  quad4(
    out,
    'glass',
    F.P(a, y, 0.035),
    F.P(b, y, 0.035),
    F.P(b, y + h, 0.035),
    F.P(a, y + h, 0.035),
    color,
  );
  if (tier >= 2) {
    fbox(out, 'frame', F, a - 0.11, b + 0.11, y - 0.1, y - 0.035, 0.02, 0.15, dark);
    quad4(
      out,
      'frame',
      F.P(u - 0.035, y, 0.052),
      F.P(u + 0.035, y, 0.052),
      F.P(u + 0.035, y + h, 0.052),
      F.P(u - 0.035, y + h, 0.052),
      dark,
    );
    quad4(
      out,
      'frame',
      F.P(a, y + h * 0.75, 0.054),
      F.P(b, y + h * 0.75, 0.054),
      F.P(b, y + h * 0.75 + 0.04, 0.054),
      F.P(a, y + h * 0.75 + 0.04, 0.054),
      dark,
    );
  }
  if (tier >= 3)
    for (const x of [a, b])
      fbox(out, 'frame', F, x - 0.025, x + 0.025, y, y + h, 0.04, 0.085, dark);
}
function clip(ring, z, keepBelow) {
  const result = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      inside = (p) => (keepBelow ? p[1] <= z : p[1] >= z);
    if (inside(a)) result.push(a);
    if (inside(a) !== inside(b)) {
      const t = (z - a[1]) / (b[1] - a[1]);
      result.push([a[0] + t * (b[0] - a[0]), z]);
    }
  }
  return result;
}
function rearWings(out, tier) {
  const ring = parts[0].outline;
  const blocks = [
    { r: clip(ring, -7, true), h: 8.2, floors: 2 },
    { r: clip(clip(ring, -7, false), 10, true), h: 7.6, floors: 2 },
    { r: clip(clip(ring, 10, false), 20, true), h: 16.6, floors: 4 },
  ];
  for (const B of blocks) {
    extrude(out, 'render', B.r, -1.2, B.h, rear, { topSlot: 'roof', topColor: roof });
    const r = outwardRing(B.r);
    for (let i = 0; i < r.length; i++) {
      const F = wallFace(r[i], r[(i + 1) % r.length]);
      const backOfFront =
        B.h === 16.6 && Math.abs(F.origin[1] - 10) < 0.02 && Math.abs(F.normal[1]) > 0.99;
      if (
        F.length < 2 ||
        (!backOfFront &&
          Math.abs(F.normal[1]) > 0.99 &&
          [-7, 10, 20].some((z) => Math.abs(F.origin[1] - z) < 0.02))
      )
        continue;
      quad4(
        out,
        'base',
        F.P(0, -1.2, 0.014),
        F.P(F.length, -1.2, 0.014),
        F.P(F.length, 0.5, 0.014),
        F.P(0, 0.5, 0.014),
        pink,
      );
      if (tier) fbox(out, 'roof', F, 0, F.length, B.h - 0.12, B.h + 0.12, -0.02, 0.12, roof);
      for (let floor = 0; floor < B.floors; floor++) {
        const y = 1.1 + (floor * (B.h - 0.5)) / B.floors;
        if (!tier) {
          quad4(
            out,
            'glass',
            F.P(0.5, y, 0.03),
            F.P(F.length - 0.5, y, 0.03),
            F.P(F.length - 0.5, y + 1.5, 0.03),
            F.P(0.5, y + 1.5, 0.03),
            glass,
          );
          continue;
        }
        const count = Math.max(1, Math.floor(F.length / 3.15));
        for (let j = 0; j < count; j++) {
          const u = ((j + 0.5) * F.length) / count,
            x = F.P(u, 0)[0];
          if (backOfFront && floor < 2 && x > -13 && x < 7.5) continue;
          window(out, F, u, y, Math.min(1.8, F.length / count - 0.5), 1.7, tier);
        }
      }
    }
  }
}
const center = -3.12,
  left = -21.2,
  right = 15;
function curvedRing(side, steps) {
  const r = 3.2,
    cx = center + side * 7.7,
    cz = 24.3,
    outer = side < 0 ? left + 4.2 : right - 4.2,
    inner = cx - side * r,
    points = [
      [outer, 20],
      [inner, 20],
      [inner, cz],
    ];
  for (let j = 1; j <= steps; j++) {
    const a = (side < 0 ? 0 : Math.PI) + ((((side < 0 ? 1 : -1) * j) / steps) * Math.PI) / 2;
    points.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
  }
  points.push([outer, cz + r]);
  return outwardRing(points);
}
function bands(out, r, tier) {
  for (let i = 0; i < r.length; i++) {
    const F = wallFace(r[i], r[(i + 1) % r.length]);
    if (
      (F.origin[1] < 24.29 && Math.min(r[i][1], r[(i + 1) % r.length][1]) < 24.29) ||
      F.length < 0.05
    )
      continue;
    for (let floor = 0; floor < 4; floor++) {
      const y = 1.35 + floor * 3.6,
        w = Math.max(0.05, F.length - (tier ? 0.06 : 0.03));
      quad4(
        out,
        'glass',
        F.P(-0.002, y, 0.035),
        F.P(F.length + 0.002, y, 0.035),
        F.P(F.length + 0.002, y + 2.05, 0.035),
        F.P(-0.002, y + 2.05, 0.035),
        floor === 0 ? rgb('9aadaa') : glass,
      );
      if (tier) {
        for (const h of [y - 0.04, y + 2.05])
          fbox(out, 'frame', F, 0, F.length, h, h + 0.055, 0.045, 0.11, dark);
      }
      if (tier >= 2)
        quad4(
          out,
          'frame',
          F.P(0, y + 1.64, 0.055),
          F.P(F.length, y + 1.64, 0.055),
          F.P(F.length, y + 1.68, 0.055),
          F.P(0, y + 1.68, 0.055),
          dark,
        );
      if (tier >= 2 && F.length > 2) {
        const n = Math.ceil(F.length / 1.5);
        for (let j = 1; j < n; j++)
          fbox(
            out,
            'frame',
            F,
            (j * F.length) / n - 0.035,
            (j * F.length) / n + 0.035,
            y,
            y + 2.05,
            0.04,
            0.095,
            dark,
          );
      }
      if (tier >= 3)
        for (const h of [y - 0.13, y + 2.13])
          fbox(out, 'frame', F, 0, F.length, h, h + 0.035, 0.02, 0.13, dark);
    }
    if (tier >= 2 && F.length > 1.5) {
      for (let j = 0; j < Math.floor(F.length / 2.5); j++) {
        const u = ((j + 0.5) * F.length) / Math.floor(F.length / 2.5);
        lathe(
          out,
          'frame',
          [F.P(u, 0, 0.02)[0], F.P(u, 0, 0.02)[2]],
          [
            [15.8, 0.09, 0.09],
            [15.9, 0.09, 0.09],
          ],
          8,
          dark,
        );
      }
    }
  }
}
function front(out, tier) {
  const steps = [2, 5, 10, 16][tier];
  for (const side of [-1, 1]) {
    const ring = curvedRing(side, steps);
    extrude(out, 'render', ring, -1.2, 16.8, cream, { topSlot: 'roof', topColor: roof });
    const rr = outwardRing(ring);
    for (let i = 0; i < rr.length; i++) {
      const F = wallFace(rr[i], rr[(i + 1) % rr.length]);
      quad4(
        out,
        'base',
        F.P(0, -1.2, 0.011),
        F.P(F.length, -1.2, 0.011),
        F.P(F.length, 0.9, 0.011),
        F.P(0, 0.9, 0.011),
        pink,
      );
      if (tier) fbox(out, 'roof', F, 0, F.length, 16.74, 16.94, -0.02, 0.17, roof);
      if (tier >= 2 && F.normal[1] > 0.1) {
        fbox(out, 'roof', F, 0, F.length, 16.7, 16.74, 0.1, 0.3, roof);
        if (tier === 3)
          for (let x = 0.5; x < F.length; x += 1.4)
            beam(out, 'frame', F.P(x, 16.95, 0.02), F.P(x, 17.55, 0.02), 0.024, dark);
        beam(out, 'frame', F.P(0, 17.55, 0.02), F.P(F.length, 17.55, 0.02), 0.024, dark);
      }
    }
    bands(out, ring, tier);
    if (tier >= 1)
      for (let j = 0; j <= 3; j++) {
        const a = (side < 0 ? 0 : Math.PI) + ((side < 0 ? 1 : -1) * j * Math.PI) / 6,
          cx = center + side * 7.7,
          cz = 24.3,
          p = [cx + 3.255 * Math.cos(a), cz + 3.255 * Math.sin(a)];
        for (let floor = 0; floor < 4; floor++)
          beam(
            out,
            'frame',
            [p[0], 1.35 + floor * 3.6, p[1]],
            [p[0], 3.4 + floor * 3.6, p[1]],
            0.035,
            dark,
          );
      }
    const a = side < 0 ? left : right - 4.2,
      b = a + 4.2;
    abox(out, 'render', [a, -1.2, 20], [b, 20.2, 31.2], cream);
    abox(out, 'base', [a, -1.2, 31.205], [b, 0.8, 31.26], pink);
    if (tier) abox(out, 'roof', [a - 0.08, 20.2, 19.9], [b + 0.08, 20.36, 31.35], roof);
    const F = wallFace([a, 31.22], [b, 31.22]),
      u = 2.1;
    window(out, F, u, 5.2, 0.85, 11.7, 0, rgb('4e5b57'));
    window(out, F, u, 0.95, 1.3, 1.9, tier);
    if (tier >= 1) {
      for (let y = 5.2; y < 16.7; y += 1.67) {
        beam(
          out,
          'render',
          F.P(u - 0.42, y, 0.08),
          F.P(u + 0.42, Math.min(y + 1.67, 16.9), 0.08),
          0.045,
          white,
        );
        beam(
          out,
          'render',
          F.P(u + 0.42, y, 0.08),
          F.P(u - 0.42, Math.min(y + 1.67, 16.9), 0.08),
          0.045,
          white,
        );
      }
    }
  }
  abox(out, 'render', [center - 4.48, -1.2, 19.6], [center + 4.48, 20.6, 23.5], cream);
  const F = wallFace([center - 4.48, 23.52], [center + 4.48, 23.52]);
  for (let floor = 0; floor < 4; floor++)
    for (let j = 0; j < 3; j++) window(out, F, 1.48 + j * 3, 4.7 + floor * 3.15, 1.8, 2.18, tier);
  if (tier >= 1) {
    fbox(out, 'render', F, 0.5, 8.46, 17.65, 17.85, 0.025, 0.22, cream);
    for (const u of [0.48, 8.48])
      fbox(out, 'render', F, u - 0.1, u + 0.1, 4.45, 17.9, 0.025, 0.15, cream);
  }
  fbox(out, 'roof', F, -0.1, 9.06, 20.55, 20.75, -0.08, 0.25, roof);
  // Pink granite entrance, three separate doors and two round support columns.
  for (let j = 0; j < 3; j++) window(out, F, 1.55 + j * 2.95, 0.65, 2.4, 3.1, tier, rgb('34433f'));
  for (const u of [0.2, 8.75]) fbox(out, 'base', F, u - 0.2, u + 0.2, 0.3, 4.2, 0.04, 0.65, pink);
  fbox(out, 'base', F, 0, 8.96, 3.9, 4.45, 0.03, 0.7, pink);
  for (const u of [3.02, 5.97]) {
    const p = F.P(u, 0, 0.45);
    lathe(
      out,
      'base',
      [p[0], p[2]],
      [
        [0.35, 0.25, 0.25],
        [0.55, 0.25, 0.25],
        [3.75, 0.23, 0.23],
        [3.9, 0.29, 0.29],
      ],
      tier ? 12 : 6,
      pink,
    );
  }
  if (tier >= 2)
    for (let i = 0; i < 6; i++)
      abox(
        out,
        'base',
        [center - 4.35, -0.8, 23.6 + i * 0.42],
        [center + 4.35, 0.45 - i * 0.14, 23.6 + (i + 1) * 0.42],
        pink,
      );
  if (tier >= 2)
    for (const side of [-1, 1]) {
      beam(
        out,
        'frame',
        [center + side * 4.15, 1.5, 23.9],
        [center + side * 4.15, 0.7, 26],
        0.035,
        dark,
      );
      for (const z of [24, 25.8])
        beam(
          out,
          'frame',
          [center + side * 4.15, -0.1, z],
          [center + side * 4.15, 1.4 - (z - 24) * 0.4, z],
          0.03,
          dark,
        );
    }
  // Original geometric square clock and lettering, not a copied image texture.
  fbox(out, 'frame', F, 3.63, 5.33, 18.35, 19.65, 0.03, 0.11, dark);
  if (tier >= 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        u = 4.48 + Math.sin(a) * 0.61,
        y = 19 + Math.cos(a) * 0.46;
      fbox(out, 'frame', F, u - 0.045, u + 0.045, y - 0.055, y + 0.055, 0.12, 0.15, white);
    }
    beam(out, 'frame', F.P(4.48, 19, 0.16), F.P(4.75, 19.28, 0.16), 0.025, white);
    beam(out, 'frame', F.P(4.48, 19, 0.16), F.P(5.01, 19.11, 0.16), 0.025, white);
  }
  if (tier >= 2) {
    beam(out, 'frame', F.P(0.1, 4.55, 0.75), F.P(8.86, 4.55, 0.75), 0.025, dark);
    beam(out, 'frame', F.P(0.1, 5.25, 0.75), F.P(8.86, 5.25, 0.75), 0.025, dark);
    const letters = [
      '11110/10001/10001/11110/10000/10000/10000',
      '01110/10001/10001/11111/10001/10001/10001',
      '01111/10000/10000/01110/00001/00001/11110',
      '11111/00100/00100/00100/00100/00100/00100',
      '01110/10001/10001/11111/10001/10001/10001',
      '01111/10000/10000/01110/00001/00001/11110',
    ];
    for (let k = 0; k < letters.length; k++) {
      const rows = letters[k].split('/');
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 5; x++)
          if (rows[y][x] === '1')
            quad4(
              out,
              'frame',
              F.P(0.7 + k * 1.25 + x * 0.16, 5.23 - y * 0.13, 0.82),
              F.P(0.7 + k * 1.25 + (x + 1) * 0.16, 5.23 - y * 0.13, 0.82),
              F.P(0.7 + k * 1.25 + (x + 1) * 0.16, 5.36 - y * 0.13, 0.82),
              F.P(0.7 + k * 1.25 + x * 0.16, 5.36 - y * 0.13, 0.82),
              white,
            );
    }
    beam(out, 'frame', F.P(3.2, 5.68, 0.82), F.P(3.55, 5.45, 0.82), 0.035, white);
    beam(out, 'frame', F.P(3.55, 5.45, 0.82), F.P(3.9, 5.68, 0.82), 0.035, white);
  }
}
function roundStair(out, tier) {
  const cx = 10.2,
    cz = 12.2,
    r = 2.35,
    n = [8, 12, 24, 32][tier],
    ring = Array.from({ length: n }, (_, i) => [
      cx + r * Math.cos((i * Math.PI * 2) / n),
      cz + r * Math.sin((i * Math.PI * 2) / n),
    ]);
  extrude(out, 'render', ring, -1.2, 19, rear, { topSlot: 'roof', topColor: roof });
  lathe(
    out,
    'roof',
    [cx, cz],
    [
      [19, r + 0.12, r + 0.12],
      [19.45, 1.5, 1.5],
      [19.65, 0.3, 0.3],
    ],
    n,
    roof,
  );
  if (tier)
    for (let i = 0; i < 3; i++) {
      const a = Math.PI * 0.12 + i * Math.PI * 0.42,
        F = wallFace(
          [cx + r * Math.cos(a) - Math.sin(a) * 0.6, cz + r * Math.sin(a) + Math.cos(a) * 0.6],
          [cx + r * Math.cos(a) + Math.sin(a) * 0.6, cz + r * Math.sin(a) - Math.cos(a) * 0.6],
        );
      for (let floor = 0; floor < 5; floor++)
        window(out, F, 0.6, 1.3 + floor * 3.35, 0.75, 1.3, tier);
    }
}
function build(out, tier) {
  rearWings(out, tier);
  front(out, tier);
  roundStair(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
