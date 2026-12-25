/**
 * Column of Marcus Aurelius, Piazza Colonna, Rome (finished by AD 193): the marble shaft wound with the deep relief
 * of the wars on the Danube in 21 turns, on the tall pedestal that Domenico Fontana dressed in new marble in 1589,
 * under a square platform with a railing, a round turret and the bronze Saint Paul with his sword.
 *
 * Frame (footprint.json): the origin is on the axis of the column, +Z runs south, square to the side with the
 * inscription of Sixtus V, +X east to Via del Corso. Y = 0 is the square. The column's own heights are its published
 * courses; the pedestal's divisions, the turret and the statue are scaled from distant photographs. One recipe
 * draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam, beamPath, sphere } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  marble: { slot: 'wall', graph: 'stone_marble', roughness: 0.84 },
  relief: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.9 },
  bronze: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.65, metallic: 0.15 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const MARBLE = rgb('cfc3b0'),
  DRESSED = rgb('d6ccbd'), // Fontana's facing
  PALE = rgb('ddd4c5'),
  WORN = rgb('b7aa95'),
  RIDGE = rgb('d9cebb'),
  FIGURE = rgb('c4b69f'),
  FIGURE2 = rgb('d7cab5'),
  SHADE = rgb('ab9d87'),
  GROUND = rgb('bfb29c'), // of the reliefs
  SOOT = rgb('8f8574'),
  INK = rgb('7c705f'),
  BRONZE = rgb('62776f'),
  BRONZEDARK = rgb('4d5f58'),
  IRON = rgb('474c4d'),
  DARK = rgb('3a332b'),
  DOOR = rgb('46505a');
const pick = (detail, ...values) => values[detail];
const TAU = Math.PI * 2;
const at = (a, r, y) => [r * Math.cos(a), y, r * Math.sin(a)];
const s = (y, r) => [y, r, r];
/** Repeatable scatter in 0..1. */
const noise = (n) => {
  let v = Math.imul(Math.round(n * 16) + 0x9e37, 0x85ebca6b);
  v = Math.imul(v ^ (v >>> 13), 0xc2b2ae35);
  return ((v ^ (v >>> 16)) >>> 0) / 4294967296;
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const less = (a, b) => a.map((v, i) => v - b[i]);
/** A polygon turned to look along dir. */
function facing(out, slot, points, dir, color) {
  const n = cross(less(points[1], points[0]), less(points[2], points[0]));
  const list = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (list.length === 3) tri(out, slot, ...list, color);
  else if (list.length === 4) quad4(out, slot, ...list, color);
  else fan(out, slot, list, color);
}
/** Capital letters as strokes on a 2 by 4 grid. */
const LETTERS = {
  A: ['0,0 1,4 2,0', '0.4,1.4 1.6,1.4'],
  B: ['0,0 0,4 1.6,3.6 1.4,2.2 0,2.1', '1.4,2.1 1.8,1 1.5,0.1 0,0'],
  C: ['2,3.4 1.2,4 0.3,3.2 0,2 0.3,0.8 1.2,0 2,0.6'],
  D: ['0,0 0,4 1.3,3.8 2,2.6 2,1.4 1.3,0.2 0,0'],
  E: ['1.8,4 0,4 0,0 1.8,0', '0,2.1 1.4,2.1'],
  F: ['1.8,4 0,4 0,0', '0,2.1 1.4,2.1'],
  G: ['2,3.4 1.2,4 0.3,3.2 0,2 0.3,0.8 1.2,0 2,0.5 2,1.8 1.2,1.8'],
  H: ['0,0 0,4', '2,0 2,4', '0,2 2,2'],
  I: ['1,0 1,4'],
  L: ['0,4 0,0 1.8,0'],
  M: ['0,0 0.2,4 1,1.2 1.8,4 2,0'],
  N: ['0,0 0,4 2,0 2,4'],
  O: ['1,0 0.2,0.9 0,2 0.2,3.1 1,4 1.8,3.1 2,2 1.8,0.9 1,0'],
  P: ['0,0 0,4 1.5,3.8 1.8,3 1.5,2 0,1.9'],
  Q: ['1,0 0.2,0.9 0,2 0.2,3.1 1,4 1.8,3.1 2,2 1.8,0.9 1,0', '1,1 2.2,-0.6'],
  R: ['0,0 0,4 1.5,3.8 1.8,3 1.5,2.1 0,2', '1,2 2,0'],
  S: ['1.9,3.5 1.1,4 0.2,3.4 0.4,2.4 1.6,1.7 1.9,0.7 1.1,0 0,0.5'],
  T: ['0,4 2,4', '1,4 1,0'],
  V: ['0,4 1,0 2,4'],
  X: ['0,0 2,4', '0,4 2,0'],
  Y: ['0,4 1,2 2,4', '1,2 1,0'],
  '.': ['0.7,1.7 1.3,2.3'],
};
/** Letters cut on a wall: flat strokes, centred on u, `height` tall. */
function text(out, slot, F, words, u, y, height, width, d, color) {
  const k = height / 4,
    step = width / words.length;
  [...words].forEach((c, i) => {
    const x = u - width / 2 + step * (i + 0.5);
    for (const stroke of LETTERS[c] ?? []) {
      const p = stroke.split(' ').map((q) => q.split(',').map(Number));
      for (let j = 0; j + 1 < p.length; j++) {
        const [a, b] = [p[j], p[j + 1]].map(([m, n]) => [x + (m - 1) * step * 0.34, y + n * k]),
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          t = height * 0.055,
          o = [(-(b[1] - a[1]) / l) * t, ((b[0] - a[0]) / l) * t];
        facing(out, slot, [F.P(a[0] - o[0], a[1] - o[1], d), F.P(b[0] - o[0], b[1] - o[1], d), F.P(b[0] + o[0], b[1] + o[1], d), F.P(a[0] + o[0], a[1] + o[1], d)], [F.normal[0], 0, F.normal[1]], color);
      }
    }
  });
}

const shade = (c, k) => c.map((v, i) => (i < 3 ? v * k : v));
const DIE = 2.5; // half width of the pedestal's block
const LEVEL = { plinth: 1.75, block: 3.35, foot: 3.75, die: 7.62, cornice: 8.42, base: 9.2 };
const SHAFT = 10.02,
  NECK = 36.5,
  TOP = 38.05,
  TURNS = 21;
const PLATE = 2.47; // half width of the platform
const RAIL = [7.45, 6.9]; // the railing round the pedestal

/** A square course with sloping sides: [y, half-width] from below. */
function courses(out, slot, layers, color) {
  const c = (h, y) => [[-h, y, h], [h, y, h], [h, y, -h], [-h, y, -h]];
  for (let j = 0; j + 1 < layers.length; j++) {
    const lo = c(layers[j][1], layers[j][0]),
      hi = c(layers[j + 1][1], layers[j + 1][0]);
    for (let i = 0; i < 4; i++) quad4(out, slot, lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], color);
  }
  const [y, h] = layers.at(-1);
  fan(out, slot, c(h, y), color);
}

