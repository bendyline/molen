import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  areaSign,
  at,
  block,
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
  stone: surface('wall', 'stone_sandstone_raw', 0.94),
  ashlar: surface('foundation', 'stone_ashlar', 0.95),
  slate: surface('roof', 'slate', 0.87),
  trim: surface('trim', 'wood_plain', 0.74),
  glass: surface('window', 'window_grid', 0.51),
  door: surface('door', 'wood_vertical', 0.81),
  metal: surface('trim', 'metal_painted', 0.77),
};
const C = palette({
  grit: '8f837c',
  plinth: '85796d',
  stone: '92857c',
  cool: '89807a',
  warm: '9a877e',
  faded: '988c84',
  damp: '887c75',
  lintel: 'aaa094',
  cream: 'ece7dc',
  wood: 'ded7ca',
  pane: '667178',
  paneCool: '74808b',
  metal: '4f5454',
  gate: '435d4e',
  gateDark: '344c40',
  gateMuted: '506458',
  slate: '6b7077',
  sheltered: '626972',
  lead: '7c7d7e',
  flue: '574c47',
  pot: '9c6250',
  rim: 'a47664',
});
const { outline, baseElevation, eave, peak, slope, yardControls } = site;
const sign = areaSign(outline),
  walls = outline.map((p, i) => edge(p, outline[(i + 1) % outline.length], sign));
const [east, road, west, yard] = walls;
const eaves = [eave + slope, eave + slope, eave, eave];
const grit = [C.stone, C.cool, C.warm, C.stone, C.damp, C.cool, C.faded, C.grit];
const mid = (a, b) => a.map((n, i) => (n + b[i]) / 2);

function shell(out, lod) {
  for (const [i, w] of walls.entries()) {
    const yA = eaves[i],
      yB = eaves[(i + 1) % walls.length];
    panel(out, 'ashlar', w, 0, w.length, baseElevation, 0.29, 0, C.plinth);
    face(
      out,
      'stone',
      [w.p(0, 0.29), w.p(w.length, 0.29), w.p(w.length, yB), w.p(0, yA)],
      w.normal,
      C.grit,
    );
    if (lod >= 1) {
      panel(out, 'stone', w, 0.03, w.length - 0.032, 0.31, 0.61, 0.011, C.plinth);
    }
    if (lod < 2 || i % 2 === 0) continue;
    const course = lod === 2 ? 0.41 : 0.23,
      stride = lod === 2 ? 0.86 : 0.49;
    for (let row = 0, y = 0.64; y < eave - 0.145; row++, y += course) {
      for (
        let col = 0, a = 0.017 + ((row % 2) * stride) / 2;
        a < w.length - 0.055;
        col++, a += stride
      ) {
        const key =
          (Math.imul(row + 1, 0x9e3779b1) ^
            Math.imul(col + 7, 0xc2b2ae35) ^
            Math.imul(i + 1, 0x85ebca6b)) >>>
          16;
        const b = Math.min(w.length - 0.018, a + stride - 0.014),
          top = Math.min(eave - 0.094, y + course - 0.014);
        if (top - y > 0.035)
          panel(out, 'stone', w, a, b, y, top, 0.012 + (key % 3) * 0.001, grit[key % grit.length]);
      }
    }
  }
}

function sash(out, w, x, y, height, i, lod) {
  const a = x - 0.53,
    b = x + 0.53,
    top = y + height;
  panel(out, 'stone', w, a - 0.103, b + 0.103, y - 0.145, top + 0.113, 0.026, C.lintel);
  panel(out, 'trim', w, a, b, y, top, 0.053, C.cream);
  panel(
    out,
    'glass',
    w,
    a + 0.07,
    b - 0.07,
    y + 0.061,
    top - 0.064,
    0.072,
    i % 3 === 1 ? C.paneCool : C.pane,
  );
  if (lod < 1) return;
  const yMid = y + height * 0.48;
  panel(out, 'trim', w, a + 0.062, b - 0.062, yMid - 0.022, yMid + 0.022, 0.087, C.cream);
  if (lod >= 2) {
    for (const t of [0.25, 0.5, 0.75]) {
      const x = mix(a + 0.064, b - 0.064, t);
      panel(out, 'trim', w, x - 0.014, x + 0.014, y + 0.059, top - 0.056, 0.09, C.wood);
    }
    for (const t of [0.255, 0.755]) {
      const h = y + height * t;
      panel(out, 'trim', w, a + 0.067, b - 0.067, h - 0.012, h + 0.012, 0.092, C.wood);
    }
    panel(out, 'ashlar', w, a - 0.115, b + 0.115, y - 0.116, y - 0.054, 0.086, C.lintel);
  }
}

