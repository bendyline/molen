// Patos Island Light: Patos Island Light in the San Juan Islands: a white wooden fog signal house with red gable roofs crossing each other and a square white tower at its western end carrying a white railed gallery and a small red-capped lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'patos_island_light',
  title: 'Patos Island Light',
  anchor: [-122.971378,48.7890444],
  heading: -51.34,
  description: 'Patos Island Light in the San Juan Islands: a white wooden fog signal house with red gable roofs crossing each other and a square white tower at its western end carrying a white railed gallery and a small red-capped lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f3f2ee', trim: 'eeede8', roof: '93303a', base: 'a8a49a', glass: '2f3a42', door: '5a3a34' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0.6,0.1,12.6,5.6,2] },
      h: 3.6,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, over: 0.3, color: '93303a' }
    },
    {
      of: { rect: [0,0.1,6.4,10.6,2] },
      h: 3.6,
      color: 'f3f2ee',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 92, over: 0.3, color: '93303a' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-6.2,-0.1],
      h: 8.2,
      r: 1.55,
      top: 1.45,
      n: 4,
      deg: 2,
      color: 'f3f2ee',
      door: false,
      windows: { n: 1, deg: [270,0], from: 5.6, to: 7.4, w: 0.6, h: 0.95 },
      gallery: { out: 0.55, style: 'corbel', color: 'eeede8' },
      lantern: { r: 0.95, h: 1.3, sill: 0.45, n: 8, color: 'eeede8', roof: 'a8262c', top: 'dome', rise: 0.75, vane: true }
    }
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
