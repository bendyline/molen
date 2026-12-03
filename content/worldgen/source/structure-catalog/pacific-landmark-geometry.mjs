/** Surveyed Pacific Coast exteriors. Shared geometry operations keep UVs and LODs consistent. */
import { beam, beamPath } from '../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { lettering } from '../../../../packages/worldgen/scripts/stadium-lettering.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone', roughness: 0.84 },
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.89 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.65 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.75 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.12 },
  foundation: { slot: 'foundation', graph: 'stone_granite', roughness: 0.92 },
};

const colors = {
  cream: rgb('d5ccba'),
  sand: rgb('ac8a68'),
  stone: rgb('b9afa0'),
  ivory: rgb('e2ddce'),
  pale: rgb('eee9d9'),
  gray: rgb('9b9a90'),
  brick: rgb('966c57'),
  lightBrick: rgb('a17d63'),
  dark: rgb('414c55'),
  blue: rgb('7b98a4'),
  blueDark: rgb('536d7a'),
  blueLight: rgb('83a2ae'),
  green: rgb('71938b'),
  oldCopper: rgb('6b7d78'),
  amber: rgb('b69a62'),
  roof: rgb('6c6560'),
};
const C = colors,
  TAU = 2 * Math.PI;
const mid = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const yPoint = ([x, z], y) => [x, y, z];
const center = (ring) => ring.reduce((sum, p) => sum.map((x, i) => x + p[i] / ring.length), [0, 0]);
const scale = (ring, s, c = center(ring)) => ring.map((p) => mid(c, p, s));
const circle = (c, r, n, a = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = a + (i * TAU) / n;
    return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
  });
const local = (f, u, v) => [f.c[0] + f.u[0] * u + f.v[0] * v, f.c[1] + f.u[1] * u + f.v[1] * v];
const rect = (f, a, b, c, d) =>
  [
    [a, c],
    [b, c],
    [b, d],
    [a, d],
  ].map(([u, v]) => local(f, u, v));
const flat = (out, slot, ring, y, color) => {
  out.addCap(
    slot,
    'palette:#ffffff',
    ring,
    [],
    () => y,
    [0, 1, 0],
    (p) => p,
    color,
  );
};

export function outlineLoft(out, slot, sections, color) {
  for (let j = 1; j < sections.length; j++) {
    const [a, ya] = sections[j - 1],
      [b, yb] = sections[j];
    for (let k = 0; k < a.length; k++) {
      const n = (k + 1) % a.length;
      quad4(
        out,
        slot,
        yPoint(a[k], ya),
        yPoint(a[n], ya),
        yPoint(b[n], yb),
        yPoint(b[k], yb),
        color,
      );
    }
  }
  const [r, y] = sections.at(-1);
  flat(out, slot, r, y, color);
}

export function frustum(out, slot, plan, profile, color, about = center(plan)) {
  const ring = outwardRing(plan);
  outlineLoft(
    out,
    slot,
    profile.map(([y, f]) => [scale(ring, f, about), y]),
    color,
  );
}

export function bays(
  out,
  plan,
  y0,
  y1,
  level,
  {
    height = 3.6,
    width = 3.0,
    wall = 'stone',
    ink = C.cream,
    glazed = C.dark,
    arched = false,
    horizons = false,
    base = 0.04,
  } = {},
) {
  const ring = outwardRing(plan);
  extrude(out, wall, ring, y0, y1, ink);
  if (!level) return;
  const rows = Math.max(1, Math.round((y1 - y0) / (height * [4, 2, 1.35, 1][level])));
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.length < 1.1) continue;
    const columns = Math.max(1, Math.round(F.length / (width * [3, 2, 1.33, 1][level])));
    const dx = F.length / columns,
      dy = (y1 - y0) / rows;
    for (let r = 0; r < rows; r++) {
      const y = y0 + (r + 0.13) * dy;
      for (let k = 0; k < columns; k++) {
        const u = dx * (k + 0.5);
        if (arched && level >= 2)
          opening(out, F, u, y, dx * 0.63, dy * 0.72, {
            head: 'round',
            glass: glazed,
            frame: ink,
            frameWidth: level === 3 ? 0.105 : 0,
            d: base,
            sill: false,
          });
        else
          quad4(
            out,
            'glass',
            F.P(u - dx * 0.33, y, base),
            F.P(u + dx * 0.33, y, base),
            F.P(u + dx * 0.33, y + dy * 0.71, base),
            F.P(u - dx * 0.33, y + dy * 0.71, base),
            glazed,
          );
      }
      if (horizons && level >= 2)
        fbox(out, 'trim', F, 0, F.length, y - 0.2, y - 0.07, 0, 0.24, ink);
    }
  }
}

