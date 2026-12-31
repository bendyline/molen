// Mito Castle: The Yakuimon, the surviving gate of Mito Castle: an open timber gate on heavy posts under a wide, steep gable roof, with short plastered walls at both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mito_castle',
  title: 'Mito Castle',
  anchor: [140.4829354,36.3727271],
  heading: -0.629066,
  description: 'The Yakuimon, the surviving gate of Mito Castle: an open timber gate on heavy posts under a wide, steep gable roof, with short plastered walls at both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'e6e1d5', wall2: '4a382a', trim: '3d2e23', roof: '555b60', base: '8c877e' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', trim: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,4.8,6.8,0] },
      y: 3.9,
      h: 0.45,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 1.1, verge: 'board', gableColor: '4a382a' }
    }
  ],
  parts: [
    { t: 'box', at: [0.6,0,-2.5], size: [0.6,3.9,0.6], color: '3d2e23', deg: 0 },
    { t: 'box', at: [0.6,0,2.5], size: [0.6,3.9,0.6], color: '3d2e23', deg: 0 },
    { t: 'box', at: [-1.7,0,-2.5], size: [0.38,3.9,0.38], color: '3d2e23', deg: 0 },
    { t: 'box', at: [-1.7,0,2.5], size: [0.38,3.9,0.38], color: '3d2e23', deg: 0 },
    { t: 'box', at: [0.6,3.25,0], size: [0.45,0.45,6.2], color: '3d2e23', deg: 0 },
    { t: 'box', at: [-1.7,3.3,0], size: [0.3,0.35,5.6], color: '3d2e23', deg: 0 },
    { t: 'box', at: [-0.55,2.7,-2.5], size: [1.7,0.28,0.22], color: '3d2e23', deg: 0 },
    { t: 'box', at: [-0.55,2.7,2.5], size: [1.7,0.28,0.22], color: '3d2e23', deg: 0 },
    { t: 'box', at: [-0.55,0,-2], size: [1.9,2.9,0.1], color: '5a4432', deg: 0 },
    { t: 'box', at: [-0.55,0,2], size: [1.9,2.9,0.1], color: '5a4432', deg: 0 },
    { t: 'wall', path: [[0.6,-2.85],[0.6,-7.4]], h: 2.4, thick: 0.35, color: 'e6e1d5' },
    { t: 'wall', path: [[0.6,-2.9],[0.6,-7.5]], h: 0.6, thick: 0.45, color: '8c877e' },
    { t: 'box', at: [0.6,2.4,-5.15], size: [0.8,0.22,4.7], color: '555b60', deg: 0 },
    { t: 'wall', path: [[0.6,2.85],[0.6,7.4]], h: 2.4, thick: 0.35, color: 'e6e1d5' },
    { t: 'wall', path: [[0.6,2.9],[0.6,7.5]], h: 0.6, thick: 0.45, color: '8c877e' },
    { t: 'box', at: [0.6,2.4,5.15], size: [0.8,0.22,4.7], color: '555b60', deg: 0 }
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
