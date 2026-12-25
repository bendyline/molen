/** Catedral Metropolitana, modeled against retained Porto Alegre map relation 6229597. */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-grade.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const controls = {
  419053911: {
    ring: [
      [-14.63656, 49.42166],
      [-14.907, 49.42395],
      [-17.39956, 49.43865],
      [-17.67001, 49.44093],
      [-17.67652, 49.05073],
      [-20.77809, 49.06503],
      [-20.78367, 49.32234],
      [-21.23727, 49.33013],
      [-23.13141, 49.33503],
      [-23.79794, 49.33986],
      [-23.84985, 40.37873],
      [-23.85231, 39.82068],
      [-16.84439, 39.81933],
      [-16.98753, 13.18041],
      [-17.91593, 13.17558],
      [-18.0208, 8.30582],
      [-18.64798, 8.31824],
      [-19.10068, 9.18568],
      [-21.35193, 8.24053],
      [-21.07686, 7.54556],
      [-23.30022, 5.31384],
      [-23.79219, 5.53726],
      [-24.75667, 3.43661],
      [-24.37924, 3.33527],
      [-24.10951, -3.36622],
      [-24.66097, -3.58401],
      [-23.85894, -5.92359],
      [-23.20202, -5.7154],
      [-20.75213, -7.57968],
      [-21.10467, -8.79813],
      [-19.33558, -9.53974],
      [-18.75698, -8.38652],
      [-17.34621, -8.3921],
      [-17.37951, -12.68777],
      [-15.63976, -12.68978],
      [-15.67725, -19.89925],
      [-19.31012, -19.88126],
      [-19.36259, -28.31757],
      [-11.16844, -28.34872],
      [-11.18736, -30.46843],
      [11.00698, -30.56785],
      [11.01326, -28.26834],
      [18.91678, -28.30654],
      [18.96422, -19.9256],
      [15.79554, -19.90519],
      [15.8406, -12.71874],
      [16.6923, -12.70693],
      [16.73063, -8.35589],
      [17.27153, -8.36045],
      [18.04452, -8.36381],
      [18.25202, -9.37642],
      [19.92411, -9.05965],
      [19.69793, -7.93368],
      [22.58125, -5.6727],
      [23.4557, -5.94209],
      [24.33033, -3.55412],
      [23.40945, -3.15768],
      [23.70032, 3.22482],
      [24.26088, 3.33012],
      [23.58146, 5.63621],
      [22.78529, 5.38487],
      [20.65375, 7.45465],
      [20.97607, 8.34088],
      [18.69579, 9.5198],
      [17.94212, 8.24854],
      [17.47991, 8.48042],
      [17.71954, 13.02528],
      [16.98489, 13.02515],
      [17.12803, 39.66406],
      [23.70807, 39.63466],
      [23.72586, 42.80403],
      [23.54169, 42.79846],
      [23.55997, 46.07944],
      [23.80165, 46.07977],
      [23.81187, 49.27216],
      [20.2567, 49.29425],
      [20.25168, 49.02673],
      [17.38121, 49.03116],
      [17.37813, 49.42223],
      [14.41179, 49.43539],
      [14.41486, 49.04432],
      [8.66534, 49.06513],
      [8.67376, 50.32606],
      [8.48102, 50.33244],
      [6.66559, 50.35251],
      [6.67205, 51.167],
      [3.83034, 51.16881],
      [3.82835, 50.93452],
      [3.82587, 50.58861],
      [-4.01055, 50.6207],
      [-4.00856, 50.855],
      [-4.00858, 51.06714],
      [-6.89722, 51.08439],
      [-6.90071, 50.72742],
      [-9.15259, 50.73138],
      [-9.16652, 49.09132],
      [-14.63601, 49.10898],
    ],
    center: [-0.88674, 10.22452],
  },
  419053909: {
    ring: [
      [-12.13551, -17.3074],
      [-7.88403, -17.32586],
      [-7.58483, -17.33076],
      [-7.59512, -19.88671],
      [-4.43562, -23.30058],
      [4.77068, -23.25636],
      [7.82597, -20.27411],
      [7.88466, -17.39876],
      [8.26157, -17.39957],
      [11.88486, -17.41668],
      [11.90549, -12.72907],
      [12.56243, -12.73303],
      [15.8406, -12.71874],
      [16.6923, -12.70693],
      [16.73063, -8.35589],
      [17.27153, -8.36045],
      [18.04452, -8.36381],
      [18.25202, -9.37642],
      [19.92411, -9.05965],
      [19.69793, -7.93368],
      [22.58125, -5.6727],
      [23.4557, -5.94209],
      [24.33033, -3.55412],
      [23.40945, -3.15768],
      [23.70032, 3.22482],
      [24.26088, 3.33012],
      [23.58146, 5.63621],
      [22.78529, 5.38487],
      [20.65375, 7.45465],
      [20.97607, 8.34088],
      [18.69579, 9.5198],
      [17.94212, 8.24854],
      [17.47991, 8.48042],
      [17.71954, 13.02528],
      [16.98489, 13.02515],
      [17.12803, 39.66406],
      [23.70807, 39.63466],
      [23.72586, 42.80403],
      [23.54169, 42.79846],
      [23.55997, 46.07944],
      [23.80165, 46.07977],
      [23.81187, 49.27216],
      [20.2567, 49.29425],
      [20.25168, 49.02673],
      [17.38121, 49.03116],
      [17.37813, 49.42223],
      [14.41179, 49.43539],
      [14.41486, 49.04432],
      [8.66534, 49.06513],
      [8.67376, 50.32606],
      [8.48102, 50.33244],
      [6.66559, 50.35251],
      [6.67205, 51.167],
      [3.83034, 51.16881],
      [3.82835, 50.93452],
      [3.82587, 50.58861],
      [-4.01055, 50.6207],
      [-4.00856, 50.855],
      [-4.00858, 51.06714],
      [-6.89722, 51.08439],
      [-6.90071, 50.72742],
      [-9.15259, 50.73138],
      [-9.16652, 49.09132],
      [-14.63601, 49.10898],
      [-14.63656, 49.42166],
      [-14.907, 49.42395],
      [-17.39956, 49.43865],
      [-17.67001, 49.44093],
      [-17.67652, 49.05073],
      [-20.77809, 49.06503],
      [-20.78367, 49.32234],
      [-21.23727, 49.33013],
      [-23.13141, 49.33503],
      [-23.79794, 49.33986],
      [-23.84985, 40.37873],
      [-23.85231, 39.82068],
      [-16.84439, 39.81933],
      [-16.98753, 13.18041],
      [-17.91593, 13.17558],
      [-18.0208, 8.30582],
      [-18.64798, 8.31824],
      [-19.10068, 9.18568],
      [-21.35193, 8.24053],
      [-21.07686, 7.54556],
      [-23.30022, 5.31384],
      [-23.79219, 5.53726],
      [-24.75667, 3.43661],
      [-24.37924, 3.33527],
      [-24.10951, -3.36622],
      [-24.66097, -3.58401],
      [-23.85894, -5.92359],
      [-23.20202, -5.7154],
      [-20.75213, -7.57968],
      [-21.10467, -8.79813],
      [-19.33558, -9.53974],
      [-18.75698, -8.38652],
      [-17.34621, -8.3921],
      [-17.37951, -12.68777],
      [-15.63976, -12.68978],
      [-12.79906, -12.70267],
      [-12.11335, -12.70925],
    ],
    center: [-0.53552, 14.08371],
  },
  419053899: {
    ring: [
      [17.35787, 7.98908],
      [12.45904, 8.01063],
      [12.48874, 12.7979],
      [7.9986, 12.84925],
      [7.94633, 40.63366],
      [8.43728, 40.61131],
      [8.48102, 50.33244],
      [6.66559, 50.35251],
      [6.28868, 50.35331],
      [6.29214, 50.92243],
      [3.96357, 50.93338],
      [3.96212, 50.3864],
      [-4.14776, 50.38755],
      [-4.1468, 50.82292],
      [-6.54248, 50.83997],
      [-6.54848, 50.34923],
      [-8.95375, 50.36715],
      [-9.0141, 40.35723],
      [-8.61045, 40.33166],
      [-8.59655, 12.76289],
      [-12.71885, 12.71377],
      [-12.74503, 8.07132],
      [-17.54699, 8.09522],
      [-17.55544, 7.04644],
      [-17.62084, -7.16123],
      [-17.6303, -8.22109],
      [-12.77083, -8.25022],
      [-12.79906, -12.70267],
      [-12.11335, -12.70925],
      [-7.86188, -12.72771],
      [-7.88403, -17.32586],
      [-7.58483, -17.33076],
      [-6.90871, -17.33646],
      [7.26606, -17.39829],
      [7.88466, -17.39876],
      [8.26157, -17.39957],
      [8.2822, -12.71195],
      [11.90549, -12.72907],
      [12.56243, -12.73303],
      [12.58562, -8.33595],
      [16.73063, -8.35589],
      [17.27153, -8.36045],
      [17.28047, -7.20006],
      [17.35748, 7.02889],
    ],
    center: [1.38506, 16.5998],
  },
  430123304: {
    ring: [
      [7.16364, 49.98338],
      [-7.83811, 49.98648],
      [-7.82407, 12.86007],
      [7.16809, 12.85784],
    ],
    center: [-0.33501, 31.42216],
  },
  419053895: {
    ring: [
      [23.50922, 48.49579],
      [23.05461, 48.4925],
      [23.06665, 49.04968],
      [20.57309, 49.05331],
      [20.56807, 48.78579],
      [16.73186, 48.79996],
      [16.73788, 49.07855],
      [14.83415, 49.08432],
      [14.83069, 48.5152],
      [14.40484, 48.50929],
      [14.40101, 46.76783],
      [14.52665, 46.76756],
      [14.507, 42.30317],
      [14.34301, 42.30693],
      [14.33368, 40.18634],
      [23.40729, 40.15331],
      [23.42618, 42.48517],
      [23.19408, 42.48396],
      [23.22438, 46.53427],
      [23.50441, 46.53111],
    ],
    center: [18.93025, 44.59707],
  },
  419053894: {
    ring: [
      [-14.907, 49.42395],
      [-17.39956, 49.43865],
      [-17.39747, 48.82436],
      [-21.23368, 48.83852],
      [-21.23727, 49.33013],
      [-23.13141, 49.33503],
      [-23.14547, 48.7557],
      [-23.56073, 48.76],
      [-23.57414, 47.01941],
      [-23.43892, 47.01827],
      [-23.46816, 42.55475],
      [-23.63315, 42.54743],
      [-23.64147, 40.43792],
      [-14.55929, 40.39294],
      [-14.54998, 42.72568],
      [-14.77148, 42.73467],
      [-14.75078, 46.78585],
      [-14.47074, 46.78269],
      [-14.45635, 48.7465],
      [-14.91096, 48.74321],
    ],
    center: [-19.02977, 44.90868],
  },
  419053892: {
    ring: [
      [22.15721, 46.59789],
      [21.63549, 46.60071],
      [21.63441, 47.22607],
      [16.31931, 47.24084],
      [16.31536, 46.56011],
      [15.95762, 46.55917],
      [15.93939, 42.8539],
      [16.27695, 42.84551],
      [16.27103, 41.71834],
      [16.92797, 41.71438],
      [16.93206, 41.33438],
      [21.37627, 41.30954],
      [21.38178, 41.68867],
      [21.85557, 41.69021],
      [21.86552, 42.86168],
      [22.13596, 42.8594],
    ],
    center: [19.01001, 44.30509],
  },
  419053893: {
    ring: [
      [-15.86179, 46.47384],
      [-16.3931, 46.47753],
      [-16.38561, 47.09095],
      [-21.69969, 47.11679],
      [-21.70466, 46.42498],
      [-22.06239, 46.42404],
      [-22.08062, 42.71877],
      [-21.74206, 42.72146],
      [-21.74898, 41.58321],
      [-21.09204, 41.57925],
      [-21.09754, 41.20013],
      [-16.64374, 41.17442],
      [-16.63723, 41.56461],
      [-16.16445, 41.55508],
      [-16.16408, 42.72742],
      [-15.88405, 42.72427],
    ],
    center: [-19.01001, 44.16996],
  },
  419053902: {
    ring: [
      [19.06678, 46.30971],
      [17.91946, 45.81119],
      [17.4665, 44.65771],
      [17.96111, 43.50732],
      [19.11864, 43.05584],
      [20.25537, 43.54416],
      [20.71892, 44.70784],
      [20.2233, 45.84716],
    ],
    center: [19.09271, 44.68277],
  },
  419053903: {
    ring: [
      [-19.02993, 46.18156],
      [-20.17725, 45.68304],
      [-20.6398, 44.53043],
      [-20.14418, 43.39111],
      [-18.98766, 42.92857],
      [-17.84134, 43.41601],
      [-17.37779, 44.57969],
      [-17.87341, 45.71901],
    ],
    center: [-19.00879, 44.55506],
  },
  431206102: {
    ring: [
      [17.35748, 7.02889],
      [17.28047, -7.20006],
      [21.50138, -4.79284],
      [21.5608, 4.56957],
    ],
    center: [19.30345, -0.26619],
  },
  431206104: {
    ring: [
      [7.26606, -17.39829],
      [-6.90871, -17.33646],
      [-4.51505, -21.51804],
      [4.84919, -21.54403],
    ],
    center: [-0.00021, -19.33296],
  },
  431206103: {
    ring: [
      [-17.62084, -7.16123],
      [-17.55544, 7.04644],
      [-21.76575, 4.64941],
      [-21.81559, -4.71387],
    ],
    center: [-19.56783, 0.12277],
  },
  419053907: {
    ring: [
      [3.83374, 10.10196],
      [4.14592, 11.30175],
      [2.87689, 11.69638],
      [1.44037, 11.94994],
      [1.15694, 10.74753],
      [-0.04544, 10.8123],
      [-1.81948, 10.64995],
      [-2.07695, 11.85692],
      [-3.35094, 11.55974],
      [-4.78032, 11.04223],
      [-4.42395, 9.85976],
      [-5.83715, 9.09513],
      [-6.73671, 8.45125],
      [-7.59407, 9.33319],
      [-8.79783, 8.21454],
      [-9.64236, 7.21952],
      [-8.69065, 6.41831],
      [-9.57246, 5.01356],
      [-10.11977, 3.77934],
      [-11.36053, 4.05974],
      [-11.73326, 2.83197],
      [-11.98841, 1.51534],
      [-10.72444, 1.27748],
      [-10.77011, -0.81747],
      [-10.64788, -1.81115],
      [-11.93903, -2.08443],
      [-11.62502, -3.51986],
      [-11.17127, -4.80052],
      [-9.89931, -4.31334],
      [-9.0994, -5.82649],
      [-8.38633, -6.80695],
      [-9.39484, -7.79822],
      [-8.45471, -8.83284],
      [-7.44295, -9.71767],
      [-6.4849, -8.64365],
      [-5.24358, -9.44888],
      [-4.05778, -10.01458],
      [-4.57883, -11.38517],
      [-3.30425, -11.82497],
      [-1.48171, -12.19181],
      [-1.1857, -10.74491],
      [0.70541, -10.78303],
      [1.89718, -10.64586],
      [2.18142, -12.08974],
      [3.50637, -11.7637],
      [4.55633, -11.37914],
      [3.98097, -10.05392],
      [5.59094, -9.25137],
      [6.76749, -8.43172],
      [7.76816, -9.43835],
      [8.74085, -8.52199],
      [9.34423, -7.83998],
      [8.26335, -6.97119],
      [9.31721, -5.48161],
      [9.89278, -4.36162],
      [11.19461, -4.71457],
      [11.74589, -3.01177],
      [11.96877, -1.83735],
      [10.69925, -1.55433],
      [10.81055, 0.19969],
      [10.69938, 1.52733],
      [11.92493, 1.9294],
      [11.44789, 3.80395],
      [11.08095, 4.76408],
      [9.94978, 4.23059],
      [9.15087, 5.75481],
      [8.51804, 6.66098],
      [9.36408, 7.56654],
      [8.33917, 8.7317],
      [7.22296, 9.6372],
      [6.50408, 8.6419],
      [5.29908, 9.4215],
    ],
    center: [-0.00629, -0.12225],
  },
  419053898: {
    ring: [
      [-6.73671, 8.45125],
      [-5.83715, 9.09513],
      [-4.42395, 9.85976],
      [-1.81948, 10.64995],
      [-0.04544, 10.8123],
      [1.15694, 10.74753],
      [3.83374, 10.10196],
      [5.29908, 9.4215],
      [6.50408, 8.6419],
      [8.51804, 6.66098],
      [9.15087, 5.75481],
      [9.94978, 4.23059],
      [10.69938, 1.52733],
      [10.81055, 0.19969],
      [10.69925, -1.55433],
      [9.89278, -4.36162],
      [9.31721, -5.48161],
      [8.26335, -6.97119],
      [6.76749, -8.43172],
      [5.59094, -9.25137],
      [3.98097, -10.05392],
      [1.89718, -10.64586],
      [0.70541, -10.78303],
      [-1.1857, -10.74491],
      [-4.05778, -10.01458],
      [-5.24358, -9.44888],
      [-6.4849, -8.64365],
      [-8.38633, -6.80695],
      [-9.0994, -5.82649],
      [-9.89931, -4.31334],
      [-10.64788, -1.81115],
      [-10.77011, -0.81747],
      [-10.72444, 1.27748],
      [-10.11977, 3.77934],
      [-9.57246, 5.01356],
      [-8.69065, 6.41831],
    ],
    center: [-0.0, 0.0],
  },
  419053906: {
    ring: [
      [-1.15292, -2.20632],
      [0.0283, -2.50364],
      [1.18927, -2.17384],
      [2.03129, -1.31258],
      [2.33187, -0.13406],
      [2.00225, 1.02365],
      [1.14186, 1.87237],
      [-0.03936, 2.16968],
      [-1.20033, 1.83989],
      [-2.04235, 0.97862],
      [-2.34293, -0.1999],
      [-2.01431, -1.36868],
    ],
    center: [-0.00553, -0.16698],
  },
  419053904: {
    ring: [
      [-0.02717, 1.45398],
      [-1.1639, 0.96566],
      [-1.62745, -0.19802],
      [-1.13183, -1.33734],
      [0.02469, -1.79988],
      [1.17201, -1.30137],
      [1.62497, -0.14789],
      [1.13036, 1.00251],
    ],
    center: [-0.00124, -0.17295],
  },
};

