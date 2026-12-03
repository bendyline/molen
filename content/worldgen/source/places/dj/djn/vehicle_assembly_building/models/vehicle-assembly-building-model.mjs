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
  cladding: { slot: 'wall', graph: 'metal_corrugated', roughness: 0.9 },
  door: { slot: 'door', graph: 'metal_standing_seam', roughness: 0.91 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.92 },
  concrete: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.98 },
  roof: { slot: 'roof', graph: 'concrete_plain', roughness: 0.97 },
  glazing: { slot: 'window', graph: 'window_grid', roughness: 0.52 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const C = {
  white: rgb('d5d4cc'),
  frame: rgb('ceccc2'),
  doors: rgb('a09a87'),
  strip: rgb('858173'),
  darker: rgb('ada695'),
  roof: rgb('a6a7a2'),
  concrete: rgb('a9a69c'),
  sky: rgb('5e6a72'),
  red: rgb('ae2832'),
  ivory: rgb('ebe5d6'),
  navy: rgb('273a63'),
  blue: rgb('344a72'),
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

function bayWall(out, F, bays, level) {
  const top = y(site.highHeight);
  let start = 0;
  for (const bay of bays) {
    const { lo, hi, recess } = bay;
    const H = y(bay.height);
    skin(out, 'cladding', F, start, lo, site.foundation, top, 0, C.white);
    skin(out, 'cladding', F, lo, hi, H, top, 0, C.white);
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
      0.032,
    );
  for (let i = 0; i < count; i++)
    tri(out, 'paint', F.P(U, H, 0.032), circle(i), circle(i + 1), C.blue);
  const mark = [
    [-13.5, -6.2],
    [-4.1, -1.6],
    [7.7, 4.71],
    [19.33, 12.51],
  ];
  for (let i = 1; i < mark.length; i++) {
    const [a, b] = [mark[i - 1], mark[i]];
    const P = ([u, h]) => F.P(U + u, H + h, 0.046);
    const Q = ([u, h]) => F.P(U + u + 0.34, H + h - 1.06, 0.046);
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
        const P = (u, v) => F.P(U - 12.28 + i * 6.15 + u * 6.05, H - 3.48 + v * 6.83, 0.057);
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
    skin(out, 'door', F, 57.25, 113.3, y(17.6), top - 0.027, 0.11, C.darker);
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
  fbox(out, 'trim', F, 64.2, 102.4, y(64.4), y(topDoor), 0.12, 0.31, C.white);
  fbox(out, 'door', F, 68.52, 98.24, y(64.38), y(128.72), 0.31, 0.53, C.doors);
  if (level >= 2)
    for (let h = 72.6; h < topDoor - 9; h += 8.23) {
      skin(out, 'trim', F, 68.56, 98.2, y(h), y(h + 0.13), 0.575, C.strip);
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
}

function lowBay(out, level) {
  const model = withFootprintCaps(out);
  const parameters = { topSlot: 'roof', topColor: C.roof };
  let current = 17.2;
  extrude(model, 'cladding', site.low, site.foundation, y(current), C.white, parameters);
  for (const p of site.lowParts) {
    extrude(model, 'cladding', p.ring, y(current), y(p.height), C.white, parameters);
    current = p.height;
  }
  extrude(model, 'trim', site.link, y(4.7), y(8.2), C.frame, { ...parameters, bottom: true });
  if (!level) return;
  const F = wallFace(at(56.4, 221.25), at(92.02, 221.25));
  fbox(out, 'trim', F, 2.85, F.length - 2.85, y(0.15), y(59.6), 0.014, 0.22, C.frame);
  fbox(out, 'door', F, 5.1, F.length - 5.1, y(0.12), y(54.7), 0.225, 0.296, C.doors);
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
