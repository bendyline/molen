import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick_longformat', roughness: 0.96 },
  coursed: { slot: 'trim', graph: 'brick_stack', roughness: 0.94 },
  blue: { slot: 'trim', graph: 'tile_glazed', roughness: 0.79 },
  mosaic: { slot: 'wall', graph: 'tile_mosaic', roughness: 0.86 },
  dome: { slot: 'roof', graph: 'plaster_lime', roughness: 0.93 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.77, metallic: 0.2 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.97 },
};
const { axis, front, shape } = site;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const ring = (poly) => outwardRing(poly.map(X));
const rect = (u, v, a, b) =>
  ring([
    [u - a, v - b],
    [u + a, v - b],
    [u + a, v + b],
    [u - a, v + b],
  ]);
const tan = rgb('dbc9a5'),
  shade = rgb('bfad88'),
  cream = rgb('eee0bc'),
  coursed = rgb('cbb690');
const dark = rgb('295165'),
  turquoise = rgb('488287'),
  stain = rgb('999070'),
  iron = rgb('343432');
const tint = (c, d) => c.map((x) => Math.min(1, Math.max(0, x + d)));
const patch = (o, k, F, u0, u1, y0, y1, d, c) =>
  quad4(o, k, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), c);
const box = (o, k, F, a, b, d, h, y0, y1, c) => fbox(o, k, F, a, b, y0, y1, d, h, c);

function spandrel(o, k, F, a, b, center, arch, spring, base, top, d, c, reverse = false) {
  const face = (pts) => quad4(o, k, ...(reverse ? pts.toReversed() : pts), c);
  const put = (u, v, y0, y1) => face([F.P(u, y0, d), F.P(v, y0, d), F.P(v, y1, d), F.P(u, y1, d)]);
  put(a, center + arch[0][0], base, top);
  put(center + arch.at(-1)[0], b, base, top);
  for (let j = 0; j < arch.length - 1; j++) {
    const [u, y] = arch[j],
      [v, h] = arch[j + 1];
    face([
      F.P(center + u, spring + y, d),
      F.P(center + v, spring + h, d),
      F.P(center + v, top, d),
      F.P(center + u, top, d),
    ]);
  }
}

