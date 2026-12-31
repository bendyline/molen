// Archaeological Museum of Gandia: MAGa in the old hospital of Sant Marc: a whitewashed gabled front with three tall openings, red banners and an arched door, a white slab beside it and a dark projecting entrance canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_gandia',
  title: 'Archaeological Museum of Gandia',
  anchor: [-0.17787515,38.96686868],
  heading: -28.072,
  description: 'MAGa in the old hospital of Sant Marc: a whitewashed gabled front with three tall openings, red banners and an arched door, a white slab beside it and a dark projecting entrance canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 24,
  tone: {
    wall: 'ece8dc',
    wall2: 'c9a778',
    trim: 'd8d0c0',
    roof: 'ab6448',
    roof2: '3a3836',
    base: 'b4a58c',
    door: '6a4028',
    glass: '33383c'
  },
  mat: { wall: 'plaster_lime', wall2: 'stone_sandstone', roof: 'tile_ceramic', roof2: 'metal_painted' },
  ground: false,
  masses: [
    {
      of: { rect: [-10.6,-5.9,14,11.2,0] },
      h: 8,
      floors: [4.2,3.8],
      face: { style: 'mill', bay: 3, w: 0.95, h: 0.62, n: 3, head: 'flat', rows: { "0": 'blank' } },
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [8,6,38,23,0] },
      h: 8.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'mill', bay: 4, w: 0.9, h: 0.5, surround: 'none', frame: '5a4030' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { rect: [6,-8,20,8,0] },
      h: 7.2,
      floors: 2,
      face: { style: 'mill', bay: 4, w: 0.9, h: 0.5, surround: 'none', frame: '5a4030' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, dir: 0 }
    },
    {
      of: { rect: [-27,-15.4,8,6,0] },
      h: 6.4,
      floors: 2,
      color: 'c98a4e',
      face: { style: 'mill', bay: 4, w: 0.9, h: 0.5, surround: 'none', frame: '5a4030' },
      roof: { type: 'gable', pitch: 22, dir: 90 }
    },
    { of: { rect: [-19.2,1.2,2.4,2,0] }, h: 10, face: 'blank', cornice: 'none', roof: { type: 'flat', parapet: 0.2 } },
    {
      of: { rect: [-25,5,11,6,0] },
      y: 3.9,
      h: 2.6,
      color: '403c38',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-23.5,5.6,8,3.8,0] },
      h: 3.9,
      color: '2a2826',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, x: 5.6, w: 1.6, h: 3, head: 'round', color: '6a4028' },
    { t: 'box', at: [-17.75,4.2,-9], size: [0.08,2.1,0.9], color: 'a82a28', deg: 0 },
    { t: 'box', at: [-17.75,4.2,-6], size: [0.08,2.1,0.9], color: 'a82a28', deg: 0 },
    { t: 'box', at: [-17.75,4.2,-3], size: [0.08,2.1,0.9], color: 'a82a28', deg: 0 },
    { t: 'box', at: [-17.75,2.6,-1.4], size: [0.08,4.8,0.9], color: 'e4d8cc', deg: 0 },
    { t: 'box', at: [-30.55,5.1,3.4], size: [0.08,0.8,0.55], color: '2a2826', deg: 0, slot: 'trim' },
    { t: 'box', at: [-30.55,5.1,4.3], size: [0.08,0.8,0.55], color: '2a2826', deg: 0, slot: 'trim' },
    { t: 'box', at: [-30.55,5.1,5.2], size: [0.08,0.8,0.55], color: '2a2826', deg: 0, slot: 'trim' },
    { t: 'box', at: [-30.55,5.1,6.1], size: [0.08,0.8,0.55], color: '2a2826', deg: 0, slot: 'trim' }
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
