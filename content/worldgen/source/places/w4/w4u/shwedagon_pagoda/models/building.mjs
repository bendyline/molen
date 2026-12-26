/**
 * Shwedagon Pagoda, Yangon: the gilded stupa on Singuttara Hill, 112 m from its platform to the tip
 * of the hti, on three redented terraces and an octagonal one; the ring of sixty-four small stupas on
 * its white plinth with a larger one in the middle of each side; the row of niche shrines at its foot;
 * the four devotional halls facing the stairways; the Naungdawgyi, the elder brother pagoda, in the
 * northeast corner; the halls and shrines that fill the marble platform; and the four covered
 * stairways that climb the hill under tiered green roofs.
 *
 * Frame (footprint.json): the stupa's axis is the origin, +Z runs down the south stairway and +X down
 * the east one. Y = 0 is the platform. The stupa's radii are the mapped rings (21.2 m at the foot of
 * the bell, 15.8 m at its band, 11.5 m at its shoulder); heights between them are read from a
 * photograph across Kandawgyi Lake, scaled between the mapped terrace heights (20.11, 62.4 and
 * 88.2 ft) and the published 112 m. HALLS and SHRINES are the mapped buildings of the platform as
 * [x, z, length, width, turn]. One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  gold: { slot: 'roof', graph: 'metal_painted', roughness: 0.46, metallic: 0.3 },
  tile: { slot: 'trim', graph: 'metal_corrugated', roughness: 0.78 },
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  marble: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.72 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.85 },
};

const GOLD = rgb('e6bf57'),
  BRIGHT = rgb('f2d67c'),
  DEEP = rgb('c3953c'),
  WHITE = rgb('ebe4d4'),
  CREAM = rgb('dcc79c'),
  PANEL = rgb('c79a86'),
  MARBLE = rgb('d9d6cd'),
  STONE = rgb('b9b1a1'),
  GREEN = rgb('6d8a72'),
  OLIVE = rgb('8f9567'),
  RED = rgb('7d4838'),
  DARK = rgb('43302a'),
  SHADE = rgb('2f4a44'),
  NICHE = rgb('5e9583'),
  LACQUER = rgb('97382c'),
  STUCCO = rgb('e8d8b4'),
  INK = rgb('2a2624');
const ROOFS = [GREEN, GREEN, OLIVE, GREEN, RED];
const HALLS = [[-90.5,23.5,83,17,1.57],
  [-84,-34,33,13,-1.4],
  [-9.5,-140.3,50.7,27.4,0.07],
  [37.3,94.7,71.8,17.4,0.03],
  [-49.4,-117.6,33.5,24.5,-1.5],
  [42.5,-85.9,36.3,20.5,0.14],
  [96.7,-20.5,46.6,15.3,-1.5],
  [93.5,73.1,35.2,16.9,-1.49],
  [85.6,24.5,48.2,14.9,-1.35],
  [2.6,-104.8,20.5,20.4,-1.46],
  [94.3,-69.5,24.3,13.8,-1.27],
  [25.4,79.7,32.7,10.2,0.01],
  [-25.6,-128.8,17.8,13.3,0.06],
  [35.5,-130.6,17.3,14.1,0.09],
  [96.8,-123.6,16,12.4,0.07],
  [3.9,-86.2,14.5,13.1,0.13],
  [-49.6,68.7,15.9,11.8,0.16],
  [63.5,-94.7,17,11.8,-1.5],
  [-63.4,-97.3,16.1,11.7,-1.3],
  [68.4,-73,19.2,9.1,-1.35],
  [99.6,-86.9,14,12.6,0.26],
  [21.5,-163.8,14.7,11.8,0.15],
  [83.7,-78.5,14,12,-1.27],
  [67.2,-156.6,12.8,12.8,0.05],
  [-63,83.7,16.1,9.4,-1.48],
  [-64.8,-75.8,19.5,7.5,-1.32],
  [-14,92.6,13,11.3,0.03],
  [-43.7,-155.8,12.5,10.7,-1.52],
  [-54,-157,9.9,8.3,-1.51],
  [108.9,-152.5,10.7,7.4,-1.52],
  [64.9,67,9.4,8.6,-1.25],
  [-71.8,80.7,9.4,7.6,-1.54],
  [-74,-104.3,9.7,7.1,-1.27],
  [30.1,-118.6,6.8,6.2,-1.47]];
const SHRINES = [[-28.4,83.5,14.9,13.8,0.13],
  [49.1,77.5,12.3,10.8,-1.53],
  [35.2,-151.7,10.9,10.5,-1.46],
  [43.1,-77.1,11.3,10.2,-1.44],
  [-95.7,50.3,11.4,9,-1.54],
  [59.2,77.5,10.2,9.2,-1.53],
  [-60.7,-143.4,10.1,9.5,-1.5],
  [-28.6,-143.2,10.1,9.1,0.07],
  [87,32.4,10.4,8.7,-1.44],
  [79.3,55.9,9.8,9.1,0.09],
  [-51.9,81.3,9.6,9.3,-1.4],
  [-72.2,69,9.4,9,0],
  [-44,-144.9,9.5,8.9,0.07],
  [-41.8,82.5,9.3,9,-1.44],
  [-89.4,78.4,10.3,9.4,0.55],
  [99.9,-50.7,8.7,8.3,0.06],
  [-68,-123,8.5,8.5,0.09],
  [85.2,43.9,8.8,8.1,-1.42],
  [-77.1,-56.1,7.7,7.4,-1.28],
  [103.5,-97.6,7.8,7.1,0.06],
  [-0.3,-156.6,7.3,7.3,0.13],
  [74.9,67.8,7.2,7.2,0.2],
  [-75.8,-137.7,7.4,7.1,0.08],
  [-80.8,-106.5,7.2,6.6,-1.29],
  [-70.9,-83.5,6.9,6.6,-1.33],
  [-74.4,-144.3,6.2,5.9,0.08],
  [98.4,-40.5,6,5.7,0.03],
  [-73.8,-70.9,6,5.4,0.28],
  [-88.7,-32.5,6,5.5,-1.45],
  [-74.2,-63.4,5.7,5.4,-1.29],
  [67,78,5.8,5.1,0.02],
  [103.7,18.2,5.7,5.3,0.05],
  [72.8,-91.8,5.8,5.2,-0.03],
  [-52.4,-144.1,5.4,5.1,-1.52],
  [86.8,-48,4.9,4.5,-1.55],
  [104.9,1.3,4.8,4.7,0.08],
  [-69,-136.5,4.8,4.8,0.02]];

const pick = (detail, ...values) => values[detail];
const TERRACE = [
  [111, 11],
  [108, 107],
  [-3, 105],
  [-103, 102],
  [-103, -3],
  [-102, -60],
  [-97, -176],
  [24, -176],
  [118, -164],
];

/** Skin between two rings of equal count (outwardRing order), sloping, upright or flat. */
function skin(out, slot, a, ya, b, yb, color) {
  for (let i = 0; i < a.length; i++) {
    const j = (i + 1) % a.length;
    quad4(out, slot, [a[i][0], ya, a[i][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]], color);
  }
}