const diamond = [
  [-0.44, 0],
  [0, 0.44],
  [0.44, 0],
  [0, -0.44],
  [-0.44, 0],
];
const turn = [
  [-0.34, 0.22],
  [-0.14, 0.22],
  [-0.14, 0.03],
  [0.17, 0.03],
  [0.17, -0.17],
  [0.32, -0.17],
];
function stroke(o, map, pts, width, color, inside, slot = 'blue') {
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = pts[i],
      [u, v] = pts[i + 1];
    const d = Math.hypot(u - a, v - b);
    const nx = (-(v - b) * width * 0.5) / d,
      ny = ((u - a) * width * 0.5) / d;
    const coords = [
      [a - nx, b - ny],
      [u - nx, v - ny],
      [u + nx, v + ny],
      [a + nx, b + ny],
    ];
    if (coords.every(inside)) quad4(o, slot, ...coords.map(map), color);
  }
}
function tessellate(o, tier, map, cols, rows, step, minimumY, inside) {
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const u = (i - (cols - 1) / 2) * step + (j % 2) * step * 0.46;
      const y = minimumY + j * 0.76 * step;
      const layout = (p) => p.map(([x, z]) => [u + x * step, y + z * step]);
      stroke(o, map, layout(diamond), step * 0.051, dark, inside);
      if (tier > 1) {
        stroke(o, map, layout(turn), step * 0.062, turquoise, inside);
        stroke(
          o,
          map,
          layout(turn.map(([x, y]) => [-x * 0.79, -y * 0.79])),
          step * 0.059,
          tint(turquoise, 0.035),
          inside,
        );
      }
    }
}
function iwan(o, tier, g) {
  const { u, v, w, a, spring, rise, depth, height } = g;
  const F = facade(X([u, v]), axis),
    base = -0.57;
  const steps = tier === 0 ? 2 : tier === 1 ? 4 : tier === 2 ? 8 : 12;
  const arch = pointedArch(a, rise, steps);
  const inset = -depth + 0.76;
  // The boxed piers run past the mouth and carry the thick closed back wall.
  const shoulder = -0.73,
    rearHeight = spring + rise + 0.56;
  for (const [l, r] of [
    [-w, -a],
    [a, w],
  ]) {
    box(o, 'masonry', F, l, r, -depth, shoulder, base, rearHeight, tan);
    box(o, 'masonry', F, l, r, shoulder, 0, base, height, tan);
  }
  for (const w0 of [-w, w]) {
    const side = [
      F.P(w0, rearHeight, -depth),
      F.P(w0, rearHeight, shoulder),
      F.P(w0, height, shoulder),
    ];
    tri(o, 'masonry', ...(w0 < 0 ? side : side.toReversed()), tan);
  }
  for (let j = 0; j < arch.length - 1; j++) {
    const [x, y] = arch[j],
      [q, h] = arch[j + 1];

    quad4(
      o,
      'masonry',
      F.P(x, spring + y, 0),
      F.P(q, spring + h, 0),
      F.P(q, height, 0),
      F.P(x, height, 0),
      tan,
    );
    quad4(
      o,
      'mosaic',
      F.P(x, spring + y, inset),
      F.P(q, spring + h, inset),
      F.P(q, spring + h, 0),
      F.P(x, spring + y, 0),
      tint(cream, -0.019),
    );
    if (tier) {
      const g = 1.102;
      quad4(
        o,
        'coursed',
        F.P(x, spring + y, 0.025),
        F.P(q, spring + h, 0.025),
        F.P(q * g, spring + h * g + 0.025, 0.025),
        F.P(x * g, spring + y * g + 0.025, 0.025),
        tint(coursed, (((j * 13) % 9) - 4) * 0.011),
      );
    }
  }
  quad4(
    o,
    'masonry',
    F.P(-a, height, 0),
    F.P(a, height, 0),
    F.P(a, height, shoulder),
    F.P(-a, height, shoulder),
    coursed,
  );
  quad4(
    o,
    'masonry',
    F.P(-w, height, shoulder),
    F.P(w, height, shoulder),
    F.P(w, rearHeight, -depth),
    F.P(-w, rearHeight, -depth),
    coursed,
  );
  const backWidth = 0.72,
    backSpring = 1.71,
    backRise = 0.68;
  const backArch = pointedArch(backWidth, backRise, tier === 0 ? 2 : tier === 1 ? 3 : 6);
  for (const loc of [-depth, inset])
    spandrel(
      o,
      loc === inset ? 'mosaic' : 'masonry',
      F,
      -a,
      a,
      0,
      backArch,
      backSpring,
      base,
      loc === inset ? spring + rise + 0.52 : rearHeight,
      loc,
      loc === inset ? cream : tan,
      loc === -depth,
    );
  const backProfile = [
    [-backWidth, base],
    ...backArch.map(([q, y]) => [q, y + backSpring]),
    [backWidth, base],
  ];
  for (let i = 0; i < backProfile.length - 1; i++) {
    const [q, y] = backProfile[i],
      [r, h] = backProfile[i + 1];
    quad4(
      o,
      'masonry',
      F.P(q, y, -depth),
      F.P(r, h, -depth),
      F.P(r, h, inset),
      F.P(q, y, inset),
      shade,
    );
  }
  for (const s of [-1, 1]) {
    const x = s * (a - 0.017);
    quad4(
      o,
      'mosaic',
      ...(s > 0
        ? [F.P(x, base, inset), F.P(x, base, 0), F.P(x, spring, 0), F.P(x, spring, inset)]
        : [F.P(x, base, 0), F.P(x, base, inset), F.P(x, spring, inset), F.P(x, spring, 0)]),
      tint(cream, -0.034),
    );
  }
  if (tier) {
    for (const j of [0, 1]) {
      const width = w - 0.27 - j * 0.48;
      const y = height - 0.32 - j * 0.66,
        bottom = j === 0 ? base + 0.08 : 1.42;
      for (const s of [-1, 1]) {
        const x = s * width;
        box(o, 'coursed', F, x - 0.052, x + 0.052, 0.003, 0.089, bottom, y, coursed);
      }
      box(o, 'coursed', F, -width, width, 0.004, 0.12, y - 0.076, y, coursed);
    }
    const lookup = (u) => {
      const i = arch.findIndex(([x]) => x >= u);
      if (i < 0) return 0;
      if (i === 0) return arch[0][1];
      const [x, y] = arch[i - 1],
        [z, h] = arch[i];
      return y + ((h - y) * (u - x)) / (z - x);
    };
    const fit = ([u, y]) =>
      Math.abs(u) < a - 0.06 &&
      y < spring + lookup(u) - 0.04 &&
      (Math.abs(u) > backWidth + 0.12 || y > backSpring + backRise + 0.08);
    const set = (p) => F.P(p[0], p[1], inset + 0.017);
    tessellate(
      o,
      tier,
      set,
      tier > 1 ? 7 : 5,
      tier > 1 ? 10 : 7,
      tier > 1 ? 0.95 : 1.32,
      1.16,
      fit,
    );
    if (tier > 1) {
      const winding = ([u, d]) => {
        const y = spring + lookup(u) - 0.021;
        const x = u * 0.997;
        return F.P(x, y, d);
      };
      const inside = ([u, d]) => Math.abs(u) < a - 0.05 && d > inset + 0.1 && d < -0.075;
      tessellate(o, tier, winding, 8, tier === 2 ? 4 : 5, 0.86, inset + 0.32, inside);
      for (const side of [-1, 1]) {
        const x = side * (a - 0.023);
        const place = ([d, y]) => F.P(x, y, d * side);
        const yInside = ([d, y]) =>
          d * side > inset + 0.05 && d * side < -0.08 && y > 1.15 && y < spring - 0.09;
        const layers = tier === 2 ? 4 : 5;
        for (let j = 0; j < layers; j++)
          for (let i = 0; i < 4; i++) {
            const d = side * (inset + 0.58 + i * 0.62),
              y = 1.1 + j * 0.75;
            const local = diamond.map(([x, z]) => [d + x * 0.72, y + z * 0.78]);
            stroke(o, place, local, 0.061, j % 2 ? turquoise : dark, yInside);
          }
      }
    }
  }
}

