// Archaeological Museum of Paros: Archaeological museum in Parikia, Paros: whitewashed flat-roofed wings around a paved yard where marble sarcophagi stand on a stone wall, with large black window grilles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_paros',
  title: 'Archaeological Museum of Paros',
  anchor: [25.15296614,37.08436104],
  heading: -82.875,
  description: 'Archaeological museum in Parikia, Paros: whitewashed flat-roofed wings around a paved yard where marble sarcophagi stand on a stone wall, with large black window grilles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.23,-18.42],[9.09,-18.53],[8.89,-24.03],[-9.99,-23.35],[-9.16,8.23],[-28.78,8.77],[-28.45,17.13],[0.47,16.16],[0.44,8.24],[19.35,7.79],[19.91,23.8],[28.3,23.71],[27.12,-20.3],[24.22,-20.42],[24.87,2.06],[6.94,2.62]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: { wall: 'eeebe3', trim: 'f4f2ec', roof: 'bdb8ac', base: 'd8d3c6', glass: '23282a', door: '1f2224' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: { style: 'classical', bay: 6, w: 2.6, h: 0.55, sillAt: 0.24, lights: [6,5], surround: 'none', frame: '1f2224' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    { of: { rect: [21.6,17,13,13.4,0] }, h: 0.05, hidden: true },
    {
      of: { rect: [-1.6,-16.6,16.4,13,0] },
      y: 0.02,
      h: 7.4,
      floors: 2,
      face: { style: 'classical', bay: 4.4, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat', frame: '1f2224' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 1, u: 0.7, w: 1.4, h: 2.6, steps: 2 },
    { t: 'wall', path: [[10,-17.5],[23,-17.3]], thick: 0.9, h: 1.5, color: 'a89a80', slot: 'base' },
    { t: 'box', at: [11.8,1.52,-17.4], size: [2.3,0.95,1], color: 'ddd6c4' },
    { t: 'box', at: [11.8,2.47,-17.4], size: [2.5,0.3,1.15], color: 'd2cab6' },
    { t: 'box', at: [16.3,1.52,-17.4], size: [2.3,0.95,1], color: 'ddd6c4' },
    { t: 'box', at: [16.3,2.47,-17.4], size: [2.5,0.3,1.15], color: 'd2cab6' },
    { t: 'box', at: [20.8,1.52,-17.4], size: [2.3,0.95,1], color: 'ddd6c4' },
    { t: 'box', at: [20.8,2.47,-17.4], size: [2.5,0.3,1.15], color: 'd2cab6' },
    { t: 'steps', at: [8.6,-11], deg: 90, w: 3.6, h: 1.3, n: 6, out: 0.6 }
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
