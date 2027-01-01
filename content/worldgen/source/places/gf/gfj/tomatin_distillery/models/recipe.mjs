// Tomatin distillery: The main buildings of the Tomatin distillery in the hills south of Inverness, a cluster of plain gabled halls that grew to be one of the largest in Scotland. Pale rendered walls stand under gray sheet roofs, with the high still house on the east side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tomatin_distillery',
  title: 'Tomatin distillery',
  anchor: [-4.0097791,57.3390471],
  heading: -0.409317,
  description: 'The main buildings of the Tomatin distillery in the hills south of Inverness, a cluster of plain gabled halls that grew to be one of the largest in Scotland. Pale rendered walls stand under gray sheet roofs, with the high still house on the east side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -55.5,
    z: -48.7,
    step: 6,
    nx: 20,
    h: [-2.5,-2.3,-2.2,-2,-1.8,-1.7,-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-1,-0.9,-0.8,-0.8,-0.7,-0.6,-0.4,-2.3,-2.2,-2,-1.8,-1.6,-1.5,-1.5,-1.3,-1.2,-1.1,-1,-1,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.2,-2.2,-2,-1.8,-1.6,-1.4,-1.4,-1.3,-1.1,-1,-0.9,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-2.1,-1.9,-1.7,-1.5,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,-1.9,-1.7,-1.5,-1.3,-1.2,-1,-1,-0.9,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.3,-0.1,0,0.1,0.2,0.3,-1.8,-1.6,-1.4,-1.2,-1.1,-0.9,-0.8,-0.7,-0.5,-0.4,-0.4,-0.3,-0.2,-0.2,-0.1,0.1,0.2,0.3,0.4,0.5,-1.7,-1.5,-1.2,-1.1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.1,0.3,0.4,0.4,0.6,0.7,-1.6,-1.3,-1.1,-1,-0.8,-0.7,-0.5,-0.4,-0.2,-0.1,0,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.9,-1.4,-1.2,-1,-0.8,-0.7,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.5,0.7,0.8,1,1.1,-1.3,-1,-0.9,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,1,1.1,1.2,-1.2,-1,-0.7,-0.6,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.5,0.6,0.7,0.7,0.8,1,1.1,1.2,1.4,-1,-0.8,-0.6,-0.4,-0.3,-0.1,0,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.3,1.4,1.6,-0.8,-0.6,-0.5,-0.3,-0.2,0,0.1,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.2,1.3,1.5,1.6,1.8,-0.7,-0.5,-0.3,-0.2,0,0.1,0.3,0.4,0.5,0.6,0.7,0.9,0.9,1,1.2,1.3,1.5,1.6,1.8,1.9,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,1,1.1,1.2,1.3,1.5,1.6,1.8,1.9,2.1,-0.4,-0.2,-0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,1,1.1,1.2,1.3,1.4,1.6,1.7,1.9,2.1,2.3,-0.3,-0.1,0,0.2,0.3,0.5,0.6,0.7,0.8,0.9,1.1,1.2,1.3,1.4,1.6,1.8,1.9,2.1,2.3,2.5,-0.1,0,0.2,0.3,0.5,0.6,0.7,0.8,0.9,1.1,1.2,1.3,1.4,1.6,1.8,2,2.2,2.3,2.5,2.8,0,0.1,0.3,0.4,0.6,0.7,0.9,1,1.1,1.2,1.4,1.5,1.6,1.8,2,2.2,2.4,2.6,2.8,3]
  }
};