function glazedLoft(
  out,
  plan,
  profile,
  level,
  { floor = 4.9, panel = 3.2, round = false, spandrel = 0.14, trim = C.gray } = {},
) {
  const ring = outwardRing(plan);
  const c = center(ring);
  for (let j = 1; j < profile.length; j++) {
    const [y0, s0] = profile[j - 1],
      [y1, s1] = profile[j];
    const a = scale(ring, s0, c),
      b = scale(ring, s1, c);
    const rows =
      level === 0 ? 1 : Math.max(1, Math.round((y1 - y0) / (floor * [6, 3, 1.4, 1][level])));
    for (let k = 0; k < ring.length; k++) {
      const n = (k + 1) % ring.length;
      const l = Math.hypot(a[n][0] - a[k][0], a[n][1] - a[k][1]);
      const columns = round ? 1 : Math.max(1, Math.round(l / (panel * [6, 3, 1.8, 1][level])));
      const point = (u, v) =>
        yPoint(mid(mid(a[k], a[n], u), mid(b[k], b[n], u), v), y0 + (y1 - y0) * v);
      for (let sy = 0; sy < rows; sy++) {
        const low = sy / rows,
          high = (sy + 1) / rows;
        const band = high - (high - low) * (level ? spandrel : 0);
        for (let sx = 0; sx < columns; sx++) {
          const left = sx / columns,
            right = (sx + 1) / columns;
          const joint = right - (right - left) * (level >= 2 ? 0.051 : 0);
          const tone =
            (j + sy + sx + k) % 6 === 1 ? C.blueLight : k % 2 === 0 ? C.blueDark : C.blue;
          quad4(
            out,
            'glass',
            point(left, low),
            point(joint, low),
            point(joint, band),
            point(left, band),
            tone,
          );
          if (level >= 2)
            quad4(
              out,
              'trim',
              point(joint, low),
              point(right, low),
              point(right, band),
              point(joint, band),
              trim,
            );
        }
        if (level)
          quad4(out, 'trim', point(0, band), point(1, band), point(1, high), point(0, high), trim);
      }
    }
  }
  flat(out, 'trim', scale(ring, profile.at(-1)[1], c), profile.at(-1)[0], C.gray);
}

function clock(out, F, y, r, level, { face = C.pale, mark = C.dark } = {}) {
  const u = F.length * 0.5;
  const d = 0.28;
  const at = (theta, s, depth = d) => F.P(u + Math.sin(theta) * s, y + Math.cos(theta) * s, depth);
  const n = level >= 2 ? 32 : 12;
  for (let j = 0; j < n; j++) {
    const a = (j * TAU) / n,
      b = ((j + 1) * TAU) / n;
    tri(out, 'trim', F.P(u, y, d), at(b, r), at(a, r), face);
  }
  beam(
    out,
    'trim',
    F.P(u, y, d + 0.035),
    at((5 * TAU) / 12, r * 0.5, d + 0.035),
    r * 0.105,
    r * 0.105,
    mark,
  );
  beam(
    out,
    'trim',
    F.P(u, y, d + 0.06),
    at(TAU / 12, r * 0.77, d + 0.06),
    r * 0.073,
    r * 0.073,
    mark,
  );
  if (level >= 2)
    for (let j = 0; j < 12; j++)
      beam(
        out,
        'trim',
        at((j * TAU) / 12, r * 0.74, d + 0.035),
        at((j * TAU) / 12, r * 0.87, d + 0.035),
        r * 0.072,
        r * 0.072,
        mark,
      );
}

export function clockFaces(out, plan, y, r, level, palette) {
  const ring = outwardRing(plan);
  for (let i = 0; i < ring.length; i++)
    clock(out, wallFace(ring[i], ring[(i + 1) % ring.length]), y, r, level, palette);
}

