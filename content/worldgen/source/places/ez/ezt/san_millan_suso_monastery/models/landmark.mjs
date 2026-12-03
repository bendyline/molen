import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  ashlar: { slot: 'wall', graph: 'stone_ashlar', roughness: 0.96 },
  rubble: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.98 },
  trim: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.94 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.93 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
};

const ashlar = rgb('cdc0ad');
const rubble = rgb('c2af95');
const rockSide = rgb('ab9178');
const sandstone = rgb('c4b299');
const plaster = rgb('dfcbb9');
const roofClay = rgb('ad7b61');
const weatheredClay = rgb('9d826c');
const shadow = rgb('503d31');
const door = rgb('50483e');
const iron = rgb('4d514c');
const { east, south } = site.frame;
const { spacing, center, values } = site.gradeGrid;

const P = (u, y, v) => [u * east[0] + v * south[0], y, u * east[1] + v * south[1]];
const XZ = (p) => [p[0] * east[0] + p[1] * south[0], p[0] * east[1] + p[1] * south[1]];
const UV = ([x, , z]) => [x * east[0] + z * east[1], x * south[0] + z * south[1]];
const tint = (c, f) => c.map((v) => v * f);
const plane = (a, b) => wallFace(XZ(a), XZ(b));

function stockGrade(u, v) {
  const a = u / spacing + center,
    b = v / spacing + center;
  const i = Math.floor(a),
    j = Math.floor(b),
    x = a - i,
    z = b - j;
  return (
    (values[j][i] * (1 - x) + values[j][i + 1] * x) * (1 - z) +
    (values[j + 1][i] * (1 - x) + values[j + 1][i + 1] * x) * z
  );
}

function splitRing(ring, axis, limit, greater) {
  const inside = (p) => (greater ? p[axis] >= limit : p[axis] <= limit);
  const output = [];
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length];
    if (inside(a)) output.push(a);
    if (inside(a) !== inside(b)) {
      const f = (limit - a[axis]) / (b[axis] - a[axis]);
      output.push(a.map((v, k) => v + (b[k] - v) * f));
    }
  }
  return output;
}

const outline = site.localOutline;
const porch = splitRing(outline, 1, 3.18, true);
const church = splitRing(outline, 1, 3.18, false);
const westNave = splitRing(church, 0, 0.55, false);
const eastChapel = splitRing(church, 0, 0.55, true);

function strip(out, slot, F, a, b, bottom, top, color, depth = 0) {
  if (b - a < 0.00003 || top - bottom < 0.00003) return;
  quad4(
    out,
    slot,
    F.P(a, bottom, depth),
    F.P(b, bottom, depth),
    F.P(b, top, depth),
    F.P(a, top, depth),
    color,
  );
}

function panel(out, slot, F, a, b, bottomA, bottomB, top, color, depth = 0) {
  if (b - a < 0.00003) return;
  quad4(
    out,
    slot,
    F.P(a, bottomA, depth),
    F.P(b, bottomB, depth),
    F.P(b, top, depth),
    F.P(a, top, depth),
    color,
  );
}

function gradeFoot(out, F, up, level) {
  const steps = Math.ceil(F.length / (level === 0 ? 7 : 2.3));
  for (let i = 0; i < steps; i++) {
    const a = (F.length * i) / steps,
      b = (F.length * (i + 1)) / steps;
    const g0 = stockGrade(...UV(F.P(a, 0))) - 0.39;
    const g1 = stockGrade(...UV(F.P(b, 0))) - 0.39;
    panel(
      out,
      'rubble',
      F,
      a,
      b,
      Math.min(g0, up - 0.035),
      Math.min(g1, up - 0.035),
      up,
      tint(rubble, 1.01 - (i % 4) * 0.022),
    );
  }
}

