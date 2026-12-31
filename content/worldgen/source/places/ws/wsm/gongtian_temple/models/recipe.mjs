// Gongtian Temple: Gongtian Temple at Baishatun: a Mazu temple with stacked orange-red tiled roofs with upturned ends, ridges crowded with bright sculpture, gold and turquoise bands, red columns and carved stone dragon pillars at the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gongtian_temple',
  title: 'Gongtian Temple',
  anchor: [120.7092103,24.5714455],
  heading: 125,
  description: 'Gongtian Temple at Baishatun: a Mazu temple with stacked orange-red tiled roofs with upturned ends, ridges crowded with bright sculpture, gold and turquoise bands, red columns and carved stone dragon pillars at the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: 'b4603c',
    trim: 'd9a53c',
    roof: 'c8502c',
    base: 'b4aa9a',
    glass: '2c1a14',
    door: '6a1c14',
    wall2: 'a8281e',
    gold: 'd9a53c'
  },
  mat: { wall: 'stucco', roof: 'tile_glazed', base: 'stone_granite', trim: 'stucco', wall2: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,9.5,16,9,0] },
      h: 9,
      floors: [5,4],
      slot: 'wall2',
      face: { style: 'shoji', bay: 4.2, w: 1.8, frame: '7a1c14' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'band',
      corniceColor: '2f8f86',
      roof: { type: 'flared', pitch: 26, over: 1.5, lift: 1.2, dir: 0, color: 'c8502c' }
    },
    {
      of: { rect: [0,10.25,10.8,5.5,0] },
      y: 9,
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 2.6 },
      base: false,
      cornice: 'band',
      corniceColor: 'd9a53c',
      roof: { type: 'flared', pitch: 30, over: 1.8, lift: 1.2, dir: 0, color: 'c8502c' }
    },
    {
      of: { rect: [-11.5,9.5,7,7,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'shoji', bay: 4.2, w: 1.8, frame: '7a1c14' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'band',
      corniceColor: '2f8f86',
      roof: { type: 'flared', pitch: 26, over: 1, lift: 1.2, dir: 0, color: 'c8502c' },
      y: 0.02
    },
    {
      of: { rect: [11.5,9.5,7,7,0] },
      h: 8,
      floors: [4,4],
      face: { style: 'shoji', bay: 4.2, w: 1.8, frame: '7a1c14' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'band',
      corniceColor: '2f8f86',
      roof: { type: 'flared', pitch: 26, over: 1, lift: 1.2, dir: 0, color: 'c8502c' },
      y: 0.02
    },
    {
      of: { rect: [0,-10,22,14,0] },
      h: 11,
      floors: [5,6],
      face: { style: 'arched', bay: 4.4, w: 1.2, h: 0.45 },
      faces: { "3": 'blank' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'band',
      corniceColor: '2f8f86',
      roof: { type: 'flared', pitch: 28, over: 1.5, lift: 1.2, dir: 0, color: 'c8502c' },
      y: 0.02
    },
    {
      of: { rect: [0,-10,13,8,0] },
      y: 11,
      h: 6,
      floors: 1,
      face: { style: 'shoji', bay: 2.6 },
      base: false,
      cornice: 'band',
      corniceColor: 'd9a53c',
      roof: { type: 'flared', pitch: 32, over: 1.5, lift: 1.2, dir: 0, color: 'c8502c' }
    },
    {
      of: { rect: [-13,-6,4,24,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, dir: 90, color: 'c8502c' },
      y: 0.02
    },
    {
      of: { rect: [13,-6,4,24,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.55 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, dir: 90, color: 'c8502c' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'colonnade', mass: 0, edge: 0, depth: 2.6, h: 5, bay: 3.6, r: 0.36, order: 'doric', roofColor: 'c8502c' },
    {
      t: 'turned',
      at: [-3,16.7],
      n: 8,
      slot: 'trim',
      color: '8d8b84',
      layers: [[0,0.75],[0.7,0.45],[1.2,0.62],[2,0.4],[2.8,0.66],[3.6,0.42],[4.4,0.62],[5,0.45]]
    },
    {
      t: 'turned',
      at: [3,16.7],
      n: 8,
      slot: 'trim',
      color: '8d8b84',
      layers: [[0,0.75],[0.7,0.45],[1.2,0.62],[2,0.4],[2.8,0.66],[3.6,0.42],[4.4,0.62],[5,0.45]]
    },
    { t: 'box', at: [0,6,14.2], size: [6.4,1.6,0.2], color: 'd9a53c', slot: 'trim' },
    { t: 'box', near: 2, at: [-7.5,8,14.2], size: [0.7,0.8,0.18], color: '3f8a78', slot: 'trim' },
    { t: 'box', near: 2, at: [-6.5,8,14.2], size: [0.7,0.8,0.18], color: 'd9a53c', slot: 'trim' },
    { t: 'box', near: 2, at: [-5.5,8,14.2], size: [0.7,0.8,0.18], color: 'c0452c', slot: 'trim' },
    { t: 'box', near: 2, at: [-4.5,8,14.2], size: [0.7,0.8,0.18], color: '3d6fa8', slot: 'trim' },
    { t: 'box', near: 2, at: [-3.5,8,14.2], size: [0.7,0.8,0.18], color: 'e6ddc8', slot: 'trim' },
    { t: 'box', near: 2, at: [-2.5,8,14.2], size: [0.7,0.8,0.18], color: '7a9c3c', slot: 'trim' },
    { t: 'box', near: 2, at: [-1.5,8,14.2], size: [0.7,0.8,0.18], color: '3f8a78', slot: 'trim' },
    { t: 'box', near: 2, at: [-0.5,8,14.2], size: [0.7,0.8,0.18], color: 'd9a53c', slot: 'trim' },
    { t: 'box', near: 2, at: [0.5,8,14.2], size: [0.7,0.8,0.18], color: 'c0452c', slot: 'trim' },
    { t: 'box', near: 2, at: [1.5,8,14.2], size: [0.7,0.8,0.18], color: '3d6fa8', slot: 'trim' },
    { t: 'box', near: 2, at: [2.5,8,14.2], size: [0.7,0.8,0.18], color: 'e6ddc8', slot: 'trim' },
    { t: 'box', near: 2, at: [3.5,8,14.2], size: [0.7,0.8,0.18], color: '7a9c3c', slot: 'trim' },
    { t: 'box', near: 2, at: [4.5,8,14.2], size: [0.7,0.8,0.18], color: '3f8a78', slot: 'trim' },
    { t: 'box', near: 2, at: [5.5,8,14.2], size: [0.7,0.8,0.18], color: 'd9a53c', slot: 'trim' },
    { t: 'box', near: 2, at: [6.5,8,14.2], size: [0.7,0.8,0.18], color: 'c0452c', slot: 'trim' },
    { t: 'box', near: 2, at: [7.5,8,14.2], size: [0.7,0.8,0.18], color: '3d6fa8', slot: 'trim' },
    { t: 'ridge', at: [0,9.5], deg: 0, w: 13, y: 11.3, h: 0.6, tail: 2.4, color: '2f8f86' },
    {
      t: 'turned',
      near: 1,
      at: [-5.076923076923077,9.3],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[11.5,0.4],[12.1,0.65],[12.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.230769230769231,9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[11.5,0.4],[12.1,0.65],[13.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.3846153846153846,9.3],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[11.5,0.4],[12.1,0.65],[13.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.5384615384615383,9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[11.5,0.4],[12.1,0.65],[12.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.6923076923076925,9.3],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[11.5,0.4],[12.1,0.65],[13.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.8461538461538458,9.75],
      n: 5,
      slot: 'trim',
      color: 'd9a53c',
      layers: [[11.5,0.4],[12.1,0.65],[13.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,9.3],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[11.5,0.4],[12.1,0.65],[12.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.8461538461538458,9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[11.5,0.4],[12.1,0.65],[13.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [1.6923076923076925,9.3],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[11.5,0.4],[12.1,0.65],[13.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.5384615384615383,9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[11.5,0.4],[12.1,0.65],[12.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.384615384615385,9.3],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[11.5,0.4],[12.1,0.65],[13.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.23076923076923,9.75],
      n: 5,
      slot: 'trim',
      color: 'd9a53c',
      layers: [[11.5,0.4],[12.1,0.65],[13.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.076923076923077,9.3],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[11.5,0.4],[12.1,0.65],[12.7,0.1]]
    },
    { t: 'ridge', at: [0,10.25], deg: 0, w: 9, y: 15.7, h: 0.6, tail: 2.4, color: '3d6fa8' },
    {
      t: 'turned',
      near: 1,
      at: [-3.6363636363636362,10.05],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[15.9,0.48],[16.62,0.78],[17.34,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.909090909090909,10.5],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[15.9,0.48],[16.62,0.78],[17.94,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.1818181818181817,10.05],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[15.9,0.48],[16.62,0.78],[18.54,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.4545454545454546,10.5],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[15.9,0.48],[16.62,0.78],[17.34,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.7272727272727271,10.05],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[15.9,0.48],[16.62,0.78],[17.94,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,10.5],
      n: 5,
      slot: 'trim',
      color: 'd9a53c',
      layers: [[15.9,0.48],[16.62,0.78],[18.54,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.7272727272727275,10.05],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[15.9,0.48],[16.62,0.78],[17.34,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [1.4545454545454541,10.5],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[15.9,0.48],[16.62,0.78],[17.94,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.1818181818181817,10.05],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[15.9,0.48],[16.62,0.78],[18.54,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.909090909090909,10.5],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[15.9,0.48],[16.62,0.78],[17.34,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.6363636363636367,10.05],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[15.9,0.48],[16.62,0.78],[17.94,0.1]]
    },
    { t: 'ridge', at: [-11.5,9.5], deg: 0, w: 5, y: 9.75, h: 0.6, tail: 2.4, color: '2f8f86' },
    {
      t: 'turned',
      near: 1,
      at: [-13.34,9.3],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[10.86,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-12.420000000000002,9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[11.26,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.5,9.3],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[11.66,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.580000000000002,9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[10.86,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.66,9.3],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[11.26,0.1]]
    },
    { t: 'ridge', at: [11.5,9.5], deg: 0, w: 5, y: 9.75, h: 0.6, tail: 2.4, color: '2f8f86' },
    {
      t: 'turned',
      near: 1,
      at: [9.66,9.3],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[10.86,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [10.579999999999998,9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[11.26,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [11.5,9.3],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[11.66,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [12.419999999999998,9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[10.86,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [13.34,9.3],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[9.9,0.32000000000000006],[10.38,0.52],[11.26,0.1]]
    },
    { t: 'ridge', at: [0,-10], deg: 0, w: 18, y: 14.8, h: 0.6, tail: 2.4, color: '2f8f86' },
    {
      t: 'turned',
      near: 1,
      at: [-6.964285714285714,-10.2],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[15,0.4],[15.6,0.65],[16.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.892857142857142,-9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[15,0.4],[15.6,0.65],[16.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-4.821428571428571,-10.2],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[15,0.4],[15.6,0.65],[17.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3.75,-9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[15,0.4],[15.6,0.65],[16.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.678571428571429,-10.2],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[15,0.4],[15.6,0.65],[16.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.6071428571428568,-9.75],
      n: 5,
      slot: 'trim',
      color: 'd9a53c',
      layers: [[15,0.4],[15.6,0.65],[17.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.5357142857142856,-10.2],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[15,0.4],[15.6,0.65],[16.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.5357142857142865,-9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[15,0.4],[15.6,0.65],[16.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [1.6071428571428577,-10.2],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[15,0.4],[15.6,0.65],[17.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.678571428571429,-9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[15,0.4],[15.6,0.65],[16.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.75,-10.2],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[15,0.4],[15.6,0.65],[16.7,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4.821428571428571,-9.75],
      n: 5,
      slot: 'trim',
      color: 'd9a53c',
      layers: [[15,0.4],[15.6,0.65],[17.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.892857142857142,-10.2],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[15,0.4],[15.6,0.65],[16.2,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [6.9642857142857135,-9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[15,0.4],[15.6,0.65],[16.7,0.1]]
    },
    { t: 'ridge', at: [0,-10], deg: 0, w: 10, y: 19.2, h: 0.6, tail: 2.4, color: 'd9a53c' },
    {
      t: 'turned',
      near: 1,
      at: [-3.5555555555555554,-10.2],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[19.4,0.4],[20,0.65],[20.599999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.666666666666667,-9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[19.4,0.4],[20,0.65],[21.099999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.7777777777777777,-10.2],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[19.4,0.4],[20,0.65],[21.599999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-0.8888888888888888,-9.75],
      n: 5,
      slot: 'trim',
      color: '3d6fa8',
      layers: [[19.4,0.4],[20,0.65],[20.599999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,-10.2],
      n: 5,
      slot: 'trim',
      color: 'c0452c',
      layers: [[19.4,0.4],[20,0.65],[21.099999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0.8888888888888893,-9.75],
      n: 5,
      slot: 'trim',
      color: 'd9a53c',
      layers: [[19.4,0.4],[20,0.65],[21.599999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [1.7777777777777777,-10.2],
      n: 5,
      slot: 'trim',
      color: '3f8a78',
      layers: [[19.4,0.4],[20,0.65],[20.599999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.666666666666667,-9.75],
      n: 5,
      slot: 'trim',
      color: '7a9c3c',
      layers: [[19.4,0.4],[20,0.65],[21.099999999999998,0.1]]
    },
    {
      t: 'turned',
      near: 1,
      at: [3.5555555555555554,-10.2],
      n: 5,
      slot: 'trim',
      color: 'e6ddc8',
      layers: [[19.4,0.4],[20,0.65],[21.599999999999998,0.1]]
    },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 4.4, surround: 'flat', color: '3a100c' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
