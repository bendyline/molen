// Kaw Mission: A two-storey limestone mission school with tall stone chimneys at the gable ends and a white columned porch on one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaw_mission',
  title: 'Kaw Mission',
  anchor: [-96.4939587,38.6659437],
  heading: 0.593412,
  description: 'A two-storey limestone mission school with tall stone chimneys at the gable ends and a white columned porch on one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'c6b899', trim: 'eae8e0', roof: '6b625a', base: '9d927d', glass: '303639', door: '4a3a30' },
  mat: { wall: 'stone_limestone', roof: 'shingle_cedar', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-7.2,4.9],[7.2,4.9],[7.2,-4.9],[-7.2,-4.9]] },
      h: 6,
      floors: 2,
      face: { bay: 2.8, w: 1, h: 0.55, lights: [2,3], surround: 'flat' },
      faces: { "3": { bay: 2.6, w: 0.9, h: 0.55, surround: 'flat' } },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.35 }
    },
    {
      of: { ring: [[2,-4.9],[7.2,-4.9],[7.2,-10],[2,-10]] },
      h: 2.9,
      y: 0.02,
      floors: 1,
      color: 'e4e2da',
      face: { bay: 2.4, w: 0.9 },
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edge: 3, depth: 3, h: 3.1, bay: 2.7, r: 0.2, roofColor: '7c4a3e', rise: 0.9 },
    { t: 'portico', mass: 0, edge: 0, u: 0.7, w: 2.2, depth: 1.2, h: 3, n: 2, r: 0.12, ped: 0.8, back: 0.4 },
    { t: 'door', mass: 0, edge: 0, u: 0.7, w: 1.2, h: 2.4 },
    { t: 'window', mass: 0, edge: 3, y: 7, w: 0.8, h: 1.1, surround: 'flat' },
    {
      t: 'chimneys',
      at: [[-6.75,-2.1,11.4,1,1.5],[-6.75,2.1,11.4,1,1.5],[6.75,-2.1,11.4,1,1.5],[6.75,2.1,11.4,1,1.5]],
      color: 'b9ad93',
      pots: false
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
