import { createRequire } from 'node:module';
import {
  facade,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const require = createRequire(
  new URL('../../../../../../../../packages/worldgen/package.json', import.meta.url),
);
const earcut = require('earcut').default ?? require('earcut');
export const surfaces = {
  basalt: { slot: 'wall', graph: 'stone_basalt', roughness: 0.97 },
  limestone: { slot: 'trim', graph: 'stone_limestone_weathered', roughness: 0.94 },
  flags: { slot: 'foundation', graph: 'stone_basalt', roughness: 0.94 },
  dark: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.9 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
  flag: { slot: 'trim', graph: 'fabric_canvas', roughness: 0.92 },
};
const { ring, court, grades, courtY, deckY, entry, arcades, guard } = site;
const exterior = outwardRing(ring);
const stone = rgb('696964'),
  coping = rgb('8c8477'),
  dress = rgb('aaa18c'),
  paving = rgb('716d61');
const mortar = rgb('77786d'),
  shadow = rgb('33312b'),
  wood = rgb('6a4533'),
  iron = rgb('323533');
const mix = (a, b, t) => a + (b - a) * t;
const tint = (color, value) => color.map((v) => v * value);
const point = ([x, z], y) => [x, y, z];
function grade(x, z) {
  const { origin, samples } = grades,
    u = x - origin[0],
    v = z - origin[1],
    i = Math.floor(u),
    j = Math.floor(v);
  const b = (a, k, t) => mix(a[k], a[k + 1], t);
  return mix(b(samples[j], i, u - i), b(samples[j + 1], i, u - i), v - j);
}
function top(out, slot, rim, y, color, hole = []) {
  const pts = [...rim, ...hole],
    indices = earcut(pts.flat(), hole.length ? [rim.length] : []);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = indices.slice(i, i + 3).map((j) => point(pts[j], y));
    const nx = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    tri(out, slot, a, ...(nx > 0 ? [b, c] : [c, b]), color);
  }
}
const variant = (i, j) => 0.96 + 0.054 * Math.sin(i * 7.57 + j * 3.84);

function stoneFace(out, F, u0, u1, base, crest, depth, color) {
  if (u1 - u0 < 0.0001) return;
  quad4(
    out,
    'basalt',
    F.P(u0, base(u0), depth),
    F.P(u1, base(u1), depth),
    F.P(u1, crest, depth),
    F.P(u0, crest, depth),
    color,
  );
}

function archBand(out, F, center, spring, width, depth, detail) {
  const inside = roundArch(width / 2, detail),
    outside = roundArch(width / 2 + 0.26, detail);
  for (let i = 0; i < inside.length - 1; i++) {
    const p = ([u, v], d) => F.P(center + u, spring + v, d);
    const color = tint(dress, variant(i, detail));
    quad4(
      out,
      'limestone',
      p(inside[i], 0.055),
      p(inside[i + 1], 0.055),
      p(outside[i + 1], 0.069),
      p(outside[i], 0.069),
      color,
    );
    quad4(
      out,
      'limestone',
      p(inside[i], -depth),
      p(inside[i + 1], -depth),
      p(inside[i + 1], 0.055),
      p(inside[i], 0.055),
      tint(color, 0.79),
    );
  }
}