function archOpening(out, F, x, sill, width, spring, wallTop, level, kind, finish) {
  const half = width / 2;
  const steps = level === 0 ? 4 : level === 1 ? 7 : 11;
  const arc = roundArch(half, steps);
  const stone = finish === 'rubble' ? rubble : ashlar;
  const depth = kind === 'yard' ? 1.37 : kind === 'door' ? 0.66 : 0.37;
  for (let i = 0; i < arc.length - 1; i++) {
    const [a, h0] = arc[i],
      [b, h1] = arc[i + 1];
    const e0 = Math.max(sill, spring + h0),
      e1 = Math.max(sill, spring + h1);
    assertArch(e0, e1, wallTop);
    quad4(
      out,
      finish,
      F.P(x + a, e0),
      F.P(x + b, e1),
      F.P(x + b, wallTop),
      F.P(x + a, wallTop),
      stone,
    );
    quad4(
      out,
      'trim',
      F.P(x + b, e1),
      F.P(x + a, e0),
      F.P(x + a, e0, -depth),
      F.P(x + b, e1, -depth),
      tint(sandstone, 0.86),
    );
    tri(
      out,
      kind === 'door' ? 'wood' : 'metal',
      F.P(x, spring, -depth + 0.013),
      F.P(x + b, e1, -depth + 0.013),
      F.P(x + a, e0, -depth + 0.013),
      kind === 'door' ? door : shadow,
    );
    if (level > 1) {
      const angle0 = (1 - i / steps) * Math.PI,
        angle1 = (1 - (i + 1) / steps) * Math.PI;
      const radius = half + (kind === 'door' ? 0.26 : 0.14);
      quad4(
        out,
        'trim',
        F.P(x + a, e0, 0.032),
        F.P(x + b, e1, 0.032),
        F.P(x + radius * Math.cos(angle1), spring + radius * Math.sin(angle1), 0.038),
        F.P(x + radius * Math.cos(angle0), spring + radius * Math.sin(angle0), 0.038),
        tint(sandstone, i % 3 === 0 ? 0.94 : 1.01),
      );
    }
  }
  strip(
    out,
    kind === 'door' ? 'wood' : 'metal',
    F,
    x - half,
    x + half,
    sill,
    spring + 0.002,
    kind === 'door' ? door : shadow,
    -depth + 0.013,
  );
  quad4(
    out,
    'trim',
    F.P(x - half, sill),
    F.P(x - half, sill, -depth),
    F.P(x - half, spring, -depth),
    F.P(x - half, spring),
    sandstone,
  );
  quad4(
    out,
    'trim',
    F.P(x + half, spring),
    F.P(x + half, spring, -depth),
    F.P(x + half, sill, -depth),
    F.P(x + half, sill),
    sandstone,
  );
  quad4(
    out,
    'trim',
    F.P(x - half, sill, -depth),
    F.P(x - half, sill, 0.018),
    F.P(x + half, sill, 0.018),
    F.P(x + half, sill, -depth),
    sandstone,
  );
  if (kind !== 'door' || level < 2) return;
  for (const frac of [0.24, 0.43, 0.56, 0.76]) {
    const u = x + (frac - 0.5) * width;
    strip(
      out,
      'wood',
      F,
      u - 0.015,
      u + 0.015,
      sill + 0.035,
      spring - 0.024,
      tint(door, 1.26),
      -depth + 0.031,
    );
  }
  fbox(
    out,
    'metal',
    F,
    x + 0.1,
    x + 0.21,
    sill + 0.93,
    sill + 1.02,
    -depth + 0.03,
    -depth + 0.071,
    iron,
  );
}

function assertArch(a, b, top) {
  if (Math.max(a, b) >= top) throw new Error('Suso arch reaches its eave');
}

