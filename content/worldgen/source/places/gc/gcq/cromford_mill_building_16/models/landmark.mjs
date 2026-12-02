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
  wall: surface('wall', 'stone_sandstone_raw', 0.94),
  foundation: surface('foundation', 'stone_ashlar', 0.97),
  slate: surface('roof', 'slate', 0.89),
  frames: surface('trim', 'wood_plain', 0.72),
  windows: surface('window', 'window_grid', 0.5),
  doors: surface('door', 'wood_vertical', 0.79),
  gutter: surface('trim', 'metal_painted', 0.74),
};
const C = palette({
  grit: '978a84',
  putty: '8b7f78',
  brown: '968b86',
  rose: 'a38c84',
  mute: '998e88',
  dark: '887a75',
  mortar: '938b84',
  ashlar: 'a99e92',
  shade: '827973',
  slate: '6f747a',
  slateDark: '666971',
  lead: '7f858c',
  cream: 'ede7d9',
  frame: 'e0dbcf',
  glass: '657078',
  glassCool: '77818a',
  darkGreen: '375449',
  green: '4b6355',
  iron: '4f5353',
  warehouse: '405249',
  black: '4c524c',
});
const { outline, eave, peak, baseElevation, yardControls } = site;
const sign = areaSign(outline),
  yard = edge(outline[8], outline[0], sign),
  road = edge(outline[1], outline[2], sign);
const walls = outline.map((a, i) => edge(a, outline[(i + 1) % outline.length], sign));
const tints = [C.grit, C.putty, C.brown, C.rose, C.brown, C.mute, C.dark, C.grit];

function weatheredGrit(out, w, i, lod) {
  if (lod < 2) return;
  const course = lod === 2 ? 0.43 : 0.245;
  const stride = lod === 2 ? 0.94 : 0.52;
  for (let row = 0, base = 0.36; base < eave - 0.15; row++, base += course) {
    for (
      let col = 0, a = 0.022 + ((row % 2) * stride) / 2;
      a < w.length - 0.073;
      col++, a += stride
    ) {
      const key =
        (Math.imul(row + 2, 0x85ebca6b) ^
          Math.imul(col + 9, 0x9e3779b1) ^
          Math.imul(i + 3, 0xc2b2ae35)) >>>
        12;
      const right = Math.min(w.length - 0.022, a + stride - 0.018),
        top = Math.min(eave - 0.095, base + course - 0.018);
      if (top - base < 0.04) continue;
      panel(
        out,
        'wall',
        w,
        a,
        right,
        base,
        top,
        0.009 + (key % 3) * 0.001,
        tints[key % tints.length],
      );
    }
  }
}

function opening(out, w, x, base, width, height, index, lod, sash = false) {
  const a = x - width / 2,
    b = x + width / 2,
    top = base + height;
  panel(out, 'wall', w, a - 0.095, b + 0.095, base - 0.13, top + 0.118, 0.032, C.ashlar);
  panel(out, 'frames', w, a, b, base, top, 0.052, C.cream);
  panel(
    out,
    'windows',
    w,
    a + 0.057,
    b - 0.057,
    base + 0.071,
    top - 0.054,
    0.071,
    index % 4 === 0 ? C.glassCool : C.glass,
  );
  if (lod === 0) return;
  panel(out, 'frames', w, x - 0.023, x + 0.023, base + 0.07, top - 0.06, 0.086, C.frame);
  panel(out, 'wall', w, a - 0.13, b + 0.13, base - 0.102, base - 0.045, 0.09, C.ashlar);
  if (sash) {
    panel(
      out,
      'frames',
      w,
      a + 0.069,
      b - 0.069,
      base + height * 0.48,
      base + height * 0.48 + 0.042,
      0.091,
      C.cream,
    );
    if (lod >= 2)
      for (const t of [0.24, 0.76]) {
        const h = base + height * t;
        panel(out, 'frames', w, a + 0.069, b - 0.069, h - 0.013, h + 0.013, 0.092, C.frame);
        const u = mix(a + 0.059, b - 0.059, t);
        panel(out, 'frames', w, u - 0.014, u + 0.014, base + 0.072, top - 0.06, 0.091, C.frame);
      }
  }
}

function entrance(out, w, x, width, base, height, wide, lod) {
  const a = x - width / 2,
    b = x + width / 2,
    top = base + height;
  panel(out, 'foundation', w, a - 0.13, b + 0.13, base - 0.11, top + 0.18, 0.029, C.ashlar);
  panel(out, 'doors', w, a, b, base, top, 0.064, wide ? C.warehouse : C.darkGreen);
  panel(out, 'frames', w, a - 0.016, b + 0.016, top, top + 0.12, 0.08, C.green);
  if (lod >= 1) {
    for (const f of wide ? [0.07, 0.52, 0.93] : [0.08, 0.9]) {
      const u = mix(a, b, f);
      panel(out, 'doors', w, u - 0.027, u + 0.027, base + 0.08, top - 0.054, 0.086, C.green);
    }
    panel(out, 'gutter', w, x + 0.04, x + 0.13, base + 1.08, base + 1.125, 0.095, C.iron);
    face(
      out,
      'foundation',
      [
        w.p(a - 0.18, base + 0.014, 0.015),
        w.p(b + 0.18, base + 0.014, 0.015),
        w.p(b + 0.18, base + 0.014, 0.34),
        w.p(a - 0.18, base + 0.014, 0.34),
      ],
      up,
      C.ashlar,
    );
    panel(out, 'foundation', w, a - 0.18, b + 0.18, base - 0.16, base + 0.014, 0.34, C.ashlar);
  }
}

