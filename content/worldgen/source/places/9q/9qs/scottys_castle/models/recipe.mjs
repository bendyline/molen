// Scotty's Castle: Scotty’s Castle (Death Valley Ranch), 1920s: the main house and the annex, two parallel blocks of tan stucco with red tile roofs round a narrow patio, joined by an arched passage; a front gable with round vents, a square belvedere tower at the west end and the eight-sided stair tower with a band of patterned tile, small tiled buttress roofs, a dark metal lantern and the weathervane with a prospector and his mule. The open photographs show only that tower and details; outline is mapped, the rest of the fronts, the storeys and all heights are inferred from the type and general knowledge. Chimes tower, cookhouse and stables are separate buildings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scottys_castle',
  title: 'Scotty\'s Castle',
  anchor: [-117.3414775,37.0323797],
  heading: 85,
  description: 'Scotty’s Castle (Death Valley Ranch), 1920s: the main house and the annex, two parallel blocks of tan stucco with red tile roofs round a narrow patio, joined by an arched passage; a front gable with round vents, a square belvedere tower at the west end and the eight-sided stair tower with a band of patterned tile, small tiled buttress roofs, a dark metal lantern and the weathervane with a prospector and his mule. The open photographs show only that tower and details; outline is mapped, the rest of the fronts, the storeys and all heights are inferred from the type and general knowledge. Chimes tower, cookhouse and stables are separate buildings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.51,19.18],[19.05,-19.79],[7.8,-19.81],[7.47,3.13],[-1.38,3.07],[-0.9,-18.89],[-11.17,-19.08],[-11.33,-14.54],[-18.49,-14.69],[-18.57,-8.24],[-11.41,-8.09],[-11.61,2.42],[-6.11,2.43],[-6.31,12.93],[0.12,13.26],[0.41,7.3],[6.38,7.34],[6.09,18.8]]
    }
  ],
  parts: [],
  ground: {
    x: -23.4,
    z: -24.2,
    step: 6,
    nx: 9,
    h: [1.7,1,0.5,0,-0.4,-0.7,-1,-1.4,-1.8,1.9,1.2,0.6,0.1,-0.3,-0.7,-1.1,-1.5,-1.9,2.1,1.3,0.7,0.1,-0.3,-0.7,-1.1,-1.5,-1.9,2.3,1.5,0.9,0.2,-0.2,-0.6,-1.1,-1.5,-1.9,2.5,1.7,1,0.4,-0.1,-0.5,-0.9,-1.4,-1.8,2.7,1.9,1.2,0.5,0.1,-0.3,-0.8,-1.2,-1.6,2.9,2,1.3,0.6,0.2,-0.2,-0.6,-1,-1.5,3.1,2.2,1.4,0.7,0.3,-0.1,-0.5,-0.8,-1.3,3.7,2.7,1.8,1.1,0.6,0.2,-0.2,-0.6,-1]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'd9b98c',
    wall2: 'cfae80',
    trim: 'c79a68',
    roof: 'b0533a',
    roof2: 'b49a78',
    base: 'b99a72',
    glass: '40474a',
    door: '5a3f2c'
  },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'stucco', roof: 'tile_ceramic', roof2: 'gravel', base: 'stucco' },
  masses: [
    {
      of: { ring: [[7.6,19.2],[18.8,19.2],[18.8,-19.8],[7.6,-19.8]] },
      h: 6.4,
      floors: [3.4,3],
      face: {
        style: 'romanesque',
        bay: 4.2,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "1": { head: 'flat', h: 0.42, w: 1 } }
      },
      faces: {
        "1": {
          style: 'romanesque',
          bay: 3.9,
          w: 1.15,
          h: 0.5,
          head: 'round',
          lights: [2,3],
          surround: 'none',
          frame: '5a3f2c',
          glass: '40474a',
          rows: { "1": { head: 'flat', h: 0.42, w: 1 } }
        }
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, over: 0.55, color: 'b0533a', maxGable: 16, dir: 90 }
    },
    {
      of: { ring: [[9.4,6.2],[19.3,6.2],[19.3,-6.2],[9.4,-6.2]] },
      h: 7.4,
      floors: [4,3.4],
      face: {
        style: 'romanesque',
        bay: 4,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "0": { n: 0 }, "1": { w: 1.1, h: 0.55, head: 'round' } }
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 19, over: 0.55, color: 'b0533a', maxGable: 20, dir: 0, gables: [1,3] }
    },
    {
      of: { ring: [[12.6,-13.6],[19.1,-13.6],[19.1,-20],[12.6,-20]] },
      h: 7.6,
      floors: [3.4,4.2],
      face: {
        style: 'romanesque',
        bay: 3,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: {  }
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, color: 'b49a78', coping: 'b0533a' }
    },
    {
      of: { ring: [[12.8,19.3],[19,19.3],[19,13],[12.8,13]] },
      h: 9.6,
      floors: [3.4,3,3.2],
      face: {
        style: 'romanesque',
        bay: 5,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "1": { head: 'flat', h: 0.42, w: 1 } },
        n: 1
      },
      base: { h: 0.5 },
      cornice: 'simple',
      corniceColor: 'c79a68',
      roof: { type: 'flat', color: 'b49a78' }
    },
    {
      of: { ring: [[13.2,18.9],[18.6,18.9],[18.6,13.4],[13.2,13.4]] },
      y: 9.6,
      h: 2.9,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 1.7,
        w: 1.1,
        h: 0.74,
        sillAt: 0.1,
        head: 'round',
        lights: [1,1],
        surround: 'none',
        glass: '3a2f26'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 2.3, over: 0.7, color: 'b0533a' }
    },
    {
      of: { ring: [[-11.2,2.7],[-1.1,2.7],[-1.1,-19],[-11.2,-19]] },
      h: 6.6,
      floors: [3.4,3.2],
      face: {
        style: 'romanesque',
        bay: 4.2,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "1": { head: 'flat', h: 0.42, w: 1 } }
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.7, color: 'b49a78', coping: 'b0533a' }
    },
    {
      of: { ring: [[-10.4,-8.4],[-1.8,-8.4],[-1.8,-18],[-10.4,-18]] },
      y: 6.4,
      h: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 21, over: 0.55, color: 'b0533a', maxGable: 16 }
    },
    {
      of: { ring: [[-18.5,-8.2],[-11.2,-8.2],[-11.2,-14.6],[-18.5,-14.6]] },
      h: 3.8,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 4.2,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "1": { head: 'flat', h: 0.42, w: 1 } }
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, over: 0.55, color: 'b0533a', maxGable: 16 }
    },
    {
      of: { ring: [[-6.2,13],[0.2,13],[0.2,2.6],[-6.2,2.6]] },
      h: 5.2,
      floors: 2,
      face: {
        style: 'romanesque',
        bay: 3.4,
        w: 1.15,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "1": { head: 'flat', h: 0.42, w: 1 } }
      },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, over: 0.55, color: 'b0533a', maxGable: 16, dir: 90 }
    },
    {
      of: { ring: [[-1.2,7.3],[7.7,7.3],[7.7,3.1],[-1.2,3.1]] },
      y: 3.9,
      h: 2.4,
      floors: 1,
      face: {
        style: 'romanesque',
        bay: 2.8,
        w: 0.9,
        h: 0.5,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: {  }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, over: 0.55, color: 'b0533a', maxGable: 16, dir: 0 }
    },
    {
      of: { circle: [-2.8,9.2,1.77,8,22.5] },
      h: 11.6,
      floors: 3,
      face: {
        style: 'romanesque',
        bay: 9,
        w: 0.5,
        h: 0.4,
        head: 'round',
        lights: [2,3],
        surround: 'none',
        frame: '5a3f2c',
        glass: '40474a',
        rows: { "2": { n: 0 } },
        n: 1
      },
      faces: { "1": 'blank', "3": 'blank', "5": 'blank', "7": 'blank' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'flat', color: 'b0533a' }
    },
    { of: 'plan', grow: 3, hidden: true, h: 0.5, y: 0.02 }
  ],
  parts: [
    {
      t: 'turned',
      at: [-2.8,9.2],
      slot: 'trim',
      color: '9fae97',
      n: 8,
      deg: 22.5,
      layers: [[10.3,2.3],[11,2.3]],
      near: 1
    },
    {
      t: 'turned',
      at: [-2.8,9.2],
      slot: 'roof',
      color: 'b0533a',
      n: 16,
      deg: 11.25,
      capBottom: true,
      layers: [[11.7,2.3],[11.75,2.85],[12.15,2.7],[13.2,1.1]]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '3f5a4e',
      faces: [
        [[-3.36,10.43,11.35],[-3.16,10.65,11.35],[-3.36,10.87,11.35],[-3.56,10.65,11.35]],
        [[-2.8,10.43,11.35],[-2.6,10.65,11.35],[-2.8,10.87,11.35],[-3,10.65,11.35]],
        [[-2.24,10.43,11.35],[-2.04,10.65,11.35],[-2.24,10.87,11.35],[-2.44,10.65,11.35]],
        [[-1.68,10.43,11.12],[-1.53,10.65,10.97],[-1.68,10.87,11.12],[-1.82,10.65,11.26]],
        [[-1.28,10.43,10.72],[-1.14,10.65,10.58],[-1.28,10.87,10.72],[-1.42,10.65,10.86]],
        [[-0.88,10.43,10.32],[-0.74,10.65,10.18],[-0.88,10.87,10.32],[-1.03,10.65,10.47]],
        [[-0.65,10.43,9.76],[-0.65,10.65,9.56],[-0.65,10.87,9.76],[-0.65,10.65,9.96]],
        [[-0.65,10.43,9.2],[-0.65,10.65,9],[-0.65,10.87,9.2],[-0.65,10.65,9.4]],
        [[-0.65,10.43,8.64],[-0.65,10.65,8.44],[-0.65,10.87,8.64],[-0.65,10.65,8.84]],
        [[-0.88,10.43,8.08],[-1.03,10.65,7.93],[-0.88,10.87,8.08],[-0.74,10.65,8.22]],
        [[-1.28,10.43,7.68],[-1.42,10.65,7.54],[-1.28,10.87,7.68],[-1.14,10.65,7.82]],
        [[-1.68,10.43,7.28],[-1.82,10.65,7.14],[-1.68,10.87,7.28],[-1.53,10.65,7.43]],
        [[-2.24,10.43,7.05],[-2.44,10.65,7.05],[-2.24,10.87,7.05],[-2.04,10.65,7.05]],
        [[-2.8,10.43,7.05],[-3,10.65,7.05],[-2.8,10.87,7.05],[-2.6,10.65,7.05]],
        [[-3.36,10.43,7.05],[-3.56,10.65,7.05],[-3.36,10.87,7.05],[-3.16,10.65,7.05]],
        [[-3.92,10.43,7.28],[-4.07,10.65,7.43],[-3.92,10.87,7.28],[-3.78,10.65,7.14]],
        [[-4.32,10.43,7.68],[-4.46,10.65,7.82],[-4.32,10.87,7.68],[-4.18,10.65,7.54]],
        [[-4.72,10.43,8.08],[-4.86,10.65,8.22],[-4.72,10.87,8.08],[-4.57,10.65,7.93]],
        [[-4.95,10.43,8.64],[-4.95,10.65,8.84],[-4.95,10.87,8.64],[-4.95,10.65,8.44]],
        [[-4.95,10.43,9.2],[-4.95,10.65,9.4],[-4.95,10.87,9.2],[-4.95,10.65,9]],
        [[-4.95,10.43,9.76],[-4.95,10.65,9.96],[-4.95,10.87,9.76],[-4.95,10.65,9.56]],
        [[-4.72,10.43,10.32],[-4.57,10.65,10.47],[-4.72,10.87,10.32],[-4.86,10.65,10.18]],
        [[-4.32,10.43,10.72],[-4.18,10.65,10.86],[-4.32,10.87,10.72],[-4.46,10.65,10.58]],
        [[-3.92,10.43,11.12],[-3.78,10.65,11.26],[-3.92,10.87,11.12],[-4.07,10.65,10.97]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '3a2c22',
      at: [[-3.36,11.25,11.28,0.2,0.2,0.08,0],[-2.8,11.25,11.28,0.2,0.2,0.08,0],[-2.24,11.25,11.28,0.2,0.2,0.08,0],[-1.73,11.25,11.07,0.2,0.2,0.08,-45],[-1.33,11.25,10.67,0.2,0.2,0.08,-45],[-0.93,11.25,10.27,0.2,0.2,0.08,-45],[-0.72,11.25,9.76,0.2,0.2,0.08,-90],[-0.72,11.25,9.2,0.2,0.2,0.08,-90],[-0.72,11.25,8.64,0.2,0.2,0.08,-90],[-0.93,11.25,8.13,0.2,0.2,0.08,-135],[-1.33,11.25,7.73,0.2,0.2,0.08,-135],[-1.73,11.25,7.33,0.2,0.2,0.08,-135],[-2.24,11.25,7.12,0.2,0.2,0.08,-180],[-2.8,11.25,7.12,0.2,0.2,0.08,-180],[-3.36,11.25,7.12,0.2,0.2,0.08,-180],[-3.87,11.25,7.33,0.2,0.2,0.08,-225],[-4.27,11.25,7.73,0.2,0.2,0.08,-225],[-4.67,11.25,8.13,0.2,0.2,0.08,-225],[-4.88,11.25,8.64,0.2,0.2,0.08,-270],[-4.88,11.25,9.2,0.2,0.2,0.08,-270],[-4.88,11.25,9.76,0.2,0.2,0.08,-270],[-4.67,11.25,10.27,0.2,0.2,0.08,-315],[-4.27,11.25,10.67,0.2,0.2,0.08,-315],[-3.87,11.25,11.07,0.2,0.2,0.08,-315]]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[-1.21,5,10.79,1.5,3.8,0.9,-45]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'b0533a',
      faces: [
        [[-1.39,8.75,11.96],[-0.04,8.75,10.61],[-1.03,9.7,10.26],[-1.74,9.7,10.97]],
        [[-0.04,8.75,10.61],[-0.78,8.75,9.87],[-1.03,9.7,10.26]],
        [[-2.13,8.75,11.22],[-1.39,8.75,11.96],[-1.74,9.7,10.97]]
      ]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[-1.21,5,7.61,1.5,3.8,0.9,-135]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'b0533a',
      faces: [
        [[-0.04,8.75,7.79],[-1.39,8.75,6.44],[-1.74,9.7,7.43],[-1.03,9.7,8.14]],
        [[-1.39,8.75,6.44],[-2.13,8.75,7.18],[-1.74,9.7,7.43]],
        [[-0.78,8.75,8.53],[-0.04,8.75,7.79],[-1.03,9.7,8.14]]
      ]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[-4.39,5,7.61,1.5,3.8,0.9,-225]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'b0533a',
      faces: [
        [[-4.21,8.75,6.44],[-5.56,8.75,7.79],[-4.57,9.7,8.14],[-3.86,9.7,7.43]],
        [[-5.56,8.75,7.79],[-4.82,8.75,8.53],[-4.57,9.7,8.14]],
        [[-3.47,8.75,7.18],[-4.21,8.75,6.44],[-3.86,9.7,7.43]]
      ]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[-4.39,5,10.79,1.5,3.8,0.9,-315]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'b0533a',
      faces: [
        [[-5.56,8.75,10.61],[-4.21,8.75,11.96],[-3.86,9.7,10.97],[-4.57,9.7,10.26]],
        [[-4.21,8.75,11.96],[-3.47,8.75,11.22],[-3.86,9.7,10.97]],
        [[-4.82,8.75,9.87],[-5.56,8.75,10.61],[-4.57,9.7,10.26]]
      ]
    },
    {
      t: 'turned',
      at: [-2.8,9.2],
      slot: 'trim',
      color: '34393a',
      n: 8,
      deg: 22.5,
      layers: [[13,1.05],[13.1,1.12],[14,0.95],[14.05,1.15],[14.6,0.3],[15,0.12]],
      near: 1
    },
    { near: 1, t: 'rods', slot: 'trim', color: '2a2c2c', lines: [[[-2.8,14.8,9.2],[-2.8,18,9.2],0.05]] },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '2a2c2c',
      lines: [
        [[-3.11,16.15,10.67],[-2.47,16.15,7.63],0.04],
        [[-2.97,15.55,9.98],[-2.63,15.55,8.42],0.025],
        [[-3.58,15.55,9.03],[-2.02,15.55,9.37],0.025]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: '2a2c2c',
      faces: [
        [[-2.52,15.99,7.88],[-2.42,16.15,7.39],[-2.52,16.31,7.88]],
        [[-3.13,16.01,10.77],[-3.06,16.15,10.42],[-3.13,16.29,10.77]],
        [[-2.87,16.57,9.54],[-2.7,16.57,8.71],[-2.69,16.87,8.66],[-2.87,16.89,9.54]],
        [[-2.71,16.75,8.76],[-2.67,16.7,8.59],[-2.6,17.1,8.27],[-2.65,17.25,8.52]],
        [[-2.87,16.19,9.51],[-2.85,16.19,9.43],[-2.85,16.6,9.42],[-2.87,16.6,9.51]],
        [[-2.82,16.19,9.32],[-2.81,16.19,9.24],[-2.8,16.6,9.22],[-2.82,16.6,9.32]],
        [[-2.74,16.19,8.91],[-2.72,16.19,8.83],[-2.72,16.6,8.81],[-2.74,16.6,8.91]],
        [[-2.7,16.19,8.75],[-2.69,16.19,8.67],[-2.68,16.6,8.65],[-2.7,16.6,8.75]],
        [[-3.01,16.19,10.18],[-2.98,16.19,10.04],[-2.95,16.7,9.88],[-2.92,16.19,9.79],[-2.9,16.21,9.69],[-2.92,17.1,9.79],[-2.98,17.1,10.06],[-3,16.65,10.13]],
        [[-2.99,17.1,10.1],[-2.91,17.1,9.74],[-2.92,17.33,9.79],[-2.98,17.33,10.04]],
        [[-3.07,17.15,10.47],[-3.02,17.1,10.23],[-3.01,17.4,10.18],[-3.07,17.45,10.47]]
      ]
    },
    {
      near: 1,
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 0,
      n: 3,
      u0: 1.2,
      u1: 11.2,
      y: 0.1,
      h: 3.7,
      open: 3,
      thick: 0.3,
      color: 'd9b98c'
    },
    { near: 1, t: 'door', mass: 1, edge: 1, w: 1.9, h: 2.9, head: 'round', color: '5a3f2c' },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '3a2c22',
      at: [[19.32,8,-1.24,0.06,0.24,0.24,0],[19.32,8.16,-0.62,0.06,0.24,0.24,0],[19.32,8.32,0,0.06,0.24,0.24,0],[19.32,8.16,0.62,0.06,0.24,0.24,0],[19.32,8,1.24,0.06,0.24,0.24,0]]
    },
    { near: 1, t: 'balcony', mass: 0, edge: 1, x: 4.6, y: 3.3, w: 3.4, depth: 1.1, color: '5a3f2c' },
    { near: 1, t: 'balcony', mass: 0, edge: 1, x: 33.6, y: 3.3, w: 3.4, depth: 1.1, color: '5a3f2c' },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '5a3f2c',
      lines: [
        [[19.2,6.1,-5.2],[19.9,6,-5.2],0.07],
        [[19.2,6.1,-3.9000000000000004],[19.9,6,-3.9000000000000004],0.07],
        [[19.2,6.1,-2.6],[19.9,6,-2.6],0.07],
        [[19.2,6.1,-1.2999999999999998],[19.9,6,-1.2999999999999998],0.07],
        [[19.2,6.1,0],[19.9,6,0],0.07],
        [[19.2,6.1,1.2999999999999998],[19.9,6,1.2999999999999998],0.07],
        [[19.2,6.1,2.6000000000000005],[19.9,6,2.6000000000000005],0.07],
        [[19.2,6.1,3.8999999999999995],[19.9,6,3.8999999999999995],0.07],
        [[19.2,6.1,5.2],[19.9,6,5.2],0.07]
      ]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[10.4,6,9.4,1.2,4,1,0]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[11,6,-10.6,1.2,4,1,0]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[-7.6,6,-4.6,1.2,4,1,0]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'cfae80', at: [[-4.2,6,-17,1.2,4,1,0]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: 'b0533a',
      at: [[10.4,10,9.4,1.6,0.35,1.4,0],[11,10,-10.6,1.6,0.35,1.4,0],[-7.6,10,-4.6,1.6,0.35,1.4,0],[-4.2,10,-17,1.6,0.35,1.4,0]]
    },
    {
      near: 1,
      t: 'gate',
      at: [3.2,-18.6],
      w: 7.8,
      h: 4.2,
      thick: 0.6,
      arches: [{"w":2.6,"h":3}],
      deg: 0,
      color: 'cfae80'
    }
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
