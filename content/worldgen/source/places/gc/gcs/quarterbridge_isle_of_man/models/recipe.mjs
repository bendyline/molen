// Quarterbridge, Isle of Man: Quarterbridge: a flat concrete span over the River Glass with a plain deep fascia, pale metal railings and short stone walls at the ends. The 11 m opening, depth and railing are estimated from one photograph.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'quarterbridge_isle_of_man',
  title: 'Quarterbridge, Isle of Man',
  anchor: [-4.5016289,54.1558615],
  heading: 38.157,
  description: 'Quarterbridge: a flat concrete span over the River Glass with a plain deep fascia, pale metal railings and short stone walls at the ends. The 11 m opening, depth and railing are estimated from one photograph.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '77726a', wall: '82807a', trim: '9a968c' },
  mat: { base: 'stone_drywall', wall: 'concrete_plain', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-9,0,0],[0,0.162,0],[9,0,0]],
      w: 13,
      thick: 1.15,
      color: '82807a',
      deck: '5e6063',
      lanes: 2,
      walk: 1.6,
      walkColor: '8d8a83',
      parapet: { style: 'rail', h: 1.1, bars: [0.55,1], every: 0.45, color: 'c6c8c8' }
    },
    { t: 'box', at: [-7.4,-6,0], size: [3.2,5,12.8], deg: 0, color: '77726a', slot: 'base' },
    { t: 'box', at: [-8.4,0,-6.65], size: [2.4,1.25,0.55], deg: 0, color: '7b766c', slot: 'base' },
    { t: 'box', at: [-8.4,0,6.65], size: [2.4,1.25,0.55], deg: 0, color: '7b766c', slot: 'base' },
    { t: 'box', at: [-8.4,1.25,-6.65], size: [2.5,0.16,0.65], deg: 0, color: '98948a' },
    { t: 'box', at: [-8.4,1.25,6.65], size: [2.5,0.16,0.65], deg: 0, color: '98948a' },
    { t: 'box', at: [7.4,-6,0], size: [3.2,5,12.8], deg: 0, color: '77726a', slot: 'base' },
    { t: 'box', at: [8.4,0,-6.65], size: [2.4,1.25,0.55], deg: 0, color: '7b766c', slot: 'base' },
    { t: 'box', at: [8.4,0,6.65], size: [2.4,1.25,0.55], deg: 0, color: '7b766c', slot: 'base' },
    { t: 'box', at: [8.4,1.25,-6.65], size: [2.5,0.16,0.65], deg: 0, color: '98948a' },
    { t: 'box', at: [8.4,1.25,6.65], size: [2.5,0.16,0.65], deg: 0, color: '98948a' },
    { t: 'box', at: [0,-0.12,-6.55], size: [12,0.18,0.12], deg: 0, color: '9a968c' },
    { t: 'box', at: [0,-0.12,6.55], size: [12,0.18,0.12], deg: 0, color: '9a968c' },
    { t: 'box', at: [0.6,0.3,6.25], size: [2.6,0.55,0.35], deg: 0, color: '4a3b2e', near: 2 }
  ],
  bury: 0.9,
  raise: { by: [0.8, 0.033333, 0], foot: -6, top: -1 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
