// Lukang Tianhou Temple: Lukang Tianhou Temple: a Mazu temple in the southern Fujian manner, with a front hall, a double-eaved main hall and a rear hall in a row, joined by side wings round two courts. Swallowtail ridges with dragons rise over orange tiled roofs; a three-bay gate stands on the square in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lukang_tianhou_temple',
  title: 'Lukang Tianhou Temple',
  anchor: [120.4313898,24.059356],
  heading: 27,
  description: 'Lukang Tianhou Temple: a Mazu temple in the southern Fujian manner, with a front hall, a double-eaved main hall and a rear hall in a row, joined by side wings round two courts. Swallowtail ridges with dragons rise over orange tiled roofs; a three-bay gate stands on the square in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '9b5f4c',
    wall2: 'a23a2c',
    trim: 'c49a3f',
    base: 'a79f92',
    roof: 'a9563d',
    roof2: '7f7f6c',
    glass: '3b2a26',
    door: '7d2f26',
    gold: 'c49a3f'
  },
  mat: {
    wall: 'brick',
    wall2: 'wood_painted_lap',
    trim: 'wood_painted_lap',
    base: 'stone_granite',
    roof: 'tile_ceramic',
    roof2: 'tile_glazed'
  },
  masses: [
    {
      of: { rect: [-13.1,1,15.8,8.8,90] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.2, w: 2.6, h: 0.82, sillAt: 0.03, glass: '3b2a26', frame: '7d2f26' },
      base: { h: 0.5, color: 'a79f92' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-13.1,1,6.6,7.6,90] },
      y: 4.6,
      h: 1.3,
      floors: 1,
      slot: 'wall2',
      color: '4a3029',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 2.7, over: 1.3, lift: 0.7, gablet: 0.6, trim: '5d7a63', gableColor: 'c9b98a' }
    },
    {
      of: { rect: [-13.1,-4.95,4.4,7,90] },
      y: 4.55,
      h: 0.2,
      floors: 1,
      slot: 'wall2',
      color: '4a3029',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 2.3, over: 1, lift: 0.7, gablet: 0.6, trim: '5d7a63', gableColor: 'c9b98a' }
    },
    {
      of: { rect: [-13.1,6.95,4.4,7,90] },
      y: 4.55,
      h: 0.2,
      floors: 1,
      slot: 'wall2',
      color: '4a3029',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 2.3, over: 1, lift: 0.7, gablet: 0.6, trim: '5d7a63', gableColor: 'c9b98a' }
    },
    {
      of: { rect: [13.2,0.4,14.8,16.6,90] },
      h: 5,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 3.2, w: 2.6, h: 0.82, sillAt: 0.03, glass: '3b2a26', frame: '7d2f26' } },
      base: { h: 0.7, color: 'a79f92' },
      cornice: 'none',
      roof: { type: 'flared', rise: 6.5, over: 1.5, top: 2.6, lift: 0.7, trim: '5d7a63' }
    },
    {
      of: { rect: [13.6,0.4,9,9.4,90] },
      y: 7.2,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      color: '4a3029',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 4, over: 1.7, lift: 0.7, gablet: 0.6, trim: '5d7a63', gableColor: 'c9b98a' }
    },
    {
      of: { rect: [38.6,0,16,7.8,90] },
      h: 7.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.2, w: 2.6, h: 0.62, sillAt: 0.14, glass: '3b2a26', frame: '7d2f26' },
      base: { h: 0.5, color: 'a79f92' },
      courses: true,
      cornice: 'none',
      roof: { type: 'flared', rise: 3.4, over: 1.2, top: 1.2, lift: 0.6, trim: '5d7a63' }
    },
    {
      of: { rect: [38.6,0,9.4,4.4,90] },
      y: 8.7,
      h: 1.1,
      floors: 1,
      slot: 'wall2',
      color: '4a3029',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 2.4, over: 1.1, lift: 0.7, gablet: 0.6, trim: '5d7a63', gableColor: 'c9b98a' }
    },
    {
      of: { rect: [-2,-5.3,12.6,3.6,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.2, w: 2.6, h: 0.82, sillAt: 0.03, glass: '3b2a26', frame: '7d2f26' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 1.3, over: 0.7, trim: '5d7a63' }
    },
    {
      of: { rect: [-1.8,7.3,12.6,3.2,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 3.2, w: 2.6, h: 0.82, sillAt: 0.03, glass: '3b2a26', frame: '7d2f26' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 1.3, over: 0.7, trim: '5d7a63' }
    },
    {
      of: { rect: [28.3,-6.5,12.6,3.4,0] },
      h: 5.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.7, h: 0.46, lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 1.3, over: 0.7, trim: '5d7a63' }
    },
    {
      of: { rect: [28.6,7,12.6,3.4,0] },
      h: 5.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.7, h: 0.46, lights: [3,2] },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, rise: 1.3, over: 0.7, trim: '5d7a63' }
    },
    {
      of: { circle: [28.3,-6.5,1.9,6,0] },
      near: 1,
      y: 7.4,
      h: 0.4,
      floors: 1,
      slot: 'wall2',
      color: 'a23a2c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 2.3, over: 0.9, trim: '5d7a63' }
    },
    {
      of: { circle: [28.6,7,1.9,6,0] },
      near: 1,
      y: 7.4,
      h: 0.4,
      floors: 1,
      slot: 'wall2',
      color: 'a23a2c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 2.3, over: 0.9, trim: '5d7a63' }
    },
    {
      of: { rect: [-39.8,3.8,5.6,1.1,90] },
      y: 7,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      color: 'a23a2c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 1.7, over: 1, lift: 0.5, gablet: 0.7, trim: '5d7a63' }
    },
    {
      of: { rect: [-39.8,-0.9500000000000002,3.2,1.1,90] },
      y: 5.2,
      h: 0.45,
      floors: 1,
      slot: 'wall2',
      color: 'a23a2c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 1.4, over: 0.9, lift: 0.5, gablet: 0.7, trim: '5d7a63' }
    },
    {
      of: { rect: [-39.8,8.55,3.2,1.1,90] },
      y: 5.2,
      h: 0.45,
      floors: 1,
      slot: 'wall2',
      color: 'a23a2c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', dir: 90, rise: 1.4, over: 0.9, lift: 0.5, gablet: 0.7, trim: '5d7a63' }
    }
  ],
  parts: [
    { t: 'ridge', at: [-13.1,1], deg: 90, w: 6.6, y: 8.35, h: 0.55, d: 0.45, tail: 1.3, color: '5d7a63', near: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-13.1,1],
      n: 6,
      slot: 'trim',
      color: 'c9b98a',
      layers: [[8.85,0.42],[9.35,0.34],[9.4,0.24],[9.85,0.2],[10.45,0.03]]
    },
    {
      t: 'rods',
      near: 2,
      color: '4f8a66',
      lines: [
        [[-13.1,9.99,4.04],[-13.1,10.03,3.84],0.12],
        [[-13.1,10.03,3.84],[-13.1,9.91,3.64],0.14],
        [[-13.1,9.91,3.64],[-13.1,9.63,3.44],0.16],
        [[-13.1,9.63,3.44],[-13.1,9.34,3.24],0.17],
        [[-13.1,9.34,3.24],[-13.1,9.22,3.05],0.18],
        [[-13.1,9.22,3.05],[-13.1,9.3,2.85],0.18],
        [[-13.1,9.3,2.85],[-13.1,9.45,2.65],0.17],
        [[-13.1,9.45,2.65],[-13.1,9.49,2.45],0.16],
        [[-13.1,9.49,2.45],[-13.1,9.33,2.25],0.14],
        [[-13.1,9.33,2.25],[-13.1,9.46,2.39],0.12],
        [[-13.1,9.46,2.39],[-13.1,9.7,2.52],0.09],
        [[-13.1,9.99,-2.04],[-13.1,10.03,-1.84],0.12],
        [[-13.1,10.03,-1.84],[-13.1,9.91,-1.64],0.14],
        [[-13.1,9.91,-1.64],[-13.1,9.63,-1.44],0.16],
        [[-13.1,9.63,-1.44],[-13.1,9.34,-1.24],0.17],
        [[-13.1,9.34,-1.24],[-13.1,9.22,-1.05],0.18],
        [[-13.1,9.22,-1.05],[-13.1,9.3,-0.85],0.18],
        [[-13.1,9.3,-0.85],[-13.1,9.45,-0.65],0.17],
        [[-13.1,9.45,-0.65],[-13.1,9.49,-0.45],0.16],
        [[-13.1,9.49,-0.45],[-13.1,9.33,-0.25],0.14],
        [[-13.1,9.33,-0.25],[-13.1,9.46,-0.39],0.12],
        [[-13.1,9.46,-0.39],[-13.1,9.7,-0.52],0.09]
      ]
    },
    { t: 'ridge', at: [-13.1,-4.95], deg: 90, w: 4.2, y: 6.85, h: 0.55, d: 0.45, tail: 0.9, color: '5d7a63', near: 0 },
    { t: 'ridge', at: [-13.1,6.95], deg: 90, w: 4.2, y: 6.85, h: 0.55, d: 0.45, tail: 0.9, color: '5d7a63', near: 0 },
    { t: 'ridge', at: [13.6,0.4], deg: 90, w: 8.6, y: 12.75, h: 0.55, d: 0.45, tail: 1.5, color: '5d7a63', near: 0 },
    {
      t: 'turned',
      near: 1,
      at: [13.6,0.4],
      n: 6,
      slot: 'trim',
      color: 'c9b98a',
      layers: [[13.25,0.42],[13.75,0.34],[13.8,0.24],[14.25,0.2],[14.85,0.03]]
    },
    {
      t: 'rods',
      near: 2,
      color: '4f8a66',
      lines: [
        [[13.6,14.51,4.36],[13.6,14.53,4.1],0.12],
        [[13.6,14.53,4.1],[13.6,14.39,3.84],0.14],
        [[13.6,14.39,3.84],[13.6,14.1,3.58],0.16],
        [[13.6,14.1,3.58],[13.6,13.79,3.32],0.17],
        [[13.6,13.79,3.32],[13.6,13.66,3.07],0.18],
        [[13.6,13.66,3.07],[13.6,13.73,2.81],0.18],
        [[13.6,13.73,2.81],[13.6,13.87,2.55],0.17],
        [[13.6,13.87,2.55],[13.6,13.9,2.29],0.16],
        [[13.6,13.9,2.29],[13.6,13.74,2.03],0.14],
        [[13.6,13.74,2.03],[13.6,13.87,2.21],0.12],
        [[13.6,13.87,2.21],[13.6,14.12,2.38],0.09],
        [[13.6,14.51,-3.56],[13.6,14.53,-3.3],0.12],
        [[13.6,14.53,-3.3],[13.6,14.39,-3.04],0.14],
        [[13.6,14.39,-3.04],[13.6,14.1,-2.78],0.16],
        [[13.6,14.1,-2.78],[13.6,13.79,-2.52],0.17],
        [[13.6,13.79,-2.52],[13.6,13.66,-2.27],0.18],
        [[13.6,13.66,-2.27],[13.6,13.73,-2.01],0.18],
        [[13.6,13.73,-2.01],[13.6,13.87,-1.75],0.17],
        [[13.6,13.87,-1.75],[13.6,13.9,-1.49],0.16],
        [[13.6,13.9,-1.49],[13.6,13.74,-1.23],0.14],
        [[13.6,13.74,-1.23],[13.6,13.87,-1.41],0.12],
        [[13.6,13.87,-1.41],[13.6,14.12,-1.58],0.09]
      ]
    },
    { t: 'ridge', at: [38.6,0], deg: 90, w: 9, y: 11.95, h: 0.55, d: 0.45, tail: 1.1, color: '5d7a63', near: 0 },
    {
      t: 'turned',
      near: 1,
      at: [38.6,0],
      n: 6,
      slot: 'trim',
      color: 'c9b98a',
      layers: [[12.45,0.42],[12.95,0.34],[13,0.24],[13.45,0.2],[14.049999999999999,0.03]]
    },
    {
      t: 'rods',
      near: 2,
      color: '4f8a66',
      lines: [
        [[38.6,13.47,4.14],[38.6,13.52,3.87],0.12],
        [[38.6,13.52,3.87],[38.6,13.43,3.6],0.14],
        [[38.6,13.43,3.6],[38.6,13.17,3.33],0.16],
        [[38.6,13.17,3.33],[38.6,12.89,3.06],0.17],
        [[38.6,12.89,3.06],[38.6,12.78,2.79],0.18],
        [[38.6,12.78,2.79],[38.6,12.87,2.52],0.18],
        [[38.6,12.87,2.52],[38.6,13.03,2.25],0.17],
        [[38.6,13.03,2.25],[38.6,13.07,1.98],0.16],
        [[38.6,13.07,1.98],[38.6,12.92,1.71],0.14],
        [[38.6,12.92,1.71],[38.6,13.05,1.89],0.12],
        [[38.6,13.05,1.89],[38.6,13.29,2.07],0.09],
        [[38.6,13.47,-4.14],[38.6,13.52,-3.87],0.12],
        [[38.6,13.52,-3.87],[38.6,13.43,-3.6],0.14],
        [[38.6,13.43,-3.6],[38.6,13.17,-3.33],0.16],
        [[38.6,13.17,-3.33],[38.6,12.89,-3.06],0.17],
        [[38.6,12.89,-3.06],[38.6,12.78,-2.79],0.18],
        [[38.6,12.78,-2.79],[38.6,12.87,-2.52],0.18],
        [[38.6,12.87,-2.52],[38.6,13.03,-2.25],0.17],
        [[38.6,13.03,-2.25],[38.6,13.07,-1.98],0.16],
        [[38.6,13.07,-1.98],[38.6,12.92,-1.71],0.14],
        [[38.6,12.92,-1.71],[38.6,13.05,-1.89],0.12],
        [[38.6,13.05,-1.89],[38.6,13.29,-2.07],0.09]
      ]
    },
    { t: 'ridge', at: [-39.8,3.8], deg: 90, w: 5.4, y: 8.95, h: 0.55, d: 0.45, tail: 1.3, color: '5d7a63', near: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-39.8,3.8],
      n: 6,
      slot: 'trim',
      color: 'c9b98a',
      layers: [[9.45,0.42],[9.95,0.34],[10,0.24],[10.45,0.2],[11.049999999999999,0.03]]
    },
    {
      t: 'rods',
      near: 2,
      color: '4f8a66',
      lines: [
        [[-39.8,10.59,6.28],[-39.8,10.63,6.12],0.12],
        [[-39.8,10.63,6.12],[-39.8,10.51,5.96],0.14],
        [[-39.8,10.51,5.96],[-39.8,10.23,5.8],0.16],
        [[-39.8,10.23,5.8],[-39.8,9.94,5.64],0.17],
        [[-39.8,9.94,5.64],[-39.8,9.82,5.47],0.18],
        [[-39.8,9.82,5.47],[-39.8,9.9,5.31],0.18],
        [[-39.8,9.9,5.31],[-39.8,10.05,5.15],0.17],
        [[-39.8,10.05,5.15],[-39.8,10.09,4.99],0.16],
        [[-39.8,10.09,4.99],[-39.8,9.93,4.83],0.14],
        [[-39.8,9.93,4.83],[-39.8,10.06,4.93],0.12],
        [[-39.8,10.06,4.93],[-39.8,10.3,5.04],0.09],
        [[-39.8,10.59,1.32],[-39.8,10.63,1.48],0.12],
        [[-39.8,10.63,1.48],[-39.8,10.51,1.64],0.14],
        [[-39.8,10.51,1.64],[-39.8,10.23,1.8],0.16],
        [[-39.8,10.23,1.8],[-39.8,9.94,1.96],0.17],
        [[-39.8,9.94,1.96],[-39.8,9.82,2.13],0.18],
        [[-39.8,9.82,2.13],[-39.8,9.9,2.29],0.18],
        [[-39.8,9.9,2.29],[-39.8,10.05,2.45],0.17],
        [[-39.8,10.05,2.45],[-39.8,10.09,2.61],0.16],
        [[-39.8,10.09,2.61],[-39.8,9.93,2.77],0.14],
        [[-39.8,9.93,2.77],[-39.8,10.06,2.67],0.12],
        [[-39.8,10.06,2.67],[-39.8,10.3,2.56],0.09]
      ]
    },
    {
      t: 'ridge',
      at: [-39.8,-0.9500000000000002],
      deg: 90,
      w: 3.2,
      y: 6.8,
      h: 0.55,
      d: 0.45,
      tail: 0.9,
      color: '5d7a63',
      near: 0
    },
    { t: 'ridge', at: [-39.8,8.55], deg: 90, w: 3.2, y: 6.8, h: 0.55, d: 0.45, tail: 0.9, color: '5d7a63', near: 0 },
    {
      t: 'turned',
      near: 1,
      at: [-18.1,-5.4],
      n: 8,
      slot: 'base',
      color: 'b3aa9a',
      layers: [[0,0.5],[0.6,0.36],[4.2,0.34],[4.7,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-18.1,-1.6],
      n: 8,
      slot: 'base',
      color: 'b3aa9a',
      layers: [[0,0.5],[0.6,0.36],[4.2,0.34],[4.7,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-18.1,3.6],
      n: 8,
      slot: 'base',
      color: 'b3aa9a',
      layers: [[0,0.5],[0.6,0.36],[4.2,0.34],[4.7,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-18.1,7.4],
      n: 8,
      slot: 'base',
      color: 'b3aa9a',
      layers: [[0,0.5],[0.6,0.36],[4.2,0.34],[4.7,0.5]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,-5.8],
      n: 8,
      slot: 'base',
      color: '8d8579',
      layers: [[0,0.55],[0.7,0.38],[4,0.36],[4.3,0.46]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,-2],
      n: 8,
      slot: 'base',
      color: '8d8579',
      layers: [[0,0.55],[0.7,0.38],[4,0.36],[4.3,0.46]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,2.8],
      n: 8,
      slot: 'base',
      color: '8d8579',
      layers: [[0,0.55],[0.7,0.38],[4,0.36],[4.3,0.46]]
    },
    {
      t: 'turned',
      near: 1,
      at: [4,6.6000000000000005],
      n: 8,
      slot: 'base',
      color: '8d8579',
      layers: [[0,0.55],[0.7,0.38],[4,0.36],[4.3,0.46]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'c49a3f',
      at: [[-17.7,4.05,1,0.3,0.5,14.6,0],[4.7,4.3,0.4,0.3,0.55,13.6,0]]
    },
    { t: 'steps', near: 1, mass: 4, edge: 0, w: 6, n: 3 },
    { t: 'door', near: 1, mass: 4, edge: 1, x: 3.7, w: 1.6, h: 2.6, head: 'round', surround: 'arch', color: '2f2624' },
    { t: 'door', near: 1, mass: 4, edge: 1, x: 12.9, w: 1.6, h: 2.6, head: 'round', surround: 'arch', color: '2f2624' },
    { t: 'door', near: 1, mass: 4, edge: 3, x: 3.7, w: 1.6, h: 2.6, head: 'round', surround: 'arch', color: '2f2624' },
    { t: 'door', near: 1, mass: 4, edge: 3, x: 12.9, w: 1.6, h: 2.6, head: 'round', surround: 'arch', color: '2f2624' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a23a2c',
      at: [[29.85,5.6,-6.5,0.24,1.9,0.24,0],[29.08,5.6,-5.16,0.24,1.9,0.24,0],[27.53,5.6,-5.16,0.24,1.9,0.24,0],[26.75,5.6,-6.5,0.24,1.9,0.24,0],[27.53,5.6,-7.84,0.24,1.9,0.24,0],[29.08,5.6,-7.84,0.24,1.9,0.24,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'a23a2c',
      at: [[30.15,5.6,7,0.24,1.9,0.24,0],[29.38,5.6,8.34,0.24,1.9,0.24,0],[27.83,5.6,8.34,0.24,1.9,0.24,0],[27.05,5.6,7,0.24,1.9,0.24,0],[27.83,5.6,5.66,0.24,1.9,0.24,0],[29.38,5.6,5.66,0.24,1.9,0.24,0]],
      near: 1
    },
    { t: 'turned', at: [-39.8,-2.4000000000000004], n: 8, slot: 'trim', color: 'b8954a', layers: [[0,0.42],[5.3,0.36]] },
    { t: 'turned', at: [-39.8,0.7999999999999998], n: 8, slot: 'trim', color: 'b8954a', layers: [[0,0.42],[7.1,0.36]] },
    { t: 'turned', at: [-39.8,6.8], n: 8, slot: 'trim', color: 'b8954a', layers: [[0,0.42],[7.1,0.36]] },
    { t: 'turned', at: [-39.8,10], n: 8, slot: 'trim', color: 'b8954a', layers: [[0,0.42],[5.3,0.36]] },
    { t: 'boxes', slot: 'trim', color: '7a2430', at: [[-39.8,3.9,3.8,0.5,1.5,5.4,0]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '4f7f8a',
      at: [[-39.8,5.45,3.8,0.55,0.7,5.5,0],[-39.8,3.8,-0.7999999999999998,0.5,0.7,2.6,0],[-39.8,3.8,8.399999999999999,0.5,0.7,2.6,0]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'c49a3f',
      at: [[-39.8,5.62,3.8,0.62,0.36,4.2,0],[-39.8,3.95,-0.7999999999999998,0.57,0.36,1.9,0],[-39.8,3.95,8.399999999999999,0.57,0.36,1.9,0],[-39.8,6.5,3.8,0.8,0.3,5.6,0]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-2,1],
      n: 6,
      slot: 'base',
      color: '3a3734',
      layers: [[0,0.5],[0.5,0.45],[0.9,1],[1.4,1],[1.45,0.75],[2.6,0.75],[2.65,1.3],[3.3,0.3],[3.7,0.05]]
    },
    {
      t: 'turned',
      near: 1,
      at: [28.4,0.2],
      n: 8,
      slot: 'base',
      color: 'a79f92',
      layers: [[0,2.6],[0.6,2.6],[0.62,2.2],[0.3,2.15]]
    }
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