function court(out, lod) {
  for (let bay = 0; bay < 9; bay++) {
    const x = (yard.length * (bay + 0.5)) / 9;
    opening(out, yard, x, 4.37, 0.98, 1.2, bay, lod);
    if (bay === 4) {
      panel(out, 'wall', yard, x - 0.68, x + 0.68, 6.95, 8.65, 0.03, C.ashlar);
      panel(out, 'doors', yard, x - 0.58, x + 0.58, 7.01, 8.52, 0.062, C.darkGreen);
      if (lod >= 1) panel(out, 'doors', yard, x - 0.032, x + 0.032, 7.05, 8.47, 0.077, C.green);
    } else opening(out, yard, x, 7.54, 0.97, 1.12, bay + 1, lod);
    if (bay === 1 || bay === 4 || bay === 8) {
      const k = bay === 1 ? 0 : bay === 4 ? 1 : 2;
      entrance(
        out,
        yard,
        x,
        bay === 4 ? 2.25 : 1.07,
        yardControls[k].thresholdModelY,
        bay === 4 ? 2.94 : 2.21,
        bay === 4,
        lod,
      );
    } else
      opening(out, yard, x, bay > 6 ? 1.13 : 0.76, bay > 6 ? 0.98 : 1.11, 1.38, bay + 4, lod, true);
  }
}

function roadside(out, lod) {
  for (let j = 0; j < 9; j++) {
    const x = (road.length * (j + 0.58)) / 9.15;
    opening(out, road, x, 7.53, 0.96, 1.1, j, lod);
  }
  for (const f of [0.76, 0.91]) opening(out, road, road.length * f, 0.94, 1.23, 1.47, 2, lod, true);
  const roadShoulder = walls[4],
    yardShoulder = walls[7];
  for (const [w, x] of [
    [roadShoulder, 0.52],
    [yardShoulder, 0.55],
  ]) {
    if (w.length < 1.25) continue;
    opening(out, w, w.length * x, 7.48, 0.67, 1.04, 1, lod);
    opening(out, w, w.length * x, 4.41, 0.71, 1.07, 2, lod);
  }
}

function roof(out, lod) {
  const edgePoints = outline.map(([x, z], i) => [x - (i < 2 ? 0 : 0.14), z + Math.sign(z) * 0.17]);
  const ridgeEast = [
    (edgePoints[0][0] + edgePoints[1][0]) / 2,
    peak,
    (edgePoints[0][1] + edgePoints[1][1]) / 2,
  ];
  const ridgeWest = [-2.13, peak, -0.05];
  const top = (i) => at(edgePoints[i], eave);
  face(out, 'slate', [top(8), top(0), ridgeEast, ridgeWest], up, C.slateDark);
  face(out, 'slate', [top(1), top(2), ridgeWest, ridgeEast], up, C.slate);
  face(out, 'wall', [top(0), top(1), ridgeEast], [1, 0, 0], C.grit);
  for (let i = 2; i < 8; i++)
    face(out, 'slate', [top(i), top(i + 1), ridgeWest], up, i < 5 ? C.slate : C.slateDark);
  if (lod >= 1) beam(out, 'slate', ridgeWest, ridgeEast, 0.105, 0.1, C.lead);
  for (let i = 1; i < walls.length; i++) {
    const fascia = edge(edgePoints[i], edgePoints[(i + 1) % walls.length], sign);
    panel(out, 'gutter', fascia, 0, fascia.length, eave - 0.087, eave + 0.009, 0.022, C.iron);
  }
}

function build(out, lod) {
  for (const [i, w] of walls.entries()) {
    panel(out, 'foundation', w, 0, w.length, baseElevation, 0.33, 0, C.dark);
    panel(
      out,
      'wall',
      w,
      0,
      w.length,
      0.33,
      eave,
      0,
      lod >= 2 ? C.mortar : i === 0 ? C.brown : C.grit,
    );
    if (i !== 0) weatheredGrit(out, w, i, lod);
    if (lod >= 1 && i !== 0)
      panel(out, 'wall', w, 0, w.length, eave - 0.138, eave - 0.021, 0.014, C.shade);
  }
  roof(out, lod);
  court(out, lod);
  roadside(out, lod);
  if (lod >= 1) {
    for (const [w, t, lo, hi] of [
      [yard, 0.087, 0.07, eave],
      [yard, 0.842, 0.03, eave],
      [road, 0.24, 0.06, eave],
      [road, 0.962, 0.06, eave],
    ]) {
      const x = w.length * t;
      beam(out, 'gutter', w.p(x, lo, 0.093), w.p(x, hi, 0.093), 0.077, 0.077, C.iron);
    }
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
