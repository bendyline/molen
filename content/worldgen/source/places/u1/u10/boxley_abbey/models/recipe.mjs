// Boxley Abbey: What stands of Boxley Abbey: two thick rubble stone piers of a gateway overgrown with ivy on either side of the lane, and the long ragstone guest house barn with a steep tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boxley_abbey',
  title: 'Boxley Abbey',
  anchor: [0.52506298,51.30031678],
  heading: 78,
  description: 'What stands of Boxley Abbey: two thick rubble stone piers of a gateway overgrown with ivy on either side of the lane, and the long ragstone guest house barn with a steep tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a9284', trim: 'b4aa94', roof: '8a5e4a', base: '7c7468', glass: '2a2620', door: '6a5a44' },
  mat: { wall: 'stone_drywall', roof: 'tile_flat' },
  masses: [
    { of: { rect: [-24.9,32.8,12.4,12.4,0] }, h: 0.2, hidden: true },
    {
      of: { rect: [-23.4,37,9.2,21,0] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      face: { style: 'slits', bay: 5, w: 0.7, h: 0.4, sillAt: 0.3, surround: 'arch', trim: 'b4aa94' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, over: 0.4, dir: 90, gableColor: '9a9284' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-5.4,0],[-3.6999999999999997,0],[-2.4,0]],
      h: 6.2,
      thick: 1.9,
      ragged: 0.12,
      step: 0.9,
      color: '9a9284'
    },
    { t: 'box', at: [-3.4,0,0.9], size: [1.6,5.2,0.35], color: '4f6a32', deg: 0 },
    { t: 'box', at: [-5.3,0,0.2], size: [0.6,4,2.2], color: '56723a', deg: 0 },
    { t: 'box', at: [-4.2,6,0], size: [1.8,0.5,1.6], color: '5c7640', deg: 10 },
    { t: 'wall', path: [[2.4,0],[4.1,0],[5.4,0]], h: 6.4, thick: 1.9, ragged: 0.12, step: 0.9, color: '9a9284' },
    { t: 'box', at: [5.2,0,0.9], size: [0.7,2.4,0.3], color: '4f6a32', deg: 0 },
    { t: 'box', at: [3.6,6.2,0], size: [1.6,0.4,1.4], color: '6a7a44', deg: -8 },
    { t: 'wall', path: [[-9.5,-0.4],[-6,0]], h: 3.2, thick: 0.9, ragged: 0.25, color: '8c8476' },
    { t: 'wall', path: [[6,0],[9.5,0.6]], h: 2.8, thick: 0.9, ragged: 0.25, color: '8c8476' },
    { t: 'door', mass: 1, edge: 1, u: 0.35, w: 1.7, h: 2.8, head: 'pointed' }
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
