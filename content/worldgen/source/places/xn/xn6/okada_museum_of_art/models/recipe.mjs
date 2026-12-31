// Okada Museum of Art: Okada Museum of Art: beige stone walls and a great glass front with a gold mural behind it, a screen of dark slats and a wide, thin overhanging dark roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'okada_museum_of_art',
  title: 'Okada Museum of Art',
  anchor: [139.04614221,35.23814211],
  heading: 67.964,
  description: 'Okada Museum of Art: beige stone walls and a great glass front with a gold mural behind it, a screen of dark slats and a wide, thin overhanging dark roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  tone: {
    wall: 'cbbba2',
    wall2: '453c36',
    trim: 'b9a98e',
    roof: '45423f',
    base: '9a9082',
    glass: '5a6a78',
    door: '33261e',
    gold: 'b8913f'
  },
  mat: { wall: 'stone_limestone', wall2: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-1.6,0,40,41,0] },
      h: 16.6,
      floors: 4,
      face: { style: 'ribbon', h: 0.3 },
      faces: { "1": 'blank' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,49,46,0] },
      y: 16.6,
      h: 0.9,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'hip', pitch: 9, over: 0.2 }
    },
    {
      of: { rect: [0,0,36,34,0] },
      y: 18.6,
      h: 2.6,
      slot: 'wall2',
      face: 'ribbon',
      roof: { type: 'hip', pitch: 12, over: 1.4 }
    }
  ],
  parts: [
    { t: 'box', at: [18.55,1.2,4.5], size: [0.3,14.4,27], color: '6b7f90', deg: 0, slot: 'glass' },
    { t: 'box', at: [18.75,4.2,4.5], size: [0.06,5.4,26.8], color: 'b8913f', deg: 0 },
    { t: 'box', at: [18.8,6.8,7], size: [0.04,3.4,8], color: '4f8a70', deg: 0 },
    { t: 'box', at: [18.8,8.4,-1], size: [0.04,2.4,7], color: 'b84a30', deg: 0 },
    { t: 'box', at: [18.8,9,13], size: [0.04,2.2,6], color: '3d6f9a', deg: 0 },
    { t: 'box', at: [18.95,1.2,-9], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,-6.75], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,-4.5], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,-2.25], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,0], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,2.25], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,4.5], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,6.75], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,9], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,11.25], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,13.5], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,15.75], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [18.95,1.2,18], size: [0.12,14.4,0.14], color: '33312f', deg: 0 },
    { t: 'box', at: [19,4.2,4.5], size: [0.1,0.14,27], color: '33312f', deg: 0 },
    { t: 'box', at: [19,9.6,4.5], size: [0.1,0.14,27], color: '33312f', deg: 0 },
    { t: 'box', at: [19,12.8,4.5], size: [0.1,0.14,27], color: '33312f', deg: 0 },
    { t: 'box', at: [18.5,0.6,-14.7], size: [0.2,15.6,11], color: '2e2a27', deg: 0 },
    { t: 'box', at: [19,1,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,1.8,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,2.6,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,3.4000000000000004,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,4.2,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,5,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,5.800000000000001,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,6.6000000000000005,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,7.4,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,8.2,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,9,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,9.8,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,10.600000000000001,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,11.4,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,12.200000000000001,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,13,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,13.8,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,14.600000000000001,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19,15.4,-14.7], size: [0.45,0.28,11.2], color: '57493e', deg: 0 },
    { t: 'box', at: [19.6,0,1], size: [2.6,0.35,42], color: '2a3a42', deg: 0, slot: 'glass' },
    { t: 'box', at: [19,0,-21], size: [2.6,17,2.4], color: 'cbbba2', deg: 0, slot: 'wall' },
    { t: 'box', at: [19,0,20.6], size: [2.6,17,4.4], color: 'cbbba2', deg: 0, slot: 'wall' },
    { t: 'door', mass: 0, edge: 2, w: 3, h: 3.6, color: '33261e' },
    { t: 'box', at: [-7.6,4,20.65], size: [2.2,8.4,0.12], color: '9aa878', deg: 0 },
    { t: 'box', at: [4.4,4,20.65], size: [2.2,8.4,0.12], color: '2f2c26', deg: 0 }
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