function shallowDome(o, tier, t) {
  const { u, v, roof, domeRadius, domeRise } = t;
  const n = [12, 20, 28, 36][tier],
    levels = [4, 6, 9, 12][tier];
  const row = (r, y) =>
    Array.from({ length: n }, (_, i) => {
      const a = (-i * 2 * Math.PI) / n;
      return P(u + r * Math.cos(a), y, v + r * Math.sin(a));
    });
  let prev = row(domeRadius, roof + 0.042);
  for (let j = 1; j < levels; j++) {
    const q = ((j / levels) * Math.PI) / 2;
    const next = row(domeRadius * Math.cos(q), roof + domeRise * Math.sin(q));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        d = (((i * 11 + j * 3) % 10) - 5) * 0.004;
      quad4(o, 'dome', prev[i], prev[k], next[k], next[i], tint(cream, d));
    }
    prev = next;
  }
  for (let i = 0; i < n; i++)
    tri(o, 'dome', prev[i], prev[(i + 1) % n], P(u, roof + domeRise, v), cream);
  if (tier > 1) {
    const F = facade(X([u, v]), axis),
      b = roof + domeRise;
    box(o, 'coursed', F, -0.071, 0.071, -0.071, 0.071, b, b + 0.15, shade);
    box(o, 'coursed', F, -0.058, 0.058, -0.058, 0.058, b + 0.15, b + 0.29, coursed);
  }
}

