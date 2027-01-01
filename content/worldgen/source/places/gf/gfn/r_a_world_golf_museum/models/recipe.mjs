// R&A World Golf Museum: The golf museum on Bruce Embankment in St Andrews: a low pavilion with a golden sandstone ground floor on square piers, a fully glazed dark upper floor and a wide overhanging grey hipped roof with a timber edge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'r_a_world_golf_museum',
  title: 'R&A World Golf Museum',
  anchor: [-2.8014672,56.3439438],
  heading: 90,
  description: 'The golf museum on Bruce Embankment in St Andrews: a low pavilion with a golden sandstone ground floor on square piers, a fully glazed dark upper floor and a wide overhanging grey hipped roof with a timber edge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[17.83,22.56],[13.03,16.93],[13.36,14.45],[13.53,-28.57],[6.25,-27.58],[1.94,-27.42],[1.61,-21.95],[-1.04,-21.95],[-0.7,-23.94],[-8.65,-25.59],[-10.3,-17.49],[-6.33,-16.82],[-7.49,7],[-10.96,6.34],[-11.79,9.82],[-8.65,10.48],[-8.65,15.28],[-10.96,15.28],[-17.58,21.73],[-11.46,28.18],[11.54,28.68]]
    }
  ],
  parts: []
};

const design = {
  front: 19,
  ground: false,
  tone: { wall: 'd2b684', trim: 'c8a878', roof: '8e949a', base: 'a89270', glass: '405a6c', door: '2a3034', wall2: '33373a' },
  mat: { wall: 'stone_sandstone', wall2: 'metal_painted', roof: 'metal_standing_seam', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      grow: -0.5,
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 2.6, h: 0.66, sillAt: 0.14 },
      pilasters: { bay: 4.4, w: 0.9, d: 0.5, caps: false },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: -0.9,
      y: 4,
      h: 3.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.6, frame: '23262a' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: 1.1,
      y: 7.3,
      h: 0.45,
      floors: 1,
      face: 'blank',
      color: '7a5436',
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, top: 10.6, over: 0.15 }
    }
  ],
  parts: [
    { t: 'balcony', mass: 1, edge: 19, w: 8, depth: 0.9, y: 0, color: '33373a' },
    { t: 'door', mass: 0, edge: 19, u: 0.45, w: 3, h: 2.9 },
    { t: 'relief', mass: 0, edge: 19, u: 0.45, w: 6, y: 3.1, h: 0.5, d: 0.12, color: '6a5434', slot: 'trim' }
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
