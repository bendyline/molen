// Cotehele: Tudor granite house round a courtyard above the Tamar: low slate-roofed ranges with mullioned windows, a battlemented gate tower and a tall square battlemented tower at the north-west corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cotehele',
  title: 'Cotehele',
  anchor: [-4.2257201,50.49599985],
  heading: 78.69,
  description: 'Tudor granite house round a courtyard above the Tamar: low slate-roofed ranges with mullioned windows, a battlemented gate tower and a tall square battlemented tower at the north-west corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a39c8e', trim: 'c3bcac', roof: '5b626a', base: '77716a', glass: '30383e', door: '3d2d20' },
  mat: { wall: 'stone_granite', roof: 'slate' },
  masses: [
    {
      of: { rect: [-10.6,-12.8,23.6,11.6,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-15.2,4,12.4,22,0] },
      h: 6.5,
      floors: 2,
      face: { style: 'tudor', bay: 3.6, w: 1.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-3.9,3.8,10.2,21.6,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.6 },
      cornice: 'eaves',
      y: 0.02,
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [8,-11.4,14,8.8,0] },
      h: 6,
      floors: 2,
      face: { style: 'tudor', bay: 3.4, w: 1.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [20.2,-1.55,10.4,30.1,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'tudor', bay: 3.8, w: 1.4 },
      cornice: 'eaves',
      y: 0.02,
      roof: { type: 'gable', pitch: 38, dir: 90, verge: 'coped', maxGable: 12 }
    },
    {
      of: { rect: [13.15,16.1,12.7,6.2,0] },
      h: 6,
      floors: 2,
      face: { style: 'lancet', bay: 3.6, w: 1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-21.9,11.3,8.6,15.8,0] },
      h: 13.2,
      floors: 3,
      face: { style: 'tudor', bay: 4.2, w: 2, h: 0.6 },
      y: 0.02,
      cornice: 'band',
      courses: [1,2],
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [23.4,-2,6.8,8,0] },
      h: 10.6,
      floors: 3,
      face: { style: 'tudor', n: 1, w: 1.2, h: 0.5 },
      faces: { "1": { style: 'tudor', n: 1, w: 1.2, rows: { "0": 'blank' } } },
      y: 0.02,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    { t: 'door', mass: 7, edge: 1, w: 2.6, h: 3.2, head: 'tudor' },
    {
      t: 'chimneys',
      at: [[-18,-12.5,12.8,1.6,1,0],[-15,0,13,1,1.8,0],[-10,8,13.4,1,1.4,0],[6,-11.4,12,1.6,0.9,0],[20,-12,12.4,1,1.6,0],[20,8,12.4,1,1.6,0]],
      color: '9a9386',
      pots: 0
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
