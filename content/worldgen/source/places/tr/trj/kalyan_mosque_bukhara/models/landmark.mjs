import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  fbox,
  lathe,
  pointedArch,
  quad4,
  rgb,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.956 },
  vault: { slot: 'wall', graph: 'plaster_lime', roughness: 0.949 },
  roof: { slot: 'roof', graph: 'stone_sandstone', roughness: 0.941 },
  floor: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.947 },
  glaze: { slot: 'roof', graph: 'tile_glazed', roughness: 0.49 },
  mosaic: { slot: 'trim', graph: 'tile_mosaic', roughness: 0.67 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.927 },
};
const { axis, front, outer, inner, fitted, courtElevation: floorY } = site;
const K = (u, y, v) => [u * axis[0] + v * front[0], y, u * axis[1] + v * front[1]];
const X = ([u, v]) => [u * axis[0] + v * front[0], u * axis[1] + v * front[1]];
const F = (a, b) => wallFace(X(a), X(b));
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const rand = (n) => ((n * 71 + 13 + (n % 11) * 23) % 109) / 108;
const warm = rgb('bd9e75'),
  buff = rgb('d1b992'),
  cream = rgb('e0cfab'),
  sand = rgb('cbb693'),
  roofStone = rgb('c3b091'),
  vaultStone = rgb('c0a787'),
  umber = rgb('8b6c4f'),
  dark = rgb('937a5d'),
  blue = rgb('4b6483'),
  cyan = rgb('6c9fa2'),
  turquoise = rgb('58a8ba'),
  pearl = rgb('d2c5a9'),
  oak = rgb('865f44');
const roofY = 7.52;
const foundationY = -4.1;

function cap(out, slot, polygon, holes, y, color, up = true) {
  const author = withFootprintCaps(out);
  if (
    !author.addCap(
      slot,
      'palette:#ffffff',
      polygon.map(X),
      holes.map((r) => r.map(X)),
      () => y,
      [0, up ? 1 : -1, 0],
      (p) => p,
      color,
    )
  )
    throw new Error('Cannot triangulate the mapped mosque rings.');
}

function face(out, F, slot, u0, u1, y0, y1, d, c) {
  if (u1 - u0 > 0.004 && y1 - y0 > 0.004)
    quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), c);
}
function wall(out, f, start, end, level, color = warm) {
  face(out, f, 'brick', start, end, foundationY, floorY + 0.05, 0, mix(umber, warm, 0.35));
  face(out, f, 'brick', start, end, floorY + 0.05, roofY, 0, color);
  if (level >= 2)
    fbox(out, 'roof', f, start, end, roofY - 0.22, roofY + 0.064, -0.155, 0.045, sand);
}
function station(f, point) {
  const p = X(point);
  return f.along[0] * (p[0] - f.origin[0]) + f.along[1] * (p[1] - f.origin[1]);
}

function archCurve(half, rise, steps) {
  const pointedRise = Math.max(half * 1.075, rise);
  return pointedArch(half, pointedRise, steps).map(([x, y]) => [x, (y * rise) / pointedRise]);
}

function arch(
  out,
  f,
  {
    start,
    end,
    bottom,
    spring,
    half,
    rise,
    top,
    center,
    depth,
    steps,
    through,
    faceSlot = 'brick',
    tone = buff,
    trim = 0,
    back = dark,
    faceDepth = 0,
  },
) {
  const points = archCurve(half, rise, steps).map(([x, y]) => [x + center, y + spring]);
  const left = center - half,
    right = center + half,
    d = faceDepth,
    inner = d - depth;
  face(out, f, faceSlot, start, left, bottom, top, d, tone);
  face(out, f, faceSlot, right, end, bottom, top, d, tone);
  for (let j = 1; j < points.length; j++) {
    const [x, y] = points[j - 1],
      [u, v] = points[j];
    quad4(out, faceSlot, f.P(x, y, d), f.P(u, v, d), f.P(u, top, d), f.P(x, top, d), tone);
    if (depth > 0)
      quad4(
        out,
        'vault',
        f.P(u, v, d),
        f.P(x, y, d),
        f.P(x, y, inner),
        f.P(u, v, inner),
        vaultStone,
      );
    if (trim > 0) {
      const s = trim / Math.hypot(u - x, v - y),
        dx = (y - v) * s,
        dy = (u - x) * s;
      quad4(
        out,
        'mosaic',
        f.P(x, y, d + 0.019),
        f.P(u, v, d + 0.019),
        f.P(u + dx, v + dy, d + 0.019),
        f.P(x + dx, y + dy, d + 0.019),
        j % 2 === 0 ? blue : mix(blue, cyan, 0.28),
      );
    }
  }
  if (depth > 0) {
    quad4(
      out,
      'brick',
      f.P(left, bottom, d),
      f.P(left, bottom, inner),
      f.P(left, spring, inner),
      f.P(left, spring, d),
      buff,
    );
    quad4(
      out,
      'brick',
      f.P(right, bottom, inner),
      f.P(right, bottom, d),
      f.P(right, spring, d),
      f.P(right, spring, inner),
      buff,
    );
  }
  if (!through) face(out, f, 'vault', left - 0.013, right + 0.013, bottom - 0.05, top, inner, back);
  if (trim > 0) {
    face(out, f, 'mosaic', left - trim, left, bottom, spring, d + 0.019, blue);
    face(out, f, 'mosaic', right, right + trim, bottom, spring, d + 0.019, blue);
  }
}

