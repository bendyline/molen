// St Saviour's Church, Dartmouth: St Saviour's Church in Dartmouth: a town church of dark red-brown rubble stone whose square battlemented west tower with pinnacles and gold clock rises between the two gabled ends of the aisles, with slate roofs, transepts and a three-gabled east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_saviour_s_church_dartmouth',
  title: 'St Saviour\'s Church, Dartmouth',
  anchor: [-3.57896063,50.35112323],
  heading: 85.23635831,
  description: 'St Saviour\'s Church in Dartmouth: a town church of dark red-brown rubble stone whose square battlemented west tower with pinnacles and gold clock rises between the two gabled ends of the aisles, with slate roofs, transepts and a three-gabled east end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17,
    z: -23.9,
    step: 6,
    nx: 7,
    h: [-2.4,-2.3,-2.2,-2.1,-2.1,-2.1,-2.1,-2,-1.8,-1.6,-1.5,-1.5,-1.5,-1.5,-1.6,-1.3,-1,-0.9,-0.9,-0.8,-0.8,-1.3,-0.9,-0.6,-0.4,-0.3,-0.2,-0.1,-1,-0.6,-0.2,0,0.3,0.5,0.6,-0.8,-0.3,0.1,0.5,0.8,1.1,1.4,-0.6,-0.1,0.4,0.9,1.4,1.8,2.2,-0.6,0,0.7,1.3,1.9,2.5,3,-0.6,0.2,1,1.7,2.4,3.1,3.8,-0.6,0.2,1.1,2,2.9,3.8,4.7]
  }
};

