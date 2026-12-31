// Taunton Castle: Taunton Castle: low ranges of rough brown stone with battlements, a round corner tower, a hall wall with pointed windows, a golden stone gatehouse arch and stone roofs on the great hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taunton_castle',
  title: 'Taunton Castle',
  anchor: [-3.1047079,51.0159027],
  heading: 0.643501,
  description: 'Taunton Castle: low ranges of rough brown stone with battlements, a round corner tower, a hall wall with pointed windows, a golden stone gatehouse arch and stone roofs on the great hall behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 42,
  ground: false,
  tone: { wall: 'a89072', wall2: 'ba9660', trim: 'cdb58a', roof: '6a5a50', base: '8a7862', glass: '2e3238', door: '4a3426' },
  mat: { wall: 'stone_drywall', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-11.8,-2.6,50,13.6,-6.5] },
      h: 8,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 1.8, h: 0.5, trim: 'c9a86c', frame: 'e4dcc8' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 42, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [22.5,-10.3,29,13,0] },
      y: 0.02,
      h: 7,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 1.8, h: 0.5, trim: 'c9a86c', frame: 'e4dcc8' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 38, over: 0.3 }
    },
    {
      of: { rect: [-23,21,26,8.6,30] },
      y: 0.03,
      h: 8.6,
      floors: 2,
      face: { style: 'gothic', bay: 4.2, w: 1.2, h: 0.62, trim: 'cdb58a', frame: 'e4dcc8' },
      faces: {  },
      base: false,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1, gap: 0.9, h: 0.75 } }
    },
    {
      of: { rect: [2,35.5,14,8.6,30] },
      y: 0.04,
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 1.8, h: 0.5, trim: 'c9a86c', frame: 'e4dcc8' },
      base: false,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1, gap: 0.9, h: 0.75 } }
    },
    {
      of: { rect: [9.5,40,8,10,30] },
      y: 0.05,
      h: 8,
      floors: 2,
      face: { style: 'tudor', bay: 4.6, w: 1.8, h: 0.5, trim: 'c9a86c', frame: 'e4dcc8' },
      cornice: 'eaves',
      base: false,
      roof: { type: 'gable', pitch: 44, dir: 120, over: 0.3 }
    },
    {
      of: { rect: [-8.6,30.4,8.4,9.8,30] },
      y: 0.06,
      h: 11,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3, w: 1.3, h: 0.4, sillAt: 0.45, n: 2, rows: { "0": 'blank' } },
      base: false,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1, gap: 0.9, h: 0.75 } }
    },
    {
      of: { circle: [-35,14.6,5,16,0] },
      y: 0.07,
      h: 10,
      floors: 2,
      face: { style: 'gothic', bay: 3.6, w: 1.1, h: 0.55, n: 1 },
      base: false,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 1, gap: 0.9, h: 0.75 } }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 4, h: 4.6, steps: 0, head: 'pointed', surround: 'arch', color: '2a2420' },
    { t: 'turret', mass: 5, corner: 1, w: 2.6, h: 4, y: 9.6 },
    { t: 'flag', at: [-8.6,30.4], y: 11.5, h: 5 },
    { t: 'chimneys', at: [[-26,-1,15.4,1.1,0.8,-6.5],[2,-4.4,15.4,1.1,0.8,-6.5],[30,-10.3,13.6,1.1,0.8]] }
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
