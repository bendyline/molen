/** Visible collapsed platform and stone fabric of Agrigento Temple B. */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  floorSampler,
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import controls from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.93),
  exposed: surface('wall', 'stone_limestone_weathered', 0.98),
};

const tone = palette({
  warm: 'c3a87d',
  pale: 'd0bd9b',
  honey: 'bfa276',
  buff: 'b6a186',
  dark: 'ac9e89',
  coarse: 'b4a38b',
});
const grade = floorSampler({
  origin: controls.grade.origin,
  stepMeters: controls.grade.spacing,
  heightsMeters: controls.grade.samples,
  modelDatumElevationMeters: 0,
});
const value = (seed, lane) => {
  const a = Math.imul(seed + 33511, 2954047) ^ Math.imul(lane + 817, 18839419);
  return ((Math.imul(a ^ (a >>> 14), 95132643) ^ (a >>> 8)) >>> 0) / 4294967295;
};
const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function block(out, tier, slot, center, sizes, base, height, angle, seed, color, loose = false) {
  const [cx, cz] = center,
    [sx, sz] = sizes.map((v) => v * 0.5);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const clip = (i) => Math.min(sx, sz) * (0.13 + 0.31 * value(seed, i));
  const profile =
    tier < 2
      ? [
          [-sx, -sz],
          [-sx, sz],
          [sx, sz],
          [sx, -sz],
        ]
      : [
          [-sx + clip(0), -sz],
          [-sx, -sz + clip(1)],
          [-sx, sz - clip(2)],
          [-sx + clip(3), sz],
          [sx - clip(4), sz],
          [sx, sz - clip(5)],
          [sx, -sz + clip(6)],
          [sx - clip(7), -sz],
        ];
  const ring = (y, taper, top) =>
    profile.map(([x, z], i) => {
      const lean = loose && top && tier >= 2 ? 0.22 : 0;
      const p = [
        cx + (x * c - z * s) * taper + (value(seed, 26) - 0.5) * sx * lean,
        cz + (x * s + z * c) * taper + (value(seed, 27) - 0.5) * sz * lean,
      ];
      const chipped =
        top && tier >= 2 ? (value(seed, i + 8) - 0.5) * height * (loose ? 0.51 : 0.12) : 0;
      return [p[0], grade(p) + y + chipped, p[1]];
    });
  const taper =
    tier === 0 ? 1 : loose ? mix(0.72, 0.96, value(seed, 18)) : mix(0.94, 1, value(seed, 18));
  const rings = [ring(base, 1, false), ring(base + height, taper, true)];
  loft(out, slot, rings, color);
}

function course(out, tier, s, index) {
  const [ax, az] = s.start,
    [bx, bz] = s.end;
  const width = s.width;
  const dx = bx - ax,
    dz = bz - az,
    length = Math.hypot(dx, dz);
  const normal = [-dz / length, dx / length];
  const angle = Math.atan2(dz, dx);
  const rows = tier === 0 ? Math.min(s.steps, 2) : s.steps;
  const span = [11, 4.8, 2.35, 1.72][tier];
  for (let row = 0; row < rows; row++) {
    const rowWidth = width * (1 - 0.2 * row);
    const y = (s.height * row) / rows - 0.15;
    const rowHeight = s.height / rows + 0.16;
    const count = Math.ceil(length / span);
    const shift = row * 0.045;
    for (let i = 0; i < count; i++) {
      const seed = 321 + row * 49 + index * 83 + i * 7;
      const t = (i + 0.5) / count;
      const offset = shift * width;
      const center = [mix(ax, bx, t) + offset * normal[0], mix(az, bz, t) + offset * normal[1]];
      const joint = tier === 0 ? 0.025 : 0.015 + value(seed, 20) * 0.045;
      const stepWidth = length / count - joint;
      const shade = blend(row === 0 ? tone.coarse : tone.honey, tone.pale, value(seed, 24) * 0.64);
      const exposed = tier >= 2 && (i + row + index) % 4 === 1;
      block(
        out,
        tier,
        exposed ? 'dressed' : 'exposed',
        center,
        [stepWidth, rowWidth],
        y,
        rowHeight * (0.9 + value(seed, 21) * 0.14),
        angle + 0.048 * (value(seed, 22) - 0.5),
        seed,
        shade,
      );
    }
  }
}

