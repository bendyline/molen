import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const center = [0.79, 1.67];
const ref = 'palette:#ffffff';
const colors = {
  stone: [0.635, 0.615, 0.531],
  edge: [0.723, 0.703, 0.611],
  scarp: [0.51, 0.498, 0.404],
  earth: [0.476, 0.482, 0.343],
  patina: [0.412, 0.429, 0.345],
};
const mix = (a, b, t) => a + (b - a) * t;
const tint = (tone, k) => tone.map((value) => value * k);
const grain = (n) => ((n * 997 + (n % 5) * 17 + 199) % 101) / 100;

function face(out, tag, points, color, hint = [0, 1, 0]) {
  const normal = normalFor(...points);
  const direction = hint.reduce((v, n, i) => v + n * normal[i], 0);
  quad(out, tag, points, direction < 0 ? normal.map((n) => -n) : normal, color);
}

function curve(arc) {
  const samples = arc.map(([x, z]) => {
    const dx = x - center[0],
      dz = z - center[1];
    return [Math.atan2(-dz, dx), Math.hypot(dx, dz)];
  });
  const t0 = samples[0][0],
    t1 = samples.at(-1)[0];
  return (t, r, y) => {
    const angle = mix(t0, t1, t);
    const k = samples.findIndex((p) => p[0] >= angle);
    const j = k < 0 ? samples.length - 1 : Math.max(1, k);
    const [a, b] = [samples[j - 1], samples[j]];
    const radius = mix(a[1], b[1], Math.max(0, Math.min(1, (angle - a[0]) / (b[0] - a[0]))));
    return [center[0] + Math.cos(angle) * r * radius, y, center[1] - Math.sin(angle) * r * radius];
  };
}

function rock(out, x, y, z, w, depth, h, seed, tag = 'rubble') {
  const bias = (grain(seed) - 0.48) * 0.13;
  const rim = [
    [-0.48, -0.38],
    [-0.31, -0.53],
    [0.39, -0.46],
    [0.56, -0.12],
    [0.42, 0.44],
    [-0.41, 0.48],
  ];
  const point = ([a, b], top) => [
    x + a * w * (top ? 0.79 : 1) + bias,
    y + (top ? h * (0.84 + 0.16 * grain(seed + Math.floor(b * 100))) : 0),
    z + b * depth,
  ];
  const color = tint(colors.scarp, 0.83 + 0.32 * grain(seed + 1));
  for (let i = 0; i < rim.length; i++) {
    const a = rim[i],
      b = rim[(i + 1) % rim.length];
    const p = [point(a, false), point(b, false), point(b, true), point(a, true)];
    const n = normalFor(...p).map((q) => -q);
    quad(out, tag, p, n, color);
  }
  out.addConvexPolygon(
    tag,
    ref,
    rim.map((p) => point(p, true)),
    [0, 1, 0],
    (p) => [p[0], p[2]],
    tint(color, 1.12),
  );
}

const wedges = [
  [0, 0.244],
  [0.274, 0.486],
  [0.516, 0.743],
  [0.774, 1],
];

function seat(out, arc, [t0, t1], r0, r1, low, high, level, color) {
  const inset = level >= 2 ? 0.00045 : level === 1 ? 0.00025 : 0;
  const a = t0 + inset,
    b = t1 - inset;
  const mid = arc((a + b) / 2, r0, 0);
  const inward = [center[0] - mid[0], 0, center[1] - mid[2]];
  const bevel = level >= 2 ? 0.03 : 0;
  face(
    out,
    'stone',
    [arc(a, r0, low), arc(b, r0, low), arc(b, r0, high - bevel), arc(a, r0, high - bevel)],
    color,
    inward,
  );
  if (bevel > 0) {
    face(
      out,
      'stone',
      [
        arc(a, r0, high - bevel),
        arc(b, r0, high - bevel),
        arc(b, r0 + 0.008, high),
        arc(a, r0 + 0.008, high),
      ],
      colors.edge,
      inward,
    );
  }
  face(
    out,
    'stone',
    [
      arc(a, r0 + (bevel > 0 ? 0.008 : 0), high),
      arc(b, r0 + (bevel > 0 ? 0.008 : 0), high),
      arc(b, r1, high + 0.013),
      arc(a, r1, high + 0.013),
    ],
    tint(color, 1.06),
  );
  if (level === 3) {
    for (const [t, s] of [
      [a, -1],
      [b, 1],
    ]) {
      const outward = arc(t + s * 0.04, r0, 0).map((x, i) => x - arc(t, r0, 0)[i]);
      face(
        out,
        'stone',
        [arc(t, r0, low), arc(t, r0, high - bevel), arc(t, r1, high + 0.013), arc(t, r1, low)],
        tint(color, 0.86),
        outward,
      );
    }
  }
}

function stairBay(out, arc, [a, b], r0, r1, low, high, level) {
  const m = (r0 + r1) * 0.5;
  seat(out, arc, [a, b], r0, m, low, (low + high) * 0.5, 0, colors.scarp);
  seat(out, arc, [a, b], m, r1, (low + high) * 0.5, high, 0, colors.stone);
  if (level >= 2) {
    const w = (b - a) * 0.13;
    face(
      out,
      'stone',
      [
        arc(a + w, r1 - 0.012, high + 0.034),
        arc(b - w, r1 - 0.012, high + 0.034),
        arc(b - w, r1, high + 0.034),
        arc(a + w, r1, high + 0.034),
      ],
      colors.edge,
    );
  }
}