/** A square of half size `half` whose corners step in `n` times: the plan of the lower terraces. */
function redent(half, flat, n) {
  const step = (half - flat) / n,
    corner = [];
  // First quadrant from the +x side to the +z side.
  for (let i = 0; i < n; i++) {
    corner.push([half - i * step, flat + i * step], [half - (i + 1) * step, flat + i * step]);
  }
  corner.push([flat, half]);
  const turn = (k) => ([x, z]) => (k === 0 ? [x, z] : k === 1 ? [-z, x] : k === 2 ? [-x, -z] : [z, -x]);
  return outwardRing([0, 1, 2, 3].flatMap((k) => corner.map(turn(k))));
}

const octagon = (r) =>
  outwardRing(
    Array.from({ length: 8 }, (_, i) => {
      const a = ((i + 0.5) / 8) * 2 * Math.PI,
        R = r / Math.cos(Math.PI / 8);
      return [R * Math.cos(a), R * Math.sin(a)];
    }),
  );

/** The bell, the turban bands, the lotus, the banana bud and the hti: [height, radius, color]. */
const PROFILE = [
  [26.4, 21.4, GOLD],
  [28, 21.4, DEEP],
  [28.2, 20.4, GOLD],
  [30, 19, GOLD],
  [32.5, 17.3, GOLD],
  [36, 16.1, GOLD],
  [36.1, 16.4, BRIGHT],
  [36.8, 16.4, GOLD],
  [36.9, 15.9, GOLD],
  [40, 15.4, GOLD],
  [43, 14.9, GOLD],
  [45, 14.2, GOLD],
  [47, 12.5, BRIGHT],
  [47.9, 12.1, DEEP],
  [48.6, 12, BRIGHT],
  [48.8, 11, GOLD],
  [50.4, 10.4, DEEP],
  [51.1, 10.3, BRIGHT],
  [51.3, 9.5, GOLD],
  [52.6, 9.4, DEEP],
  [53.3, 9.2, BRIGHT],
  [53.5, 8.5, GOLD],
  [55, 8.2, DEEP],
  [55.7, 8, BRIGHT],
  [55.9, 7.4, GOLD],
  [57.6, 7.2, DEEP],
  [58.3, 7.1, BRIGHT],
  [58.5, 6.6, GOLD],
  [60.1, 6.5, DEEP],
  [60.8, 6.4, BRIGHT],
  [61, 6.1, GOLD],
  [62.6, 7, BRIGHT],
  [63.6, 7, DEEP],
  [63.9, 6.2, GOLD],
  [67.3, 5.6, GOLD],
  [68.2, 6.1, BRIGHT],
  [69.2, 5.4, DEEP],
  [70.6, 5.1, GOLD],
  [71.6, 5.7, BRIGHT],
  [72.4, 5, GOLD],
  [73.6, 5.1, BRIGHT],
  [74.2, 4.5, GOLD],
  [77, 4.7, GOLD],
  [80, 4.75, BRIGHT],
  [83, 4.2, GOLD],
  [86, 3, GOLD],
  [88, 2.25, BRIGHT],
  [90.5, 1.85, DEEP],
  [91, 2.5, DEEP],
  [94.6, 2.65, DEEP],
  [94.8, 3.05, BRIGHT],
  [96.4, 3, GOLD],
  [98.4, 2.1, BRIGHT],
  [100.8, 1.4, GOLD],
  [103.6, 0.95, BRIGHT],
  [106.4, 0.42, GOLD],
  [107.4, 0.62, BRIGHT],
  [108.6, 0.3, GOLD],
  [112, 0, GOLD],
];
// The layers each level keeps, by height.
const KEEP = [
  [26.4, 28, 32.5, 45, 48.6, 73.6, 80, 90.5, 94.8, 100.8, 112],
  [26.4, 28, 30, 36.8, 45, 48.6, 53.3, 63.6, 73.6, 80, 88, 90.5, 94.8, 100.8, 112],
  [26.4, 28, 28.2, 32.5, 36.8, 43, 47, 48.6, 48.8, 53.3, 53.5, 58.3, 63.6, 63.9, 69.2, 73.6, 74.2, 80, 83, 88, 90.5, 91, 94.8, 96.4, 100.8, 106.4, 112],
];

function spin(out, [x, z], layers, sides, scale = 1, base = 0, foot = 0) {
  for (let i = 0; i + 1 < layers.length; i++) {
    const [y, r] = layers[i],
      [Y, R, color] = layers[i + 1];
    lathe(out, 'gold', [x, z], [[base + (y - foot) * scale, r * scale, r * scale], [base + (Y - foot) * scale, R * scale, R * scale]], sides, (Y - y) * scale > 2.4 ? GOLD : color, { capTop: false, rotation: Math.PI / sides });
  }
}

const profileOf = (detail) => (detail === 3 ? PROFILE.filter(([y]) => ![36, 36.9, 40, 107.4, 108.6, 70.6].includes(y)) : PROFILE.filter(([y]) => KEEP[detail].includes(y)));

