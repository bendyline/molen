import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  // Insulated aluminum panels, smooth and matt at the distances the building is seen from: the shared
  // metal graphs draw a third darker and warmer than its white and grey paint.
  cladding: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.9 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.91 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.92 },
  concrete: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.52 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
/** NASA's paint since 2007: white walls, dark grey round the doors and up the middle of each end. */
const C = {
  white: rgb('f4f5f4'),
  frame: rgb('e7e8e7'),
  grey: rgb('6b6a6d'),
  doors: rgb('8d9194'),
  strip: rgb('4f5054'),
  lights: rgb('c6c9ba'),
  roof: rgb('b3bbb8'),
  lowRoof: rgb('c3b8a4'),
  vent: rgb('eceeee'),
  concrete: rgb('a9a69c'),
  sky: rgb('5e6a72'),
  red: rgb('ae2832'),
  ivory: rgb('f3f1ea'),
  navy: rgb('273a63'),
  blue: rgb('1f4b93'),
};
const y = (H) => site.grade + H;
const face = (a, b) => wallFace(a, b);
const [nw, ne, se, sw] = site.high;
const facades = {
  west: face(nw, sw),
  east: face(se, ne),
  north: face(ne, nw),
  south: face(sw, se),
};
const at = (u, v) => site.origin.map((a, i) => a + site.axis[i] * u + site.cross[i] * v);

function skin(out, slot, F, lo, hi, bottom, top, offset, tint) {
  quad4(
    out,
    slot,
    F.P(lo, bottom, offset),
    F.P(hi, bottom, offset),
    F.P(hi, top, offset),
    F.P(lo, top, offset),
    tint,
  );
}

/** Dark grey round each tall door, metres, and the height of the sliding doors below it. */
const BAY_SURROUND = 4.2;
const LOW_DOORS = 34.6;

function bayWall(out, F, bays, level) {
  const top = y(site.highHeight);
  let start = 0;
  for (const bay of bays) {
    const { lo, hi, recess } = bay;
    const H = y(bay.height);
    skin(out, 'cladding', F, start, lo, site.foundation, top, 0, C.white);
    skin(out, 'cladding', F, lo, hi, H, top, 0, C.grey);
    skin(out, 'door', F, lo, hi, site.foundation, H, -recess, C.doors);
    quad4(
      out,
      'trim',
      F.P(lo, site.foundation, 0),
      F.P(lo, site.foundation, -recess),
      F.P(lo, H, -recess),
      F.P(lo, H, 0),
      C.frame,
    );
    quad4(
      out,
      'trim',
      F.P(hi, site.foundation, -recess),
      F.P(hi, site.foundation, 0),
      F.P(hi, H, 0),
      F.P(hi, H, -recess),
      C.frame,
    );
    quad4(
      out,
      'trim',
      F.P(lo, H, -recess),
      F.P(hi, H, -recess),
      F.P(hi, H, 0),
      F.P(lo, H, 0),
      C.strip,
    );
    for (const [a, b] of [
      [lo - BAY_SURROUND, lo],
      [hi, hi + BAY_SURROUND],
    ])
      skin(out, 'cladding', F, a, b, y(LOW_DOORS), top - 0.03, 0.24, C.grey);
    if (level) {
      const sections = [17.84, 35.46, 54.73, 73.94, 92.98, 112.34, 130.85];
      for (const h of sections) {
        fbox(
          out,
          'trim',
          F,
          lo + 0.06,
          hi - 0.06,
          y(h),
          y(h + 0.39),
          -recess + 0.015,
          -recess + 0.23,
          C.strip,
        );
      }
      for (const u of [lo, hi])
        fbox(out, 'trim', F, u - 0.41, u + 0.41, y(0.12), H, -0.18, 0.21, C.frame);
    }
    if (level >= 2) {
      const seamStep = level === 3 ? 2.38 : 4.69;
      for (let u = lo + seamStep; u < hi - 0.2; u += seamStep) {
        skin(out, 'trim', F, u - 0.028, u + 0.028, y(0.12), H - 0.07, -recess + 0.024, C.frame);
      }
      fbox(out, 'concrete', F, lo + 0.28, hi - 0.28, y(-0.12), y(0.14), -recess, 0.31, C.concrete);
    }
    start = hi;
  }
  skin(out, 'cladding', F, start, F.length, site.foundation, top, 0, C.white);
  // The sliding lower doors, one grey band across both bays.
  const [first, last] = [bays[0].lo - BAY_SURROUND, bays.at(-1).hi + BAY_SURROUND];
  for (const [a, b] of [
    [first, bays[0].lo],
    [bays[0].hi, bays.at(-1).lo],
    [bays.at(-1).hi, last],
  ])
    skin(out, 'door', F, a, b, y(0.05), y(LOW_DOORS), 0.27, C.doors);
}

