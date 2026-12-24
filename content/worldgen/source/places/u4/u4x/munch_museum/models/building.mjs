/**
 * MUNCH, the Munch Museum in Oslo (Estudio Herreros, 2021), on the quay beside the Opera House.
 *
 * Frame (footprint.json): +Z is the long front towards the Opera House and the city, +X the end towards the
 * fjord, −Z the side that stands in the water of the Bispevika. Plan and shift of the top follow the mapped
 * parts; heights are measured in photographs against the mapped width of the tower.
 * A low podium with a planted roof carries a narrow thirteen-storey slab whose top third bends towards the
 * city. Everything is wrapped in wavy perforated aluminium, drawn here as real horizontal waves of uneven
 * height with darker patches where the sheet is more open; the bent front is one great window.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  skin: { slot: 'wall', graph: 'metal_painted', roughness: 0.55, metallic: 0.1 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.5 },
  roof: { slot: 'roof', graph: 'gravel', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
  base: { slot: 'wall', graph: 'concrete_panel', roughness: 0.9 },
};

const SKIN = rgb('b2afa7'),
  SKIN_LIGHT = rgb('bfbcb3'),
  TONES = [rgb('b2afa7'), rgb('999a94'), rgb('858985'), rgb('737a7a')],
  GROOVE = rgb('86857f'),
  EDGE = rgb('d3d1ca'),
  FRAME = rgb('5b6264'),
  GLASS = rgb('2b3f45'),
  GLASS2 = rgb('38525a'),
  CLEAR = rgb('7f979e'),
  LOBBY = rgb('3a474b'),
  LOBBY2 = rgb('55605f'),
  SEDUM = rgb('6b6c4a'),
  SEDUM2 = rgb('747250'),
  FLAT = rgb('7f807d'),
  CONCRETE = rgb('b5b2aa'),
  PANEL = rgb('9b9c98'),
  SOFFIT = rgb('6f7170'),
  WHITE = rgb('f1f1ee');

const hash = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ---- Plan and section ------------------------------------------------------------------------------------
const N = -17.4,
  S = 48.8,
  PN = -37.7,
  PS = 49.9,
  EAST = -21.9,
  PODIUM = 13.2,
  FOOT = 15.3,
  KINK = 39.1,
  DECK = 47.9,
  HEAD = 52.6,
  TOP = 55,
  TERRACE_X = 36.3,
  TERRACE_Z = -12.1,
  WRAP = 7.2;
const table = (rows) => (y) => {
  if (y <= rows[0][0]) return rows[0][1];
  for (let i = 1; i < rows.length; i++)
    if (y <= rows[i][0]) {
      const [a, p] = rows[i - 1],
        [b, q] = rows[i];
      return p + ((q - p) * (y - a)) / (b - a);
    }
  return rows[rows.length - 1][1];
};
/** Water side and city side of the slab: upright, then bending towards the city. */
const zE = table([[30, EAST], [35.3, -20.9], [39.1, -19.9], [42.3, -18.6], [DECK, -16.7], [TOP, -14.1]]);
const zW = table([[32.5, 2.3], [36, 2.8], [KINK, 3.7], [HEAD, 8.5], [TOP, 9.3]]);
const glassZ = (y) => 3.2 + ((y - KINK) / (HEAD - KINK)) * 5.2;
/** The podium's city side is not parallel to the slab. */
const podiumZ = (x) => 31 + ((x - PN) / (PS - PN)) * (22.9 - 31);

const wavesFrom = (y0, heights) => {
  const w = [];
  let y = y0;
  for (const h of heights) {
    w.push([y, y + h]);
    y += h;
  }
  return w;
};
const LOW = wavesFrom(1.2, [2.1]);
const PODIUM_WAVES = wavesFrom(3.3, [2.1, 1.9, 1.2, 1.5, 1.0, 0.9, 1.3]);
const GAP = wavesFrom(PODIUM, [1.0, 1.1]);
const BODY = wavesFrom(FOOT, [1.4, 1.9, 1.1, 1.7, 1.3, 2.0, 1.2, 1.5, 1.8, 1.1, 1.6, 2.0, 1.3, 1.7, 2.2]);
const BENT = wavesFrom(KINK, [1.5, 1.9, 1.2, 1.7, 1.3, 1.2]);
const UPPER = wavesFrom(DECK, [1.5, 1.4, 1.8]);
const CROWN = wavesFrom(HEAD, [1.1, 1.3]);

