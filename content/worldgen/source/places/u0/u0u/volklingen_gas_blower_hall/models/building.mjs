import {
  abox,
  fbox,
  quad4,
  tri,
  facade,
  wallFace,
  outwardRing,
  rgb,
  lathe,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import { parts } from './outline-data.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.93 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.82, metallic: 0.28 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.86, metallic: 0.15 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.9 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.12 },
};
const brick = rgb('c6c5b9'),
  brick2 = rgb('b4b2a6'),
  cement = rgb('bbbcb3'),
  steel = rgb('666b63'),
  rust = rgb('817a6c'),
  roof = rgb('8a8d83'),
  glass = rgb('596560'),
  tile = rgb('5c5e57');

function upward(out, slot, a, b, c, d, color) {
  quad4(out, slot, d, c, b, a, color);
}
function cap(out, slot, ring, y, color) {
  const ids = earcut(ring.flat(), [], 2);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((n) => [ring[n][0], y, ring[n][1]]);
    const c = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (c < 0) [p[1], p[2]] = [p[2], p[1]];
    tri(out, slot, ...p, color);
  }
}
function prism(out, slot, ring, low, high, color) {
  const r = outwardRing(ring);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(
      out,
      slot,
      [...a.slice(0, 1), low, a[1]],
      [b[0], low, b[1]],
      [b[0], high, b[1]],
      [a[0], high, a[1]],
      color,
    );
  }
  cap(out, slot, ring, high, color);
}
function clip(ring, axis, value, less) {
  const result = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length],
      inside = (p) => (less ? p[axis] <= value : p[axis] >= value);
    if (inside(a)) result.push(a);
    if (inside(a) !== inside(b)) {
      const t = (value - a[axis]) / (b[axis] - a[axis]);
      result.push(a.map((v, n) => v + t * (b[n] - v)));
    }
  }
  return result;
}
function mainPart(a, b) {
  return clip(clip(clip(parts[0].outline, 1, 6.17, true), 0, a, false), 0, b, true);
}
function beam(out, a, b, r, color = steel) {
  const d = b.map((v, i) => v - a[i]),
    len = Math.hypot(...d),
    n = d.map((v) => v / len),
    q = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    u = [n[1] * q[2] - n[2] * q[1], n[2] * q[0] - n[0] * q[2], n[0] * q[1] - n[1] * q[0]],
    ul = Math.hypot(...u);
  for (let i = 0; i < 3; i++) u[i] /= ul;
  const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]],
    P = (p, t) => p.map((x, i) => x + r * (u[i] * Math.cos(t) + v[i] * Math.sin(t)));
  for (let j = 0; j < 4; j++) {
    const t = (j * Math.PI) / 2,
      t1 = ((j + 1) * Math.PI) / 2;
    quad4(out, 'steel', P(a, t), P(a, t1), P(b, t1), P(b, t), color);
  }
}
function pane(out, F, u, y, w, h, tier) {
  const a = u - w / 2,
    b = u + w / 2;
  quad4(
    out,
    'steel',
    F.P(a - 0.08, y - 0.08, 0.025),
    F.P(b + 0.08, y - 0.08, 0.025),
    F.P(b + 0.08, y + h + 0.08, 0.025),
    F.P(a - 0.08, y + h + 0.08, 0.025),
    steel,
  );
  quad4(
    out,
    'glass',
    F.P(a, y, 0.045),
    F.P(b, y, 0.045),
    F.P(b, y + h, 0.045),
    F.P(a, y + h, 0.045),
    glass,
  );
  if (tier >= 2) {
    for (let x = a + 0.65; x < b - 0.1; x += 0.65)
      quad4(
        out,
        'steel',
        F.P(x - 0.025, y, 0.06),
        F.P(x + 0.025, y, 0.06),
        F.P(x + 0.025, y + h, 0.06),
        F.P(x - 0.025, y + h, 0.06),
        steel,
      );
    for (let z = y + 0.7; z < y + h; z += 0.7)
      quad4(
        out,
        'steel',
        F.P(a, z - 0.025, 0.065),
        F.P(b, z - 0.025, 0.065),
        F.P(b, z + 0.025, 0.065),
        F.P(a, z + 0.025, 0.065),
        steel,
      );
  }
  if (tier === 3)
    fbox(out, 'concrete', F, a - 0.14, b + 0.14, y - 0.16, y - 0.08, 0.01, 0.18, cement);
}
function disc(out, F, u, y, r, tier) {
  const n = [5, 8, 12, 20][tier];
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI * 2) / n,
      b = ((j + 1) * Math.PI * 2) / n,
      p = (t, R, d) => F.P(u + Math.cos(t) * R, y + Math.sin(t) * R, d);
    tri(out, 'glass', F.P(u, y, 0.06), p(a, r, 0.06), p(b, r, 0.06), glass);
    if (tier)
      quad4(
        out,
        'brick',
        p(a, r + 0.19, 0.09),
        p(b, r + 0.19, 0.09),
        p(b, r, 0.09),
        p(a, r, 0.09),
        brick2,
      );
  }
  if (tier >= 2) {
    fbox(out, 'steel', F, u - 0.025, u + 0.025, y - r, y + r, 0.07, 0.105, steel);
    fbox(out, 'steel', F, u - r, u + r, y - 0.025, y + 0.025, 0.07, 0.105, steel);
  }
}
function archedWindow(out, F, u, y, w, h, tier) {
  const r = w / 2,
    n = [3, 5, 8, 12][tier],
    spring = y + h - r;
  pane(out, F, u, y, w, h - r, tier);
  for (let j = 0; j < n; j++) {
    const a = (j * Math.PI) / n,
      b = ((j + 1) * Math.PI) / n,
      P = (t, R, d) => F.P(u + R * Math.cos(t), spring + R * Math.sin(t), d);
    tri(out, 'glass', F.P(u, spring, 0.047), P(a, r, 0.047), P(b, r, 0.047), glass);
    if (tier)
      quad4(
        out,
        'brick',
        P(a, r + 0.18, 0.08),
        P(b, r + 0.18, 0.08),
        P(b, r, 0.08),
        P(a, r, 0.08),
        brick2,
      );
  }
  if (tier >= 2) fbox(out, 'steel', F, u - 0.025, u + 0.025, y, spring + r, 0.07, 0.11, steel);
}

