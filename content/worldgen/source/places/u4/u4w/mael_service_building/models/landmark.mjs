import {
  facade,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  boards: { slot: 'wall', graph: 'wood_board_batten', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'wood_vertical', roughness: 0.88 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.96 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.94 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
};
const { axis, front, body } = site;
const { width, floor, bottom, roofU, roofV, height, slope, steps } = body;
const P = (x, y, z) => [axis[0] * x + front[0] * z, y, axis[1] * x + front[1] * z];
const xz = (x, z) => [P(x, 0, z)[0], P(x, 0, z)[2]];
const roofY = (v) => height + slope * v;
const reverse = (v) => v.map((x) => -x);
const local = { P };
const directions = {
  west: facade(xz(-width, 0), front),
  land: facade(xz(0, width), axis),
  east: facade(xz(width, 0), reverse(front)),
  lake: facade(xz(0, -width), reverse(axis)),
};
const color = {
  wall: rgb('bf5c48'),
  fascia: rgb('8d4536'),
  edge: rgb('a8503d'),
  felt: rgb('5b5a53'),
  frame: rgb('e4dfce'),
  door: rgb('ded7be'),
  recess: rgb('c9c0a8'),
  panes: rgb('66767a'),
  concrete: rgb('888176'),
  metal: rgb('615e54'),
  brass: rgb('847352'),
};
const panel = (out, slot, frame, a, b, y, h, z, tint) =>
  quad4(out, slot, frame.P(a, y, z), frame.P(b, y, z), frame.P(b, h, z), frame.P(a, h, z), tint);
const box = (out, slot, a, b, y, h, c, d, tint, base = false) =>
  fbox(out, slot, local, a, b, y, h, c, d, tint, { bottom: base });
const walls = [
  [
    'west',
    [
      { x: -0.84, w: 0.61, y: 1.495, h: 0.56 },
      { x: 0.47, w: 0.61, y: 1.495, h: 0.56 },
    ],
  ],
  [
    'land',
    [
      { x: -1.14, w: 0.82, y: floor, h: 1.98, door: true },
      { x: 1.12, w: 0.53, y: 1.53, h: 0.54 },
    ],
  ],
  [
    'east',
    [
      { x: -0.62, w: 0.82, y: floor, h: 1.98, door: true },
      { x: 1.35, w: 0.45, y: 1.59, h: 0.49 },
    ],
  ],
  ['lake', [{ x: -0.29, w: 0.54, y: 1.58, h: 0.49 }]],
];

function apertures(out, level, F, { x, w, y, h, door }) {
  const l = x - w / 2;
  const r = x + w / 2;
  const z = level === 0 ? 0.014 : -0.046;
  const top = y + h;
  panel(out, door ? 'trim' : 'glass', F, l, r, y, top, z, door ? color.door : color.panes);
  if (level === 0) return;
  const edge = door ? 0.048 : 0.061;
  for (const x of [l, r]) {
    fbox(
      out,
      'trim',
      F,
      x - edge,
      x + edge,
      y - (door ? 0 : 0.052),
      top + edge,
      -0.071,
      0.044,
      color.frame,
    );
  }
  for (const borderY of door ? [top] : [y, top]) {
    fbox(
      out,
      'trim',
      F,
      l + edge,
      r - edge,
      borderY - edge,
      borderY + edge,
      -0.068,
      0.051,
      color.frame,
    );
  }
  if (!door) {
    fbox(out, 'trim', F, l - 0.057, r + 0.057, y - 0.072, y - 0.045, -0.01, 0.09, color.frame);
    return;
  }
  panel(out, 'glass', F, x - 0.075, x + 0.075, top - 0.69, top - 0.175, z + 0.006, color.panes);
  if (level > 1) {
    for (const t of [y + 0.19, y + 0.58]) {
      panel(out, 'trim', F, l + 0.117, r - 0.112, t, t + 0.24, z + 0.008, color.recess);
    }
    fbox(
      out,
      'metal',
      F,
      r - 0.19,
      r - 0.123,
      y + 0.95,
      y + 0.98,
      z + 0.02,
      z + 0.058,
      color.brass,
    );
  }
}

function wall(out, level, name, entries) {
  const F = directions[name];
  const vertical = name === 'west' || name === 'east';
  const v = name === 'land' ? width : -width;
  const top = vertical ? roofY(-width) - 0.012 : roofY(v) - 0.012;
  let last = -width;
  for (const row of entries) {
    const { x, w, y, h } = row;
    const l = x - w / 2;
    const r = x + w / 2;
    if (level > 0) {
      panel(out, 'boards', F, last, l, floor, top, 0, color.wall);
      if (y > floor) panel(out, 'boards', F, l, r, floor, y, 0, color.wall);
      panel(out, 'boards', F, l, r, y + h, top, 0, color.wall);
    }
    apertures(out, level, F, row);
    last = r;
  }
  panel(out, 'boards', F, level === 0 ? -width : last, width, floor, top, 0, color.wall);
  if (vertical) {
    const t = name === 'west' ? 1 : -1;
    quad4(
      out,
      'boards',
      F.P(-width, top - 0.002, 0),
      F.P(width, top - 0.002, 0),
      F.P(width, roofY(width * t) - 0.012, 0),
      F.P(-width, roofY(-width * t) - 0.012, 0),
      color.wall,
    );
  }
  if (level > 0) {
    for (const u of [-width + 0.044, width - 0.044]) {
      fbox(out, 'trim', F, u - 0.046, u + 0.046, floor, top, 0, 0.023, color.edge);
    }
  }
}

function roof(out) {
  const A = P(-roofU, roofY(-roofV), -roofV);
  const B = P(roofU, roofY(-roofV), -roofV);
  const C = P(roofU, roofY(roofV), roofV);
  const D = P(-roofU, roofY(roofV), roofV);
  const less = ([x, y, z]) => [x, y - 0.091, z];
  quad4(out, 'roof', A, D, C, B, color.felt);
  quad4(out, 'trim', less(A), less(B), less(C), less(D), color.fascia);
  for (const [a, b] of [
    [B, A],
    [C, B],
    [D, C],
    [A, D],
  ]) {
    quad4(out, 'trim', less(a), less(b), b, a, color.fascia);
  }
}

function base(out) {
  box(
    out,
    'concrete',
    -width + 0.012,
    width - 0.012,
    bottom,
    floor,
    -width + 0.012,
    width - 0.012,
    color.concrete,
  );
  for (const [F, x, levels] of [
    [directions.land, -1.14, steps.land],
    [directions.east, -0.62, steps.east],
  ]) {
    for (const [from, toe, top] of levels) {
      fbox(out, 'concrete', F, x - 0.54, x + 0.54, bottom, top, from, toe, color.concrete);
    }
  }
}

function model(out, level) {
  base(out);
  for (const [name, entries] of walls) wall(out, level, name, entries);
  if (level > 1) {
    const F = directions.west;
    fbox(out, 'trim', F, 0.18, 0.71, 1.015, 1.297, 0.0, 0.032, color.frame);
    panel(out, 'glass', F, 0.21, 0.47, 1.143, 1.255, 0.038, color.panes);
    panel(out, 'trim', F, 0.245, 0.58, 1.054, 1.127, 0.038, color.recess);
  }
  roof(out);
}
export const buildSkyline = (out) => model(out, 0);
export const buildDistrict = (out) => model(out, 1);
export const buildStreet = (out) => model(out, 2);
export const buildCloseup = (out) => model(out, 3);
export const buildMaster = buildCloseup;