export const surfaces = {
  wall: { graph: 'stone_granite', slot: 'wall', roughness: 0.87, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.89, metallic: 0 },
  roof: { graph: 'metal_copper', slot: 'roof', roughness: 0.77, metallic: 0.12 },
  tile: { graph: 'tile_ceramic', slot: 'roof', roughness: 0.82, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'dark arched cathedral glazing',
    slot: 'window',
    roughness: 0.43,
    metallic: 0.025,
  },
  mosaic: {
    localRef: 'palette:#ffffff',
    name: 'coloured facade mosaic',
    slot: 'trim',
    roughness: 0.6,
    metallic: 0,
  },
};
const walls = [0.58, 0.475, 0.36];
const tan = [0.64, 0.54, 0.42];
const base = [0.45, 0.38, 0.3];
const copper = [0.27, 0.25, 0.24];
const ribs = [0.36, 0.33, 0.31];
const terracotta = [0.43, 0.27, 0.2];
const glass = [0.1, 0.12, 0.13];
const shade = [0.075, 0.068, 0.06];
const louvre = [0.12, 0.1, 0.085];
const blue = [0.035, 0.085, 0.42];
const green = [0.2, 0.27, 0.14];
const gold = [0.55, 0.42, 0.2];
const ref = 'palette:#ffffff';
function slab(out, slot, a, b, tint) {
  box(out, slot, a, b, tint);
}
function q(out, slot, p, tint) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), tint);
}
function t(out, slot, p, tint) {
  out.addTriangle(
    slot,
    ref,
    p,
    normalFor(...p),
    [
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    tint,
  );
}
function loop(id, level) {
  const main = controls[id].ring;
  const work = level === 'skyline' && main.length > 25 ? main.filter((_, i) => i % 3 === 0) : main;
  const area = work.reduce((acc, p, i) => {
    const n = work[(i + 1) % work.length];
    return acc + p[0] * n[1] - p[1] * n[0];
  }, 0);
  return area > 0 ? work : [...work].reverse();
}
function mass(out, id, y0, y1, slot, tint, level, under = false) {
  const pg = loop(id, level);
  const pos = (i, y) => [pg[i][0], y, pg[i][1]];
  for (let i = 0; i < pg.length; i++) {
    const j = (i + 1) % pg.length;
    q(out, slot, [pos(j, y0), pos(i, y0), pos(i, y1), pos(j, y1)], tint);
  }
  const indices = earcut(pg.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const sub = indices.slice(i, i + 3);
    const face = sub.map((v) => pos(v, y1));
    t(out, slot, normalFor(...face)[1] > 0 ? face : face.reverse(), tint);
    if (!under) continue;
    const below = sub.map((v) => pos(v, y0));
    t(out, slot, normalFor(...below)[1] < 0 ? below : below.reverse(), tint);
  }
}
function foundation(out, level) {
  const profile = level === 'skyline' ? site.skylineFoundation : site.foundation;
  const upper = ([x, z]) => [x, site.foundationTop, z];
  const lower = ([x, z, y]) => [x, y, z];
  for (const [index, point] of profile.entries()) {
    const next = profile[(index + 1) % profile.length];
    q(out, 'base', [lower(next), lower(point), upper(point), upper(next)], base);
  }
  const plan = loop('419053911', level);
  const triangles = earcut(plan.flat());
  for (let i = 0; i < triangles.length; i += 3) {
    const face = triangles.slice(i, i + 3).map((index) => upper(plan[index]));
    t(out, 'base', normalFor(...face)[1] > 0 ? face : face.reverse(), base);
  }
}

function approach(out, level) {
  const { x, innerZ, landingEndZ, toeZ, landingY, toeY, treads } = site.stairs;
  const xs = level === 'skyline' ? [0, 3, 6] : [0, 1, 2, 3, 4, 5, 6];
  const count = level === 'skyline' ? 3 : treads;
  const point = (index, tier, z) => [
    x[index],
    toeY[index] + ((landingY - toeY[index]) * tier) / count,
    z,
  ];
  const walk = (a, b, tier, front, back) => {
    q(
      out,
      'trim',
      [point(a, tier, front), point(b, tier, front), point(b, tier, back), point(a, tier, back)],
      tan,
    );
  };
  const returnPoint = (index, tier, z) => {
    const vertex = point(index, tier, z);
    return [vertex[0], Math.min(toeY[index], vertex[1]) - 0.6, z];
  };
  // The first riser goes into the ground.
  for (let j = 1; j < xs.length; j++) {
    const [a, b] = [point(xs[j - 1], 0, toeZ), point(xs[j], 0, toeZ)];
    const sunk = ([px, y, z]) => [px, y - 0.6, z];
    q(out, 'base', [sunk(a), sunk(b), b, a], base);
  }
  for (let i = 1; i <= count; i++) {
    const front = toeZ + ((landingEndZ - toeZ) * (i - 1)) / count;
    const back = toeZ + ((landingEndZ - toeZ) * i) / count;
    for (let j = 1; j < xs.length; j++) {
      const a = xs[j - 1],
        b = xs[j];
      q(
        out,
        'base',
        [point(a, i - 1, front), point(b, i - 1, front), point(b, i, front), point(a, i, front)],
        base,
      );
      walk(a, b, i, front, back);
    }
    const left = xs[0],
      right = xs.at(-1);
    q(
      out,
      'base',
      [
        returnPoint(left, i, back),
        returnPoint(left, i, front),
        point(left, i, front),
        point(left, i, back),
      ],
      base,
    );
    q(
      out,
      'base',
      [
        returnPoint(right, i, front),
        returnPoint(right, i, back),
        point(right, i, back),
        point(right, i, front),
      ],
      base,
    );
  }
  for (let i = 1; i < xs.length; i++) walk(xs[i - 1], xs[i], count, landingEndZ, innerZ);
}

/** An opening or panel lying on a wall: `place(u, y)` maps to the wall plane, `n` points outdoors. */
function facing(out, slot, points, n, tint) {
  const flip = normalFor(...points.slice(0, 3)).reduce((sum, v, i) => sum + v * n[i], 0) < 0;
  const p = flip ? [...points].reverse() : points;
  if (p.length === 3) t(out, slot, p, tint);
  else q(out, slot, p, tint);
}
const onZ = (x, z, side = 1) => ({ place: (u, y) => [x + u, y, z], n: [0, 0, side] });
const onX = (x, z, side = 1) => ({ place: (u, y) => [x, y, z + u], n: [side, 0, 0] });
function panel(out, { place, n }, slot, u0, u1, y0, y1, tint) {
  facing(out, slot, [place(u0, y0), place(u1, y0), place(u1, y1), place(u0, y1)], n, tint);
}
/** Half a disc of radius `r` standing on height `y`. */
function lunette(out, { place, n }, slot, r, y, segments, tint, u = 0) {
  const v = (i) =>
    place(u + r * Math.cos((Math.PI * i) / segments), y + r * Math.sin((Math.PI * i) / segments));
  for (let i = 0; i < segments; i++) facing(out, slot, [place(u, y), v(i), v(i + 1)], n, tint);
}
function arched(out, plane, slot, width, y0, y1, segments, tint, u = 0) {
  const r = width / 2;
  panel(out, plane, slot, u - r, u + r, y0, y1 - r, tint);
  lunette(out, plane, slot, r, y1 - r, segments, tint, u);
}
function disc(out, { place, n }, slot, r, y, segments, tint) {
  const v = (i) =>
    place(r * Math.cos((2 * Math.PI * i) / segments), y + r * Math.sin((2 * Math.PI * i) / segments));
  for (let i = 1; i < segments - 1; i++) facing(out, slot, [v(0), v(i), v(i + 1)], n, tint);
}
function column(out, x, z, y0, y1, r, level) {
  const sides = level === 'master' ? 10 : 6;
  loft(
    out,
    'trim',
    [radialRing(y0, r, r, sides, [x, z]), radialRing(level === 'district' ? y1 : y1 - 0.5, r * 0.88, r * 0.88, sides, [x, z])],
    tan,
  );
  if (level === 'district') return;
  slab(out, 'trim', [x - r * 1.35, y1 - 0.52, z - r * 1.35], [x + r * 1.35, y1, z + r * 1.35], tan);
}
const arcs = { master: 12, street: 9, district: 4, skyline: 2 };

/** The far level's masses: the same mapped planes without their small pilaster jogs. */
function farMasses(out) {
  for (const [x0, z0, x1, z1] of [
    [-23.8, 39.8, 23.8, 49.06],
    [-9.1, 49, 8.6, 50.33],
    [-7, 50, 6.7, 50.95],
    [-17, 8, 17, 40],
    [-24, -5, 24, 5],
    [-20.5, -8, 20.5, 8],
    [-17.3, -12.7, 16.7, 0],
    [-12, -17.35, 11.9, -12],
    [-7.6, -20, 7.8, -17],
    [-4.4, -23.3, 4.8, -20],
  ])
    slab(out, 'wall', [x0, 2, z0], [x1, 14, z1], walls);
  for (const [x0, z0, x1, z1] of [
    [-8.9, 12, 8.45, 50.39],
    [-17.55, -8.2, 17.3, 8.04],
    [-12.7, -12.7, 12.5, 12.78],
    [-7.6, -17.35, 7.9, -12],
  ])
    slab(out, 'wall', [x0, 13.9, z0], [x1, 25, z1], walls);
}

/** Paired columns and rectangular bell-storey masses, open eight-column lanterns and small domes. */
function pairedTowers(out, level) {
  const far = level === 'skyline';
  const towers = [
    {
      ids: ['419053895', '419053892'],
      x: 18.9,
      z: 44.6,
      bell: { front: 48.9, back: 40.07, left: 14.42, right: 23.32, cx: 18.65, cz: 44.5 },
      open: { front: 47.32, back: 41.22, left: 15.86, right: 22.24, cx: 18.98, cz: 44.4 },
    },
    {
      ids: ['419053894', '419053893'],
      x: -19.03,
      z: 44.6,
      bell: { front: 48.93, back: 40.3, left: -23.56, right: -14.66, cx: -19.3, cz: 44.75 },
      open: { front: 47.2, back: 41.09, left: -22.16, right: -15.77, cx: -19.04, cz: 44.4 },
    },
  ];
  for (const { ids, x, z, bell, open } of towers) {
    if (far) {
      slab(out, 'wall', [x - 4.45, 13.9, z - 4.4], [x + 4.45, 25, z + 4.24], walls);
      slab(out, 'wall', [x - 3.1, 24.9, z - 3.1], [x + 3.15, 34, z + 2.55], walls);
    } else {
      mass(out, ids[0], 14, 25, 'wall', walls, level);
      mass(out, ids[1], 25, 34, 'wall', walls, level);
    }
    slab(out, 'trim', [x - 4.95, 24.35, z - 4.75], [x + 4.95, 25.15, z + 4.85], tan);
    const faces = (s) => [
      onZ(s.cx, s.front),
      onX(s.left, s.cz, -1),
      onX(s.right, s.cz),
      onZ(s.cx, s.back, -1),
    ];
    for (const plane of far ? faces(bell).slice(0, 3) : faces(bell))
      arched(out, plane, 'glass', 3.3, 15.4, 22.9, arcs[level], louvre);
    for (const plane of far ? faces(open).slice(0, 3) : faces(open))
      arched(out, plane, 'glass', 2.5, 26.3, 32.2, arcs[level], shade);
    slab(out, 'trim', [x - 3.6, 33.3, z - 3.45], [x + 3.6, 34.05, z + 3.0], tan);
    const c = [x, z - 0.2];
    const sides = { master: 16, street: 12, district: 8, skyline: 6 }[level];
    loft(
      out,
      'trim',
      [
        [34.02, 2.75],
        [35.3, 2.45],
        [36.3, 1.5],
        [36.8, 0.55],
        [38.6, 0.16],
      ]
        .filter((_, i) => !far || i % 2 === 0)
        .map(([y, r]) => radialRing(y, r, r, sides, c)),
      tan,
    );
    if (!far) {
      slab(out, 'roof', [c[0] - 0.09, 38.5, c[1] - 0.09], [c[0] + 0.09, 40, c[1] + 0.09], ribs);
      slab(out, 'roof', [c[0] - 0.45, 39.25, c[1] - 0.08], [c[0] + 0.45, 39.43, c[1] + 0.08], ribs);
      for (const dx of level === 'district' ? [] : [-3.1, 3.1])
        for (const dz of [-2.95, 2.55])
          loft(
            out,
            'trim',
            [
              radialRing(34, 0.38, 0.38, 4, [x + dx, z + dz], Math.PI / 4),
              radialRing(36, 0.05, 0.05, 4, [x + dx, z + dz], Math.PI / 4),
            ],
            tan,
          );
    }
  }
}

/** Porch, big central arch, side mosaics and the gabled attic with its three-arched mosaic. */
function entrance(out, level) {
  const far = level === 'skyline';
  const n = arcs[level];
  const centre = -0.09;
  if (!far) arched(out, onZ(centre, 50.67), 'trim', 7.1, 2.02, 11.95, n, tan);
  arched(out, onZ(centre, far ? 51.02 : 50.72), 'glass', 6, 2.03, 11.4, n, shade);
  for (const side of [-1, 1]) {
    const x = side * 11.6 - 0.1;
    panel(out, onZ(x, 49.16), 'glass', -2.45, 2.45, 2.03, 8.4, shade);
    panel(out, onZ(x, 49.16), 'mosaic', -2.5, 2.5, 9.4, 12.6, blue);
    panel(out, onZ(x, 49.21), 'mosaic', -2.4, 2.4, 9.5, 10.5, green);
    // The sunk bay of the tower base between its mapped piers.
    const block = side < 0 ? -19.23 : 18.81;
    panel(out, onZ(block, 49.14), 'glass', -1.05, 1.05, 3.6, 7.6, glass);
    disc(out, onZ(block, 49.14), 'glass', 1.3, 10.9, { master: 20, street: 14 }[level] ?? 8, glass);
    if (far) continue;
    for (const dx of [-0.95, 0.95]) column(out, x + dx, 49.62, 2, 8.6, 0.36, level);
    slab(out, 'trim', [x - 2.7, 8.55, 48.9], [x + 2.7, 9.1, 50.05], tan);
    column(out, centre + side * 2.55, 51.05, 2, 8.5, 0.38, level);
    slab(out, 'trim', [x - 2.75, 15, 48.55], [x + 2.75, 15.25, 48.95], tan);
    slab(out, 'trim', [x - 2.75, 14, 48.6], [x + 2.75, 14.25, 48.9], tan);
    for (let i = 0; level !== 'district' && i <= 6; i++) {
      const u = x - 2.6 + (i * 5.2) / 6;
      slab(out, 'trim', [u - 0.11, 14.2, 48.65], [u + 0.11, 15.05, 48.85], tan);
    }
  }
  slab(out, 'trim', [-24.2, 13.25, 48.4], [-14.35, 14.05, 49.95], tan);
  slab(out, 'trim', [14.15, 13.25, 48.4], [24.2, 14.05, 49.95], tan);
  slab(out, 'trim', [-14.4, 13.27, 48.4], [14.2, 14.03, 49.62], tan);
  slab(out, 'trim', [-7.35, 13.29, 49.3], [7.15, 14.07, 51.62], tan);
  const wide = onZ(centre, 50.47);
  panel(out, wide, 'mosaic', -3.8, 3.8, 15.1, 22.6, gold);
  const upper = onZ(centre, 50.53);
  for (const u of [-2.45, 0, 2.45]) arched(out, upper, 'mosaic', 2.15, 17.6, 22.1, n, blue, u);
  panel(out, upper, 'mosaic', -3.52, 3.52, 15.9, 17.6, green);
  slab(out, 'trim', [-9.3, 23.55, 49.6], [8.85, 24.95, 51.3], tan);
}

/** Tiled nave roof running back from the front gable, whose pediment tops the facade. */
function naveRoof(out, level) {
  const [x0, x1, back, front, eaves, ridge] = [-9.35, 8.9, 12.86, 51.2, 25, 28.9];
  const c = (x0 + x1) / 2;
  const slope = (x) => [
    [x, eaves, back],
    [x, eaves, front - 0.6],
    [c, ridge, front - 0.6],
    [c, ridge, back],
  ];
  facing(out, 'tile', slope(x0), [-1, 1, 0], terracotta);
  facing(out, 'tile', slope(x1), [1, 1, 0], terracotta);
  const gable = (z, x, low, top) => [
    [c - x, low, z],
    [c + x, low, z],
    [c, top, z],
  ];
  // The pediment is a slab a little taller than the roof behind it.
  const [f, r] = [gable(front, 9.2, 24.9, 29.35), gable(front - 0.75, 9.2, 24.9, 29.35)];
  facing(out, 'trim', f, [0, 0, 1], tan);
  facing(out, 'trim', r, [0, 0, -1], tan);
  facing(out, 'trim', [f[0], r[0], r[2], f[2]], [-1, 1, 0], tan);
  facing(out, 'trim', [f[1], r[1], r[2], f[2]], [1, 1, 0], tan);
  facing(out, 'mosaic', gable(front + 0.05, 5.6, 25.55, 28.35), [0, 0, 1], gold);
  if (level === 'skyline') return;
  facing(out, 'mosaic', gable(front + 0.1, 4.2, 25.75, 27.9), [0, 0, 1], blue);
  slab(out, 'trim', [c - 0.14, 29.2, front - 0.5], [c + 0.14, 31, front - 0.22], tan);
  slab(out, 'trim', [c - 0.6, 30.1, front - 0.48], [c + 0.6, 30.38, front - 0.24], tan);
}

/** Lunettes in the aisles, wide arched windows in the nave wall above and the balustrade between them. */
function sides(out, level) {
  const far = level === 'skyline';
  for (const side of [-1, 1]) {
    const aisle = (z) => side * (side > 0 ? 16.985 + (z - 13) * 0.0054 : 16.99 - (z - 13) * 0.0054);
    const nave = side > 0 ? 8.09 : -8.7;
    for (let i = 0; i < (far ? 4 : 5); i++) {
      const z = far ? 16.6 + i * 6.6 : 15.9 + i * 5.25;
      lunette(out, onX(aisle(z) + side * 0.08, z, side), 'glass', 1.75, 8.6, arcs[level], glass);
      if (far) {
        arched(out, onX(nave, z, side), 'glass', 3, 17.8, 22.4, arcs[level], glass);
        continue;
      }
      if (level !== 'district') arched(out, onX(nave, z, side), 'trim', 3.8, 17.6, 22.8, arcs[level], tan);
      arched(out, onX(nave + side * 0.06, z, side), 'glass', 3, 17.8, 22.4, arcs[level], glass);
      if (level !== 'district') {
        const bars = onX(nave + side * 0.11, z, side);
        for (const u of [-0.5, 0.5]) panel(out, bars, 'trim', u - 0.06, u + 0.06, 17.8, 22.2, tan);
        for (const y of [19.3, 20.8]) panel(out, bars, 'trim', -1.5, 1.5, y - 0.06, y + 0.06, tan);
      }
      const edge = z + 2.625;
      if (i < 4 && level !== 'district')
        for (const [x, y0, y1] of [
          [aisle(edge), 2, 13.3],
          [side > 0 ? 7.97 : -8.6, 14, 24.3],
        ])
          slab(
            out,
            'trim',
            [Math.min(x - side * 0.2, x + side * 0.32), y0, edge - 0.45],
            [Math.max(x - side * 0.2, x + side * 0.32), y1, edge + 0.45],
            tan,
          );
    }
    const strip = (a, b, y0, y1) =>
      slab(out, 'trim', [Math.min(a, b), y0, 13.1], [Math.max(a, b), y1, 39.6], tan);
    strip(side * 16.6, side * 17.65, 13.3, 14.1);
    if (!far) strip(side * 16.75, side * 17.05, 14.08, 15.1);
    strip(nave - side * 0.4, nave + side * 0.55, 24.25, 25.05);
  }
}

/** The three apses carry half domes against the crossing. */
function apses(out, level) {
  const profile =
    level === 'skyline'
      ? [
          [14.4, 1],
          [18.4, 0.86],
          [21.8, 0.02],
        ]
      : [
          [14.4, 1],
          [16.4, 0.98],
          [18.4, 0.87],
          [20.2, 0.66],
          [21.4, 0.38],
          [21.9, 0.01],
        ];
  for (const [id, at] of [
    ['431206102', [17.0, -0.1]],
    ['431206103', [-17.2, -0.05]],
    ['431206104', [0.1, -17.0]],
  ]) {
    const plan = loop(id, 'master');
    const rounded = plan.flatMap((p, i) => {
      const next = plan[(i + 1) % plan.length];
      return [p, [(p[0] + next[0]) / 2, (p[1] + next[1]) / 2]];
    });
    loft(
      out,
      'roof',
      profile.map(([y, k]) =>
        [...rounded].reverse().map(([x, z]) => [at[0] + (x - at[0]) * k, y, at[1] + (z - at[1]) * k]),
      ),
      copper,
      { cap: false },
    );
  }
}

function dome(out, level) {
  const n = { master: 48, street: 36, district: 18, skyline: 10 }[level];
  if (level === 'skyline')
    loft(out, 'trim', [radialRing(24.9, 11.5, 11.5, n), radialRing(41.3, 11.5, 11.5, n)], walls);
  else if (level === 'district') mass(out, '419053907', 25, 41.4, 'trim', walls, level);
  else {
    // Twelve mapped piers: a pedestal, a pair of free columns and a block of the entablature on each.
    mass(out, '419053907', 25, 30.3, 'trim', walls, level);
    mass(out, '419053907', 38.9, 41.4, 'trim', walls, level, true);
    loft(out, 'trim', [radialRing(30.2, 10.86, 10.86, n), radialRing(39, 10.86, 10.86, n)], walls);
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * i) / 6 + 0.277;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      for (const u of [-0.78, 0.78]) column(out, 11.42 * cos - u * sin, 11.42 * sin + u * cos, 30.25, 38.95, 0.46, level);
    }
  }
  // Pairs of tall windows between the drum's twelve column groups.
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI * i) / 6 + 0.01;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const r = level === 'skyline' ? 11.62 : 10.96;
    const plane = { place: (u, y) => [r * cos - u * sin, y, r * sin + u * cos], n: [cos, 0, sin] };
    if (level === 'skyline' || level === 'district')
      panel(out, plane, 'glass', -1.15, 1.15, 31.2, 38.4, glass);
    else
      for (const u of [-0.68, 0.68]) {
        panel(out, plane, 'glass', u - 0.5, u + 0.5, 31.2, 35.6, glass);
        panel(out, plane, 'glass', u - 0.5, u + 0.5, 36.2, 38.4, glass);
      }
  }
  const band = (y0, y1, r) =>
    loft(out, 'trim', [radialRing(y0, r, r, n), radialRing(y1, r, r, n)], tan);
  band(40.4, 42.05, 12.45);
  if (level !== 'skyline') band(25, 27.4, 12.4);
  const yv = [
    [42, 10.9],
    [45, 10.5],
    [48.6, 9.25],
    [52.2, 6.92],
    [54.9, 4.03],
    [56, 2.3],
  ];
  loft(
    out,
    'roof',
    yv.map(([y, r]) => radialRing(y, r, r, n)),
    copper,
  );
  // Twelve pairs of ribs stand over the piers; a round window and a sunk panel lie between them.
  const ribsCount = { master: 24, street: 24, district: 12, skyline: 0 }[level];
  for (let i = 0; i < ribsCount; i++) {
    const angle = ribsCount === 24 ? (Math.PI * (i >> 1)) / 6 + 0.277 + (i % 2 ? 0.06 : -0.06) : (Math.PI * i) / 6 + 0.277;
    const p = ([y, r], d) => [
      (r + 0.075) * Math.cos(angle + d),
      y + 0.03,
      (r + 0.075) * Math.sin(angle + d),
    ];
    for (let j = 0; j < yv.length - (level === 'district' ? 2 : 1); j++) {
      const a = yv[j],
        b = yv[j + 1];
      q(out, 'roof', [p(a, 0.02), p(a, -0.02), p(b, -0.02), p(b, 0.02)], ribs);
    }
  }
  if (level !== 'skyline')
    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * i) / 6 + 0.01;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const at = (d) => ({ place: (u, y) => [d * cos - u * sin, y, d * sin + u * cos], n: [cos, 0, sin] });
      const round = level === 'master' ? 14 : level === 'street' ? 10 : 6;
      const [front, back, y] = [at(9.6), at(8.3), 49.3];
      const rim = (plane, k) => plane.place(0.98 * Math.cos((2 * Math.PI * k) / round), y + 0.98 * Math.sin((2 * Math.PI * k) / round));
      if (level !== 'district')
        for (let k = 0; k < round; k++) {
          const a = (2 * Math.PI * (k + 0.5)) / round;
          facing(out, 'roof', [rim(front, k), rim(front, k + 1), rim(back, k + 1), rim(back, k)], [-sin * Math.cos(a), Math.sin(a), cos * Math.cos(a)], ribs);
        }
      if (level !== 'district') disc(out, front, 'roof', 0.98, y, round, ribs);
      disc(out, at(level === 'district' ? 9.2 : 9.65), 'glass', 0.62, y, round, glass);
      if (level === 'district') continue;
      const sunk = (u, h) => {
        const reach = 10.9 - ((h - 42) / 3) * 0.4 + 0.05;
        return at(reach * Math.cos(u / reach)).place(reach * Math.sin(u / reach), h);
      };
      for (let k = 0; k < 4; k++) {
        const [u0, u1] = [-1.6 + k * 0.8, -0.8 + k * 0.8];
        facing(out, 'roof', [sunk(u0, 42.9), sunk(u1, 42.9), sunk(u1, 44.7), sunk(u0, 44.7)], [cos, 0, sin], copper.map((v) => v * 0.72));
      }
    }
  const [x, z] = controls['419053906'].center;
  const sides = { master: 16, street: 12, district: 8, skyline: 6 }[level];
  const circle = (y, r) => radialRing(y, r, r, sides, [x, z]);
  loft(out, 'trim', [circle(55.6, 2.75), circle(56.3, 2.75), circle(56.35, 2.05), circle(60, 2.05)], tan);
  if (level !== 'skyline') {
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * i) / 4;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const plane = {
        place: (u, y) => [x + 2.1 * cos - u * sin, y, z + 2.1 * sin + u * cos],
        n: [cos, 0, sin],
      };
      arched(out, plane, 'glass', 0.95, 56.8, 59.4, 4, shade);
    }
  }
  const cap = [circle(59.95, 2.5), circle(60.6, 2.5), circle(61.3, 1.5), circle(62.4, 0.6)];
  loft(out, 'trim', [...(level === 'skyline' ? cap.slice(1, 3) : cap), circle(63.5, 0.3)], tan);
  slab(out, 'roof', [x - 0.09, 63.4, z - 0.08], [x + 0.09, 65, z + 0.08], ribs);
  slab(out, 'roof', [x - 0.46, 64.34, z - 0.08], [x + 0.46, 64.49, z + 0.08], ribs);
}
function build(out, level) {
  foundation(out, level);
  approach(out, level);
  if (level === 'skyline') farMasses(out);
  else {
    mass(out, '419053909', 2, 14, 'wall', walls, level);
    mass(out, '419053899', 14, 25, 'wall', walls, level);
  }
  naveRoof(out, level);
  sides(out, level);
  apses(out, level);
  pairedTowers(out, level);
  dome(out, level);
  entrance(out, level);
}
export const buildMaster = outward((out) => build(out, 'master'), { grade: -4 });
export const buildStreet = outward((out) => build(out, 'street'), { grade: -4 });
export const buildDistrict = outward((out) => build(out, 'district'), { grade: -4 });
export const buildSkyline = outward((out) => build(out, 'skyline'), { grade: -4, maxTriangles: 1000 });
