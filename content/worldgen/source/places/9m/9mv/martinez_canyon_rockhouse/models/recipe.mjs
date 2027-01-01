// Martinez Canyon Rockhouse: A one-room miner's house of local rock in the desert canyon, with a low tin roof, a plank door, small windows and a rock chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'martinez_canyon_rockhouse',
  title: 'Martinez Canyon Rockhouse',
  anchor: [-116.3262905,33.5055877],
  heading: 0.066853,
  description: 'A one-room miner\'s house of local rock in the desert canyon, with a low tin roof, a plank door, small windows and a rock chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 2.5,
  tone: { wall: 'a88b72', wall2: '9c7f67', trim: '7a5f47', roof: '8f8577', base: '97795f', glass: '3a3f40', door: '7d6148' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    trim: 'wood_plain',
    roof: 'metal_corrugated',
    base: 'stone_drywall',
    door: 'wood_vertical'
  },
  masses: [
    {
      of: { rect: [0.05,0.9,7.85,4.35,2] },
      h: 2.45,
      floors: 1,
      face: { style: 'cottage', bay: 2.5, w: 0.8, h: 0.38, lights: [2,2], surround: 'lintel' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 19, over: 0.35 }
    },
    {
      of: { rect: [-2.65,-2.3,2.45,2.3,2] },
      h: 2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.4, w: 0.6, h: 0.3 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 9, over: 0.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 0.95, h: 1.95, surround: 'lintel' },
    { t: 'chimneys', at: [[4.15,0.85,4.3,0.95,1.1,2]], pots: 0, color: '977a62' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