function stupa(out, detail) {
  // The white plinth and its four bays.
  const plinth = outwardRing(
    [0, 1, 2, 3].flatMap((k) =>
      (detail === 0
        ? [[51.5, 27.5], [27.5, 51.5]]
        : [[51.5, 27.5], [51.5, 30], [48.9, 30], [48.9, 36.7], [46.7, 36.7], [46.7, 43.3], [43.3, 46.7], [36.7, 46.7], [36.7, 48.9], [30, 48.9], [30, 51.5], [27.5, 51.5]]
      ).map(([x, z]) => [[x, z], [-z, x], [-x, -z], [z, -x]][k]),
    ),
  );
  extrude(out, 'white', plinth, -1.2, 6.1, WHITE, { topSlot: 'marble', topColor: CREAM });
  const grown = (ring, k) => ring.map(([x, z]) => [x * k, z * k]);
  if (detail > 1) {
    for (const [y, Y, k, c] of detail === 3 ? [[0.3, 1.1, 1.014, WHITE], [2.2, 4.3, 1.003, PANEL], [5.4, 6.1, 1.012, CREAM]] : [[2.2, 4.3, 1.004, PANEL]]) {
      const r = grown(plinth, k);
      skin(out, 'white', r, y, r, Y, c);
      if (k > 1.005) {
        skin(out, 'white', r, Y, plinth, Y, c);
        skin(out, 'white', plinth, y, r, y, c);
      }
    }
  }
  for (const [nx, nz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const F = facade([nx * 51, nz * 51], [nz, -nx]);
    fbox(out, 'white', F, -5.3, 5.3, -1.2, 6.1, -1, 5, WHITE);
    if (detail > 0) zedi(out, F.P(0, 0, 0.6), 6.1, 15, detail, true);
  }
  // Three redented terraces, each a battered wall under a ledge.
  const n = pick(detail, 1, 2, 3, 6);
  const T = (half) => redent(half, half * 0.48, n);
  const courses = pick(
    detail,
    [[6, 41], [19, 29.6]],
    [[6, 41], [12.4, 36.4], [12.5, 34.8], [19, 30.4]],
    [[6, 41], [10.2, 38.4], [10.3, 36.9], [14.6, 34.3], [14.7, 33], [19, 30.4]],
    [[6, 41], [6.9, 41], [7, 40.3], [8.7, 39.3], [8.8, 39.2], [10.2, 38.9], [10.3, 37], [11.1, 37], [11.2, 36.3], [13, 35.2], [13.1, 35], [14.6, 34.8], [14.7, 33], [15.5, 33], [15.6, 32.4], [17.4, 31.2], [17.5, 31.1], [19, 31]],
  );
  for (let i = 0; i + 1 < courses.length; i++) {
    const [y, r] = courses[i],
      [Y, R] = courses[i + 1];
    const ledge = Y - y < 0.3;
    skin(out, 'gold', T(r), y, T(R), Y, ledge ? BRIGHT : i % 3 === 1 ? DEEP : GOLD);
  }
  // The ledge at 19 m and the octagonal terraces above it.
  const last = courses.at(-1)[1];
  const flat = last * 0.48,
    inset = (last - flat) / n;
  for (let i = 0; i <= n; i++)
    for (const s of i ? [-1, 1] : [0]) {
      const X = last - i * inset,
        a = i ? s * (flat + (i - 1) * inset) : flat,
        b = i ? s * (flat + i * inset) : -flat,
        [near, far] = a > b ? [a, b] : [b, a];
      quad4(out, 'gold', [-X, 19, near], [X, 19, near], [X, 19, far], [-X, 19, far], BRIGHT);
    }
  const eight = pick(
    detail,
    [[19, 29.5], [26.6, 21.6]],
    [[18.9, 29.6], [26.6, 22.2]],
    [[18.9, 29.6], [20.6, 28.6], [20.7, 27.6], [22.6, 26.4], [22.7, 25.5], [24.6, 24.2], [24.7, 23.3], [26.6, 22.2]],
    [[18.9, 29.6], [19.8, 29.6], [19.9, 28.8], [20.8, 28.3], [20.9, 27.7], [21.7, 27.7], [21.8, 26.9], [22.7, 26.4], [22.8, 25.8], [23.6, 25.8], [23.7, 25], [24.6, 24.5], [24.7, 23.9], [25.5, 23.9], [25.6, 23.1], [26.6, 22.6]],
  );
  for (let i = 0; i + 1 < eight.length; i++) {
    const [y, r] = eight[i],
      [Y, R] = eight[i + 1];
    skin(out, 'gold', octagon(r), y, octagon(R), Y, Y - y < 0.3 ? BRIGHT : i % 4 === 2 ? DEEP : GOLD);
  }
  extrude(out, 'gold', octagon(eight.at(-1)[1]), 26.2, 26.6, GOLD, {});
  spin(out, [0, 0], profileOf(detail), pick(detail, 10, 16, 28, 40));
  if (detail > 1) {
    // Garlands on the bell's shoulder: sixteen pendants of raised gold.
    const m = detail === 3 ? 16 : 0;
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 2 * Math.PI;
      const at = (da, y, r) => [r * Math.cos(a + da), y, r * Math.sin(a + da)];
      tri(out, 'gold', at(0.075, 45, 14.42), at(-0.075, 45, 14.42), at(0, 40.6, 15.55), BRIGHT);
    }
  }
}

/** A small stupa with its umbrella, on a square foot with niches where it is a shrine. */
function zedi(out, [x, , z], y, h, detail, shrine = false, color = GOLD, body = color) {
  const top = y + h;
  let foot = y;
  if (shrine && detail === 0) shrine = false;
  if (shrine) {
    // A square cell with a gabled niche on each side and stepped roofs over it.
    const w = h * 0.19;
    foot = y + h * 0.4;
    abox(out, body === color ? 'gold' : 'white', [x - w, y - 1, z - w], [x + w, y + h * 0.3, z + w], body, { bottom: false });
    if (detail > 1) {
      if (detail === 3 || h > 12) for (const [nx, nz] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const F = facade([x + nx * w, z + nz * w], [nz, -nx]);
        quad4(out, 'dark', F.P(-w * 0.5, y + 0.25, 0.06), F.P(w * 0.5, y + 0.25, 0.06), F.P(w * 0.5, y + h * 0.19, 0.06), F.P(-w * 0.5, y + h * 0.19, 0.06), NICHE);
        if (detail === 3) {
          tri(out, 'gold', F.P(-w * 0.8, y + h * 0.18, 0.3), F.P(w * 0.8, y + h * 0.18, 0.3), F.P(0, y + h * 0.34, 0.3), BRIGHT);
          tri(out, 'gold', F.P(w * 0.8, y + h * 0.18, 0.3), F.P(w * 0.8, y + h * 0.18, -0.1), F.P(0, y + h * 0.34, 0.3), GOLD);
          tri(out, 'gold', F.P(-w * 0.8, y + h * 0.18, -0.1), F.P(-w * 0.8, y + h * 0.18, 0.3), F.P(0, y + h * 0.34, 0.3), GOLD);
        }
      }
      lathe(out, 'gold', [x, z], (detail === 3 ? [[y + h * 0.3 - 0.02, w * 1.55, w * 1.55], [y + h * 0.36, w * 1.05, w * 1.05], [y + h * 0.42, w * 0.8, w * 0.8]] : [[y + h * 0.3 - 0.02, w * 1.55, w * 1.55], [y + h * 0.42, w * 0.8, w * 0.8]]), 4, color, { rotation: Math.PI / 4 });
    } else {
      lathe(out, 'gold', [x, z], [[y + h * 0.3 - 0.02, w * 1.5, w * 1.5], [top, 0, 0]], 4, color, { rotation: Math.PI / 4 });
      return;
    }
  }
  const H = top - foot,
    k = shrine ? 0.72 : 1;
  const layers = pick(
    detail,
    [[0, 0.2], [1, 0]],
    [[0, 0.19], [1, 0]],
    [[0, 0.19], [0.36, 0.085], [1, 0]],
    [[0, 0.2], [0.1, 0.19], [0.11, 0.15], [0.26, 0.12], [0.4, 0.06], [0.7, 0.036], [0.77, 0.02], [0.79, 0.055], [1, 0]],
  ).map(([a, b]) => [foot + a * H, b * H * k, b * H * k]);
  lathe(out, 'gold', [x, z], layers, pick(detail, 4, 4, 4, shrine ? 6 : 5), color, { rotation: Math.PI / 4 });
}

