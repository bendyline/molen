// Colchester Castle: The Norman keep of Colchester: a broad low block of mottled stone and brick with a rounded chapel projection, a domed stair turret, low tile roofs and an arched entrance reached by a bridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'colchester_castle',
  title: 'Colchester Castle',
  anchor: [0.9031052,51.890589],
  heading: 359,
  description: 'The Norman keep of Colchester: a broad low block of mottled stone and brick with a rounded chapel projection, a domed stair turret, low tile roofs and an arched entrance reached by a bridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.14,-20.43],[-20.1,-20.58],[-21.17,8.89],[-24.12,8.84],[-24.19,23.21],[-17.37,23.14],[-17.23,26.09],[-13.73,25.97],[-13.69,23.94],[10.48,22.71],[10.6,25.66],[17.43,25.23],[17.3,22.47],[19.7,21.77],[21.57,20.51],[23.25,18.88],[24.03,16.68],[24.25,14.29],[23.74,12.07],[22.49,10.01],[20.67,8.51],[18.48,7.55],[16.27,7.52],[15.05,-17.76],[17.63,-17.89],[17.24,-27.11],[-22.03,-26.7]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: 'ad8f70', trim: 'c4ab8a', roof: 'a4553c', base: '96795c', glass: '34383c', door: '3a2c22' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: 2,
      face: { style: 'romanesque', bay: 5.6, w: 1.3, h: 0.42, surround: 'arch', trim: 'cdb89a' },
      faces: { "9": 'blank', "10": 'blank', "11": 'blank' },
      quoins: '9a5540',
      base: { h: 1.6, out: 0.45 },
      courses: false,
      roof: { type: 'hip', pitch: 13, over: 0.25, color: 'a4553c' }
    },
    {
      of: {
        ring: [[10.6,7.6],[18.5,7.5],[20.7,8.5],[22.5,10],[23.7,12.1],[24.3,14.3],[24,16.7],[23.3,18.9],[21.6,20.5],[19.7,21.8],[17.3,22.5],[17.4,25.3],[10.6,25.8]]
      },
      y: 0.01,
      h: 16,
      floors: 2,
      face: { style: 'romanesque', bay: 5, w: 1.4, h: 0.38, surround: 'arch' },
      quoins: '9a5540',
      base: { h: 1.6, out: 0.45 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 18, over: 0.4 }
    },
    {
      of: { circle: [-19,-23.5,3.3,16,0] },
      y: 0.02,
      h: 18,
      floors: 4,
      face: { style: 'slits', bay: 5 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 2.6, finial: 'ball' }
    },
    {
      of: { rect: [-20.8,16,7,14,1] },
      y: 0.02,
      h: 14.5,
      floors: 2,
      face: { style: 'romanesque', bay: 5, w: 1.1, h: 0.4 },
      quoins: '9a5540',
      base: { h: 1.6, out: 0.45 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [4.2,8.4], h: 0.28, d: 0.08, color: '9a5540' },
    {
      t: 'wall',
      path: [[-24,9.5],[-17.6,9.4],[-17.4,22.8],[-23.9,22.9]],
      closed: true,
      h: [17,15.5,19.5,18],
      thick: 1.1,
      ragged: 0.22,
      step: 1.2
    },
    { t: 'door', mass: 0, edge: 8, u: 0.18, w: 3.2, h: 4.8, y: 1, head: 'round', surround: 'arch' },
    { t: 'relief', mass: 0, edge: 8, u: 0.18, w: 5.2, y: 0.8, h: 6, d: 0.12, color: 'c4ab8a' },
    { t: 'box', at: [-9.3,0.7,29], size: [3.2,0.3,12], color: '8a7a66', slot: 'trim' },
    {
      t: 'rods',
      color: '6d5f4e',
      lines: [
        [[-10.8,2,23.5],[-10.8,2,35],0.09],
        [[-10.8,0,23.6],[-10.8,2,23.6],0.11],
        [[-10.8,0,26.4],[-10.8,2,26.4],0.11],
        [[-10.8,0,29.2],[-10.8,2,29.2],0.11],
        [[-10.8,0,32],[-10.8,2,32],0.11],
        [[-10.8,0,34.8],[-10.8,2,34.8],0.11],
        [[-7.8,2,23.5],[-7.8,2,35],0.09],
        [[-7.8,0,23.6],[-7.8,2,23.6],0.11],
        [[-7.8,0,26.4],[-7.8,2,26.4],0.11],
        [[-7.8,0,29.2],[-7.8,2,29.2],0.11],
        [[-7.8,0,32],[-7.8,2,32],0.11],
        [[-7.8,0,34.8],[-7.8,2,34.8],0.11]
      ]
    },
    { t: 'flag', at: [17,18,17], h: 6, color: 'b8313a' }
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
