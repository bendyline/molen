import {
  abox,
  extrude as shell,
  fbox,
  quad4,
  outwardRing,
  wallFace,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { parts } from './outline-data.mjs';

export const surfaces = {
  limestone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.86 },
  render: { slot: 'wall', graph: 'plaster_lime', roughness: 0.91 },
  base: { slot: 'wall', graph: 'stone_granite', roughness: 0.76 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.57 },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25, metallic: 0.16 },
};
const cream = rgb('dbd9cd'),
  rear = rgb('deddd4'),
  dark = rgb('454643'),
  white = rgb('e8e8df'),
  glass = rgb('607175'),
  roof = rgb('565c5b');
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
const pieceSpecs = [
  { way: 126106133, base: -0.7, height: 17, floors: 5 },
  { way: 126106134, base: -0.1, height: 23.1, floors: 7 },
  { way: 126596732, base: 0.35, height: 20.1, floors: 6 },
  { way: 126596731, base: 0.95, height: 20.1, floors: 6 },
  { way: 126106135, base: 1.05, height: 20.1, floors: 6 },
];
const within = (p, r) => {
  let yes = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const a = r[i],
      b = r[j];
    if (
      a[1] > p[1] !== b[1] > p[1] &&
      p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      yes = !yes;
  }
  return yes;
};
function window(out, F, u, y, width, height, tier, tint = glass) {
  const a = u - width / 2,
    b = u + width / 2;
  if (tier >= 1)
    quad4(
      out,
      'frame',
      F.P(a - 0.08, y - 0.08, 0.014),
      F.P(b + 0.08, y - 0.08, 0.014),
      F.P(b + 0.08, y + height + 0.08, 0.014),
      F.P(a - 0.08, y + height + 0.08, 0.014),
      white,
    );
  quad4(
    out,
    'glass',
    F.P(a, y, 0.035),
    F.P(b, y, 0.035),
    F.P(b, y + height, 0.035),
    F.P(a, y + height, 0.035),
    tint,
  );
  if (tier >= 2) {
    quad4(
      out,
      'frame',
      F.P(u - 0.035, y, 0.045),
      F.P(u + 0.035, y, 0.045),
      F.P(u + 0.035, y + height, 0.045),
      F.P(u - 0.035, y + height, 0.045),
      white,
    );
    fbox(out, 'frame', F, a - 0.12, b + 0.12, y - 0.11, y - 0.04, 0.01, 0.18, white);
  }
  if (tier >= 3) {
    for (const side of [a, b])
      fbox(out, 'frame', F, side - 0.025, side + 0.025, y, y + height, 0.035, 0.085, white);
    fbox(out, 'frame', F, a, b, y + height - 0.035, y + height + 0.025, 0.035, 0.085, white);
  }
}
function externalFace(F, way) {
  const p = F.P(F.length / 2, 0, 0.22);
  return !parts
    .filter((p) => p.way !== way && p.way !== 1483437271)
    .some((part) => within([p[0], p[2]], part.outline));
}
function balcony(out, F, u, y, tier) {
  fbox(out, 'render', F, u - 1.7, u + 1.7, y - 0.15, y, 0.03, 1.05, rear);
  fbox(out, 'frame', F, u - 1.7, u + 1.7, y + 0.65, y + 0.76, 0.94, 1.04, white);
  if (tier >= 2) {
    for (const side of [-1, 1])
      fbox(
        out,
        'frame',
        F,
        u + side * 1.65 - 0.04,
        u + side * 1.65 + 0.04,
        y,
        y + 0.76,
        0.03,
        1.04,
        white,
      );
    fbox(out, 'glass', F, u - 1.6, u + 1.6, y + 0.1, y + 0.65, 0.96, 0.98, rgb('a3a9a3'));
  }
}
function piece(out, spec, tier) {
  const ring = outwardRing(parts.find((p) => p.way === spec.way).outline),
    top = spec.base + spec.height;
  extrude(out, 'render', ring, -2.2, top, rear, { topSlot: 'roof', topColor: roof });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 1.5 || !externalFace(F, spec.way)) continue;
    const street =
      F.normal[0] < -0.65 ||
      (spec.way === 126106133 && F.normal[1] < -0.65) ||
      (spec.way === 126106135 && F.normal[1] > 0.65);
    if (street)
      quad4(
        out,
        'limestone',
        F.P(0, -2.2, 0.006),
        F.P(F.length, -2.2, 0.006),
        F.P(F.length, top, 0.006),
        F.P(0, top, 0.006),
        cream,
      );
    quad4(
      out,
      'base',
      F.P(0, -2.2, 0.02),
      F.P(F.length, -2.2, 0.02),
      F.P(F.length, spec.base + (street ? 3.25 : 0.6), 0.02),
      F.P(0, spec.base + (street ? 3.25 : 0.6), 0.02),
      street ? dark : rgb('b3aa8d'),
    );
    if (tier)
      fbox(out, 'frame', F, 0, F.length, top - 0.15, top + 0.12, -0.02, 0.15, rgb('85867d'));
    const floors = spec.floors - 1,
      step = (spec.height - 3.35) / floors;
    if (tier === 0) {
      if (F.length > 4)
        for (let floor = 0; floor < floors; floor++)
          quad4(
            out,
            'glass',
            F.P(0.7, spec.base + 4.1 + floor * step, 0.025),
            F.P(F.length - 0.7, spec.base + 4.1 + floor * step, 0.025),
            F.P(F.length - 0.7, spec.base + 5.5 + floor * step, 0.025),
            F.P(0.7, spec.base + 5.5 + floor * step, 0.025),
            glass,
          );
      continue;
    }
    const count = Math.max(1, Math.round(F.length / (street ? 2.55 : 3.35))),
      bay = F.length / count;
    for (let floor = 0; floor < floors; floor++)
      for (let col = 0; col < count; col++) {
        const u = (col + 0.5) * bay,
          y = spec.base + 4.05 + floor * step,
          w = Math.min(street ? 1.55 : 1.25, bay * 0.66);
        window(out, F, u, y, w, 1.72, tier);
      }
    if (!street && tier >= 2 && F.length > 3) {
      const count = Math.max(1, Math.round(F.length / 3.8));
      for (let j = 0; j < count; j++)
        window(
          out,
          F,
          ((j + 0.5) * F.length) / count,
          spec.base + 1.15,
          Math.min(1.6, F.length / count - 0.5),
          1.35,
          tier,
        );
    }
    if (street) {
      const count = Math.max(1, Math.round(F.length / 3.8));
      for (let j = 0; j < count; j++)
        window(
          out,
          F,
          ((j + 0.5) * F.length) / count,
          spec.base + 0.32,
          Math.min(3.2, F.length / count - 0.35),
          2.55,
          tier,
          rgb('435454'),
        );
      if (spec.way !== 126106133 && F.normal[0] < -0.65)
        for (let floor = 0; floor < floors; floor++)
          fbox(
            out,
            'limestone',
            F,
            0,
            F.length,
            spec.base + 3.55 + floor * step,
            spec.base + 3.7 + floor * step,
            0.025,
            0.22,
            cream,
          );
    }
    if (tier >= 3 && street)
      for (let u = 2.6; u < F.length; u += 2.6)
        quad4(
          out,
          'roof',
          F.P(u - 0.007, 3.4, 0.017),
          F.P(u + 0.007, 3.4, 0.017),
          F.P(u + 0.007, top, 0.017),
          F.P(u - 0.007, top, 0.017),
          rgb('aaa99f'),
        );
  }
}
function roofHouse(out, tier) {
  // Two recessed upper decks and the documented rounded rooftop housing above the gateway.
  const levels = [
    {
      ring: [
        [-18.8, -27],
        [-8.65, -26.5],
        [-8.2, -9.3],
        [-18.1, -9],
      ],
      base: 23,
      top: 26.1,
    },
    {
      ring: [
        [-16.2, -26],
        [-8.7, -25.6],
        [-8.3, -10.8],
        [-15.6, -10.5],
      ],
      base: 26.1,
      top: 29,
    },
  ];
  for (const level of levels) {
    extrude(out, 'limestone', level.ring, level.base, level.top, cream, {
      topSlot: 'roof',
      topColor: roof,
    });
    const ring = outwardRing(level.ring);
    for (let i = 0; i < ring.length; i++) {
      const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
      const n = Math.max(1, Math.floor(F.length / 2.6));
      for (let j = 0; j < n; j++)
        window(out, F, ((j + 0.5) * F.length) / n, level.base + 0.65, 1.3, 1.7, tier);
    }
  }
  const steps = tier === 0 ? 8 : tier === 1 ? 12 : 24,
    cx = -13.4,
    cz = -5.6,
    r = 4.7;
  const ring = [];
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI / 2 + (Math.PI * i) / steps;
    ring.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
  }
  ring.push([-8.2, cz - r], [-8.2, cz + r]);
  extrude(out, 'limestone', ring, 22.8, 29, cream, { topSlot: 'roof', topColor: roof });
  const outer = outwardRing(ring);
  for (let i = 0; i < outer.length; i++) {
    const F = wallFace(outer[i], outer[(i + 1) % outer.length]);
    if (F.length < 0.3) continue;
    window(out, F, F.length / 2, 26.2, Math.max(0.18, F.length - 0.15), 1.65, Math.min(tier, 2));
  }
  abox(out, 'frame', [-13.46, 29, -5.66], [-13.34, 32.5, -5.54], dark);
  if (tier >= 2) {
    for (const z of [-23, 7, 28]) {
      abox(out, 'render', [-13, 21.3, z], [-10.3, 22.5, z + 1.8], rear);
      abox(out, 'roof', [-13.12, 22.5, z - 0.12], [-10.18, 22.65, z + 1.92], roof);
    }
  }
}
function northSetbacks(out, tier) {
  const source = parts.find((p) => p.way === 126106133).outline;
  for (let level = 0; level < 2; level++) {
    const shift = (level + 1) * 1.35,
      ring = source.map(([x, z]) => [x < -16 ? x + shift : x, z < -38 ? z + shift : z]);
    const base = 16.3 + 3 * level,
      top = base + 3;
    extrude(out, 'limestone', ring, base, top, cream, { topSlot: 'roof', topColor: roof });
    const outer = outwardRing(ring);
    for (let i = 0; i < outer.length; i++) {
      const F = wallFace(outer[i], outer[(i + 1) % outer.length]);
      if (F.length < 4) continue;
      const n = Math.max(1, Math.floor(F.length / 2.8));
      for (let j = 0; j < n; j++)
        window(out, F, ((j + 0.5) * F.length) / n, base + 0.6, 1.45, 1.7, tier);
    }
  }
}
function stairBays(out, tier) {
  for (const [x, z, base, top] of [
    [-7.55, -9.2, -0.1, 24.1],
    [-6.85, 7.2, 0.35, 21.6],
    [-6.15, 24, 0.95, 22.1],
  ]) {
    abox(out, 'render', [x - 0.6, base + 0.35, z - 1.5], [x + 0.55, top, z + 1.5], rear);
    const F = wallFace([x + 0.56, z + 1.5], [x + 0.56, z - 1.5]);
    quad4(
      out,
      'glass',
      F.P(0.5, base + 2, 0.02),
      F.P(2.5, base + 2, 0.02),
      F.P(2.5, top - 1, 0.02),
      F.P(0.5, top - 1, 0.02),
      rgb('4b5652'),
    );
    if (tier >= 2)
      for (let y = base + 2; y < top - 1; y += 1.45)
        fbox(out, 'frame', F, 0.5, 2.5, y, y + 0.045, 0.03, 0.06, rgb('b1b4a8'));
    if (tier >= 2)
      for (const zz of [z - 5.4, z + 5.4]) {
        const B = wallFace([x - 0.15, zz + 2], [x - 0.15, zz - 2]);
        for (let floor = 0; floor < 5; floor++)
          balcony(out, B, 2, base + 3.45 + floor * 3.25, tier);
      }
  }
}
function build(out, tier) {
  for (const spec of pieceSpecs) piece(out, spec, tier);
  northSetbacks(out, tier);
  roofHouse(out, tier);
  stairBays(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