/** The tiered spire of a Burmese hall: shrinking roofs on short storeys, then a finial. */
function pyatthat(out, [cx, cz], turn, w, y, h, tiers, detail, roof = GREEN) {
  const F = facade([cx, cz], [Math.cos(turn), Math.sin(turn)]);
  const n = pick(detail, 1, 1, Math.min(tiers, tiers > 5 ? 6 : 4), tiers);
  const body = h * 0.62,
    ring = (r, yy) => [F.P(-r, yy, r), F.P(r, yy, r), F.P(r, yy, -r), F.P(-r, yy, -r)];
  const wrap4 = (slot, a, b, color) => {
    for (let i = 0; i < 4; i++) quad4(out, slot, a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i], color);
  };
  if (detail < 2) {
    if (detail) wrap4('gold', ring(w * 0.42, y), ring(w * 0.4, y + body * 0.2), DEEP);
    wrap4('gold', ring(w / 2, y + detail * body * 0.18), ring(w * 0.12, y + body), GOLD);
    const a = ring(w * 0.12, y + body),
      p = F.P(0, y + h, 0);
    for (let i = 0; i < 4; i++) tri(out, 'gold', a[i], a[(i + 1) % 4], p, GOLD);
    return;
  }
  let at = y;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      r = (w / 2) * (1 - t * 0.84),
      next = (w / 2) * (1 - ((i + 1) / n) * 0.84);
    const step = (body / n) * (1.25 - 0.5 * t);
    const lip = step * 0.14;
    // Eave edge, roof, and the storey over it.
    if (detail > 2) wrap4('gold', ring(r * 1.02, at), ring(r * 1.04, at + lip), BRIGHT);
    if (i) fan(out, 'gold', ring(r * 1.02, at).reverse(), DEEP);
    wrap4(roof === GOLD ? 'gold' : 'tile', ring(r * 1.02, at + (detail > 2 ? lip : 0)), ring(next * 0.86, at + step * 0.62), roof);
    wrap4('gold', ring(next * 0.86, at + step * 0.62), ring(next * 0.84, at + step), i % 2 ? GOLD : DEEP);
    if (detail === 3) {
      // Flame points at the corners and a gable in the middle of each side.
      const c = ring(r * 1.04, at + lip),
        up = ring(r * 1.1, at + lip + step * 0.55);
      for (let k = 0; k < 4; k++) {
        const G = facade(...(() => { const a = c[k], b = c[(k + 1) % 4]; return [[(a[0] + b[0]) / 2, (a[2] + b[2]) / 2], [b[0] - a[0], b[2] - a[2]]]; })());
        const d = 0.02,
          q = r * 0.42,
          Y = at + lip;
        tri(out, 'gold', G.P(-q, Y, d), G.P(q, Y, d), G.P(0, Y + step * 0.6, d - r * 0.08), BRIGHT);
        const e = [c[k], [(c[k][0] * 3 + c[(k + 1) % 4][0]) / 4, at + lip, (c[k][2] * 3 + c[(k + 1) % 4][2]) / 4], [(c[k][0] * 3 + c[(k + 3) % 4][0]) / 4, at + lip, (c[k][2] * 3 + c[(k + 3) % 4][2]) / 4]];
        tri(out, 'gold', e[0], e[1], up[k], BRIGHT);
        tri(out, 'gold', e[2], e[0], up[k], BRIGHT);
      }
    }
    at += step;
  }
  const r = w * 0.075,
    H = y + h - at;
  const spire = pick(detail, [], [[0, 1], [1, 0]], [[0, 1.1], [0.5, 0.6], [1, 0]], [[0, 1.2], [0.12, 0.9], [0.4, 0.75], [0.6, 0.3], [0.66, 0.75], [0.76, 0.35], [1, 0]]);
  lathe(out, 'gold', [cx, cz], spire.map(([a, b]) => [at - 0.02 + a * H, b * r, b * r]), detail === 3 ? 6 : 4, BRIGHT, { rotation: turn + Math.PI / 4 });
}

