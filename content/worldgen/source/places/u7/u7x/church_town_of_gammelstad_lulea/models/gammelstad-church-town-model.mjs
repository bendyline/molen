import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_drywall', roughness: 0.98 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  foundation: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.99 },
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.95 },
  wood: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  trim: { slot: 'wall', graph: 'wood_vertical', roughness: 0.93 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.93 },
  metal: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.88 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};

const C = {
  stone: rgb('a99d8e'),
  mortar: rgb('a39d8b'),
  brick: rgb('9a6b58'),
  white: rgb('dfdacf'),
  ochre: rgb('bd9b6f'),
  cream: rgb('d4ba8c'),
  dark: rgb('514a41'),
  glass: rgb('536069'),
  slate: rgb('56585b'),
  gold: rgb('b99958'),
  cottages: ['9d4e44', 'a95446', '985146', 'a85042', 'a55a48', 'ad5948', '994e3f'].map(rgb),
  roofs: ['656568', '77716b', '5f6366', '696a68', '756c63', '686a6a'].map(rgb),
};
const F = facade(site.origin, site.axis);
const xz = ([x, , z]) => [x, z];
const point = (u, v) => xz(F.P(u, 0, v));
const ring = (frame, w, d) =>
  [
    [-w, d],
    [w, d],
    [w, -d],
    [-w, -d],
  ].map(([u, v]) => xz(frame.P(u, 0, v)));
const faces = (outline) =>
  outwardRing(outline).map((a, i, p) => wallFace(a, p[(i + 1) % p.length]));
const rect = (out, slot, F, [a, b, c, d], y, Y, color, options) =>
  fbox(out, slot, F, a, b, y, Y, c, d, color, options);
const roundBase = (out, slot, face, u, y, r, n, c) => {
  const points = Array.from({ length: n }, (_, i) => {
    const angle = (i * 2 * Math.PI) / n;
    return face.P(u + r * Math.cos(angle), y + r * Math.sin(angle), 0.032);
  });
  fan(out, slot, points, c);
};

function nave(out, level) {
  const mesh = withFootprintCaps(out);
  const { grade, foundation, church } = site;
  const main = [
    church[4],
    church[5],
    church[6],
    church[11],
    church[12],
    church[13],
    church[1],
    church[2],
  ];
  const north = [church[6], church[8], church[9], church[10]],
    south = [church[13], church[14], church[0], church[1]];
  extrude(mesh, 'foundation', church, foundation, grade + 0.38, C.mortar);
  extrude(mesh, 'stone', main, grade + 0.34, grade + 8.52, C.stone);
  extrude(mesh, 'stone', north, grade + 0.34, grade + 5.12, C.stone);
  extrude(mesh, 'stone', south, grade + 0.34, grade + 5.59, C.stone);
  gableRoof(
    out,
    'slate',
    point(-0.75, 8.79),
    point(46.81, 8.79),
    17.57,
    grade + 8.48,
    grade + 18.12,
    C.slate,
    { overhang: 0.32, endSlot: 'brick', endColor: C.brick },
  );
  gableRoof(
    out,
    'slate',
    point(36.71, 0.06),
    point(36.71, -6.77),
    9.53,
    grade + 5.1,
    grade + 9.28,
    C.slate,
    { overhang: 0.15, endSlot: 'brick', endColor: C.brick },
  );
  gableRoof(
    out,
    'slate',
    point(10.91, 17.44),
    point(10.91, 25.76),
    9.04,
    grade + 5.57,
    grade + 10.02,
    C.slate,
    { overhang: 0.16, endSlot: 'brick', endColor: C.brick },
  );
  if (level === 0) return;
  const ledge = wallFace(church[13], church[12]),
    northFace = wallFace(church[6], church[5]);
  const west = wallFace(church[4], church[2]),
    east = wallFace(church[12], church[11]);
  const glazed = (face, u, y, w, h) => {
    if (level === 1) {
      const low = grade + y,
        r = w * 0.5,
        spring = low + h - r;
      const arch = roundArch(r, 4)
        .reverse()
        .map(([x, z]) => face.P(u + x, spring + z, 0.03));
      fan(out, 'glass', [face.P(u - r, low, 0.03), face.P(u + r, low, 0.03), ...arch], C.glass);
      return;
    }
    opening(out, face, u, grade + y, w, h, {
      head: 'round',
      glassSlot: 'glass',
      glass: C.glass,
      frameSlot: 'plaster',
      frame: C.mortar,
      frameWidth: 0.16,
      frameDepth: 0.073,
      mullions: 2,
      transoms: 3,
      sill: true,
    });
  };
  for (const fraction of [0.19, 0.47, 0.75])
    glazed(ledge, ledge.length * fraction, 1.47, 1.61, 4.55);
  for (const fraction of [0.31, 0.59, 0.86])
    glazed(northFace, northFace.length * fraction, 1.76, 1.54, 4.48);
  for (const face of [west, east]) glazed(face, face.length * 0.54, 2.4, 2.27, 4.71);
  const porch = wallFace(church[0], church[14]),
    chapel = wallFace(church[9], church[8]);
  const center = porch.length * 0.5;
  if (level === 1) {
    glazed(porch, center, 0.27, 1.63, 3.79);
    glazed(chapel, chapel.length * 0.55, 1.47, 1.25, 2.15);
    return;
  }
  opening(out, porch, center, 0.27 + grade, 1.63, 3.79, {
    head: 'round',
    glassSlot: 'trim',
    glass: C.dark,
    frameSlot: 'plaster',
    frame: C.mortar,
    frameWidth: 0.16,
    frameDepth: 0.074,
    sill: false,
  });
  glazed(chapel, chapel.length * 0.55, 1.47, 1.25, 2.15);
  fbox(
    out,
    'trim',
    porch,
    center - 0.07,
    center + 0.07,
    grade + 7.16,
    grade + 8.44,
    0.0,
    0.047,
    C.cream,
  );
  fbox(
    out,
    'trim',
    porch,
    center - 0.45,
    center + 0.45,
    grade + 7.89,
    grade + 8.04,
    0.0,
    0.047,
    C.cream,
  );
}