/** One wave from groove to groove: [height share, how far it stands out]. */
const PROFILE = [
  [[0, 0], [1, 0]],
  [[0, 0], [0.45, 1], [1, 0]],
  [[0, 0], [0.24, 0.8], [0.62, 0.95], [1, 0]],
  [[0, 0], [0.14, 0.42], [0.32, 0.88], [0.52, 1], [0.72, 0.8], [0.88, 0.32], [1, 0]],
];
const depthOf = ([y0, y1]) => 0.17 + 0.2 * (y1 - y0);

/**
 * Wavy skin on one face. `a(y, d)` and `b(y, d)` give the plan point of the face's two edges at height y with
 * the skin standing d proud. `patches` are [from, to, y0, y1, tone] in metres along the face.
 */
function skin(out, detail, waves, a, b, patches = [], seed = 0) {
  const profile = PROFILE[detail];
  waves.forEach((wave, i) => {
    const [y0, y1] = wave,
      mid = (y0 + y1) / 2,
      depth = depthOf(wave);
    const p = a(mid, 0),
      q = b(mid, 0),
      length = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const cuts = new Set([0, length]);
    const here = patches.filter((r) => mid > r[2] && mid < r[3] && r[0] < length && detail > 0);
    for (const r of here) cuts.add(Math.max(0, r[0])).add(Math.min(length, r[1]));
    const marks = [...cuts].sort((m, n) => m - n);
    for (let k = 0; k + 1 < marks.length; k++) {
      const u0 = marks[k],
        u1 = marks[k + 1];
      if (u1 - u0 < 0.01) continue;
      const patch = here.find((r) => (u0 + u1) / 2 > r[0] && (u0 + u1) / 2 < r[1]);
      const tone = patch ? TONES[patch[4]] : detail === 0 ? (i % 2 ? GROOVE : SKIN_LIGHT) : hash(i, seed) > 0.62 ? SKIN_LIGHT : SKIN;
      for (let j = 0; j + 1 < profile.length; j++) {
        const [s, m] = profile[j],
          [t, n] = profile[j + 1];
        const at = (y, d, u) => {
          const e = a(y, d),
            f = b(y, d);
          return [e[0] + ((f[0] - e[0]) * u) / length, y, e[1] + ((f[1] - e[1]) * u) / length];
        };
        const lo = y0 + (y1 - y0) * s,
          hi = y0 + (y1 - y0) * t;
        const shade = detail === 1 ? (j ? tone : patch ? tone : GROOVE) : tone;
        quad4(out, 'skin', at(lo, depth * m, u0), at(lo, depth * m, u1), at(hi, depth * n, u1), at(hi, depth * n, u0), shade);
      }
    }
  });
}

/** Scattered darker patches where the sheet is more open, three storeys of windows behind them. */
const scatter = (length, y0, y1, count, seed) =>
  Array.from({ length: count }, (_, i) => {
    const w = 5.5 * (1 + Math.floor(hash(i, seed) * 3)),
      u = 2.75 * Math.floor((hash(i, seed + 1) * (length - w)) / 2.75),
      h = 3 + 4 * hash(i, seed + 2),
      y = y0 + hash(i, seed + 3) * (y1 - y0 - h);
    return [u, u + w, y, y + h, 1 + Math.floor(hash(i, seed + 4) * 2)];
  });

// Read from the photographs of the city front: metres from the north corner, heights.
const CITY_PATCHES = [
  [16, 33, 33.5, 36.7, 2],
  [36, 54, 33.5, 36.7, 1],
  [16, 26, 23, 33.5, 1],
  [36, 41, 25, 30, 1],
  [45, 52, 26, 31, 1],
  [21, 29, 20.4, 25.2, 2],
  [44, 52, 19, 25, 2],
  [36, 41, FOOT, 20.4, 1],
  [10, 21, 20.4, 26, 1],
  [3, 13, FOOT, 20.4, 1],
];
const WATER_PATCHES = [
  [4, 17, 41.5, 44, 1],
  [12, 26, 33, 37, 3],
  [46, 65, 33, 37, 3],
  [15, 24, 26.5, 29.6, 3],
  [44, 48, 26.5, 29.6, 3],
  [60, 66, 26.5, 29.6, 3],
  [10, 40, 3.3, 5.4, 2],
  [44, 82, 3.3, 5.4, 2],
  [6, 16, 11, 13.2, 1],
  [28, 52, 19, 24, 1],
  [30, 60, 43, 47, 1],
];

