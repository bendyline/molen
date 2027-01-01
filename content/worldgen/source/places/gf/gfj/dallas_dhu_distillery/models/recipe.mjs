// Dallas Dhu Distillery: Dallas Dhu, a Victorian malt distillery near Forres kept as a museum: low white ranges with gray slate roofs, a kiln with a pagoda vent, a square chimney of red brick, and beside them the bonded warehouse with one wide gable and five small ones in a row.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dallas_dhu_distillery',
  title: 'Dallas Dhu Distillery',
  anchor: [-3.61417598,57.58973712],
  heading: 78,
  description: 'Dallas Dhu, a Victorian malt distillery near Forres kept as a museum: low white ranges with gray slate roofs, a kiln with a pagoda vent, a square chimney of red brick, and beside them the bonded warehouse with one wide gable and five small ones in a row.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36.2,
    z: -20.7,
    step: 6,
    nx: 15,
    h: [-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.4,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0,0,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0,0.1,0.1,0.1,0.1,0.2,0.1,0.1,0.1,0,0.1,0.1,0.1,0.1,0.2,0.2,0.2,0.2,0.3,0.3,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.3,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.3,0.4,0.3,0.3,0.4,0.4,0.4,0.4,0.4,0.5,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.4,0.4,0.4,0.5,0.5,0.5,0.5,0.5,0.6,0.5,0.6,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.5,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.7,0.7,0.6,0.6,0.6,0.6,0.6,0.6,0.7,0.7,0.7,0.6,0.9,0.9,0.8,0.8,0.8,0.7,0.7,0.7,0.7,0.7,0.8,0.8,0.8,0.7,0.7,1.1,1.1,1,1,0.9,0.9,0.9,0.8,0.9,0.9,0.9,0.9,0.8,0.8,0.8,1.3,1.2,1.2,1.2,1.1,1.1,1,1,1,1,1,1,1,0.9,0.9,1.5,1.4,1.4,1.3,1.4,1.4,1.3,1.3,1.2,1.1,1.1,1.1,1.1,1.1,1.1,1.7,1.7,1.6,1.6,1.6,1.6,1.6,1.5,1.5,1.4,1.3,1.3,1.3,1.3,1.2,1.9,1.9,1.9,1.8,1.8,1.8,1.8,1.8,1.7,1.7,1.6,1.6,1.5,1.5,1.4,2.1,2.1,2.1,2.1,2.1,2,2,2,2,1.9,1.9,1.8,1.8,1.7,1.6,2.3,2.3,2.3,2.3,2.3,2.3,2.2,2.3,2.2,2.2,2.1,2.1,2,2,1.9,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.5,2.4,2.4,2.3,2.3,2.2,2.2,2.6,2.7,2.7,2.7,2.7,2.7,2.7,2.7,2.7,2.6,2.6,2.5,2.5,2.5,2.4,2.8,2.8,2.9,2.9,2.8,2.8,2.9,2.9,2.8,2.8,2.8,2.7,2.7,2.7,2.7]
  }
};

