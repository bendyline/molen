// Old Lower Lighthouse: The Old Lower Lighthouse on Portland Bill, now a bird observatory: a tall smooth white tapering tower with a flat-roofed white glazed lantern room and black railing, joined to white cottages with slate roofs and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_lower_lighthouse',
  title: 'Old Lower Lighthouse',
  anchor: [-2.4511141,50.5196865],
  heading: -45,
  description: 'The Old Lower Lighthouse on Portland Bill, now a bird observatory: a tall smooth white tapering tower with a flat-roofed white glazed lantern room and black railing, joined to white cottages with slate roofs and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[0.55,-4.7],[12.76,0.28],[14.51,-4.43],[2.56,-9.39]]}], parts: [] };

const design = {
  tone: { wall: 'f3f2ee', trim: 'eceae4', roof: '666a70', base: 'd8d6ce', glass: '2b353c', door: '4a5a52' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.45, lights: [2,2], surround: 'none' },
      base: { h: 0.3 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [4.6,-2.4,4.6,6,-22] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 2.4, w: 0.9, h: 0.45, lights: [2,2], surround: 'none' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, dir: 68, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-1.6,3.2,5.5,3,-45] },
      h: 2.7,
      floors: 1,
      face: { style: 'modern', bay: 1.4, w: 1, h: 0.55 },
      roof: { type: 'flat', parapet: 0.15 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 17,
      r: 3,
      top: 2.2,
      curve: 0.1,
      color: 'f4f3ef',
      door: false,
      windows: { n: 4, deg: [225,315], from: 5, to: 15, w: 0.6, h: 0.8, frame: false },
      gallery: { out: 0.6, style: 'corbel', color: 'eceae4' },
      lantern: { r: 2, h: 1.9, sill: 0.45, n: 12, color: 'eceae4', roof: 'f0eee8', top: 'saucer', rise: 0.55, rod: 0.2, ball: 0.15 }
    },
    {
      t: 'chimneys',
      at: [[5.8,-3.6,8.2,1.6,0.8,-22],[3,-1.6,8.2,0.8,0.8,-22],[11.4,-2.2,7.2,1,0.7,-22]],
      color: 'f3f2ee',
      potColor: 'c8b49a'
    },
    { t: 'door', mass: 2, edge: 0, w: 1, h: 2.1 }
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
