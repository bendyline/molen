// Pearl S. Buck Birthplace: The Stulting House near Hillsboro, a large white wooden house with a dark hipped roof, two brick chimneys and a two-storey porch in the middle of its front. An old log barn stands behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pearl_s_buck_birthplace',
  title: 'Pearl S. Buck Birthplace',
  anchor: [-80.2038874,38.1417831],
  heading: 0.641306,
  description: 'The Stulting House near Hillsboro, a large white wooden house with a dark hipped roof, two brick chimneys and a two-storey porch in the middle of its front. An old log barn stands behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-6.89,-5.88],[-6.68,6.01],[6.89,5.88],[6.87,-5.86]] },
    { ring: [[-0.2,-38.39],[-9.31,-38.75],[-9.65,-19.07],[-0.91,-19]] }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: {
    wall: 'f1f0ea',
    wall2: '6f5a48',
    trim: 'fbfaf5',
    roof: '565a5c',
    roof2: '857c6e',
    base: '9c9385',
    glass: '37444b',
    door: '3f5a4a'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_log',
    trim: 'wood_painted_lap',
    roof: 'metal_standing_seam',
    roof2: 'shingle_cedar',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: [3.7,3.4],
      face: { style: 'georgian', bay: 2.9, w: 1, h: 0.58, lights: [2,2], surround: 'flat' },
      base: { h: 0.8, out: 0.06 },
      cornice: 'classical',
      corniceScale: 0.6,
      roof: { type: 'hip', pitch: 31, over: 0.35 }
    },
    {
      of: 'plan:1',
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.7, slot: 'roof2', color: '857c6e', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 1,
      w: 5.2,
      depth: 2.5,
      y: 0.8,
      h: 6.5,
      n: 4,
      r: 0.15,
      order: 'square',
      ped: 0,
      rail: 1,
      steps: 5
    },
    { t: 'balcony', mass: 0, edge: 1, w: 5, depth: 2.3, y: 4.05, color: 'fbfaf5', rail: 'fbfaf5' },
    { t: 'door', mass: 0, edge: 1, y: 0.8, w: 1.3, h: 2.5, lights: [2,3] },
    { t: 'door', mass: 0, edge: 1, y: 4.1, w: 1.1, h: 2.3, lights: [2,3] },
    { t: 'chimneys', slot: 'trim', color: '9a4c38', at: [[-3.6,0.2,12.1,1,0.8],[3.6,0.2,12.1,1,0.8]], pots: 0 },
    { t: 'relief', mass: 1, edge: 3, w: 3.4, y: 0.1, h: 2.7, d: 0.08, slot: 'glass', color: '2a231d' },
    { t: 'relief', mass: 1, edge: 3, x: 12.3, w: 1.7, y: 0.1, h: 2.6, d: 0.2, slot: 'wall2', color: '8a5f3e' }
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