function tower(out, detail) {
  // Water side: podium and slab are one wall.
  const eastA = (x) => (y, d) => [x + d, zE(y) - d],
    eastB = (x) => (y, d) => [x - d, zE(y) - d];
  skin(out, detail, [...LOW, ...PODIUM_WAVES], eastA(PS - 1.1), eastB(PN), WATER_PATCHES, 1);
  skin(out, detail, [...GAP, ...BODY, ...BENT], eastA(S), eastB(N), WATER_PATCHES, 1);
  skin(out, detail, UPPER, (y, d) => [TERRACE_X, zE(y) - d], eastB(N), [], 1);
  skin(out, detail, CROWN, eastA(S), eastB(N), [], 1);
  // City side, up to the great window; then the crown over it.
  const westA = (y, d) => [N - d, zW(y) + d],
    westB = (y, d) => [S + d, zW(y) + d];
  skin(out, detail, BODY, westA, westB, CITY_PATCHES, 2);
  skin(out, detail, CROWN, westA, westB, [], 2);
  // Ends.
  for (const [x, o, seed] of [[N, -1, 3], [S, 1, 4]]) {
    const e = (y, d) => [x + o * d, zE(y) - d],
      w = (y, d) => [x + o * d, zW(y) + d],
      window = (y, d) => [x + o * d, zW(y) - WRAP],
      foot = (y, d) => [x + o * d, -3.6],
      terrace = (y, d) => [x + o * d, TERRACE_Z];
    if (o > 0) skin(out, detail, [...LOW, ...PODIUM_WAVES], e, foot, [], seed);
    skin(out, detail, GAP, e, foot, [], seed);
    skin(out, detail, BODY, e, w, o > 0 ? [[17, 23, 33, 37, 2], [0, 9, 27, 31, 1]] : [[3, 12, 33, 37, 3], [3, 9, 26, 29.6, 3], [13, 22, 19, 22, 3], [16, 24, FOOT, 38, 1]], seed);
    skin(out, detail, BENT, e, window, [], seed);
    skin(out, detail, UPPER, o > 0 ? terrace : e, window, [], seed);
    skin(out, detail, CROWN, e, w, [], seed);
  }
  // Set-back glass where the slab leaves the podium roof.
  quad4(out, 'glass', [N + 1.2, PODIUM - 0.4, 1.1], [S - 1.2, PODIUM - 0.4, 1.1], [S - 1.2, FOOT + 0.2, 1.1], [N + 1.2, FOOT + 0.2, 1.1], LOBBY);
  for (const [x, o] of [[N, 1], [S, -1]]) {
    quad4(out, 'glass', [x + o * 1.2, PODIUM - 0.4, -3.7], [x + o * 1.2, PODIUM - 0.4, 1.1], [x + o * 1.2, FOOT + 0.2, 1.1], [x + o * 1.2, FOOT + 0.2, -3.7], LOBBY);
    if (detail > 1) quad4(out, 'skin', [x, PODIUM - 0.4, -3.6], [x + o * 1.2, PODIUM - 0.4, -3.6], [x + o * 1.2, FOOT + 0.2, -3.6], [x, FOOT + 0.2, -3.6], GROOVE);
  }
  // Flashing where the slab's skin meets the planted roof.
  quad4(out, 'frame', [N - 0.02, PODIUM - 0.6, EAST + 0.1], [N - 0.02, PODIUM - 0.6, -3.55], [N - 0.02, PODIUM + 0.05, -3.55], [N - 0.02, PODIUM + 0.05, EAST + 0.1], PANEL);
  // Undersides of the skin over that glass.
  quad4(out, 'frame', [N, FOOT, 2.3], [S, FOOT, 2.3], [S, FOOT, 1.05], [N, FOOT, 1.05], SOFFIT);
  for (const [x, o] of [[N, 1], [S, -1]])
    quad4(out, 'frame', [x, FOOT, 1.05], [x + o * 1.25, FOOT, 1.05], [x + o * 1.25, FOOT, -3.6], [x, FOOT, -3.6], SOFFIT);
}