const design = {
  front: 0,
  tone: { wall: '827068', trim: 'b5a48c', roof: '596068', base: '756558', glass: '2c333a', door: '3c2c20' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.4,2.4,7.4,21,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [-6.3,5.6,5.6,27.9,0] },
      y: 0.02,
      h: 9.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [3,4],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [5.7,5.6,5.6,27.9,0] },
      y: 0.02,
      h: 9.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2.4,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [3,4],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.9, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 47, dir: 90, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [-0.3,-13.9,7.6,11.8,0] },
      y: 0.02,
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.8,
        w: 1.9,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [3,4],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [6.45,-13.7,6.1,11.4,0] },
      y: 0.02,
      h: 8.2,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.8,
        w: 2.2,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [3,4],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [-6.2,-10.6,4.4,5.2,0] },
      y: 0.02,
      h: 7.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4,
        w: 2,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [3,4],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [-10.2,-5.1,5.2,6.9,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6,
        w: 2.6,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [3,4],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [10.3,-4.9,4.8,6.2,0] },
      y: 0.02,
      h: 6.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 6,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [2,3],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [-10.6,10.8,3.8,5.8,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4,
        w: 1.6,
        h: 0.62,
        sillAt: 0.22,
        frame: 'b5a48c',
        trim: 'b5a48c',
        lights: [2,3],
        surround: 'arch',
        glass: '2c333a'
      },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.15, verge: 'coped', gableColor: '827068' }
    },
    {
      of: { rect: [10,12.4,3.4,4.8,0] },
      y: 0.02,
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.15, verge: 'coped', gableColor: '827068' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.4,16.5],
      w: 7.2,
      h: 26,
      stages: 1,
      face: 'blank',
      belfry: false,
      crenel: true,
      pinnacles: true,
      top: 'crenel'
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-0.4,14.2,20.14,7.45,0.3,0.14],[-0.4,19.6,20.14,7.45,0.3,0.14],[-0.4,24.6,20.14,7.45,0.3,0.14]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      near: 2,
      at: [[3.24,14.2,16.5,0.14,0.3,7.2],[3.24,19.6,16.5,0.14,0.3,7.2],[3.24,24.6,16.5,0.14,0.3,7.2],[-4.04,14.2,16.5,0.14,0.3,7.2],[-4.04,19.6,16.5,0.14,0.3,7.2],[-4.04,24.6,16.5,0.14,0.3,7.2]]
    },
    { t: 'door', at: [-0.4,20.14], deg: 0, w: 1.9, h: 3.4, head: 'pointed', surround: 'arch', steps: 4 },
    {
      t: 'window',
      at: [-0.4,20.13],
      deg: 0,
      y: 5.4,
      w: 3.4,
      h: 6.4,
      head: 'pointed',
      lights: [4,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-1,20.13],
      deg: 0,
      y: 16,
      w: 0.55,
      h: 1.9,
      head: 'pointed',
      lights: [1,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [0.2,20.13],
      deg: 0,
      y: 16,
      w: 0.55,
      h: 1.9,
      head: 'pointed',
      lights: [1,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-1,20.13],
      deg: 0,
      y: 22.3,
      w: 0.55,
      h: 1.8,
      head: 'pointed',
      lights: [1,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [0.2,20.13],
      deg: 0,
      y: 22.3,
      w: 0.55,
      h: 1.8,
      head: 'pointed',
      lights: [1,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    { t: 'clock', at: [-0.4,20.2], deg: 0, y: 20.9, r: 1.05, face: '25282e', hands: 'd9b552', rim: 'd9b552', edge: 0 },
    { t: 'clock', at: [3.3,16.5], deg: -90, y: 20.9, r: 1.05, face: '25282e', hands: 'd9b552', rim: 'd9b552', edge: 0 },
    {
      t: 'window',
      at: [3.22,16.5],
      deg: -90,
      y: 16,
      w: 1.3,
      h: 1.9,
      head: 'pointed',
      lights: [2,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [3.22,16.5],
      deg: -90,
      y: 22.3,
      w: 1.3,
      h: 1.8,
      head: 'pointed',
      lights: [2,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-4.02,16.5],
      deg: 90,
      y: 16,
      w: 1.3,
      h: 1.9,
      head: 'pointed',
      lights: [2,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-4.02,16.5],
      deg: 90,
      y: 22.3,
      w: 1.3,
      h: 1.8,
      head: 'pointed',
      lights: [2,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-1,12.87],
      deg: 180,
      y: 22.3,
      w: 0.55,
      h: 1.8,
      head: 'pointed',
      lights: [1,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [0.2,12.87],
      deg: 180,
      y: 22.3,
      w: 0.55,
      h: 1.8,
      head: 'pointed',
      lights: [1,2],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    { t: 'clock', at: [-0.4,12.8], deg: 180, y: 20.9, r: 1.05, face: '25282e', hands: 'd9b552', rim: 'd9b552', edge: 0 },
    {
      t: 'window',
      at: [-6.3,19.57],
      deg: 0,
      y: 2.2,
      w: 2.4,
      h: 4.2,
      head: 'pointed',
      lights: [3,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [5.7,19.57],
      deg: 0,
      y: 2.2,
      w: 2.4,
      h: 4.2,
      head: 'pointed',
      lights: [3,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-6.3,19.57],
      deg: 0,
      y: 7.6,
      w: 1.9,
      h: 3.3,
      head: 'pointed',
      lights: [3,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [5.7,19.57],
      deg: 0,
      y: 7.6,
      w: 1.9,
      h: 3.3,
      head: 'pointed',
      lights: [3,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-0.3,-19.82],
      deg: 180,
      y: 3.2,
      w: 5.2,
      h: 8,
      head: 'pointed',
      lights: [6,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [6.45,-19.42],
      deg: 180,
      y: 2.6,
      w: 3.2,
      h: 5.2,
      head: 'pointed',
      lights: [4,3],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    {
      t: 'window',
      at: [-6.3,-8.37],
      deg: 180,
      y: 2,
      w: 2.4,
      h: 4.4,
      head: 'pointed',
      lights: [3,4],
      frame: 'b5a48c',
      trim: 'b5a48c',
      glass: '2c333a'
    },
    { t: 'door', at: [12.72,-4.9], deg: -90, w: 1.6, h: 2.8, head: 'pointed', surround: 'arch' },
    { t: 'door', at: [11.72,12.4], deg: -90, w: 1.4, h: 2.6, head: 'pointed', surround: 'arch' },
    { t: 'finial', at: [-6.3,19.6], y: 12.1, kind: 'cross', h: 1.3 },
    { t: 'finial', at: [-0.3,-19.8], y: 13.9, kind: 'cross', h: 1.3 },
    { t: 'finial', at: [6.45,-19.4], y: 11.3, kind: 'cross', h: 1 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.4, w: 0.7, d: 0.8, h: 7.6, near: 1 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.4, w: 0.7, d: 0.8, h: 7.6, near: 1 }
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
