// Lázaro Galdiano Museum: The Lazaro Galdiano Museum in Madrid: an early twentieth century palace in Renaissance revival style, salmon-red brick with cream stone quoins, window surrounds and a deep cornice under a tiled roof, behind a red garden wall with stone piers and an iron gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lazaro_galdiano_museum',
  title: 'Lázaro Galdiano Museum',
  anchor: [-3.68574901,40.43692756],
  heading: 2.045,
  description: 'The Lazaro Galdiano Museum in Madrid: an early twentieth century palace in Renaissance revival style, salmon-red brick with cream stone quoins, window surrounds and a deep cornice under a tiled roof, behind a red garden wall with stone piers and an iron gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.38,-2.93],[-15.75,12.09],[12.01,12.69],[12.01,6.1],[20.65,6.24],[21,-3.09],[12.35,-3.24],[12.34,-10.07],[-11.1,-10.59],[-11.16,-12.18],[-20.49,-12.31],[-20.61,-2.98]]
    }
  ],
  parts: []
};

const design = {
  front: 10,
  ground: false,
  tone: { wall: 'c27a5c', trim: 'e0d2b0', roof: 'a85a42', base: 'cdbf9e', glass: '353e46', door: '2e2a26' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15.4,
      floors: [5.4,5.4,4.6],
      face: {
        style: 'palazzo',
        bay: 3,
        w: 1.3,
        h: 0.6,
        sillAt: 0.2,
        surround: 'pediment',
        trim: 'e0d2b0',
        frame: 'f0ece0',
        lights: [2,3],
        rows: { "0": { surround: 'flat', head: 'round' }, "2": { style: 'arched', bay: 3, w: 1.2, h: 0.66, surround: 'arch' } }
      },
      base: { h: 2.2, out: 0.2 },
      courses: [1,2],
      quoins: 'e0d2b0',
      cornice: 'classical',
      corniceScale: 1.6,
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.5, top: 18 }
    },
    {
      of: { rect: [-13.6,-7,9,9,0] },
      h: 18.4,
      floors: [5.4,5.4,4.6,3],
      face: {
        style: 'palazzo',
        bay: 3,
        w: 1.3,
        h: 0.6,
        sillAt: 0.2,
        surround: 'pediment',
        trim: 'e0d2b0',
        frame: 'f0ece0',
        lights: [2,3],
        rows: { "3": { style: 'arched', bay: 1.6, w: 0.9, h: 0.7 } }
      },
      base: { h: 2.2 },
      courses: [1,2,3],
      quoins: 'e0d2b0',
      cornice: 'classical',
      corniceScale: 1.4,
      roof: { type: 'hip', pitch: 24, over: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,1], kind: 'stone', y: 15.4, d: -0.1 },
    { t: 'wall', path: [[-21.9,-12],[-21.9,0]], thick: 0.4, h: 2.6 },
    { t: 'wall', path: [[-21.9,4],[-21.9,15],[10,15.4]], thick: 0.4, h: 2.6 },
    { t: 'box', at: [-21.9,1.7,-12], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,-8], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,-4], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,0], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,4], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,8], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,12], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,1.7,15], size: [0.7,3.4,0.7], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,4,0], size: [1,1.4,1], color: 'e0d2b0', deg: 0 },
    { t: 'box', at: [-21.9,4,4], size: [1,1.4,1], color: 'e0d2b0', deg: 0 },
    {
      t: 'rods',
      color: '22241f',
      lines: [
        [[-21.9,0,0.6],[-21.9,3,0.6],0.035],
        [[-21.9,0,0.83],[-21.9,3,0.83],0.035],
        [[-21.9,0,1.06],[-21.9,3,1.06],0.035],
        [[-21.9,0,1.29],[-21.9,3,1.29],0.035],
        [[-21.9,0,1.52],[-21.9,3,1.52],0.035],
        [[-21.9,0,1.75],[-21.9,3,1.75],0.035],
        [[-21.9,0,1.98],[-21.9,3,1.98],0.035],
        [[-21.9,0,2.21],[-21.9,3,2.21],0.035],
        [[-21.9,0,2.44],[-21.9,3,2.44],0.035],
        [[-21.9,0,2.6700000000000004],[-21.9,3,2.6700000000000004],0.035],
        [[-21.9,0,2.9000000000000004],[-21.9,3,2.9000000000000004],0.035],
        [[-21.9,0,3.1300000000000003],[-21.9,3,3.1300000000000003],0.035],
        [[-21.9,0,3.3600000000000003],[-21.9,3,3.3600000000000003],0.035],
        [[-21.9,2.9,0.4],[-21.9,2.9,3.6],0.06]
      ]
    },
    { t: 'portico', mass: 0, edge: 10, w: 6, depth: 2, h: 5, n: 4, r: 0.32, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 10, w: 1.9, h: 3.6, head: 'round' }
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
