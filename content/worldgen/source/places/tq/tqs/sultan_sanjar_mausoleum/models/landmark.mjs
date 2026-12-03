import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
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
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.94 },
  brickTrim: { slot: 'trim', graph: 'brick_stack', roughness: 0.93 },
  stone: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.95 },
  drum: { slot: 'wall', graph: 'plaster_lime', roughness: 0.93 },
  dome: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.91 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.66, metallic: 0.14 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.48 },
};

const { axis, front, outline, shape } = site;
const { halfWidth, halfDepth, lowerHeight, terraceHeight, drumTop, domeHeight } = shape;
const P = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const xz = ([u, v]) => {
  const [x, , z] = P(u, 0, v);
  return [x, z];
};
const rect = (a, b) =>
  outwardRing(
    [
      [-a, -b],
      [a, -b],
      [a, b],
      [-a, b],
    ].map(xz),
  );
const body = rect(halfWidth, halfDepth);
const bodyWalls = body.map((a, j) => wallFace(a, body[(j + 1) % body.length]));
const tint = (c, v) => c.map((x) => Math.max(0, Math.min(1, x + v)));
const tan = rgb('d2ad77'),
  dark = rgb('a88c61'),
  pale = rgb('dfc399'),
  ochre = rgb('c3a06c');
const lime = rgb('d6b790'),
  frame = rgb('736e60'),
  glaze = rgb('626563');
const shell = (o, F, u, v, y0, y1, d0, d1, color, name = 'brick', bottom = false) =>
  fbox(o, name, F, u, v, y0, y1, d0, d1, color, { bottom });
const flat = (o, name, F, a, b, y0, y1, d, c) =>
  quad4(o, name, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), c);
const facing = (F, dir) => F.normal[0] * dir[0] + F.normal[1] * dir[1];
const face = (o, name, pts, c, reverse = false) =>
  quad4(o, name, ...(reverse ? pts.toReversed() : pts), c);

// Spandrels close the frame above a real opening, with visible masonry thickness through it.
function vault(
  o,
  F,
  {
    center,
    half,
    sill,
    spring,
    rise,
    top,
    left,
    right,
    depth,
    steps,
    round,
    slot = 'brick',
    color = tan,
    trim = false,
  },
) {
  const path = round
    ? roundArch(half, steps).map(([u, h]) => [u, (h * rise) / half])
    : pointedArch(half, rise, steps);
  const profile = [[-half, sill], ...path.map(([u, h]) => [u, spring + h]), [half, sill]];
  shell(o, F, left, center - half, sill, top, -depth, 0, color, slot);
  shell(o, F, center + half, right, sill, top, -depth, 0, color, slot);
  for (let j = 1; j < profile.length - 2; j++) {
    const [[a, ya], [b, yb]] = profile.slice(j, j + 2),
      u = center + a,
      v = center + b;
    for (const d of [0, -depth])
      face(o, slot, [F.P(u, ya, d), F.P(v, yb, d), F.P(v, top, d), F.P(u, top, d)], color, d < 0);
    face(
      o,
      slot,
      [F.P(u, ya, -depth), F.P(v, yb, -depth), F.P(v, yb, 0), F.P(u, ya, 0)],
      tint(color, -0.13),
    );
    face(
      o,
      slot,
      [F.P(u, top, 0), F.P(v, top, 0), F.P(v, top, -depth), F.P(u, top, -depth)],
      color,
    );
    if (trim) {
      const innerA = F.P(u, ya, 0.032),
        innerB = F.P(v, yb, 0.032);
      const outerA = F.P(u + a * 0.143, ya + 0.025 + (ya - spring) * 0.169, 0.032);
      const outerB = F.P(v + b * 0.143, yb + 0.025 + (yb - spring) * 0.169, 0.032);
      // Offset along the arch radius to form the voussoir band.
      face(o, 'stone', [innerA, innerB, outerB, outerA], tint(pale, ((j % 3) - 1) * 0.023));
    }
  }
}

