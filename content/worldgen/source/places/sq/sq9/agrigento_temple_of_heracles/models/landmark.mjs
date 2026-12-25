/** Present-day exposed Temple A and surviving eastern altar traces at Agrigento. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  mix,
  palette,
  surface,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  dressed: surface('trim', 'stone_limestone_raw', 0.94),
  eroded: surface('wall', 'stone_limestone_weathered', 0.97),
};
const color = palette({
  shell: 'c6a980',
  cream: 'd4bd98',
  goldBuff: 'baa17c',
  ashGray: 'a69782',
  grayBuff: 'ae9a7d',
  rubble: 'b09a7c',
  patch: 'b5a284',
});
const tones = [color.goldBuff, color.rubble, color.ashGray, color.grayBuff, color.patch];
const p = (x, y, z) => [
  x * site.east[0] + z * site.south[0],
  y,
  x * site.east[1] + z * site.south[1],
];
const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

function grade(x, z) {
  const u = (x + 40) / 2,
    v = (z + 18) / 2;
  const i = Math.floor(u),
    j = Math.floor(v);
  const a = site.grade[j],
    b = site.grade[j + 1];
  return mix(mix(a[i], a[i + 1], u - i), mix(b[i], b[i + 1], u - i), v - j);
}

function block(out, slot, x, z, width, length, lower, upper, tint, angle = 0, wear = 0) {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  wear = Math.min(wear, width * 0.21, length * 0.21, (upper - lower) * 0.6);
  const seed = Math.abs(Math.round(x * 47 + z * 59));
  const corners = [
    [-0.5, -0.5],
    [-0.5, 0.5],
    [0.5, 0.5],
    [0.5, -0.5],
  ];
  const ring = (y, shrink, worn) =>
    corners.map(([u, v], i) => {
      const n = (j) => (((seed + i * (17 + j * 12)) % (29 + j * 8)) / (29 + j * 8)) * wear;
      const a = u * width * shrink + (worn ? n(1) : 0);
      const b = v * length * shrink - (worn ? n(2) : 0);
      return p(x + a * c - b * s, y - (worn ? n(3) * 0.58 : 0), z + a * s + b * c);
    });
  loft(out, slot, [ring(lower, 1, false), ring(upper, 1 - wear * 0.14, wear > 0)], tint);
}

// Heights and crowns estimated in west-to-east order from the standing daylit row.
const columns = [
  [4.77, 1.04, false],
  [7.21, 1.11, true],
  [7.02, 1.16, false],
  [8.22, 1.2, true],
  [8.11, 1.21, false],
  [9.13, 1.24, true],
  [9.53, 1.23, true],
  [9.4, 1.24, false],
];
const foot = 0.28;

function shaft(out, tier, x, z, height, diameter, crown, seed, base = foot, angle = 0) {
  const segments = [6, 12, 40, 60][tier];
  const radius = diameter;
  const phase = seed * 0.181;
  const tint = color.shell.map((c, i) => mix(c, color.cream[i], 0.13 + (seed % 4) * 0.12));
  const neck = height - (crown ? 0.56 : 0);
  function ring(y, r, count, fluted, broken = false) {
    return range(count, (i) => {
      const a = (Math.PI * 2 * i) / count + phase;
      const flute = fluted && i % (count / 20) ? 0.922 : 1;
      const chip = broken ? ((i * 7 + seed) % 13) * Math.min(0.0105, neck * 0.005) : 0;
      const h = y - chip;
      return p(
        x + Math.sin(a) * r * flute + Math.sin(angle) * (h - base),
        h,
        z + Math.cos(a) * r * flute,
      );
    });
  }
  const radiusAt = (f) => radius * (1 - 0.235 * f + 0.036 * Math.sin(Math.PI * f));
  const rings = [ring(base, radius, segments, tier >= 2)];
  for (const f of tier === 0 ? [] : tier === 1 ? [0.36] : [0.18, 0.35, 0.53, 0.71, 0.88]) {
    const y = base + neck * f;
    if (tier === 3)
      rings.push(
        ring(y - 0.031, radiusAt(f), segments, true),
        ring(y - 0.005, radiusAt(f) * 0.973, segments, true),
      );
    rings.push(ring(y + 0.023, radiusAt(f), segments, tier >= 2));
  }
  rings.push(ring(base + neck, radiusAt(1), segments, tier >= 2, !crown && tier >= 2));
  loft(out, 'dressed', rings, tint, { cap: false });
  for (const [ends, reverse] of [
    [rings[0], true],
    [rings.at(-1), false],
  ]) {
    const center = [0, 1, 2].map((j) => ends.reduce((acc, pt) => acc + pt[j], 0) / ends.length);
    for (let i = 0; i < ends.length; i++) {
      const a = ends[i],
        b = ends[(i + 1) % ends.length];
      const corners = reverse ? [center, b, a] : [center, a, b];
      out.addTriangle(
        'dressed',
        'palette:#ffffff',
        corners,
        normalFor(...corners),
        corners.map((pt) => [pt[0], pt[2]]),
        tint,
      );
    }
  }
  if (!crown) return;
  const capCount = [6, 12, 16, 24][tier];
  const y = base + neck;
  const profile = [
    ring(y - 0.02, radius * 0.763, capCount, false),
    ring(y + 0.43, radius * 1.14, capCount, false),
  ];
  if (tier > 0) profile.splice(1, 0, ring(y + 0.2, radius * 0.86, capCount, false));
  loft(out, 'dressed', profile, color.shell);
  block(
    out,
    'dressed',
    x,
    z,
    radius * 2.25,
    radius * 2.2,
    y + 0.395,
    y + 0.56,
    color.cream,
    phase * 0.18,
    tier >= 2 ? 0.15 : 0,
  );
}

function course(out, tier, a, b, width, height, options = {}) {
  const { fixed, span = 1.8, slot = 'eroded', seed = 0 } = options;
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    distance = Math.hypot(dx, dz),
    angle = Math.atan2(dz, dx);
  const count = Math.max(
    1,
    Math.round(distance / (tier === 0 ? span * 6.7 : tier === 1 ? span * 1.7 : span)),
  );
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = mix(a[0], b[0], t),
      z = mix(a[1], b[1], t);
    const y = grade(x, z);
    const jitter = ((i * 13 + seed * 7) % 11) / 11;
    const top = fixed ?? y + height * (0.78 + jitter * 0.37);
    block(
      out,
      slot,
      x,
      z,
      distance / count - (tier >= 2 ? 0.039 : 0.014),
      width,
      Math.min(top - 0.14, y - 0.26),
      top,
      tones[(i + seed) % tones.length],
      angle,
      tier >= 2 ? 0.13 * jitter : 0,
    );
  }
}

// Foundations, cella remains, rubble, fallen drums and altar lines are a generic layout
// (site-controls.json) on the published 67.04 × 25.28 m stylobate, fixed by the eight
// OpenStreetMap column footprints; see the placement note for the rules.
function steps(out, tier) {
  for (const [i, [a, b, w, top, height, slot]] of site.steps.entries()) {
    course(out, tier, a, b, w, height, {
      fixed: top ?? undefined,
      span: 2.53,
      seed: i,
      slot,
    });
  }
}

function cella(out, tier) {
  const remains = site.cellaRemains;
  for (const [i, [a, b, w, h]] of remains.entries())
    course(out, tier, a, b, w, h, { seed: i + 16 });
  if (tier < 2) return;
  for (const [x0, z0, cols, rows] of site.pavingPatches) {
    for (let i = 0; i < cols * rows; i++) {
      if ((i * 7 + cols) % 11 < 3) continue;
      const x = x0 + (i % cols) * 1.26,
        z = z0 + Math.floor(i / cols) * 1.24;
      course(out, tier, [x - 0.61, z], [x + 0.6, z], 1.19, 0.065, { seed: i + 27 });
    }
  }
}

const clusters = site.rubbleClusters;

function rubble(out, tier) {
  // The southern clusters are narrower, so that they stay clear of the mapped path there.
  for (const [i, [x, z, w, h, narrow = 1]] of clusters.entries()) {
    if (tier === 0 && i % 7 !== 0) continue;
    const count = tier === 3 ? 5 : tier === 2 ? 3 : 1;
    for (let j = 0; j < count; j++) {
      const delta = j === 0 ? 0 : 0.64 + j * 0.34;
      const a = x + Math.cos(j * 2.41 + i) * delta,
        b = z + Math.sin(j * 2.41 + i) * delta * 0.56 * narrow;
      const y = grade(a, b),
        size = j === 0 ? w : (0.45 + ((i * 7 + j * 13) % 11) * 0.09) * (narrow < 1 ? 0.62 : 1);
      const top = j === 0 ? h : h * (0.37 + ((i + j) % 5) * 0.092);
      block(
        out,
        'eroded',
        a,
        b,
        size,
        size * (j === 0 ? 0.68 : 0.77),
        y - 0.19,
        y + top,
        tones[(i + j) % tones.length],
        i * 0.38 + j * 0.24,
        tier > 0 ? 0.33 : 0,
      );
    }
  }
  if (tier === 0) return;
  const fallen = site.fallenShafts;
  for (const [i, [x, z, r, h, lean]] of fallen.entries())
    shaft(out, tier, x, z, h, r, false, i, grade(x, z) - 0.09, lean);
}

function altar(out, tier) {
  const [a, b, c, d, e, f, g] = site.altar;
  const fragments = [
    [a, b, 0.91, 0.27],
    [b, c, 0.96, 0.37],
    [c, d, 1.03, 0.42],
    [e, f, 0.88, 0.36],
    [f, g, 1.13, 0.45],
  ];
  for (const [i, [from, to, width, height]] of fragments.entries()) {
    const first = from.map((v, j) => mix(v, to[j], 0.07));
    const last = from.map((v, j) => mix(v, to[j], 0.9));
    course(out, tier, first, last, width, height, { span: 1.14, seed: 48 + i });
  }
}

function build(out, tier) {
  steps(out, tier);
  cella(out, tier);
  for (const [i, [x, z]] of site.columns.entries()) shaft(out, tier, x, z, ...columns[i], i);
  rubble(out, tier);
  altar(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