/** A two-tiered hall roof on a rectangle: skirt, clerestory and a gable along the long side. */
function roofs(out, F, w, l, eave, detail, color) {
  const W = w / 2 + 0.9,
    L = l / 2 + 0.9,
    s = Math.min(l, w) * 0.24,
    a = s * 0.62 + 0.4;
  const rect = (u, v, y) => [F.P(-u, y, v), F.P(u, y, v), F.P(u, y, -v), F.P(-u, y, -v)];
  const soffit = (p, q) => {
    if (detail < 3) return void fan(out, 'gold', [...p].reverse(), DEEP);
    for (let i = 0; i < 4; i++) quad4(out, 'gold', p[(i + 1) % 4], p[i], q[i], q[(i + 1) % 4], DEEP);
  };
  if (detail === 1) {
    const top = eave + L * 0.95,
      b = rect(W, L, eave);
    quad4(out, 'tile', b[0], b[1], F.P(W - L * 0.4, top, 0), F.P(-W + L * 0.4, top, 0), color);
    quad4(out, 'tile', b[2], b[3], F.P(-W + L * 0.4, top, 0), F.P(W - L * 0.4, top, 0), color);
    tri(out, 'gold', b[1], b[2], F.P(W - L * 0.4, top, 0), DEEP);
    tri(out, 'gold', b[3], b[0], F.P(-W + L * 0.4, top, 0), DEEP);
    return top;
  }
  const wrap4 = (slot, p, q, c) => {
    for (let i = 0; i < 4; i++) quad4(out, slot, p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i], c);
  };
  soffit(rect(W, L, eave), rect(w / 2 - 0.42, l / 2 - 0.42, eave));
  const lip = detail > 2 ? 0.45 : 0;
  if (lip) wrap4('gold', rect(W, L, eave), rect(W + 0.05, L + 0.05, eave + lip), BRIGHT);
  wrap4('tile', rect(W, L, eave + lip), rect(W - s, L - s, eave + lip + a), color);
  const y = eave + lip + a,
    Y = y + (detail > 0 ? 1.1 : 0.2);
  wrap4('gold', rect(W - s, L - s, y), rect(W - s, L - s, Y), DEEP);
  const u = W - s + 0.6,
    v = L - s + 0.6,
    top = Y + v * 0.72;
  soffit(rect(u, v, Y - 0.02), rect(W - s - 0.02, L - s - 0.02, Y - 0.02));
  quad4(out, 'tile', F.P(-u, Y, v), F.P(u, Y, v), F.P(u, top, 0), F.P(-u, top, 0), color);
  quad4(out, 'tile', F.P(u, Y, -v), F.P(-u, Y, -v), F.P(-u, top, 0), F.P(u, top, 0), color);
  tri(out, 'gold', F.P(u, Y, v), F.P(u, Y, -v), F.P(u, top, 0), RED);
  tri(out, 'gold', F.P(-u, Y, -v), F.P(-u, Y, v), F.P(-u, top, 0), RED);
  if (detail > 2) {
    // Bargeboards up both gables, tipped with flames, and the ridge.
    for (const q of [-1, 1])
      for (const r of [-1, 1]) {
        const p = [F.P(q * u, Y - 0.1, r * v), F.P(q * u, Y + 0.6, r * v), F.P(q * u, top + 0.9, 0), F.P(q * u, top - 0.1, 0)];
        const o = p.map((_, i) => F.P(q * (u + 0.22), [Y - 0.1, Y + 0.6, top + 0.9, top - 0.1][i], [r * v, r * v, 0, 0][i]));
        const front = q * r > 0 ? [o[0], o[3], o[2], o[1]] : [o[0], o[1], o[2], o[3]];
        quad4(out, 'gold', ...front, BRIGHT);
        const back = q * r > 0 ? [p[0], p[1], p[2], p[3]] : [p[0], p[3], p[2], p[1]];
        quad4(out, 'gold', ...back, BRIGHT);
        const t = q * r > 0 ? [o[1], o[2], p[2], p[1]] : [p[1], p[2], o[2], o[1]];
        quad4(out, 'gold', ...t, BRIGHT);
      }
    fbox(out, 'gold', F, -u, u, top - 0.15, top + 0.3, -0.18, 0.18, GOLD);
  }
  return top;
}

function hall(out, [x, z, w, l, turn], index, detail, { height, spire = false, lift = 0, foot = lift - 1 } = {}) {
  const F = facade([x, z], [Math.cos(turn), Math.sin(turn)]);
  const eave = lift + (height ?? 4.2 + Math.min(l, 18) * 0.11);
  const color = ROOFS[index % ROOFS.length];
  const cream = index % 3 !== 1;
  fbox(out, cream ? 'white' : 'gold', F, -w / 2 + 0.4, w / 2 - 0.4, foot, eave + 0.1, -l / 2 + 0.4, l / 2 - 0.4, cream ? CREAM : DEEP);
  if (detail > 1) {
    // Open bays between gilded columns.
    for (const [G, len] of [
      [facade([F.P(0, 0, l / 2 - 0.4)[0], F.P(0, 0, l / 2 - 0.4)[2]], F.along), w],
      [facade([F.P(0, 0, -l / 2 + 0.4)[0], F.P(0, 0, -l / 2 + 0.4)[2]], F.along.map((v) => -v)), w],
      [facade([F.P(w / 2 - 0.4, 0, 0)[0], F.P(w / 2 - 0.4, 0, 0)[2]], F.normal.map((v) => -v)), l],
      [facade([F.P(-w / 2 + 0.4, 0, 0)[0], F.P(-w / 2 + 0.4, 0, 0)[2]], F.normal), l],
    ]) {
      const half = len / 2 - 0.4,
        n = Math.max(1, Math.round((2 * half) / (detail === 3 ? 7 : 9)));
      quad4(out, 'dark', G.P(-half + 0.5, lift + 0.4, 0.06), G.P(half - 0.5, lift + 0.4, 0.06), G.P(half - 0.5, eave - 0.9, 0.06), G.P(-half + 0.5, eave - 0.9, 0.06), index % 2 ? DARK : SHADE);
      if (detail === 3) for (let i = 0; i <= n; i++) {
        const u = -half + 0.3 + ((2 * half - 0.6) * i) / n;
        if (detail === 3) fbox(out, 'gold', G, u - 0.26, u + 0.26, lift, eave, 0, 0.42, GOLD);
      }
    }
  }
  const top = roofs(out, F, w, l, eave, detail, color);
  if (spire) {
    const size = Math.min(w, l) * 0.62;
    pyatthat(out, [x, z], turn, size, top - size * 0.42, size * 1.9 + 3, 5, detail, color === GREEN ? GREEN : GOLD);
  }
  return top;
}

/** One of the four devotional halls: a cross plan, two crossing gables and a seven-tiered spire. */
function devotional(out, [x, z], turn, index, detail) {
  const H = [
    [x, z, 19, 11, turn],
    [x, z, 17, 11, turn + Math.PI / 2],
  ];
  if (detail === 0) {
    lathe(out, 'tile', [x, z], [[-1, 11, 11], [8, 13, 13], [12.5, 6, 6]], 4, GREEN, { rotation: turn + Math.PI / 4, capTop: false });
  } else for (const [i, r] of H.entries()) hall(out, r, i ? 3 : 10 + index * 5, detail, { height: 6.2 + i * 0.35 });
  pyatthat(out, [x, z], turn, 10, detail === 0 ? 11 : 10.6, 18.5, 7, detail, index % 2 ? GOLD : GREEN);
}

function naungdawgyi(out, detail) {
  const [x, z] = [66.4, -126.4];
  const F = facade([x, z], [Math.cos(0.07), Math.sin(0.07)]);
  fbox(out, 'white', F, -22, 22, -1, 1.6, -22, 22, WHITE);
  const at = (r) => octagon(r).map(([a, b]) => [x + a, z + b]);
  const steps = pick(detail, [[1.5, 16], [13.4, 8.2]], [[1.5, 16.4], [5.4, 15], [13.4, 8.8]], [[1.5, 16.4], [5.4, 15.6], [5.5, 13.6], [9.4, 12.4], [9.5, 10.6], [13.4, 9]], [[1.5, 16.6], [2.6, 16.6], [2.7, 15.9], [4.6, 15.5], [4.7, 15.8], [5.4, 15.8], [5.5, 13.8], [6.6, 13.8], [6.7, 13.1], [8.6, 12.4], [8.7, 12.7], [9.4, 12.7], [9.5, 10.8], [10.6, 10.8], [10.7, 10.2], [13.4, 9]]);
  for (let i = 0; i + 1 < steps.length; i++) skin(out, i < (detail === 3 ? 6 : 1) && detail > 0 ? 'white' : 'gold', at(steps[i][1]), steps[i][0], at(steps[i + 1][1]), steps[i + 1][0], i < (detail === 3 ? 6 : 1) && detail > 0 ? WHITE : steps[i + 1][0] - steps[i][0] < 0.3 ? BRIGHT : GOLD);
  extrude(out, 'gold', at(steps.at(-1)[1]), 13, 13.4, GOLD, {});
  const layers = detail < 2 ? PROFILE.filter(([y]) => [26.4, 32.5, 45, 48.6, 80, 94.8, 112].includes(y)) : profileOf(detail - 1);
  spin(out, [x, z], layers, pick(detail, 6, 8, 12, 20), 0.388, 13.3, 26.4);
  if (detail === 0) return;
  for (let i = 0; i < 24; i++) {
    const side = Math.floor(i / 6),
      u = -20 + ((i % 6) * 40) / 6;
    const p = [F.P(u, 0, 20), F.P(20, 0, -u), F.P(-u, 0, -20), F.P(-20, 0, u)][side];
    if (detail > 1 || i % 2 === 0) zedi(out, p, 1.6, 6.8, detail === 3 ? 2 : 1, detail > 1);
  }
}