function ornament(out, f, u0, u1, y0, y1, level, large) {
  const d = 0.069;
  face(out, f, 'mosaic', u0, u1, y0, y1, d, mix(blue, cyan, 0.14));
  if (level === 0) return;
  const t = large ? 0.125 : 0.083;
  face(out, f, 'mosaic', u0 + 0.06, u0 + 0.06 + t, y0 + 0.05, y1 - 0.05, d + 0.01, pearl);
  face(out, f, 'mosaic', u1 - 0.06 - t, u1 - 0.06, y0 + 0.05, y1 - 0.05, d + 0.01, pearl);
  face(out, f, 'mosaic', u0 + 0.06, u1 - 0.06, y0 + 0.05, y0 + 0.05 + t, d + 0.012, pearl);
  face(out, f, 'mosaic', u0 + 0.06, u1 - 0.06, y1 - 0.05 - t, y1 - 0.05, d + 0.012, pearl);
  if (level < 2) return;
  const w = u1 - u0,
    h = y1 - y0,
    vertical = h > w;
  const spacing = large ? 0.73 : 0.55,
    length = vertical ? h : w;
  const count = Math.max(1, Math.floor((length - 0.39) / spacing));
  for (let i = 0; i < count; i++) {
    const u = vertical ? (u0 + u1) * 0.5 : lerp(u0 + 0.2, u1 - 0.2, (i + 0.5) / count);
    const y = vertical ? lerp(y0 + 0.2, y1 - 0.2, (i + 0.5) / count) : (y0 + y1) * 0.5;
    const x = Math.min(w * 0.25, spacing * 0.31),
      z = Math.min(h * 0.25, spacing * 0.35);
    quad4(
      out,
      'mosaic',
      f.P(u - x, y, d + 0.022),
      f.P(u, y - z, d + 0.022),
      f.P(u + x, y, d + 0.022),
      f.P(u, y + z, d + 0.022),
      i % 2 ? pearl : cyan,
    );
  }
}

function iwan(out, f, c, half, peak, depth, through, level) {
  const a = c - half,
    b = c + half,
    aperture = half * 0.65,
    spring = floorY + (peak - floorY) * 0.49,
    rise = (peak - floorY) * 0.26;
  arch(out, f, {
    start: a,
    end: b,
    center: c,
    bottom: floorY,
    spring,
    half: aperture,
    rise,
    top: peak,
    depth: level === 0 && through ? 0 : depth,
    steps: [1, 2, 5, 7][level],
    through,
    faceSlot: 'brick',
    tone: buff,
    trim: level > 0.5 ? 0.21 : 0,
    back: mix(vaultStone, dark, 0.43),
  });
  fbox(out, 'roof', f, a - 0.06, b + 0.06, peak - 0.149, peak + 0.13, -depth, 0.053, sand);
  for (const u of level === 0 ? [] : [a, b - 0.48]) {
    fbox(out, 'brick', f, u, u + 0.48, floorY, peak, -depth, 0.041, warm);
  }
  quad4(
    out,
    'brick',
    f.P(b, roofY - 0.065, -depth),
    f.P(a, roofY - 0.065, -depth),
    f.P(a, peak, -depth),
    f.P(b, peak, -depth),
    warm,
  );
  const outerInset = half * 0.13,
    innerInset = half * 0.295;
  for (const [x, z] of [
    [a + outerInset, a + innerInset],
    [b - innerInset, b - outerInset],
  ])
    ornament(out, f, x, z, floorY + 0.38, peak - 2.16, level, true);
  ornament(out, f, a + outerInset, b - outerInset, peak - 1.95, peak - 0.49, level, true);
  if (level > 1) {
    const p = floorY + 0.26;
    face(out, f, 'mosaic', a + 0.43, c - aperture - 0.28, p, p + 0.23, 0.034, blue);
    face(out, f, 'mosaic', c + aperture + 0.28, b - 0.43, p, p + 0.23, 0.034, blue);
  }
  if (!through && level > 0) {
    const d = -depth + 0.047;
    const doorHalf = Math.min(1.46, aperture * 0.45);
    const door = archCurve(doorHalf, 1.25, [1, 2, 4, 6][level]).map(([u, y]) => [
      c + u,
      floorY + 2.61 + y,
    ]);
    face(out, f, 'wood', c - doorHalf, c + doorHalf, floorY, floorY + 2.611, d, oak);
    for (let j = 1; j < door.length; j++)
      tri(
        out,
        'wood',
        f.P(c, floorY + 2.61, d + 0.002),
        f.P(...door[j], d + 0.002),
        f.P(...door[j - 1], d + 0.002),
        oak,
      );
  }
}