function thinVault(
  o,
  F,
  {
    center,
    half,
    sill,
    spring,
    rise,
    top,
    left,
    right,
    depth,
    steps,
    round,
    slot = 'brick',
    color = tan,
  },
) {
  const path = round
    ? roundArch(half, steps).map(([u, h]) => [u, (h * rise) / half])
    : pointedArch(half, rise, steps);
  const profile = [[-half, sill], ...path.map(([u, h]) => [u, spring + h]), [half, sill]];
  flat(o, slot, F, left, center - half, sill, top, 0, color);
  flat(o, slot, F, center + half, right, sill, top, 0, color);
  for (let j = 0; j < profile.length - 1; j++) {
    const [[a, ya], [b, yb]] = profile.slice(j, j + 2),
      u = center + a,
      v = center + b;
    if (v - u > 0.0001)
      face(o, slot, [F.P(u, ya, 0), F.P(v, yb, 0), F.P(v, top, 0), F.P(u, top, 0)], color);
    if (depth)
      face(
        o,
        slot,
        [F.P(u, ya, -depth), F.P(v, yb, -depth), F.P(v, yb, 0), F.P(u, ya, 0)],
        tint(color, -0.12),
      );
  }
}

function portal(o, F, tier) {
  const c = F.length / 2,
    h = 1.04,
    spring = 2.12,
    rise = 1.16,
    y = 5.95;
  flat(o, 'brick', F, 0, F.length, y, lowerHeight, 0, tan);
  (tier ? vault : thinVault)(o, F, {
    center: c,
    half: h,
    sill: -0.76,
    spring,
    rise,
    top: y,
    left: 0,
    right: F.length,
    depth: tier ? 1.31 : 0.55,
    steps: tier > 1 ? 6 : tier ? 3 : 2,
    round: false,
    trim: true,
  });
  const panel = c + 2.52;
  for (const sign of [-1, 1]) {
    const u = c + sign * 1.97;
    shell(o, F, u - 0.16, u + 0.16, 0.03, 6.08, 0, 0.14, pale, 'stone');
    shell(o, F, u - 0.28, u + 0.28, -0.01, 0.4, 0.01, 0.23, ochre, 'brickTrim');
  }
  shell(o, F, c - 2.17, c + 2.17, 5.88, 6.05, 0, 0.19, pale, 'stone');
  shell(o, F, c - 2.29, c + 2.29, 6.1, 6.24, 0, 0.23, ochre, 'brickTrim');
  if (tier > 0) {
    const recess = pointedArch(1.45, 1.09, tier > 1 ? 6 : 3);
    for (let j = 0; j < recess.length - 1; j++) {
      const [[a, b], [u, v]] = recess.slice(j, j + 2);
      face(
        o,
        'brickTrim',
        [
          F.P(c + a, b + 3.77, 0.028),
          F.P(c + u, v + 3.77, 0.028),
          F.P(c + u * 1.085, v * 1.09 + 3.81, 0.028),
          F.P(c + a * 1.085, b * 1.09 + 3.81, 0.028),
        ],
        ochre,
      );
    }
    flat(o, 'brickTrim', F, c - 1.64, c + 1.64, 6.43, 6.8, 0.05, ochre);
    for (let i = 0; i < 7; i++) {
      const u = c + (i - 3) * 0.39;
      tri(
        o,
        'stone',
        F.P(u - 0.15, 6.51, 0.065),
        F.P(u + 0.15, 6.51, 0.065),
        F.P(u, 6.72, 0.065),
        tint(tan, ((i % 3) - 1) * 0.04),
      );
    }
    if (tier > 1) shell(o, F, panel - 0.16, panel + 0.16, 0.52, 1.18, 0, 0.06, ochre, 'brickTrim');
  }
}

function surveyBay(o, F, tier) {
  // The standing south elevation exposes a tall modern protective window near the west corner.
  const endpoint = F.P(0, 0),
    west = endpoint[0] * front[0] + endpoint[2] * front[1] > 0;
  const c = west ? 4.83 : F.length - 4.83,
    a = c - 1.31,
    b = c + 1.31,
    sill = 0.18,
    top = 10.55;
  flat(o, 'brick', F, 0, a, -0.76, lowerHeight, 0, tan);
  flat(o, 'brick', F, b, F.length, -0.76, lowerHeight, 0, tan);
  flat(o, 'brick', F, a, b, top, lowerHeight, 0, tan);
  flat(o, 'brick', F, a, b, -0.76, sill, 0, tan);
  shell(o, F, a - 0.11, a + 0.08, sill, top, -0.18, 0.035, dark, 'brickTrim');
  shell(o, F, b - 0.08, b + 0.11, sill, top, -0.18, 0.035, dark, 'brickTrim');
  shell(o, F, a, b, top - 0.11, top, -0.18, 0.035, dark, 'stone');
  flat(o, 'glass', F, a, b, sill, top, -0.17, glaze);
  for (const u of tier < 2 ? [a, c, b] : [a, c - 0.68, c, c + 0.68, b])
    shell(o, F, u - 0.04, u + 0.04, sill, top, -0.11, -0.05, frame, 'iron');
  for (let j = 0; j <= 7; j++) {
    const y = sill + ((top - sill) * j) / 7;
    shell(o, F, a, b, y - 0.026, y + 0.026, -0.11, -0.05, frame, 'iron');
  }
  if (tier > 1) {
    for (let j = 0; j < 7; j++) {
      const y = sill + ((top - sill) * j) / 7;
      for (const u of [a, c]) {
        const p = F.P(u + 0.035, y + 0.09, -0.085),
          q = F.P(u + 1.24, y + 1.44, -0.085),
          r = F.P(u + 1.24, y + 1.37, -0.085),
          s = F.P(u + 0.035, y + 0.015, -0.085);
        face(o, 'iron', [s, r, q, p], frame);
      }
    }
  }
}