export function verticalPiers(out, plan, y0, y1, tone, level, wide = 0.38) {
  if (!level) return;
  const ring = outwardRing(plan);
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const n = Math.max(1, Math.round(F.length / [1, 5, 3.2, 2.6][level]));
    for (let j = 1; j < n; j++) {
      const pos = (j * F.length) / n;
      fbox(out, 'trim', F, pos - wide / 2, pos + wide / 2, y0, y1, 0, wide, tone);
    }
  }
}

export function harbourCentre(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, office, podCore, podCenter } = s;
  bays(out, outline, -3, 23, level, { wall: 'brick', ink: C.brick, height: 4.9, width: 4.8 });
  extrude(out, 'stone', scale(outline, 1.004), 22.1, 23.1, C.cream);
  bays(out, office, 22.96, 116, level, {
    wall: 'concrete',
    ink: C.gray,
    height: 3.61,
    width: 2.9,
    horizons: true,
  });
  verticalPiers(out, office, 23.2, 115.8, C.stone, level, 0.24);
  extrude(out, 'concrete', podCore, 116, 128, C.gray);
  const n = [12, 20, 36, 44][level];
  lathe(
    out,
    'concrete',
    podCenter,
    [
      [127.8, 6.4, 6.4],
      [131, 10.6, 10.6],
      [135.2, 15.5, 15.5],
    ],
    n,
    C.stone,
  );
  lathe(
    out,
    'glass',
    podCenter,
    [
      [135.21, 15.5, 15.5],
      [138.6, 16.35, 16.35],
    ],
    n,
    C.dark,
  );
  lathe(
    out,
    'concrete',
    podCenter,
    [
      [138.6, 16.6, 16.6],
      [140.55, 18.15, 18.15],
    ],
    n,
    C.cream,
  );
  lathe(
    out,
    'glass',
    podCenter,
    [
      [140.55, 17.76, 17.76],
      [144.35, 18.7, 18.7],
    ],
    n,
    C.dark,
  );
  lathe(
    out,
    'concrete',
    podCenter,
    [
      [144.35, 18.75, 18.75],
      [146.9, 18.8, 18.8],
      [148.1, 14.2, 14.2],
    ],
    n,
    C.cream,
  );
  lathe(
    out,
    'concrete',
    podCenter,
    [
      [148.1, 8.7, 8.7],
      [154.7, 8.2, 8.2],
    ],
    n,
    C.stone,
  );
  lathe(
    out,
    'trim',
    podCenter,
    [
      [154.7, 0.7, 0.7],
      [177, 0.19, 0.19],
    ],
    Math.max(6, n / 2),
    C.cream,
  );
  for (const y of [159, 167.2, 173.3])
    lathe(
      out,
      'trim',
      podCenter,
      [
        [y, 1.21, 1.21],
        [y + 0.48, 1.08, 1.08],
      ],
      8,
      C.gray,
    );
}

export function transamerica(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame, core } = s;
  const ring = outwardRing(core),
    c = center(core);
  extrude(out, 'foundation', outline, -3, 1.2, C.gray);
  glazedLoft(
    out,
    ring,
    [
      [1.2, 1.12],
      [6.8, 1.08],
      [215, 0.266],
    ],
    level,
    { floor: 4.3, panel: 2.2, spandrel: 0.59, trim: C.ivory },
  );
  const body = outwardRing(core);
  const n = level >= 2 ? 8 : 4;
  for (let side = 0; side < body.length; side++) {
    const a = body[side],
      b = body[(side + 1) % body.length];
    for (let p = 0; p < n; p++) {
      const u = (p + 0.5) / n;
      beam(
        out,
        'concrete',
        yPoint(mid(c, mid(a, b, u), 1.11), 1.2),
        yPoint(mid(c, mid(a, b, u), 0.265), 215),
        0.18,
        0.42,
        C.pale,
      );
      if (level >= 1)
        beam(
          out,
          'concrete',
          yPoint(mid(c, mid(a, b, p / n), 1.12), 0.3),
          yPoint(mid(c, mid(a, b, (p + 1) / n), 1.085), 8.5),
          0.62,
          0.72,
          C.ivory,
        );
    }
    const root = yPoint(mid(c, a, 1.115), 0),
      cap = yPoint(mid(c, a, 0.265), 215);
    beam(out, 'concrete', root, cap, 1.38, 1.15, C.ivory);
  }
  for (const sign of [-1, 1]) {
    const wing = rect(frame, sign * 7, sign * 18, -6, 6);
    frustum(
      out,
      'concrete',
      wing,
      [
        [63, 0.63],
        [160, 0.88],
        [211, 0.95],
        [215, 0.5],
      ],
      C.cream,
    );
    if (level >= 2) verticalPiers(out, scale(wing, 0.95), 165, 210, C.ivory, level, 0.23);
  }
  frustum(
    out,
    'concrete',
    core,
    [
      [214.9, 0.272],
      [259.9, 0.006],
    ],
    C.ivory,
    c,
  );
}

