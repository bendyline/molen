// de Saisset Museum: Santa Clara University's de Saisset Museum: long low cream stucco wings with flat parapets, and a central pavilion with a red tile hip roof, a tall window over the doors, blue banners and broad front steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'de_saisset_museum',
  title: 'de Saisset Museum',
  anchor: [-121.94063084,37.34995669],
  heading: -24.864,
  description: 'Santa Clara University\'s de Saisset Museum: long low cream stucco wings with flat parapets, and a central pavilion with a red tile hip roof, a tall window over the doors, blue banners and broad front steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[23.13,10.65],[23.3,-1.57],[21.49,-1.61],[21.48,-5.54],[18.3,-5.45],[18.25,-10.44],[11.03,-10.65],[11.17,-9.27],[0.23,-9.37],[0.24,-5.44],[-12.51,-5.6],[-12.52,-9.53],[-22.39,-9.66],[-22.66,10.1]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 13,
  tone: { wall: 'd9cdb4', trim: 'e8e0cc', roof: 'a55c43', base: 'c2b7a0', glass: '303a44', door: '2c2a2a' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, coping: true, color: '9a948a' }
    },
    {
      of: { rect: [-2.5,7.4,11.6,7.6,0] },
      h: 8.6,
      y: 0.02,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.7 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, y: 4.2, w: 4.6, h: 3.5, head: 'flat', lights: [5,4], surround: 'flat' },
    { t: 'door', mass: 1, edge: 0, w: 3.6, h: 2.8, y: 1.2, lights: [4,3] },
    { t: 'steps', mass: 1, edge: 0, w: 6.4, n: 7, h: 1.2, out: 0.37 },
    { t: 'box', at: [-6.6,2.8,11.3], size: [1.15,4.2,0.12], color: '2f9fd0' },
    { t: 'box', at: [1.6,2.8,11.3], size: [1.15,4.2,0.12], color: '2f9fd0' },
    { t: 'box', at: [-6.6,3.4,11.38], size: [0.3,2.6,0.04], color: 'eef2f4' },
    { t: 'box', at: [1.6,3.4,11.38], size: [0.3,2.6,0.04], color: 'eef2f4' },
    { t: 'window', mass: 0, edge: 13, u: 0.33, y: 2, w: 1.1, h: 2, lights: [2,3], surround: 'flat' },
    { t: 'box', at: [-9.6,0,12.4], size: [2.2,1.3,2], color: 'd9cdb4' },
    { t: 'box', at: [4.6,0,12.4], size: [2.2,1.3,2], color: 'd9cdb4' }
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
