// Red Lodge Museum: The Red Lodge in Bristol: a tall, nearly square Elizabethan lodge of pinkish rubble stone with tan quoins, three round-arched windows to the garden, three large mullioned windows above them, a rendered side wall of sash windows and a low red tile hip roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'red_lodge_museum_bristol',
  title: 'Red Lodge Museum',
  anchor: [-2.59956646,51.45545583],
  heading: -38.66,
  description: 'The Red Lodge in Bristol: a tall, nearly square Elizabethan lodge of pinkish rubble stone with tan quoins, three round-arched windows to the garden, three large mullioned windows above them, a rendered side wall of sash windows and a low red tile hip roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 4,
  front: 5,
  tone: { wall: 'a98a7c', trim: 'c6b08a', roof: '96584a', base: '82685e', glass: '33424a', door: '4a3024' },
  mat: { wall: 'stone_drywall', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0.6,0.1,17.8,17.4,0] },
      h: 12.8,
      floors: [4.6,5,3.2],
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.55, lights: [3,4], frame: 'ece7da', surround: 'flat' },
      faces: {
        "0": {
          style: 'arched',
          n: 3,
          w: 2.3,
          h: 0.7,
          sillAt: 0.2,
          lights: [4,3],
          surround: 'arch',
          frame: 'ece7da',
          rows: {
            "1": { style: 'tudor', n: 3, w: 2.8, h: 0.62, lights: [4,3], head: 'flat', surround: 'flat', frame: 'ece7da' },
            "2": { style: 'georgian', n: 3, w: 1.1, h: 0.6, lights: [2,3], frame: 'ece7da' }
          }
        }
      },
      base: { h: 0.7, out: 0.12 },
      quoins: 'c6b08a',
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e4ded0',
      roof: { type: 'hip', pitch: 27, over: 0.5 }
    },
    {
      of: { rect: [-8.55,-0.4,0.8,16.4,0] },
      y: 0.02,
      h: 12.7,
      floors: [4.6,5,3.2],
      color: '9d8d74',
      slot: 'wall2',
      face: 'blank',
      faces: { "3": { style: 'georgian', bay: 3.2, w: 1.2, h: 0.56, lights: [3,4], frame: 'ece7da' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [0.6,0.8,10.1], size: [5.2,1.6,2.6], color: '82685e' },
    { t: 'box', at: [0.6,0.65,11.42], size: [1.4,1.3,0.08], color: '241c18' },
    { t: 'steps', mass: 0, edge: 0, u: 0.25, n: 6, w: 2.2, h: 1.5, out: 2.6 },
    { t: 'door', mass: 0, edge: 0, u: 0.5, y: 1.6, w: 1.2, h: 2.4 },
    { t: 'chimneys', at: [[-3,-6,17.6,1.4,1],[6,-2,17.4,1,1.6],[-4,6,17,1,1]], pots: true, color: '8d6e60' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
