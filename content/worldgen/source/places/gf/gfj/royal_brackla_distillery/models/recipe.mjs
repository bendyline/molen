// Royal Brackla distillery: Speyside-style Highland distillery behind its pond: a white still house with a tall glazed wall, a taller white gabled block, slate roofs, stone ranges and a tall white chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_brackla_distillery',
  title: 'Royal Brackla distillery',
  anchor: [-3.905505,57.5399251],
  heading: -77.905,
  description: 'Speyside-style Highland distillery behind its pond: a white still house with a tall glazed wall, a taller white gabled block, slate roofs, stone ranges and a tall white chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e9e8e2', wall2: '8d7b68', roof: '555c66', trim: 'eceae4', base: '6c655b', glass: '35424a', door: '7a2f28' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-31.5,-15.5,13,19,0] },
      h: 9,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 1.6 },
      faces: { "3": 'blank' },
      roof: { type: 'gable', pitch: 20, dir: 90, over: 0.3 },
      cornice: 'eaves'
    },
    {
      of: { rect: [-32.25,0,16.5,12,0] },
      h: 13,
      floors: 3,
      face: { style: 'cottage', bay: 3.6, w: 1.2 },
      y: 0.02,
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.25 },
      cornice: 'none'
    },
    {
      of: { rect: [-27.5,15,11,18,0] },
      h: 6.5,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1.1 },
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.3 },
      cornice: 'eaves'
    },
    {
      of: { rect: [8,-2.5,64,17,0] },
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4, w: 1.2 },
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.35 },
      cornice: 'eaves'
    },
    {
      of: { rect: [10,12.5,60,13,0] },
      h: 5.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 4.5, w: 1.4 },
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35 },
      cornice: 'eaves'
    },
    {
      of: { rect: [-25,-15,10,8,0] },
      h: 7,
      floors: 2,
      face: { style: 'cottage', bay: 3.6 },
      roof: { type: 'gable', pitch: 30, dir: 0 },
      cornice: 'eaves'
    }
  ],
  parts: [
    { t: 'box', at: [-38.12,2.6,-15.5], size: [0.1,4.6,15], slot: 'trim', color: '35424a' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e9e8e2',
      near: 1,
      at: [[-38.22,2.6,-22,0.08,4.6,0.18,0],[-38.22,2.6,-19.5,0.08,4.6,0.18,0],[-38.22,2.6,-17,0.08,4.6,0.18,0],[-38.22,2.6,-14.5,0.08,4.6,0.18,0],[-38.22,2.6,-12,0.08,4.6,0.18,0],[-38.22,2.6,-9.5,0.08,4.6,0.18,0],[-38.23,4.1,-15.5,0.07,0.18,15,0],[-38.23,5.6,-15.5,0.07,0.18,15,0]]
    },
    { t: 'door', mass: 1, edge: 3, w: 3, h: 3, color: '7a2f28' },
    {
      t: 'turned',
      at: [-35,-32],
      n: 12,
      slot: 'trim',
      color: 'e4e2dc',
      layers: [[0,1.15],[24,0.8],[24,0.95],[24.6,0.95]]
    },
    { t: 'turned', at: [-35,-32], n: 12, slot: 'trim', color: '3d3d40', layers: [[24.6,0.85],[27,0.75]] }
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