function pedestal(out, detail) {
  const L = LEVEL;
  if (!detail) {
    courses(out, 'marble', [[-1.2, 3.25], [L.plinth, 3.25], [L.plinth, 2.87], [L.block, 2.87], [L.foot, DIE], [L.die, DIE], [L.cornice - 0.3, 2.72], [L.cornice, 2.72], [L.cornice, 2.45], [L.base, 2.45]], DRESSED);
    return;
  }
  courses(out, 'marble', [[-1.2, 3.25], [L.plinth - 0.12, 3.25], [L.plinth, 3.17], [L.plinth, 2.87], [L.block, 2.87]], DRESSED);
  courses(out, 'marble', [[L.block, 2.97], [L.block + 0.16, 2.97], [L.block + 0.24, 2.8], [L.block + 0.42, 2.72], [L.foot, DIE + 0.02], [L.foot, DIE], [L.die, DIE]], DRESSED);
  courses(out, 'marble', [[L.die - 0.12, DIE + 0.06], [L.die, DIE + 0.08], [L.die + 0.24, 2.62], [L.die + 0.26, 2.7], [L.die + 0.56, 2.75]], WORN);
  courses(out, 'marble', [[L.die + 0.5, 2.78], [L.cornice - 0.08, 2.8], [L.cornice, 2.7]], SOOT);
  courses(out, 'marble', [[L.cornice - 0.02, 2.45], [L.base, 2.45]], PALE);
  if (detail < 2) return;
  const sides = [facade([0, 0], [1, 0]), facade([0, 0], [0, 1]), facade([0, 0], [-1, 0]), facade([0, 0], [0, -1])]; // south, west, north, east
  const words = [
    ['SIXTVS.V.PONT.MAX', 'COLVMNAM.HANC', 'COCHLIDEM.IMP', 'ANTONINO.DICATAM', 'MISERE.LACERAM', 'RVINOSAMQ.PRIMAE', 'FORMAE.RESTITVIT', 'A.M.D.LXXXIX.PONT.IV'],
    ['M.AVRELIVS.IMP', 'ARMENIS.PARTHIS', 'GERMANISQ.BELLO', 'MAXIMO.DEVICTIS', 'TRIVMPHALEM.HANC', 'COLVMNAM.REBVS', 'GESTIS.INSIGNEM', 'IMP.ANTONINO.PIO', 'PATRI.DEDICAVIT'],
    ['TRIVMPHALIS', 'ET.SACRA.NVNC.SVM', 'CHRISTI.VERE.PIVM', 'DISCIPVLVM.FERENS', 'QVI.PER.CRVCIS', 'PRAEDICATIONEM', 'DE.ROMANIS', 'BARBARISQ', 'TRIVMPHAVIT'],
    ['SIXTVS.V.PONT.MAX', 'COLVMNAM.HANC', 'AB.OMNI.IMPIETATE', 'EXPVRGATAM', 'S.PAVLO.APOSTOLO', 'AENEA.EIVS.STATVA', 'INAVRATA.IN.SVMMO', 'VERTICE.POSITA.DD', 'A.M.D.LXXXIX.PONT.IV'],
  ];
  sides.forEach((F, k) => {
    // Blocks of the facing: joints and other tones.
    for (let i = 0; i < pick(detail, 0, 0, 5, 16); i++) {
      const w = 0.7 + 0.9 * noise(k * 60 + i),
        h = 0.45 + 0.25 * noise(k * 60 + i + 20),
        low = i % 3 === 2,
        half = low ? 2.87 : DIE,
        u = -half + 0.05 + noise(k * 60 + i + 31) * (2 * half - w - 0.1),
        [y0, y1] = low ? [L.plinth + 0.05, L.block - 0.1] : [L.foot + 0.1, L.die - 0.2],
        y = y0 + noise(k * 60 + i + 47) * (y1 - y0 - h),
        d = half + 0.035 + 0.008 * (i % 3);
      quad4(out, 'marble', F.P(u, y, d), F.P(u + w, y, d), F.P(u + w, y + h, d), F.P(u, y + h, d), noise(k * 60 + i + 5) > 0.5 ? PALE : shade(DRESSED, 0.94));
    }
    const lines = words[k];
    lines.forEach((line, i) => {
      const y = L.die - 0.5 - i * (lines.length > 8 ? 0.385 : 0.43),
        w = Math.min(4.5, line.length * 0.265);
      if (detail > 2) text(out, 'dark', F, line, 0, y, 0.25, w, DIE + 0.09, INK);
      else quad4(out, 'dark', F.P(-w / 2, y + 0.05, DIE + 0.1), F.P(w / 2, y + 0.05, DIE + 0.1), F.P(w / 2, y + 0.16, DIE + 0.1), F.P(-w / 2, y + 0.16, DIE + 0.1), shade(INK, 1.6));
    });
    if (k || detail < 3) return;
    quad4(out, 'dark', F.P(-0.4, 0.2, 3.31), F.P(0.4, 0.2, 3.31), F.P(0.4, 1.5, 3.31), F.P(-0.4, 1.5, 3.31), DOOR);
  });
}

