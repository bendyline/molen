import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  edge,
  face,
  mix,
  palette,
  panel,
  surface,
  up,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  gritstone: surface('wall', 'stone_sandstone_raw', 0.93),
  base: surface('foundation', 'stone_ashlar', 0.94),
  roof: surface('roof', 'slate', 0.87),
  timber: surface('trim', 'wood_plain', 0.74),
  windows: surface('window', 'window_grid', 0.46),
  doors: surface('door', 'wood_vertical', 0.81),
  metal: surface('trim', 'metal_painted', 0.72),
};

const C = palette({
  stone: 'a68f85',
  stoneDark: '998376',
  oldStone: 'a9958a',
  stoneRough: '8c8175',
  palePatch: 'baa295',
  coolPatch: 'a4968a',
  trimStone: 'b6a397',
  mortar: '989089',
  blockWarm: 'b39a8c',
  blockGray: 'a59992',
  blockRose: 'b89c8f',
  blockDark: '988477',
  roof: '727780',
  roofShade: '666d77',
  gutter: '77726b',
  frame: 'eee7cd',
  sash: 'dfd7c0',
  glassBright: '8e9aa5',
  glassDark: '667783',
  glassNeutral: '79838a',
  woodGreen: '35574a',
  darkGreen: '263f36',
  blackIron: '4f5554',
});
const { outline, baseElevation, yEave, yPeak, yardControls } = site;
const sign = areaSign(outline);
const ring = outline.map((a, i) => edge(a, outline[(i + 1) % outline.length], sign));
const [north] = ring;
const south = ring[5];
const stair = ring[3];
const courtStair = ring[2];
const rows = [3.93, 6.99, 10.03, 13.06];
const doorPositions = [0.08, 0.37, 0.64, 0.87];
const lights = [C.glassNeutral, C.glassDark, C.glassBright, C.glassDark, C.glassNeutral];
const grit = [
  C.stone,
  C.oldStone,
  C.blockWarm,
  C.blockGray,
  C.stone,
  C.blockDark,
  C.blockRose,
  C.oldStone,
];

const toward = (a, b, t) => a.map((p, i) => mix(p, b[i], t));
function apsidalOutline(lod) {
  return outline.flatMap((point, i) => {
    if (i === 0 || i === 6 || lod === 0) return [point];
    const prev = outline[i - 1],
      next = outline[i + 1];
    const distance = lod === 1 ? 0.31 : 0.59;
    const from = toward(point, prev, distance / Math.hypot(point[0] - prev[0], point[1] - prev[1]));
    const to = toward(point, next, distance / Math.hypot(point[0] - next[0], point[1] - next[1]));
    const count = lod >= 2 ? 4 : 2;
    return Array.from({ length: count }, (_, step) => {
      const t = step / (count - 1);
      return toward(toward(from, point, t), toward(point, to, t), t);
    });
  });
}

function stoneCourses(out, wall, wallIndex, lod) {
  if (lod < 2) return;
  const spacing = lod === 2 ? 0.61 : 0.303;
  const count = Math.ceil((yEave - 0.64) / spacing);
  for (let j = 0; j < count; j++) {
    const y0 = 0.64 + j * spacing + 0.007;
    const y1 = Math.min(yEave, y0 + spacing - 0.014);
    if (y1 - y0 < 0.02) continue;
    let x = 0.017;
    for (let k = 0; x < wall.length - 0.045; k++) {
      const hash = (wallIndex * 17 + j * 193 + k * 277 + j * k * 19) % 365;
      const width = (lod === 2 ? 1.03 : 0.51) + hash * (lod === 2 ? 0.0019 : 0.00098);
      const edge = Math.min(wall.length - 0.016, x + width);
      panel(out, 'gritstone', wall, x, edge, y0, y1, 0.007, grit[hash % grit.length]);
      x = edge + 0.013;
    }
  }
}

function sash(out, wall, x, base, width, height, index, lod) {
  const a = x - width / 2,
    b = x + width / 2,
    top = base + height;
  panel(out, 'gritstone', wall, a - 0.097, b + 0.097, base - 0.1, top + 0.13, 0.027, C.trimStone);
  panel(out, 'timber', wall, a, b, base, top, 0.053, C.frame);
  panel(
    out,
    'windows',
    wall,
    a + 0.06,
    b - 0.06,
    base + 0.069,
    top - 0.069,
    0.072,
    lights[index % lights.length],
  );
  if (lod === 0) return;
  panel(
    out,
    'timber',
    wall,
    a + 0.049,
    b - 0.049,
    base + height * 0.47,
    base + height * 0.47 + 0.049,
    0.09,
    C.frame,
  );
  if (lod >= 2) {
    const segments = lod === 2 ? 2 : 4;
    for (let j = 1; j < segments; j++) {
      const split = mix(a + 0.063, b - 0.063, j / segments);
      panel(
        out,
        'timber',
        wall,
        split - 0.019,
        split + 0.019,
        base + 0.071,
        top - 0.072,
        0.091,
        C.sash,
      );
    }
    if (lod >= 3) {
      for (const h of [0.23, 0.74]) {
        const y = mix(base + 0.063, top - 0.063, h);
        panel(out, 'timber', wall, a + 0.068, b - 0.068, y - 0.018, y + 0.018, 0.094, C.sash);
      }
    }
    panel(
      out,
      'gritstone',
      wall,
      a - 0.122,
      b + 0.122,
      base - 0.089,
      base - 0.032,
      0.104,
      C.trimStone,
    );
  }
}