// ------------------------------------------------------------------------------------- stairways

/** Paths downhill: [x, z, width, floor]. The floors follow the hill. */
const STAIRS = [
  { gate: -7, path: [[-3, 84, 10, 0], [-3.5, 118, 10, -4], [-3, 121, 22, -5], [-4, 159, 22, -12], [-7, 178, 26, -16], [-11.5, 192, 32, -17.6], [-13, 212, 33, -18.5], [-17.5, 279, 33, -19]] },
  { gate: 11, path: [[-99, -6.5, 14, 0], [-141, -10, 14, -0.8], [-166, -12, 14, -4.2], [-191, -13.3, 14, -8.2], [-216, -15, 14, -14.2], [-241, -16.4, 14, -21], [-264, -18, 14, -25]] },
  { gate: -7, path: [[101, 9, 12, 0], [109, 11, 20, -3], [125, 12.5, 28, -7.5], [159, 16.5, 29, -16.5], [184, 19.8, 29, -20.2], [214, 24, 28, -22], [238, 27, 28, -24.5], [259, 29.5, 28, -28], [290, 32.8, 27, -33], [311, 36, 16, -35]] },
  { gate: -7, path: [[22, -169, 19, 0], [23, -191, 14, -3], [26, -216, 15, -7], [31, -241, 20, -12], [36, -279, 20, -21]] },
];