function gallery(out, f, a, b, level, highSide) {
  const count = Math.max(1, Math.round((b - a) / (level === 0 ? 8.75 : level === 1 ? 4.56 : 4.26))),
    w = (b - a) / count;
  for (let i = 0; i < count; i++) {
    const u = a + i * w,
      c = u + w * 0.5;
    const tone = mix(buff, cream, 0.13 + rand(i + (highSide ? 11 : 0)) * 0.27);
    arch(out, f, {
      start: u,
      end: u + w,
      center: c,
      bottom: floorY,
      spring: 4.01,
      half: w * 0.37,
      rise: 1.82,
      top: roofY,
      depth: level === 0 ? 0 : 3.5,
      steps: [1, 1, 3, 4][level],
      through: level === 0,
      tone,
      trim: level > 1 ? 0.12 : 0,
      back: mix(dark, vaultStone, 0.13 + rand(i + 7) * 0.19),
    });
    if (level >= 2) {
      const edge = u + 0.045;
      fbox(
        out,
        'brick',
        f,
        edge,
        Math.min(edge + 0.37, u + w),
        floorY,
        floorY + 0.24,
        -0.23,
        0.111,
        sand,
      );
      face(
        out,
        f,
        'mosaic',
        u + w * 0.21,
        u + w * 0.79,
        6.62,
        6.9,
        0.029,
        i % 2 === 0 ? mix(blue, pearl, 0.42) : pearl,
      );
    }
  }
}

function eastPassage(out, f, center, level) {
  const d0 = -3.18,
    d1 = -24.84,
    spring = floorY + 3.48,
    half = 3.32,
    rise = 1.84;
  const profile = archCurve(half, rise, [1, 1, 2, 5][level]);
  const path = (profile, d, c) => profile.map(([u, y]) => f.P(c + u, spring + y, d));
  const front = path(profile, d0, center),
    back = path(profile, d1, center + 1.17);
  for (let j = 1; j < front.length; j++)
    quad4(out, 'vault', front[j], front[j - 1], back[j - 1], back[j], vaultStone);
  quad4(
    out,
    'brick',
    f.P(center - half, floorY, d0),
    f.P(center + 1.17 - half, floorY, d1),
    back[0],
    front[0],
    buff,
  );
  quad4(
    out,
    'brick',
    f.P(center + 1.17 + half, floorY, d1),
    f.P(center + half, floorY, d0),
    front.at(-1),
    back.at(-1),
    buff,
  );
  arch(out, f, {
    start: center - 5.53,
    end: center + 5.53,
    center,
    bottom: floorY,
    spring,
    half,
    rise,
    top: 17.81,
    depth: 0.19,
    steps: [1, 1, 2, 5][level],
    through: true,
    faceDepth: d0,
    trim: level > 1 ? 0.14 : 0,
  });
}

function eastEntry(out, level, f, c) {
  const mainHalf = 8.5;
  wall(out, f, 0, c - mainHalf, level, buff);
  wall(out, f, c + mainHalf, f.length, level, buff);
  const stepCount = level === 0 ? 2 : 5;
  for (let i = 0; i < stepCount; i++) {
    const top = (floorY * (i + 1)) / stepCount;
    const d1 = 1.42 * (1 - i / stepCount),
      d0 = i === stepCount - 1 ? -0.16 : 1.42 * (1 - (i + 1) / stepCount);
    fbox(out, 'floor', f, c - 4.22, c + 4.22, top - floorY / stepCount, top, d0, d1, sand);
  }
  face(out, f, 'brick', c - mainHalf, c + mainHalf, foundationY, floorY, 0, umber);
  iwan(out, f, c, mainHalf, 17.85, 3.3, true, level);
  eastPassage(out, f, c, level);
  // The main doors are folded back from the sightline through the east range.
  if (level > 1) {
    fbox(out, 'wood', f, c - 4.19, c - 3.84, floorY, 5.97, -2.79, -2.61, oak);
    fbox(out, 'wood', f, c + 3.84, c + 4.19, floorY, 5.97, -2.79, -2.61, oak);
  }
}

