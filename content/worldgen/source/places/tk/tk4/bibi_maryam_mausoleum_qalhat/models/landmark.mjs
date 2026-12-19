import {
  fan,
  fbox,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  coral: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.97 },
  core: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.98 },
  lime: { slot: 'trim', graph: 'plaster_lime', roughness: 0.95 },
  dressed: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.95 },
  gate: { slot: 'door', graph: 'metal_painted', roughness: 0.88 },
};
const dusty = rgb('c6ab89'),
  gold = rgb('ae8b67'),
  pale = rgb('d8c4a8'),
  fill = rgb('a28c73'),
  dark = rgb('8d684d'),
  peach = rgb('bc9b78'),
  blackened = rgb('54423a'),
  light = rgb('e5d0b3');
const blend = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const lerp = (a, b, t) => a + (b - a) * t;
const unit = (n) => ((n * 59 + 31 + (n % 13) * 29) % 97) / 96;
const front = -0.057,
  inside = -1.242,
  foundation = -0.48;
const wallHeight = [5.39, 5.65, 5.44, 5.52];

function stoneFaces(out, f, a, b, y0, y1, color, slot = 'coral', options = {}) {
  if (y1 - y0 > 0.008 && b - a > 0.007)
    fbox(out, slot, f, a, b, y0, y1, options.inside ?? inside, options.front ?? front, color, {
      bottom: options.bottom ?? false,
    });
}

function frameArch(
  out,
  f,
  opening,
  level,
  { width = 0.28, depth = 0.035, tone = pale, slot = 'dressed' } = {},
) {
  const { center, start, spring, half, rise, pointed } = opening;
  const steps = [2, 4, 6, 8][level];
  const crest = pointed
    ? pointedArch(half, rise, steps)
    : roundArch(half, steps * 2).map(([x, y]) => [x, (y * rise) / half]);
  const inner = crest.map(([x, y]) => [center + x, spring + y]);
  const path = [[center - half, start], ...inner, [center + half, start]];
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const normal = [a[1] - b[1], b[0] - a[0]].map((x) => x / length);
    const w = width * (level < 2 ? 1 : lerp(0.85, 1.09, unit(i + 17)));
    const q = [
      a,
      b,
      [b[0] + w * normal[0], b[1] + w * normal[1]],
      [a[0] + w * normal[0], a[1] + w * normal[1]],
    ];
    const c = blend(tone, peach, 0.15 + unit(i + 21) * 0.21);
    quad4(out, slot, ...q.map(([u, y]) => f.P(u, y, front + depth)), c);
    quad4(
      out,
      slot,
      f.P(q[1][0], q[1][1], front - 0.04),
      f.P(q[0][0], q[0][1], front - 0.04),
      f.P(q[0][0], q[0][1], front + depth),
      f.P(q[1][0], q[1][1], front + depth),
      blend(tone, fill, 0.21),
    );
  }
}

function occupiedBand(out, f, opening, end, level) {
  const { center, start, spring, half, rise, pointed } = opening;
  const a = center - half,
    b = center + half;
  const slack = blend(pale, dusty, 0.7);
  stoneFaces(out, f, 0.015, a, start, end, slack);
  stoneFaces(out, f, b, f.length - 0.015, start, end, blend(slack, peach, 0.19));
  const count = [2, 4, 6, 10][level];
  const path = (
    pointed
      ? pointedArch(half, rise, count)
      : roundArch(half, count * 2).map(([x, y]) => [x, (y * rise) / half])
  ).map(([x, y]) => [center + x, spring + y]);
  for (let i = 1; i < path.length; i++) {
    const [a, y] = path[i - 1],
      [b, z] = path[i];
    quad4(
      out,
      'coral',
      f.P(a, y, front),
      f.P(b, z, front),
      f.P(b, end, front),
      f.P(a, end, front),
      slack,
    );
    quad4(
      out,
      'core',
      f.P(b, z, inside),
      f.P(a, y, inside),
      f.P(a, end, inside),
      f.P(b, end, inside),
      fill,
    );
    quad4(
      out,
      'core',
      f.P(b, z, front),
      f.P(a, y, front),
      f.P(a, y, inside),
      f.P(b, z, inside),
      blend(peach, dark, 0.3),
    );
  }
}