const design = {
  front: 9,
  tone: {
    wall: 'd9d5ca',
    wall2: 'a9a597',
    roof: '757e83',
    trim: 'c5c0b2',
    base: '8f8b82',
    glass: '35424a',
    door: '45545a',
    metal: 'c2c7c8'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_ashlar',
    roof: 'metal_standing_seam',
    trim: 'stone_sandstone',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: { rect: [26.2,11.274999999999999,10.600000000000001,60.05,0] },
      h: 11.4,
      floors: 3,
      face: { style: 'cottage', bay: 5, w: 1.5, h: 0.42, lights: [2,2], surround: 'none' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.25, verge: 'board' }
    },
    {
      of: { rect: [36.7,11.274999999999999,10.600000000000001,60.05,0] },
      h: 10,
      floors: 3,
      face: { style: 'cottage', bay: 5, w: 1.5, h: 0.42, lights: [2,2], surround: 'none' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.25, verge: 'board' }
    },
    {
      of: { rect: [47.2,11.274999999999999,10.600000000000001,60.05,0] },
      h: 10,
      floors: 3,
      face: { style: 'cottage', bay: 5, w: 1.5, h: 0.42, lights: [2,2], surround: 'none' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.25, verge: 'board' }
    },
    {
      of: { rect: [-4.300000000000001,-10.175,51,17.15,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'cottage', bay: 4.6, w: 1.5, h: 0.44, lights: [2,2], surround: 'none' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 28, over: 0.25, verge: 'board', maxGable: 20 }
    },
    {
      of: { rect: [-45.75,-4.9,10.700000000000003,53.400000000000006,0] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.4, w: 1.2, h: 0.42, lights: [2,2], surround: 'lintel' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.2, verge: 'coped', color: '5f676c' }
    },
    {
      of: { rect: [-35.125,-4.9,10.75,53.400000000000006,0] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.4, w: 1.2, h: 0.42, lights: [2,2], surround: 'lintel' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.2, verge: 'coped', color: '5f676c' }
    },
    {
      of: { rect: [-40.150000000000006,-37.65,10.899999999999999,13.299999999999997,0] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 0.4, lights: [2,2], surround: 'lintel' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 34, over: 0.2, verge: 'coped', color: '5f676c' }
    },
    {
      of: { rect: [-27.25,-23.9,5.899999999999999,10.8,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1.2, h: 0.4, lights: [2,2] },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-14.25,2.8,12.100000000000001,9.6,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 1.4, h: 0.4, lights: [2,2] },
      roof: { type: 'shed', down: 90, pitch: 9, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 47,
      y: 1.2,
      w: 13,
      h: 7.6,
      head: 'flat',
      lights: [10,5],
      surround: 'none',
      trim: '6d7679'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      y: 1.2,
      w: 6.6,
      h: 8.4,
      head: 'flat',
      lights: [5,5],
      surround: 'none',
      trim: '6d7679'
    },
    { t: 'door', mass: 3, edge: 2, x: 12, w: 3.6, h: 3.8, surround: 'none' },
    { t: 'door', mass: 3, edge: 2, x: 34, w: 3.6, h: 3.8, surround: 'none' },
    { t: 'door', mass: 1, edge: 0, w: 4, h: 4.2, surround: 'none' },
    { t: 'door', mass: 2, edge: 0, w: 4, h: 4.2, surround: 'none' },
    { t: 'door', mass: 4, edge: 3, x: 20, w: 2.6, h: 3, surround: 'lintel' },
    { t: 'door', mass: 6, edge: 2, w: 2.6, h: 3, surround: 'lintel' },
    { t: 'turned', at: [16,-6], slot: 'trim', color: 'c2c7c8', n: 12, layers: [[6,0.55],[23,0.5],[23,0.66],[23.4,0.66]] },
    { t: 'box', at: [26.2,14.1,-12], size: [2.2,1.3,3], slot: 'trim', color: '8a9296' },
    { t: 'box', at: [26.2,14.1,-4], size: [2.2,1.3,3], slot: 'trim', color: '8a9296' },
    { t: 'box', at: [26.2,14.1,6], size: [2.2,1.3,3], slot: 'trim', color: '8a9296' },
    { t: 'box', at: [26.2,14.1,16], size: [2.2,1.3,3], slot: 'trim', color: '8a9296' },
    { t: 'box', at: [26.2,14.1,26], size: [2.2,1.3,3], slot: 'trim', color: '8a9296' },
    { t: 'turned', at: [25.2,47], slot: 'trim', color: 'c2c7c8', n: 18, layers: [[-0.5,2.6],[8,2.6],[8.7,0.2]] },
    { t: 'turned', at: [31.4,46.6], slot: 'trim', color: 'c2c7c8', n: 18, layers: [[-0.5,2.2],[6.6,2.2],[7.3,0.2]] },
    { t: 'turned', at: [37,46.4], slot: 'trim', color: 'c2c7c8', n: 18, layers: [[-0.5,2.2],[6.6,2.2],[7.3,0.2]] }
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
