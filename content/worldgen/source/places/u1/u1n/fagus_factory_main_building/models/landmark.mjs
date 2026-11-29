import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.86 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.64 },
  concrete: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.88 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Blue-gray wired glass',
    roughness: 0.26,
    metallic: 0.17,
  },
  clear: {
    slot: 'window',
    localRef: 'palette:#a5b9ca',
    name: 'Glazed stair corner',
    roughness: 0.19,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [0.58, 0.71, 0.79, 0.34],
  },
  roof: { slot: 'roof', graph: 'metal_painted', roughness: 0.86 },
};

const brick = rgb('d6a963');
const brickLight = rgb('ddba7a');
const brickDark = rgb('5a4337');
const frame = rgb('394753');
const roof = rgb('454d52');
const back = rgb('7793a6');
const dark = rgb('29353d');
const stone = rgb('b7b4a7');
const stair = rgb('d2d2c2');
const terracotta = rgb('98674c');
const pale = rgb('c1c5be');
const { origin, u, v } = site.frame;
const point = (x, z) => [origin[0] + u[0] * x + v[0] * z, origin[1] + u[1] * x + v[1] * z];
const point3 = (x, y, z) => {
  const p = point(x, z);
  return [p[0], y, p[1]];
};
const way = (a, b) => wallFace(point(...a), point(...b));
const ring = (coordinates) => coordinates.map(([x, z]) => point(x, z));
const rect = (x0, x1, z0, z1) =>
  ring([
    [x1, z1],
    [x1, z0],
    [x0, z0],
    [x0, z1],
  ]);

function box(out, slot, x0, x1, z0, z1, y0, y1, color, options) {
  extrude(out, slot, rect(x0, x1, z0, z1), y0, y1, color, options);
}

function panel(out, slot, F, x0, x1, y0, y1, depth, color) {
  quad4(
    out,
    slot,
    F.P(x0, y0, depth),
    F.P(x1, y0, depth),
    F.P(x1, y1, depth),
    F.P(x0, y1, depth),
    color,
  );
}

/** Continuous three-storey glazed fields separated by recessed, tapered brick piers. */
function curtain(out, F, bays, level, stairStart = false) {
  const width = F.length / bays;
  const base = 1.59;
  const top = 11.49;
  const heads = [4.28, 7.68];
  const first = stairStart ? width : 0;
  if (stairStart) panel(out, 'clear', F, 0, width, base, top, 0.055, pale);
  if (first < F.length - 0.001) panel(out, 'glass', F, first, F.length, base, top, 0.055, back);
  for (const h of heads) {
    panel(out, 'trim', F, 0, F.length, h - 0.47, h + 0.56, 0.084, frame);
  }
  for (let i = 1; i < bays; i++) {
    const x = i * width;
    const pierLo = 0.22;
    const pierHi = 0.13;
    // Foremost glass remains continuous at the corner and shoulders of the panels.
    quad4(
      out,
      'brick',
      F.P(x - pierLo, base, 0.102),
      F.P(x + pierLo, base, 0.102),
      F.P(x + pierHi, top, 0.102),
      F.P(x - pierHi, top, 0.102),
      brickLight,
    );
    if (level >= 2) {
      quad4(
        out,
        'brick',
        F.P(x - pierLo, base, -0.15),
        F.P(x - pierLo, base, 0.102),
        F.P(x - pierHi, top, 0.102),
        F.P(x - pierHi, top, -0.15),
        brick,
      );
      quad4(
        out,
        'brick',
        F.P(x + pierLo, base, 0.102),
        F.P(x + pierLo, base, -0.15),
        F.P(x + pierHi, top, -0.15),
        F.P(x + pierHi, top, 0.102),
        brick,
      );
    }
  }
  if (level === 0) return;
  const divisions = level === 1 ? 2 : 4;
  for (let i = 0; i < bays; i++) {
    for (let j = 0; j < divisions; j++) {
      if (j === 0 && i !== 0) continue;
      const x = (i + j / divisions) * width + 0.024;
      panel(out, 'trim', F, x - 0.023, x + 0.023, base, top, 0.107, frame);
    }
  }
  const rows =
    level === 1 ? [2.94, 6.37, 9.95] : [2.21, 2.95, 3.67, 5.38, 6.23, 7.04, 8.78, 9.59, 10.5];
  for (const h of rows) {
    panel(out, 'trim', F, 0, F.length, h - 0.024, h + 0.024, 0.112, frame);
  }
}