function scatter(out, tier, patch) {
  const count =
    tier === 0
      ? Math.min(2, patch.count)
      : tier === 1
        ? Math.ceil(0.76 * patch.count)
        : Math.ceil((tier === 2 ? 1.42 : 1.96) * patch.count);
  for (let i = 0; i < count; i++) {
    const seed = 4187 + patch.patch * 231 + i * 17;
    const a = (i * 0.381966 + value(seed, 3) * 0.21) * Math.PI * 2;
    const weight = 0.1 + 0.54 * Math.sqrt(value(seed, 7));
    const at = [
      patch.center[0] + Math.cos(a) * weight * patch.radii[0],
      patch.center[1] + Math.sin(a) * weight * patch.radii[1],
    ];
    const space = Math.min(...patch.radii);
    const cap = Math.min(1.9, space * 0.7);
    const width = mix(cap * 0.42, cap, value(seed, 8));
    const depth = width * mix(0.58, 1.08, value(seed, 9));
    const h = patch.height * (0.35 + value(seed, 10) * 0.72);
    const angle = value(seed, 11) * Math.PI * 2;
    const tint = blend(tone.dark, tone.pale, value(seed, 12));
    block(out, tier, 'exposed', at, [width, depth], -0.18, h, angle, seed, tint, true);
  }
  if (patch.patch === 5 || patch.patch === 7 || patch.patch === 13) {
    const [x, z] = patch.center;
    const cap = Math.min(...patch.radii);
    const extent = Math.min(2.65, cap * 1.55);
    const seed = 829 + patch.patch * 197;
    block(
      out,
      tier,
      'exposed',
      [x, z],
      [extent, extent * 0.83],
      -0.18,
      1.38,
      0.25,
      seed,
      tone.coarse,
      true,
    );
    if (tier >= 1)
      block(
        out,
        tier,
        'exposed',
        [x + 0.48, z - 0.25],
        [extent * 0.76, extent * 0.69],
        0.62,
        1.36,
        -0.34,
        seed + 13,
        tone.buff,
        true,
      );
    if (tier >= 2) {
      block(
        out,
        tier,
        'exposed',
        [x - 0.41, z + 0.34],
        [extent * 0.81, extent * 0.68],
        0.42,
        1.04,
        0.91,
        seed + 19,
        tone.coarse,
        true,
      );
      block(
        out,
        tier,
        'dressed',
        [x + 0.18, z - 0.09],
        [extent * 0.62, extent * 0.53],
        1.57,
        1.22,
        0.75,
        seed + 21,
        tone.warm,
        true,
      );
    }
  }
}

function overturnedDrum(out, tier, model, index) {
  const [x, z] = model.center;
  const seed = 633 + index * 19;
  const n = [6, 10, 16, 24][tier];
  const A = Math.cos(model.bearing),
    B = Math.sin(model.bearing);
  const tilt = 0.18 + 0.3 * value(seed, 5);
  const radius = model.radius;
  const ring = (depth, scale, rough) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const serration = rough
        ? 1 + 0.013 * Math.sin(a * 3 + seed) + 0.007 * Math.sin(a * 5 + seed)
        : 1;
      const u = Math.sin(a) * radius * scale * serration,
        w = Math.cos(a) * radius * scale * serration;
      return [
        x + u * A - w * B + depth * B * tilt,
        grade([x, z]) + radius * tilt - 0.12 + depth + tilt * u,
        z + u * B + w * A - depth * A * tilt,
      ];
    });
  const h = model.depth;
  const profile =
    tier < 2
      ? [
          [0, 1],
          [h, 0.89],
        ]
      : [
          [0, 1],
          [h * 0.14, 0.984],
          [h * 0.21, 0.95],
          [h * 0.28, 0.984],
          [h * 0.71, 0.91],
          [h, 0.89],
        ];
  loft(
    out,
    'dressed',
    profile.map(([d, r], i) => ring(d, r, i > 0 && tier >= 2)),
    tone.honey,
  );
}

function build(out, tier) {
  for (const [i, row] of controls.sections.entries()) course(out, tier, row, i);
  for (const patch of controls.patches) scatter(out, tier, patch);
  for (const [i, fragment] of controls.fallen.entries()) overturnedDrum(out, tier, fragment, i);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
