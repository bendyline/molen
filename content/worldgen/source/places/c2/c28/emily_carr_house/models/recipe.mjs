// Emily Carr House: The Victorian house in Victoria where Emily Carr was born: butter-yellow wood with a central gabled bay, paired round-headed windows, a porch with balcony, verandas to each side, a dark hip roof and two red brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'emily_carr_house',
  title: 'Emily Carr House',
  anchor: [-123.36969576,48.41374568],
  heading: 23.962,
  description: 'The Victorian house in Victoria where Emily Carr was born: butter-yellow wood with a central gabled bay, paired round-headed windows, a porch with balcony, verandas to each side, a dark hip roof and two red brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.03,5.01],[-7,6.07],[-0.51,6.01],[-0.56,4.94],[9.39,4.87],[9.4,-5.34],[-0.61,-5.44],[-0.6,-5.88],[-8.77,-5.72],[-8.81,4.92]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 8,
  tone: { wall: 'd8bd7c', trim: 'eee7d2', roof: '4c4a49', base: '8c8375', glass: '34404a', door: '3d3631' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 7.3,
      floors: [4,3.4],
      face: { style: 'victorian', bay: 3, w: 1.1 },
      faces: { "8": 'blank' },
      base: { h: 1, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.6 }
    },
    {
      of: { rect: [-9.25,-0.4,1.1,3.8,0] },
      h: 7.3,
      y: 0.02,
      face: 'blank',
      base: { h: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.45, verge: 'board', gableColor: 'd8bd7c' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 3, x: -0.55, y: 4.9, w: 0.8, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 1, edge: 3, x: 0.55, y: 4.9, w: 0.8, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 8, u: 0.13, y: 4.9, w: 0.75, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 8, u: 0.24, y: 4.9, w: 0.75, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 8, u: 0.76, y: 4.9, w: 0.75, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 8, u: 0.87, y: 4.9, w: 0.75, h: 1.8, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 8, u: 0.18, y: 1.5, w: 1.7, h: 2.2, lights: [2,2], surround: 'hood' },
    { t: 'window', mass: 0, edge: 8, u: 0.82, y: 1.5, w: 1.7, h: 2.2, lights: [2,2], surround: 'hood' },
    { t: 'door', mass: 1, edge: 3, w: 1.6, h: 2.6, y: 1 },
    { t: 'box', at: [-10.9,0.9,-0.4], size: [2.2,0.14,3.8], color: 'b8ab8c' },
    { t: 'box', at: [-10.95,4.05,-0.4], size: [2.3,0.32,4], color: 'eee7d2' },
    {
      t: 'rods',
      color: 'eee7d2',
      lines: [
        [[-11.85,0,-2.15],[-11.85,4.05,-2.15],0.1],
        [[-11.85,0,-1.6],[-11.85,4.05,-1.6],0.1],
        [[-11.85,0,0.8],[-11.85,4.05,0.8],0.1],
        [[-11.85,0,1.35],[-11.85,4.05,1.35],0.1],
        [[-10.6,0,-5.4],[-10.6,3.7,-5.4],0.08],
        [[-10.6,0,-3.9],[-10.6,3.7,-3.9],0.08],
        [[-10.6,0,3.1],[-10.6,3.7,3.1],0.08],
        [[-10.6,0,4.7],[-10.6,3.7,4.7],0.08],
        [[-12,5.15,-2.2],[-12,5.15,1.4],0.06],
        [[-10.7,1.85,-5.5],[-10.7,1.85,-2.4],0.06],
        [[-10.7,1.85,1.6],[-10.7,1.85,4.8],0.06]
      ]
    },
    {
      t: 'rods',
      color: 'eee7d2',
      lines: [
        [[-12,4.35,-2.1],[-12,5.15,-2.1],0.06],
        [[-12,4.35,-1.6],[-12,5.15,-1.6],0.06],
        [[-12,4.35,-1.1],[-12,5.15,-1.1],0.06],
        [[-12,4.35,-0.6],[-12,5.15,-0.6],0.06],
        [[-12,4.35,-0.1],[-12,5.15,-0.1],0.06],
        [[-12,4.35,0.4],[-12,5.15,0.4],0.06],
        [[-12,4.35,0.9],[-12,5.15,0.9],0.06],
        [[-12,4.35,1.3],[-12,5.15,1.3],0.06]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '9a9284',
      faces: [
        [[-8.8,4.3,-5.7],[-8.8,4.3,-2.3],[-10.8,3.7,-2.3],[-10.8,3.7,-5.7]],
        [[-8.8,4.3,1.5],[-8.8,4.3,4.9],[-10.8,3.7,4.9],[-10.8,3.7,1.5]]
      ]
    },
    { t: 'steps', mass: 1, edge: 3, w: 2.2, n: 5, h: 1, out: 0.45 },
    { t: 'chimneys', at: [[-4.6,-2.3,11.6,0.7,0.9],[-4.6,1.5,11.6,0.7,0.9]], color: '9a4c3b' },
    { t: 'finial', at: [-9.8,-0.4], y: 8.8, h: 1.1, kind: 'spire', color: '4c4a49' }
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