function clock(out, F, xc, yc, level) {
  const sides = [10, 16, 24, 32][level];
  const circle = (r, z) =>
    Array.from({ length: sides }, (_, i) => {
      const a = (2 * Math.PI * i) / sides;
      return F.P(xc + Math.cos(a) * r, yc + Math.sin(a) * r, z);
    });
  fan(out, 'trim', circle(0.51, 0.075), dark);
  fan(out, 'concrete', circle(0.425, 0.086), rgb('e6e1cb'));
  if (level === 0) return;
  for (const [dx, dy] of [
    [0.11, 0.27],
    [-0.22, -0.13],
  ]) {
    beam(out, 'trim', F.P(xc, yc, 0.096), F.P(xc + dx, yc + dy, 0.096), 0.035, 0.029, dark);
  }
  if (level < 2) return;
  for (let i = 0; i < 12; i++) {
    const a = (2 * Math.PI * i) / 12;
    beam(
      out,
      'trim',
      F.P(xc + 0.354 * Math.cos(a), yc + 0.354 * Math.sin(a), 0.098),
      F.P(xc + 0.402 * Math.cos(a), yc + 0.402 * Math.sin(a), 0.098),
      0.022,
      0.02,
      dark,
    );
  }
}

function entrance(out, level) {
  const F = way([-7.66, 0], [-3.77, 0]);
  box(out, 'brick', -7.66, -3.77, -4.12, 0, 0, 8.64, brick, { top: true });
  fbox(out, 'roof', F, -0.082, F.length + 0.082, 8.59, 8.74, -1.4, 0.12, roof);
  const x = F.length * 0.42;
  fbox(out, 'trim', F, x - 0.57, x + 0.58, 0.62, 2.65, -0.032, 0.031, dark);
  fbox(out, 'trim', F, x - 0.96, x + 0.97, 2.69, 2.84, -0.01, 0.71, frame);
  clock(out, F, F.length * 0.52, 7.22, level);
  for (let i = 0; i < 4; i++) {
    const d = (4 - i) * 0.36;
    fbox(
      out,
      'concrete',
      F,
      x - 1.19 + i * 0.062,
      x + 1.19 - i * 0.062,
      0.028 + i * 0.15,
      0.18 + i * 0.15,
      -0.05,
      d,
      stone,
    );
  }
  if (level === 0) return;
  for (const h of [1.76, 3.02, 4.43, 5.85, 7.28]) {
    panel(out, 'trim', F, 0, F.length, h, h + 0.031, 0.015, brickDark);
    const side = way([-3.77, 0], [-3.77, -4.12]);
    panel(out, 'trim', side, 0, side.length, h, h + 0.031, 0.015, brickDark);
  }
}

function cornerStairs(out, level) {
  box(out, 'concrete', -3.74, 0, -4.03, -0.01, 1.34, 1.51, stair);
  const flights = [
    [0.25, -3.39, -1.88, -3.89, -1.04],
    [1.95, -1.83, -0.29, -1.04, -3.89],
    [3.64, -3.39, -1.88, -3.89, -1.04],
    [5.31, -1.83, -0.29, -1.04, -3.89],
    [7.01, -3.39, -1.88, -3.89, -1.04],
    [8.68, -1.83, -0.29, -1.04, -3.89],
  ];
  for (const [y, x0, x1, start, end] of flights) {
    const steps = level === 0 ? 3 : level === 1 ? 6 : 10;
    const height = 1.67;
    const tread = (end - start) / steps;
    for (let i = 0; i < steps; i++) {
      const a = start + i * tread;
      const b = a + tread;
      const lower = y + (i * height) / steps;
      box(
        out,
        'concrete',
        x0,
        x1,
        Math.min(a, b),
        Math.max(a, b),
        lower - 0.1,
        lower + height / steps,
        stair,
      );
    }
    box(
      out,
      'concrete',
      x0 - 0.04,
      x1 + 0.04,
      end - 0.29,
      end + 0.37,
      y + height - 0.14,
      y + height,
      stair,
    );
    if (level < 2) continue;
    beam(
      out,
      'trim',
      point3(x1, y + 0.87, start),
      point3(x1, y + height + 0.87, end),
      0.058,
      0.058,
      frame,
    );
    for (let i = 0; i <= 4; i++) {
      const a = i / 4;
      const z = start + (end - start) * a;
      beam(
        out,
        'trim',
        point3(x1, y + a * height + 0.03, z),
        point3(x1, y + a * height + 0.87, z),
        0.035,
        0.035,
        frame,
      );
    }
  }
}