function shell(out, level) {
  for (let i = 0; i < outer.length; i++) {
    if (i >= 1 && i <= 3) continue;
    const f = F(outer[(i + 1) % outer.length], outer[i]);
    wall(out, f, 0, f.length, level, mix(warm, buff, rand(i + 9) * 0.36));
  }
  const east = F(outer[4], outer[1]),
    center = station(east, fitted.eastEntrance.local);
  eastEntry(out, level, east, center);
  cap(out, 'roof', outer, [inner], roofY, roofStone);
  cap(out, 'vault', outer, [inner], roofY - 0.035, vaultStone, false);
  cap(out, 'floor', outer, [], floorY, sand);
}

const court = [
  [inner[0], inner[1], 'northInnerIwan', 5.2, 13.84, 3.1],
  [inner[1], inner[3], 'eastInnerIwan', 6.92, 16.93, 3.5],
  [inner[3], inner[4], 'southInnerIwan', 5.1, 13.44, 3.1],
  [inner[4], inner[0], 'westInnerIwan', 7.33, 19.32, 4.15],
];
function courtyard(out, level) {
  for (const [a, b, key, half, height, depth] of court) {
    const f = F(a, b),
      center = station(f, fitted[key].local);
    const left = center - half,
      right = center + half;
    gallery(out, f, 0, left, level, key === 'northInnerIwan');
    gallery(out, f, right, f.length, level, key === 'northInnerIwan');
    iwan(out, f, center, half, height, depth, key === 'eastInnerIwan', level);
  }
}

const lightGlaze = rgb('65b7c5');
function largeDome(out, level) {
  const [u, v] = fitted.dome.local,
    c = X([u, v]),
    n = [8, 14, 24, 38][level],
    r = 6.25;
  const drums = [
    [roofY - 0.1, 6.31, 6.31],
    [11.99, 6.31, 6.31],
    [12.82, 5.44, 5.44],
    [15.54, 5.42, 5.42],
    [15.77, 5.65, 5.65],
  ];
  lathe(out, 'brick', c, level === 0 ? drums.filter((_, i) => i % 2 === 0) : drums, n, buff, {
    capTop: false,
  });
  lathe(
    out,
    'mosaic',
    c,
    [
      [14.71, 5.431, 5.431],
      [15.41, 5.432, 5.432],
    ],
    n,
    blue,
    { capTop: false },
  );
  const mainProfile = [
    [15.73, 5.64, 5.64],
    [16.72, 6.16, 6.16],
    [17.92, r, r],
    [19.27, 5.74, 5.74],
    [20.71, 4.83, 4.83],
    [22.01, 3.59, 3.59],
    [22.92, 2.21, 2.21],
    [23.53, 0.94, 0.94],
    [23.78, 0.21, 0.21],
  ];
  lathe(
    out,
    'glaze',
    c,
    level === 0
      ? mainProfile.filter((_, i) => i % 2 === 0 || i === mainProfile.length - 1)
      : mainProfile,
    n,
    turquoise,
    { capTop: false },
  );
  lathe(
    out,
    'glaze',
    c,
    [
      [23.72, 0.26, 0.26],
      [24.02, 0.22, 0.22],
      [24.33, 0.086, 0.086],
    ],
    Math.max(7, n >> 1),
    cyan,
  );
  if (level >= 2) {
    for (let i = 0; i < n; i++) {
      if (i % 2 !== 0) continue;
      const a = (2 * Math.PI * i) / n,
        b = a + 0.055;
      const p = (o, y, d) => [c[0] + d * Math.cos(o), y, c[1] + d * Math.sin(o)];
      quad4(
        out,
        'glaze',
        p(b, 17.92, r + 0.012),
        p(a, 17.92, r + 0.012),
        p(a, 19.27, 5.752),
        p(b, 19.27, 5.752),
        lightGlaze,
      );
      quad4(
        out,
        'glaze',
        p(b, 19.27, 5.752),
        p(a, 19.27, 5.752),
        p(a, 20.71, 4.841),
        p(b, 20.71, 4.841),
        lightGlaze,
      );
    }
  }
}