function arcade(
  out,
  F,
  u0,
  u1,
  center,
  width,
  sill,
  crest,
  clearHeight,
  level,
  { depth = 0.48, room = true } = {},
) {
  const half = width / 2,
    spring = sill + clearHeight - half;
  stoneFace(out, F, u0, center - half, () => sill, crest, 0, stone);
  stoneFace(out, F, center + half, u1, () => sill, crest, 0, stone);
  const n = [3, 6, 9, 12][level],
    arc = roundArch(half, n);
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, h] = arc[i],
      [b, j] = arc[i + 1];
    quad4(
      out,
      'basalt',
      F.P(center + a, spring + h),
      F.P(center + b, spring + j),
      F.P(center + b, crest),
      F.P(center + a, crest),
      stone,
    );
  }
  if (level > 0) {
    archBand(out, F, center, spring, width, room ? depth + 0.69 : depth, n);
    for (const side of [-1, 1]) {
      const u = center + side * half,
        edge = u + side * 0.239;
      fbox(
        out,
        'limestone',
        F,
        Math.min(u, edge),
        Math.max(u, edge),
        sill,
        spring,
        -depth,
        0.053,
        dress,
      );
      if (level > 1) {
        for (let y = sill + 0.33; y < spring - 0.08; y += 0.43)
          fbox(
            out,
            'limestone',
            F,
            Math.min(u, edge) - 0.043,
            Math.max(u, edge) + 0.04,
            y,
            y + 0.043,
            -0.027,
            0.067,
            tint(dress, 0.88),
          );
      }
    }
  }
  if (room) {
    const setback = depth + 0.69;
    quad4(
      out,
      'dark',
      F.P(center - half - 0.26, sill, -setback),
      F.P(center + half + 0.26, sill, -setback),
      F.P(center + half + 0.26, crest, -setback),
      F.P(center - half - 0.26, crest, -setback),
      shadow,
    );
    quad4(
      out,
      'flags',
      F.P(center - half, sill, -setback),
      F.P(center - half, sill, -0.008),
      F.P(center + half, sill, -0.008),
      F.P(center + half, sill, -setback),
      tint(paving, 0.67),
    );
    for (const side of [-1, 1]) {
      const u = center + side * half;
      const trimBack = level > 0 ? -depth : 0.002;
      const corners = [
        F.P(u, sill, -setback),
        F.P(u, sill, trimBack),
        F.P(u, spring, trimBack),
        F.P(u, spring, -setback),
      ];
      quad4(out, 'dark', ...(side > 0 ? corners : corners.slice().reverse()), tint(stone, 0.69));
    }
  }
}

function perimeter(out, level) {
  for (let i = 0; i < exterior.length; i++) {
    const F = wallFace(exterior[i], exterior[(i + 1) % exterior.length]);
    const y = (u) => {
      const [x, , z] = F.P(u, 0);
      return grade(x, z) - 0.43;
    };
    const crest = deckY + 0.005;
    const midpoint =
      entry.outer[0] * F.along[0] +
      entry.outer[1] * F.along[1] -
      F.origin[0] * F.along[0] -
      F.origin[1] * F.along[1];
    if (i === entry.outerEdge) {
      const openingLeft = midpoint - entry.width * 0.5,
        openingRight = midpoint + entry.width * 0.5;
      stoneFace(out, F, 0, openingLeft, () => courtY, crest, 0, stone);
      stoneFace(out, F, openingRight, F.length, () => courtY, crest, 0, stone);
      arcade(out, F, openingLeft, openingRight, midpoint, entry.width, courtY, crest, 3.18, level, {
        depth: 0.48,
        room: false,
      });
      stoneFace(out, F, 0, F.length, y, courtY, 0, tint(stone, 0.94));
      if (level > 0) {
        const l = openingLeft - 0.29,
          r = openingRight + 0.29,
          g = courtY + 3.64;
        fbox(out, 'limestone', F, l, r, g, g + 0.195, 0.014, 0.217, dress);
        tri(
          out,
          'limestone',
          F.P(l, g + 0.195, 0.18),
          F.P(r, g + 0.195, 0.18),
          F.P(midpoint, g + 0.98, 0.16),
          coping,
        );
        for (const [a, b] of [
          [l - 0.2, l + 0.14],
          [r - 0.14, r + 0.2],
        ])
          fbox(out, 'limestone', F, a, b, courtY - 0.05, g, 0.022, 0.21, dress);
      }
    } else {
      const count = level < 2 ? 1 : Math.ceil(F.length / 7.5);
      for (let j = 0; j < count; j++) {
        const a = (F.length * j) / count,
          b = (F.length * (j + 1)) / count;
        stoneFace(out, F, a, b, y, crest, 0, tint(stone, variant(i, j)));
      }
    }
    const h = deckY + 0.97 + (i % 4 === 1 ? 0.08 : 0);
    fbox(
      out,
      'basalt',
      F,
      0.002,
      F.length - 0.002,
      deckY - 0.025,
      h,
      -0.83,
      0,
      tint(stone, variant(i, 2)),
    );
    if (level > 0)
      fbox(out, 'limestone', F, 0.008, F.length - 0.008, h - 0.082, h + 0.024, -0.9, 0.074, coping);
    if (level > 1 && F.length > 7) {
      const segments = Math.ceil(F.length / 4.6);
      for (let j = 1; j < segments; j++) {
        const u = (j * F.length) / segments;
        fbox(
          out,
          'basalt',
          F,
          u - 0.14,
          u + 0.14,
          crest - 0.64,
          crest - 0.31,
          -0.031,
          0.075,
          tint(stone, 0.93),
        );
      }
    }
  }
  top(out, 'flags', exterior, deckY, paving, court);
}