function stairway(out, { path, gate }, index, detail) {
  // Bays of one roof each, stepping down the slope.
  const length = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  const total = length.reduce((a, b) => a + b, 0),
    n = Math.round(total / pick(detail, 95, 45, 30, 18));
  const at = (s) => {
    let i = 0;
    while (i < length.length - 1 && s > length[i]) s -= length[i++];
    const t = Math.min(1, s / length[i]);
    return path[i].map((v, k) => v + (path[i + 1][k] - v) * t);
  };
  for (let i = 0; i < n; i++) {
    const a = at((total * i) / n),
      b = at((total * (i + 1)) / n),
      m = at((total * (i + 0.5)) / n);
    const F = facade([a[0], a[1]], [b[0] - a[0], b[1] - a[1]]);
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]),
      W = m[2] / 2,
      floor = m[3] + (a[3] - b[3]) * 0.25,
      // The north flank falls faster on some terrains, so its bays share one deep foot.
      low = index === 3 ? -28 : Math.min(a[3], b[3]) - 5;
    const e0 = floor + 4.4,
      e1 = e0 + Math.min(W, 9) * 0.26,
      e2 = e1 + (detail > 0 ? 1.1 : 0.1),
      in1 = W * 0.52,
      e3 = e2 + Math.min(W, 10) * 0.42,
      o = 0.9;
    if (detail < 2) {
      const e = floor + 4.4,
        t = e + Math.min(W, 10) * 0.85;
      fbox(out, 'white', F, 0, L, low, e, -W, W, CREAM);
      quad4(out, 'tile', F.P(0, e, W + o), F.P(L, e, W + o), F.P(L, t, 0), F.P(0, t, 0), GREEN);
      quad4(out, 'tile', F.P(L, e, -W - o), F.P(0, e, -W - o), F.P(0, t, 0), F.P(L, t, 0), GREEN);
      tri(out, 'gold', F.P(L, e, W + o), F.P(L, e, -W - o), F.P(L, t, 0), DEEP);
      tri(out, 'gold', F.P(0, e, -W - o), F.P(0, e, W + o), F.P(0, t, 0), DEEP);
      if (detail && i % 2 === 1) pyatthat(out, [m[0], m[1]], Math.atan2(F.along[1], F.along[0]), 10, e + 2, 17, 5, detail, GREEN);
      continue;
    }
    fbox(out, 'white', F, 0, L, low, e0 + 0.1, -W, W, CREAM);
    if (detail > 1)
      for (const s of [-1, 1]) {
        const G = facade([F.P(L / 2, 0, s * W)[0], F.P(L / 2, 0, s * W)[2]], F.along.map((v) => v * s));
        quad4(out, 'dark', G.P(-L / 2 + 0.8, floor + 1.2, 0.07), G.P(L / 2 - 0.8, floor + 1.2, 0.07), G.P(L / 2 - 0.8, e0 - 0.7, 0.07), G.P(-L / 2 + 0.8, e0 - 0.7, 0.07), DARK);
        if (detail === 3)
          for (let k = 0; k <= 3; k++) {
            const u = -L / 2 + 0.4 + ((L - 0.8) * k) / 3;
            quad4(out, 'gold', G.P(u - 0.35, floor, 0.2), G.P(u + 0.35, floor, 0.2), G.P(u + 0.35, e0, 0.2), G.P(u - 0.35, e0, 0.2), GOLD);
          }
      }
    const u0 = 0,
      u1 = L + (detail > 1 ? 1.2 : 0);
    for (const s of [-1, 1]) {
      const q = (p) => (s > 0 ? p : p.reverse());
      quad4(out, 'tile', ...q([F.P(u0, e0, s * (W + o)), F.P(u1, e0, s * (W + o)), F.P(u1, e1, s * in1), F.P(u0, e1, s * in1)]), GREEN);
      quad4(out, 'gold', ...q([F.P(u0, e1, s * in1), F.P(u1, e1, s * in1), F.P(u1, e2, s * in1), F.P(u0, e2, s * in1)]), DEEP);
      quad4(out, 'tile', ...q([F.P(u0, e2, s * (in1 + 0.7)), F.P(u1, e2, s * (in1 + 0.7)), F.P(u1, e3, 0), F.P(u0, e3, 0)]), GREEN);
      if (detail > 2) {
        quad4(out, 'gold', ...q([F.P(u0, e0 - 0.4, s * (W + o + 0.05)), F.P(u1, e0 - 0.4, s * (W + o + 0.05)), F.P(u1, e0 + 0.15, s * (W + o + 0.05)), F.P(u0, e0 + 0.15, s * (W + o + 0.05))]), BRIGHT);
        quad4(out, 'gold', ...q([F.P(u0, e0 - 0.05, s * (W - 0.02)), F.P(u1, e0 - 0.05, s * (W - 0.02)), F.P(u1, e0 - 0.05, s * (W + o)), F.P(u0, e0 - 0.05, s * (W + o))]), DEEP);
      }
    }
    // Both ends, gold-edged gables with a dark opening.
    for (const [u, s] of [[u0, -1], [u1, 1]]) {
      const G = facade([F.P(u, 0, 0)[0], F.P(u, 0, 0)[2]], F.normal.map((v) => -v * s));
      const half = in1 + 0.7;
      fan(out, 'gold', [G.P(-W - o, e0 - 0.05, 0), G.P(W + o, e0 - 0.05, 0), G.P(in1, e1, 0), G.P(-in1, e1, 0)], RED);
      quad4(out, 'gold', G.P(-in1, e1, 0), G.P(in1, e1, 0), G.P(in1, e2, 0), G.P(-in1, e2, 0), DEEP);
      tri(out, 'gold', G.P(-half, e2, 0), G.P(half, e2, 0), G.P(0, e3, 0), RED);
      if (detail > 1 && s > 0)
        for (const [p, q] of [[[-half - 0.2, e2 - 0.2], [0, e3 + 0.1]], [[0, e3 + 0.1], [half + 0.2, e2 - 0.2]], [[-W - o, e0 - 0.3], [-in1, e1 - 0.1]], [[in1, e1 - 0.1], [W + o, e0 - 0.3]]])
          quad4(out, 'gold', G.P(p[0], p[1], 0.12), G.P(q[0], q[1], 0.12), G.P(q[0], q[1] + 0.9, 0.12), G.P(p[0], p[1] + 0.9, 0.12), BRIGHT);
    }
    if (detail > 1 && i === n - 1) {
      // The way in at the foot: a wide dark opening between red lacquered columns.
      const G = facade([F.P(L, 0, 0)[0], F.P(L, 0, 0)[2]], F.normal.map((v) => -v));
      const half = W * 0.78;
      quad4(out, 'dark', G.P(-half, b[3] - 0.2, 0.05), G.P(half, b[3] - 0.2, 0.05), G.P(half, e0 - 0.5, 0.05), G.P(-half, e0 - 0.5, 0.05), DARK);
      for (const u of [-half, -half * 0.4, half * 0.4, half]) fbox(out, 'gold', G, u - 0.42, u + 0.42, low, e0 + 0.05, 0, 0.85, LACQUER);
    }
    if (detail > 1 && i % 3 === 1) pyatthat(out, [m[0], m[1]], Math.atan2(F.along[1], F.along[0]), Math.min(9, W * 1.1), e2 + 0.2, Math.min(9, W * 1.1) * 1.75 + 2, 5, detail, GREEN);
  }
  // The gate at the foot, and its pair of chinthe.
  const [x, z, w, y] = path.at(-1),
    p = path.at(-2);
  const F = facade([x, z], [x - p[0], z - p[1]]);
  const turn = Math.atan2(F.along[1], F.along[0]);
  const g = [F.P(gate, 0, 0)[0], F.P(gate, 0, 0)[2]];
  if (detail === 0) return;
  const top = hall(out, [g[0], g[1], w + 1, 13, turn + Math.PI / 2], 10, detail, { height: 7.4, lift: y, foot: y - 7 });
  pyatthat(out, g, turn, 9.5, top - 3.4, 18, 7, detail, GOLD);
  if (detail < 2) return;
  for (const s of [-1, 1]) chinthe(out, facade([F.P(gate + 13, 0, s * (w / 2 - 1))[0], F.P(gate + 13, 0, s * (w / 2 - 1))[2]], F.along), y - 0.3, detail);
}

/** A standing lion of brick and stucco, about ten metres tall, facing +u of its frame. */
function chinthe(out, F, y, detail) {
  fbox(out, 'white', F, -4, 4, y - 6.5, y + 1, -2.2, 2.2, WHITE);
  const box = (a, b, u, U, v, c = WHITE, top = [0, 0]) => {
    const r = (k, yy) => [F.P(a + top[0] * k, yy, v), F.P(b + top[0] * k + top[1] * k, yy, v), F.P(b + top[0] * k + top[1] * k, yy, -v), F.P(a + top[0] * k, yy, -v)];
    const A = r(0, u),
      B = r(1, U);
    for (let i = 0; i < 4; i++) quad4(out, 'white', A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], c);
    fan(out, 'white', B, c);
    fan(out, 'white', A.slice().reverse(), c);
  };
  const face = (u, u2, v, V, p, q, c, slot = 'white') => quad4(out, slot, F.P(u, p, v), F.P(u, p, V), F.P(u2, q, V), F.P(u2, q, v), c);
  box(-3.4, 1.4, y + 1, y + 6.2, 1.7, STUCCO, [1.6, -0.4]);
  box(0.8, 2.6, y + 1, y + 4.6, 1.5, STUCCO, [-0.2, 0]);
  box(-0.6, 2.8, y + 6, y + 9, 1.55, STUCCO, [0.1, -0.3]);
  if (detail === 3) {
    // The mane in gilded rows, the forelegs apart, the open red mouth, the black beard and the crest.
    for (const [p, q] of [[4.75, 5.15], [5.5, 5.9]]) {
      const at = (yy) => {
        const k = (yy - 1) / 5.2,
          a = -3.46 + 1.6 * k,
          b = 1.46 + 1.2 * k;
        return [[a, 1.76], [b, 1.76], [b, -1.76], [a, -1.76]].map(([u, v]) => F.P(u, y + yy, v));
      };
      const A = at(p),
        B = at(q);
      for (let i = 0; i < 4; i++) quad4(out, 'gold', A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], GOLD);
    }
    box(2.2, 3.5, y + 6.2, y + 7.7, 1.05, STUCCO);
    box(2.3, 3.1, y + 3.7, y + 6.25, 0.6, INK, [0, 0.2]);
    face(2.65, 2.53, 0.4, -0.4, y + 1.05, y + 3.2, INK, 'dark');
    face(3.55, 3.55, 0.85, -0.85, y + 6.45, y + 7.3, LACQUER);
    face(3.55, 3.55, 0.85, -0.85, y + 7.34, y + 7.56, WHITE);
    for (const v of [-1, 1]) {
      const e = [F.P(1.5, y + 7.9, v * 1.6), F.P(2.3, y + 7.9, v * 1.6), F.P(2.3, y + 8.6, v * 1.6), F.P(1.5, y + 8.6, v * 1.6)];
      quad4(out, 'dark', ...(v > 0 ? e : e.reverse()), INK);
    }
    box(-0.4, 1.8, y + 9, y + 10.4, 0.8, GOLD, [0.4, -1.2]);
    box(-3.9, -2.9, y + 1, y + 4.4, 0.6, GOLD, [-0.2, 0]);
  }
}