function lowerWalls(o, tier) {
  for (const F of bodyWalls) {
    const portalSide = Math.abs(facing(F, front)) > 0.8;
    const south = facing(F, axis) < -0.8;
    if (portalSide) portal(o, F, tier);
    else if (south && tier) surveyBay(o, F, tier);
    else flat(o, 'brick', F, 0, F.length, -0.76, lowerHeight, 0, tan);
    if (tier > 1) {
      for (const u of [0.37, F.length - 0.48])
        flat(
          o,
          'brickTrim',
          F,
          u - 0.09,
          u + 0.09,
          0.48,
          lowerHeight - 0.33,
          0.02,
          tint(dark, 0.034),
        );
      for (let i = 0; i < 7; i++) {
        const u = 2.07 + ((i * 13.141) % 19.6),
          y = 1.33 + ((i * 2.716) % 9.7);
        if (portalSide && Math.abs(u - F.length / 2) < 2.65) continue;
        if (south && Math.min(u, F.length - u) < 6.4) continue;
        flat(
          o,
          'brick',
          F,
          u,
          u + 1.8 + (i % 3) * 0.38,
          y,
          y + 0.24 + (i % 2) * 0.1,
          0.012,
          tint(tan, -0.015 - (i % 4) * 0.008),
        );
      }
    }
  }
}

function gallery(o, tier) {
  const sill = lowerHeight + 0.35,
    top = terraceHeight;
  extrude(o, 'brickTrim', body, lowerHeight - 0.07, sill, tan, { topSlot: 'drum' });
  const gallery = rect(halfWidth - 0.07, halfDepth - 0.07);
  for (let i = 0; i < gallery.length; i++) {
    const F = wallFace(gallery[i], gallery[(i + 1) % gallery.length]);
    const bays = 7,
      spread = (F.length - 1.16) / bays;
    for (let j = 0; j < bays; j++) {
      const a = 0.58 + j * spread,
        b = a + spread,
        c = (a + b) / 2;
      (tier > 1 ? vault : thinVault)(o, F, {
        center: c,
        half: spread * (tier ? 0.33 : 0.34),
        sill,
        spring: top - 1.8,
        rise: 1.44,
        top,
        left: a,
        right: b,
        depth: tier ? 0.64 : 0,
        steps: tier > 1 ? 5 : tier ? 3 : 2,
        round: false,
        color: tint(tan, ((j % 3) - 1) * 0.025),
        trim: tier > 0,
      });
      if (tier > 0) {
        shell(o, F, a + 0.08, a + 0.24, sill - 0.01, top + 0.03, 0, 0.14, pale, 'stone');
        shell(
          o,
          F,
          c - spread * 0.29,
          c + spread * 0.29,
          sill,
          sill + 0.28,
          0,
          0.16,
          pale,
          'stone',
        );
      }
      if (tier > 1) {
        const q = a + 0.27;
        flat(o, 'brickTrim', F, q, q + 0.48, sill - 0.14, top - 0.18, 0.018, ochre);
        shell(o, F, c - 0.63, c + 0.63, sill + 0.28, sill + 0.51, -0.12, 0.11, tan, 'brickTrim');
        for (let k = 0; k < 4; k++) {
          const u = q + 0.06 * (k % 2),
            y = sill + 0.67 + k * 0.87;
          tri(
            o,
            'stone',
            F.P(u, y, 0.031),
            F.P(u + 0.29, y, 0.031),
            F.P(u + 0.145, y + 0.22, 0.031),
            lime,
          );
        }
      }
    }
    for (const [a, b] of [
      [0, 0.58],
      [F.length - 0.58, F.length],
    ])
      if (tier) shell(o, F, a, b, sill, top, -0.64, 0, ochre, 'brickTrim');
      else flat(o, 'brickTrim', F, a, b, sill, top, 0, ochre);
    if (tier > 0) shell(o, F, 0, F.length, top - 0.07, top + 0.1, -0.65, 0.09, pale, 'stone');
  }
}

