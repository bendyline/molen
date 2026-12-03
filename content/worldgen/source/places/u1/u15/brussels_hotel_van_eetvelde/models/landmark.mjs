/** The gilded five-bay façade of No. 4 and the attached low east range. */
import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  opening,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.89 },
  brick: { slot: 'wall', graph: 'brick_stack', roughness: 0.95 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.94 },
  rearRoof: { slot: 'roof', graph: 'slate', roughness: 0.94 },
  glazed: { slot: 'trim', graph: 'metal_painted', roughness: 0.73 },
  metal: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.78 },
  wood: { slot: 'door', graph: 'wood_plain', roughness: 0.88 },
};
const colors = Object.fromEntries(
  Object.entries({
    stone: 'e1d8c3',
    cut: 'eae0c8',
    gray: '798285',
    brick: 'ad8371',
    tile: 'a7583e',
    slate: '6a7271',
    gold: 'e2b377',
    lightGold: 'efc78b',
    patina: 'a77d4a',
    panel: 'e1c596',
    shadow: '51453b',
    jamb: 'a39780',
    oak: 'a36933',
    oldOak: '7d5131',
    blinds: '6b4c32',
    glass: '4e5c66',
    skyGlass: '647680',
    linen: 'cfcabd',
    cream: 'ded5b9',
    shutter: 'c6b998',
  }).map(([key, value]) => [key, rgb(value)]),
);
const { local, front, foundation, u, v } = JSON.parse(
  readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'),
);
const street = front.z,
  F = facade([front.center, street], [-1, 0]);
const coreLeft = -5.56,
  coreRight = 3.33,
  eastRight = 7.14;
const top = 15.34,
  lowTop = 11.76;
const cutX = front.center - coreRight;
const door = { x: 1.94, width: 1.64, bottom: 0.13, top: 3.31, depth: 0.24 };

