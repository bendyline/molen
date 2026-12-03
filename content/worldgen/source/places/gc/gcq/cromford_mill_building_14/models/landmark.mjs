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
  stone: surface('wall', 'stone_sandstone_raw', 0.94),
  ashlar: surface('foundation', 'stone_ashlar', 0.95),
  slate: surface('roof', 'slate', 0.87),
  trim: surface('trim', 'wood_plain', 0.74),
  glass: surface('window', 'window_grid', 0.51),
  door: surface('door', 'wood_vertical', 0.81),
  metal: surface('trim', 'metal_painted', 0.77),
};
const C = palette({
  grit: '91837d',
  plinth: '83796e',
  stone: '92857e',
  cool: '8c827d',
  warm: '9a8780',
  faded: '978b85',
  damp: '887d76',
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
    if (lod < 2 || i === 2) continue;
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

function door(out, w, x, y, lod, back) {
  const a = x - 0.56,
    b = x + 0.56,
    top = y + 2.23;
  panel(out, 'ashlar', w, a - 0.106, b + 0.106, y - 0.072, top + 0.143, 0.03, C.lintel);
  panel(out, 'door', w, a, b, y, top, 0.06, back ? C.gateDark : C.gate);
  if (lod >= 1) {
    panel(out, 'metal', w, x + 0.17, x + 0.244, y + 0.98, y + 1.036, 0.082, C.metal);
    panel(out, 'door', w, a + 0.05, a + 0.087, y + 0.061, top - 0.035, 0.079, C.gateMuted);
    face(
      out,
      'ashlar',
      [
        w.p(a - 0.142, y + 0.013, 0.021),
        w.p(b + 0.142, y + 0.013, 0.021),
        w.p(b + 0.142, y + 0.013, 0.276),
        w.p(a - 0.142, y + 0.013, 0.276),
      ],
      up,
      C.lintel,
    );
    panel(out, 'ashlar', w, a - 0.142, b + 0.142, y - 0.1, y + 0.013, 0.276, C.lintel);
  }
}

function grille(out, w, x, y, lod) {
  panel(out, 'ashlar', w, x - 0.187, x + 0.187, y - 0.041, y + 0.284, 0.026, C.lintel);
  panel(out, 'metal', w, x - 0.134, x + 0.134, y, y + 0.243, 0.046, C.metal);
  if (lod >= 2)
    for (const d of [-0.061, 0, 0.061])
      panel(out, 'metal', w, x + d - 0.008, x + d + 0.008, y + 0.021, y + 0.232, 0.056, C.lead);
}

function bays(out, lod) {
  for (let i = 0; i < 7; i++) {
    const x = (yard.length * (i + 0.5)) / 7;
    sash(out, yard, x, 4.65, 1.41, i, lod);
    sash(out, yard, x, 8.04, 1.36, i + 2, lod);
    if (i === 0 || i === 6)
      door(out, yard, x, yardControls[i === 0 ? 0 : 1].thresholdModelY, lod, i === 6);
    if (i === 1 || i === 2 || i === 5) sash(out, yard, x, 1.23, 1.37, i, lod);
  }
  for (let i = 0; i < 7; i++) {
    const x = (road.length * (i + 0.5)) / 7;
    sash(out, road, x, 4.71, 1.29, i + 3, lod);
    sash(out, road, x, 8.02, 1.33, i + 4, lod);
    if (i === 0) sash(out, road, x, 1.25, 1.41, i + 1, lod);
    if (i === 1) door(out, road, x, yardControls[2].thresholdModelY, lod, false);
    grille(out, road, x, 3.35, lod);
  }
  door(out, east, east.length * 0.5, yardControls[3].thresholdModelY, lod, true);
  for (const t of [0.256, 0.742]) {
    const x = east.length * t;
    const y = yardControls[3].thresholdModelY + 1.19;
    sash(out, east, x, y, 1.17, 1, lod < 2 ? lod : 1);
    if (lod >= 1)
      panel(out, 'trim', east, x - 0.017, x + 0.017, y + 0.055, y + 1.116, 0.086, C.cream);
    for (const dx of [-0.233, 0.233]) grille(out, east, x + dx, y + 1.36, lod);
  }
}

function roof(out, lod) {
  const [ne, se, sw, nw] = outline;
  const e = [at(ne, eave + slope), at(se, eave + slope), at(sw, eave), at(nw, eave)];
  const rw = at(mid(sw, nw), peak);
  const [eastX, eastZ] = mid(ne, se);
  const re = [eastX - 3.75, peak + slope, eastZ - 0.084];
  face(out, 'slate', [e[3], e[0], re, rw], up, C.sheltered);
  face(out, 'slate', [e[1], e[2], rw, re], up, C.slate);
  face(out, 'slate', [e[0], e[1], re], up, C.slate);
  face(out, 'stone', [e[2], e[3], rw], west.normal, C.grit);
  for (const i of [0, 1, 3]) {
    const w = walls[i],
      start = eaves[i],
      end = eaves[(i + 1) % 4];
    face(
      out,
      'metal',
      [
        w.p(0, start - 0.08, 0.079),
        w.p(w.length, end - 0.08, 0.079),
        w.p(w.length, end + 0.029, 0.079),
        w.p(0, start + 0.029, 0.079),
      ],
      w.normal,
      C.metal,
    );
  }
  if (lod >= 1) beam(out, 'slate', rw, re, 0.082, 0.101, C.lead);
}

function build(out, lod) {
  shell(out, lod);
  roof(out, lod);
  bays(out, lod);
  if (lod >= 1)
    for (const [w, t] of [
      [road, 0.962],
      [yard, 0.047],
      [east, 0.051],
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
