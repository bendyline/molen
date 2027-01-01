// Portland Castle: Low fan-shaped Henrician artillery fort of pale Portland stone: a curved gun battery with rounded merlons toward the sea and a taller keep block behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'portland_castle',
  title: 'Portland Castle',
  anchor: [-2.44674187,50.56825688],
  heading: 111.25050551,
  description: 'Low fan-shaped Henrician artillery fort of pale Portland stone: a curved gun battery with rounded merlons toward the sea and a taller keep block behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.09,3.97],[13.46,-15.5],[4.04,-17.74],[-2.03,-16.6],[-8.13,-12.41],[-11.63,-6.76],[-13.23,-1.46],[-12.5,6.19],[-7.92,13.77],[-1.02,17.39]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'b3b0a6', trim: 'a5a298', roof: '8c8a82', base: '9d9a90', glass: '2a2f34', door: '4a3a2a' },
  mat: { wall: 'stone_limestone', roof: 'gravel', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: [3.6,3],
      face: { style: 'slits', bay: 4.6, w: 1.1, h: 0.3 },
      base: { h: 0.6, out: 0.35 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1, crenel: { w: 2.6, gap: 1, h: 0.55 } }
    },
    {
      of: { ring: [[12.9,3.6],[13.2,-6.5],[5,-8],[-6.5,8],[-1,17]] },
      h: 9.8,
      floors: [3.6,3,3.2],
      face: { style: 'modern', bay: 4.4, w: 0.9, h: 0.5 },
      courses: [1,2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 2.2, gap: 1, h: 0.6 } }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-4.5,-4.5],
      y: 6.6,
      r: 3.6,
      n: 'round',
      drum: 0.4,
      rise: 1.5,
      shape: 'saucer',
      wins: 0,
      finial: false,
      color: '9d9a90',
      roofSlot: 'wall'
    },
    { t: 'chimneys', at: [[3,6,12,1.1,0.9]], color: 'a9a69c' },
    { t: 'door', mass: 1, edge: 0, u: 0.5, w: 1.5, h: 2.4, head: 'round' }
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