function paintFlag(out, F, level) {
  const { left, width, bottom, height } = site.flag;
  const bar = width / 13;
  const cantonWidth = bar * 7,
    cantonHeight = height * 0.4;
  const blueBottom = bottom + height - cantonHeight;
  for (let i = 0; i < 13; i++) {
    skin(
      out,
      'paint',
      F,
      left + bar * i,
      left + bar * (i + 1),
      y(bottom),
      y(i < 7 ? blueBottom : bottom + height),
      0.26,
      i % 2 ? C.ivory : C.red,
    );
  }
  skin(out, 'paint', F, left, left + cantonWidth, y(blueBottom), y(bottom + height), 0.26, C.navy);
  const n = level >= 2 ? 10 : 4;
  for (let row = 0; row < 9; row++) {
    const count = row % 2 === 0 ? 6 : 5;
    for (let col = 0; col < count; col++) {
      const U = left + ((col + (row % 2 ? 1 : 0.5)) * cantonWidth) / 6;
      const Y = y(blueBottom + ((row + 0.5) * cantonHeight) / 9);
      const P = (i) => {
        const t = (2 * Math.PI * i) / n;
        const r = n === 10 && i % 2 ? 0.28 : 0.61;
        return F.P(U + r * Math.sin(-t), Y + r * Math.cos(t), 0.53);
      };
      for (let i = 0; i < n; i++) tri(out, 'paint', F.P(U, Y, 0.53), P(i), P(i + 1), C.ivory);
    }
  }
}

function markings(out, F, level) {
  paintFlag(out, F, level);
  const count = level >= 2 ? 36 : 24;
  const U = 133.1,
    H = y(118.31),
    R = 15.7;
  const circle = (i) =>
    F.P(
      U + R * Math.cos((2 * Math.PI * i) / count),
      H + R * Math.sin((2 * Math.PI * i) / count),
      0.24,
    );
  for (let i = 0; i < count; i++)
    tri(out, 'paint', F.P(U, H, 0.24), circle(i), circle(i + 1), C.blue);
  const mark = [
    [-13.5, -6.2],
    [-4.1, -1.6],
    [7.7, 4.71],
    [19.33, 12.51],
  ];
  for (let i = 1; i < mark.length; i++) {
    const [a, b] = [mark[i - 1], mark[i]];
    const P = ([u, h]) => F.P(U + u, H + h, 0.36);
    const Q = ([u, h]) => F.P(U + u + 0.34, H + h - 1.06, 0.36);
    quad4(out, 'paint', P(a), Q(a), Q(b), P(b), C.red);
  }
  const stencil = [
    [
      [
        [0, 0],
        [0, 1],
        [0.8, 0],
        [0.8, 1],
      ],
    ],
    [
      [
        [0, 0],
        [0.4, 1],
        [0.8, 0],
      ],
      [
        [0.18, 0.41],
        [0.62, 0.41],
      ],
    ],
    [
      [
        [0.79, 0.92],
        [0.18, 1],
        [0, 0.76],
        [0.14, 0.53],
        [0.64, 0.45],
        [0.79, 0.23],
        [0.61, 0],
        [0.02, 0.055],
      ],
    ],
  ];
  for (const [i, glyph] of [0, 1, 2, 1].entries()) {
    for (const path of stencil[glyph]) {
      for (let j = 1; j < path.length; j++) {
        const [a, b] = path[j - 1],
          [c, d] = path[j];
        const len = Math.hypot(c - a, d - b);
        const x = (-(d - b) * 0.075) / len,
          z = ((c - a) * 0.075) / len;
        const P = (u, v) => F.P(U - 12.28 + i * 6.15 + u * 6.05, H - 3.48 + v * 6.83, 0.48);
        quad4(
          out,
          'paint',
          P(a + x, b + z),
          P(a - x, b - z),
          P(c - x, d - z),
          P(c + x, d + z),
          C.ivory,
        );
      }
    }
  }
}