// Native +X is northwest; +Z is the public northeastern elevation.
const sections = [
  { a: -72.4, b: -50.4, h: 12.8, rise: 1.1, kind: 'concrete' },
  { a: -50.4, b: -9, h: 14.1, rise: 2.8, kind: 'arched' },
  { a: -9, b: 39, h: 15.7, rise: 2.4, kind: 'oculus' },
  { a: 39, b: 77.7, h: 15.9, rise: 2.7, kind: 'rectangular' },
];
// The mapped outline cuts the hall's north corner off between these two points, in [x, z].
const cutBack = parts[0].outline.at(-2),
  cutEnd = parts[0].outline.at(-1);
/** A sloping roof over an outline in [x, z], its height read from z. */
function slope(out, slot, ring, height, color) {
  const ids = earcut(ring.flat(), [], 2);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((n) => [ring[n][0], height(ring[n][1]), ring[n][1]]);
    const up = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    if (up < 0) [p[1], p[2]] = [p[2], p[1]];
    tri(out, slot, ...p, color);
  }
}
function hall(out, tier) {
  prism(out, 'concrete', parts[0].outline, -2.0, 0.4, rgb('817f74'));
  for (const S of sections) {
    const ring = mainPart(S.a, S.b);
    prism(
      out,
      S.kind === 'concrete' ? 'concrete' : 'brick',
      ring,
      0.4,
      S.h,
      S.kind === 'concrete' ? cement : brick,
    );
    const a = S.a,
      b = S.b,
      z0 = -28.79,
      z1 = 6.17,
      mid = (z0 + z1) / 2,
      peak = S.h + S.rise;
    const cut = b > cutEnd[0],
      rise = (z) => S.h + (S.rise * (z - z0)) / (mid - z0);
    if (cut)
      slope(out, 'roof', [[a, z0], cutBack, [b, cutEnd[1]], [b, mid], [a, mid]], rise, roof);
    else upward(out, 'roof', [a, S.h, z0], [b, S.h, z0], [b, peak, mid], [a, peak, mid], roof);
    upward(out, 'roof', [a, peak, mid], [b, peak, mid], [b, S.h, z1], [a, S.h, z1], roof);
    for (const [x, sign] of [
      [a, -1],
      [b, 1],
    ]) {
      if (cut && sign > 0) {
        // The end gable stops at the cut corner, whose wall goes up to the slope as well.
        const edge = rise(cutEnd[1]);
        const under = [b, S.h, cutEnd[1]];
        const eave = [b, edge, cutEnd[1]];
        tri(out, 'brick', under, eave, [b, peak, mid], brick);
        tri(out, 'brick', under, [b, peak, mid], [b, S.h, z1], brick);
        tri(out, 'brick', [cutBack[0], S.h, z0], eave, under, brick);
        continue;
      }
      const p = [
        [x, S.h, z0],
        [x, peak, mid],
        [x, S.h, z1],
      ];
      if (sign < 0) p.reverse();
      tri(
        out,
        S.kind === 'concrete' ? 'concrete' : 'brick',
        ...p,
        S.kind === 'concrete' ? cement : brick,
      );
    }
    if (tier) {
      const rw = S.kind === 'arched' ? 3.2 : S.kind === 'oculus' ? 4.8 : 6.2,
        top = peak + 0.75;
      abox(out, 'steel', [a + 1, peak - 0.45, mid - rw], [b - 1, top, mid + rw], steel);
      for (const sign of [-1, 1]) {
        const F = facade([sign > 0 ? a + 1 : b - 1, mid + sign * rw], [sign, 0]);
        pane(out, F, (b - a - 2) / 2, peak - 0.22, b - a - 2.5, 0.7, tier >= 2 ? 2 : 0);
      }
      upward(
        out,
        'roof',
        [a + 1, top, mid - rw - 0.2],
        [b - 1, top, mid - rw - 0.2],
        [b - 1, top + 0.5, mid],
        [a + 1, top + 0.5, mid],
        roof,
      );
      upward(
        out,
        'roof',
        [a + 1, top + 0.5, mid],
        [b - 1, top + 0.5, mid],
        [b - 1, top, mid + rw + 0.2],
        [a + 1, top, mid + rw + 0.2],
        roof,
      );
    }
    for (const sign of [-1, 1]) {
      const end = cut && sign < 0 ? cutBack[0] : b;
      const F = facade([sign > 0 ? a : end, sign > 0 ? 6.19 : -28.81], [sign, 0]),
        L = end - a,
        n = Math.round(L / (S.kind === 'oculus' ? 6.2 : 7.2));
      if (!tier) {
        pane(out, F, L / 2, 3.6, L - 1.1, 4.8, 0);
        if (S.kind === 'oculus')
          for (let i = 0; i < n; i++) disc(out, F, ((i + 0.5) * L) / n, 12, 0.68, 0);
        continue;
      }
      for (let i = 0; i <= n; i++) {
        const u = (i * L) / n;
        // The brick hall's own pilaster stands where the concrete extension meets it.
        if (S.kind === 'concrete' && i === (sign > 0 ? n : 0)) continue;
        fbox(
          out,
          S.kind === 'concrete' ? 'concrete' : 'brick',
          F,
          u - 0.24,
          u + 0.24,
          0.3,
          S.h - 0.15,
          0.01,
          0.28,
          S.kind === 'concrete' ? cement : brick2,
        );
      }
      fbox(out, 'brick', F, 0, L, S.h - 0.38, S.h - 0.2, 0.01, 0.23, brick2);
      for (let i = 0; i < n; i++) {
        const u = ((i + 0.5) * L) / n,
          w = Math.min(2.8, L / n - 1.0);
        if (['oculus', 'arched'].includes(S.kind)) {
          archedWindow(out, F, u, 2.2, w, 6.8, tier);
          if (S.kind === 'oculus') disc(out, F, u, 12.2, 0.83, tier);
        } else {
          pane(out, F, u, 2.3, L / n - 0.85, 4.1, tier);
          pane(out, F, u, 9.5, L / n - 0.85, 2.3, tier);
        }
      }
      if (tier >= 2) {
        beam(out, F.P(0, S.h + 0.45, 0.05), F.P(L, S.h + 0.45, 0.05), 0.045);
        beam(out, F.P(0, S.h + 1.0, 0.05), F.P(L, S.h + 1.0, 0.05), 0.045);
        for (let u = 0; u <= L; u += 2.7)
          beam(out, F.P(u, S.h, 0.05), F.P(u, S.h + 1, 0.05), 0.045);
      }
    }
  }
}
function annexes(out, tier) {
  // Both annexes are within the same mapped owner. The taller utility structures beyond it are not.
  const southeast = [
      ...clip(clip(parts[0].outline, 0, -50.35, true), 1, 6.17, false).filter(([, z]) => z > 6.2),
      parts[0].outline[9],
      [sections[0].a, 3.47],
      [sections[0].a, 6.17],
      [-50.359, 6.17],
    ],
    northwest = clip(clip(parts[0].outline, 0, 38.83, false), 1, 6.17, false);
  for (const [i, ring] of [southeast, northwest].entries()) {
    const h = i ? 6.6 : 6.0;
    prism(out, 'brick', ring, 0.4, h, brick2);
    const r = outwardRing(ring);
    for (let j = 0; j < r.length; j++) {
      const F = wallFace(r[j], r[(j + 1) % r.length]);
      if (Math.max(r[j][1], r[(j + 1) % r.length][1]) < 6.2) continue;
      const n = Math.max(1, Math.floor(F.length / 5));
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.5) * F.length) / n;
        if (tier) archedWindow(out, F, u, 1.0, Math.min(1.9, F.length / n - 1), 3.6, tier);
        else pane(out, F, u, 1.0, Math.min(1.9, F.length / n - 1), 3.6, 0);
      }
      if (tier) fbox(out, 'brick', F, 0, F.length, h - 0.3, h - 0.1, 0, 0.15, brick);
    }
    if (i) {
      const a = 38.9,
        b = 79.6,
        z0 = 6.15,
        z1 = 17.6,
        mid = (z0 + z1) / 2,
        top = 10;
      // Its end wall steps out 2 m beyond `step`: the roof follows, its own gable stays behind.
      const inner = 77.62,
        step = 13.54,
        slopeY = (z) => h + (top - h) * (1 - Math.abs(z - mid) / ((z1 - z0) / 2));
      upward(out, 'tile', [a, h, z0], [inner, h, z0], [inner, top, mid], [a, top, mid], tile);
      slope(
        out,
        'tile',
        [
          [a, mid],
          [inner, mid],
          [inner, step],
          [b, step],
          [b, z1],
          [a, z1],
        ],
        slopeY,
        tile,
      );
      tri(out, 'brick', [b, h, step], [b, slopeY(step), step], [b, h, z1], brick2);
      quad4(
        out,
        'brick',
        [b, h, step],
        [inner, h, step],
        [inner, slopeY(step), step],
        [b, slopeY(step), step],
        brick2,
      );
      for (const [x, sign] of [
        [a, -1],
        [inner, 1],
      ]) {
        const p = [
          [x, h, z0],
          [x, top, mid],
          [x, h, z1],
        ];
        if (sign < 0) p.reverse();
        tri(out, 'brick', ...p, brick2);
        const F = facade([x, sign > 0 ? z1 : z0], [0, -sign]);
        disc(out, F, (z1 - z0) / 2, 7.9, 0.52, tier);
        if (tier >= 2) {
          for (let j = 0; j < 10; j++) {
            const z = z0 + ((j + 0.5) * (z1 - z0)) / 10,
              y = slopeY(z),
              wall = sign > 0 && z > step ? b : x;
            beam(out, [wall + sign * 0.1, y, z], [wall + sign * 0.1, y + 0.12, z], 0.1, brick2);
          }
        }
      }
    } else {
      abox(out, 'roof', [-73.76, h, 6.17], [-50.53, h + 0.2, 25.95], roof);
      abox(out, 'roof', [-73.76, h, 3.7], [sections[0].a, h + 0.2, 6.17], roof);
    }
  }
}
function intake(out, tier) {
  // The vertical curved air intake is a permanent and recognizable façade fitting.
  const a = -11.7,
    b = -7.4,
    z = 6.55,
    profile = [
      [1.4, z],
      [15.4, z],
      [18.8, z + 1.0],
      [21.5, z + 3.1],
      [21.8, z + 4.3],
      [15.3, z + 2.5],
      [1.4, z + 2.5],
    ];
  for (let j = 0; j < profile.length; j++) {
    const p = profile[j],
      q = profile[(j + 1) % profile.length];
    quad4(out, 'steel', [a, p[0], p[1]], [b, p[0], p[1]], [b, q[0], q[1]], [a, q[0], q[1]], rust);
  }
  for (const [x, sign] of [
    [a, -1],
    [b, 1],
  ])
    for (let j = 1; j < profile.length - 1; j++) {
      const p = [profile[0], profile[j], profile[j + 1]].map((v) => [x, v[0], v[1]]);
      if (sign < 0) p.reverse();
      tri(out, 'steel', ...p, rust);
    }
  if (tier >= 1) {
    for (let y = 2; y < 20; y += 3)
      abox(out, 'steel', [a - 0.04, y, z + 2.48], [b + 0.04, y + 0.055, z + 2.57], steel);
  }
}
function details(out, tier) {
  if (tier < 2) return;
  for (const z of [-28.9, 6.3])
    for (let x = -64; x < (z < 0 ? cutBack[0] : 76); x += 19.5) {
      beam(out, [x, 0, z], [x, 14, z], 0.075);
      if (tier === 3)
        for (let y = 1; y < 14; y += 2.4)
          abox(out, 'steel', [x - 0.13, y, z - 0.1], [x + 0.13, y + 0.05, z + 0.1], rust);
    }
  for (let x = -48; x < 76; x += 4.5) {
    beam(out, [x, 16.8, -9], [x, 16.8, -5], 0.035);
  }
  // The doors stand on the annexes' own walls, between two windows.
  const { outline } = parts[0];
  for (const [from, to, share] of [
    [outline[4], outline[3], 0.5],
    [outline[8], outline[7], 0.5],
  ]) {
    const wall = wallFace(from, to);
    const at = wall.P(wall.length * share, 0, 0);
    const F = facade([at[0], at[2]], wall.along);
    fbox(out, 'steel', F, -1.3, 1.3, 0.5, 3.3, 0.01, 0.09, steel);
    if (tier === 3) {
      for (const s of [-1, 1])
        fbox(out, 'steel', F, s * 0.4 - 0.03, s * 0.4 + 0.03, 1.4, 1.9, 0.09, 0.18, rgb('a39b80'));
    }
  }
}
function build(out, tier) {
  hall(out, tier);
  annexes(out, tier);
  intake(out, tier);
  details(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