function door(out, wall, x, y, width, top, lod, muted) {
  const a = x - width / 2,
    b = x + width / 2;
  panel(out, 'gritstone', wall, a - 0.13, b + 0.13, y, top + 0.16, 0.025, C.trimStone);
  panel(out, 'doors', wall, a, b, y, top, 0.045, muted ? C.darkGreen : C.woodGreen);
  if (lod >= 2) {
    panel(out, 'timber', wall, a + 0.042, a + 0.085, y + 0.03, top - 0.04, 0.072, C.woodGreen);
    panel(out, 'timber', wall, b - 0.079, b - 0.036, y + 0.03, top - 0.04, 0.072, C.woodGreen);
    panel(out, 'metal', wall, b - 0.25, b - 0.15, y + 0.98, y + 1.03, 0.083, C.blackIron);
  }
  if (lod >= 1) {
    const tread = [
      wall.p(a - 0.18, y + 0.01, 0.012),
      wall.p(b + 0.18, y + 0.01, 0.012),
      wall.p(b + 0.18, y + 0.01, 0.37),
      wall.p(a - 0.18, y + 0.01, 0.37),
    ];
    face(out, 'base', tread, up, C.coolPatch);
    panel(out, 'base', wall, a - 0.18, b + 0.18, y - 0.09, y + 0.01, 0.371, C.coolPatch);
  }
}

function roof(out, lod, body) {
  const eave = body.map(([x, z]) => [x + Math.sign(x) * 0.15, z + Math.sign(z) * 0.17]);
  const ridgeW = [-14.8, yPeak, 0.49],
    ridgeE = [15.45, yPeak, 0.14];
  const last = eave.length - 1;
  const point = (i) => at(eave[i], yEave);
  face(out, 'roof', [point(0), point(1), ridgeE, ridgeW], up, C.roof);
  face(out, 'roof', [point(last - 1), point(last), ridgeW, ridgeE], up, C.roofShade);
  face(out, 'roof', [point(last), point(0), ridgeW], up, C.roof);
  for (let i = 1; i < last - 1; i++) {
    face(out, 'roof', [point(i), point(i + 1), ridgeE], up, i < last / 2 ? C.roof : C.roofShade);
  }
  if (lod >= 1) beam(out, 'roof', ridgeW, ridgeE, 0.096, 0.138, C.roofShade);
  for (let i = 0; i < eave.length; i++) {
    const g = edge(eave[i], eave[(i + 1) % eave.length], sign);
    panel(out, 'metal', g, 0, g.length, yEave - 0.09, yEave + 0.006, 0.038, C.gutter);
  }
}

function build(out, lod) {
  const rounded = apsidalOutline(lod);
  for (const [i, a] of rounded.entries()) {
    const w = edge(a, rounded[(i + 1) % rounded.length], sign);
    panel(out, 'base', w, 0, w.length, baseElevation, 0.64, 0, C.stoneRough);
    panel(
      out,
      'gritstone',
      w,
      0,
      w.length,
      0.64,
      yEave,
      0,
      lod >= 2 ? C.mortar : i === 0 ? C.stone : i === rounded.length - 2 ? C.stoneDark : C.oldStone,
    );
    stoneCourses(out, w, i, lod);
  }
  roof(out, lod, rounded);

  for (const [w, front] of [
    [north, true],
    [south, false],
  ]) {
    const span = w.length - (front ? 1.78 : 2.06);
    for (let j = 0; j < 12; j++) {
      const x = (w.length - span) / 2 + ((j + 0.5) * span) / 12;
      for (const [row, y] of rows.entries()) {
        sash(out, w, x, y, row === 3 ? 1.09 : 1.14, row === 3 ? 1.41 : 1.52, j + row * 2, lod);
      }
      if (
        front &&
        [0, 2, 4, 6, 7, 10].includes(j) &&
        doorPositions.every((t) => Math.abs(w.length * t - x) > 1.32)
      ) {
        sash(out, w, x, 1.18, 1.03, 1.22, j + 1, lod);
      }
    }
    if (lod >= 1)
      for (const t of [0.145, 0.84]) {
        const x = w.length * t;
        beam(
          out,
          'metal',
          w.p(x, 0.13, 0.108),
          w.p(x, yEave - 0.04, 0.108),
          0.085,
          0.085,
          C.blackIron,
        );
      }
  }

  for (const [j, t] of doorPositions.entries()) {
    const x = north.length * t,
      y = yardControls[j].thresholdModelY;
    door(out, north, x, y, j === 2 ? 1.52 : 1.18, y + (j === 2 ? 2.55 : 2.34), lod, j === 0);
  }
  const southDoor = south.length * 0.42;
  door(out, south, southDoor, -0.05, 1.0, 2.15, lod, true);
  for (const t of [0.25, 0.62]) {
    const x = south.length * t;
    panel(out, 'gritstone', south, x - 0.58, x + 0.58, 1.01, 2.48, 0.018, C.palePatch);
  }
  for (const [i, y] of [2.77, 5.61, 8.36, 11.02, 13.25].entries()) {
    sash(out, courtStair, courtStair.length * 0.36, y, 0.97, 1.25, i + 2, lod);
  }
  door(out, courtStair, courtStair.length * 0.36, -0.31, 1.06, 2.02, lod, true);
  for (const [i, y] of [1.08, 3.55].entries())
    sash(out, stair, stair.length * 0.68, y, 0.97, 1.26, i + 1, lod);

  if (lod >= 1) {
    // Small areas of weathering and repointing on the north courtyard elevation.
    for (const [a, b, low, top, tint] of [
      [0.258, 0.413, 9.26, 10.5, C.palePatch],
      [0.29, 0.315, 0.63, 3.43, C.coolPatch],
      [0.545, 0.586, 6.17, 7.17, C.coolPatch],
      [0.646, 0.733, 1.62, 2.85, C.palePatch],
    ]) {
      panel(out, 'gritstone', north, north.length * a, north.length * b, low, top, 0.013, tint);
    }
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
