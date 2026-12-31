// Hurst Point Lighthouse: Hurst Point High Light on the shingle spit opposite the Isle of Wight: a slender white tower with a projecting white gallery and diamond-glazed lantern under a white dome, beside a low white flat-roofed building with a green plinth and round windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hurst_point_lighthouse',
  title: 'Hurst Point Lighthouse',
  anchor: [-1.5503296,50.7079518],
  heading: 63.435,
  description: 'Hurst Point High Light on the shingle spit opposite the Isle of Wight: a slender white tower with a projecting white gallery and diamond-glazed lantern under a white dome, beside a low white flat-roofed building with a green plinth and round windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.41,16.37],[8.55,13.41],[7.44,8.84],[-6.51,11.81]]}], parts: [] };

const design = {
  tone: { wall: 'f4f3ef', trim: 'eeede8', roof: '9b9c98', base: '2c7560', glass: '2f3a42', door: '2c7560' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [-8.6,1,11,6.5,-5] },
      h: 4.6,
      color: 'f4f3ef',
      floors: 1,
      face: 'blank',
      base: { h: 0.8, color: '2c7560' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, coping: 'f4f3ef' }
    },
    {
      of: { rect: [-4,1,2.4,4,-5] },
      h: 3.4,
      color: 'f4f3ef',
      floors: 1,
      face: 'blank',
      base: { h: 0.8, color: '2c7560' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'f4f3ef' }
    },
    {
      of: 'plan',
      h: 3,
      color: 'eeede8',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45, coping: 'eeede8' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 19.5,
      r: 3.3,
      top: 2.4,
      color: 'f4f3ef',
      door: false,
      windows: { n: 2, deg: [0,180], from: 9.5, to: 16, w: 0.6, h: 1 },
      gallery: { out: 0.75, style: 'corbel', color: 'e6e5e0' },
      lantern: {
        r: 1.75,
        h: 2.6,
        sill: 0.7,
        n: 12,
        bars: 'diamond',
        color: 'e8e7e1',
        sillColor: 'f4f3ef',
        roof: 'f4f3ef',
        top: 'dome',
        rise: 1.2,
        vane: true
      }
    },
    { t: 'rose', mass: 0, edge: 0, u: 0.2, y: 2.9, r: 0.55, petals: 0 },
    { t: 'rose', mass: 0, edge: 0, u: 0.5, y: 2.9, r: 0.55, petals: 0 },
    { t: 'rose', mass: 0, edge: 0, u: 0.8, y: 2.9, r: 0.55, petals: 0 }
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