function tomb(o, tier, t) {
  const { u, v, a, b, roof } = t;
  const rim = rect(u, v, a, b),
    base = -0.71;
  extrude(o, 'stone', rect(u, v, a + 0.12, b + 0.12), base, 0.11, coursed, { top: false });
  const top = roof - 0.24;
  for (let j = 0; j < rim.length; j++) {
    const F = wallFace(rim[j], rim[(j + 1) % rim.length]),
      w = F.length,
      c = w * 0.5;
    const half = tier === 0 ? 0.55 : 0.62,
      openingHeight = t.heightOpening ?? 2.37,
      spring = openingHeight - half;
    const arch = roundArch(half, tier > 1 ? 10 : tier ? 6 : 4).map(([a, y]) => [
      a,
      (y * (openingHeight - spring)) / half,
    ]);
    const opens = F.normal[0] * front[0] + F.normal[1] * front[1] > -0.78;
    if (opens) {
      spandrel(o, 'masonry', F, 0, w, c, arch, spring, 0.095, top, 0, tan);
      for (let i = 0; i < arch.length - 1; i++) {
        const [x, h] = arch[i],
          [q, y] = arch[i + 1];
        quad4(
          o,
          'coursed',
          F.P(c + x, h + spring, -0.22),
          F.P(c + q, y + spring, -0.22),
          F.P(c + q, y + spring, 0),
          F.P(c + x, h + spring, 0),
          coursed,
        );
      }
      opening(o, F, c, 0.11, half * 2, openingHeight - 0.11, {
        head: 'round',
        rise: openingHeight - spring,
        glassSlot: 'iron',
        frameSlot: 'coursed',
        glass: iron,
        frame: coursed,
        frameWidth: tier ? 0.087 : 0.0,
        frameDepth: 0.038,
        d: -0.16,
        sill: false,
        mullions: 0,
        transoms: 0,
      });
      if (tier > 1) {
        const fit = ([x, y]) =>
          Math.abs(x) < half - 0.018 &&
          y > 0.15 &&
          y < spring + Math.sqrt(Math.max(0, half * half - x * x)) - 0.019;
        const steel = rgb('57534a'),
          lens = ([u, y]) => F.P(c + u, y, -0.135);
        for (let i = -3; i <= 3; i++) {
          const x = i * 0.153,
            top = spring + Math.sqrt(half * half - x * x) - 0.045;
          stroke(
            o,
            lens,
            [
              [x, 0.16],
              [x, top],
            ],
            0.021,
            steel,
            fit,
            'iron',
          );
        }
        for (let j = 0; j < (tier > 2 ? 6 : 5); j++)
          for (let i = -1; i <= 1; i++) {
            const x = i * 0.313,
              y = 0.36 + j * 0.295;
            const rhombus = diamond.map(([u, v]) => [x + u * 0.47, y + v * 0.56]);
            stroke(o, lens, rhombus, 0.016, steel, fit, 'iron');
          }
      }
    } else patch(o, 'masonry', F, 0, w, 0.104, top, 0, tan);
    if (tier) {
      patch(o, 'coursed', F, 0.18, w - 0.18, top - 0.31, top - 0.2, 0.06, coursed);
      for (const edge of [0.26, w - 0.27])
        patch(o, 'coursed', F, edge - 0.028, edge + 0.028, 0.11, top - 0.2, 0.04, coursed);
      for (const x of [
        [0.24, opens ? c - half - 0.17 : w - 0.24],
        ...(opens ? [[c + half + 0.17, w - 0.24]] : []),
      ]) {
        patch(o, 'blue', F, ...x, 1.27, 1.32, 0.032, dark);
        if (tier > 1) {
          const q = x[0] + (x[1] - x[0]) * 0.54,
            d = 0.036;
          patch(o, 'blue', F, q - 0.11, q + 0.11, 1.45, 1.495, d, turquoise);
          for (const sign of [-1, 1])
            patch(
              o,
              'blue',
              F,
              q + sign * 0.11 - 0.022,
              q + sign * 0.11 + 0.022,
              1.31,
              1.487,
              d,
              turquoise,
            );
        }
      }
    }
  }
  extrude(o, 'coursed', rect(u, v, a + 0.095, b + 0.095), top, roof, cream, {
    bottom: true,
    topSlot: 'dome',
    topColor: cream,
  });
  shallowDome(o, tier, t);
}

function geometry(sink, tier) {
  const out = withFootprintCaps(sink);
  for (const gate of shape.iwans) iwan(out, tier, gate);
  for (const chamber of shape.tombs) tomb(out, tier, chamber);
}
export const buildSkyline = (out) => geometry(out, 0);
export const buildDistrict = (out) => geometry(out, 1);
export const buildStreet = (out) => geometry(out, 2);
export const buildCloseup = (out) => geometry(out, 3);
export const buildMaster = buildCloseup;