function bedding(out, arc, steps, lower, higher, radialLo, radialHi) {
  for (let i = 0; i < steps; i++) {
    const a = i / steps,
      b = (i + 1) / steps;
    const p = [
      arc(a, radialLo, higher(a)),
      arc(b, radialLo, higher(b)),
      arc(b, radialHi, lower(b)),
      arc(a, radialHi, lower(a)),
    ];
    const t = (a + b) / 2;
    const o = arc(t, radialHi, lower(t));
    face(out, 'earth', p, tint(colors.earth, 0.9 + 0.27 * grain(i + 46)));
    face(
      out,
      'rubble',
      [arc(a, radialHi, -0.18), arc(b, radialHi, -0.18), p[2], p[3]],
      colors.scarp,
      [o[0] - center[0], 0, o[2] - center[1]],
    );
  }
}
function endSupport(out, arc, t, level) {
  const base = 0.15,
    top = 4.38;
  const sections = level < 2 ? 5 : 11;
  for (let i = 0; i < sections; i++) {
    const a = mix(0.4, 0.969, i / sections),
      b = mix(0.4, 0.969, (i + 1) / sections);
    const y0 = mix(0.46, top, i / sections),
      y1 = mix(0.46, top, (i + 1) / sections);
    const side = t === 0 ? 1 : -1;
    const center = arc(t, (a + b) / 2, 0);
    const outer = arc(t + side * 0.035, (a + b) / 2, 0);
    const color = tint(colors.scarp, 0.9 + 0.22 * grain(i + 48 + t));
    face(
      out,
      'rubble',
      [
        arc(t + side * 0.018, a, base),
        arc(t + side * 0.018, b, base),
        arc(t + side * 0.018, b, y1),
        arc(t + side * 0.018, a, y0),
      ],
      color,
      center.map((n, j) => n - outer[j]),
    );
    face(
      out,
      'stone',
      [
        arc(t + side * 0.019, a, y0),
        arc(t + side * 0.019, b, y1),
        arc(t + side * 0.065, b, y1),
        arc(t + side * 0.065, a, y0),
      ],
      colors.edge,
    );
  }
}

export function buildCavea(out, site, level) {
  const arc = curve(site.caveaArc);
  const rows = level === 0 ? 4 : 9;
  const radial0 = 0.43,
    radial1 = 0.927;
  const n = [2, 3, 5, 8][level];
  const low = 0.19,
    high = 4.4;
  const rel = (t) => 0.987 + 0.024 * Math.cos(t * 2 * Math.PI + 0.27);
  const outerLower = (t) => 0.69 + 0.56 * Math.sin(Math.PI * t) + 0.23 * t;
  bedding(out, arc, level === 0 ? 12 : 24, outerLower, (t) => high * rel(t) - 0.01, 0.926, 1.0);
  for (let row = 0; row < rows; row++) {
    const t0 = row / rows,
      t1 = (row + 1) / rows,
      r0 = mix(radial0, radial1, t0),
      r1 = mix(radial0, radial1, t1);
    for (const [k, [a, b]] of wedges.entries()) {
      const group = (a + b) / 2;
      const h0 = mix(low, high * rel(group), t0),
        h1 = mix(low, high * rel(group), t1);
      const boundary = (i) => {
        const shift =
          i === 0 || i === n || level < 2 ? 0 : (grain(43 * row + 7 * i + 17 * k) - 0.5) * 0.39;
        return mix(a, b, (i + shift) / n);
      };
      for (let i = 0; i < n; i++) {
        const t = boundary(i),
          w = boundary(i + 1);
        const code = 17 * row + 9 * i + 37 * k;
        const eroded = level >= 2 && row === rows - 1 && (i + 2 * k) % 7 === 1;
        const stroke = level >= 2 ? (grain(code + 15) - 0.5) * 0.077 : 0;
        const lower = h0 - 0.014;
        const upper = h1 + stroke - (eroded ? 0.19 : 0);
        const color = tint(eroded ? colors.scarp : colors.stone, 0.86 + 0.26 * grain(code));
        const shift = level >= 2 ? (grain(code + 58) - 0.52) * 0.005 : 0;
        seat(out, arc, [t, w], r0 + shift, r1, lower, upper, level, color);
      }
      if (k < wedges.length - 1) {
        stairBay(out, arc, [b, wedges[k + 1][0]], r0, r1, h0, h1, level);
      }
    }
  }
  endSupport(out, arc, 0, level);
  endSupport(out, arc, 1, level);
  if (level === 0) return;
  for (let i = 0; i < (level === 1 ? 13 : 31); i++) {
    const t = (i + 0.45) / (level === 1 ? 13 : 31);
    const [x, _, z] = arc(t, mix(0.938, 0.98, grain(i + 9)), 0);
    const bedY = mix(high * rel(t) - 0.12, outerLower(t), 0.32 + 0.26 * grain(i + 7));
    rock(
      out,
      x,
      bedY,
      z,
      0.38 + 0.66 * grain(i),
      0.21 + 0.39 * grain(i + 4),
      0.14 + 0.39 * grain(i + 18),
      i,
    );
  }
  if (level >= 2) {
    for (let i = 0; i < 42; i++) {
      const t = (i + 0.5) / 42;
      const [x, _, z] = arc(t, 0.967, 0);
      const y = mix(high * rel(t) - 0.12, outerLower(t), 0.76);
      const w = 0.25 + 0.29 * grain(i + 9);
      rock(out, x, y, z, w, w * 0.68, w * 0.38, i + 88, i % 3 === 0 ? 'earth' : 'stone');
    }
    const [x, y, z] = arc(0.093, 0.74, 3.04);
    box(out, 'stone', [x - 0.25, y - 0.07, z - 0.27], [x + 0.3, y + 0.167, z + 0.18], colors.edge);
  }
}

export function caveaInnerArc(site, n) {
  const arc = curve(site.caveaArc);
  return Array.from({ length: n + 1 }, (_, i) => arc(i / n, 0.43, 0.151));
}
