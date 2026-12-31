// Lancaster Cathedral: Lancaster Cathedral, E. G. Paley's Gothic Revival church of 1859: sandstone with a steep slate roof, a tall west tower beside the west gable carrying pinnacles and a high stone spire, a great traceried west window and a polygonal east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lancaster_cathedral',
  title: 'Lancaster Cathedral',
  anchor: [-2.79386251,54.0470256],
  heading: 108.43494882,
  description: 'Lancaster Cathedral, E. G. Paley\'s Gothic Revival church of 1859: sandstone with a steep slate roof, a tall west tower beside the west gable carrying pinnacles and a high stone spire, a great traceried west window and a polygonal east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8957a', trim: 'c2b296', roof: '52575e', base: '8c7c66', glass: '2e3644', door: '4a2e20' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [6.5500101919493,4.715660951860723,11.4,33,-10] },
      h: 13.5,
      floors: [7.5,6],
      face: { style: 'lancet', bay: 4.6, w: 1.3, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4], rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: 'a8957a', verge: 'coped' }
    },
    {
      of: { rect: [14.602120393713895,4.311283283537489,4.8,28,-10] },
      h: 6.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', down: 10, pitch: 30 }
    },
    {
      of: { rect: [-1.5720401286218273,8.178650785820741,6,21.6,-10] },
      h: 6.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      base: { h: 0.8, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'shed', down: 190, pitch: 30 }
    },
    {
      of: { rect: [2.3125138091364392,-15.861112954795486,11,10,-10] },
      h: 12.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      base: { h: 0.8, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.4, gableColor: 'a8957a', verge: 'coped' }
    },
    {
      of: {
        ring: [[-3.937440085231971,-19.633125192085966],[-3.259010072981537,-24.423713122442518],[0.4023838548002052,-26.693998237929772],[4.619451951116126,-25.812898543777962],[6.895445197902319,-21.5432551464222]]
      },
      h: 10.5,
      floors: 1,
      face: { style: 'lancet', bay: 3.2, w: 1.4, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 7 }
    },
    {
      of: { rect: [-3.1110795069489265,-5.156691646676391,14,8.4,-10] },
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.4, gableColor: 'a8957a', verge: 'coped' }
    },
    {
      of: { circle: [-13.6,-5.2,4.6,8,12] },
      h: 6.4,
      floors: 1,
      face: { style: 'lancet', bay: 3, w: 1.1, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 5.5 }
    },
    {
      of: { rect: [10.978822035643871,-17.389216918264474,7.6,12,-10] },
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.7, h: 0.66, sillAt: 0.2, frame: 'c2b296', lights: [2,4] },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: 'a8957a', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, x: 7.4, y: 4.8, w: 5.6, h: 8, head: 'pointed', lights: [4,4], frame: 'c2b296' },
    { t: 'door', mass: 0, edge: 0, x: 7.4, w: 2.6, h: 3.8, head: 'pointed', surround: 'c2b296' },
    { t: 'rose', mass: 0, edge: 0, x: 7.4, y: 15.6, r: 0.9, petals: 6 },
    {
      t: 'tower',
      at: [0.9051802568464584,23.37941981774213],
      w: 8,
      deg: -10,
      h: 34,
      stages: [1.5,1,1.1],
      shrink: 0.95,
      buttress: true,
      belfry: { n: 2, w: 1.4, h: 0.7, head: 'pointed' },
      pinnacles: 6,
      clock: false,
      top: 'none'
    },
    {
      t: 'tower',
      at: [0.9051802568464584,23.37941981774213],
      r: 3.7,
      n: 8,
      y: 34,
      h: 2.4,
      belfry: false,
      top: 'spire',
      topH: 31,
      topColor: 'b09e82',
      finial: 'cross'
    },
    { t: 'buttresses', mass: 1, edges: [1], bay: 4.6, w: 0.8, d: 1, h: 6.4, pinnacle: 1 },
    { t: 'buttresses', mass: 2, edges: [3], bay: 4.6, w: 0.8, d: 1, h: 6.4, pinnacle: 1 },
    { t: 'buttresses', mass: 4, edges: [0,1,2,3], n: 1, w: 0.7, d: 0.9, h: 9.6 }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