// -------------------------------------------------------------------------------------- platform

function terrace(out, detail) {
  extrude(out, 'marble', TERRACE, -14, 0.35, STONE, { topColor: MARBLE });
  if (detail < 2) return;
  // Parapet along the retaining wall, open at the stairways.
  const r = outwardRing(TERRACE);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    const F = facade(a, [b[0] - a[0], b[1] - a[1]]),
      L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(L / 26));
    for (let k = 0; k < n; k++) {
      const u = (L * k) / n,
        U = (L * (k + 1)) / n,
        [x, , z] = F.P((u + U) / 2, 0, 0);
      if (STAIRS.some(({ path: [s] }) => Math.hypot(s[0] - x, s[1] - z) < s[2] / 2 + 10)) continue;
      fbox(out, 'white', F, u, U, 0.2, 1.5, -0.35, 0.05, WHITE);
    }
  }
}

/** Sixteen small stupas to a quarter of the plinth, mapped; the row of shrines at its foot. */
function ringOfStupas(out, detail) {
  const quarter = [[5.6, 47.2], [9.6, 47.2], [13.5, 47.4], [17.5, 47.6], [21.6, 47.6], [25.6, 45.6], [30, 45], [34.6, 43], [39, 39.6]];
  const all = [];
  for (const [a, b] of quarter) for (const [x, z] of a === 39 ? [[a, b]] : [[a, b], [b, a]]) for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) all.push([x * s, z * t]);
  if (detail === 0) {
    for (const [i, [x, z]] of all.entries()) if (i % 5 === 0) zedi(out, [x, 0, z], 6.1, 10, 0);
    return;
  }
  for (const [x, z] of all.slice(0, 68)) zedi(out, [x, 0, z], 6.1, 9.6, detail);
  // Shrines on the platform, inside their low wall.
  const row = [[14, 57.6], [19.4, 57.4], [24.8, 57], [30.4, 56], [35.8, 54.6], [41.2, 53], [46.4, 51]];
  for (const [i, [a, b]] of row.entries())
    for (const [x, z] of i === 6 ? [[48.6, 48.6]] : [[a, b], [b, a]])
      for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (detail > 1 || i % 3 === 0) zedi(out, [x * s, 0, z * t], 0.35, i % 2 ? 9.6 : 11.6, detail, true);
  if (detail < 2) return;
  const wall = [[61, 12.5], [60.4, 30], [57.4, 44], [51.8, 51.8], [44, 57.4], [30, 60.4], [12.5, 61]];
  for (const [s, t] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
    for (let i = 0; i + 1 < wall.length; i++) {
      const a = [wall[i][0] * s, wall[i][1] * t],
        b = [wall[i + 1][0] * s, wall[i + 1][1] * t];
      fbox(out, 'white', facade(a, [b[0] - a[0], b[1] - a[1]]), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), 0.3, 1.35, -0.25, 0.25, RED);
    }
}

function build(out, detail) {
  terrace(out, detail);
  stupa(out, detail);
  ringOfStupas(out, detail);
  for (const [i, p] of [[-0.6, 66], [64, 2.6], [3.6, -64], [-64.4, -3]].entries()) devotional(out, p, [Math.PI / 2, 0, Math.PI / 2, 0][i], i, detail);
  naungdawgyi(out, detail);
  for (const [i, r] of HALLS.entries()) {
    if (detail === 0 && i > 7) break;
    if (detail > 0) hall(out, r, i, detail, { spire: detail > 1 ? i > 4 && r[3] > 7 && r[2] / r[3] < 1.7 && i % 5 !== 1 : i > 9 && i % 3 === 0 && r[3] > 10 });
    else {
      const F = facade([r[0], r[1]], [Math.cos(r[4]), Math.sin(r[4])]);
      const [w, l] = [r[2] / 2, r[3] / 2];
      fbox(out, 'white', F, -w, w, 0, 6, -l, l, CREAM);
      for (const s of [-1, 1]) quad4(out, 'tile', F.P(-w * s, 6, l * s), F.P(w * s, 6, l * s), F.P(w * s, 6 + l * 0.8, 0), F.P(-w * s, 6 + l * 0.8, 0), ROOFS[i % 5]);
      tri(out, 'gold', F.P(w, 6, l), F.P(w, 6, -l), F.P(w, 6 + l * 0.8, 0), DEEP);
      tri(out, 'gold', F.P(-w, 6, -l), F.P(-w, 6, l), F.P(-w, 6 + l * 0.8, 0), DEEP);
    }
  }
  for (const [i, [x, z, w, l, turn]] of SHRINES.entries()) {
    const size = (w + l) / 2;
    if (detail === 0) {
      if (i % 3 === 0 && i < 18) zedi(out, [x, 0, z], 0, size * 1.6 + 3, 0);
      continue;
    }
    if (detail === 1 && size < 8) continue;
    if (i % 4 === 1 && size > 7) {
      hall(out, [x, z, w, l, turn], i, detail, { height: 4.4 });
      pyatthat(out, [x, z], turn, size * 0.66, 4.4 + size * 0.42, size * 1.15 + 3, 5, detail, i % 8 === 1 ? GOLD : GREEN);
      continue;
    }
    // A terrace of its size, then the stupa.
    const F = facade([x, z], [Math.cos(turn), Math.sin(turn)]);
    if (detail > 1) fbox(out, 'white', F, -w / 2, w / 2, 0, 1.5, -l / 2, l / 2, WHITE);
    if (detail > 2) fbox(out, 'white', F, -w * 0.4, w * 0.4, 1.4, 2.6, -l * 0.4, l * 0.4, i % 2 ? CREAM : WHITE);
    zedi(out, [x, 0, z], detail > 2 ? 2.5 : detail ? 1.4 : 0.4, size * 1.45 + 2, detail, true, GOLD, i % 3 ? WHITE : GOLD);
  }
  for (const [i, stair] of STAIRS.entries()) stairway(out, stair, i, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['marble', 'white', 'tile', 'gold', 'dark'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
