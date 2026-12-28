/**
 * The Obelisk of Buenos Aires (Alberto Prebisch, 1936): a white shaft 67.5 m high on the Plaza de la República, 6.8 m wide at the
 * foot and 3.5 m under its point, with an inscription on each face, four small windows in the point and a railing round its foot.
 *
 * Frame (footprint.json, heading 0): +Z is south, +X east, the origin is the middle of the shaft; Y = 0 is the levelled avenue.
 * Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  foundation: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
};
const OVER = ['glass'];
const WHITE = rgb('e9e5da'), JOINT = rgb('c3bdb0'), SEAM = rgb('a39d90'), PAVE = rgb('b4aca0'), KERB = rgb('c2a54a'), STONE = rgb('9d968a'), IRON = rgb('3a3c3d'), DARK = rgb('1d1d1e'), CUT = rgb('7d735c');

const SHAFT = 63,
  TOP = 67.5,
  FOOT = 3.4,
  HEAD = 1.75,
  half = (y) => FOOT + ((HEAD - FOOT) * y) / SHAFT;

/** A face of the shaft (s = 0 south, 1 east, 2 north, 3 west) as P(u, y, d), u to the right seen from outside. */
const face = (s) => {
  const [a, b] = [[0, 1], [1, 0], [0, -1], [-1, 0]][s];
  return (u, y, d) => {
    const w = half(y) + d;
    return [a * w + b * u, y, b * w - a * u];
  };
};
/** The same for the point above. */
const slope = (s) => {
  const [a, b] = [[0, 1], [1, 0], [0, -1], [-1, 0]][s];
  return (u, y, d) => {
    const w = (HEAD * (TOP - y)) / (TOP - SHAFT) + d;
    return [a * w + b * u, y, b * w - a * u];
  };
};
const patch = (out, slot, P, a, b, y, Y, d, color) => quad4(out, slot, P(a, y, d), P(b, y, d), P(b, Y, d), P(a, Y, d), color);

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** Capitals as strokes on a grid 4 wide and 6 high: each group is x0 y0 x1 y1. */
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040', '.': '2021',
};
/** Writes a line of capitals centred on u, its feet at y, `size` high and at most `room` wide, on a face given as P(u, y, d). */
function write(out, slot, P, text, u, y, size, d, color, { room = Infinity, weight = 0.13 } = {}) {
  const wide = (c) => ('I.'.includes(c) ? 2 : c === ' ' ? 3 : 5.6),
    total = [...text].reduce((s, c) => s + wide(c), 0) - 1.6,
    k = Math.min(size / 6, room / total),
    r = Math.min(size / 6, k * 1.12),
    w = r * 3 * weight;
  let at = u - (total * k) / 2;
  for (const c of text) {
    const thin = 'I.'.includes(c) ? 2 : 0;
    for (const s of (GLYPH[c] ?? '').split(' ').filter(Boolean)) {
      const [a, b, e, f] = [...s].map(Number),
        p = [at + (a - thin) * k, y + b * r],
        q = [at + (e - thin) * k, y + f * r],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        t = [((q[0] - p[0]) / l) * w, ((q[1] - p[1]) / l) * w];
      quad4(out, slot, P(p[0] - t[0] + t[1], p[1] - t[1] - t[0], d), P(q[0] + t[0] + t[1], q[1] + t[1] - t[0], d), P(q[0] + t[0] - t[1], q[1] + t[1] + t[0], d), P(p[0] - t[0] - t[1], p[1] - t[1] + t[0], d), color);
    }
    at += wide(c) * k;
  }
}

/** What the four faces say: [text, height of the feet, size]. */
const WORDS = [
  [['SEGUNDA FUNDACION POR', 9.7, 0.36], ['JUAN DE GARAY', 8.55, 0.62], ['XI DE JUNIO DE', 7.6, 0.36], ['MDLXXX', 6.75, 0.42]],
  [['BUENOS AIRES', 12.5, 0.36], ['A LA REPUBLICA', 11.55, 0.58], ['EN EL IV CENTENARIO DE LA FUNDACION', 9.7, 0.34], ['DE LA CIUDAD POR', 9.05, 0.34], ['DON PEDRO DE MENDOZA', 7.95, 0.6], ['II DE FEBRERO DE', 7.22, 0.34], ['MDXXXVI', 6.3, 0.38]],
  [['EN ESTE SITIO', 11.9, 0.42], ['EN LA TORRE DE SAN NICOLAS', 11.05, 0.34], ['FUE IZADA POR PRIMERA VEZ', 10.35, 0.34], ['EN LA CIUDAD', 9.65, 0.34], ['LA BANDERA NACIONAL', 8.55, 0.58], ['EL XXIII DE AGOSTO DE', 7.65, 0.34], ['MDCCCXII', 6.85, 0.4]],
  [['CAPITAL FEDERAL', 12.4, 0.5], ['LEY DICTADA POR EL CONGRESO NACIONAL', 11.55, 0.32], ['EL XX DE SEPTIEMBRE DE MDCCCLXXX', 10.95, 0.32], ['A INICIATIVA DEL PRESIDENTE', 10.15, 0.32], ['NICOLAS AVELLANEDA', 9.2, 0.56], ['DECRETO DEL PRESIDENTE', 8.35, 0.32], ['JULIO A. ROCA', 7.35, 0.6], ['VI DE DICIEMBRE DE', 6.45, 0.34], ['MDCCCLXXX', 5.65, 0.4]],
];
const COURSE = 1.75;

