// Raseborg Museum: The museum yard in Ekenäs: a red board house with white trim, its gable to the street under a grey roof with a small turret, beside a yellow plank fence with white gate posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'raseborg_museum',
  title: 'Raseborg Museum',
  anchor: [23.43791181,59.97408747],
  heading: 11.31,
  description: 'The museum yard in Ekenäs: a red board house with white trim, its gable to the street under a grey roof with a small turret, beside a yellow plank fence with white gate posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[5.26,4.1],[4.97,-4.99],[-5.26,-4.31],[-4.97,4.77]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: '8a3a32', wall2: 'c99a3e', trim: 'eeeae0', roof: '565a5c', base: '8c8a84', glass: '333c44', door: '5a2a24' },
  mat: { wall: 'wood_vertical', wall2: 'wood_vertical', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: { bay: 2.6, w: 0.95, h: 1.35, surround: 'flat', lights: [2,3], frame: 'eeeae0', head: 'flat' },
      faces: { "1": 'blank' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'eaves',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 29, dir: 90, verge: 'board', over: 0.45 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, x: 4.2, y: 4, w: 0.9, h: 0.6, lights: [2,1], surround: 'flat', head: 'flat' },
    { t: 'relief', mass: 0, edge: 1, x: 5.8, y: 2.5, w: 3.4, h: 1.2, d: 0.12, color: '3c5478' },
    { t: 'relief', mass: 0, edge: 1, x: 5.8, y: 1.4, w: 3.4, h: 1, d: 0.12, color: 'c9a878' },
    { t: 'relief', mass: 0, edge: 1, x: 0.15, y: 0.4, w: 0.25, h: 3.1, d: 0.1, color: 'eeeae0', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 1, x: 10.15, y: 0.4, w: 0.25, h: 3.1, d: 0.1, color: 'eeeae0', slot: 'trim' },
    { t: 'box', at: [0,5.9,-2], size: [0.9,1.3,0.9], color: '3f4650' },
    { t: 'turned', at: [0,-2], color: 'e8e4da', layers: [[7.2,0.65],[7.45,0.45],[7.9,0.12],[8.3,0.06]] },
    { t: 'wall', path: [[-5.3,-4.4],[-10.4,-4.6]], thick: 0.16, h: 1.9, color: 'c99a3e', slot: 'wall2' },
    { t: 'wall', path: [[-14.2,-4.8],[-23,-5.2]], thick: 0.16, h: 1.9, color: 'c99a3e', slot: 'wall2' },
    { t: 'box', at: [-10.6,0,-4.6], size: [0.5,2.5,0.5], color: 'eeeae0', slot: 'trim' },
    { t: 'box', at: [-14,0,-4.8], size: [0.5,2.5,0.5], color: 'eeeae0', slot: 'trim' },
    { t: 'box', at: [-6.9,0,-4.684], size: [0.16,1.95,0.12], color: 'eeeae0', slot: 'trim', near: 1 },
    { t: 'box', at: [-8.6,0,-4.752], size: [0.16,1.95,0.12], color: 'eeeae0', slot: 'trim', near: 1 },
    { t: 'box', at: [-16,0,-5.048], size: [0.16,1.95,0.12], color: 'eeeae0', slot: 'trim', near: 1 },
    { t: 'box', at: [-18,0,-5.128], size: [0.16,1.95,0.12], color: 'eeeae0', slot: 'trim', near: 1 },
    { t: 'box', at: [-20,0,-5.208], size: [0.16,1.95,0.12], color: 'eeeae0', slot: 'trim', near: 1 },
    { t: 'box', at: [-22,0,-5.288], size: [0.16,1.95,0.12], color: 'eeeae0', slot: 'trim', near: 1 }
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
