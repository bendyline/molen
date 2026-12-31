// Lesya Ukrainka Museum: The Lesya Ukrainka Museum in Yalta: a yellow gingerbread villa with carved wooden balconies on two levels, wide bracketed eaves and gabled roofs, on a stone plinth.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lesya_ukrainka_museum',
  title: 'Lesya Ukrainka Museum',
  anchor: [34.16184874,44.4919696],
  heading: 71.565,
  description: 'The Lesya Ukrainka Museum in Yalta: a yellow gingerbread villa with carved wooden balconies on two levels, wide bracketed eaves and gabled roofs, on a stone plinth.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.34,10.87],[-4.13,7.24],[10.01,10.6],[16.07,-7.59],[6.64,-10.29],[4.49,-7.85],[1.26,-8.93],[-1.57,-3.14],[-5.07,-3.41],[-3.59,-12.57],[-16.39,-12.57],[-11.81,12.75]]
    }
  ],
  parts: []
};

const design = {
  front: 2,
  tone: { wall: 'd6a648', trim: 'efd9a0', roof: '6b5a48', base: '98948a', glass: '35404a', door: '6a4a2c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: [3.6,3.4,3.4],
      face: {
        style: 'victorian',
        bay: 2.8,
        w: 1.15,
        h: 0.62,
        head: 'round',
        surround: 'arch',
        trim: 'f0e2bc',
        frame: '6a4a2c',
        rows: { "0": { slot: 'base' } }
      },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'eaves',
      corniceColor: '7a5630',
      corniceScale: 1.6,
      roof: { type: 'hip', pitch: 26, over: 1, top: 3 }
    }
  ],
  parts: [
    { t: 'balcony', edge: 2, u: 0.5, w: 9, depth: 1.5, y: 3.6, color: 'efd9a0' },
    { t: 'balcony', edge: 2, u: 0.5, w: 9, depth: 1.5, y: 7, color: 'efd9a0' },
    { t: 'gable', edge: 2, u: 0.5, w: 6.3, h: 1.2, rise: 2.6, out: 0.7, window: true },
    { t: 'balcony', edge: 3, u: 0.5, w: 7, depth: 1.5, y: 3.6, color: 'efd9a0' },
    { t: 'balcony', edge: 3, u: 0.5, w: 7, depth: 1.5, y: 7, color: 'efd9a0' },
    { t: 'gable', edge: 3, u: 0.5, w: 4.8999999999999995, h: 1.2, rise: 2.6, out: 0.7, window: true },
    { t: 'balcony', edge: 1, u: 0.62, w: 7, depth: 1.5, y: 3.6, color: 'efd9a0' },
    { t: 'balcony', edge: 1, u: 0.62, w: 7, depth: 1.5, y: 7, color: 'efd9a0' },
    { t: 'gable', edge: 1, u: 0.62, w: 4.8999999999999995, h: 1.2, rise: 2.6, out: 0.7, window: true },
    { t: 'colonnade', edges: [2], depth: 1.4, h: 3.4, bay: 2.4, r: 0.12, order: 'square', color: 'efd9a0', roof: 0 },
    { t: 'door', edge: 2, u: 0.5, w: 1.6, h: 2.8, head: 'round', steps: 5 },
    { t: 'chimneys', at: [[4,-3,15,0.9,0.9],[-9,-6,15,0.9,0.9]], color: 'd6a648' }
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
