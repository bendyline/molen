// Trefriw Woollen Mills: Trefriw Woollen Mills: a three-storey mill of dark rubble stone with three low gables side by side and white bands above each row of wide small-paned windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trefriw_woollen_mills',
  title: 'Trefriw Woollen Mills',
  anchor: [-3.8247025,53.150789],
  heading: -90,
  description: 'Trefriw Woollen Mills: a three-storey mill of dark rubble stone with three low gables side by side and white bands above each row of wide small-paned windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[20.38,-12.81],[-19.73,-13.17],[-19.91,13.15],[20.2,13.33]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '6f6a62', trim: 'e9e7e0', roof: '5d6268', base: '57534c', glass: '4d5a63', door: '4a3a2c' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-13.22,0,13.36,26.3,0] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'modern',
        bay: 4.4,
        w: 2.7,
        h: 1.55,
        sillAt: 0.27,
        lights: [5,4],
        frame: 'e8e6df',
        glass: '56636b',
        head: 'flat'
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 13, dir: 90, over: 0.8, verge: 'board', color: '666b70' }
    },
    {
      of: { rect: [0.15,0,13.36,26.3,0] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'modern',
        bay: 4.4,
        w: 2.7,
        h: 1.55,
        sillAt: 0.27,
        lights: [5,4],
        frame: 'e8e6df',
        glass: '56636b',
        head: 'flat'
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 13, dir: 90, over: 0.8, verge: 'board', color: '666b70' }
    },
    {
      of: { rect: [13.52,0,13.36,26.3,0] },
      h: 9.6,
      floors: 3,
      face: {
        style: 'modern',
        bay: 4.4,
        w: 2.7,
        h: 1.55,
        sillAt: 0.27,
        lights: [5,4],
        frame: 'e8e6df',
        glass: '56636b',
        head: 'flat'
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 13, dir: 90, over: 0.8, verge: 'board', color: '666b70' }
    },
    { of: 'plan', h: 9.6, hidden: true }
  ],
  parts: [
    { t: 'bands', mass: 3, ys: [2.75,5.95,9.05], h: 0.55, d: 0.1, color: 'ebe9e2' },
    { t: 'sign', mass: 3, edge: 2, x: 29, y: 2.78, text: 'TREFRIW WOOLLEN MILL', h: 0.4, color: '1c3f7a' },
    { t: 'chimneys', at: [[-17,-8,12.6,0.9,0.9,0]], pots: 2 }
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