/** The bent front: glass from the kink to the crown, turning both corners. */
function greatWindow(out, detail) {
  const x0 = N + 0.35,
    x1 = S - 0.35,
    back = (y) => zW(y) - WRAP - 0.15;
  const rows = [KINK - 0.15, 41.6, 43.9, 46.2, 48.3, 50.5, HEAD + 0.15];
  const columns = 30;
  const tall = detail < 2 ? [[rows[0], rows[4]], [rows[4], rows[6]]] : rows.slice(1).map((y, i) => [rows[i], y]);
  const Z = (y) => glassZ(y);
  tall.forEach(([a, b], r) => {
    const top = a > 48;
    const spans = detail < 2 ? [[0, 1, top ? CLEAR : GLASS]] : top ? [[0, 0.72, CLEAR], [0.72, 1, GLASS2]] : r % 2 ? [[0, 1, GLASS]] : [[0, 0.35, GLASS2], [0.35, 0.8, GLASS], [0.8, 1, GLASS2]];
    for (const [s, t, c] of spans) {
      const p = x0 + (x1 - x0) * s,
        q = x0 + (x1 - x0) * t;
      quad4(out, 'glass', [p, a, Z(a)], [q, a, Z(a)], [q, b, Z(b)], [p, b, Z(b)], c);
    }
    quad4(out, 'glass', [x0, a, back(a)], [x0, a, Z(a)], [x0, b, Z(b)], [x0, b, back(b)], top ? CLEAR : GLASS);
    quad4(out, 'glass', [x1, a, back(a)], [x1, a, Z(a)], [x1, b, Z(b)], [x1, b, back(b)], GLASS);
  });
  // Sill where the skin stops and soffit under the crown.
  const sill = KINK - 0.02,
    head = HEAD;
  quad4(out, 'frame', [N, sill, zW(KINK)], [S, sill, zW(KINK)], [S, sill, Z(KINK) - 0.4], [N, sill, Z(KINK) - 0.4], EDGE);
  quad4(out, 'frame', [N, head, zW(head) + 0.05], [S, head, zW(head) + 0.05], [S, head, Z(head) - 0.4], [N, head, Z(head) - 0.4], SOFFIT);
  for (const [x, o] of [[N, 1], [S, -1]]) {
    quad4(out, 'frame', [x, sill, back(KINK)], [x + o * 0.6, sill, back(KINK)], [x + o * 0.6, sill, zW(KINK)], [x, sill, zW(KINK)], EDGE);
    quad4(out, 'frame', [x, head, back(head)], [x + o * 0.6, head, back(head)], [x + o * 0.6, head, zW(head)], [x, head, zW(head)], SOFFIT);
  }
  // Jambs closing the slot between the end skin and the glass behind it.
  for (const [x, o] of [[N, 1], [S, -1]]) {
    const z = (y) => zW(y) - WRAP;
    quad4(out, 'frame', [x - o * 0.02, sill - 0.05, z(KINK)], [x + o * 0.55, sill - 0.05, z(KINK) - 0.12], [x + o * 0.55, head + 0.05, z(head) - 0.12], [x - o * 0.02, head + 0.05, z(head)], EDGE);
  }
  if (detail === 0) return;
  // The straight metal edge between skin and glass on the ends.
  for (const [x, o] of [[N, -1], [S, 1]]) {
    const y0 = KINK - 0.1,
      y1 = HEAD + 0.1;
    beam(out, 'frame', [x + o * 0.12, y0, zW(KINK) - WRAP + 0.05], [x + o * 0.12, y1, zW(HEAD) - WRAP + 0.05], 0.42, 1.0, EDGE);
  }
  if (detail === 1) return;
  const w = detail === 3 ? 0.17 : 0.24;
  const step = detail === 3 ? 1 : 2;
  for (let c = 0; c <= columns; c += step) {
    const x = x0 + ((x1 - x0) * c) / columns;
    beam(out, 'frame', [x, rows[0], Z(rows[0]) + 0.06], [x, rows[6], Z(rows[6]) + 0.06], w, 0.24, FRAME);
  }
  for (const y of rows.slice(1, 6)) {
    abox(out, 'frame', [x0 - 0.12, y - w / 2, Z(y) - 0.1], [x1 + 0.12, y + w / 2, Z(y) + 0.2], FRAME, { bottom: true });
    for (const [x, o] of [[x0, -1], [x1, 1]])
      abox(out, 'frame', [Math.min(x, x + o * 0.14), y - w / 2, back(y)], [Math.max(x, x + o * 0.14), y + w / 2, Z(y)], FRAME, { bottom: true });
  }
  for (const [x, o] of [[x0, -1], [x1, 1]])
    for (const f of [0.25, 0.5, 0.75]) {
      const z = (y) => back(y) + (Z(y) - back(y)) * f;
      beam(out, 'frame', [x + o * 0.05, rows[0], z(rows[0])], [x + o * 0.05, rows[6], z(rows[6])], w, 0.2, FRAME);
    }
}