/** The shaft's radius, with the slight swelling of a column. */
const radius = (y) => {
  const t = (y - SHAFT) / (NECK - SHAFT);
  return 1.88 - 0.06 * t - 0.09 * t * t;
};

function shaft(out, detail) {
  const sides = pick(detail, 10, 16, 32, 48),
    rows = pick(detail, 2, 3, 6, 10),
    foot = LEVEL.base;
  if (!detail) lathe(out, 'marble', [0, 0], [s(foot, 2.35), s(SHAFT, 2.1), s(SHAFT + 0.05, 1.88)], sides, PALE, { capTop: false });
  else lathe(out, 'marble', [0, 0], [s(foot, 2.2), s(foot + 0.12, 2.36), s(foot + 0.34, 2.4), s(foot + 0.56, 2.3), s(foot + 0.62, 2.1), s(SHAFT, 2.04), s(SHAFT + 0.06, 1.9)].filter((_, i) => detail > 1 || i % 2 === 0), sides, PALE, { capTop: false });
  lathe(out, 'marble', [0, 0], Array.from({ length: rows + 1 }, (_, i) => {
    const y = SHAFT + ((NECK - SHAFT) * i) / rows;
    return s(y, radius(y));
  }), sides, detail > 1 ? GROUND : MARBLE, { capTop: false });
  // Echinus with its egg moulding, and the platform.
  const lid = TOP - 0.62;
  if (detail < 2) lathe(out, 'marble', [0, 0], [s(NECK, 1.72), s(lid, 2.4)], sides, WORN, { capTop: false });
  else {
    lathe(out, 'marble', [0, 0], [s(NECK, radius(NECK)), s(NECK, 1.83), s(NECK + 0.13, 1.83), s(NECK + 0.5, 2.16), s(lid - 0.05, 2.36), s(lid, 2.36)], sides, WORN, { capTop: false });
    const eggs = pick(detail, 0, 0, 16, 28);
    for (let i = 0; i < eggs; i++) {
      const a = (i / eggs) * TAU;
      beam(out, 'relief', at(a, 1.9, NECK + 0.16), at(a, 2.4, lid - 0.08), eggs === 28 ? 0.32 : 0.55, 0.2, i % 2 ? PALE : FIGURE);
    }
  }
  courses(out, 'marble', [[lid, PLATE - 0.02], [lid, PLATE], [TOP, PLATE]], MARBLE);
  fan(out, 'marble', [[-PLATE, lid, -PLATE], [PLATE, lid, -PLATE], [PLATE, lid, PLATE], [-PLATE, lid, PLATE]], SHADE);
  if (!detail) return;
  if (detail > 2) {
    text(out, 'dark', facade([0, 0], [1, 0]), 'PONT.A.IIII', 0, lid + 0.12, 0.38, 4.4, PLATE + 0.05, INK);
    text(out, 'dark', facade([0, 0], [0, -1]), 'SIXTVS.V', 0, lid + 0.12, 0.38, 4.2, PLATE + 0.05, INK);
  }
  // The border of the relief: a raised line that climbs 21 turns, rising to the right.
  const per = pick(detail, 0, 12, 20, 32),
    pitch = (NECK - SHAFT) / TURNS,
    proud = pick(detail, 0, 0.12, 0.1, 0.1),
    tall = pick(detail, 0, 0.26, 0.17, 0.13),
    total = Math.round((TURNS - 0.2) * per);
  const spot = (i) => [-(i / per) * TAU + Math.PI / 2, SHAFT + 0.08 + (pitch * i) / per];
  const p = (ang, yy, off) => at(ang, radius(yy) + off, yy);
  for (let i = 0; i < total; i++) {
    const [a, y] = spot(i),
      [b, z] = spot(i + 1);
    quad4(out, 'relief', p(a, y, proud), p(b, z, proud), p(b, z + tall, proud), p(a, y + tall, proud), RIDGE);
    if (detail < 2) continue;
    quad4(out, 'relief', p(a, y, -0.02), p(b, z, -0.02), p(b, z, proud), p(a, y, proud), WORN);
    quad4(out, 'relief', p(a, y + tall, proud), p(b, z + tall, proud), p(b, z + tall, -0.02), p(a, y + tall, -0.02), RIDGE);
  }
  if (detail < 2) return;
  // The people of the relief, cut much deeper than Trajan's: an upright fold with a head for each.
  const crowd = pick(detail, 0, 0, 15, 46);
  for (let i = 0; i < TURNS * crowd - crowd / 4; i++) {
    const u = (i + 0.6 * noise(i)) / crowd,
      low = i % 3 === 1 ? 0.3 + 0.12 * noise(i + 2100) : 0.05 * noise(i + 2500),
      y = SHAFT + 0.08 + pitch * u + tall + 0.02 + low,
      a = -u * TAU + Math.PI / 2,
      h = Math.min(0.86, pitch - tall - low - 0.12) * (0.82 + 0.18 * noise(i + 500)),
      half = (0.085 + 0.06 * noise(i + 900)) * (detail === 3 ? 1 : 2.3) / radius(y),
      lean = (noise(i + 3300) - 0.5) * 0.1,
      off = 0.1 + 0.07 * noise(i + 1300),
      rise = (half * pitch) / TAU,
      neck = detail > 2 ? 0.76 : 1;
    const l0 = p(a + half, y - rise, -0.03),
      l1 = p(a + half + lean, y + h * neck * 0.94, -0.03),
      m0 = p(a, y, off),
      m1 = p(a + lean, y + h * neck, off),
      r0 = p(a - half, y + rise, -0.03),
      r1 = p(a - half + lean, y + h * neck * 0.94, -0.03),
      tone = noise(i + 1700) > 0.5 ? FIGURE : FIGURE2;
    quad4(out, 'relief', l0, m0, m1, l1, tone);
    quad4(out, 'relief', m0, r0, r1, m1, tone);
    tri(out, 'relief', l1, m1, r1, tone);
    if (detail < 3) continue;
    const q = 0.062 / radius(y),
      c = a + lean,
      T = p(c, y + h * 0.88, off + 0.035),
      ring = [p(c + q, y + h * 0.88, 0), p(c, y + h * 0.76, 0), p(c - q, y + h * 0.88, 0), p(c, y + h, 0)];
    for (let k = 0; k < 4; k++) tri(out, 'relief', ring[k], ring[(k + 1) % 4], T, k > 1 ? RIDGE : FIGURE2);
  }
  if (detail < 3) return;
  // Window slits of the stairs.
  for (let i = 0; i < 40; i++) {
    const y = SHAFT + 0.9 + (25 * i) / 40,
      a = -(i / 4) * TAU + Math.PI / 4,
      half = 0.08 / radius(y);
    quad4(out, 'dark', p(a + half, y, 0.18), p(a - half, y, 0.18), p(a - half, y + 0.45, 0.18), p(a + half, y + 0.45, 0.18), DARK);
  }
}

