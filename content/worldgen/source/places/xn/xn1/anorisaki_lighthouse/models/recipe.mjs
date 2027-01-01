// Anorisaki Lighthouse: Anorisaki Lighthouse in Shima, Japan: a slim square white concrete tower with an overhanging square gallery and white railing, a small round lantern with a white cap, and a low flat-roofed annex at its foot on a wooded cape.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'anorisaki_lighthouse',
  title: 'Anorisaki Lighthouse',
  anchor: [136.90847451,34.36512092],
  heading: -44,
  description: 'Anorisaki Lighthouse in Shima, Japan: a slim square white concrete tower with an overhanging square gallery and white railing, a small round lantern with a white cap, and a low flat-roofed annex at its foot on a wooded cape.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 2,
  tone: { wall: 'f3f3ef', trim: 'eeeeea', roof: 'c4c4bc', base: 'b8b6ae', glass: '34424c', door: '4c5258' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0.9,2.1,4.6,3.8,-6] },
      h: 3.1,
      floors: 1,
      face: { style: 'modern', bay: 2.3, w: 0.8, h: 0.34 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-0.1,-1.9],
      deg: -6,
      h: 9.6,
      r: 1.95,
      top: 1.75,
      n: 4,
      curve: 0,
      color: 'f3f3ef',
      door: { deg: 270, w: 1, h: 2.1, color: '4c5258' },
      windows: { n: 2, deg: [270,180], from: 4.4, to: 7, w: 0.45, h: 0.55 },
      gallery: { out: 1, style: 'plain', color: 'eeeeea', rail: 'iron' },
      watch: { r: 1.45, h: 1, out: 0.3 },
      lantern: { r: 1, h: 1.3, sill: 0.35, n: 10, color: 'e4e6e4', roof: 'f0f0ec', top: 'dome', rise: 0.75, rod: 0.4, ball: 0.25 }
    },
    { t: 'door', mass: 0, edge: 3, w: 0.9, h: 2.2 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
