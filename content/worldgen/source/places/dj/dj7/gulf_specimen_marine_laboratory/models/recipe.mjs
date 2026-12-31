// Gulf Specimen Marine Laboratory: A low white cottage with a pale metal roof and blue-framed doors and windows, fronted by a broad white wooden deck with steps and rails and a blue sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gulf_specimen_marine_laboratory',
  title: 'Gulf Specimen Marine Laboratory',
  anchor: [-84.38751277,30.02324496],
  heading: 86.186,
  description: 'A low white cottage with a pale metal roof and blue-framed doors and windows, fronted by a broad white wooden deck with steps and rails and a blue sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[7.85,5.16],[7.57,-6],[-7.76,-5.47],[-7.21,5.71]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e9e2', trim: '34388a', roof: '9a9c98', base: '8a8a82', glass: '26343c', door: '3a3c8c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', trim: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.4, h: 0.55, sillAt: 0.2, frame: '34388a', trim: '34388a' },
      base: { h: 0.6, out: 0.04, color: 'c9c9c0' },
      cornice: 'eaves',
      corniceColor: 'e9e9e2',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', edge: 0, u: 0.5, y: 0.7, w: 1.3, h: 2.3, color: '3a3c8c' },
    { t: 'box', at: [9.5,0.45,0], size: [3.4,0.22,10], color: 'eeeee8', deg: 0 },
    { t: 'box', at: [11.45,0.25,0], size: [0.5,0.2,10], color: 'e2e2da', deg: 0 },
    { t: 'box', at: [11.95,0.05,0], size: [0.5,0.2,10], color: 'e2e2da', deg: 0 },
    { t: 'box', at: [9.5,0,-4.7], size: [3,0.45,0.14], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [9.5,0,-2.8200000000000003], size: [3,0.45,0.14], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [9.5,0,-0.9400000000000004], size: [3,0.45,0.14], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [9.5,0,0.9399999999999995], size: [3,0.45,0.14], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [9.5,0,2.8199999999999994], size: [3,0.45,0.14], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [9.5,0,4.699999999999998], size: [3,0.45,0.14], color: 'd8d8d0', deg: 0 },
    { t: 'box', at: [11.05,0.67,-4.9], size: [0.12,1,0.12], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,0.67,-3.4], size: [0.12,1,0.12], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,0.67,-1.9], size: [0.12,1,0.12], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,0.67,2.2], size: [0.12,1,0.12], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,0.67,3.55], size: [0.12,1,0.12], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,0.67,4.9], size: [0.12,1,0.12], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,1.62,-3.4], size: [0.1,0.1,3.1], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,1.2,-3.4], size: [0.1,0.1,3.1], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,1.62,3.55], size: [0.1,0.1,3.1], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [11.05,1.2,3.55], size: [0.1,0.1,3.1], color: 'f4f4f0', deg: 0 },
    { t: 'box', at: [8.3,1.1,5], size: [0.12,1.9,1.5], color: '3a48a0', deg: 0 },
    { t: 'box', at: [8.38,2.4,5], size: [0.06,0.3,1.2], color: 'eceff4', deg: 0 },
    { t: 'box', at: [8.38,1.5,5], size: [0.06,0.5,1], color: 'd8b24a', deg: 0 }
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