function facadeWindows(out, F, top, level, uMid) {
  const count = F.length > 6 ? 2 : 1;
  const y = uMid > 7 ? -0.18 : 1.44;
  for (let i = 0; i < count; i++) {
    const x = F.length * (count === 2 ? 0.28 + i * 0.44 : 0.51);
    strip(out, 'metal', F, x - 0.38, x + 0.38, y, y + 1.12, shadow, 0.03);
    if (!level) continue;
    fbox(out, 'trim', F, x - 0.5, x + 0.5, y - 0.087, y + 0.051, 0.001, 0.19, sandstone);
    if (level < 2) continue;
    for (const side of [-1, 1])
      fbox(
        out,
        'trim',
        F,
        x + side * 0.415 - 0.055,
        x + side * 0.415 + 0.055,
        y + 0.01,
        y + 1.15,
        0.003,
        0.112,
        sandstone,
      );
    fbox(out, 'trim', F, x - 0.48, x + 0.48, y + 1.1, y + 1.22, 0.013, 0.127, sandstone);
    for (const a of [-0.15, 0.12])
      strip(
        out,
        'metal',
        F,
        x + a - 0.015,
        x + a + 0.015,
        y + 0.03,
        Math.min(top - 0.03, y + 1.1),
        tint(iron, 1.28),
        0.043,
      );
  }
}

function gallery(out, F, top, level) {
  const count = 8,
    edge = Math.min(2.76, F.length * 0.12);
  const step = (F.length - edge * 2) / count;
  const sill = -0.43,
    spring = 0.77,
    width = step * 0.58;
  gradeFoot(out, F, sill, level);
  if (level === 0) {
    strip(out, 'ashlar', F, 0, F.length, sill, top, ashlar);
    for (let i = 0; i < count; i++) {
      const x = edge + (i + 0.5) * step;
      strip(
        out,
        'metal',
        F,
        x - width / 2,
        x + width / 2,
        sill + 0.02,
        spring + 0.21,
        shadow,
        0.022,
      );
    }
    return;
  }
  const cuts = Array.from({ length: count }, (_, i) => edge + (i + 0.5) * step);
  const spans = [0, ...cuts.flatMap((x) => [x - width / 2, x + width / 2]), F.length];
  for (let i = 0; i < spans.length - 1; i += 2)
    strip(out, 'ashlar', F, spans[i], spans[i + 1], sill, top, ashlar);
  for (const x of cuts) archOpening(out, F, x, sill, width, spring, top, level, 'yard', 'ashlar');
}

function portal(out, F, top, level) {
  const x = F.length * 0.54,
    sill = site.doorFloor,
    width = 1.85,
    spring = sill + 2.04;
  const a = x - width / 2,
    b = x + width / 2;
  gradeFoot(out, F, sill, level);
  strip(out, 'rubble', F, 0, a, sill, top, rubble);
  strip(out, 'rubble', F, b, F.length, sill, top, rubble);
  archOpening(out, F, x, sill, width, spring, top, level, 'door', 'rubble');
  fbox(out, 'trim', F, x - 0.99, x + 0.99, sill - 0.11, sill + 0.045, -0.61, 0.24, sandstone);
  if (level > 1)
    for (const side of [-1, 1])
      fbox(
        out,
        'trim',
        F,
        x + side * (width / 2 + 0.12) - 0.14,
        x + side * (width / 2 + 0.12) + 0.14,
        sill,
        spring,
        0.02,
        0.13,
        sandstone,
      );
}

function blockWalls(out, plan, top, level, kind) {
  const ring = outwardRing(plan.map(XZ));
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const [u, v] = UV(F.P(F.length / 2, 0));
    const front = u > 12.9 && F.length < 19;
    const downhill = v > 9.65;
    const onRock = v < -5.52;
    if (kind === 'gallery' && downhill) {
      gallery(out, F, top, level);
      continue;
    }
    if (kind === 'gallery' && front) {
      portal(out, F, top, level);
      continue;
    }
    const bottom = -0.2;
    gradeFoot(out, F, bottom, level);
    strip(
      out,
      onRock ? 'rubble' : 'ashlar',
      F,
      0,
      F.length,
      bottom,
      top,
      onRock ? rockSide : ashlar,
    );
    if (kind === 'tower-base' && front) {
      facadeWindows(out, F, top, level, u);
      cornice(out, F, 3.98, level, 0.73);
    }
    if (level && kind === 'nave' && downhill) {
      facadeWindows(out, F, top, level, u);
    }
    if (kind !== 'gallery' || front || downhill) cornice(out, F, top - 0.15, level, 0.4);
  }
}