/** The open corner high on the water side, under the crown at the fjord end. */
function terrace(out, detail) {
  const z0 = zE(DECK),
    head = HEAD;
  const inner = detail === 0 ? LOBBY : GLASS2;
  quad4(out, 'glass', [TERRACE_X - 0.1, DECK - 0.1, TERRACE_Z], [S - 0.02, DECK - 0.1, TERRACE_Z], [S - 0.02, head + 0.1, TERRACE_Z], [TERRACE_X - 0.1, head + 0.1, TERRACE_Z], inner);
  quad4(out, 'skin', [TERRACE_X, DECK - 0.1, z0], [TERRACE_X, DECK - 0.1, TERRACE_Z], [TERRACE_X, head + 0.1, TERRACE_Z], [TERRACE_X, head + 0.1, zE(head)], PANEL);
  quad4(out, 'roof', [TERRACE_X, DECK, z0], [S, DECK, z0], [S, DECK, TERRACE_Z], [TERRACE_X, DECK, TERRACE_Z], FLAT);
  quad4(out, 'frame', [TERRACE_X, head, zE(head)], [S, head, zE(head)], [S, head, TERRACE_Z], [TERRACE_X, head, TERRACE_Z], SOFFIT);
  if (detail < 2) return;
  for (let i = 1; i < 6; i++) {
    const x = TERRACE_X + ((S - TERRACE_X) * i) / 6;
    abox(out, 'frame', [x - 0.09, DECK, TERRACE_Z - 0.12], [x + 0.09, head, TERRACE_Z], FRAME, { bottom: false });
  }
  const rail = (a, b) => {
    beam(out, 'frame', a, b, 0.14, 0.14, FRAME);
    const n = 5;
    if (detail === 3)
      for (let i = 0; i <= n; i++) {
        const x = a[0] + ((b[0] - a[0]) * i) / n,
          z = a[2] + ((b[2] - a[2]) * i) / n;
        abox(out, 'frame', [x - 0.07, DECK, z - 0.07], [x + 0.07, a[1], z + 0.07], FRAME, { bottom: false });
      }
  };
  rail([TERRACE_X + 0.1, DECK + 1.1, z0 + 0.25], [S - 0.2, DECK + 1.1, z0 + 0.25]);
  rail([S - 0.2, DECK + 1.1, z0 + 0.25], [S - 0.2, DECK + 1.1, TERRACE_Z]);
}

function towerRoof(out, detail) {
  const y = detail > 1 ? TOP - 0.35 : TOP;
  const e = zE(TOP),
    w = zW(TOP);
  const t = detail > 1 ? 0.45 : 0;
  quad4(out, 'roof', [N + t, y, w - t], [S - t, y, w - t], [S - t, y, e + t], [N + t, y, e + t], FLAT);
  if (detail < 2) return;
  // Parapet: its flat top and inner face.
  const outer = [[N, w], [S, w], [S, e], [N, e]],
    inner = [[N + t, w - t], [S - t, w - t], [S - t, e + t], [N + t, e + t]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'frame', [outer[i][0], TOP, outer[i][1]], [outer[j][0], TOP, outer[j][1]], [inner[j][0], TOP, inner[j][1]], [inner[i][0], TOP, inner[i][1]], EDGE);
    quad4(out, 'frame', [inner[i][0], TOP, inner[i][1]], [inner[j][0], TOP, inner[j][1]], [inner[j][0], y, inner[j][1]], [inner[i][0], y, inner[i][1]], EDGE);
  }
  for (const [x0, z0, x1, z1, h] of [[-10, -8, -4, -4, 0.7], [2, -6, 12, -2, 0.5], [20, -9, 26, -5, 0.7], [32, -5, 40, -1, 0.5]])
    abox(out, 'frame', [x0, y, z0], [x1, y + h, z1], PANEL, { bottom: false });
}