/** A square railing: posts, rails and, close up, its bars. */
function railing(out, [X, Z], y, h, bars, thick) {
  const c = [[-X, Z], [X, Z], [X, -Z], [-X, -Z]];
  for (let k = 0; k < 4; k++) {
    const [ax, az] = c[k],
      [bx, bz] = c[(k + 1) % 4],
      l = Math.hypot(bx - ax, bz - az);
    for (const f of bars ? [0.16, 0.92] : [0.92]) beam(out, 'bronze', [ax, y + h * f, az], [bx, y + h * f, bz], thick, thick, IRON);
    const n = Math.max(2, Math.round(l / (bars || 2.4))),
      each = bars ? Math.max(1, Math.round(2.4 / bars)) : 1;
    for (let i = 0; i < n; i++) {
      const t = i / n,
        post = i % each === 0;
      beam(out, 'bronze', [ax + (bx - ax) * t, y - 0.1, az + (bz - az) * t], [ax + (bx - ax) * t, y + h, az + (bz - az) * t], post ? thick * 1.7 : thick * 0.9, post ? thick * 1.7 : thick * 0.9, IRON);
    }
  }
}

/** The platform's railing, the turret and the bronze apostle, who looks west. */
function crown(out, detail) {
  const sides = pick(detail, 8, 12, 20, 32),
    seat = 41.45,
    tall = 0.78; // the figure is modelled for 3.8 m
  if (detail < 2) lathe(out, 'marble', [0, 0], [s(TOP, 1.8), s(TOP + 1.95, 1.8), s(TOP + 2.55, 1.15), s(seat - 0.75, 0.8), s(seat, 0.88)], sides, PALE);
  else {
    lathe(out, 'marble', [0, 0], [s(TOP, 1.88), s(TOP + 0.23, 1.88), s(TOP + 0.24, 1.78), s(TOP + 1.7, 1.76), s(TOP + 1.76, 1.88), s(TOP + 1.95, 1.92), s(TOP + 2, 1.76), s(TOP + 2.3, 1.58), s(TOP + 2.52, 1.2), s(TOP + 2.62, 0.95), s(TOP + 2.7, 0.8), s(seat - 0.2, 0.78), s(seat - 0.12, 0.9), s(seat, 0.9)], sides, PALE);
    quad4(out, 'dark', [-1.9, TOP + 0.05, -0.36], [-1.9, TOP + 0.05, 0.36], [-1.9, TOP + 1.45, 0.36], [-1.9, TOP + 1.45, -0.36], DOOR);
    railing(out, [PLATE - 0.08, PLATE - 0.08], TOP, 1.1, detail > 2 ? 0.3 : 0, 0.07);
  }
  // The statue's frame: a to his left, f forward (west and a little south).
  const turn = 0.18,
    fx = -Math.cos(turn),
    fz = Math.sin(turn);
  const P = (a, y, f) => [(fx * f + fz * a) * tall, seat + y * tall, (fz * f - fx * a) * tall];
  if (!detail) {
    lathe(out, 'bronze', [0, 0], [s(seat, 0.5), s(seat + 1.8, 0.4), s(seat + 3, 0.16)], 5, BRONZE);
    return;
  }
  const around = pick(detail, 0, 6, 12, 20);
  const robe = [0, 1, 2, 3, 4].map((i) => [seat + [0, 0.35, 1.3, 2.15, 2.75][i] * tall, [0.64, 0.6, 0.52, 0.5, 0.46][i] * tall, [0.6, 0.56, 0.48, 0.44, 0.34][i] * tall]);
  lathe(out, 'bronze', [0, 0], [...robe, [seat + 3 * tall, 0.28 * tall, 0.24 * tall], [seat + 3.12 * tall, 0.14 * tall, 0.14 * tall]], around, BRONZE, { rotation: Math.PI / 2 });
  const head = P(0, 3.4, 0.06);
  sphere(out, 'bronze', head, [0.19, 0.24, 0.19], BRONZE, pick(detail, 0, 6, 10, 16), pick(detail, 0, 3, 6, 10));
  // Right arm held out, left hand on the upright sword, the book under the arm.
  beam(out, 'bronze', P(-0.42, 2.74, 0), P(-0.8, 2.15, 0.25), 0.2, 0.2, BRONZE);
  beam(out, 'bronze', P(-0.8, 2.15, 0.25), P(-1.3, 1.75, 0.6), 0.14, 0.14, BRONZE);
  beam(out, 'bronze', P(0.5, 1.25, 0.42), P(0.4, 3.95, 0.36), 0.07, 0.08, BRONZEDARK);
  if (detail < 2) return;
  beam(out, 'bronze', P(0.42, 2.74, 0), P(0.66, 2.15, 0.12), 0.2, 0.2, BRONZE);
  beam(out, 'bronze', P(0.66, 2.15, 0.12), P(0.42, 2.12, 0.46), 0.15, 0.15, BRONZE);
  beam(out, 'bronze', P(0.6, 1.95, -0.12), P(0.6, 2.45, -0.12), 0.33, 0.16, BRONZEDARK);
  beam(out, 'bronze', P(0.28, 2.3, 0.44), P(0.62, 2.3, 0.44), 0.09, 0.09, BRONZEDARK);
  beam(out, 'bronze', P(0, 3.32, 0.22), P(0, 2.95, 0.3), 0.19, 0.13, BRONZE);
  const steps = pick(detail, 0, 0, 10, 20);
  beamPath(out, 'bronze', Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * TAU;
    return P(0.42 * Math.cos(a), 3.6 + 0.4 * Math.sin(a), -0.16);
  }), 0.07, 0.07, BRONZEDARK, true);
  for (let i = 0; i < pick(detail, 0, 0, 6, 11); i++) {
    const a = (i / 11) * TAU + 0.2;
    beam(out, 'bronze', [0.47 * Math.cos(a), seat + 0.04, 0.47 * Math.sin(a)], [0.37 * Math.cos(a + 0.35), seat + 1.65, 0.37 * Math.sin(a + 0.35)], 0.11, 0.11, i % 2 ? BRONZE : BRONZEDARK);
  }
  beam(out, 'bronze', P(-0.4, 2.75, 0.14), P(0.5, 1.2, 0.36), 0.26, 0.13, BRONZE);
  beam(out, 'bronze', P(-0.62, 2.35, -0.05), P(-0.6, 0.9, 0), 0.24, 0.12, BRONZEDARK);
}

function build(out, detail) {
  pedestal(out, detail);
  shaft(out, detail);
  crown(out, detail);
  if (!detail) return;
  railing(out, RAIL, 0.1, 2.1, detail > 2 ? 0.34 : 0, detail > 1 ? 0.075 : 0.12);
  for (const [x0, x1, z0, z1] of [[-1, 1, 0.985, 1.015], [-1, 1, -1.015, -0.985], [-1.015, -0.985, -1, 1], [0.985, 1.015, -1, 1]]) abox(out, 'marble', [x0 * RAIL[0] - (z0 > 0.9 || z1 < -0.9 ? 0.2 : 0.1), -1, z0 * RAIL[1] - 0.1], [x1 * RAIL[0] + (z0 > 0.9 || z1 < -0.9 ? 0.2 : 0.1), 0.18, z1 * RAIL[1] + 0.1], WORN, { bottom: false });
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['marble', 'relief', 'bronze', 'dark'] });
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
