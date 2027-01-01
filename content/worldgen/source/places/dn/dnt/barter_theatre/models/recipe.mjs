// Barter Theatre: The Barter Theatre in Abingdon, Virginia: a red brick gable front edged by a white stepped cornice and small pennants, a round medallion in the peak, a maroon marquee reading The State Theatre of Virginia over an arched entrance, and a lower wing set back beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barter_theatre',
  title: 'Barter Theatre',
  anchor: [-81.9752115,36.710903],
  heading: 0.387205,
  description: 'The Barter Theatre in Abingdon, Virginia: a red brick gable front edged by a white stepped cornice and small pennants, a round medallion in the peak, a maroon marquee reading The State Theatre of Virginia over an arched entrance, and a lower wing set back beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8e4f3e', trim: 'ded8ca', base: '7a4a3c', roof: '74787a', glass: '2b333a', door: '2e3a30' },
  mat: { wall: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [1.7000000000000002,0.7000000000000011,14.200000000000001,43.2,0] },
      h: 8.7,
      floors: [4.3,4.4],
      face: {
        style: 'georgian',
        bay: 4,
        w: 0.95,
        h: 0.62,
        frame: 'eeeae0',
        lights: [2,2],
        surround: 'lintel',
        trim: 'ded8ca',
        rows: {  }
      },
      faces: {
        "0": {
          style: 'georgian',
          bay: 2.4,
          w: 0.85,
          h: 0.62,
          frame: 'eeeae0',
          lights: [2,2],
          surround: 'lintel',
          trim: 'ded8ca',
          n: 8,
          rows: { "0": { n: 7, w: 0.95, h: 0.55, surround: 'flat' } }
        }
      },
      courses: [1],
      cornice: 'corbel',
      roof: {
        type: 'gable',
        dir: 90,
        pitch: 32.366638064724995,
        over: 0.3,
        verge: 'coped',
        trim: 'ded8ca',
        gableColor: '8e4f3e'
      }
    },
    {
      of: { rect: [-9.725,3.8,8.55,26.4,0] },
      h: 7.4,
      floors: [4.3,3.1],
      face: { style: 'georgian', bay: 2.4, w: 0.95, h: 0.62, frame: 'eeeae0', lights: [2,2], surround: 'lintel', trim: 'ded8ca' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '84483c' }
    }
  ],
  parts: [
    {
      t: 'box',
      at: [-4.8999999999999995,8.316901408450704,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    { t: 'box', at: [-4.3,8.697183098591548,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    {
      t: 'box',
      at: [-3.6999999999999993,9.077464788732394,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [-3.0999999999999996,9.45774647887324,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [-2.4999999999999996,9.838028169014084,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [-1.8999999999999995,10.21830985915493,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [-1.2999999999999998,10.598591549295774,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [-0.6999999999999993,10.97887323943662,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [-0.09999999999999964,11.359154929577466,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    { t: 'box', at: [0.5,11.73943661971831,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    {
      t: 'box',
      at: [1.1000000000000005,12.119718309859156,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    { t: 'box', at: [1.7000000000000002,12.5,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    { t: 'box', at: [2.3,12.119718309859156,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    {
      t: 'box',
      at: [2.9000000000000004,11.73943661971831,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [3.500000000000001,11.359154929577464,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [4.1000000000000005,10.97887323943662,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    { t: 'box', at: [4.7,10.598591549295774,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    { t: 'box', at: [5.3,10.21830985915493,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    {
      t: 'box',
      at: [5.8999999999999995,9.838028169014084,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [6.500000000000001,9.45774647887324,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    {
      t: 'box',
      at: [7.1000000000000005,9.077464788732394,22.400000000000002],
      size: [0.32,0.55,0.14],
      color: 'ded8ca',
      near: 1
    },
    { t: 'box', at: [7.7,8.697183098591548,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    { t: 'box', at: [8.3,8.316901408450704,22.400000000000002], size: [0.32,0.55,0.14], color: 'ded8ca', near: 1 },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[-4.7,9.293661971830986,22.2],[-4.7,10.593661971830985,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'c9a13a',
      faces: [
        [[-4.7,10.593661971830985,22.220000000000002],[-4.7,10.093661971830985,22.220000000000002],[-4.1000000000000005,10.293661971830986,22.220000000000002],[-4.1000000000000005,10.393661971830985,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[-3.1,10.30774647887324,22.2],[-3.1,11.607746478873239,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'e6e2d6',
      faces: [
        [[-3.1,11.607746478873239,22.220000000000002],[-3.1,11.107746478873239,22.220000000000002],[-2.5,11.30774647887324,22.220000000000002],[-2.5,11.40774647887324,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[-1.5,11.321830985915492,22.2],[-1.5,12.62183098591549,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '7a2436',
      faces: [
        [[-1.5,12.62183098591549,22.220000000000002],[-1.5,12.12183098591549,22.220000000000002],[-0.9,12.321830985915492,22.220000000000002],[-0.9,12.421830985915491,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[0.10000000000000053,12.335915492957747,22.2],[0.10000000000000053,13.635915492957746,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'c9a13a',
      faces: [
        [[0.10000000000000053,13.635915492957746,22.220000000000002],[0.10000000000000053,13.135915492957746,22.220000000000002],[0.7000000000000005,13.335915492957747,22.220000000000002],[0.7000000000000005,13.435915492957747,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[1.7000000000000002,13.35,22.2],[1.7000000000000002,14.649999999999999,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'e6e2d6',
      faces: [
        [[1.7000000000000002,14.649999999999999,22.220000000000002],[1.7000000000000002,14.149999999999999,22.220000000000002],[2.3000000000000003,14.35,22.220000000000002],[2.3000000000000003,14.45,22.220000000000002]]
      ]
    },
    { t: 'rods', color: 'd0ccc2', lines: [[[3.3,12.335915492957746,22.2],[3.3,13.635915492957745,22.2],0.035]], near: 1 },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '7a2436',
      faces: [
        [[3.3,13.635915492957745,22.220000000000002],[3.3,13.135915492957745,22.220000000000002],[3.9,13.335915492957746,22.220000000000002],[3.9,13.435915492957745,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[4.900000000000001,11.321830985915492,22.2],[4.900000000000001,12.62183098591549,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'c9a13a',
      faces: [
        [[4.900000000000001,12.62183098591549,22.220000000000002],[4.900000000000001,12.12183098591549,22.220000000000002],[5.500000000000001,12.321830985915492,22.220000000000002],[5.500000000000001,12.421830985915491,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[6.500000000000001,10.30774647887324,22.2],[6.500000000000001,11.607746478873239,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: 'e6e2d6',
      faces: [
        [[6.500000000000001,11.607746478873239,22.220000000000002],[6.500000000000001,11.107746478873239,22.220000000000002],[7.1000000000000005,11.30774647887324,22.220000000000002],[7.1000000000000005,11.40774647887324,22.220000000000002]]
      ]
    },
    {
      t: 'rods',
      color: 'd0ccc2',
      lines: [[[8.100000000000001,9.293661971830984,22.2],[8.100000000000001,10.593661971830983,22.2],0.035]],
      near: 1
    },
    {
      t: 'sheet',
      near: 1,
      slot: 'trim',
      color: '7a2436',
      faces: [
        [[8.100000000000001,10.593661971830983,22.220000000000002],[8.100000000000001,10.093661971830983,22.220000000000002],[8.700000000000001,10.293661971830984,22.220000000000002],[8.700000000000001,10.393661971830984,22.220000000000002]]
      ]
    },
    { t: 'rose', mass: 0, edge: 0, y: 10.9, r: 0.75, petals: 8, trim: 'ded8ca' },
    { t: 'box', at: [1.7,9.3,22.400000000000002], size: [4.6,0.6,0.14], color: 'ded8ca' },
    { t: 'box', at: [-5.1,0,22.2], size: [0.75,10.4,0.6], color: '8e4f3e' },
    { t: 'box', at: [-5.1,10.4,22.2], size: [1,0.25,0.85], color: 'ded8ca' },
    { t: 'turned', at: [-5.1,22.2], color: '8e4f3e', layers: [[10.65,0.33],[11.2,0.25],[11.55,0.04]] },
    { t: 'box', at: [8.499999999999998,0,22.2], size: [0.75,10.4,0.6], color: '8e4f3e' },
    { t: 'box', at: [8.499999999999998,10.4,22.2], size: [1,0.25,0.85], color: 'ded8ca' },
    { t: 'turned', at: [8.499999999999998,22.2], color: '8e4f3e', layers: [[10.65,0.33],[11.2,0.25],[11.55,0.04]] },
    { t: 'box', at: [1.7,3.75,22.8], size: [14.6,0.85,1], color: '6e1f30' },
    { t: 'box', at: [1.7,3.66,22.85], size: [14.75,0.1,1.12], color: 'ded8ca' },
    { t: 'box', at: [1.7,4.6,22.85], size: [14.75,0.1,1.12], color: 'ded8ca' },
    {
      t: 'sign',
      at: [1.7,23.36],
      deg: 0,
      y: 3.95,
      h: 0.46,
      text: 'THE STATE THEATRE OF VIRGINIA',
      color: 'f2ecdc',
      w: 9
    },
    { t: 'box', at: [-4.1,4.7,23.150000000000002], size: [2.8,1.45,0.25], color: 'ded8ca' },
    { t: 'box', at: [-4.1,6.15,23.150000000000002], size: [1.6,0.35,0.25], color: 'ded8ca' },
    { t: 'sign', at: [-4.1,23.32], deg: 0, y: 4.95, h: 0.34, text: 'ALMOST\nHEAVEN', color: '8a2030', w: 2.6 },
    { t: 'box', at: [7.5,4.7,23.150000000000002], size: [2.8,1.45,0.25], color: 'ded8ca' },
    { t: 'box', at: [7.5,6.15,23.150000000000002], size: [1.6,0.35,0.25], color: 'ded8ca' },
    { t: 'sign', at: [7.5,23.32], deg: 0, y: 4.95, h: 0.34, text: 'SONGS OF\nJOHN DENVER', color: '8a2030', w: 2.6 },
    { t: 'box', at: [-9.7,3.6,17.55], size: [8.6,0.8,1.1], color: '6e1f30' },
    { t: 'box', at: [-9.7,4.4,17.55], size: [8.7,0.1,1.2], color: 'ded8ca' },
    { t: 'sign', at: [-9.7,18.12], deg: 0, y: 3.78, h: 0.42, text: 'BOX OFFICE', color: 'f2ecdc', w: 5 },
    { t: 'box', at: [1.7,5.9,23.25], size: [1.4,3.2,0.14], color: '6e1f30' },
    { t: 'sign', at: [1.7,23.35], deg: 0, y: 8.25, h: 0.34, text: 'BARTER', color: 'f2ecdc', w: 1.3 },
    { t: 'sign', at: [1.7,23.35], deg: 0, y: 6.2, h: 0.29, text: 'THEATRE', color: 'f2ecdc', w: 1.3 },
    { t: 'box', at: [1.7,7,23.35], size: [0.75,0.75,0.04], color: 'e6e0d0' },
    {
      t: 'door',
      at: [1.7,22.34],
      w: 2.3,
      h: 3.3,
      head: 'round',
      surround: 'arch',
      trim: '9a6a52',
      lights: [2,3],
      color: '2e3a30'
    },
    { t: 'steps', mass: 0, edge: 0, w: 3.2, n: 2, h: 0.3, out: 0.4 }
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
