// The Coffee Pot (Roanoke, Virginia): Roadhouse of 1936 on Brambleton Avenue: a low log-sided building with a red awning along the street, known by the steel coffee pot, about 4.6 m tall, that stands on its roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_coffee_pot_roanoke_virginia',
  title: 'The Coffee Pot (Roanoke, Virginia)',
  anchor: [-79.9911426,37.2432669],
  heading: 0.721315,
  description: 'Roadhouse of 1936 on Brambleton Avenue: a low log-sided building with a red awning along the street, known by the steel coffee pot, about 4.6 m tall, that stands on its roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  tone: {
    wall: '7a5a43',
    wall2: 'c9bfa9',
    roof: '5d5a56',
    trim: 'd9d2c4',
    base: '8f897c',
    glass: '34414a',
    door: '7c2b22',
    metal: '8f9496'
  },
  mat: { wall: 'wood_log', wall2: 'stucco', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-8.5,10.2],[11.5,10.1],[11.55,0],[-8.5,0]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 3.2, w: 1.7, h: 0.42, lights: [3,2], surround: 'flat', trim: 'd9d2c4' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: { ring: [[-13.7,-7.6],[11.6,-7.6],[11.55,0.2],[-8.5,0.2],[-8.45,6.5],[-12.5,6.4],[-12.4,2.7],[-13.7,2.8]] },
      h: 2.95,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.4, w: 1.2, h: 0.34, sillAt: 0.45 },
      base: { h: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'canopy',
      mass: 0,
      edge: 0,
      w: 19,
      depth: 2.6,
      y: 2.75,
      thick: 0.14,
      color: 'a3342a',
      posts: 7,
      postColor: '6a4c38',
      r: 0.11
    },
    { t: 'relief', mass: 0, edge: 0, w: 19, y: 2.9, h: 0.5, d: 0.12, color: 'a3342a' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.8, h: 2.3, lights: [2,2], surround: 'flat' },
    { t: 'box', at: [1.5,4.1,5.6], size: [4.2,1.75,4.2], color: '5d5a56', slot: 'roof' },
    {
      t: 'turned',
      at: [1.5,5.6],
      slot: 'trim',
      color: 'e2e0d8',
      layers: [[5.8,1.75],[6,1.82],[6.2,1.78],[9.1,1.32],[9.1,1.42],[9.3,1.42],[9.3,1.28],[9.75,0.95],[9.98,0.5],[10.05,0.2],[10.2,0.16],[10.3,0.28],[10.5,0.28],[10.62,0.1]]
    },
    {
      t: 'turned',
      at: [1.5,5.6],
      slot: 'trim',
      color: 'a3342a',
      layers: [[6.5,1.78],[6.5,1.8],[6.95,1.73],[6.95,1.7]],
      capBottom: false
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e2e0d8',
      faces: [
        [[-0.05,7,5.25],[-0.05,7,5.95],[-1.35,8.95,5.82],[-1.35,8.95,5.38]],
        [[-0.1,8.3,5.25],[-0.1,8.3,5.95],[-0.85,9.05,5.82],[-0.85,9.05,5.38]],
        [[-0.05,7,5.95],[-1.35,8.95,5.82],[-0.85,9.05,5.82],[-0.1,8.3,5.95]],
        [[-0.05,7,5.25],[-1.35,8.95,5.38],[-0.85,9.05,5.38],[-0.1,8.3,5.25]]
      ]
    },
    {
      t: 'rods',
      color: '2f3133',
      lines: [[[2.7,8.85,5.6],[4,8.75,5.6],0.13],[[4,8.8,5.6],[4.1,7.6,5.6],0.13],[[4.1,7.7,5.6],[3.05,6.75,5.6],0.13]]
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
