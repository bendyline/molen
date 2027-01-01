// Tallahassee Museum: The museum entrance pavilion: a light metal hip roof over an open front porch on square khaki posts, a gabled entry, grey-green walls and red double doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tallahassee_museum',
  title: 'Tallahassee Museum',
  anchor: [-84.34515208,30.41000672],
  heading: -30.964,
  description: 'The museum entrance pavilion: a light metal hip roof over an open front porch on square khaki posts, a gabled entry, grey-green walls and red double doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6d7066', trim: 'b5ab90', roof: 'b9bcbc', base: '8a8478', door: '8e2a22', glass: '2a3034' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-0.1,-1.3,10.8,6.2,0] },
      h: 3.1,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.4, h: 0.45, sillAt: 0.35, frame: 'b5ab90' },
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0.1,11.4,9.2,0] },
      y: 3.1,
      h: 0.45,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.6 }
    },
    {
      of: { rect: [0,3.6,6.4,3,0] },
      y: 3.12,
      h: 0.5,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.55 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 2.5, color: '8e2a22', lights: 2 },
    { t: 'box', at: [-5.4,0,4.4], size: [0.36,3.15,0.36], color: 'b5ab90', deg: 0 },
    { t: 'box', at: [-2.2,0,4.4], size: [0.36,3.15,0.36], color: 'b5ab90', deg: 0 },
    { t: 'box', at: [2.2,0,4.4], size: [0.36,3.15,0.36], color: 'b5ab90', deg: 0 },
    { t: 'box', at: [5.4,0,4.4], size: [0.36,3.15,0.36], color: 'b5ab90', deg: 0 },
    { t: 'box', at: [0,3.35,5.45], size: [2.2,1.1,0.12], color: 'e4e6e4', deg: 0 },
    { t: 'box', at: [-0.6,3.6,5.53], size: [0.6,0.6,0.06], color: '2f6f9a', deg: 0 }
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
