// Portuguese Historical Museum: The Portuguese Historical Museum in San Jose's History Park, built as an imperio or Holy Ghost chapel: a white weatherboard house with its gable to the front, teal window frames with pointed pediments, a recessed red doorway, a small round window in the gable and the Portuguese name on a white plaque.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'portuguese_historical_museum',
  title: 'Portuguese Historical Museum',
  anchor: [-121.85826029,37.31953578],
  heading: 50.711,
  description: 'The Portuguese Historical Museum in San Jose\'s History Park, built as an imperio or Holy Ghost chapel: a white weatherboard house with its gable to the front, teal window frames with pointed pediments, a recessed red doorway, a small round window in the gable and the Portuguese name on a white plaque.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[7.32,-5.46],[-6.69,-5.58],[-6.59,5.55],[7.09,5.7]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'dcdcd6', trim: '3f7a70', roof: '6f7274', base: 'a8a49c', glass: '34404a', door: '8a3a30' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 4.9,
      floors: 1,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1,
        h: 2.4,
        sillAt: 0.28,
        head: 'flat',
        surround: 'pediment',
        frame: '3f7a70',
        trim: '3f7a70'
      },
      faces: { "3": 'blank' },
      base: { h: 0.5, out: 0.06 },
      quoins: false,
      cornice: 'simple',
      corniceColor: 'dcdcd6',
      roof: { type: 'gable', pitch: 36, over: 0.4, verge: 'board', gables: [1,3] }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2,
      y: 1.4,
      w: 1.05,
      h: 2.45,
      head: 'flat',
      surround: 'pediment',
      lights: [2,4],
      frame: '3f7a70',
      trim: '3f7a70'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.2,
      y: 1.4,
      w: 1.05,
      h: 2.45,
      head: 'flat',
      surround: 'pediment',
      lights: [2,4],
      frame: '3f7a70',
      trim: '3f7a70'
    },
    {
      t: 'door',
      mass: 0,
      edge: 3,
      x: 5.6,
      y: 0.5,
      w: 1.7,
      h: 2.9,
      color: '8a3a30',
      steps: 3,
      surround: '8a3a30',
      hood: 'pediment'
    },
    { t: 'rose', mass: 0, edge: 3, x: 5.6, y: 5.9, r: 0.48, petals: 8 },
    { t: 'box', at: [7.3,0,5.58], size: [0.22,4.9,0.24], color: '3f7a70' },
    { t: 'box', at: [7.3,0,-5.38], size: [0.22,4.9,0.24], color: '3f7a70' },
    { t: 'finial', at: [7.4,0.1], y: 8.9, h: 0.9, kind: 'cross', color: 'e4e2da' },
    { t: 'box', at: [7.34,1.9,2.05], size: [0.08,1.5,1.4], color: 'eeece6' },
    {
      t: 'sign',
      at: [7.4,2.05],
      deg: -90,
      y: 2.45,
      h: 0.22,
      text: 'MUSEU\nHISTORICO\nPORTUGUES',
      color: '1c1c24',
      w: 1.25,
      near: 2
    },
    { t: 'box', at: [7.4,3,2.05], size: [0.04,0.3,0.3], color: '2a3c8c' }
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