function mainWing(out, level) {
  const main = ring([
    [0, 0],
    [0.034, -45.45],
    [-40.02, -45.45],
    [-40.02, -36.55],
    [-8.91, -36.55],
    [-8.91, -4.03],
    [-7.67, -4.03],
    [-7.67, 0],
  ]);
  extrude(out, 'brick', main, 0.37, 1.59, brick, { top: false });
  extrude(out, 'brick', main, 11.49, 12.63, brickLight, {
    top: true,
    topSlot: 'roof',
    topColor: roof,
  });
  // Set the coping just proud of the brick attic band, with uninterrupted glazed corners below.
  const coping = ring([
    [0.12, 0.08],
    [0.12, -45.57],
    [-40.12, -45.57],
    [-40.12, -36.47],
    [-9.0, -36.47],
    [-9.0, -4.03],
    [-7.75, -4.03],
    [-7.75, 0.08],
  ]);
  extrude(out, 'roof', coping, 12.63, 12.73, roof);
  const front = way([0, 0], [0.034, -45.45]);
  curtain(out, front, 11, level, true);
  curtain(out, way([0.034, -45.45], [-40.02, -45.45]), 10, level);
  curtain(out, way([-3.76, 0], [0, 0]), 1, level, true);
  curtain(out, way([-40.02, -45.45], [-40.02, -36.55]), 2, level);
  curtain(out, way([-40.02, -36.55], [-8.91, -36.55]), 8, level);
  curtain(out, way([-8.91, -36.55], [-8.91, -4.03]), 8, level);
  curtain(out, way([-8.91, -4.03], [-7.67, 0]), 1, level);
  box(out, 'brick', -5.0, -3.37, -4.49, -4.08, 1.6, 11.48, brick);
  box(out, 'brick', -7.55, -3.7, -0.26, -0.035, 8.68, 11.49, brick);
  entrance(out, level);
  cornerStairs(out, level);

  if (level < 2) return;
  // Thin hardware above the courtyard end. Interior space is shown only behind the corner.
  for (const x of [-2.8, -5.43]) {
    beam(out, 'trim', point3(x, 12.72, -0.96), point3(x, 17.87, -0.96), 0.057, 0.057, frame);
  }
  for (const offset of [13.7, 29.9, 38.2]) {
    fbox(out, 'concrete', front, offset - 0.68, offset + 0.73, -0.01, 0.66, -0.03, 0.85, stone);
    fbox(out, 'trim', front, offset - 0.46, offset + 0.46, 0.67, 2.56, 0.078, 0.13, frame);
  }
}