function rotateBuilder(builder) {
  const rotate = ([x, y, z]) => [x * u[0] + z * v[0], y, x * u[1] + z * v[1]];
  return withFootprintCaps(
    Object.fromEntries(
      ['addTriangle', 'addQuad', 'addConvexPolygon'].map((name) => [
        name,
        (slot, ref, points, normal, uv, color) =>
          builder[name](slot, ref, points.map(rotate), rotate(normal), uv, color),
      ]),
    ),
  );
}
function pane(out, slot, a, b, y0, y1, d, color) {
  if (b - a < 0.004 || y1 - y0 < 0.004) return;
  quad4(out, slot, F.P(a, y0, d), F.P(b, y0, d), F.P(b, y1, d), F.P(a, y1, d), color);
}
function trim(out, a, b, y0, y1, depth, color = colors.cut) {
  fbox(out, 'trim', F, a, b, y0, y1, 0, depth, color);
}
function edge(out, slot, points, width, depth, color) {
  beamPath(
    out,
    slot,
    points.map((point) => F.P(...point)),
    width,
    depth,
    color,
  );
}
function shallowArch(out, x, y, width, height, d, { slot, tint, frameSlot, frame, level }) {
  const a = x - width / 2,
    b = x + width / 2,
    top = y + height,
    rise = 0.21;
  const sections = level === 0 ? 4 : 8;
  const crown = Array.from({ length: sections + 1 }, (_, i) => {
    const t = (2 * i) / sections - 1;
    return [x + (t * width) / 2, top - rise * t * t, d];
  });
  fan(
    out,
    slot,
    [
      F.P(a, y, d),
      F.P(b, y, d),
      ...crown
        .slice()
        .reverse()
        .map((point) => F.P(...point)),
    ],
    tint,
  );
  if (level === 0) return;
  for (const side of [a, b])
    fbox(out, frameSlot, F, side - 0.032, side + 0.032, y, top - rise, d - 0.026, d + 0.028, frame);
  edge(
    out,
    frameSlot,
    crown.map(([u, h, z]) => [u, h, z + 0.013]),
    0.059,
    0.039,
    frame,
  );
  fbox(out, frameSlot, F, a - 0.024, b + 0.024, y - 0.052, y, d - 0.022, d + 0.053, frame);
}
function hip(out, x0, x1, z0, z1, eave, peak, color) {
  const base = [
    [x0, eave, z0],
    [x0, eave, z1],
    [x1, eave, z1],
    [x1, eave, z0],
  ];
  const frontPitch = Math.min(2.75, (z1 - z0) * 0.41);
  const ridge = [
    [x0 + 0.68, peak, z0 + frontPitch],
    [x0 + 0.68, peak, z1 - 1.46],
    [x1 - 0.68, peak, z1 - 1.46],
    [x1 - 0.68, peak, z0 + frontPitch],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'tile', base[i], base[j], ridge[j], ridge[i], color);
  }
  fan(out, 'tile', ridge, color);
}
function envelope(out, level) {
  const ring = outwardRing(local);
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const streetFace = Math.abs(a[1] - street) < 0.14 && Math.abs(b[1] - street) < 0.14;
    if (streetFace) continue;
    const y = Math.min(a[1], b[1]) < street + 2.5 ? lowTop : 11.25;
    const porchReturn = Math.max(a[1], b[1]) < street + 0.43;
    quad4(
      out,
      porchReturn ? 'stone' : 'brick',
      [a[0], foundation, a[1]],
      [b[0], foundation, b[1]],
      [b[0], y, b[1]],
      [a[0], y, a[1]],
      porchReturn ? colors.stone : colors.brick,
    );
  }
  if (
    !out.addCap(
      'rearRoof',
      'palette:#ffffff',
      ring,
      [],
      () => 11.24,
      [0, 1, 0],
      (p) => p,
      colors.slate,
    )
  )
    throw new Error('Unable to triangulate the mapped roof footprint');
  const topX = front.center - coreLeft - 0.04,
    lowX = front.center - eastRight + 0.12;
  abox(out, 'brick', [cutX, 10.93, street + 0.024], [topX, top, 1.43], colors.brick);
  hip(out, cutX, topX, street + 0.024, 1.43, top, 17.33, colors.tile);
  abox(out, 'brick', [lowX, 10.9, street + 0.052], [cutX, lowTop, -6.69], colors.brick);
  hip(out, lowX, cutX, street + 0.052, -6.69, lowTop, 13.58, colors.tile);
  for (const x of [cutX + 0.34, front.center - coreLeft - 0.81]) {
    abox(out, 'brick', [x, 15.35, -6.92], [x + 0.47, 18.09, -6.25], colors.stone);
    abox(out, 'trim', [x - 0.06, 18.09, -6.98], [x + 0.53, 18.19, -6.18], colors.cut);
  }
  if (level > 0) {
    const [xmin, xmax] = [-3.22, -0.4],
      zmin = 3.3,
      zmax = 6.06,
      y = 11.24,
      ridge = 12.3;
    quad4(
      out,
      'glazed',
      [xmin, y, zmin],
      [xmin, y, zmax],
      [xmax, y, zmax],
      [xmax, y, zmin],
      colors.glass,
    );
    const middle = (xmin + xmax) / 2;
    quad4(
      out,
      'glazed',
      [xmin, y, zmin],
      [xmin, y, zmax],
      [middle, ridge, zmax],
      [middle, ridge, zmin],
      colors.skyGlass,
    );
    quad4(
      out,
      'glazed',
      [middle, ridge, zmin],
      [middle, ridge, zmax],
      [xmax, y, zmax],
      [xmax, y, zmin],
      colors.glass,
    );
    fan(
      out,
      'glazed',
      [
        [xmin, y, zmin],
        [middle, ridge, zmin],
        [xmax, y, zmin],
      ],
      colors.glass,
    );
    fan(
      out,
      'glazed',
      [
        [xmax, y, zmax],
        [middle, ridge, zmax],
        [xmin, y, zmax],
      ],
      colors.skyGlass,
    );
    for (const z of [zmin, (zmin + zmax) / 2, zmax])
      beamPath(
        out,
        'metal',
        [
          [xmin, y, z],
          [middle, ridge, z],
          [xmax, y, z],
        ],
        0.055,
        0.05,
        colors.patina,
      );
  }
}
function entrance(out, level) {
  const a = door.x - door.width / 2,
    b = door.x + door.width / 2;
  pane(out, 'stone', coreLeft, a, foundation, 3.72, 0.012, colors.stone);
  pane(out, 'stone', b, eastRight, foundation, 3.72, 0.012, colors.stone);
  pane(out, 'stone', a, b, 3.31, 3.72, 0.012, colors.stone);
  pane(out, 'stone', a, b, foundation, door.bottom, 0.012, colors.gray);
  pane(out, 'wood', a, b, door.bottom, door.top, -door.depth, colors.oak);
  for (const x of [a, b]) {
    const pts = [
      F.P(x, door.bottom, -door.depth),
      F.P(x, door.bottom, 0.018),
      F.P(x, door.top, 0.018),
      F.P(x, door.top, -door.depth),
    ];
    quad4(out, 'trim', ...(x === a ? pts : pts.reverse()), colors.cut);
  }
  fbox(out, 'trim', F, a - 0.09, b + 0.1, door.top, door.top + 0.095, 0.005, 0.136, colors.cut);
  fbox(out, 'trim', F, a - 0.1, b + 0.12, -0.08, door.bottom, -door.depth, 0.094, colors.gray);
  if (level > 0) {
    for (const x of [a + 0.4, b - 0.4]) {
      pane(out, 'glazed', x - 0.27, x + 0.27, 2.58, 3.09, -0.23, colors.shadow);
      fbox(out, 'wood', F, x - 0.27, x + 0.27, 0.32, 2.39, -0.229, -0.204, colors.oldOak);
    }
    fbox(
      out,
      'wood',
      F,
      door.x - 0.028,
      door.x + 0.028,
      door.bottom,
      door.top,
      -0.217,
      -0.15,
      colors.oak,
    );
  }
  for (const [x, w] of [
    [-3.76, 2.64],
    [-0.49, 1.1],
    [3.02, 0.48],
  ]) {
    opening(out, F, x, 0.81, w, 2.21, {
      glassSlot: 'glazed',
      frameSlot: 'wood',
      glass: colors.glass,
      frame: colors.oak,
      d: 0.025,
      frameWidth: level > 0 ? 0.081 : 0,
      mullions: level > 0 ? (w > 2 ? 2 : 1) : 0,
      transoms: level > 1 ? 1 : 0,
    });
    if (level > 1 && x > -0.6)
      for (let k = 1; k < 7; k++) {
        const bar = x - w * 0.5 + (k * w) / 7;
        edge(
          out,
          'metal',
          [
            [bar, 0.85, 0.102],
            [bar, 2.98, 0.102],
          ],
          0.026,
          0.029,
          colors.patina,
        );
      }
  }
  for (const y of [1.44, 2.02]) pane(out, 'trim', 0.25, 0.76, y, y + 0.095, 0.02, colors.gray);
}
function flourish(out, center, width, y, d, level) {
  if (level < 2) return;
  const stroke = [
    [-0.41, -0.16],
    [-0.31, 0.084],
    [-0.39, 0.3],
    [-0.2, 0.24],
    [-0.13, -0.015],
    [0.0, -0.1],
    [0.27, -0.14],
    [0.38, 0.02],
    [0.3, 0.12],
  ];
  const line = stroke.map(([x, h]) => [center + x * width, y + h, d]);
  const points = line.flatMap((b, i) => {
    const c = line[i + 1];
    if (!c) return [b];
    const a = line[i - 1] ?? b,
      next = line[i + 2] ?? c;
    return [b, b.map((value, j) => (-a[j] + 9 * value + 9 * c[j] - next[j]) / 16)];
  });
  edge(out, 'metal', points, 0.021, 0.016, colors.patina);
  if (level > 2)
    edge(
      out,
      'metal',
      points.map(([x, y1, z]) => [2 * center - x, y1 + 0.28, z]),
      0.016,
      0.014,
      colors.patina,
    );
}
function screen(out, level) {
  pane(out, 'stone', coreLeft, coreRight, 3.65, top, 0.007, colors.stone);
  const left = coreLeft + 0.26,
    right = coreRight - 0.26,
    width = right - left;
  const edges = [0, 0.229, 0.386, 0.614, 0.771, 1].map((t) => left + t * width);
  const d = 0.432;
  pane(out, 'metal', left, right, 3.69, 4.65, d, colors.panel);
  pane(out, 'metal', left, right, 8.46, 9.98, d, colors.panel);
  pane(out, 'metal', left, right, 12.03, 13.34, d, colors.panel);
  quad4(
    out,
    'metal',
    F.P(left, 3.69, 0),
    F.P(right, 3.69, 0),
    F.P(right, 3.69, d + 0.09),
    F.P(left, 3.69, d + 0.09),
    colors.patina,
  );
  const bands = [
    [3.61, 3.79],
    [4.55, 4.63],
    [8.43, 8.56],
    [9.85, 9.99],
    [11.99, 12.13],
    [12.84, 12.94],
    [13.35, 13.51],
  ];
  for (const [lo, hi] of bands)
    fbox(out, 'metal', F, left, right, lo, hi, d - 0.06, d + 0.065, colors.lightGold);
  for (const x of edges) {
    const thickness = level === 0 ? 0.079 : 0.105;
    fbox(
      out,
      'metal',
      F,
      x - thickness,
      x + thickness,
      3.55,
      13.6,
      d - 0.14,
      d + 0.104,
      colors.gold,
    );
    if (level > 0)
      fbox(
        out,
        'metal',
        F,
        x - 0.023,
        x + 0.023,
        3.73,
        13.55,
        d + 0.099,
        d + 0.122,
        colors.lightGold,
      );
    if (level > 1)
      edge(
        out,
        'metal',
        [
          [x, 3.12, 0.13],
          [x, 3.19, 0.32],
          [x, 3.56, 0.51],
          [x, 3.7, 0.54],
        ],
        0.087,
        0.078,
        colors.gold,
      );
  }
  for (let i = 0; i < 5; i++) {
    const a = edges[i] + 0.105,
      b = edges[i + 1] - 0.105,
      x = (a + b) / 2,
      w = b - a;
    shallowArch(out, x, 4.62, w, 3.89, d - 0.064, {
      slot: 'glazed',
      tint: colors.glass,
      frameSlot: 'wood',
      frame: colors.oldOak,
      level,
    });
    pane(out, 'glazed', a + 0.055, b - 0.055, 4.69, 5.66, d - 0.042, colors.linen);
    if (level > 1) {
      fbox(out, 'wood', F, x - 0.021, x + 0.021, 4.63, 8.47, d - 0.052, d - 0.021, colors.oldOak);
      fbox(out, 'wood', F, a, b, 6.3, 6.36, d - 0.055, d - 0.024, colors.oldOak);
    }
    pane(out, 'wood', a, b, 9.98, 12.01, d - 0.061, colors.blinds);
    if (level > 1)
      for (let j = 1; j < 11; j++)
        pane(
          out,
          'wood',
          a + 0.01,
          b - 0.01,
          9.98 + j * 0.178,
          10.018 + j * 0.178,
          d - 0.052,
          colors.shadow,
        );
    flourish(out, x, w, 9.04, d + 0.008, level);
    flourish(out, x, w, 12.36, d + 0.008, level);
    if (level > 1) {
      for (const t of [0.18, 0.5, 0.82]) {
        const c = a + w * t;
        edge(
          out,
          'metal',
          [
            [c - w * 0.13, 13.21, d + 0.059],
            [c - w * 0.03, 13.31, d + 0.061],
            [c + w * 0.06, 13.29, d + 0.06],
            [c + w * 0.13, 13.2, d + 0.06],
          ],
          0.027,
          0.03,
          colors.gold,
        );
      }
    }
  }
  for (const [x, w] of [
    [-3.4, 1.2],
    [-1.97, 1.22],
    [0.28, 1.38],
    [1.86, 1.17],
  ]) {
    opening(out, F, x, 13.29, w, 1.6, {
      glassSlot: 'wood',
      frameSlot: 'metal',
      glass: colors.blinds,
      frame: colors.gold,
      d: 0.027,
      frameWidth: level > 0 ? 0.046 : 0,
      mullions: 0,
      sill: false,
    });
  }
  for (const x of [coreLeft + 0.08, coreRight - 0.075]) {
    fbox(out, 'trim', F, x - 0.121, x + 0.121, 0.14, 14.1, 0.006, 0.265, colors.cut);
    fbox(out, 'trim', F, x - 0.174, x + 0.174, 14.1, 14.31, 0.015, 0.289, colors.gray);
  }
  for (const [lo, hi, projection] of [
    [14.92, 15.1, 0.24],
    [15.1, 15.23, 0.35],
    [15.23, top, 0.48],
  ]) {
    trim(out, coreLeft - 0.12, coreRight + 0.11, lo, hi, projection);
  }
  if (level > 1)
    for (let i = 0; i < 25; i++) {
      const x = coreLeft + 0.07 + (i * (coreRight - coreLeft - 0.13)) / 24;
      fbox(out, 'trim', F, x - 0.064, x + 0.064, 14.94, 15.17, 0.031, 0.31, colors.cut);
    }
}
function easternWing(out, level) {
  pane(out, 'stone', coreRight, eastRight, 3.71, lowTop, 0.008, colors.stone);
  const mid = 5.01;
  shallowArch(out, mid, 0.25, 1.68, 2.64, 0.043, {
    slot: 'wood',
    tint: colors.cream,
    frameSlot: 'trim',
    frame: colors.jamb,
    level,
  });
  if (level > 0)
    fbox(out, 'wood', F, mid - 0.027, mid + 0.027, 0.25, 2.75, 0.041, 0.096, colors.cream);
  if (level > 0)
    for (const x of [mid - 0.54, mid, mid + 0.54])
      pane(out, 'glazed', x - 0.205, x + 0.205, 2.22, 2.66, 0.108, colors.glass);
  const points = [
    [-1.42, 0.101],
    [-0.88, 0.447],
    [0, 0.56],
    [0.88, 0.447],
    [1.43, 0.101],
  ];
  for (let i = 1; i < points.length; i++) {
    const [a, da] = points[i - 1],
      [b, db] = points[i];
    for (const [lo, hi, tint] of [
      [3.68, 4.15, colors.cut],
      [4.15, 6.5, colors.shutter],
      [6.5, 7.08, colors.stone],
    ]) {
      quad4(
        out,
        'trim',
        F.P(mid + a, lo, da),
        F.P(mid + b, lo, db),
        F.P(mid + b, hi, db),
        F.P(mid + a, hi, da),
        tint,
      );
    }
    quad4(
      out,
      'trim',
      F.P(mid + a, 4.12, da + 0.035),
      F.P(mid + b, 4.12, db + 0.035),
      F.P(mid + b, 4.23, db + 0.035),
      F.P(mid + a, 4.23, da + 0.035),
      colors.gray,
    );
    if (level > 0) {
      const seam = (a + b) * 0.5,
        d = (da + db) * 0.5;
      edge(
        out,
        'trim',
        [
          [mid + seam, 4.22, d + 0.031],
          [mid + seam, 6.52, d + 0.031],
        ],
        0.048,
        0.032,
        colors.cut,
      );
      for (const y of [5.05, 5.28, 5.51, 5.74, 5.97, 6.2]) {
        quad4(
          out,
          'trim',
          F.P(mid + a, y, da + 0.012),
          F.P(mid + b, y, db + 0.012),
          F.P(mid + b, y + 0.022, db + 0.012),
          F.P(mid + a, y + 0.022, da + 0.012),
          colors.cream,
        );
      }
    }
    quad4(
      out,
      'trim',
      F.P(mid + a, 7.08, da),
      F.P(mid + b, 7.08, db),
      F.P(mid + b, 7.08, 0),
      F.P(mid + a, 7.08, 0),
      colors.gray,
    );
  }
  const rail = points.map(([x, d]) => [mid + x, 7.69, d]);
  edge(out, 'trim', rail, 0.093, 0.092, colors.gray);
  for (const [x, d] of points)
    edge(
      out,
      'trim',
      [
        [mid + x, 7.08, d],
        [mid + x, 7.69, d],
      ],
      0.06,
      0.047,
      colors.cut,
    );
  shallowArch(out, mid, 7.59, 1.61, 2.45, 0.029, {
    slot: 'glazed',
    tint: colors.cream,
    frameSlot: 'trim',
    frame: colors.jamb,
    level,
  });
  for (const [lo, hi, depth] of [
    [11.38, 11.48, 0.22],
    [11.48, 11.6, 0.37],
    [11.62, lowTop, 0.45],
  ])
    trim(out, coreRight - 0.04, eastRight + 0.07, lo, hi, depth);
}
function build(builder, level) {
  const out = rotateBuilder(builder);
  envelope(out, level);
  entrance(out, level);
  screen(out, level);
  easternWing(out, level);
}
export const buildMaster = (out) => build(out, 3);
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
