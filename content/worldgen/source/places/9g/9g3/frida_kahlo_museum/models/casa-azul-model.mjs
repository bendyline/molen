import { courtyardWalls } from '../../../../../../../../packages/worldgen/scripts/courtyard-landmark-geometry.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  opening,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { letterAt } from '../../../../../../../../packages/worldgen/scripts/stadium-lettering.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

/** What lies on what where two surfaces share a plane, from lower to higher. */
const LAYERS = ['plaster'];

export const surfaces = {
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.89 },
  basalt: { slot: 'wall', graph: 'stone_basalt_raw', roughness: 0.97 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  timber: { slot: 'door', graph: 'wood_painted_lap', roughness: 0.84 },
  paving: { slot: 'foundation', graph: 'clay_fired', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.72 },
  garden: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.91 },
};
const C = {
  blue: rgb('284eb2'),
  blueShade: rgb('25469b'),
  blueBright: rgb('3659c3'),
  red: rgb('ad5845'),
  roof: rgb('97877a'),
  charcoal: rgb('535752'),
  sage: rgb('577c65'),
  green: rgb('356748'),
  iron: rgb('3b604d'),
  glass: rgb('60766e'),
  ochre: rgb('c8985e'),
  paper: rgb('cdc1a1'),
  floor: rgb('aa695d'),
  lawn: rgb('67714d'),
  leaf: rgb('668258'),
  leafDark: rgb('526c48'),
  bark: rgb('776652'),
};
const y = (h) => site.grade + h,
  { width, depth } = site;
const P = (u, v) => site.origin.map((x, i) => x + u * site.axis[i] + v * site.cross[i]);
const rect = (u0, v0, u1, v1) =>
  [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ].map((p) => P(...p));
const W = (u0, v0, u1, v1) => wallFace(P(u0, v0), P(u1, v1));
const box = (out, slot, wall, a, b, h, k, v, w, tint) =>
  fbox(out, slot, wall, a, b, y(h), y(k), v, w, tint);

function baseboard(out, wall, native = false) {
  box(
    out,
    'basalt',
    wall,
    0,
    wall.length,
    -0.11,
    0.48,
    native ? -0.029 : -0.045,
    0.045,
    C.charcoal,
  );
  box(out, 'plaster', wall, 0, wall.length, 4.12, 4.29, -0.028, 0.059, C.red);
}

function grills(out, wall, u, base, w, h, d, grille = true) {
  opening(out, wall, u, y(base), w, h, {
    glass: C.glass,
    frame: C.sage,
    frameSlot: 'timber',
    frameWidth: d > 1 ? 0.053 : 0,
    frameDepth: 0.057,
    d: 0.045,
    sill: d > 1,
  });
  if (d < 2 || !grille) return;
  const left = u - w / 2,
    right = u + w / 2;
  for (let j = 1; j < 5; j++) {
    const x = left + (j * w) / 5;
    box(out, 'iron', wall, x - 0.015, x + 0.015, base, base + h, 0.04, 0.075, C.iron);
  }
  const count = d === 3 ? 10 : 5;
  for (let j = 1; j < count; j++) {
    const h0 = base + (j * h) / count;
    box(out, 'iron', wall, left, right, h0 - 0.014, h0 + 0.014, 0.043, 0.074, C.iron);
  }
}

function letters(out, wall, text, center, base, height, advance) {
  // Run-length spans reuse the catalog's vector lettering with the sign's face coordinates.
  const cols = text.length * 10,
    x0 = center - (text.length * advance) / 2;
  for (let j = 0; j < 10; j++) {
    let start = -1;
    for (let i = 0; i <= cols; i++) {
      const on = i < cols && letterAt(text, (i + 0.5) / 10, (j + 0.5) / 10, 0.145);
      if (on && start < 0) start = i;
      if (!on && start >= 0) {
        const a = x0 + (start * advance) / 10,
          b = x0 + (i * advance) / 10;
        const h = y(base + (j * height) / 10),
          k = y(base + ((j + 1) * height) / 10);
        quad4(
          out,
          'plaster',
          wall.P(a, h, 0.114),
          wall.P(b, h, 0.114),
          wall.P(b, k, 0.114),
          wall.P(a, k, 0.114),
          C.red,
        );
        start = -1;
      }
    }
  }
}