const design = {
  front: 1,
  stack: false,
  tone: { wall: 'eeebe2', trim: 'eeebe2', roof: '6b6d6e', base: '8a867d', glass: '333c41', door: '6b3b30', metal: '34393b' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'slate', base: 'stone_ashlar', metal: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-32.1,-6.4],[29.8,-6.4],[29.8,-16.4],[-32.1,-16.4]] },
      h: 5,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.12, gableColor: 'eeebe2', verge: 'none' }
    },
    {
      of: { ring: [[18.4,27.3],[29.9,27.3],[29.9,-7.5],[18.4,-7.5]] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.12, gableColor: 'eeebe2', verge: 'none' },
      y: 0.01
    },
    {
      of: { ring: [[-7,11.5],[2.5,11.5],[2.5,-7],[-7,-7]] },
      h: 4.3,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.12, gableColor: 'eeebe2', verge: 'none' },
      y: 0.02
    },
    {
      of: { ring: [[-32,16.1],[-21.2,16.1],[-21.2,-7],[-32,-7]] },
      h: 4.3,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.12, gableColor: 'eeebe2', verge: 'none' },
      y: 0.03
    },
    {
      of: { ring: [[-14.3,-1.8],[-10,-1.8],[-10,-7],[-14.3,-7]] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.12, gableColor: 'eeebe2', verge: 'none' },
      y: 0.04
    },
    {
      of: { ring: [[-11,28.3],[1.9,28.3],[1.9,21.5],[-11,21.5]] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.15, color: '7a4a38', gableColor: '4a4642' },
      color: '4a4642'
    },
    {
      of: { rect: [24.1,-11.6,9.8,9.8,0] },
      y: 0.05,
      h: 7.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-13.4,90],[40.7,90],[40.7,69.5],[-13.4,69.5]] },
      h: 5.2,
      floors: 1,
      face: { style: 'cottage', bay: 9, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 27, over: 0.05, gables: [1,3], gableColor: 'eeebe2', maxGable: 24, verge: 'none' },
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[-14.5,41.1],[39.9,41.1],[39.9,34],[-14.5,34]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 9, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.02, gables: [1,3], gableColor: 'eeebe2', verge: 'none' },
      y: 0,
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[-14.5,48.2],[39.9,48.2],[39.9,41.1],[-14.5,41.1]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 9, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.02, gables: [1,3], gableColor: 'eeebe2', verge: 'none' },
      y: 0.01,
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[-14.5,55.3],[39.9,55.3],[39.9,48.2],[-14.5,48.2]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 9, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.02, gables: [1,3], gableColor: 'eeebe2', verge: 'none' },
      y: 0.02,
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[-14.5,62.4],[39.9,62.4],[39.9,55.3],[-14.5,55.3]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 9, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.02, gables: [1,3], gableColor: 'eeebe2', verge: 'none' },
      y: 0.03,
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { ring: [[-14.5,69.5],[39.9,69.5],[39.9,62.4],[-14.5,62.4]] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 9, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.02, gables: [1,3], gableColor: 'eeebe2', verge: 'none' },
      y: 0.04,
      faces: { "1": 'blank', "3": 'blank' }
    },
    {
      of: { rect: [8.2,4.7,7.3,6,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 5, w: 0.9, h: 0.36, sillAt: 0.36, lights: [2,2], surround: 'none', frame: '34393b' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.1, gableColor: 'eeebe2' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [24.1,-11.6],
      n: 4,
      deg: 45,
      slot: 'roof',
      color: '6b6d6e',
      layers: [[7.2,7.28319984622144],[9.27,3.8470144430454125],[11.8,1.3435028842544403]]
    },
    {
      t: 'turned',
      at: [24.1,-11.6],
      n: 4,
      deg: 45,
      slot: 'metal',
      color: '34393b',
      layers: [[11.8,1.2091525958289964],[13.3,1.2091525958289964]]
    },
    {
      t: 'turned',
      at: [24.1,-11.6],
      n: 4,
      deg: 45,
      slot: 'metal',
      color: '34393b',
      layers: [[13.3,2.149604614807105],[13.850000000000001,1.0748023074035524],[14.600000000000001,0.3493107499061545],[14.9,0.08]]
    },
    {
      t: 'rods',
      slot: 'metal',
      color: '34393b',
      near: 1,
      lines: [[[24.1,14.700000000000001,-11.6],[24.1,15.8,-11.6],0.06]]
    },
    {
      t: 'turned',
      at: [13,9.4],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '9c5e45',
      layers: [[-0.5,2.121320343559643],[0.9,2.121320343559643],[1.1,1.7677669529663689],[18.4,1.3010764773832475],[18.6,1.48492424049175],[19.4,1.48492424049175]]
    },
    { t: 'door', at: [39.93,37.55], deg: -90, w: 2, h: 2.4, color: 'b79a72' },
    { t: 'door', at: [39.93,51.75], deg: -90, w: 2, h: 2.4, color: 'b79a72' },
    { t: 'door', at: [39.93,65.9], deg: -90, w: 2, h: 2.4, color: 'b79a72' },
    { t: 'door', at: [40.74,79.8], deg: -90, w: 2.6, h: 2.8, color: 'b79a72' },
    { t: 'door', mass: 1, edge: 1, x: 9, w: 1.6, h: 2.3 },
    { t: 'door', mass: 1, edge: 1, x: 24, w: 1.6, h: 2.3 },
    { t: 'door', mass: 0, edge: 2, x: 20, w: 2, h: 2.4 }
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
