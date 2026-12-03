import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  gableRoof,
  lathe,
  opening,
  outwardRing,
  pointedArch,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  tuff: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.96 },
  cutstone: { slot: 'trim', graph: 'stone_ashlar', roughness: 0.93 },
  piperno: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.96 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.8, metallic: 0.09 },
  flatroof: { slot: 'roof', graph: 'stone_granite', roughness: 0.92 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.9 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Muted leaded window glass',
    roughness: 0.76,
  },
};

const [sunlit, old, cream, grey, bottom, roof, seam, terrace, black, stained, wood] = [
  'b8a383',
  'a39072',
  'c5b59b',
  '817c70',
  '99856b',
  '588683',
  '688d88',
  '74756a',
  '494741',
  '4c595c',
  '564437',
].map(rgb);
const { east, south } = site.axes;
const P = (x, y, z) => [east[0] * x + south[0] * z, y, east[1] * x + south[1] * z];
const Q = (x, z) => {
  const [a, , b] = P(x, 0, z);
  return [a, b];
};
const face = (a, b) => wallFace(Q(...a), Q(...b));
const shell = (o, s, f, u0, u1, y0, y1, d0, d1, c) =>
  fbox(o, s, f, u0, u1, y0, y1, d0, d1, c, { bottom: true });
const polygon = (o, s, r, y0, y1, c) =>
  extrude(withFootprintCaps(o), s, outwardRing(r.map((v) => Q(...v))), y0, y1, c, { bottom: true });
const box = (o, s, w, e, n, b, y0, y1, c) =>
  polygon(
    o,
    s,
    [
      [w, n],
      [w, b],
      [e, b],
      [e, n],
    ],
    y0,
    y1,
    c,
  );

const xMin = -15.79,
  xMax = 15.86,
  front = -47.331,
  rear = 54.43;
const naveFront = -39.2,
  naveRear = 37.8,
  highSide = 36.5,
  ridge = 45.68;
const facadeFace = (z) => face([xMax, z], [xMin, z]);
const rearFace = (z) => face([xMin, z], [xMax, z]);
const meter = (f, t) => t * f.length;
export const porchOpenings = [
  { u: 5.6, r: 2.86, spring: 4.76, rise: 3.32, top: 10.45 },
  { u: 15.775, r: 4.48, spring: 7.67, rise: 6.18, top: 17.06 },
  { u: 25.91, r: 2.86, spring: 4.76, rise: 3.32, top: 10.45 },
];

function openingBand(o, f, u, y, r, level) {
  const n = [12, 18, 30, 44][level];
  const p = (i, r, d) =>
    f.P(u + r * Math.cos((i / n) * Math.PI * 2), y + r * Math.sin((i / n) * Math.PI * 2), d);
  fan(
    o,
    'glass',
    Array.from({ length: n }, (_, i) => p(i, r, 0.045)),
    stained,
  );
  if (level > 0)
    for (let i = 0; i < n; i++)
      quad4(
        o,
        'cutstone',
        p(i, r, 0.052),
        p(i, r + 0.2, 0.102),
        p(i + 1, r + 0.2, 0.102),
        p(i + 1, r, 0.052),
        cream,
      );
  return p;
}

function rose(o, f, u, y, r, level, flower = false) {
  openingBand(o, f, u, y, r, level);
  if (!flower || level < 1) return;
  const count = level === 1 ? 10 : level === 2 ? 14 : 22;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2,
      middle = r * 0.555;
    const center = [u + middle * Math.cos(a), y + middle * Math.sin(a)];
    const path = Array.from({ length: count }, (_, j) => {
      const b = (j / count) * Math.PI * 2;
      return f.P(center[0] + r * 0.376 * Math.cos(b), center[1] + r * 0.376 * Math.sin(b), 0.13);
    });
    beamPath(o, 'cutstone', path, 0.105, 0.071, cream, true);
    if (level >= 2) {
      for (let j = 0; j < 5; j++) {
        const b = a + (j / 5) * Math.PI * 2,
          n = level === 3 ? 10 : 6,
          dr = r * 0.125;
        const smaller = Array.from({ length: n }, (_, k) => {
          const c = (k / n) * Math.PI * 2;
          return f.P(
            center[0] + r * 0.205 * Math.cos(b) + dr * Math.cos(c),
            center[1] + r * 0.205 * Math.sin(b) + dr * Math.sin(c),
            0.164,
          );
        });
        beamPath(o, 'cutstone', smaller, 0.073, 0.052, cream, true);
      }
    }
  }
  if (level >= 2)
    beamPath(
      o,
      'piperno',
      Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2,
          r0 = (1.17 + (i % 3 === 0 ? 0.34 : 0)) * r;
        return f.P(u + r0 * Math.cos(a), y + r0 * Math.sin(a), 0.15);
      }),
      0.148,
      0.087,
      grey,
      true,
    );
}

