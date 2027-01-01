// Presidential Palace, Hanoi: The Presidential Palace in Hanoi, built in 1901-1906 by Auguste Henri Vildieu for the governor-general of French Indochina: a mustard-yellow Renaissance villa with three storeys over a basement, projecting corner pavilions under red-brown tiled roofs with spires, and a wide stair to the main floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'presidential_palace_hanoi',
  title: 'Presidential Palace, Hanoi',
  anchor: [105.834444,21.0393003],
  heading: 280,
  description: 'The Presidential Palace in Hanoi, built in 1901-1906 by Auguste Henri Vildieu for the governor-general of French Indochina: a mustard-yellow Renaissance villa with three storeys over a basement, projecting corner pavilions under red-brown tiled roofs with spires, and a wide stair to the main floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.46,-17.12],[9.51,-12.04],[-10.28,-11.95],[-10.37,-17.3],[-20.86,-17.43],[-21.1,16.57],[-9.78,16.55],[-9.63,9.45],[9.08,9.55],[9.18,16.61],[21.1,16.76],[21.38,-16.96]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'dfa324', trim: 'ecb842', roof: '87473a', base: 'c48a22', glass: '5b6f6c', door: '4e625e', gold: 'e0b040' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'tile_flat', base: 'stucco' },
  masses: [
    { of: 'plan', h: 1, hidden: true },
    {
      of: { rect: [0.1,-1.2,41,21.6,0] },
      h: 17.6,
      floors: [2.8,5.8,5.4,4],
      face: {
        style: 'arched',
        bay: 3.5,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'arch',
        trim: 'ecb842',
        frame: '7d938c',
        glass: '5b6f6c',
        sillAt: 0.16,
        rows: {
          "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
          "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
        }
      },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.5,
          w: 1.6,
          h: 0.62,
          lights: [2,4],
          surround: 'arch',
          trim: 'ecb842',
          frame: '7d938c',
          glass: '5b6f6c',
          sillAt: 0.16,
          rows: {
            "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
            "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
          },
          n: 5,
          edge: 11.9
        },
        "2": {
          style: 'arched',
          bay: 3.5,
          w: 1.6,
          h: 0.62,
          lights: [2,4],
          surround: 'arch',
          trim: 'ecb842',
          frame: '7d938c',
          glass: '5b6f6c',
          sillAt: 0.16,
          rows: {
            "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
            "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
          },
          n: 5,
          edge: 11.9
        }
      },
      base: { h: 0.7, color: 'c48a22' },
      courses: true,
      courseColor: 'ecb842',
      cornice: 'classical',
      corniceScale: 1.2,
      corniceColor: 'ecb842',
      roof: { type: 'hip', pitch: 22, over: 0.7, trim: 'ecb842', crest: '6b3a30' }
    },
    {
      of: { rect: [-15.4,10.7,11.5,11.8,0] },
      h: 18.7,
      floors: [2.8,5.8,5.4,4],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'arch',
        trim: 'ecb842',
        frame: '7d938c',
        glass: '5b6f6c',
        sillAt: 0.16,
        rows: {
          "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
          "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
        }
      },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.5,
          w: 1.9,
          h: 0.62,
          lights: [2,4],
          surround: 'arch',
          trim: 'ecb842',
          frame: '7d938c',
          glass: '5b6f6c',
          sillAt: 0.16,
          rows: { "0": { w: 1.7, h: 0.6, head: 'flat', surround: 'none', lights: [2,2], sillAt: 0.1 }, "3": 'blank' },
          n: 1
        }
      },
      base: { h: 0.7, color: 'c48a22' },
      courses: true,
      courseColor: 'ecb842',
      cornice: 'classical',
      corniceScale: 1.35,
      corniceColor: 'ecb842',
      quoins: 'ecb842',
      roof: { type: 'hip', pitch: 24, over: 0.9, trim: 'ecb842' }
    },
    {
      of: { rect: [15.15,10.8,11.9,11.8,0] },
      h: 18.7,
      floors: [2.8,5.8,5.4,4],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'arch',
        trim: 'ecb842',
        frame: '7d938c',
        glass: '5b6f6c',
        sillAt: 0.16,
        rows: {
          "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
          "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
        }
      },
      faces: {
        "0": {
          style: 'arched',
          bay: 3.5,
          w: 1.9,
          h: 0.62,
          lights: [2,4],
          surround: 'arch',
          trim: 'ecb842',
          frame: '7d938c',
          glass: '5b6f6c',
          sillAt: 0.16,
          rows: { "0": { w: 1.7, h: 0.6, head: 'flat', surround: 'none', lights: [2,2], sillAt: 0.1 }, "3": 'blank' },
          n: 1
        }
      },
      base: { h: 0.7, color: 'c48a22' },
      courses: true,
      courseColor: 'ecb842',
      cornice: 'classical',
      corniceScale: 1.35,
      corniceColor: 'ecb842',
      quoins: 'ecb842',
      roof: { type: 'hip', pitch: 24, over: 0.9, trim: 'ecb842' }
    },
    {
      of: { rect: [-15.6,-11.5,10.7,11.6,0] },
      h: 18.7,
      floors: [2.8,5.8,5.4,4],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'arch',
        trim: 'ecb842',
        frame: '7d938c',
        glass: '5b6f6c',
        sillAt: 0.16,
        rows: {
          "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
          "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
        }
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 3.5,
          w: 1.9,
          h: 0.62,
          lights: [2,4],
          surround: 'arch',
          trim: 'ecb842',
          frame: '7d938c',
          glass: '5b6f6c',
          sillAt: 0.16,
          rows: { "0": { w: 1.7, h: 0.6, head: 'flat', surround: 'none', lights: [2,2], sillAt: 0.1 }, "3": 'blank' },
          n: 1
        }
      },
      base: { h: 0.7, color: 'c48a22' },
      courses: true,
      courseColor: 'ecb842',
      cornice: 'classical',
      corniceScale: 1.35,
      corniceColor: 'ecb842',
      quoins: 'ecb842',
      roof: { type: 'hip', pitch: 24, over: 0.9, trim: 'ecb842' }
    },
    {
      of: { rect: [15.4,-11.3,11.9,11.6,0] },
      h: 18.7,
      floors: [2.8,5.8,5.4,4],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 1.6,
        h: 0.62,
        lights: [2,4],
        surround: 'arch',
        trim: 'ecb842',
        frame: '7d938c',
        glass: '5b6f6c',
        sillAt: 0.16,
        rows: {
          "0": { w: 1.1, h: 0.4, head: 'flat', surround: 'none', lights: [2,1] },
          "3": { head: 'flat', w: 1, h: 0.32, surround: 'flat', lights: [2,2], sillAt: 0.3 }
        }
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 3.5,
          w: 1.9,
          h: 0.62,
          lights: [2,4],
          surround: 'arch',
          trim: 'ecb842',
          frame: '7d938c',
          glass: '5b6f6c',
          sillAt: 0.16,
          rows: { "0": { w: 1.7, h: 0.6, head: 'flat', surround: 'none', lights: [2,2], sillAt: 0.1 }, "3": 'blank' },
          n: 1
        }
      },
      base: { h: 0.7, color: 'c48a22' },
      courses: true,
      courseColor: 'ecb842',
      cornice: 'classical',
      corniceScale: 1.35,
      corniceColor: 'ecb842',
      quoins: 'ecb842',
      roof: { type: 'hip', pitch: 24, over: 0.9, trim: 'ecb842' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[-17.8,8.35,16.87],[-13,8.35,16.87],[-13,8.75,16.87],[-17.8,8.75,16.87]],
        [[-17.8,13.9,16.87],[-13,13.9,16.87],[-13,14.3,16.87],[-17.8,14.3,16.87]],
        [[-17.3,8.8,16.87],[-16.8,8.8,16.87],[-16.8,13.9,16.87],[-17.3,13.9,16.87]],
        [[-14,8.8,16.87],[-13.5,8.8,16.87],[-13.5,13.9,16.87],[-14,13.9,16.87]],
        [[-17.3,3.2,16.87],[-16.8,3.2,16.87],[-16.8,8.3,16.87],[-17.3,8.3,16.87]],
        [[-14,3.2,16.87],[-13.5,3.2,16.87],[-13.5,8.3,16.87],[-14,8.3,16.87]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[-17.9,14.5,16.95],[-12.9,14.5,16.95],[-13.5,15.7,16.95],[-14.5,16.7,16.95],[-16.3,16.7,16.95],[-17.3,15.7,16.95]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'dfa324',
      faces: [
        [[-14.75,15.7,17.03],[-14.94,16.16,17.03],[-15.4,16.35,17.03],[-15.86,16.16,17.03],[-16.05,15.7,17.03],[-15.86,15.24,17.03],[-15.4,15.05,17.03],[-14.94,15.24,17.03]]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [[[-17.8,2.7,17.05],[-13,2.7,17.05],[-13,3,17.05],[-17.8,3,17.05]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[12.75,8.35,16.97],[17.55,8.35,16.97],[17.55,8.75,16.97],[12.75,8.75,16.97]],
        [[12.75,13.9,16.97],[17.55,13.9,16.97],[17.55,14.3,16.97],[12.75,14.3,16.97]],
        [[13.25,8.8,16.97],[13.75,8.8,16.97],[13.75,13.9,16.97],[13.25,13.9,16.97]],
        [[16.55,8.8,16.97],[17.05,8.8,16.97],[17.05,13.9,16.97],[16.55,13.9,16.97]],
        [[13.25,3.2,16.97],[13.75,3.2,16.97],[13.75,8.3,16.97],[13.25,8.3,16.97]],
        [[16.55,3.2,16.97],[17.05,3.2,16.97],[17.05,8.3,16.97],[16.55,8.3,16.97]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[12.65,14.5,17.05],[17.65,14.5,17.05],[17.05,15.7,17.05],[16.05,16.7,17.05],[14.25,16.7,17.05],[13.25,15.7,17.05]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'dfa324',
      faces: [
        [[15.8,15.7,17.13],[15.61,16.16,17.13],[15.15,16.35,17.13],[14.69,16.16,17.13],[14.5,15.7,17.13],[14.69,15.24,17.13],[15.15,15.05,17.13],[15.61,15.24,17.13]]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [[[12.75,2.7,17.15],[17.55,2.7,17.15],[17.55,3,17.15],[12.75,3,17.15]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[-9.7,8.3,10.05],[9.1,8.3,10.05],[9.1,9.3,10.05],[-9.7,9.3,10.05]],
        [[-9.7,13.6,10.05],[9.1,13.6,10.05],[9.1,14.6,10.05],[-9.7,14.6,10.05]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[-9.65,2.9,9.8],[-9.3,2.9,9.8],[-9.3,13.5,9.8],[-9.65,13.5,9.8]],
        [[-9.1,2.9,9.8],[-8.75,2.9,9.8],[-8.75,13.5,9.8],[-9.1,13.5,9.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[-6.09,2.9,9.8],[-5.74,2.9,9.8],[-5.74,13.5,9.8],[-6.09,13.5,9.8]],
        [[-5.54,2.9,9.8],[-5.19,2.9,9.8],[-5.19,13.5,9.8],[-5.54,13.5,9.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[-2.53,2.9,9.8],[-2.18,2.9,9.8],[-2.18,13.5,9.8],[-2.53,13.5,9.8]],
        [[-1.98,2.9,9.8],[-1.63,2.9,9.8],[-1.63,13.5,9.8],[-1.98,13.5,9.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[1.03,2.9,9.8],[1.38,2.9,9.8],[1.38,13.5,9.8],[1.03,13.5,9.8]],
        [[1.58,2.9,9.8],[1.93,2.9,9.8],[1.93,13.5,9.8],[1.58,13.5,9.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[4.59,2.9,9.8],[4.94,2.9,9.8],[4.94,13.5,9.8],[4.59,13.5,9.8]],
        [[5.14,2.9,9.8],[5.49,2.9,9.8],[5.49,13.5,9.8],[5.14,13.5,9.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'ecb842',
      faces: [
        [[8.15,2.9,9.8],[8.5,2.9,9.8],[8.5,13.5,9.8],[8.15,13.5,9.8]],
        [[8.7,2.9,9.8],[9.05,2.9,9.8],[9.05,13.5,9.8],[8.7,13.5,9.8]]
      ]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'b9b4a8',
      at: [[-0.3,0,10.15,6.6,2.8,0.87,0],[-0.3,0,11,7.35,2.49,0.87,0],[-0.3,0,11.85,8.1,2.18,0.87,0],[-0.3,0,12.7,8.85,1.87,0.87,0],[-0.3,0,13.55,9.6,1.56,0.87,0],[-0.3,0,14.4,10.35,1.25,0.87,0],[-0.3,0,15.25,11.1,0.94,0.87,0],[-0.3,0,16.1,11.85,0.63,0.87,0],[-0.3,0,16.95,12.6,0.32,0.87,0]]
    },
    { near: 1, t: 'box', at: [-4.2,0,10.6], size: [0.55,3.6,2.05], slot: 'wall', color: 'dfa324', deg: 10 },
    { near: 1, t: 'box', at: [-4.98,0,12.6], size: [0.55,2.92,2.05], slot: 'wall', color: 'dfa324', deg: 10 },
    { near: 1, t: 'box', at: [-5.76,0,14.6], size: [0.55,2.24,2.05], slot: 'wall', color: 'dfa324', deg: 10 },
    { near: 1, t: 'box', at: [-6.54,0,16.6], size: [0.55,1.56,2.05], slot: 'wall', color: 'dfa324', deg: 10 },
    { near: 1, t: 'box', at: [3.6,0,10.6], size: [0.55,3.6,2.05], slot: 'wall', color: 'dfa324', deg: -10 },
    { near: 1, t: 'box', at: [4.38,0,12.6], size: [0.55,2.92,2.05], slot: 'wall', color: 'dfa324', deg: -10 },
    { near: 1, t: 'box', at: [5.16,0,14.6], size: [0.55,2.24,2.05], slot: 'wall', color: 'dfa324', deg: -10 },
    { near: 1, t: 'box', at: [5.94,0,16.6], size: [0.55,1.56,2.05], slot: 'wall', color: 'dfa324', deg: -10 },
    { near: 1, t: 'box', at: [-0.3,13.6,10], size: [1.4,1.4,0.3], slot: 'trim', color: 'b5322a', deg: 0 },
    {
      t: 'turned',
      at: [-15.4,10.7],
      slot: 'trim',
      color: 'ecb842',
      n: 5,
      layers: [[20.9,0.45],[21.6,0.4],[22.3,0.2],[24.6,0.06],[28.5,0.03]]
    },
    {
      t: 'turned',
      at: [15.15,10.8],
      slot: 'trim',
      color: 'ecb842',
      n: 5,
      layers: [[20.9,0.45],[21.6,0.4],[22.3,0.2],[24.6,0.06],[28.5,0.03]]
    },
    {
      t: 'turned',
      at: [-15.6,-11.5],
      slot: 'trim',
      color: 'ecb842',
      n: 5,
      layers: [[20.9,0.45],[21.6,0.4],[22.3,0.2],[24.6,0.06],[28.5,0.03]]
    },
    {
      t: 'turned',
      at: [15.4,-11.3],
      slot: 'trim',
      color: 'ecb842',
      n: 5,
      layers: [[20.9,0.45],[21.6,0.4],[22.3,0.2],[24.6,0.06],[28.5,0.03]]
    },
    { t: 'flag', at: [-0.3,21.4,2], h: 6.5, color: 'cf2a27' },
    {
      near: 1,
      t: 'chimneys',
      at: [[-8,-2,22.6,1.1,0.8],[8.4,-2,22.6,1.1,0.8],[-13,0.4,21.4,1.2,0.8],[13,0.4,21.4,1.2,0.8]],
      color: 'ecb842',
      slot: 'trim',
      from: 18,
      pots: 0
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
