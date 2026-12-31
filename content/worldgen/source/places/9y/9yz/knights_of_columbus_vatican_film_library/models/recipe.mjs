// Knights of Columbus Vatican Film Library: Pius XII Memorial Library, which houses the film library: a red brick slab with tall glass bays, an octagonal glass pavilion and a low round reading room with pale concrete piers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'knights_of_columbus_vatican_film_library',
  title: 'Knights of Columbus Vatican Film Library',
  anchor: [-90.23495512,38.63671505],
  heading: -75.018,
  description: 'Pius XII Memorial Library, which houses the film library: a red brick slab with tall glass bays, an octagonal glass pavilion and a low round reading room with pale concrete piers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a4644c', wall2: 'dcd5c6', trim: 'e4e0d6', roof: '6f6c68', base: 'bdb6a8', glass: '2f3b44' },
  mat: { wall: 'brick', wall2: 'concrete_panel', roof: 'membrane' },
  ground: false,
  masses: [
    {
      of: { rect: [0,-15,73.4,42.4,0] },
      h: 19,
      floors: 5,
      face: { style: 'modern', bay: 9.2, w: 4.2, h: 0.86, sillAt: 0.08, lights: [3,2], frame: 'e4e0d6', surround: 'none' },
      courses: true,
      cornice: 'band',
      corniceColor: 'e4e0d6',
      roof: { type: 'flat', parapet: 0.8, coping: 'e4e0d6' }
    },
    {
      of: { circle: [-2,9,10.5,8,22.5] },
      h: 20.5,
      floors: 4,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.6, h: 0.86, frame: 'ded9cc' },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [5.6,25,10.8,20,0] },
      h: 12.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'curtain', bay: 3.3, h: 0.84, frame: 'ded9cc' },
      courses: [1],
      cornice: 'modern',
      corniceScale: 2,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [25,20,13.6,27,0] },
      h: 15,
      floors: 4,
      face: { style: 'modern', bay: 9.2, w: 4.2, h: 0.86, sillAt: 0.08, lights: [3,2], frame: 'e4e0d6', surround: 'none' },
      courses: true,
      cornice: 'band',
      corniceColor: 'e4e0d6',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [0,-16,34,18,0] },
      y: 19,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: 'ribbon',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'fins', mass: 2, edges: 'all', bay: 3.3, w: 0.45, d: 0.4, y: 0, h: 12.6, color: 'e4e0d6' },
    { t: 'door', mass: 1, edge: 1, w: 3.6, h: 3, lights: 4 }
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