function podium(out, detail) {
  // Skin: city side, both ends and the short return beside the slab.
  const slope = (22.9 - 31) / (PS - PN);
  const nw = (y, d) => [PN - d, podiumZ(PN) + d * (1 - slope)],
    sw = (y, d) => [PS + d, podiumZ(PS) + d * (1 + slope)],
    ne = (y, d) => [PN - d, EAST - d],
    se = (y, d) => [PS + d, -4.5 - d];
  skin(out, detail, PODIUM_WAVES, nw, sw, [[26, 40, 6.5, 13, 1], [48, 58, 3.3, 10, 1], [64, 72, 8, 13, 1], [70, 86, 3.3, 8, 2], [4, 22, 3.3, 7.3, 1]], 5);
  skin(out, detail, PODIUM_WAVES, ne, nw, [[30, 50, 4, 7.3, 1], [8, 22, 8, 11, 1]], 6);
  skin(out, detail, PODIUM_WAVES, sw, se, [[1, 27, 7.3, 11, 2]], 7);
  skin(out, detail, PODIUM_WAVES, se, (y, d) => [S, -4.5 - d], [], 7);

  // Set-back ground floor: grey panels at the water end, a deep entrance at the city corner, glass elsewhere.
  const y0 = -1.2,
    y1 = 3.35;
  const W = (x) => podiumZ(x) - 2.6;
  const ex = PN + 7;
  const wall = (key, a, b, c) => quad4(out, key, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], c);
  wall('base', [PN, EAST], [PN, -9.5], PANEL);
  wall('base', [PN, -9.5], [ex, -9.5], PANEL);
  wall('glass', [ex, -9.5], [ex, W(ex)], LOBBY);
  const bays = detail < 2 ? 1 : 6;
  for (let i = 0; i < bays; i++) {
    const p = ex + ((S - 0.2 - ex) * i) / bays,
      q = ex + ((S - 0.2 - ex) * (i + 1)) / bays;
    wall('glass', [p, W(p)], [q, W(q)], i % 3 === 1 ? LOBBY2 : LOBBY);
  }
  wall('glass', [S - 0.2, W(S)], [S - 0.2, -4.4], LOBBY);
  // Its ceiling, the underside of the podium.
  const c = 3.3;
  quad4(out, 'frame', [PN, c, -9.6], [ex + 0.1, c, -9.6], [ex + 0.1, c, podiumZ(ex)], [PN, c, podiumZ(PN)], SOFFIT);
  quad4(out, 'frame', [ex, c, W(ex) - 0.1], [S, c, W(S) - 0.1], [S, c, podiumZ(S)], [ex, c, podiumZ(ex)], SOFFIT);
  quad4(out, 'frame', [S - 0.3, c, -4.5], [PS, c, -4.5], [PS, c, podiumZ(PS)], [S - 0.3, c, podiumZ(S - 0.3)], SOFFIT);
  if (detail > 1) {
    const n = detail === 3 ? 36 : 18;
    for (let i = 0; i <= n; i++) {
      const x = ex + ((S - 0.2 - ex) * i) / n;
      abox(out, 'frame', [x - 0.09, -0.4, W(x) - 0.05], [x + 0.09, c, W(x) + 0.14], FRAME, { bottom: false });
    }
    for (let z = -3.4; z < W(S) - 0.5; z += detail === 3 ? 2.4 : 4.8)
      abox(out, 'frame', [S - 0.25, -0.4, z - 0.09], [S - 0.06, c, z + 0.09], FRAME, { bottom: false });
    for (let z = -6; z < W(ex); z += detail === 3 ? 2.4 : 4.8)
      abox(out, 'frame', [ex - 0.14, -0.4, z - 0.09], [ex + 0.05, c, z + 0.09], FRAME, { bottom: false });
  }

  // Planted roof behind a thin parapet.
  const y = detail > 1 ? PODIUM - 0.3 : PODIUM;
  const t = detail > 1 ? 0.4 : 0;
  const strips = detail < 2 ? 1 : 5;
  const back = 1.05;
  for (let i = 0; i < strips; i++) {
    const p = N + ((PS - t - N) * i) / strips,
      q = N + ((PS - t - N) * (i + 1)) / strips;
    quad4(out, 'roof', [p, y, podiumZ(p) - t], [q, y, podiumZ(q) - t], [q, y, back], [p, y, back], i % 2 ? SEDUM2 : SEDUM);
  }
  quad4(out, 'roof', [PN + t, y, podiumZ(PN) - t], [N, y, podiumZ(N) - t], [N, y, EAST + t], [PN + t, y, EAST + t], SEDUM);
  quad4(out, 'roof', [N, y, back], [N + 1.3, y, back], [N + 1.3, y, -3.7], [N, y, -3.7], FLAT);
  quad4(out, 'roof', [S - 1.3, y, back], [PS - t, y, back], [PS - t, y, -4.5 + t], [S - 1.3, y, -4.5 + t], FLAT);
  if (detail < 2) return;
  const ring = [[N, EAST], [PN, EAST], [PN, podiumZ(PN)], [PS, podiumZ(PS)], [PS, -4.5], [S, -4.5]],
    inside = [[N, EAST + t], [PN + t, EAST + t], [PN + t, podiumZ(PN) - t], [PS - t, podiumZ(PS) - t], [PS - t, -4.5 + t], [S, -4.5 + t]];
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b, p, q] = [ring[i], ring[i + 1], inside[i], inside[i + 1]];
    quad4(out, 'frame', [a[0], PODIUM, a[1]], [b[0], PODIUM, b[1]], [q[0], PODIUM, q[1]], [p[0], PODIUM, p[1]], EDGE);
    quad4(out, 'frame', [p[0], PODIUM, p[1]], [q[0], PODIUM, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], EDGE);
  }
  // Sloping rooflight along the slab's foot and the round vents beside it.
  const L0 = N + 2,
    L1 = S - 14;
  quad4(out, 'glass', [L0, y, 5.2], [L1, y, 5.2], [L1, y + 1.5, 1.6], [L0, y + 1.5, 1.6], CLEAR);
  for (const x of [L0, L1]) fan(out, 'frame', [[x, y, 5.2], [x, y, 1.1], [x, y + 1.5, 1.1], [x, y + 1.5, 1.6]], PANEL);
  quad4(out, 'frame', [L0, y + 1.5, 1.6], [L1, y + 1.5, 1.6], [L1, y + 1.5, 1.05], [L0, y + 1.5, 1.05], PANEL);
  if (detail === 3)
    for (let x = L0 + 2.6; x < L1 - 1; x += 2.6) beam(out, 'frame', [x, y + 0.04, 5.2], [x, y + 1.54, 1.6], 0.14, 0.14, FRAME);
  const sides = detail === 3 ? 16 : 8;
  for (const [x, z, r] of [[8, 9.5, 2.1], [13, 8.6, 1.5], [20, 9.2, 2.4], [28, 8.4, 1.4], [40, 9, 2.4], [45, 6.5, 1.8]]) {
    const circle = (h) => Array.from({ length: sides }, (_, i) => [x + r * Math.cos((2 * Math.PI * i) / sides), h, z - r * Math.sin((2 * Math.PI * i) / sides)]);
    const low = circle(y),
      high = circle(y + 0.6);
    for (let i = 0; i < sides; i++) quad4(out, 'frame', low[i], low[(i + 1) % sides], high[(i + 1) % sides], high[i], PANEL);
    fan(out, 'frame', high, FRAME);
  }
}

