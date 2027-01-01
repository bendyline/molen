// King's Theatre, Glasgow: The King’s Theatre on Bath Street, Glasgow: dark red sandstone with two arched entrance pavilions, balconied windows between them, stone ball finials, a corner turret with a small green dome and a tall named gable on Elmbank Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'king_s_theatre_glasgow',
  title: 'King\'s Theatre, Glasgow',
  anchor: [-4.2687165,55.8650359],
  heading: 278.13,
  description: 'The King’s Theatre on Bath Street, Glasgow: dark red sandstone with two arched entrance pavilions, balconied windows between them, stone ball finials, a corner turret with a small green dome and a tall named gable on Elmbank Street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[1.03,-20.81],[-14.92,-21.08],[-17.55,24.49],[-15.31,27.21],[16.85,23.63],[17.47,-26.55],[1.33,-26.96]] }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: '74463a', trim: '8c5c4c', base: '5e382e', roof: '6a6e72', glass: '262c30', door: '5a2620' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 14.5,
      floors: [4.4,3.8,3.4,2.9],
      face: {
        style: 'palazzo',
        bay: 3.1,
        w: 1.4,
        h: 0.6,
        surround: 'hood',
        trim: '8c5c4c',
        frame: 'd8d2c4',
        rows: {
          "0": { style: 'modern', bay: 3.1, w: 1.5, h: 0.6, lights: [2,2], frame: '6a3028' },
          "2": {
            style: 'arched',
            bay: 3.1,
            w: 1.3,
            h: 0.66,
            sillAt: 0.14,
            surround: 'arch',
            trim: '8c5c4c',
            frame: 'd8d2c4',
            glass: '262c30'
          },
          "3": {
            style: 'arched',
            bay: 3.1,
            w: 1.3,
            h: 0.58,
            sillAt: 0.14,
            surround: 'arch',
            trim: '8c5c4c',
            frame: 'd8d2c4',
            glass: '262c30'
          }
        }
      },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: '8c5c4c',
      base: { h: 0.8, out: 0.12 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [13.1,15.75,10.2,13.5,0] },
      y: 0.03,
      h: 17.5,
      floors: [4.4,3.8,3.4,2.9,3],
      color: '74463a',
      face: {
        style: 'arched',
        bay: 2.2,
        w: 1.1,
        h: 0.66,
        sillAt: 0.14,
        surround: 'arch',
        trim: '8c5c4c',
        frame: 'd8d2c4',
        glass: '262c30',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
      },
      faces: { "0": 'blank', "2": 'blank' },
      courses: [4],
      cornice: 'classical',
      corniceColor: '8c5c4c',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [13.2,-18.25,10.399999999999999,13.5,0] },
      y: 0.05,
      h: 17.5,
      floors: [4.4,3.8,3.4,2.9,3],
      color: '74463a',
      face: {
        style: 'arched',
        bay: 2.2,
        w: 1.1,
        h: 0.66,
        sillAt: 0.14,
        surround: 'arch',
        trim: '8c5c4c',
        frame: 'd8d2c4',
        glass: '262c30',
        rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
      },
      faces: { "0": 'blank', "2": 'blank' },
      courses: [4],
      cornice: 'classical',
      corniceColor: '8c5c4c',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [6,-1,16,18,0] },
      y: 14.5,
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '8a9094',
      roof: { type: 'hip', pitch: 30, color: '9aa4a8' }
    },
    {
      of: { rect: [-3.5,-3,19,34,0] },
      y: 14.5,
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: '6e463a',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [-3.5,23.35,17,5.699999999999999,0] },
      y: 0.07,
      h: 19,
      floors: [4.4,3.8,3.4,2.9,4.5],
      face: {
        style: 'palazzo',
        bay: 3.1,
        w: 1.4,
        h: 0.6,
        surround: 'hood',
        trim: '8c5c4c',
        frame: 'd8d2c4',
        rows: {
          "0": { style: 'modern', bay: 3.1, w: 1.5, h: 0.6, lights: [2,2], frame: '6a3028' },
          "2": {
            style: 'arched',
            bay: 3.1,
            w: 1.3,
            h: 0.66,
            sillAt: 0.14,
            surround: 'arch',
            trim: '8c5c4c',
            frame: 'd8d2c4',
            glass: '262c30'
          },
          "4": 'blank'
        }
      },
      cornice: 'classical',
      corniceColor: '8c5c4c',
      roof: { type: 'gable', dir: 90, pitch: 24, gableColor: '74463a', verge: 'coped' }
    },
    {
      of: { circle: [14.8,23,3.7,12,0] },
      y: 0.09,
      h: 17,
      floors: [4.4,3.8,3.4,2.9,2.5],
      face: {
        style: 'arched',
        bay: 2,
        w: 0.9,
        h: 0.66,
        sillAt: 0.14,
        surround: 'arch',
        trim: '8c5c4c',
        frame: 'd8d2c4',
        glass: '262c30'
      },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: '8c5c4c',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [14.8,23],
      y: 17.4,
      r: 2.3,
      drum: 1.6,
      rise: 2.4,
      shape: 'ogee',
      n: 8,
      dome: '8ab0a0',
      lantern: true
    },
    { t: 'box', at: [18.45,0,15.75], size: [0.35,8.4,7], color: '8c5c4c', near: 1 },
    { t: 'turned', near: 1, at: [18.3,11.85], color: 'a89a88', layers: [[0,0.35],[8.4,0.3]] },
    { t: 'turned', near: 1, at: [18.3,19.65], color: 'a89a88', layers: [[0,0.35],[8.4,0.3]] },
    { t: 'door', at: [18.68,15.75], deg: -90, w: 4.4, h: 3.6, lights: [3,1], color: '5a2620' },
    { t: 'window', at: [18.66,15.75], deg: -90, y: 5, w: 5, h: 3.2, head: 'round', lights: [5,2], frame: 'd8d2c4' },
    { t: 'box', at: [18.8,3.9,15.75], size: [0.5,0.8,5], color: '2e4a78', near: 1 },
    {
      t: 'rods',
      color: 'a89a88',
      lines: [
        [[18.75,6.6,12.45],[18.75,7.45,12.56],0.32],
        [[18.75,7.45,12.56],[18.75,8.25,12.89],0.32],
        [[18.75,8.25,12.89],[18.75,8.93,13.42],0.32],
        [[18.75,8.93,13.42],[18.75,9.46,14.1],0.32],
        [[18.75,9.46,14.1],[18.75,9.79,14.9],0.32],
        [[18.75,9.79,14.9],[18.75,9.9,15.75],0.32],
        [[18.75,9.9,15.75],[18.75,9.79,16.6],0.32],
        [[18.75,9.79,16.6],[18.75,9.46,17.4],0.32],
        [[18.75,9.46,17.4],[18.75,8.93,18.08],0.32],
        [[18.75,8.93,18.08],[18.75,8.25,18.61],0.32],
        [[18.75,8.25,18.61],[18.75,7.45,18.94],0.32],
        [[18.75,7.45,18.94],[18.75,6.6,19.05],0.32]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '74463a',
      faces: [[[18.25,17.9,11.15],[18.25,19.6,13.15],[18.25,20.4,15.75],[18.25,19.6,18.35],[18.25,17.9,20.35]]],
      near: 1
    },
    {
      t: 'rods',
      color: '8c5c4c',
      lines: [
        [[18.3,17.9,11.15],[18.3,19.6,13.15],0.3],
        [[18.3,19.6,13.15],[18.3,20.4,15.75],0.3],
        [[18.3,20.4,15.75],[18.3,19.6,18.35],0.3],
        [[18.3,19.6,18.35],[18.3,17.9,20.35],0.3]
      ],
      near: 1
    },
    { t: 'box', at: [17.6,17.8,10.35], size: [1.1,0.8,1.1], color: '8c5c4c', near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [17.6,10.35],
      color: '5e382e',
      layers: [[18.6,0.3],[18.900000000000002,0.75],[19.5,0.75],[19.900000000000002,0.1]]
    },
    { t: 'box', at: [17.6,17.8,21.15], size: [1.1,0.8,1.1], color: '8c5c4c', near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [17.6,21.15],
      color: '5e382e',
      layers: [[18.6,0.3],[18.900000000000002,0.75],[19.5,0.75],[19.900000000000002,0.1]]
    },
    { t: 'box', at: [18.45,0,-18.25], size: [0.35,8.4,7], color: '8c5c4c', near: 1 },
    { t: 'turned', near: 1, at: [18.3,-22.15], color: 'a89a88', layers: [[0,0.35],[8.4,0.3]] },
    { t: 'turned', near: 1, at: [18.3,-14.35], color: 'a89a88', layers: [[0,0.35],[8.4,0.3]] },
    { t: 'door', at: [18.68,-18.25], deg: -90, w: 4.4, h: 3.6, lights: [3,1], color: '5a2620' },
    { t: 'window', at: [18.66,-18.25], deg: -90, y: 5, w: 5, h: 3.2, head: 'round', lights: [5,2], frame: 'd8d2c4' },
    { t: 'box', at: [18.8,3.9,-18.25], size: [0.5,0.8,5], color: '2e4a78', near: 1 },
    {
      t: 'rods',
      color: 'a89a88',
      lines: [
        [[18.75,6.6,-21.55],[18.75,7.45,-21.44],0.32],
        [[18.75,7.45,-21.44],[18.75,8.25,-21.11],0.32],
        [[18.75,8.25,-21.11],[18.75,8.93,-20.58],0.32],
        [[18.75,8.93,-20.58],[18.75,9.46,-19.9],0.32],
        [[18.75,9.46,-19.9],[18.75,9.79,-19.1],0.32],
        [[18.75,9.79,-19.1],[18.75,9.9,-18.25],0.32],
        [[18.75,9.9,-18.25],[18.75,9.79,-17.4],0.32],
        [[18.75,9.79,-17.4],[18.75,9.46,-16.6],0.32],
        [[18.75,9.46,-16.6],[18.75,8.93,-15.92],0.32],
        [[18.75,8.93,-15.92],[18.75,8.25,-15.39],0.32],
        [[18.75,8.25,-15.39],[18.75,7.45,-15.06],0.32],
        [[18.75,7.45,-15.06],[18.75,6.6,-14.95],0.32]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '74463a',
      faces: [[[18.25,17.9,-22.85],[18.25,19.6,-20.85],[18.25,20.4,-18.25],[18.25,19.6,-15.65],[18.25,17.9,-13.65]]],
      near: 1
    },
    {
      t: 'rods',
      color: '8c5c4c',
      lines: [
        [[18.3,17.9,-22.85],[18.3,19.6,-20.85],0.3],
        [[18.3,19.6,-20.85],[18.3,20.4,-18.25],0.3],
        [[18.3,20.4,-18.25],[18.3,19.6,-15.65],0.3],
        [[18.3,19.6,-15.65],[18.3,17.9,-13.65],0.3]
      ],
      near: 1
    },
    { t: 'box', at: [17.6,17.8,-23.65], size: [1.1,0.8,1.1], color: '8c5c4c', near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [17.6,-23.65],
      color: '5e382e',
      layers: [[18.6,0.3],[18.900000000000002,0.75],[19.5,0.75],[19.900000000000002,0.1]]
    },
    { t: 'box', at: [17.6,17.8,-12.85], size: [1.1,0.8,1.1], color: '8c5c4c', near: 1 },
    {
      t: 'turned',
      near: 1,
      at: [17.6,-12.85],
      color: '5e382e',
      layers: [[18.6,0.3],[18.900000000000002,0.75],[19.5,0.75],[19.900000000000002,0.1]]
    },
    { t: 'balcony', mass: 0, edge: 4, x: 20.5, w: 6.4, depth: 0.9, y: 8 },
    { t: 'balcony', mass: 0, edge: 4, x: 29, w: 6.4, depth: 0.9, y: 8 },
    { t: 'balustrade', mass: 0, edges: [4], kind: 'stone', y: 15.5, d: -0.3 },
    { t: 'sign', at: [-3.5,26.32], y: 16, h: 1.35, w: 15, text: 'KING\'S THEATRE', color: 'd8b85a' },
    { t: 'door', at: [-3.5,26.35], w: 3.6, h: 3.4, lights: [2,2], color: '5a2620' },
    { t: 'flag', at: [-3.5,23], y: 21, h: 6, color: 'a3303a' },
    { t: 'flag', at: [13,-18], y: 19, h: 6, color: 'a3303a' },
    { t: 'chimneys', near: 1, at: [[-12,-18,19,2.4,1],[-12,0,19,2.4,1]] }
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
