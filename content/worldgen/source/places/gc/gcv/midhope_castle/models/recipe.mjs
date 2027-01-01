// Midhope Castle: Midhope Castle near South Queensferry, the Lallybroch of Outlander: a tall rubble-stone tower house with steep slate roofs, tall chimney gables and corbelled corner turrets, a slightly lower range beside it, and in front a courtyard gateway with a round arch, carved panel and ball finials.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'midhope_castle',
  title: 'Midhope Castle',
  anchor: [-3.4878148,55.99214274],
  heading: 6.84277341,
  description: 'Midhope Castle near South Queensferry, the Lallybroch of Outlander: a tall rubble-stone tower house with steep slate roofs, tall chimney gables and corbelled corner turrets, a slightly lower range beside it, and in front a courtyard gateway with a round arch, carved panel and ball finials.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '9a866a', roof: '50555c', base: '86725a', trim: 'a8957a', glass: '22262a', door: '3a2c20' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-7.825,0.2749999999999999,9.65,8.95,0] },
      h: 14.2,
      floors: 5,
      face: {
        style: 'cottage',
        bay: 3.3,
        w: 0.75,
        h: 1.2,
        sillAt: 0.34,
        frame: '4a4438',
        surround: 'flat',
        trim: 'a8957a',
        lights: [2,3],
        edge: 1.3
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 47, dir: 0, over: 0.1, verge: 'coped', gableColor: '9a866a', color: '50555c', maxGable: 14 }
    },
    {
      of: { rect: [4.95,0.17499999999999982,15.9,8.85,0] },
      h: 11,
      floors: 4,
      face: {
        style: 'cottage',
        bay: 3.3,
        w: 0.75,
        h: 1.2,
        sillAt: 0.34,
        frame: '4a4438',
        surround: 'flat',
        trim: 'a8957a',
        lights: [2,3],
        edge: 1.3
      },
      faces: {
        "1": {
          style: 'cottage',
          bay: 6,
          w: 0.75,
          h: 1.2,
          sillAt: 0.34,
          frame: '4a4438',
          surround: 'flat',
          trim: 'a8957a',
          lights: [2,3],
          edge: 1.3
        }
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.1, verge: 'coped', gableColor: '9a866a', color: '50555c', maxGable: 14 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-12.1,0.3,21.4,0.9,2],[-3.6,0.3,21.4,0.9,2],[12.3,0.2,17.6,0.9,2],[2.5,0.2,16.8,0.8,1.4]],
      pots: 2,
      color: '9a866a'
    },
    {
      t: 'turned',
      at: [-12.55,4.6],
      color: '9a866a',
      layers: [[9.6,0.35],[10.2,0.85],[10.7,1.25],[13.2,1.25],[13.399999999999999,1.42],[13.6,1.2]]
    },
    { t: 'turned', at: [-12.55,4.6], color: '50555c', slot: 'roof', layers: [[13.6,1.3],[15.2,0.05]] },
    { t: 'box', at: [-12.55,11.6,5.8], size: [0.45,0.8,0.12], color: '201c18' },
    {
      t: 'turned',
      at: [-3,4.8],
      color: '9a866a',
      layers: [[10.4,0.35],[11,0.85],[11.5,1.25],[14,1.25],[14.2,1.42],[14.4,1.2]]
    },
    { t: 'turned', at: [-3,4.8], color: '50555c', slot: 'roof', layers: [[14.4,1.3],[16,0.05]] },
    { t: 'box', at: [-3,12.4,6], size: [0.45,0.8,0.12], color: '201c18' },
    { t: 'door', mass: 0, edge: 0, x: 6.8, w: 1.1, h: 2.1, color: '3a2c20', surround: 'pediment' },
    {
      t: 'gate',
      at: [1.6,9.6],
      w: 7.2,
      h: 7,
      thick: 1.1,
      arches: [{"x":0,"w":3.3,"h":4.3,"head":"round"}],
      crenel: false,
      color: 'a8957a'
    },
    { t: 'box', at: [1.6,7,9.6], size: [7.8,0.35,1.5], color: 'b09c80' },
    { t: 'box', at: [1.6,5,10.2], size: [1.4,1.4,0.12], color: '8a6a50' },
    { t: 'box', at: [1.6,4.85,10.22], size: [1.8,0.15,0.16], color: 'b09c80' },
    { t: 'box', at: [1.6,6.4,10.22], size: [1.8,0.2,0.16], color: 'b09c80' },
    { t: 'finial', at: [-1.8,9.6], y: 7.35, kind: 'ball', h: 0.9, color: 'a8957a' },
    { t: 'finial', at: [1.6,9.6], y: 7.35, kind: 'ball', h: 0.9, color: 'a8957a' },
    { t: 'finial', at: [5,9.6], y: 7.35, kind: 'ball', h: 0.9, color: 'a8957a' },
    {
      t: 'wall',
      path: [[-2,9.6],[-4.8,9.3],[-4.8,4.9]],
      h: [5.4,5.4,5.4],
      thick: 0.8,
      color: '8e765c',
      ragged: 0.04,
      step: 1.4
    },
    {
      t: 'wall',
      path: [[5.2,9.6],[13.2,9.3],[13.2,4.8]],
      h: [3.8,3.4,3.4],
      thick: 0.8,
      color: '8e765c',
      ragged: 0.04,
      step: 1.4
    },
    { t: 'wall', path: [[-12.6,0],[-24,1],[-26,9]], h: 2, thick: 0.6, color: '8e765c' },
    { t: 'ivy', path: [[-4.6,10.1],[-2.6,10.3]], w: 2, h: 1.8, y: 4, color: '5a6a38' }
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