/** The concrete quay wall the building stands on, seen along the water. */
function plinth(out, detail) {
  const o = 0.12;
  const run = (a, b) => quad4(out, 'base', [a[0], -3, a[1]], [b[0], -3, b[1]], [b[0], 1.2, b[1]], [a[0], 1.2, a[1]], CONCRETE);
  run([S + o, EAST - o], [PN - o, EAST - o]);
  run([S + o, -4.4], [S + o, EAST - o]);
  run([PN - o, EAST - o], [PN - o, EAST + 0.3]);
  if (detail === 0) return;
  quad4(out, 'base', [S + o, 1.2, EAST - o], [PN - o, 1.2, EAST - o], [PN - o, 1.2, EAST + 0.3], [S + o, 1.2, EAST + 0.3], CONCRETE);
  quad4(out, 'base', [S + o, 1.2, EAST], [S + o, 1.2, -4.4], [S - 0.3, 1.2, -4.4], [S - 0.3, 1.2, EAST], CONCRETE);
  if (detail < 2) return;
  // Hooded vents low on the wall by the north corner.
  for (let i = 0; i < 4; i++) {
    const x = PN + 5.2 + i * 2.7;
    abox(out, 'frame', [x, 3.0, EAST - 0.95], [x + 1.7, 3.75, EAST], FRAME, { bottom: true });
  }
}