function blindRelief(out, f, side, u, y, width, height, level, index) {
  const color = blend(fill, dusty, 0.12 + unit(index * 17 + side) * 0.19);
  const half = width * 0.5,
    rise = width * 0.42,
    spring = y + height - rise;
  if (level === 0) {
    quad4(
      out,
      'core',
      f.P(u - half, y, front + 0.021),
      f.P(u + half, y, front + 0.021),
      f.P(u + half, y + height - 0.1, front + 0.021),
      f.P(u - half, y + height - 0.1, front + 0.021),
      color,
    );
    return;
  }
  const arch = pointedArch(half, rise, level === 1 ? 2 : 4);
  const ring = [
    [u - half, y],
    [u + half, y],
    ...arch.toReversed().map(([x, h]) => [u + x, spring + h]),
  ];
  fan(
    out,
    'core',
    ring.map(([x, h]) => f.P(x, h, front + 0.026)),
    color,
  );
  frameArch(
    out,
    f,
    { center: u, start: y, spring, half, rise, pointed: true },
    level === 1 ? 0 : 1,
    {
      width: level === 1 ? 0.063 : 0.082,
      depth: 0.036,
      tone: blend(pale, dusty, 0.26),
      slot: 'lime',
    },
  );
}
function rubble(out, f, y0, y1, holes, level, seed) {
  if (level < 2) return;
  const dy = level === 2 ? 0.35 : 0.27;
  const step = level === 2 ? 0.66 : 0.49;
  for (let y = y0 + 0.07, j = 0; y < y1 - 0.17; y += dy, j++)
    for (let p = 0.12 + 0.22 * (j % 2), i = 0; p < f.length - 0.18; p += step, i++) {
      const v = unit(seed + 17 * i + 11 * j);
      if (v < 0.53) continue;
      const q = Math.min(f.length - 0.105, p + 0.35 + v * 0.14),
        t = y + 0.12 + 0.072 * v;
      if (q - p < 0.1) continue;
      if (
        holes.some(
          (h) =>
            p < h.center + h.half + 0.25 &&
            q > h.center - h.half - 0.25 &&
            y < h.spring + h.rise + 0.27 &&
            t > h.start - 0.27,
        )
      )
        continue;
      const c = blend(peach, v > 0.85 ? fill : pale, 0.21 + 0.29 * v);
      const protrusion = front + 0.012 + v * 0.015;
      quad4(
        out,
        'coral',
        f.P(p, y, protrusion),
        f.P(q, y + 0.018, protrusion),
        f.P(q - 0.037, t, protrusion),
        f.P(p + 0.039, t - 0.025, protrusion),
        c,
      );
    }
}

const doors = [
  {
    center: 0.505,
    half: 0.47,
    start: -0.1,
    spring: 1.54,
    rise: 0.32,
    pointed: false,
    trim: 0.29,
    head: 2.05,
  },
  {
    center: 0.511,
    half: 0.83,
    start: -0.06,
    spring: 2.05,
    rise: 1.04,
    pointed: true,
    trim: 0.32,
    head: 3.34,
  },
  {
    center: 0.485,
    half: 0.63,
    start: -0.072,
    spring: 1.49,
    rise: 0.36,
    pointed: false,
    trim: 0.37,
    head: 3.16,
  },
  {
    center: 0.542,
    half: 1.13,
    start: -0.116,
    spring: 2.27,
    rise: 0.91,
    pointed: false,
    trim: 0.48,
    head: 3.58,
  },
];
const upper = [
  null,
  { center: 0.509, half: 0.235, start: 4.11, spring: 4.61, rise: 0.22, pointed: true, head: 5.03 },
  null,
  { center: 0.551, half: 0.278, start: 4.02, spring: 4.67, rise: 0.24, pointed: true, head: 5.05 },
];

function metalGrille(out, f, d, level, side) {
  if (level < 1 || side === 0) return;
  const count = level === 1 ? 5 : 9;
  const picket = side === 3 ? 0.036 : 0.028;
  for (let i = 0; i < count; i++) {
    const k = lerp(-0.87, 0.87, i / (count - 1)),
      u = d.center + k * d.half,
      cap = d.spring + d.rise * Math.sqrt(1 - k * k) - 0.083;
    fbox(
      out,
      'gate',
      f,
      u - picket,
      u + picket,
      d.start + 0.086,
      cap,
      -0.49,
      -0.412,
      blend(blackened, dark, 0.28),
      { bottom: true },
    );
  }
  for (const y of [d.start + 0.19, d.spring - 0.125])
    fbox(
      out,
      'gate',
      f,
      d.center - d.half + 0.035,
      d.center + d.half - 0.035,
      y,
      y + 0.043,
      -0.412,
      -0.389,
      blackened,
      { bottom: true },
    );
}