function cornice(out, F, top, level, depth) {
  fbox(out, 'trim', F, 0, F.length, top - 0.19, top + 0.06, -0.013, depth * 0.7, sandstone);
  fbox(
    out,
    'trim',
    F,
    0,
    F.length,
    top - 0.42,
    top - 0.24,
    -0.016,
    depth * 0.31,
    tint(sandstone, 0.94),
  );
  if (level) {
    const steps = Math.max(2, Math.round(F.length / (level === 1 ? 1.35 : 0.91)));
    for (let i = 0; i < steps; i++) {
      const x = (F.length * (i + 0.5)) / steps;
      fbox(
        out,
        'trim',
        F,
        x - 0.105,
        x + 0.105,
        top - 0.65,
        top - 0.2,
        0.008,
        depth * 0.43,
        sandstone,
      );
      if (level > 2)
        fbox(
          out,
          'trim',
          F,
          x - 0.073,
          x + 0.073,
          top - 0.76,
          top - 0.56,
          0.015,
          depth * 0.28,
          tint(sandstone, 0.91),
        );
    }
  }
}

function roofFace(out, a, b, c, d, color) {
  const [u, , v] = b.map((p, i) => p - a[i]),
    [x, , z] = c.map((p, i) => p - a[i]);
  if (Math.abs(v * x - u * z) < 0.000005) return;
  if (v * x - u * z > 0) {
    if (d) quad4(out, 'tile', a, b, c, d, color);
    else tri(out, 'tile', a, b, c, color);
  } else if (d) quad4(out, 'tile', d, c, b, a, color);
  else tri(out, 'tile', c, b, a, color);
}

function roof(out, plan, eave, ridge, color, dimensions) {
  const u = plan.map((p) => p[0]),
    v = plan.map((p) => p[1]);
  const centerU = (Math.min(...u) + Math.max(...u)) / 2,
    centerV = (Math.min(...v) + Math.max(...v)) / 2;
  const longRidge = dimensions?.ridgeScale ?? 0.63;
  const borders = plan.map(([a, b]) => [
    a + (a > centerU ? 0.3 : -0.3),
    b + (b > centerV ? 0.29 : -0.29),
  ]);
  const peak = ([a, b]) =>
    P(centerU + (a - centerU) * longRidge, ridge, centerV + (b - centerV) * 0.008);
  for (const [i, a] of borders.entries()) {
    const b = borders[(i + 1) % plan.length],
      ap = peak(plan[i]),
      bp = peak(plan[(i + 1) % plan.length]);
    const p = P(a[0], eave, a[1]),
      q = P(b[0], eave, b[1]);
    const paint = tint(color, 1 - ((i + 2) % 4) * 0.022);
    roofFace(out, p, q, bp, null, paint);
    roofFace(out, p, bp, ap, null, paint);
  }
  const crest = plan.map(peak).map(([x, , z]) => [x, z]);
  if (
    !out.addCap(
      'tile',
      'palette:#ffffff',
      crest,
      [],
      () => ridge,
      [0, 1, 0],
      (p) => p,
      color,
    )
  )
    throw new Error('Suso roof ridge cap triangulation failed');
  // Back the tiles with a continuous soffit where the roof projects beyond the masonry.
  extrude(out, 'trim', borders.map(XZ), eave - 0.14, eave, tint(sandstone, 0.91), {
    top: false,
    bottom: true,
  });
}

function ledge(out, plan) {
  const ring = outwardRing(plan.map(XZ));
  const face = ring
    .map((p, i) => wallFace(p, ring[(i + 1) % ring.length]))
    .find((F) => UV(F.P(F.length / 2, 0))[0] > 12);
  const a = face.P(0, 4.05, 0.75),
    b = face.P(face.length, 4.05, 0.75);
  const c = face.P(face.length, 4.4, -0.05),
    d = face.P(0, 4.4, -0.05);
  roofFace(out, a, b, c, d, weatheredClay);
  const [underA, underB, underC, underD] = [a, b, c, d].map(([x, y, z]) => [x, y - 0.14, z]);
  const soffit = tint(sandstone, 0.91);
  quad4(out, 'trim', underA, underB, b, a, soffit);
  quad4(out, 'trim', underB, underC, c, b, soffit);
  quad4(out, 'trim', underD, underA, a, d, soffit);
  quad4(out, 'trim', underD, underC, underB, underA, soffit);
}