const wheel = (r, n) =>
  outwardRing(
    Array.from({ length: n }, (_, i) => {
      const t = ((i + 0.5) * 2 * Math.PI) / n;
      return xz([r * Math.cos(t), r * Math.sin(t)]);
    }),
  );
function crown(o, tier) {
  const n = [10, 18, 24, 28][tier],
    y0 = terraceHeight - 0.66;
  const base = wheel([10.67, 11.25, 11.35, 11.35][tier], n);
  extrude(o, 'brickTrim', base, y0 - 0.43, y0 + 0.22, ochre, { top: false });
  extrude(o, 'drum', wheel(9.58, n), y0, drumTop - 0.21, tint(lime, -0.12), { top: false });
  for (let i = 0; i < n; i++) {
    const F = wallFace(base[i], base[(i + 1) % n]);
    const w = F.length;
    if (tier === 0) {
      // Large piers and cap preserve the alternating sun and shadow at skyline scale.
      shell(o, F, 0, w * 0.2, y0 + 0.2, drumTop - 0.56, -0.93, 0, ochre, 'brick');
      shell(o, F, 0, w, drumTop - 0.57, drumTop, -0.78, 0.02, lime, 'drum');
      continue;
    }
    (tier > 1 ? vault : thinVault)(o, F, {
      center: w * 0.5,
      half: w * 0.338,
      sill: y0 + 0.19,
      spring: drumTop - 1.98,
      rise: Math.min(w * 0.505, 1.16),
      top: drumTop - 0.45,
      left: 0,
      right: w,
      depth: 0.9,
      steps: tier > 1 ? 6 : 4,
      round: true,
      slot: 'drum',
      color: tint(lime, ((i % 3) - 1) * 0.022),
      trim: tier > 1,
    });
    if (tier > 1) {
      shell(o, F, w * 0.08, w * 0.142, y0 + 0.3, drumTop - 0.71, 0.012, 0.081, pale, 'stone');
      shell(o, F, w * 0.872, w * 0.935, y0 + 0.3, drumTop - 0.71, 0.012, 0.081, pale, 'stone');
    }
    const headY = drumTop + 0.02;
    (tier > 1 ? vault : thinVault)(o, F, {
      center: w * 0.5,
      half: w * 0.26,
      sill: drumTop - 0.45,
      spring: drumTop - 0.25,
      rise: 0.2,
      top: headY,
      left: 0,
      right: w,
      depth: tier > 1 ? 0.69 : 0,
      steps: tier > 1 ? 6 : 3,
      round: true,
      slot: 'drum',
      color: ochre,
      trim: false,
    });
  }
  const ringCount = [8, 10, 16, 24][tier];
  const rings = Array.from({ length: ringCount }, (_, i) => {
    const q = i / ringCount,
      t = q * (Math.PI / 2);
    const r = 11.34 * Math.cos(t) * (1 - 0.039 * Math.sin(t));
    const y = drumTop - 0.01 + (domeHeight - drumTop) * Math.sin(t);
    return { r, y, points: wheel(r, n).map(([x, z]) => [x, y, z]) };
  });
  for (let j = 0; j < rings.length - 1; j++) {
    const low = rings[j].points,
      high = rings[j + 1].points;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        shade = ((j % 5) - 2) * 0.006 + ((i % 4) - 1) * 0.005;
      face(o, 'dome', [low[i], low[k], high[k], high[i]], tint(pale, shade));
    }
  }
  const cap = rings.at(-1).points;
  for (let i = 0; i < n; i++) tri(o, 'dome', cap[i], cap[(i + 1) % n], P(0, domeHeight, 0), pale);
}

function geometry(sink, tier) {
  const out = withFootprintCaps(sink);
  const plinth = outwardRing(outline);
  extrude(out, 'stone', plinth, -0.95, -0.06, ochre, { top: false });
  if (tier > 0)
    extrude(out, 'brickTrim', rect(halfWidth + 0.11, halfDepth + 0.11), -0.12, 0.08, tan, {
      top: false,
    });
  lowerWalls(out, tier);
  gallery(out, tier);
  crown(out, tier);
}

export const buildSkyline = (out) => geometry(out, 0);
export const buildDistrict = (out) => geometry(out, 1);
export const buildStreet = (out) => geometry(out, 2);
export const buildCloseup = (out) => geometry(out, 3);
export const buildMaster = buildCloseup;