function wall(out, side, level) {
  const plan = site.sides[side],
    f = wallFace(plan.from, plan.to),
    m = f.length;
  const base = wallHeight[side],
    d = { ...doors[side], center: m * doors[side].center },
    w = upper[side] && { ...upper[side], center: m * upper[side].center };
  const holes = [d, ...(w ? [w] : [])];
  stoneFaces(out, f, 0.015, m - 0.015, foundation, d.start, fill);
  occupiedBand(out, f, d, d.head, level);
  if (w) {
    stoneFaces(out, f, 0.015, m - 0.015, d.head, w.start, blend(pale, dusty, 0.46));
    occupiedBand(out, f, w, w.head, level);
  }
  stoneFaces(out, f, 0.015, m - 0.015, w?.head ?? d.head, base, blend(dusty, pale, 0.28));
  frameArch(out, f, d, level, { width: d.trim, depth: 0.029, tone: side === 3 ? pale : peach });
  if (w && level > 0) frameArch(out, f, w, level, { width: 0.11, depth: 0.021, tone: pale });
  if (side === 2 && level > 0) {
    const broad = {
      center: d.center,
      start: -0.08,
      spring: 2.72,
      half: 0.91,
      rise: 0.58,
      pointed: true,
    };
    frameArch(out, f, broad, level, {
      slot: 'lime',
      width: 0.19,
      depth: 0.026,
      tone: blend(peach, light, 0.4),
    });
  }
  if (side === 3 && level > 0) {
    const broad = {
      center: d.center,
      start: 0.08,
      spring: 2.78,
      half: 1.47,
      rise: 1.17,
      pointed: false,
    };
    frameArch(out, f, broad, level, { width: 0.16, depth: 0.026, tone: gold });
    for (const u of [d.center - 2.15, d.center + 2.09])
      blindRelief(out, f, side, u, 0.31, 1.11, 3.45, level, 3);
  }
  metalGrille(out, f, d, level, side);

  const steps = level === 0 ? 5 : 7;
  for (let i = 0; i < steps; i++) {
    const x = 0.78 + ((m - 1.56) * (i + 0.5)) / steps;
    if (w && Math.abs(w.center - x) < w.half + 0.48) continue;
    const y = base - 1.48 + unit(9 * i + 4 * side) * 0.16;
    blindRelief(
      out,
      f,
      side,
      x,
      y,
      0.62 + 0.09 * unit(i),
      0.97 + unit(i + 13 * side) * 0.21,
      level,
      i,
    );
  }
  if (level > 0)
    for (const x of [0.12, m - 0.43]) {
      stoneFaces(out, f, x, x + 0.32, -0.25, base - 0.08, blend(pale, dusty, 0.31), 'lime', {
        front: -0.021,
        inside: -0.152,
      });
      stoneFaces(
        out,
        f,
        x + 0.06,
        x + 0.26,
        base - 0.96,
        base - 0.04,
        blend(pale, fill, 0.22),
        'dressed',
        { front: -0.01, inside: -0.08 },
      );
    }
  const seams = level === 0 ? 5 : level === 1 ? 8 : 13;
  for (let i = 0; i < seams; i++) {
    const a = 0.02 + ((m - 0.04) * i) / seams,
      b = 0.02 + ((m - 0.04) * (i + 1)) / seams;
    const k = unit(39 * side + 10 * i + 1);
    stoneFaces(
      out,
      f,
      a,
      b,
      base - 0.16,
      base + lerp(0.035, 0.31, k),
      blend(peach, fill, k * 0.48),
      'core',
      { front: -0.019, inside: inside + 0.11 },
    );
    if (level > 1)
      stoneFaces(
        out,
        f,
        a + 0.049,
        b - 0.047,
        base - 0.22,
        base - 0.12,
        blend(pale, dusty, k),
        'dressed',
        { front: -0.007, inside: -0.098 },
      );
  }
  rubble(out, f, 0.19, base - 0.13, holes, level, side * 73 + 2);
  if (level > 0) {
    stoneFaces(
      out,
      f,
      d.center - d.half + 0.055,
      d.center + d.half - 0.061,
      d.start - 0.14,
      d.start + 0.035,
      blend(pale, fill, 0.35),
      'dressed',
      { front: -0.106, inside: inside - 0.13 },
    );
  }
}

