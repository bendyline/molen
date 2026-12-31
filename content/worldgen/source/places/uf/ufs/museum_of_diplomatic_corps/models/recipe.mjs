// Museum of Diplomatic Corps: The Puzan-Puzyrevsky house in Vologda: a dark brown timber house with a tall four-column portico and pediment, white window surrounds, and a lower side wing under a grey metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_diplomatic_corps',
  title: 'Museum of Diplomatic Corps',
  anchor: [39.89244326,59.21322071],
  heading: 48.013,
  description: 'The Puzan-Puzyrevsky house in Vologda: a dark brown timber house with a tall four-column portico and pediment, white window surrounds, and a lower side wing under a grey metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6e4c38', trim: 'd8cfbb', roof: '82867e', base: '8a8074', glass: '30373a', door: '4a3428' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { ring: [[-13.2,7.6],[3.9,7.6],[3.9,-10.5],[-13.2,-10.5]] },
      h: 6.8,
      floors: [3.6,3.2],
      face: { bay: 2.6, w: 1.05, h: 0.62, surround: 'hood', trim: 'ded6c4' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, over: 0.5, gableColor: '75513c' }
    },
    {
      of: { ring: [[3.9,2.6],[13.6,2.6],[13.6,-10.3],[3.9,-10.3]] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: { bay: 2.7, w: 1.15, h: 0.58, surround: 'hood', trim: 'ded6c4' },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    },
    {
      of: { ring: [[-6.7,10.6],[3.8,10.6],[3.8,7.5],[-6.7,7.5]] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: 'blank',
      base: false,
      roof: { type: 'none' },
      hidden: true
    },
    {
      of: { ring: [[-6.7,10.7],[3.8,10.7],[3.8,4],[-6.7,4]] },
      y: 7.4,
      h: 0.7,
      floors: 1,
      face: 'blank',
      color: 'ded6c4',
      base: false,
      roof: { type: 'gable', pitch: 25, gables: [0], gableColor: '8a6a50', over: 0.35 }
    }
  ],
  parts: [
    { t: 'column', at: [-5.9,10], h: 7.4, r: 0.36, order: 'doric' },
    { t: 'column', at: [-2.9,10], h: 7.4, r: 0.36, order: 'doric' },
    { t: 'column', at: [0.1,10], h: 7.4, r: 0.36, order: 'doric' },
    { t: 'column', at: [3,10], h: 7.4, r: 0.36, order: 'doric' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 8.799999999999999,
      y: 1.3,
      w: 1.1,
      h: 1.9,
      head: 'flat',
      surround: 'hood',
      lights: [2,3]
    },
    { t: 'window', mass: 0, edge: 0, x: 11.75, y: 1.3, w: 1.1, h: 1.9, head: 'flat', surround: 'hood', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, x: 14.7, y: 1.3, w: 1.1, h: 1.9, head: 'flat', surround: 'hood', lights: [2,3] },
    { t: 'chimneys', at: [[1.6,-2,11.6,0.7,0.7],[-8,-3,11.4,0.7,0.7]], color: '9a5c48' },
    { t: 'wall', path: [[13.6,2.4],[17,2.4]], thick: 0.2, h: 3, color: '4e3628' }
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
