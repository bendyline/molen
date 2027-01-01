// Interorthodox Centre of the Church of Greece: Interorthodox Centre on Mount Penteli: a long white three-storey block with a dark red arcaded ground floor, a red band, brown shutters, a wooden balcony and a tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'interorthodox_centre_of_the_church_of_greece',
  title: 'Interorthodox Centre of the Church of Greece',
  anchor: [23.86745974,38.05233954],
  heading: 27.55281158,
  description: 'Interorthodox Centre on Mount Penteli: a long white three-storey block with a dark red arcaded ground floor, a red band, brown shutters, a wooden balcony and a tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-8.28,-26.07],[-8.22,7.58],[-5.95,17.54],[-5.91,26.27],[8.09,26.13],[8.12,-26.13]]}],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'e6e3da', wall2: '8d3438', trim: 'ebe8e0', roof: '945a48', base: '8f897d', glass: '333c44', door: '4a2b22' },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      grow: -0.45,
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      color: '8d3438',
      face: { style: 'arched', bay: 3.45, w: 1.2, h: 0.62, sillAt: 0.14, surround: 'none', frame: '2c2624' },
      cornice: 'band',
      corniceColor: '8d3438',
      base: { h: 0.4 },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 4.6,
      h: 6.8,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.45,
        w: 1.05,
        h: 0.56,
        frame: '5a3a2a',
        surround: 'none',
        shutters: { color: '8a6238', kind: 'louvre', w: 0.5 },
        rows: {
          "0": {
            style: 'arched',
            head: 'round',
            bay: 3.45,
            w: 1.7,
            h: 0.68,
            surround: 'arch',
            trim: '8d3438',
            shutters: false,
            frame: 'e6e3da'
          }
        }
      },
      cornice: 'eaves',
      corniceColor: '8d3438',
      roof: { type: 'hip', pitch: 20, over: 0.7 }
    },
    { of: 'plan', h: 4.6, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 2,
      edges: [4,0],
      depth: 0,
      thick: 0.28,
      h: 4.55,
      bay: 3.45,
      w: 2.65,
      open: 3.75,
      head: 'round',
      color: 'e6e3da',
      roof: 0
    },
    { t: 'bands', mass: 1, ys: [0], h: 0.28, out: 0.1, color: '8d3438' },
    { t: 'box', at: [9,7.7,-2], size: [1.7,0.26,8.4], deg: 0, color: 'd9d5cc' },
    { t: 'box', at: [9.02,7.62,-2], size: [1.76,0.1,8.5], deg: 0, color: '8d3438' },
    {
      t: 'rods',
      lines: [
        [[9.75,7.9,-6.2],[9.75,11.1,-6.2],0.08],
        [[9.75,7.9,-3.4],[9.75,11.1,-3.4],0.08],
        [[9.75,7.9,-0.6],[9.75,11.1,-0.6],0.08],
        [[9.75,7.9,2.2],[9.75,11.1,2.2],0.08],
        [[9.78,8.95,-6.2],[9.78,8.95,2.2],0.06],
        [[9.78,7.95,-6.2],[9.78,8.95,-6.2],0.022],
        [[9.78,7.95,-5.95],[9.78,8.95,-5.95],0.022],
        [[9.78,7.95,-5.71],[9.78,8.95,-5.71],0.022],
        [[9.78,7.95,-5.46],[9.78,8.95,-5.46],0.022],
        [[9.78,7.95,-5.21],[9.78,8.95,-5.21],0.022],
        [[9.78,7.95,-4.96],[9.78,8.95,-4.96],0.022],
        [[9.78,7.95,-4.72],[9.78,8.95,-4.72],0.022],
        [[9.78,7.95,-4.47],[9.78,8.95,-4.47],0.022],
        [[9.78,7.95,-4.22],[9.78,8.95,-4.22],0.022],
        [[9.78,7.95,-3.98],[9.78,8.95,-3.98],0.022],
        [[9.78,7.95,-3.73],[9.78,8.95,-3.73],0.022],
        [[9.78,7.95,-3.48],[9.78,8.95,-3.48],0.022],
        [[9.78,7.95,-3.24],[9.78,8.95,-3.24],0.022],
        [[9.78,7.95,-2.99],[9.78,8.95,-2.99],0.022],
        [[9.78,7.95,-2.74],[9.78,8.95,-2.74],0.022],
        [[9.78,7.95,-2.5],[9.78,8.95,-2.5],0.022],
        [[9.78,7.95,-2.25],[9.78,8.95,-2.25],0.022],
        [[9.78,7.95,-2],[9.78,8.95,-2],0.022],
        [[9.78,7.95,-1.75],[9.78,8.95,-1.75],0.022],
        [[9.78,7.95,-1.51],[9.78,8.95,-1.51],0.022],
        [[9.78,7.95,-1.26],[9.78,8.95,-1.26],0.022],
        [[9.78,7.95,-1.01],[9.78,8.95,-1.01],0.022],
        [[9.78,7.95,-0.77],[9.78,8.95,-0.77],0.022],
        [[9.78,7.95,-0.52],[9.78,8.95,-0.52],0.022],
        [[9.78,7.95,-0.27],[9.78,8.95,-0.27],0.022],
        [[9.78,7.95,-0.03],[9.78,8.95,-0.03],0.022],
        [[9.78,7.95,0.22],[9.78,8.95,0.22],0.022],
        [[9.78,7.95,0.47],[9.78,8.95,0.47],0.022],
        [[9.78,7.95,0.72],[9.78,8.95,0.72],0.022],
        [[9.78,7.95,0.96],[9.78,8.95,0.96],0.022],
        [[9.78,7.95,1.21],[9.78,8.95,1.21],0.022],
        [[9.78,7.95,1.46],[9.78,8.95,1.46],0.022],
        [[9.78,7.95,1.7],[9.78,8.95,1.7],0.022],
        [[9.78,7.95,1.95],[9.78,8.95,1.95],0.022],
        [[9.78,7.95,2.2],[9.78,8.95,2.2],0.022]
      ],
      color: '3b2a22',
      near: 1
    },
    { t: 'canopy', mass: 1, edge: 4, w: 8.6, depth: 1.8, y: 6.45, thick: 0.22, color: '945a48' },
    { t: 'steps', mass: 0, edge: 4, x: 30, n: 7, w: 3.2, h: 1.2, out: 1.2 },
    { t: 'box', at: [8.55,2.5,-14], size: [0.3,0.5,0.3], deg: 0, color: '26231f', near: 2 },
    { t: 'box', at: [8.55,2.5,-7], size: [0.3,0.5,0.3], deg: 0, color: '26231f', near: 2 },
    { t: 'box', at: [8.55,2.5,9], size: [0.3,0.5,0.3], deg: 0, color: '26231f', near: 2 },
    { t: 'box', at: [8.55,2.5,16], size: [0.3,0.5,0.3], deg: 0, color: '26231f', near: 2 }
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
