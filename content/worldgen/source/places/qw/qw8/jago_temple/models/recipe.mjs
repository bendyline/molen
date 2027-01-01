// Jago Temple: Candi Jago: a 13th century temple of dark andesite in three stepped terraces that sit further back one above the other, carved with bands of relief, with twin stairs on the west front and the broken walls and tall doorway of the shrine on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jago_temple',
  title: 'Jago Temple',
  anchor: [112.76412212,-8.0057644],
  heading: 18.43494882,
  description: 'Candi Jago: a 13th century temple of dark andesite in three stepped terraces that sit further back one above the other, carved with bands of relief, with twin stairs on the west front and the broken walls and tall doorway of the shrine on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7e7a70', trim: '938d80', roof: '615e56', base: '615e56', glass: '23211e', door: '23211e' },
  mat: { wall: 'stone_drywall', roof: 'stone_granite', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-11.4,-1.8],[-11,4.1],[-3.8,7.4],[12.1,7.2],[11.7,-6.8],[-3.4,-5.8]] },
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.35, color: '615e56' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.6,0.2,14,11,0] },
      y: 2.6,
      h: 2.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.6,0.2,9.6,8.4,0] },
      y: 4.9,
      h: 2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1,2.25], h: 0.28, out: 0.28, color: '938d80' },
    { t: 'bands', mass: 0, ys: [1.45], h: 0.62, out: 0.08, color: '8a8578' },
    { t: 'bands', mass: 1, ys: [0.25,1.85], h: 0.3, out: 0.26, color: '938d80' },
    { t: 'bands', mass: 1, ys: [0.75], h: 0.85, out: 0.08, color: '8a8578' },
    { t: 'bands', mass: 2, ys: [0.2,1.6], h: 0.3, out: 0.24, color: '938d80' },
    { t: 'wall', path: [[4.2,-3],[9.4,-3]], h: [2.2,3.6], y: 6.9, thick: 0.9, color: '7e7a70', ragged: 0.35, step: 0.8 },
    {
      t: 'wall',
      path: [[9.4,3.4],[4.2,3.4]],
      h: [3.2,1.8],
      y: 6.9,
      thick: 0.9,
      color: '7e7a70',
      ragged: 0.35,
      step: 0.8
    },
    { t: 'box', at: [9.3,6.9,-1.55], size: [1.2,4.6,1.1], color: '7e7a70' },
    { t: 'box', at: [9.3,6.9,1.95], size: [1.2,4.3,1.1], color: '7e7a70' },
    { t: 'box', at: [9.3,10.3,0.2], size: [1.3,0.8,4.8], color: '938d80' },
    { t: 'box', at: [9.3,11.1,-1.1], size: [1,0.9,1.6], color: '7e7a70' },
    { t: 'box', at: [9.3,11.1,1.1], size: [0.9,0.5,1.1], color: '7e7a70' },
    { t: 'steps', at: [-12.9,-0.8], deg: 90, w: 1.5, h: 2.6, n: 7, out: 0.2 },
    { t: 'steps', at: [-12.9,3.2], deg: 90, w: 1.5, h: 2.6, n: 7, out: 0.2 },
    { t: 'steps', at: [-4.7,0.2], deg: 90, w: 2, h: 2.3, n: 6, out: 0.15, y: 2.6 },
    { t: 'steps', at: [-0.3,0.2], deg: 90, w: 1.8, h: 2, n: 5, out: 0.1, y: 4.9 },
    { t: 'box', at: [-13.4,0,-2.6], size: [1,1.1,1.1], color: '7e7a70', near: 1 },
    { t: 'box', at: [-13.4,0,5], size: [1,1.1,1.1], color: '7e7a70', near: 1 }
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