function shaft(out, detail) {
  for (let s = 0; s < 4; s++) {
    const P = face(s),
      Q = slope(s);
    quad4(out, 'wall', P(-half(-1.2), -1.2, 0), P(half(-1.2), -1.2, 0), P(HEAD, SHAFT, 0), P(-HEAD, SHAFT, 0), WHITE);
    tri(out, 'wall', Q(-HEAD, SHAFT, 0), Q(HEAD, SHAFT, 0), Q(0, TOP, 0), WHITE);
    if (detail < 1) continue;
    // the look-out windows low in the point
    patch(out, 'trim', Q, -0.32, 0.32, SHAFT + 0.45, SHAFT + 1.6, detail > 1 ? 0.06 : 0.12, DARK);
    if (detail < 2) continue;
    // the joints: every course faint, every fourth one dark
    for (let i = 1; i * COURSE < SHAFT - 0.5; i++) {
      const y = i * COURSE,
        main = i % 4 === 0;
      if (!main && detail < 3) continue;
      patch(out, 'wall', P, -half(y), half(y), y - (main ? 0.05 : 0.03), y + (main ? 0.05 : 0.03), main ? 0.055 : 0.05, main ? SEAM : JOINT);
    }
    patch(out, 'wall', P, -HEAD, HEAD, SHAFT - 0.06, SHAFT, 0.055, SEAM);
    if (detail < 3) continue;
    for (let i = 0; i * COURSE < SHAFT - 0.5; i++) {
      const y = i * COURSE,
        Y = Math.min(SHAFT, y + COURSE),
        w = half(Y);
      for (const f of [[-0.45, 0.3], [-0.12, 0.62], [-0.62, 0.05]][(i + s) % 3]) patch(out, 'wall', P, f * w - 0.025, f * w + 0.025, y + 0.05, Y - 0.05, 0.05, JOINT);
    }
    for (const y of [64.6, 65.7]) {
      const w = (HEAD * (TOP - y)) / (TOP - SHAFT);
      for (const [a, b] of y < 65 ? [[-w, -0.36], [0.36, w]] : [[-w, w]]) patch(out, 'wall', Q, a, b, y - 0.03, y + 0.03, 0.05, JOINT);
    }
    for (const [text, y, size] of WORDS[s]) write(out, 'wall', P, text, 0, y, size, 0.07, CUT, { room: 5.1 });
  }
  if (detail > 1) lathe(out, 'trim', [0, 0], [[TOP - 0.12, 0.05, 0.05], [TOP + 1.6, 0.03, 0.03]], 5, IRON, { capTop: true });
  if (detail > 1) {
    // the door, on the west side
    const P = face(3);
    patch(out, 'trim', P, -0.62, 0.62, 0.35, 2.65, 0.06, STONE);
    patch(out, 'trim', P, -0.5, 0.5, 0.35, 2.52, 0.12, IRON);
  }
}

/** The kerbed island the shaft stands on, and the step round its foot. */
function island(out, detail) {
  const n = detail > 1 ? 6 : 2,
    at = (hx, hz, r) => [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].flatMap(([sx, sz, q]) => range(n + 1).map((i) => {
      const t = ((q + i / n) * Math.PI) / 2;
      return [sx * (hx - r) + r * Math.cos(t), sz * (hz - r) + r * Math.sin(t)];
    }));
  extrude(out, 'foundation', at(8.6, 6.9, 3), -1.2, 0.3, detail > 1 ? KERB : PAVE);
  if (detail > 1) extrude(out, 'foundation', at(8.3, 6.6, 2.7), 0.25, 0.36, PAVE);
  if (detail > 0) abox(out, 'foundation', [-3.75, 0.2, -3.75], [3.75, 0.62, 3.75], STONE, false);
}

/** The railing: 10.5 m by 11 m. */
function railing(out, detail) {
  const [X, Z, y, Y] = [5.25, 5.45, 0.36, 2.15];
  for (const [p, q] of [[[-X, Z], [X, Z]], [[X, Z], [X, -Z]], [[X, -Z], [-X, -Z]], [[-X, -Z], [-X, Z]]]) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]),
      at = (f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f],
      bar = (f, r, a, b) => {
        const [x, z] = at(f);
        abox(out, 'trim', [x - r, a, z - r], [x + r, b, z + r], IRON, false);
      },
      along = (a, b, r) => abox(out, 'trim', [Math.min(p[0], q[0]) - r, a, Math.min(p[1], q[1]) - r], [Math.max(p[0], q[0]) + r, b, Math.max(p[1], q[1]) + r], IRON, true);
    along(y + 0.12, y + 0.18, 0.025);
    along(Y - 0.2, Y - 0.14, 0.025);
    const posts = 6;
    for (let i = 0; i < posts; i++) bar(i / posts, 0.05, y - 0.02, Y + 0.1);
    if (detail < 3) continue;
    const bars = Math.round(L / 0.22 / posts);
    for (let i = 0; i < posts; i++) for (let j = 1; j < bars; j++) bar((i + j / bars) / posts, 0.014, y + 0.1, Y);
  }
}

function build(out, detail) {
  shaft(out, detail);
  island(out, detail);
  if (detail > 1) railing(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