function portal(o, f, u, w, y0, h, level, door = false) {
  const r = w / 2,
    rise = Math.min(r * 1.78, h * 0.58),
    spring = y0 + h - rise;
  const samples = pointedArch(r, rise, [2, 3, 6, 10][level]);
  const openingRing = [[-r, y0], [r, y0], ...samples.toReversed().map(([x, y]) => [x, spring + y])];
  const glass = door ? 'timber' : 'glass',
    tint = door ? wood : stained;
  fan(
    o,
    glass,
    openingRing.map(([x, y]) => f.P(u + x, y, 0.055)),
    tint,
  );
  if (level >= 1) {
    const frame = [[-r, y0], ...samples.map(([x, y]) => [x, spring + y]), [r, y0]];
    beamPath(
      o,
      'cutstone',
      frame.map(([x, y]) => f.P(u + x, y, 0.122)),
      0.19,
      0.24,
      cream,
    );
    if (door && level >= 2) {
      for (const s of [-1, 1])
        shell(
          o,
          'timber',
          f,
          u + s * 0.55 - 0.027,
          u + s * 0.55 + 0.027,
          y0,
          spring + rise * 0.5,
          0.093,
          0.121,
          old,
        );
      shell(o, 'piperno', f, u - r - 0.2, u + r + 0.2, y0 - 0.129, y0 + 0.03, 0.018, 0.31, grey);
    } else if (level >= 2) {
      shell(o, 'cutstone', f, u - 0.05, u + 0.05, y0, spring + rise * 0.75, 0.073, 0.162, cream);
      if (level === 3)
        for (const p of [0.24, 0.46, 0.67, 0.86]) {
          const y = y0 + (spring - y0) * p;
          shell(
            o,
            'cutstone',
            f,
            u - r + 0.04,
            u + r - 0.04,
            y - 0.034,
            y + 0.034,
            0.082,
            0.136,
            grey,
          );
        }
    }
  }
}

function triangleLight(o, f, u, y, r, level) {
  const pts = [
    [0, r * 1.16],
    [-0.6 * r, 0.55 * r],
    [-0.96 * r, -0.24 * r],
    [-0.7 * r, -0.46 * r],
    [0.7 * r, -0.46 * r],
    [0.96 * r, -0.24 * r],
    [0.6 * r, 0.55 * r],
  ];
  fan(
    o,
    'glass',
    pts.map(([x, h]) => f.P(u + x, y + h, 0.038)),
    stained,
  );
  if (level > 0)
    beamPath(
      o,
      'cutstone',
      pts.map(([x, h]) => f.P(u + x, y + h, 0.1)),
      0.21,
      0.19,
      cream,
      true,
    );
  if (level >= 2)
    for (const [x, h] of pts.filter((_, i) => i % 2 === 0))
      beam(o, 'cutstone', f.P(u, y, 0.128), f.P(u + x, y + h, 0.128), 0.083, 0.087, cream);
}

function skylight(o, z, level, back = false) {
  const f = back ? rearFace(z) : facadeFace(z),
    center = f.length / 2;
  if (!back) {
    rose(o, f, center, 27.78, 3.92, level, true);
    triangleLight(o, f, center, 38.65, 1.66, level);
    return;
  }
  rose(o, f, center, 37.96, 1.31, level);
  triangleLight(o, f, center, 28.82, 2.05, level);
  for (const offset of [-5.4, 5.4]) rose(o, f, center + offset, 27.08, 1.04, level);
}

function capRoof(o, x, w, n, s, low, peak, level) {
  gableRoof(o, 'copper', Q(x, n), Q(x, s), w, low, peak, roof, {
    overhang: 0.37,
    endSlot: 'tuff',
    endColor: sunlit,
  });
  beam(o, 'copper', P(x, peak + 0.035, n - 0.36), P(x, peak + 0.035, s + 0.36), 0.2, 0.21, seam);
  if (level >= 1) {
    const spacing = level === 3 ? 0.81 : level === 2 ? 1.4 : 3.15;
    for (let z = n + 0.25; z < s; z += spacing)
      for (const k of [-1, 1])
        beam(
          o,
          'copper',
          P(x + k * (w / 2 + 0.29), low - 0.115, z),
          P(x, peak + 0.07, z),
          0.056,
          0.065,
          seam,
        );
  }
}

