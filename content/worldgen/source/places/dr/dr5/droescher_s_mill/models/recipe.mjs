// Droescher's Mill: Droescher’s Mill on the Rahway River: a red shingled mill house with a gambrel roof and a rank of small dormers, on a fieldstone basement, with a brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'droescher_s_mill',
  title: 'Droescher\'s Mill',
  anchor: [-74.3017,40.6503],
  heading: -9,
  description: 'Droescher’s Mill on the Rahway River: a red shingled mill house with a gambrel roof and a rank of small dormers, on a fieldstone basement, with a brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '9c4f46', trim: 'e8e4da', roof: '3f4c45', base: '8f8372', glass: '2e373c', door: '3e3a36' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_asphalt', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,24,11,0] },
      h: 2.6,
      slot: 'base',
      face: { style: 'cottage', bay: 5, w: 1, h: 0.45 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,0,23.8,10.8,0] },
      y: 2.6,
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.25, h: 0.55, frame: 'e8e4da', surround: 'flat', trim: '3f4c45' },
      base: false,
      cornice: 'eaves',
      corniceColor: '3f4c45',
      roof: { type: 'gambrel', lower: 1.5, lowerRise: 2.6, upper: 28, over: 0.45, gableColor: '9c4f46', verge: 'board', dir: 0 }
    }
  ],
  parts: [
    { t: 'box', at: [-9,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [-9,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [-9,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-6,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [-6,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [-6,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [-3,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [-3,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [-3,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [0,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [0,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [3,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [3,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [3,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [6,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [6,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [6,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [9,9,4.75], size: [1.5,1.5,1.2], color: '9c4f46', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,10.5,4.7], size: [1.9,0.22,1.6], color: '3f4c45', slot: 'wall', deg: 0 },
    { t: 'box', at: [9,9.3,5.39], size: [0.9,0.95,0.06], deg: 0, slot: 'glass' },
    { t: 'box', at: [11.98,9.25,-2.7], size: [0.12,1.55,1.25], color: 'e8e4da', slot: 'wall', deg: 0 },
    { t: 'box', at: [11.98,9.25,0], size: [0.12,1.55,1.25], color: 'e8e4da', slot: 'wall', deg: 0 },
    { t: 'box', at: [11.98,9.25,2.7], size: [0.12,1.55,1.25], color: 'e8e4da', slot: 'wall', deg: 0 },
    { t: 'box', at: [12.06,9.37,-2.7], size: [0.06,1.3,1], deg: 0, slot: 'glass' },
    { t: 'box', at: [12.06,9.37,0], size: [0.06,1.3,1], deg: 0, slot: 'glass' },
    { t: 'box', at: [12.06,9.37,2.7], size: [0.06,1.3,1], deg: 0, slot: 'glass' },
    { t: 'box', at: [12,12,0], size: [0.1,0.9,0.7], color: 'e8e4da', slot: 'wall', deg: 0 },
    { t: 'chimneys', at: [[-6,-2,15.6,1.2,1.2]] }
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