/** MUNCH in leaning white capitals near the city corner. */
function sign(out, detail) {
  if (detail === 0) return;
  const H = 3.1,
    BASE = 8.6,
    U0 = 4.6,
    w = 0.62;
  const slope = (22.9 - 31) / (PS - PN),
    length = Math.hypot(1, slope);
  const P = (u, y, d) => {
    const s = u - ((y - BASE) / H) * 0.35;
    const x = PN + s / length;
    return [x - (d * slope) / length, y, podiumZ(x) + d / length];
  };
  if (detail === 1) {
    quad4(out, 'frame', P(U0, BASE, 0.75), P(U0 + 11.6, BASE, 0.75), P(U0 + 11.6, BASE + H, 0.75), P(U0, BASE + H, 0.75), rgb('d9d9d5'));
    return;
  }
  const near = 0.35,
    far = 0.85;
  const stroke = (points) => {
    const front = points.map(([u, y]) => P(U0 + u, BASE + y, far)),
      back = points.map(([u, y]) => P(U0 + u, BASE + y, near));
    fan(out, 'frame', front, WHITE);
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      quad4(out, 'frame', back[i], back[j], front[j], front[i], PANEL);
    }
  };
  const box = (u0, y0, u1, y1) => stroke([[u0, y0], [u1, y0], [u1, y1], [u0, y1]]);
  // M
  box(0, 0, w, H);
  box(2.1, 0, 2.1 + w, H);
  stroke([[1.05, 0.5], [1.67, 0.5], [2.1, H - 0.9], [2.1, H]]);
  stroke([[1.05, 0.5], [1.67, 0.5], [w, H], [w, H - 0.9]]);
  // U
  box(3.1, 0, 3.1 + w, H);
  box(4.5, 0, 4.5 + w, H);
  box(3.1 + w, 0, 4.5, 0.6);
  // N
  box(5.5, 0, 5.5 + w, H);
  box(7.0, 0, 7.0 + w, H);
  stroke([[5.5 + w, H - 1.0], [7.0, 0], [7.0, 1.0], [5.5 + w, H]]);
  // C
  box(8.0, 0, 8.0 + w, H);
  box(8.0 + w, 0, 9.9, 0.6);
  box(8.0 + w, H - 0.6, 9.9, H);
  box(9.28, 0.6, 9.9, 1.05);
  box(9.28, H - 1.05, 9.9, H - 0.6);
  // H
  box(10.3, 0, 10.3 + w, H);
  box(11.7, 0, 11.7 + w, H);
  box(10.3 + w, 1.3, 11.7, 1.85);
}

function draw(out, detail) {
  plinth(out, detail);
  podium(out, detail);
  tower(out, detail);
  greatWindow(out, detail);
  terrace(out, detail);
  towerRoof(out, detail);
  sign(out, detail);
}

export const raw = {
  skyline: (out) => draw(out, 0),
  district: (out) => draw(out, 1),
  street: (out) => draw(out, 2),
  closeup: (out) => draw(out, 3),
};

const wrap = (level, maxTriangles) =>
  layered(outward(level, { maxTriangles }), { over: ['frame', 'glass', 'roof'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