function courtyard(o, level) {
  const f = facadeFace(front),
    width = f.length;
  // Flat side terraces step up to the larger central entrance canopy.
  const frontWall = (u0, u1, y0, y1) => shell(o, 'tuff', f, u0, u1, y0, y1, -1.08, 0, sunlit);
  for (const [i, { u, r, spring, rise, top }] of porchOpenings.entries()) {
    const previous = i === 0 ? 0 : i === 1 ? 10.5 : 21.1;
    const next = i === 0 ? 10.5 : i === 1 ? 21.1 : width;
    frontWall(previous, u - r, 0.2, top);
    frontWall(u + r, next, 0.2, top);
    const a = pointedArch(r, rise, [2, 3, 6, 10][level]);
    for (let j = 1; j < a.length; j++) {
      const [x, y] = a[j - 1],
        [v, w] = a[j];
      quad4(
        o,
        'tuff',
        f.P(u + x, spring + y, 0),
        f.P(u + v, spring + w, 0),
        f.P(u + v, top, 0),
        f.P(u + x, top, 0),
        sunlit,
      );
      quad4(
        o,
        'tuff',
        f.P(u + v, spring + w, -1.08),
        f.P(u + x, spring + y, -1.08),
        f.P(u + x, top, -1.08),
        f.P(u + v, top, -1.08),
        old,
      );
      quad4(
        o,
        'piperno',
        f.P(u + v, spring + w, 0),
        f.P(u + x, spring + y, 0),
        f.P(u + x, spring + y, -1.08),
        f.P(u + v, spring + w, -1.08),
        grey,
      );
    }
    const surround = [[-r, 0.37], ...a.map(([x, y]) => [x, spring + y]), [r, 0.37]];
    if (level >= 1)
      beamPath(
        o,
        'cutstone',
        surround.map(([x, y]) => f.P(u + x, y, 0.054)),
        0.27,
        0.225,
        cream,
      );
    for (const sign of [-1, 1]) {
      const x = sign * r + u;
      const points = [f.P(x, 0.2, 0), f.P(x, 0.2, -1.08), f.P(x, spring, -1.08), f.P(x, spring, 0)];
      quad4(o, 'cutstone', ...(sign < 0 ? points : points.toReversed()), grey);
    }
    shell(
      o,
      'flatroof',
      f,
      previous - 0.07,
      next + 0.07,
      top - 0.18,
      top + 0.2,
      front - naveFront + 0.016,
      0,
      terrace,
    );
    shell(o, 'piperno', f, previous - 0.14, next + 0.14, top + 0.17, top + 0.41, -0.45, 0.1, grey);
  }
  const sides = [
    [xMin, xMin + 0.55],
    [xMax - 0.55, xMax],
  ];
  for (const [a, b] of sides) box(o, 'tuff', a, b, front, naveFront, 0.2, 10.45, old);
  for (const x of [-5.04, 5.02])
    box(o, 'tuff', x - 0.21, x + 0.21, front, naveFront, 10.41, 17.1, sunlit);
  box(o, 'piperno', xMin, xMax, front, naveFront, -0.52, 0.24, grey);
  box(o, 'cutstone', -4.55, 4.61, front - 0.4, front + 0.69, 0.13, 0.36, cream);
  const inner = facadeFace(naveFront - 0.035);
  portal(o, inner, inner.length / 2, 5.8, 0.24, 10.95, level, true);
  for (const u of [6.03, 25.57]) portal(o, inner, u, 2.58, 0.24, 6.8, level, true);
  if (level >= 2) {
    const p = f.length / 2;
    shell(o, 'piperno', f, p - 0.55, p + 0.55, 14.94, 16.01, 0.022, 0.19, grey);
    shell(o, 'cutstone', f, p - 0.4, p + 0.4, 15.09, 15.86, 0.169, 0.245, cream);
  }
}

