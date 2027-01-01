// Ninja Museum of Igaryu: The Iga-ryu Ninja Museum in Ueno park: the ninja house, a farmhouse with a high brown thatched roof capped by a tiled ridge over low tiled eaves, with the tiled exhibition hall beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ninja_museum_of_igaryu',
  title: 'Ninja Museum of Igaryu',
  anchor: [136.12911111,34.77176265],
  heading: -90,
  description: 'The Iga-ryu Ninja Museum in Ueno park: the ninja house, a farmhouse with a high brown thatched roof capped by a tiled ridge over low tiled eaves, with the tiled exhibition hall beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[21.85,3.4],[22.1,-5.67],[18.17,-5.67],[18.17,-7.88],[9.1,-7.88],[8.85,5.36],[18.17,5.36],[18.17,3.4]] }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: {
    wall: '5c4a3a',
    wall2: 'ded8c8',
    trim: '3a2e24',
    roof: '62676c',
    roof2: '7d6a4e',
    base: '807a70',
    glass: '34363a',
    door: '33261c'
  },
  mat: { wall: 'wood_vertical', wall2: 'plaster_lime', roof: 'tile_ceramic', roof2: 'thatch' },
  masses: [
    {
      of: { rect: [-4.1,2.1,11.6,15.4,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'shoji', bay: 2.3, w: 1.7, h: 0.66, sillAt: 0.1 },
      base: { h: 0.5, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.3, top: 4.2 }
    },
    {
      of: { rect: [-4.1,2.1,9.2,13,0] },
      y: 3.6,
      h: 0.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 46, over: 0.7, color: '7d6a4e', slot: 'roof2' }
    },
    {
      of: { rect: [4,-7,5.4,5.6,0] },
      y: 0.02,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.2, w: 1.4, h: 0.55 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 28, over: 0.8 }
    },
    {
      of: { rect: [5.4,7.3,8.6,3,0] },
      y: 0.02,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.6, h: 0.6 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.8 }
    },
    {
      of: 'plan',
      y: 0.02,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.4, w: 1.6, h: 0.55 },
      base: { h: 0.4, out: 0.08 },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 27, over: 1, dir: 90 }
    }
  ],
  parts: [
    { t: 'box', at: [-4.1,8.85,2.1], size: [1.3,0.55,6], color: '474c52' },
    { t: 'box', at: [-4.1,9.4,2.1], size: [0.7,0.3,6.4], color: '3e4248' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 1.9, h: 2.1 },
    { t: 'wall', path: [[-15,-8],[-15,2]], thick: 0.4, h: 1.5, color: 'b89c74' },
    { t: 'wall', path: [[-15,5],[-15,13]], thick: 0.4, h: 1.5, color: 'b89c74' },
    { t: 'box', at: [-15,1.5,-3], size: [0.95,0.28,10.4], color: '565b60' },
    { t: 'box', at: [-15,1.5,9], size: [0.95,0.28,8.4], color: '565b60' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