function archStory(out, frame, width, depth, floor, top, trim, level) {
  const rims = faces(ring(frame, width, depth)),
    peak = top - 0.46;
  const radius = Math.min(width * 0.26, 1.07),
    spring = peak - radius;
  for (const f of rims) {
    const center = f.length * 0.5,
      A = center - radius,
      B = center + radius;
    fbox(out, 'plaster', f, 0, A, floor, top, -0.37, 0, trim);
    fbox(out, 'plaster', f, B, f.length, floor, top, -0.37, 0, trim);
    const arch = roundArch(radius, level >= 2 ? 10 : 3).map(([u, y]) => [u + center, y + spring]);
    for (let i = 1; i < arch.length; i++) {
      const [a, y] = arch[i - 1],
        [b, Y] = arch[i];
      quad4(out, 'plaster', f.P(a, y), f.P(b, Y), f.P(b, top), f.P(a, top), trim);
      quad4(
        out,
        'plaster',
        f.P(b, Y, -0.37),
        f.P(a, y, -0.37),
        f.P(a, top, -0.37),
        f.P(b, top, -0.37),
        trim,
      );
      quad4(out, 'plaster', f.P(b, Y), f.P(a, y), f.P(a, y, -0.37), f.P(b, Y, -0.37), trim);
    }
  }
}

function belfry(out, level) {
  const { tower, towerGrade: g } = site;
  const mesh = withFootprintCaps(out);
  const origin = point(-14.65, 9.48),
    tf = facade(origin, site.axis);
  const base = g + 12.62;
  extrude(mesh, 'plaster', tower, site.towerFoundation, base, C.white);
  if (level === 0) rect(out, 'plaster', tf, [-5.43, 5.43, -5.34, 5.34], base, g + 18.11, C.white);
  else archStory(out, tf, 5.43, 5.34, base, g + 18.11, C.white, level);
  rect(out, 'plaster', tf, [-5.73, 5.73, -5.66, 5.66], g + 18.1, g + 18.68, C.white);
  rect(out, 'plaster', tf, [-4.88, 4.88, -4.78, 4.78], g + 18.64, g + 21.46, C.ochre);
  rect(out, 'plaster', tf, [-5.13, 5.13, -5.01, 5.01], g + 21.36, g + 21.83, C.cream);
  if (level === 0) rect(out, 'plaster', tf, [-3.01, 3.01, -3, 3], g + 21.72, g + 25.02, C.ochre);
  else archStory(out, tf, 3.01, 3, g + 21.75, g + 25.01, C.ochre, level);
  rect(out, 'metal', tf, [-3.41, 3.41, -3.37, 3.37], g + 24.94, g + 25.33, C.slate);
  lathe(
    out,
    'metal',
    origin,
    [
      [g + 25.2, 2.8, 2.8],
      [g + 26.19, 1.02, 1.02],
      [g + 26.65, 0.23, 0.23],
    ],
    level === 0 ? 8 : 12,
    C.slate,
  );
  lathe(
    out,
    'trim',
    origin,
    [
      [g + 26.62, 0.12, 0.12],
      [g + 27.02, 0.37, 0.37],
      [g + 27.4, 0.13, 0.13],
    ],
    level === 0 ? 8 : 12,
    C.gold,
  );
  rect(out, 'trim', tf, [-0.072, 0.072, -0.074, 0.074], g + 27.27, g + 28.83, C.gold, {
    bottom: true,
  });
  rect(out, 'trim', tf, [-0.53, 0.53, -0.075, 0.075], g + 28.13, g + 28.3, C.gold, {
    bottom: true,
  });
  if (level === 0) return;
  for (const f of faces(ring(tf, 4.88, 4.78))) {
    const u = f.length * 0.5,
      y = g + 20.2;
    roundBase(out, 'trim', f, u, y, 0.83, level >= 2 ? 18 : 10, C.white);
    if (level === 1) continue;
    fbox(out, 'trim', f, u - 0.036, u + 0.036, y - 0.11, y + 0.49, 0.031, 0.059, C.dark);
    fbox(out, 'trim', f, u - 0.44, u + 0.04, y - 0.028, y + 0.03, 0.034, 0.061, C.dark);
    if (level >= 2)
      for (let i = 0; i < 12; i++) {
        const angle = (i * Math.PI) / 6;
        const x = u + 0.66 * Math.cos(angle),
          Y = y + 0.66 * Math.sin(angle);
        fbox(out, 'trim', f, x - 0.038, x + 0.038, Y - 0.038, Y + 0.038, 0.032, 0.061, C.dark);
      }
  }
}