export function salesforce(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame } = s;
  const n = [12, 20, 28, 36][level];
  const rounded = Array.from({ length: n }, (_, i) => {
    const a = (i * TAU) / n;
    const f = (t) => Math.sign(t) * Math.abs(t) ** 0.69;
    return local(frame, f(Math.cos(a)) * frame.half[0], f(Math.sin(a)) * frame.half[1]);
  });
  extrude(out, 'foundation', outline, -3.4, 0.15, C.gray);
  for (const part of s.supplements)
    bays(out, part, -0.3, 20, level, { wall: 'concrete', ink: C.stone, glazed: C.blueDark });
  glazedLoft(
    out,
    rounded,
    [
      [0.15, 1],
      [115, 0.985],
      [219, 0.9],
      [278, 0.77],
      [305, 0.66],
      [319, 0.5],
      [325, 0.27],
      [326, 0.135],
    ],
    level,
    { floor: 5.1, round: true },
  );
}

export function coit(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, towerCenter, radius } = s;
  const n = level === 0 ? 16 : 36;
  const p = (r, flute) =>
    circle(towerCenter, r, n).map((pt, k) => mid(towerCenter, pt, k % 3 === 1 ? 1 - flute : 1));
  bays(out, outline, -2.0, 4.6, level, { wall: 'concrete', ink: C.ivory, width: 3, arched: true });
  const shape = [
    [4.45, 1],
    [9.9, 1],
    [17.2, 0.94],
    [44.8, 0.91],
    [49.2, 0.94],
  ];
  outlineLoft(
    out,
    'concrete',
    shape.map(([y, f]) => [outwardRing(p(radius * f, level ? 0.056 : 0)), y]),
    C.ivory,
  );
  const drum = circle(towerCenter, radius * 0.98, 12);
  extrude(out, 'concrete', drum, 49.15, 51.85, C.ivory);
  if (level === 0)
    bays(out, drum, 51.85, 63.45, 1, { wall: 'concrete', ink: C.cream, height: 4, width: 5 });
  else {
    const ring = outwardRing(drum);
    for (let j = 0; j < ring.length; j++) {
      const F = wallFace(ring[j], ring[(j + 1) % ring.length]);
      fbox(out, 'concrete', F, -0.23, 0.43, 51.8, 63.4, -0.76, 0.21, C.ivory);
      fbox(out, 'concrete', F, 0, F.length, 56.38, 58.1, -0.7, 0.075, C.cream);
      for (const [base, rise] of [
        [51.8, 4.58],
        [58.1, 5.34],
      ]) {
        const arch = Array.from({ length: 9 }, (_, i) =>
          F.P((i / 8) * F.length, base + rise - 0.95 + 0.95 * Math.sin((Math.PI * i) / 8), 0.07),
        );
        beamPath(out, 'concrete', arch, 0.55, 0.65, C.cream);
      }
    }
  }
  lathe(
    out,
    'concrete',
    towerCenter,
    [
      [63.2, radius * 1.01, radius * 1.01],
      [64.13, radius * 0.99, radius * 0.99],
      [64.62, radius * 0.934, radius * 0.934],
    ],
    n,
    C.ivory,
  );
}

