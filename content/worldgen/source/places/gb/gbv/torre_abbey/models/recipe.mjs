// Torre Abbey: Torre Abbey in Torquay: a pale three-storey Georgian south front between battlemented wings, the steep-roofed medieval guest hall and a square battlemented tower with a clock face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'torre_abbey',
  title: 'Torre Abbey',
  anchor: [-3.54067038,50.46399703],
  heading: -29.745,
  description: 'Torre Abbey in Torquay: a pale three-storey Georgian south front between battlemented wings, the steep-roofed medieval guest hall and a square battlemented tower with a clock face.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 11,
  ground: false,
  tone: { wall: 'd8d0bf', wall2: 'a89886', trim: 'ebe4d4', roof: '5d646c', base: '8d7c6c', glass: '333d45', door: '30343a' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-0.6,12.05,21.2,12.7,0] },
      h: 11,
      floors: [4,3.6,3.2],
      face: { style: 'georgian', bay: 2.9, w: 1.15 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-17.75,10,13.1,14,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [-28.65,20.25,8.7,14.5,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      y: 0.02,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [-26.25,1.75,12.5,22.5,0] },
      h: 7.5,
      floors: 2,
      slot: 'wall2',
      face: { style: 'gothic', bay: 4, w: 1.2 },
      y: 0.02,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [13.5,11.35,7,11.3,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [24.25,19,14.5,11,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.1 },
      y: 0.02,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.6 } }
    },
    {
      of: { rect: [17,9.6,14,7.8,0] },
      h: 6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'gothic', bay: 3.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0 }
    },
    {
      of: { rect: [-9.5,-10.65,9,32.7,0] },
      h: 6.8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'gothic', bay: 3.6, w: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90 }
    },
    {
      of: { rect: [-17.75,0.75,7.5,7.5,0] },
      h: 15,
      floors: 3,
      color: 'cbb89a',
      face: { style: 'tudor', n: 1, w: 1.6, h: 0.55 },
      y: 0.02,
      cornice: 'band',
      courses: [2],
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.7, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 1.6, h: 2.9, head: 'flat', hood: 'pediment', steps: 4 },
    { t: 'balcony', mass: 0, edge: 2, y: 4.2, w: 19, depth: 0.5 },
    { t: 'clock', mass: 8, edge: 2, y: 12.8, r: 0.9 },
    { t: 'wall', path: [[-45,33],[-45,3],[-36,-12]], thick: 0.8, h: 3.6, color: '8d7a68' }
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
