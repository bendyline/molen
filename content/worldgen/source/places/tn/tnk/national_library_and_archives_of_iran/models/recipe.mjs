// National Library and Archives of Iran: The National Library of Iran in Tehran: a wide ochre building stepping up in deep horizontal terraces with shadowed window bands, to a raised crown with planting on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_library_and_archives_of_iran',
  title: 'National Library and Archives of Iran',
  anchor: [51.43418076,35.75203974],
  heading: 74.055,
  description: 'The National Library of Iran in Tehran: a wide ochre building stepping up in deep horizontal terraces with shadowed window bands, to a raised crown with planting on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-78.07,-67.05],[-94.27,-65.88],[-102.42,-71.74],[-104.26,-71.5],[-105.52,-70.61],[-106.22,-69.05],[-94.6,34.07],[-77.29,31.71],[-75.9,58.57],[-73.57,61],[-21.67,56.68],[-19.95,71.78],[43.93,64.32],[52.05,55.31],[88.1,51.74],[94.89,49.15],[100.91,41.29],[98.58,17.69],[106.3,8.31],[100.54,-48.28],[89.06,-56.59],[81.64,-56.19],[72.75,-63.02],[46.86,-60.59],[39.33,-51.9],[19.57,-49.74],[11.37,-56.36],[-38.82,-51.81],[-41.08,-49.18],[-54.43,-47.44]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c08a54', trim: 'e0b47a', roof: 'a89478', base: '8f6a46', glass: '453a30', door: '3a2c20' },
  mat: { wall: 'stone_sandstone', roof: 'gravel', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      grow: -2,
      y: 0,
      h: 4.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: -0.6000000000000001,
      y: 4.7,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: 'plan',
      grow: -9,
      y: 6,
      h: 3.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: -7.6,
      y: 9.7,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: { rect: [24,-2,118,84,0] },
      grow: 0,
      y: 11,
      h: 3.3,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: { rect: [24,-2,118,84,0] },
      grow: 1.4,
      y: 14.299999999999999,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: { rect: [30,-4,86,66,0] },
      grow: 0,
      y: 15.6,
      h: 3.1000000000000005,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: { rect: [30,-4,86,66,0] },
      grow: 1.4,
      y: 18.7,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: { rect: [38,-6,56,48,0] },
      grow: 0,
      y: 20,
      h: 3.1000000000000005,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: { rect: [38,-6,56,48,0] },
      grow: 1.4,
      y: 23.099999999999998,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: { rect: [44,-8,30,28,0] },
      grow: 0,
      y: 24.4,
      h: 2.7,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: { rect: [44,-8,30,28,0] },
      grow: 1.4,
      y: 27.099999999999998,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: { rect: [46,-9,17,17,0] },
      grow: 0,
      y: 28.4,
      h: 2.3,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: { rect: [46,-9,17,17,0] },
      grow: 1.4,
      y: 30.7,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    },
    {
      of: { rect: [-50,6,46,52,0] },
      grow: 0,
      y: 11,
      h: 3.1000000000000005,
      floors: 1,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.1, glass: '4a3c30', frame: '6a5238' },
      color: '8a6440',
      roof: { type: 'none' }
    },
    {
      of: { rect: [-50,6,46,52,0] },
      grow: 1.4,
      y: 14.1,
      h: 1.3,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, coping: 'e0b47a' }
    }
  ],
  parts: [
    { t: 'box', at: [38,32.6,-16], size: [3,1.6,3], color: '3f4a30', deg: 0 },
    { t: 'box', at: [54,32.6,-16], size: [3,1.6,3], color: '3f4a30', deg: 0 },
    { t: 'box', at: [38,32.6,0], size: [3,1.6,3], color: '3f4a30', deg: 0 },
    { t: 'box', at: [54,32.6,0], size: [3,1.6,3], color: '3f4a30', deg: 0 },
    { t: 'rods', color: '6a6a6a', lines: [[[46,32,-9],[46,41,-9],0.18],[[10,24,4],[10,31,4],0.14]] },
    { t: 'door', mass: 0, edge: 9, w: 7, h: 4 }
  ],
  stack: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