// Generic: the drum is centred on the mapped square footprint.
const drum = [0, 0];
const V = (a, r, y) => [drum[0] + Math.cos(a) * r, y, drum[1] + Math.sin(a) * r];
function drumSection(out, angles, radii, y, level, seed) {
  const [start, end] = angles.map((a) => (a * Math.PI) / 180);
  const n = level === 0 ? 7 : level === 1 ? 14 : level === 2 ? 23 : 33;
  const profile = Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(start, end, i / n),
      q = unit(seed + 41 * i);
    const floor = y[0] + 0.073 * unit(i * 13 + seed);
    const h = y[1](a, i / n) + 0.13 * q;
    const radius = lerp(radii[0], radii[1], q * 0.69);
    return { a, h, floor, outer: radius, inner: radius - radii[2] };
  });
  const radial = (r, key, h) => V(r.a, r[key], r[h]);
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1],
      b = profile[i],
      q = unit(seed + 13 * i);
    const c = blend(peach, gold, 0.22 + 0.29 * q);
    quad4(
      out,
      'core',
      radial(b, 'outer', 'floor'),
      radial(a, 'outer', 'floor'),
      radial(a, 'outer', 'h'),
      radial(b, 'outer', 'h'),
      c,
    );
    quad4(
      out,
      'coral',
      radial(a, 'inner', 'floor'),
      radial(b, 'inner', 'floor'),
      radial(b, 'inner', 'h'),
      radial(a, 'inner', 'h'),
      blend(fill, dark, 0.25 + 0.16 * q),
    );
    const ring = [
      radial(a, 'outer', 'h'),
      radial(a, 'inner', 'h'),
      radial(b, 'inner', 'h'),
      radial(b, 'outer', 'h'),
    ];
    tri(out, 'dressed', ring[0], ring[1], ring[2], blend(dusty, pale, q * 0.48));
    tri(out, 'dressed', ring[0], ring[2], ring[3], blend(dusty, pale, q * 0.48));
    if (level > 1) {
      const h1 = lerp(a.floor, a.h, 0.49),
        h2 = lerp(b.floor, b.h, 0.49);
      const u1 = lerp(a.a, b.a, 0.09),
        u2 = lerp(a.a, b.a, 0.82);
      const r1 = lerp(a.outer, b.outer, 0.09) + 0.026,
        r2 = lerp(a.outer, b.outer, 0.82) + 0.027;
      quad4(
        out,
        'coral',
        V(u2, r2, h2 - 0.07),
        V(u1, r1, h1 - 0.07),
        V(u1, r1, h1 + 0.083),
        V(u2, r2, h2 + 0.089),
        blend(peach, pale, 0.22 + 0.36 * q),
      );
    }
  }
  for (const [i, r] of [profile[0], profile.at(-1)].entries()) {
    const end = [
      radial(r, 'inner', 'floor'),
      radial(r, 'outer', 'floor'),
      radial(r, 'outer', 'h'),
      radial(r, 'inner', 'h'),
    ];
    quad4(out, 'dressed', ...(i === 0 ? end : end.toReversed()), blend(dusty, dark, 0.35));
  }
}

function springings(out, level) {
  const steps = level === 0 ? 4 : level === 1 ? 6 : 9;
  for (const [i, side] of site.sides.entries()) {
    const F = wallFace(side.from, side.to);
    for (let j = 0; j < steps; j++) {
      const y = wallHeight[i] - 0.076;
      const a = F.P((F.length * j) / steps, y, -0.35),
        b = F.P((F.length * (j + 1)) / steps, y, -0.35);
      const fit = (p) => {
        const dx = p[0] - drum[0],
          dz = p[2] - drum[1],
          radius = Math.hypot(dx, dz);
        const t = Math.min(radius, 2.67) / radius;
        return [drum[0] + dx * t, 5.31 + unit(i * 7 + j) * 0.047, drum[1] + dz * t];
      };
      const c = fit(b),
        d = fit(a);
      const tone = blend(dusty, pale, 0.23 + unit(i * 19 + j * 7) * 0.31);
      tri(out, 'core', a, b, c, tone);
      tri(out, 'core', a, c, d, tone);
    }
  }
}

function crown(out, level) {
  springings(out, level);
  // The surviving west drum carries a ragged section of dome springing and leaves the chamber open.
  drumSection(
    out,
    [47, 355],
    [2.91, 3.17, 0.64],
    [5.3, (a) => 6.53 + Math.cos((a * Math.PI) / 2) * 0.17],
    level,
    23,
  );
  const curve = [6.56, 6.94, 7.18, 7.48, 7.93, 8.13, 8.1, 7.94, 7.86, 7.68, 7.24];
  drumSection(
    out,
    [83, 251],
    [2.5, 2.66, 0.68],
    [
      6.33,
      (_, t) => {
        const u = t * (curve.length - 1),
          j = Math.min(curve.length - 2, Math.floor(u));
        return lerp(curve[j], curve[j + 1], u - j);
      },
    ],
    level,
    9,
  );
  if (level > 0) {
    const cut = wallFace([-2.66, -2.38], [-3.23, -0.71]);
    fbox(
      out,
      'core',
      cut,
      0.014,
      cut.length - 0.011,
      5.37,
      6.12,
      -0.65,
      -0.044,
      blend(dusty, fill, 0.38),
    );
  }
}

function build(out, level) {
  for (let i = 0; i < 4; i++) wall(out, i, level);
  crown(out, level);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
