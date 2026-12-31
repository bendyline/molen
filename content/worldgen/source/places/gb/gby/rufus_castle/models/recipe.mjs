// Rufus Castle: The ruin of a small five-sided keep of Portland stone on a rock above Church Ope Cove. The west wall stands almost to its full height; the seaward sides are broken down.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rufus_castle',
  title: 'Rufus Castle',
  anchor: [-2.4282759,50.539525],
  heading: -0.22689280275926285,
  description: 'The ruin of a small five-sided keep of Portland stone on a rock above Church Ope Cove. The west wall stands almost to its full height; the seaward sides are broken down.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'dfc597', trim: 'cdb588', roof: '8d8a6a', base: 'b9a273', glass: '3a342a' },
  mat: {
    wall: 'stone_limestone_weathered',
    trim: 'stone_limestone_weathered',
    base: 'stone_limestone_weathered',
    roof: 'gravel'
  },
  masses: [
    {
      of: { ring: [[-5.4,-4.9],[-5.5,4.6],[-0.6,6.9],[5,3],[3.7,-4.8]] },
      y: -4.5,
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8d8a6a' }
    }
  ],
  parts: [
    { t: 'wall', path: [[-5.2,-5.9],[-5.3,5.6]], y: -4.5, h: 14, thick: 2, ragged: 0.07, step: 0.9 },
    { t: 'wall', path: [[-5.2,5.3],[-0.5,7.7]], y: -4.5, h: [13.6,9.4], thick: 2, ragged: 0.12, step: 0.8 },
    { t: 'wall', path: [[-0.7,7.6],[5.6,3.4]], y: -4.5, h: [8.6,6.6], thick: 1.9, ragged: 0.3, step: 1 },
    { t: 'wall', path: [[5.4,3.6],[5.1,1]], y: -4.5, h: [12.4,11], thick: 1.8, ragged: 0.16, step: 0.7 },
    { t: 'wall', path: [[5.1,1],[4.3,-5.4]], y: -4.5, h: [7,8], thick: 1.8, ragged: 0.3, step: 1 },
    { t: 'wall', path: [[4.4,-5.3],[-5.3,-5.6]], y: -4.5, h: [8.4,13.2], thick: 1.9, ragged: 0.2, step: 0.9 },
    { t: 'wall', path: [[-6.1,5.5],[-1,8.2]], y: -4.5, h: [7.6,6.4], thick: 1, ragged: 0.06, step: 1.2, color: 'd3ba8c' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3f3526',
      near: 2,
      at: [[-6.22,2.2,-3.6,0.14,0.26,0.24,0],[-6.22,3.8,-3.48,0.14,0.26,0.24,0],[-6.22,5.6,-3.6,0.14,0.26,0.24,0],[-6.22,7.3,-3.48,0.14,0.26,0.24,0],[-6.22,2.35,-1,0.14,0.26,0.24,0],[-6.22,3.9499999999999997,-0.88,0.14,0.26,0.24,0],[-6.22,5.75,-1,0.14,0.26,0.24,0],[-6.22,7.45,-0.88,0.14,0.26,0.24,0],[-6.22,2.2,1.5,0.14,0.26,0.24,0],[-6.22,3.8,1.62,0.14,0.26,0.24,0],[-6.22,5.6,1.5,0.14,0.26,0.24,0],[-6.22,7.3,1.62,0.14,0.26,0.24,0]]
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