export function tribune(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame } = s;
  const shaft = rect(frame, -7.2, 7.2, -7.4, 7.4);
  bays(out, outline, -2.6, 24.7, level, {
    wall: 'brick',
    ink: C.lightBrick,
    height: 3.55,
    width: 2.9,
    horizons: true,
  });
  extrude(out, 'stone', scale(outline, 1.013), 23.8, 25.1, C.cream);
  bays(out, shaft, 24.9, 64.2, level, {
    wall: 'brick',
    ink: C.brick,
    height: 4.02,
    width: 3.9,
    arched: true,
  });
  for (const y of [29.75, 57.65, 63.82, 75.65, 77.5])
    extrude(out, 'stone', scale(shaft, 1.08), y, y + 0.59, C.cream);
  bays(out, scale(shaft, 0.972), 64.21, 76.4, level, {
    wall: 'brick',
    ink: C.lightBrick,
    height: 8.2,
    width: 4.6,
    arched: true,
  });
  if (level >= 2) {
    const ring = outwardRing(shaft);
    for (let side = 0; side < ring.length; side++) {
      const F = wallFace(ring[side], ring[(side + 1) % ring.length]);
      const point = ([x, y, z]) => F.P(F.length / 2 + x, y, z);
      const normal = ([x, y, z]) => [
        F.along[0] * x + F.normal[0] * z,
        y,
        F.along[1] * x + F.normal[1] * z,
      ];
      lettering(
        {
          addQuad(slot, ref, points, n, uv, color) {
            out.addQuad(slot, ref, points.map(point), normal(n), uv, color);
          },
          addConvexPolygon(slot, ref, points, n, uv, color) {
            out.addConvexPolygon(slot, ref, points.map(point), normal(n), uv, color);
          },
        },
        'TRIBUNE',
        {
          width: F.length * 0.81,
          height: 1.62,
          y: 64.3,
          z: 0.23,
          slot: 'stone',
          color: C.pale,
          stroke: 0.22,
        },
      );
    }
  }
  const clockBody = scale(shaft, 0.965);
  extrude(out, 'stone', clockBody, 76.4, 81, C.cream);
  clockFaces(out, clockBody, 79.5, 1.85, level, { face: C.dark, mark: C.pale });
  frustum(
    out,
    'roof',
    shaft,
    [
      [81, 1.025],
      [91.25, 0.447],
      [92.16, 0.414],
    ],
    C.green,
  );
  const c = frame.c;
  lathe(
    out,
    'trim',
    c,
    [
      [92.15, 0.51, 0.51],
      [98, 0.105, 0.105],
    ],
    8,
    C.cream,
  );
}

export function ferry(sink, s, level) {
  const out = withFootprintCaps(sink),
    { outline, frame, clockPlan, clockCenter } = s;
  bays(out, outline, -1.35, 13.15, level, {
    wall: 'stone',
    ink: C.stone,
    height: 6.2,
    width: 4.4,
    arched: true,
  });
  extrude(out, 'stone', scale(outline, 1.002), 12.82, 14.35, C.cream);
  const [u, v] = frame.half;
  gableRoof(
    out,
    'roof',
    local(frame, -u * 0.945, 0),
    local(frame, u * 0.945, 0),
    v * 1.14,
    14.35,
    19.3,
    C.roof,
    { endSlot: 'stone' },
  );
  if (level >= 1) {
    const clerestory = rect(frame, -u * 0.88, u * 0.88, -2.8, 2.8);
    bays(out, clerestory, 18.25, 20.3, level, {
      ink: C.cream,
      height: 2,
      width: 6,
      glazed: C.blueDark,
    });
    gableRoof(
      out,
      'roof',
      local(frame, -u * 0.88, 0),
      local(frame, u * 0.88, 0),
      5.6,
      20.3,
      21.95,
      C.green,
      { endSlot: 'stone' },
    );
  }
  bays(out, clockPlan, 13.1, 49.5, level, { ink: C.stone, height: 11.75, width: 6, arched: true });
  extrude(out, 'stone', scale(clockPlan, 1.095), 49.12, 50.6, C.cream);
  const clockStage = scale(clockPlan, 1.005);
  extrude(out, 'stone', clockStage, 50.6, 60.52, C.stone);
  clockFaces(out, clockStage, 55.48, 3.27, level);
  extrude(out, 'stone', scale(clockPlan, 1.12), 60.52, 61.48, C.cream);
  const lantern = scale(clockPlan, 0.69);
  bays(out, lantern, 61.48, 67.18, level, { ink: C.cream, height: 5.6, width: 5.2, arched: true });
  const sections = [
    [67.13, 3.48, 3.48],
    [68.0, 3.54, 3.54],
    [70.35, 2.8, 2.8],
    [71.7, 1.8, 1.8],
    [72.48, 0.83, 0.83],
    [73.08, 0.43, 0.43],
    [74.7, 0.19, 0.19],
  ];
  lathe(out, 'roof', clockCenter, sections, [8, 12, 20, 28][level], C.green);
}

