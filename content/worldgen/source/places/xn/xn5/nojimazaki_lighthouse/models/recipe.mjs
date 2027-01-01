// Nojimazaki Lighthouse: Nojimazaki Lighthouse at the southern tip of the Boso peninsula: a white eight-sided concrete tower with a railed octagonal gallery and a round lantern under a white dome, above low buildings with red roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nojimazaki_lighthouse',
  title: 'Nojimazaki Lighthouse',
  anchor: [139.8883818,34.9017284],
  heading: 0,
  description: 'Nojimazaki Lighthouse at the southern tip of the Boso peninsula: a white eight-sided concrete tower with a railed octagonal gallery and a round lantern under a white dome, above low buildings with red roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.3,
    z: -22.3,
    step: 6,
    nx: 6,
    h: [-1.7,-1.3,-1.3,-1.3,-1.4,-1.6,-1.3,-0.9,-0.9,-0.9,-1.2,-1.5,-1.1,-0.6,-0.6,-0.5,-0.8,-1.3,-1.1,-0.6,-0.4,-0.2,-0.5,-0.9,-1.1,-0.5,-0.2,0.1,-0.1,-0.5,-1.1,-0.5,-0.3,0,-0.3,-0.7,-1.1,-0.6,-0.5,-0.4,-0.7,-1.1,-1.2,-0.8,-0.8,-0.8,-1.1,-1.5,-1.9,-1.5,-1.5,-1.5,-1.9,-2.3]
  }
};

const design = {
  tone: { wall: 'f2f1ec', trim: 'e8e6de', roof: '8d4236', base: 'c9c7bf', glass: '35434c', door: '5a4a40' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'tile_flat', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-4,-12,18,12,0] },
      h: 3.4,
      color: 'b98a70',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '8d4236' }
    },
    {
      of: { rect: [-4,16,15,10,0] },
      h: 3.4,
      color: 'd8cfc0',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4c8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '8d4236' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 21,
      r: 3.3,
      top: 2.45,
      n: 8,
      color: 'f2f1ec',
      door: { deg: 90, w: 1.1, h: 2.3 },
      windows: { n: 3, deg: 45, from: 7, to: 17, w: 0.55, h: 0.9 },
      gallery: { out: 0.95, style: 'corbel', color: 'e8e7e1' },
      watch: { r: 2.05, h: 2.1, out: 0.6, color: 'f2f1ec' },
      lantern: { r: 1.65, h: 2.2, sill: 0.5, n: 12, color: 'e8e7e1', roof: 'eeede8', top: 'dome', rise: 1.5, vane: true, ball: 0.4 }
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