function streetFront(out, d) {
  const front = wallFace(...site.front),
    west = W(0, -depth, 0, 0);
  for (const w of [front, west]) baseboard(out, w, true);
  const doorU = width * 0.893;
  for (const f of [0.16, 0.324, 0.499, 0.662]) {
    const u = f * width;
    grills(out, front, u, 0.63, 1.07, 2.47, d);
    box(out, 'plaster', front, u - 0.7, u + 0.7, 3.1, 3.37, -0.013, 0.109, C.red);
  }
  for (const f of [0.24, 0.47, 0.71]) {
    const u = west.length * f;
    grills(out, west, u, 0.76, 1.06, 2.28, d);
    box(out, 'plaster', west, u - 0.67, u + 0.67, 3.01, 3.24, -0.022, 0.1, C.red);
  }
  box(out, 'plaster', front, doorU - 1.25, doorU + 1.25, 0.22, 4.72, -0.02, 0.094, C.red);
  box(out, 'timber', front, doorU - 1.04, doorU + 1.04, 0.24, 3.08, 0.089, 0.115, C.green);
  box(out, 'basalt', front, doorU - 1.08, doorU + 1.08, -0.09, 0.24, -0.019, 0.223, C.charcoal);
  if (d) {
    box(out, 'plaster', front, doorU - 1.04, doorU + 1.04, 3.19, 4.53, 0.081, 0.11, C.paper);
    for (const dx of [-0.92, 0, 0.92])
      box(
        out,
        'timber',
        front,
        doorU + dx - 0.046,
        doorU + dx + 0.046,
        0.41,
        3.02,
        0.108,
        0.141,
        C.sage,
      );
    box(out, 'timber', front, doorU - 0.97, doorU + 0.97, 1.77, 1.84, 0.108, 0.141, C.sage);
  }
  if (d > 1) {
    for (const u of [9.1, doorU - 1.48])
      box(out, 'plaster', front, u - 0.09, u + 0.09, 0.45, 4.27, -0.017, 0.073, C.red);
    letters(out, front, 'MUSEO', doorU, 3.91, 0.43, 0.225);
    letters(out, front, 'FRIDA KAHLO', doorU, 3.36, 0.37, 0.171);
  }
}

function exterior(out, mesh, d) {
  extrude(mesh, 'basalt', site.outline, site.foundation, y(0.055), C.charcoal, {
    topSlot: 'paving',
    topColor: C.floor,
  });
  const front = rect(0, -7.83, width, 0),
    west = rect(0, -depth, 7.7, -7.83);
  const rear = rect(7.7, -depth, 24.0, -25.31),
    east = rect(24, -depth, width, -7.83);
  const roofs = [
    [front, 4.67, 'plaster', C.blue],
    [west, 4.44, 'plaster', C.blueShade],
    [rear, 4.31, 'plaster', C.blue],
    [east, 3.97, 'plaster', C.blueBright],
  ];
  for (const [r, h, slot, color] of roofs)
    extrude(mesh, slot, r, y(0.043), y(h), color, { topSlot: 'roof', topColor: C.roof });
  const studio = rect(23.98, -depth, width, -18.74);
  extrude(mesh, 'basalt', studio, y(0.065), y(6.72), C.charcoal, {
    topSlot: 'roof',
    topColor: C.roof,
  });
  if (d) {
    for (const [r, h, slot, color] of roofs)
      for (const wall of courtyardWalls(r)) {
        if (wall.length > 1.1)
          box(
            out,
            slot,
            wall,
            0.002,
            wall.length - 0.002,
            h - 0.064,
            h + 0.129,
            -0.13,
            0.053,
            color,
          );
      }
    const hall = W(width, -7.83, 0, -7.83);
    for (const u of [10.3, 16.29, 21.45]) grills(out, hall, width - u, 0.72, 0.97, 2.5, d);
    const patio = W(23.98, -depth, 23.98, -18.82);
    for (const u of [2.35, 10.4]) grills(out, patio, u, 2.4, 1.35, 2.33, d, false);
    box(out, 'plaster', patio, 5.16, 7.22, 0.79, 3.65, -0.008, 0.047, C.blue);
    box(out, 'basalt', patio, 5.31, 7.06, 0.88, 1.11, 0.034, 0.165, C.charcoal);
    const back = W(7.7, -25.31, 24, -25.31);
    grills(out, back, 3.4, 0.54, 1.13, 2.63, d);
    grills(out, back, 11.4, 0.54, 1.13, 2.63, d);
  }
  streetFront(out, d);
}

