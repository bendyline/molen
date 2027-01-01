// Gifu City Museum of History: A pale grey stone museum with a curved entrance front: a tall glazed recess above a dark flat canopy, stacked ledges and a recessed top storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gifu_city_museum_of_history',
  title: 'Gifu City Museum of History',
  anchor: [136.77279167,35.43334584],
  heading: -77.593,
  description: 'A pale grey stone museum with a curved entrance front: a tall glazed recess above a dark flat canopy, stacked ledges and a recessed top storey.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[31.13,-19.22],[-30.96,-19.5],[-30.97,-2.56],[-19.99,-2.48],[-20.09,19.71],[30.78,19.97]]}],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd3d1c9', trim: 'e2e0d8', roof: '7a7c7c', base: '9a978e', glass: '37464c', door: '232a2e', metal: '4a4440' },
  mat: { wall: 'stone_granite', roof: 'membrane', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 18,
      floors: 1,
      face: 'blank',
      base: { h: 1.2 },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-17,-19],[-17,-21],[-11,-23.4],[-4,-24.6],[4,-24.6],[11,-23.4],[17,-21],[17,-19]] },
      h: 19.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.2 },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [5,0,42,30,0] },
      y: 18,
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.45 },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [5.5,11.5], h: 0.12, d: 0.05, color: 'bdbab0' },
    { t: 'box', at: [0,4.9,-24.82], size: [9.5,10.4,0.14], color: '37464c', slot: 'glass' },
    { t: 'box', at: [-4.85,4.9,-25], size: [0.5,10.8,0.7], color: 'e2e0d8' },
    { t: 'box', at: [4.85,4.9,-25], size: [0.5,10.8,0.7], color: 'e2e0d8' },
    { t: 'box', at: [0,8.6,-25.05], size: [10.6,0.45,0.7], color: 'e2e0d8' },
    { t: 'box', at: [0,12.2,-25.05], size: [10.6,0.45,0.7], color: 'e2e0d8' },
    { t: 'box', at: [0,15.5,-25.05], size: [10.6,0.45,0.7], color: 'e2e0d8' },
    { t: 'box', at: [0,19,-25], size: [13,0.5,1], color: 'e2e0d8' },
    { t: 'box', at: [0,4.1,-27.6], size: [14,0.55,7], color: '4a4440' },
    { t: 'box', at: [-6,0,-30.2], size: [0.4,4.1,0.4], color: '4a4440' },
    { t: 'box', at: [6,0,-30.2], size: [0.4,4.1,0.4], color: '4a4440' },
    { t: 'box', at: [0,0.1,-24.8], size: [10,3.8,0.12], color: '232a2e', slot: 'glass' },
    { t: 'box', at: [2.6,7,-25.5], size: [1.5,11,0.1], color: '2a2c34' },
    { t: 'box', at: [2.6,11.5,-25.6], size: [0.9,4.5,0.05], color: 'b8403a', near: 2 },
    { t: 'box', at: [-26,13.6,-19.45], size: [2.6,0.7,0.1], color: '37464c', near: 1 },
    { t: 'box', at: [-21,13.6,-19.45], size: [2.6,0.7,0.1], color: '37464c', near: 1 },
    { t: 'box', at: [21,13.6,-19.45], size: [2.6,0.7,0.1], color: '37464c', near: 1 },
    { t: 'box', at: [26,13.6,-19.45], size: [2.6,0.7,0.1], color: '37464c', near: 1 }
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
