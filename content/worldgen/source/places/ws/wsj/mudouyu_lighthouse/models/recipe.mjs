// Mudouyu Lighthouse: The Mudouyu light north of Penghu: a tall round iron tower in black and white bands with a black gallery and a white lantern, rising from the low white walled station buildings on a rocky islet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mudouyu_lighthouse',
  title: 'Mudouyu Lighthouse',
  anchor: [119.6004108,23.7862775],
  heading: -0.381282,
  description: 'The Mudouyu light north of Penghu: a tall round iron tower in black and white bands with a black gallery and a white lantern, rising from the low white walled station buildings on a rocky islet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  bury: 2,
  tone: { wall: 'f2f1ec', trim: 'e8e6df', roof: 'a9a69c', base: 'd8d5cb', glass: '33414c', door: '33363a' },
  mat: { wall: 'plaster_lime', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [2,-17,12,20,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'eceae4' },
      base: { h: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-4,17.5,24,9,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'eceae4' },
      base: { h: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [11,9,8,8,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'eceae4' },
      base: { h: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [18.5,-9.5,8,7,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.46, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: 'eceae4' },
      base: { h: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-1,0],
      h: 31.5,
      r: 4,
      top: 2.55,
      curve: 0.15,
      color: 'f2f1ec',
      marks: [[6.5,11.5,"1f2226"],[16.5,21.5,"1f2226"],[26.5,31.5,"1f2226"]],
      door: { deg: -90, w: 1.1, h: 2.3, color: '33363a' },
      windows: { n: 4, from: 8.5, to: 28.5, w: 0.6, h: 1, deg: [-90] },
      gallery: { out: 0.9, style: 'brackets', color: '1f2226', deck: '1f2226' },
      iron: '1f2226',
      watch: false,
      lantern: { r: 1.9, h: 3.6, n: 14, color: 'eeede7', sillColor: 'f2f1ec', roof: 'eeede7', top: 'dome', rise: 1.4, vane: true }
    },
    {
      t: 'wall',
      path: [[-18.5,11],[-7.4,10.8],[-7.4,-30.4],[14,-30.4],[14,-13],[23.4,-13],[23.4,-5.6],[14.2,-5.6],[14.6,10.6],[16.6,11],[16.6,19.4],[25.6,17.8],[26.6,22.6],[12.4,26.6],[-18.5,24.8],[-18.5,11]],
      h: 1.7,
      thick: 0.5,
      color: 'eceae4',
      slot: 'trim'
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