const skyline = new Set(site.skylineCottages);

function cottage(out, part, level) {
  if (level === 0 && !skyline.has(part.way)) return;
  const { length, width, grade, foundation, outline, origin, axis, eave, rise } = part;
  const frame = facade(origin, axis);
  const a = length * 0.5,
    b = width * 0.5,
    y = grade + eave,
    Y = y + rise;
  const tint = C.cottages[part.cottageColor],
    roof = C.roofs[part.roofColor];
  if (level < 2) extrude(out, 'wood', ring(frame, a, b), foundation, y, tint, { top: false });
  else {
    const mesh = withFootprintCaps(out);
    extrude(mesh, 'foundation', outline, foundation, grade + 0.19, C.mortar);
    extrude(mesh, 'wood', outline, grade + 0.19, y, tint);
  }
  const pad = level < 2 ? 0 : 0.12;
  const p = (u, h, v) => frame.P(u, h, v);
  for (const side of [-1, 1]) {
    const l = -side * (a + pad),
      r = side * (a + pad),
      d = side * (b + pad);
    quad4(out, 'metal', p(l, y, d), p(r, y, d), p(r, Y, 0), p(l, Y, 0), roof);
    tri(out, 'wood', p(side * a, y, side * b), p(side * a, y, -side * b), p(side * a, Y, 0), tint);
  }
  if (level < 2) return;
  const dir = [frame.normal, frame.along, frame.normal.map((x) => -x), frame.along.map((x) => -x)][
    part.doorFace
  ];
  const align = (f) => f.normal[0] * dir[0] + f.normal[1] * dir[1];
  const front = faces(outline).reduce((best, f) =>
    f.length >= 1.6 && align(f) * 7 + f.length * 0.3 > align(best) * 7 + best.length * 0.3
      ? f
      : best,
  );
  const door = front.length * (front.length >= 3.4 ? 0.31 : 0.5),
    windowU = front.length * 0.72;
  const u0 = door - 0.39,
    u1 = door + 0.39,
    foot = grade + 0.19,
    head = grade + Math.min(1.91, eave - 0.19);
  fbox(out, 'trim', front, u0, u1, foot, head, 0.0, 0.054, C.white);
  if (level === 3)
    fbox(out, 'trim', front, u0 + 0.07, u1 - 0.07, foot + 0.1, head - 0.09, 0.049, 0.071, C.cream);
  if (front.length >= 3.4) {
    const low = grade + 0.86,
      high = grade + Math.min(eave - 0.24, 1.77);
    if (level === 3)
      opening(out, front, windowU, low, 0.78, high - low, {
        glassSlot: 'glass',
        glass: C.glass,
        frame: C.white,
        frameSlot: 'trim',
        frameWidth: 0.082,
        frameDepth: 0.076,
        mullions: 1,
        transoms: 1,
        sill: true,
      });
    else
      fbox(out, 'glass', front, windowU - 0.36, windowU + 0.36, low, high, 0.019, 0.049, C.glass);
  }
  const X = a * (part.way % 2 === 0 ? 0.47 : -0.41);
  const m = Y - rise * 0.21;
  rect(out, 'brick', frame, [X - 0.19, X + 0.19, -0.33, 0.035], m, Y + 0.57, C.brick);
  if (level === 3)
    rect(out, 'brick', frame, [X - 0.24, X + 0.24, -0.37, 0.078], Y + 0.56, Y + 0.68, C.brick);
}

function build(out, level) {
  nave(out, level);
  belfry(out, level);
  for (const p of site.cottages) cottage(out, p, level);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