function corridor(out, ring, level) {
  if (level < 2) {
    const stride = level === 0 ? 5 : 3;
    ring = ring.filter((_, i) => i % stride === 0);
  }
  extrude(out, 'foundation', ring, -0.85, 0.78, C.stone);
  extrude(out, 'stone', ring, 13.0, 15.4, C.sand);
  const perimeter = outwardRing(ring);
  if (!level) {
    for (let i = 0; i < perimeter.length; i += 12) {
      const p = perimeter[i];
      lathe(
        out,
        'stone',
        p,
        [
          [0.76, 1.15, 1.15],
          [13, 0.9, 0.9],
        ],
        6,
        C.sand,
      );
    }
    return;
  }
  let running = 0,
    next = 2;
  for (let i = 0; i < perimeter.length; i++) {
    const a = perimeter[i],
      b = perimeter[(i + 1) % perimeter.length];
    const len = Math.hypot(a[0] - b[0], a[1] - b[1]);
    while (next < running + len) {
      const p = mid(a, b, (next - running) / len);
      lathe(
        out,
        'stone',
        p,
        [
          [0.78, 1.22, 1.22],
          [1.88, 1.16, 1.16],
          [2.05, 0.93, 0.93],
          [12.15, 0.8, 0.8],
          [13.04, 1.18, 1.18],
        ],
        level >= 2 ? 8 : 6,
        C.sand,
      );
      next += level >= 3 ? 6.2 : level === 2 ? 8.7 : 14.5;
    }
    running += len;
  }
}

export function palace(sink, s, level) {
  const out = withFootprintCaps(sink),
    { rotundaCenter, domeRadius, arms, columns } = s;
  const n = [10, 16, 24, 34][level];
  for (const arm of arms) corridor(out, arm, level);
  const base = circle(rotundaCenter, 19.4, n);
  extrude(out, 'stone', base, -1.2, 0.82, C.sand);
  extrude(out, 'stone', scale(base, 0.961), 0.82, 1.44, C.sand);
  for (const c of columns) {
    const x = center(c),
      r = Math.max(...c.map((q) => Math.hypot(q[0] - x[0], q[1] - x[1]))) * 0.59;
    lathe(
      out,
      'stone',
      x,
      [
        [1.43, r * 1.1, r * 1.1],
        ...(level
          ? [
              [2.6, r, r],
              [22.2, r * 0.81, r * 0.81],
              [23.2, r * 1.06, r * 1.06],
            ]
          : []),
        [24.6, r * 0.99, r * 0.99],
      ],
      level ? 9 : 5,
      C.sand,
    );
  }
  const rotundaRadius = domeRadius * 1.13;
  const ring = circle(rotundaCenter, rotundaRadius, 8, Math.PI / 8);
  lathe(
    out,
    'stone',
    rotundaCenter,
    [
      [23.4, 25.6, 25.6],
      [25.65, 25.6, 25.6],
      [26.15, rotundaRadius, rotundaRadius],
    ],
    n,
    C.sand,
  );
  bays(out, ring, 26.14, 34.0, level, {
    ink: C.sand,
    glazed: C.brick,
    width: 5,
    height: 7,
    arched: true,
  });
  const dome = [
    [33.97, 1],
    [35.2, 1],
    [37.6, 0.944],
    [39.8, 0.85],
    [41.7, 0.73],
    [43.4, 0.59],
    [44.5, 0.4],
    [45.0, 0.102],
  ];
  lathe(
    out,
    'stone',
    rotundaCenter,
    dome.map(([y, f]) => [y, domeRadius * f, domeRadius * f]),
    n,
    C.cream,
  );
  if (level >= 2) {
    for (let j = 0; j < 16; j++) {
      const a = (TAU * j) / 16;
      beamPath(
        out,
        'stone',
        dome.map(([y, f]) => [
          rotundaCenter[0] + domeRadius * f * Math.cos(a),
          y + 0.05,
          rotundaCenter[1] + domeRadius * f * Math.sin(a),
        ]),
        0.14,
        0.21,
        C.sand,
      );
    }
  }
}