function door(out, x, y, lod, back) {
  const a = x - 0.56,
    b = x + 0.56,
    top = y + 2.23;
  panel(out, 'ashlar', yard, a - 0.106, b + 0.106, y - 0.072, top + 0.143, 0.03, C.lintel);
  panel(out, 'door', yard, a, b, y, top, 0.06, back ? C.gateDark : C.gate);
  if (lod >= 1) {
    panel(out, 'metal', yard, x + 0.17, x + 0.244, y + 0.98, y + 1.036, 0.082, C.metal);
    panel(out, 'door', yard, a + 0.05, a + 0.087, y + 0.061, top - 0.035, 0.079, C.gateMuted);
    face(
      out,
      'ashlar',
      [
        yard.p(a - 0.142, y + 0.013, 0.021),
        yard.p(b + 0.142, y + 0.013, 0.021),
        yard.p(b + 0.142, y + 0.013, 0.276),
        yard.p(a - 0.142, y + 0.013, 0.276),
      ],
      up,
      C.lintel,
    );
    panel(out, 'ashlar', yard, a - 0.142, b + 0.142, y - 0.1, y + 0.013, 0.276, C.lintel);
  }
}

function bays(out, lod) {
  for (let i = 0; i < 4; i++) {
    const x = (yard.length * (i + 0.5)) / 4;
    sash(out, yard, x, 4.52, 1.32, i, lod);
    sash(out, yard, x, 7.67, 1.35, i + 2, lod);
    if (i === 0 || i === 3)
      door(out, x, yardControls[i === 0 ? 0 : 1].thresholdModelY, lod, i === 3);
    else sash(out, yard, x, 1.13, 1.43, i, lod);
  }
  for (let i = 0; i < 5; i++) {
    const x = (road.length * (i + 0.5)) / 5;
    sash(out, road, x, 4.66, 1.28, i + 3, lod);
    sash(out, road, x, 7.72, 1.36, i + 4, lod);
    panel(out, 'ashlar', road, x - 0.197, x + 0.197, 3.22, 3.54, 0.026, C.lintel);
    panel(out, 'metal', road, x - 0.147, x + 0.147, 3.267, 3.485, 0.043, C.metal);
    if (lod >= 2) {
      for (const d of [-0.061, 0, 0.061])
        panel(out, 'metal', road, x + d - 0.008, x + d + 0.008, 3.274, 3.478, 0.055, C.lead);
    }
  }
}

function chimneyPot(out, x, z, y, lod) {
  const n = lod <= 1 ? 6 : 10;
  const ring = (r, h, j) => [
    x + r * Math.cos((j * 2 * Math.PI) / n),
    h,
    z + r * Math.sin((j * 2 * Math.PI) / n),
  ];
  for (let i = 0; i < n; i++) {
    const a = ring(0.115, y, i),
      b = ring(0.115, y, i + 1),
      c = ring(0.125, y + 0.33, i + 1),
      d = ring(0.125, y + 0.33, i);
    face(out, 'stone', [a, b, c, d], [a[0] + b[0] - 2 * x, 0, a[2] + b[2] - 2 * z], C.pot);
    face(out, 'stone', [d, c, ring(0.085, y + 0.331, i + 1), ring(0.085, y + 0.331, i)], up, C.rim);
    if (lod >= 2)
      face(
        out,
        'metal',
        [ring(0.085, y + 0.278, i), ring(0.085, y + 0.278, i + 1), [x, y + 0.278, z]],
        up,
        C.flue,
      );
  }
}

function roof(out, lod) {
  const [ne, se, sw, nw] = outline;
  const e = [at(ne, eave + slope), at(se, eave + slope), at(sw, eave), at(nw, eave)];
  const rw = at(mid(sw, nw), peak),
    re = at(mid(ne, se), peak + slope + 0.09);
  face(out, 'slate', [e[3], e[0], re, rw], up, C.sheltered);
  face(out, 'slate', [e[1], e[2], rw, re], up, C.slate);
  face(out, 'stone', [e[0], e[1], re], east.normal, C.grit);
  face(out, 'stone', [e[2], e[3], rw], west.normal, C.grit);
  for (const i of [1, 3]) {
    const w = walls[i],
      start = eaves[i],
      end = eaves[(i + 1) % 4];
    face(
      out,
      'metal',
      [
        w.p(0, start - 0.08, 0.077),
        w.p(w.length, end - 0.08, 0.077),
        w.p(w.length, end + 0.029, 0.077),
        w.p(0, start + 0.029, 0.077),
      ],
      w.normal,
      C.metal,
    );
  }
  if (lod >= 1) beam(out, 'slate', rw, re, 0.082, 0.105, C.lead);
  const [x, y, z] = rw.map((n, i) => mix(n, re[i], 0.135));
  block(out, 'stone', x - 0.335, y - 0.54, z - 0.484, 0.67, 1.51, 0.658, C.damp);
  block(out, 'ashlar', x - 0.385, y + 0.96, z - 0.544, 0.77, 0.139, 0.783, C.plinth);
  for (const d of [-0.19, 0.16]) chimneyPot(out, x + d, z - 0.16, y + 1.095, lod);
}

function build(out, lod) {
  shell(out, lod);
  roof(out, lod);
  bays(out, lod);
  if (lod >= 1)
    for (const [w, t] of [
      [road, 0.964],
      [yard, 0.044],
    ]) {
      const x = w.length * t;
      beam(out, 'metal', w.p(x, 0.12, 0.092), w.p(x, eave - 0.03, 0.092), 0.077, 0.077, C.metal);
    }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