function courtyard(out, level) {
  top(out, 'flags', court, courtY - 0.012, tint(paving, 0.8));
  for (let i = 0; i < court.length; i++) {
    const F = wallFace(court[(i + 1) % court.length], court[i]);
    const { length } = F;
    const arch = arcades[i];
    if (i === entry.courtEdge) {
      const u =
        entry.inner[0] * F.along[0] +
        entry.inner[1] * F.along[1] -
        F.origin[0] * F.along[0] -
        F.origin[1] * F.along[1];
      const end = u + entry.width * 0.5 + 0.51;
      arcade(out, F, 0, end, u, entry.width, courtY, deckY, 3.03, level, { room: false });
      const count = level === 0 ? 3 : 4,
        span = (length - end) / count;
      for (let j = 0; j < count; j++)
        arcade(
          out,
          F,
          end + span * j,
          end + span * (j + 1),
          end + span * (j + 0.5),
          Math.min(2.19, span * 0.66),
          courtY,
          deckY,
          2.81,
          level,
        );
    } else if (arch.count > 0) {
      const clear = arch.height;
      const span = length / arch.count;
      for (let j = 0; j < arch.count; j++)
        arcade(
          out,
          F,
          span * j,
          span * (j + 1),
          span * (j + 0.5),
          Math.min(arch.width, span * 0.73),
          courtY,
          deckY,
          clear,
          level,
        );
      if (level > 0)
        fbox(
          out,
          'limestone',
          F,
          0.018,
          length - 0.018,
          courtY + clear + 0.245,
          courtY + clear + 0.383,
          -0.02,
          0.2,
          coping,
        );
    } else {
      stoneFace(out, F, 0, length, () => courtY, deckY, 0, stone);
      if (level > 0 && length > 5) {
        const count = Math.round(length / 3.5);
        for (let j = 0; j < count; j++) {
          const u = ((j + 0.5) * length) / count;
          opening(out, F, u, courtY + 0.66, 0.48, 0.69, {
            glass: wood,
            frame: dress,
            glassSlot: 'wood',
            frameSlot: 'limestone',
            frameWidth: 0.09,
            frameDepth: 0.074,
            d: 0.038,
            sill: false,
          });
        }
      }
    }
    const wallHeight = i === 5 || i === 6 ? 1.09 : 0.79;
    fbox(
      out,
      'basalt',
      F,
      0.012,
      length - 0.012,
      deckY - 0.018,
      deckY + wallHeight,
      -0.7,
      0.012,
      mortar,
    );
    if (level > 0)
      fbox(
        out,
        'limestone',
        F,
        0.024,
        length - 0.024,
        deckY + wallHeight - 0.096,
        deckY + wallHeight + 0.028,
        -0.76,
        0.066,
        coping,
      );
  }
}