function sawtoothWorkroom(out, level) {
  const workroom = rect(-40, -8.91, -36.55, -3.97);
  extrude(out, 'brick', workroom, 0.38, 4.5, brick, { top: false });
  const F = way([-40, -3.97], [-8.91, -3.97]);
  // The occupied lower workroom still reads as a long strip of glass beneath its yellow cornice.
  panel(out, 'glass', F, 0.22, F.length - 0.22, 1.45, 3.73, 0.039, back);
  for (let i = 1; i < F.length; i += level >= 2 ? 0.92 : 3.6) {
    panel(out, 'trim', F, i - 0.039, i + 0.039, 1.45, 3.73, 0.048, frame);
  }
  fbox(out, 'roof', F, 0, F.length, 3.69, 3.83, -0.06, 0.82, roof);

  const pitch = 31.09 / 5;
  for (let i = 0; i < 5; i++) {
    const a = -40 + pitch * i;
    const b = a + pitch;
    const crest = b - 0.46;
    const north = -36.55;
    const south = -3.97;
    const y0 = 4.5;
    const y1 = 7.1;
    quad4(
      out,
      'roof',
      point3(a, y0, south),
      point3(crest, y1, south),
      point3(crest, y1, north),
      point3(a, y0, north),
      terracotta,
    );
    quad4(
      out,
      'glass',
      point3(crest, y1, south),
      point3(b, y0, south),
      point3(b, y0, north),
      point3(crest, y1, north),
      back,
    );
    tri(out, 'brick', point3(a, y0, south), point3(b, y0, south), point3(crest, y1, south), brick);
    tri(out, 'brick', point3(b, y0, north), point3(a, y0, north), point3(crest, y1, north), brick);
    if (level < 2) continue;
    for (let z = north + 1; z < south; z += 2.7) {
      beam(
        out,
        'trim',
        point3(crest + 0.021, y1 + 0.011, z),
        point3(b + 0.021, y0 + 0.011, z),
        0.09,
        0.09,
        frame,
      );
    }
  }
}

function rearBlock(out, x0, x1, z0, z1, h, stories, tint, level) {
  box(out, 'brick', x0, x1, z0, z1, 0.38, h, tint, { topSlot: 'roof', topColor: roof });
  const F = way([x0, z1], [x1, z1]);
  const bays = Math.ceil(F.length / 3.85);
  for (let row = 0; row < stories; row++) {
    const floor = 0.44 + (row * (h - 0.84)) / stories;
    const aspect = Math.min((h - 0.84) / stories - 0.53, 1.58);
    for (let i = 0; i < bays; i++) {
      const x = (F.length * (i + 0.5)) / bays;
      const half = Math.min(0.8, F.length / bays / 3);
      panel(out, 'glass', F, x - half, x + half, floor + 0.45, floor + 0.45 + aspect, 0.021, dark);
      if (level >= 2) {
        panel(
          out,
          'trim',
          F,
          x - 0.024,
          x + 0.024,
          floor + 0.45,
          floor + 0.45 + aspect,
          0.036,
          frame,
        );
      }
    }
  }
}

function attachedRanges(out, level) {
  rearBlock(out, -121.61, -102.95, -42.32, -3.89, 5.37, 1, brick, level);
  rearBlock(out, -102.95, -90.59, -37.56, -3.89, 5.37, 1, brick, level);
  rearBlock(out, -90.59, -73.43, -56.41, -3.89, 14.2, 4, pale, level);
  rearBlock(out, -73.43, -40.02, -47.52, -3.95, 8.05, 2, brick, level);
  rearBlock(out, -63.22, -56.43, -57.22, -47.52, 7.62, 2, brick, level);
  rearBlock(out, -56.43, -40.02, -61.74, -47.52, 7.62, 2, brick, level);
  box(out, 'brick', -40.02, -8.91, -45.45, -36.55, 0.36, 4.49, brick, { top: false });
  const tower = point(-51.8, -56.6);
  lathe(
    out,
    'brick',
    tower,
    [
      [7.6, 1.56, 1.56],
      [13.83, 1.27, 1.27],
      [14.1, 1.48, 1.48],
    ],
    12,
    brick,
  );
  lathe(
    out,
    'trim',
    tower,
    [
      [14.07, 1.53, 1.53],
      [14.9, 1.53, 1.53],
    ],
    12,
    frame,
  );
  lathe(
    out,
    'brick',
    tower,
    [
      [14.9, 1.21, 1.21],
      [33.37, 0.58, 0.58],
      [33.62, 0.65, 0.65],
    ],
    level === 0 ? 8 : 16,
    brickLight,
  );
}

function build(sink, level) {
  const out = withFootprintCaps(sink);
  extrude(out, 'brick', site.outline, -0.53, 0.386, brickDark, { top: false });
  mainWing(out, level);
  sawtoothWorkroom(out, level);
  attachedRanges(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