function pavilion(out, level) {
  const center = X(fitted.courtyardPavilion.local),
    R = 2.15,
    t = Math.PI / 8;
  const p = (i, r) => [
    center[0] + r * Math.cos(t + (Math.PI * i) / 4),
    center[1] + r * Math.sin(t + (Math.PI * i) / 4),
  ];
  lathe(
    out,
    'brick',
    center,
    [
      [floorY - 0.035, 2.81, 2.81],
      [floorY + 0.31, 2.81, 2.81],
      [floorY + 0.38, 2.56, 2.56],
      [floorY + 0.48, 2.41, 2.41],
    ],
    8,
    sand,
    { rotation: t },
  );
  if (level === 0)
    lathe(
      out,
      'brick',
      center,
      [
        [floorY + 0.48, R, R],
        [floorY + 3.08, R, R],
      ],
      8,
      buff,
      { rotation: t, capTop: false },
    );
  for (let i = 0; i < (level === 0 ? 0 : 8); i++) {
    const f = wallFace(p(i + 1, R), p(i, R));
    arch(out, f, {
      start: 0,
      end: f.length,
      center: f.length * 0.5,
      bottom: floorY + 0.48,
      spring: floorY + 1.71,
      half: f.length * 0.316,
      rise: 0.69,
      top: floorY + 3.06,
      depth: 0.37,
      steps: [1, 1, 3, 5][level],
      through: false,
      tone: buff,
      trim: level > 1 ? 0.08 : 0,
    });
  }
  lathe(
    out,
    'brick',
    center,
    [
      [floorY + 3.04, 2.15, 2.15],
      [floorY + 3.26, 2.25, 2.25],
      [floorY + 3.39, 2.225, 2.225],
    ],
    8,
    buff,
    { rotation: t, capTop: false },
  );
  lathe(
    out,
    'roof',
    center,
    [
      [floorY + 3.374, 2.225, 2.225],
      [floorY + 3.93, 1.58, 1.58],
      [floorY + 4.42, 0.76, 0.76],
      [floorY + 4.69, 0, 0],
    ],
    8,
    cream,
    { rotation: t },
  );
}

const smallCupolas = [];
function addCupola(u, v, i) {
  const [du, dv] = fitted.dome.local;
  if (Math.hypot(u - du, v - dv) < 8.2) return;
  // Keep the roof clear over each mapped iwan portal (OSM building parts).
  if (u > 37.1 && Math.abs(v - fitted.eastInnerIwan.local[1]) < 5.7) return;
  if (u < -37.1 && u > -44 && Math.abs(v - fitted.westInnerIwan.local[1]) < 6.5) return;
  if (Math.abs(u - fitted.northInnerIwan.local[0]) < 5.7 && v < -19 && v > -27.2) return;
  if (Math.abs(u - fitted.southInnerIwan.local[0]) < 5.7 && v > 17 && v < 26.7) return;
  smallCupolas.push({ u, v, i });
}
for (const side of [-1, 1]) {
  for (let row = 0; row < 4; row++) {
    const v = side * (23.85 + 4.12 * row);
    for (let j = 0; j < 28; j++)
      addCupola(-61.08 + 4.52 * j + 0.18 * (row % 2), v, j + 29 * row + 59 * side);
  }
  for (let row = 0; row < 5; row++) {
    const u = side * (42.24 + 4.48 * row);
    for (let j = 0; j < 10; j++)
      addCupola(u, -19.6 + 4.18 * j + 0.12 * (row % 2), j + 29 * row + 59 * side + 101);
  }
}
function cupolas(out, level) {
  for (const [ix, { u, v, i }] of smallCupolas.entries()) {
    if (level === 0 && ix % 10 !== 0) continue;
    const c = X([u, v]),
      r = 1.7 + rand(i + 117) * 0.291,
      rise = 1.11 + rand(i + 63) * 0.215;
    const tint = mix(roofStone, cream, 0.12 + rand(i + 93) * 0.43);
    if (level < 2) {
      spire(out, 'roof', c, r, level === 0 ? 4 : 6, roofY - 0.006, rise, tint);
      continue;
    }
    const n = level === 2 ? 7 : 12;
    lathe(
      out,
      'roof',
      c,
      [
        [roofY - 0.035, r, r],
        [roofY + rise * 0.46, r * 0.824, r * 0.824],
        [roofY + rise * 0.83, r * 0.453, r * 0.453],
        [roofY + rise, 0, 0],
      ],
      n,
      tint,
    );
  }
}

function build(out, level) {
  shell(out, level);
  courtyard(out, level);
  cupolas(out, level);
  largeDome(out, level);
  pavilion(out, level);
}
export const buildSkyline = outward((out) => build(out, 0), { grade: -2, maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { grade: -2 });
export const buildStreet = outward((out) => build(out, 2), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3), { grade: -2 });
export const buildMaster = buildCloseup;