function bell(out, level) {
  const u = 7.62,
    v = -1.68,
    half = 1.88;
  const plan = [
    [u - half, v - half],
    [u + half, v - half],
    [u + half, v + half],
    [u - half, v + half],
  ];
  const ring = outwardRing(plan.map(XZ));
  const bottom = 9.08,
    sill = 10.58,
    spring = 11.68,
    top = 12.85;
  for (const [i, a] of ring.entries()) {
    const b = ring[(i + 1) % ring.length],
      F = wallFace(a, b);
    const x = F.length * 0.5,
      width = 0.79;
    const arc = roundArch(width / 2, level === 0 ? 4 : 8);
    strip(out, 'plaster', F, 0, F.length, bottom, sill, plaster);
    strip(out, 'plaster', F, 0, x - width / 2, sill, top, plaster);
    strip(out, 'plaster', F, x + width / 2, F.length, sill, top, plaster);
    strip(out, 'metal', F, x - width / 2, x + width / 2, sill, spring + 0.004, shadow, -0.47);
    for (let i = 0; i < arc.length - 1; i++) {
      const [a, h] = arc[i],
        [b, k] = arc[i + 1];
      quad4(
        out,
        'plaster',
        F.P(x + a, spring + h),
        F.P(x + b, spring + k),
        F.P(x + b, top),
        F.P(x + a, top),
        plaster,
      );
      tri(
        out,
        'metal',
        F.P(x, spring, -0.47),
        F.P(x + b, spring + k, -0.47),
        F.P(x + a, spring + h, -0.47),
        shadow,
      );
      quad4(
        out,
        'trim',
        F.P(x + b, spring + k),
        F.P(x + a, spring + h),
        F.P(x + a, spring + h, -0.48),
        F.P(x + b, spring + k, -0.48),
        sandstone,
      );
    }
    quad4(
      out,
      'trim',
      F.P(x - width / 2, sill),
      F.P(x - width / 2, sill, -0.48),
      F.P(x - width / 2, spring, -0.48),
      F.P(x - width / 2, spring),
      sandstone,
    );
    quad4(
      out,
      'trim',
      F.P(x + width / 2, spring),
      F.P(x + width / 2, spring, -0.48),
      F.P(x + width / 2, sill, -0.48),
      F.P(x + width / 2, sill),
      sandstone,
    );
    quad4(
      out,
      'trim',
      F.P(x - width / 2, sill, -0.48),
      F.P(x - width / 2, sill),
      F.P(x + width / 2, sill),
      F.P(x + width / 2, sill, -0.48),
      sandstone,
    );
    cornice(out, F, top - 0.04, level, 0.38);
  }
  roof(out, plan, top + 0.03, top + 0.46, weatheredClay, { ridgeScale: 0.21 });
  const cross = plane([u - 0.73, v], [u + 0.73, v]);
  fbox(out, 'metal', cross, 0.69, 0.77, top + 0.42, top + 1.64, -0.047, 0.047, iron);
  fbox(out, 'metal', cross, 0.26, 1.2, top + 1.29, top + 1.37, -0.045, 0.045, iron);
}

function build(target, level) {
  const out = withFootprintCaps(target);
  blockWalls(out, porch, 2.43, level, 'gallery');
  blockWalls(out, westNave, 5.93, level, 'nave');
  blockWalls(out, eastChapel, 8.45, level, 'tower-base');
  roof(out, porch, 2.47, 3.66, weatheredClay);
  roof(out, westNave, 5.98, 7.97, roofClay);
  roof(out, eastChapel, 8.48, 10.1, weatheredClay);
  ledge(out, eastChapel);
  bell(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