function tallBay(out, level) {
  const top = y(site.highHeight),
    base = site.foundation;
  bayWall(out, facades.west, site.doors.slice(0, 2), level);
  bayWall(out, facades.east, site.doors.slice(2), level);
  for (const F of [facades.north, facades.south]) {
    skin(out, 'cladding', F, 0, F.length, base, top, 0, C.white);
    skin(out, 'door', F, 57.25, 113.3, y(17.6), top - 0.027, 0.24, C.grey);
    if (level) {
      for (const u of [0.16, 56.78, 113.61, F.length - 0.54]) {
        fbox(out, 'trim', F, u, u + 0.39, y(0.04), top, -0.015, 0.18, C.white);
      }
    }
    if (level >= 2) {
      for (let h = 8.18; h < 159.1; h += 7.11) {
        if (F === facades.south && h > site.flag.bottom && h < site.flag.bottom + site.flag.height)
          continue;
        for (const [lo, hi] of [
          [0.77, 56.25],
          [113.81, F.length - 0.72],
        ]) {
          skin(out, 'trim', F, lo, hi, y(h), y(h + 0.042), 0.011, C.frame);
        }
      }
    }
  }
  const F = facades.south;
  const topDoor = 137.4;
  fbox(out, 'trim', F, 64.2, 102.4, y(64.4), y(topDoor), 0.24, 0.48, C.white);
  fbox(out, 'door', F, 68.52, 98.24, y(64.38), y(128.72), 0.48, 0.72, C.lights);
  if (level >= 2)
    for (let h = 72.6; h < topDoor - 9; h += 8.23) {
      skin(out, 'trim', F, 68.56, 98.2, y(h), y(h + 0.13), 0.78, C.doors);
    }
  markings(out, F, level);
  const cap = withFootprintCaps(out);
  if (
    !cap.addCap(
      'roof',
      'palette:#ffffff',
      site.high,
      [],
      () => top,
      [0, 1, 0],
      (p) => p,
      C.roof,
    )
  )
    throw Error('VAB high-bay roof did not triangulate');
  if (!level) return;
  for (const F of Object.values(facades)) {
    fbox(out, 'trim', F, 0, F.length, top - 0.11, top + 0.77, -0.45, -0.01, C.frame);
  }
  for (const [u, v, width, depth, H] of [
    [38, 32, 14, 8, 1.9],
    [113, 34, 18, 10, 2.97],
    [68, 53, 11, 12, 1.94],
    [78, 82, 24, 9, 3.42],
    [109, 103, 12, 8, 1.98],
  ]) {
    const W = facade(at(u, v), site.axis);
    fbox(out, 'trim', W, -width / 2, width / 2, top, top + H, -depth / 2, depth / 2, C.frame);
    if (level >= 2)
      for (let x = -width / 2 + 1.0; x < width / 2 - 0.25; x += 1.31) {
        skin(out, 'door', W, x, x + 0.6, top + 0.45, top + H - 0.27, depth / 2 + 0.022, C.strip);
      }
  }
  for (const [s, t] of ROOF_VENTS) {
    const W = facade(at(s * site.width, t * site.depth), site.axis);
    fbox(out, 'trim', W, -2.3, 2.3, top, top + 1.5, -2.3, 2.3, C.vent);
  }
}

/** The white ventilators on the high roof, as fractions of its width and depth (USDA NAIP, 30 July 2025). */
const ROOF_VENTS = [[0.423, 0.05], [0.584, 0.059], [0.744, 0.127], [0.91, 0.157], [0.267, 0.131], [0.101, 0.127], [0.551, 0.236], [0.707, 0.318], [0.877, 0.334], [0.199, 0.223], [0.099, 0.302], [0.263, 0.312], [0.441, 0.397], [0.566, 0.403], [0.444, 0.58], [0.547, 0.584], [0.723, 0.676], [0.899, 0.678], [0.264, 0.67], [0.435, 0.76], [0.582, 0.777], [0.714, 0.856], [0.88, 0.855], [0.104, 0.847], [0.275, 0.859], [0.422, 0.942], [0.583, 0.921], [0.762, 0.967]];

function lowBay(out, level) {
  const model = withFootprintCaps(out);
  const parameters = { topSlot: 'roof', topColor: C.lowRoof };
  let current = 17.2;
  extrude(model, 'cladding', site.low, site.foundation, y(current), C.white, parameters);
  for (const p of site.lowParts) {
    const tint = p.height <= 40 ? C.grey : C.white;
    extrude(model, 'cladding', p.ring, y(current), y(p.height), tint, parameters);
    current = p.height;
  }
  extrude(model, 'trim', site.link, y(4.7), y(8.2), C.frame, { ...parameters, bottom: true });
  if (!level) return;
  const F = wallFace(at(56.4, 221.25), at(92.02, 221.25));
  fbox(out, 'trim', F, 2.85, F.length - 2.85, y(0.15), y(59.6), 0.014, 0.22, C.frame);
  fbox(out, 'door', F, 5.1, F.length - 5.1, y(0.12), y(54.7), 0.225, 0.296, C.lights);
  for (const h of [17.2, 24.9, 39.8, 54.4]) {
    skin(out, 'trim', F, 5.16, F.length - 5.17, y(h), y(h + 0.53), 0.302, C.strip);
  }
  if (level >= 2) {
    for (const [u, U] of [
      [0.56, 4.8],
      [F.length - 4.7, F.length - 0.56],
    ]) {
      fbox(out, 'glazing', F, u, U, y(5.75), y(9.15), 0.27, 0.312, C.sky);
    }
    const W = wallFace(site.link[1], site.link[2]);
    fbox(out, 'concrete', W, 0.52, W.length - 0.46, y(-0.13), y(4.76), -0.65, -0.26, C.concrete);
  }
}

function build(out, level) {
  tallBay(out, level);
  lowBay(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