function buttress(o, f, u, w, h, level, foot = 0) {
  const lo = u - w / 2,
    hi = u + w / 2;
  shell(o, 'tuff', f, lo, hi, foot, h - 0.82, -0.09, 0.59, old);
  const side = (u, d, y) => f.P(u, y, d);
  const parts = [
    side(lo, 0.59, h - 0.82),
    side(hi, 0.59, h - 0.82),
    side(hi, 0.044, h),
    side(lo, 0.044, h),
  ];
  quad4(o, 'cutstone', ...parts, cream);
  tri(o, 'tuff', side(lo, 0.044, h - 0.82), parts[0], parts[3], old);
  tri(o, 'tuff', side(hi, 0.044, h - 0.82), parts[2], parts[1], old);
  if (level >= 1)
    shell(o, 'cutstone', f, lo - 0.065, hi + 0.065, foot + 1.75, foot + 2.15, -0.074, 0.64, cream);
}

function walls(o, level) {
  // The nave, rear choir and low flanks share the native building base.
  box(o, 'tuff', xMin, xMax, naveFront, naveRear, -8.77, highSide, sunlit);
  box(o, 'tuff', xMin - 0.08, xMax + 0.015, naveRear - 0.042, rear, -8.77, 15.11, bottom);
  box(o, 'tuff', -10.25, 10.35, naveRear - 0.12, rear + 0.045, -8.45, 23.6, sunlit);
  capRoof(o, 0.036, xMax - xMin, naveFront, naveRear, highSide, ridge, level);
  capRoof(o, 0.05, 20.6, naveRear - 0.13, rear + 0.045, 23.6, 29.15, level);
  skylight(o, naveFront, level);
  skylight(o, naveRear, level, true);
  const frontWall = facadeFace(naveFront);
  for (const u of [1.78, frontWall.length - 1.78]) {
    shell(o, 'tuff', frontWall, u - 1.68, u + 1.68, 0, 30.32, -0.14, 1.14, sunlit);
    for (const y of [8.86, 17.25, 25.54])
      shell(o, 'cutstone', frontWall, u - 1.76, u + 1.76, y, y + 0.195, -0.17, 1.23, cream);
  }
  for (const f of [
    face([xMin, naveFront], [xMin, naveRear]),
    face([xMax, naveRear], [xMax, naveFront]),
  ]) {
    for (const [i, z] of [4.3, 11.9, 19.5, 27.1, 34.7, 42.3, 49.9, 57.5, 65.1, 72.7].entries()) {
      if (level >= 1 || i % 2 === 0) {
        portal(o, f, z, 2.51, 14.07, 18.05, level === 1 ? 0 : level);
        buttress(o, f, z + 3.36, 1.23, 34.39, level, -6.34);
      }
    }
    shell(o, 'cutstone', f, 0, f.length, 35.56, 35.84, -0.12, 0.305, cream);
    if (level >= 1) shell(o, 'cutstone', f, 0, f.length, 12.33, 12.57, -0.12, 0.13, old);
  }
  const back = rearFace(rear),
    center = back.length / 2;
  portal(o, rearFace(rear + 0.045), center, 4.81, 4.02, 21.02, level);
  for (const p of [0.23, 0.77]) portal(o, back, meter(back, p), 2.63, 3.2, 11.55, level);
  for (const [x, z] of [
    [xMin + 1.2, naveRear - 2.26],
    [xMax - 1.18, naveRear - 2.23],
  ]) {
    const r = level === 0 ? 0.75 : 1.13;
    lathe(
      o,
      'tuff',
      Q(x, z),
      [
        [18.4, r, r],
        [36.5, r, r],
      ],
      level >= 2 ? 10 : 6,
      old,
    );
    lathe(
      o,
      'copper',
      Q(x, z),
      [
        [36.42, r + 0.14, r + 0.14],
        [38.68, 0, 0],
      ],
      level >= 2 ? 10 : 6,
      roof,
      { capTop: false },
    );
  }
  for (const [z, h] of [
    [naveFront - 0.064, ridge],
    [naveRear + 0.064, ridge],
    [rear + 0.066, 29.15],
  ]) {
    const x = 0.035;
    beam(o, 'piperno', P(x, h - 0.15, z), P(x, h + 1.6, z), 0.13, 0.125, black);
    beam(o, 'piperno', P(x - 0.54, h + 1.11, z), P(x + 0.54, h + 1.11, z), 0.111, 0.129, black);
  }
}

function build(o, level) {
  walls(o, level);
  courtyard(o, level);
}

export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