function bridge(out, level) {
  const [a, b] = [entry.approach, entry.outer];
  const delta = b.map((v, i) => v - a[i]),
    span = Math.hypot(...delta),
    forward = delta.map((v) => v / span);
  const [ux, uz] = [forward[1], -forward[0]];
  const half = entry.width * 0.49;
  const p = (s, u, y = 0) => [
    a[0] + forward[0] * s + ux * u,
    courtY + y,
    a[1] + forward[1] * s + uz * u,
  ];
  const planks = level === 0 ? 1 : Math.ceil(span / 0.235);
  for (let j = 0; j < planks; j++) {
    const k = (span * j) / planks,
      l = (span * (j + 1)) / planks;
    const shade = tint(wood, 0.89 + 0.11 * Math.cos(j * 3.32));
    quad4(out, 'wood', p(k, half), p(k, -half), p(l, -half), p(l, half), shade);
  }
  for (const side of [-1, 1]) {
    const u = side * half;
    quad4(out, 'wood', p(0, u, -0.24), p(span, u, -0.24), p(span, u), p(0, u), wood);
    quad4(out, 'wood', p(0, u, 0.87), p(span, u, 0.87), p(span, u, 0.98), p(0, u, 0.98), wood);
    if (level > 0)
      for (const s of [0, span * 0.5, span]) {
        quad4(
          out,
          'wood',
          p(s - 0.042, u),
          p(s + 0.042, u),
          p(s + 0.042, u, 1.05),
          p(s - 0.042, u, 1.05),
          wood,
        );
      }
  }
  const g = wallFace(a, b);
  fbox(
    out,
    'basalt',
    g,
    -0.11,
    0.23,
    Math.min(courtY - 0.23, grade(...a) - 0.19),
    courtY - 0.037,
    -half,
    half,
    stone,
  );
}

function approachSteps(out, level) {
  const { stairLower, approach } = entry;
  const F = wallFace(stairLower, approach),
    span = F.length;
  const steps = [5, 12, 25, 28][level],
    half = entry.width * 0.48;
  const base = grade(...stairLower) + 0.085,
    crest = courtY - 0.042;
  const foot = (s) => {
    const [x, , z] = F.P(s, 0);
    return grade(x, z) - 0.16;
  };
  for (let i = 0; i < steps; i++) {
    const a = (span * i) / steps,
      b = (span * (i + 1)) / steps,
      y = mix(base, crest, (i + 1) / steps),
      before = mix(base, crest, i / steps);
    const shade = tint(paving, variant(i, 1));
    quad4(
      out,
      'flags',
      F.P(a, y, half),
      F.P(b, y, half),
      F.P(b, y, -half),
      F.P(a, y, -half),
      shade,
    );
    quad4(
      out,
      'basalt',
      F.P(a, before, -half),
      F.P(a, before, half),
      F.P(a, y, half),
      F.P(a, y, -half),
      stone,
    );
    for (const side of [-1, 1]) {
      const d = half * side;
      const points = [F.P(a, foot(a), d), F.P(b, foot(b), d), F.P(b, y, d), F.P(a, y, d)];
      quad4(out, 'basalt', ...(side > 0 ? points : points.slice().reverse()), stone);
    }
  }
}

function entryPassage(out) {
  const gate = wallFace(
    exterior[entry.outerEdge],
    exterior[(entry.outerEdge + 1) % exterior.length],
  );
  const inner = wallFace(court[(entry.courtEdge + 1) % court.length], court[entry.courtEdge]);
  const P = (center, F, side, y) => [
    center[0] + side * F.along[0] * entry.width * 0.5,
    y,
    center[1] + side * F.along[1] * entry.width * 0.5,
  ];
  const a = (side, y) => P(entry.outer, gate, side, y),
    b = (side, y) => P(entry.inner, inner, -side, y);
  quad4(out, 'flags', a(-1, courtY), b(-1, courtY), b(1, courtY), a(1, courtY), paving);
  for (const side of [-1, 1]) {
    const points = [
      a(side, courtY),
      b(side, courtY),
      b(side, courtY + 1.78),
      a(side, courtY + 1.78),
    ];
    quad4(out, 'dark', ...(side < 0 ? points : points.slice().reverse()), tint(stone, 0.82));
  }
}