function garden(out, mesh, d) {
  const beds = [
    [10.6, -13.63],
    [14.42, -21.17],
    [10.21, -22.1],
    [17.77, -22.79],
    [22.21, -22.27],
    [21.27, -16.87],
    [17.67, -13.02],
  ];
  const lawn = rect(9.53, -23.1, 22.58, -11.0);
  extrude(mesh, 'paving', lawn, y(0.06), y(0.31), C.ochre, { topSlot: 'garden', topColor: C.lawn });
  if (d) {
    for (const [u, v] of beds) {
      const p = P(u, v);
      lathe(
        out,
        'garden',
        p,
        [
          [y(0.31), 0.51, 0.42],
          [y(0.48), 0.71, 0.56],
          [y(0.83), 0.62, 0.39],
          [y(0.97), 0.28, 0.31],
        ],
        d > 1 ? 8 : 5,
        C.leafDark,
      );
    }
    for (const [u, v, h] of [
      [11.8, -21.2, 6.2],
      [20.13, -15.83, 7.25],
    ]) {
      const p = P(u, v),
        crown = P(u + 0.67, v - 0.51);
      lathe(
        out,
        'garden',
        p,
        [
          [y(0.29), 0.21, 0.2],
          [y(2.82), 0.16, 0.16],
          [y(h - 1.15), 0.107, 0.107],
        ],
        7,
        C.bark,
      );
      lathe(
        out,
        'garden',
        crown,
        [
          [y(h - 2.38), 0.42, 0.51],
          [y(h - 1.16), 2.06, 1.87],
          [y(h + 0.38), 2.51, 2.25],
          [y(h + 1.52), 1.83, 1.78],
          [y(h + 2.2), 0, 0],
        ],
        d > 1 ? 11 : 8,
        C.leaf,
      );
    }
  }
  const stonePatio = rect(14.22, -28.86, 24.12, -23.6);
  extrude(mesh, 'basalt', stonePatio, y(0.061), y(0.102), C.charcoal);
  if (d > 1) {
    const x = 17.9,
      v = -23.95;
    for (let i = 0; i < 3; i++) {
      const a = 1.47 - i * 0.4;
      extrude(
        mesh,
        'basalt',
        rect(x - a, v - a * 0.68, x + a, v + a * 0.63),
        y(0.11 + i * 0.32),
        y(0.43 + i * 0.32),
        C.charcoal,
      );
    }
  }
}

function build(out, d) {
  const mesh = withFootprintCaps(out);
  exterior(out, mesh, d);
  garden(out, mesh, d);
}
export const buildSkyline = layered((out) => build(out, 0), { over: LAYERS });
export const buildDistrict = layered((out) => build(out, 1), { over: LAYERS });
export const buildStreet = layered((out) => build(out, 2), { over: LAYERS });
export const buildCloseup = layered((out) => build(out, 3), { over: LAYERS });
export const buildMaster = buildCloseup;
