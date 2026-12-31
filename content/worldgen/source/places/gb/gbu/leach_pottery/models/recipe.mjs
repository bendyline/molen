// Leach Pottery: The Leach Pottery at Higher Stennack in St Ives: the old granite pottery with steep slate roofs and brick chimneys, the flat-roofed white museum entrance with its slate name sign and timber-framed glazed door in front, and a rubble stone wall along the road.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leach_pottery',
  title: 'Leach Pottery',
  anchor: [-5.49335349,50.20699009],
  heading: -41.987,
  description: 'The Leach Pottery at Higher Stennack in St Ives: the old granite pottery with steep slate roofs and brick chimneys, the flat-roofed white museum entrance with its slate name sign and timber-framed glazed door in front, and a rubble stone wall along the road.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '8f877a', wall2: 'e8e7e2', trim: 'c9c4b8', roof: '767a7c', base: '77706a', door: 'a86a38', glass: '45525a' },
  mat: { wall: 'stone_granite', wall2: 'stucco', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.2,3.1,21,7.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.4, sillAt: 0.3, frame: 'e4e2da' },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, verge: 'coped', gableColor: '8f877a' }
    },
    {
      of: { rect: [-8.2,-3.6,4.9,6,0] },
      y: 0.02,
      h: 4.1,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 0.9, h: 0.4, sillAt: 0.3, frame: 'e4e2da' },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.4, verge: 'coped', gableColor: '8f877a' }
    },
    {
      of: { rect: [5,-3.65,10,5.9,0] },
      y: 0.02,
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [-2.85,-2.55,5.7,3.7,0] },
      y: 0.02,
      h: 3.45,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [-2.85,2.75,-5.5], size: [5.72,0.88,2.2], color: 'e8e7e2' },
    { t: 'box', at: [-5.55,0,-5.5], size: [0.32,2.75,2.2], color: 'e8e7e2' },
    { t: 'box', at: [-2.9,0.05,-4.44], size: [4.2,2.55,0.08], color: 'a86a38' },
    {
      t: 'window',
      at: [-1.9,-4.49],
      deg: 180,
      y: 0.1,
      w: 1.9,
      h: 2.4,
      head: 'flat',
      surround: 'none',
      lights: [1,1],
      frame: 'a86a38'
    },
    { t: 'door', at: [-3.85,-4.47], deg: 180, w: 1.4, h: 2.4, color: '8c9498' },
    { t: 'box', at: [5.2,1.35,-6.66], size: [6.2,1.75,0.08], color: '46505a' },
    { t: 'box', at: [7.45,1.55,-6.71], size: [1.3,1.35,0.04], color: 'a03a32', near: 1 },
    { t: 'sign', text: 'LEACH\nPOTTERY', at: [4.35,-6.72], deg: 180, y: 1.6, h: 0.5, w: 4.2, color: 'eef0ee' },
    { t: 'sign', text: 'MUSEUM ENTRANCE', at: [-2.8,-6.62], deg: 180, y: 3, h: 0.24, w: 3.6, color: '4a4a4e' },
    { t: 'wall', path: [[-10.6,-8.3],[10.4,-8.3]], thick: 0.5, h: 1.25, color: '86827a' },
    { t: 'box', at: [0,1.25,-8.3], size: [21.1,0.16,0.56], color: 'b9b6ae' },
    { t: 'chimneys', at: [[-9.4,3.1,9.6,1.1,0.8],[5.5,3.1,9.4,1.1,0.8]], color: '8a5242' }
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