function guardPlatform(out, level) {
  const F = facade(guard.position, guard.axis);
  const f = deckY,
    base = guard.width / 2;
  fbox(out, 'basalt', F, -base, base, f, f + 1.82, -1.75, 0, stone);
  fbox(out, 'basalt', F, -base + 0.12, -base + 1.59, f + 1.81, f + 2.67, -1.56, -0.05, stone);
  if (level > 0) {
    fbox(out, 'limestone', F, -base - 0.025, base + 0.025, f + 1.7, f + 1.83, -1.81, 0.045, coping);
    opening(out, F, base * 0.18, f + 0.02, 0.96, 1.45, {
      head: 'round',
      glassSlot: 'dark',
      frameSlot: 'limestone',
      glass: shadow,
      frame: dress,
      frameWidth: 0.13,
      frameDepth: 0.106,
      d: 0.032,
      sill: false,
    });
  }
  const left = -base + 1.75,
    right = left + 1.53,
    crest = f + 5.34;
  fbox(out, 'metal', F, left - 0.026, left + 0.026, f + 1.8, crest + 0.1, -0.3, -0.252, iron);
  if (level > 0) {
    const P = (u, y) => F.P(u, y, -0.274 + 0.055 * Math.sin((u - left) * 3.1));
    const green = rgb('407744'),
      red = rgb('9a433b'),
      gold = rgb('cfaa59'),
      black = rgb('31352e');
    const a = P(left, crest),
      b = P(right, crest - 0.09),
      c = P(right, crest - 0.99),
      d = P(left, crest - 0.91);
    tri(out, 'flag', a, d, b, green);
    tri(out, 'flag', b, d, c, red);
    quad4(
      out,
      'flag',
      P(left, crest - 0.68),
      P(left, crest - 0.91),
      P(right, crest - 0.13),
      P(right, crest - 0.09),
      gold,
    );
    quad4(
      out,
      'flag',
      P(left, crest - 0.72),
      P(left, crest - 0.86),
      P(right, crest - 0.16),
      P(right, crest - 0.1),
      black,
    );
  }
}

function visitorDisplays(out, level) {
  if (level < 1) return;
  for (const [edge, count] of [
    [16, 3],
    [20, 3],
    [25, 3],
  ]) {
    const F = wallFace(exterior[edge], exterior[(edge + 1) % exterior.length]);
    for (let j = 0; j < count; j++) {
      const u = (F.length * (j + 1)) / (count + 1),
        y = deckY;
      for (const side of [-1, 1]) {
        const center = u + side * 0.36;
        fbox(
          out,
          'wood',
          F,
          center - 0.09,
          center + 0.09,
          y + 0.08,
          y + 0.58,
          -2.61,
          -1.28,
          tint(wood, 0.69),
        );
        for (const v of [-2.46, -1.42]) {
          const p = (a) =>
            F.P(center + side * 0.12, y + 0.25 + 0.228 * Math.sin(a), v + 0.228 * Math.cos(a));
          for (let k = 0; k < 8; k++) {
            const a = (k * Math.PI) / 4,
              b = ((k + 1) * Math.PI) / 4;
            const points = [F.P(center + side * 0.12, y + 0.25, v), p(a), p(b)];
            tri(out, 'metal', ...(side > 0 ? points : points.slice().reverse()), iron);
          }
        }
      }
      const rows = [
        [-2.82, 0.23, 0.71],
        [-2.56, 0.27, 0.74],
        [-1.78, 0.19, 0.91],
        [-1.1, 0.13, 1.09],
        [-0.96, 0.17, 1.12],
      ];
      const sides = [0, 6, 8, 10][level];
      const p = ([d, r, h], i) =>
        F.P(
          u + r * Math.cos((i * 2 * Math.PI) / sides),
          y + h + r * Math.sin((i * 2 * Math.PI) / sides),
          d,
        );
      for (let k = 0; k < rows.length - 1; k++)
        for (let i = 0; i < sides; i++)
          quad4(
            out,
            'metal',
            p(rows[k], i),
            p(rows[k], i + 1),
            p(rows[k + 1], i + 1),
            p(rows[k + 1], i),
            iron,
          );
      for (let i = 0; i < sides; i++)
        tri(out, 'metal', F.P(u, y + 1.12, -0.959), p(rows.at(-1), i), p(rows.at(-1), i + 1), iron);
    }
  }
}

function build(out, level) {
  perimeter(out, level);
  courtyard(out, level);
  approachSteps(out, level);
  bridge(out, level);
  entryPassage(out);
  guardPlatform(out, level);
  visitorDisplays(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -6, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -6, maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { grade: -6 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -6 });
export const buildMaster = buildCloseup;
