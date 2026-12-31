// The Outsiders House Museum: The Outsiders House in Tulsa: a small white clapboard bungalow with a low front gable over a deep porch, tapered white posts on brick piers, brackets under the eaves and a second gable behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_outsiders_house_museum',
  title: 'The Outsiders House Museum',
  anchor: [-95.97031894,36.16547898],
  heading: 0,
  description: 'The Outsiders House in Tulsa: a small white clapboard bungalow with a low front gable over a deep porch, tapered white posts on brick piers, brackets under the eaves and a second gable behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e6e2d6', trim: 'f2efe6', roof: '8a8880', base: 'a0604a', glass: '3a423e', door: '96683e', wall2: 'a0604a' },
  mat: { wall: 'wood_painted_lap', wall2: 'brick', roof: 'shingle_asphalt', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [1.5499999999999998,0.20000000000000018,15.9,9.6,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1.4, h: 0.56, lights: [1,2], surround: 'flat', trim: 'e6e2d6', frame: '6a6458' },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, verge: 'board', gableColor: 'e6e2d6' }
    },
    {
      of: { rect: [-8.100000000000001,-0.30000000000000027,3.4000000000000004,8.2,0] },
      y: 2.9,
      h: 0.8,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, verge: 'board', gableColor: 'e6e2d6' }
    },
    {
      of: { rect: [-8.100000000000001,-0.30000000000000027,3.4000000000000004,8.2,0] },
      h: 0.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'box', at: [-9.4,0.6,-4], size: [0.7,1.3,0.7], slot: 'wall2' },
    { t: 'box', at: [-9.4,1.9,-4], size: [0.42,1.1,0.42], slot: 'trim' },
    { t: 'box', at: [-9.4,0.6,3.4], size: [0.7,1.3,0.7], slot: 'wall2' },
    { t: 'box', at: [-9.4,1.9,3.4], size: [0.42,1.1,0.42], slot: 'trim' },
    { t: 'box', at: [-9.5,0.6,-1.9], size: [0.3,0.75,3.5], slot: 'wall2' },
    { t: 'door', mass: 0, edge: 3, u: 0.74, w: 1, h: 2.2, y: 0.6 },
    { t: 'box', at: [-6.46,1.45,-2.406], size: [0.08,1.4,0.66], slot: 'glass', color: '2f3632' },
    { t: 'box', at: [-6.46,1.45,-1.6], size: [0.08,1.4,0.66], slot: 'glass', color: '2f3632' },
    { t: 'box', at: [-6.46,1.45,-0.794], size: [0.08,1.4,0.66], slot: 'glass', color: '2f3632' },
    { t: 'steps', mass: 2, edge: 3, x: 1.9, n: 3, w: 1.6, h: 0.6, out: 0.9 },
    { t: 'box', at: [-10.12,3.85,-0.3], size: [0.12,0.8,1.5], slot: 'trim' },
    { t: 'chimneys', at: [[3,-1,6.6,0.7,0.7]], color: '8c5844' }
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
