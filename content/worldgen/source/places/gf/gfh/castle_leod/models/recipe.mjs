// Castle Leod: Tower house of the Mackenzies near Strathpeffer, built about 1600: two joined blocks of pinkish rubble with a corbelled, battlemented parapet and round corner turrets, and lower later wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_leod',
  title: 'Castle Leod',
  anchor: [-4.5349596,57.5984922],
  heading: 0.478008,
  description: 'Tower house of the Mackenzies near Strathpeffer, built about 1600: two joined blocks of pinkish rubble with a corbelled, battlemented parapet and round corner turrets, and lower later wings behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.2,
    z: -25.9,
    step: 6,
    nx: 7,
    h: [6.5,5.4,4.2,3.1,2.1,1.1,0.3,5.7,4.5,3.4,2.3,1.4,0.5,-0.2,4.9,3.8,2.7,1.6,0.7,-0.1,-0.8,4,3,1.9,0.9,0,-0.7,-1.3,3.2,2.1,1.2,0.2,-0.5,-1.2,-1.9,2.4,1.3,0.5,-0.4,-1.1,-1.8,-2.4,1.6,0.6,-0.3,-1,-1.8,-2.4,-3,0.9,-0.1,-1,-1.7,-2.3,-2.9,-3.4,0.2,-0.8,-1.5,-2.3,-2.8,-3.4,-3.9,-0.6,-1.4,-2.1,-2.8,-3.4,-3.9,-4.3]
  }
};

const design = {
  front: 10,
  tone: { wall: 'c9b092', wall2: 'cdbb9f', roof: '6d6a62', trim: 'b89478', base: 'a08f76', glass: '333c42', door: '5a3a28' },
  mat: { wall: 'stone_sandstone', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-8.3,11.2,9.3,15.4,0] },
      h: 13.5,
      floors: [3.4,3.1,2.9,2.2,1.9],
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.05,
        h: 0.46,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { w: 0.5, h: 0.3 }, "4": { w: 0.6, h: 0.3 } }
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.6, h: 0.55 } }
    },
    {
      of: { ring: [[-3.7,21.6],[6,21.6],[6,14.9],[8,14.9],[8,3],[-3.7,3]] },
      h: 13.9,
      floors: [3.4,3.1,2.9,2.4,2.1],
      face: {
        style: 'cottage',
        bay: 3.8,
        w: 1.05,
        h: 0.46,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { w: 0.5, h: 0.3 }, "4": { w: 0.6, h: 0.3 } }
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.6, h: 0.55 } }
    },
    {
      of: { rect: [-7.2,11,9.6,8.4,0] },
      y: 13.4,
      h: 0.9,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', dir: 0, pitch: 44, over: 0.1, verge: 'stepped' }
    },
    {
      of: { rect: [1.2,12,7,16.8,0] },
      y: 13.8,
      h: 0.9,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', dir: 90, pitch: 46, over: 0.1, verge: 'stepped' }
    },
    {
      of: { ring: [[-5.9,5],[8,5],[8,-21.5],[-6,-21.6],[-5.9,-13.8],[-4,-13.7],[-4,-6.1],[-5.6,-6.1]] },
      h: 8.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.15, verge: 'coped', maxGable: 18 }
    }
  ],
  parts: [
    { t: 'turret', at: [-12.6,18.6], y: 10.2, w: 2.7, h: 4.7, corbel: true, stages: 1, top: 'crenel', parapet: 0.8 },
    { t: 'turret', at: [-4.6,18.6], y: 11.2, w: 1.9, h: 3.6, corbel: true, stages: 1, top: 'crenel', parapet: 0.8 },
    { t: 'turret', at: [-3.4,21.3], y: 9.9, w: 3.2, h: 5.3, corbel: true, stages: 1, top: 'crenel', parapet: 0.8 },
    { t: 'turret', at: [5.8,21.4], y: 10.8, w: 2.5, h: 4.4, corbel: true, stages: 1, top: 'crenel', parapet: 0.8 },
    { t: 'turret', at: [7.7,3.4], y: 10.6, w: 2.5, h: 4.6, corbel: true, stages: 1, top: 'cone', topH: 2.6 },
    { t: 'dormers', mass: 2, edges: [0], n: 2, w: 1.3, h: 1.3, in: 0.5 },
    { t: 'dormers', mass: 3, edges: [1,3], n: 2, w: 1.3, h: 1.3, in: 0.5 },
    {
      t: 'chimneys',
      at: [[-11.6,11,20,0.9,2.2],[1.2,4,20.6,2.4,0.9],[1.1,-21,14.6,2,0.8],[1.1,-8,14.4,1.8,0.8]],
      color: 'c9b092'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.84, w: 1.4, h: 2.4, head: 'round', steps: 4, surround: 'flat' }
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
