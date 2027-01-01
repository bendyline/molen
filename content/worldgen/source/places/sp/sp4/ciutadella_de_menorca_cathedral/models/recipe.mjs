// Ciutadella de Menorca Cathedral: Ciutadella de Menorca Cathedral: a high ochre sandstone Gothic nave with a round window over a classical columned portal, pinnacled buttresses along the sides and a square bell tower at the far side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ciutadella_de_menorca_cathedral',
  title: 'Ciutadella de Menorca Cathedral',
  anchor: [3.83766513,40.00179451],
  heading: 41.63353934,
  description: 'Ciutadella de Menorca Cathedral: a high ochre sandstone Gothic nave with a round window over a classical columned portal, pinnacled buttresses along the sides and a square bell tower at the far side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.3,
    z: -33,
    step: 6,
    nx: 10,
    h: [0.2,0.2,0.2,0.2,0.3,0.3,0.4,0.4,0.4,0.4,0.2,0.2,0.2,0.2,0.3,0.3,0.3,0.4,0.3,0.3,0,0.1,0.1,0.2,0.2,0.3,0.3,0.3,0.3,0.3,-0.1,0,0.1,0.1,0.2,0.2,0.3,0.3,0.2,0.2,-0.3,-0.2,0,0.1,0.1,0.2,0.2,0.2,0.2,0.2,-0.4,-0.3,-0.1,0,0.1,0.1,0.2,0.2,0.2,0.2,-0.7,-0.4,-0.3,-0.2,-0.1,0,0,0.1,0.1,0.1,-0.9,-0.7,-0.4,-0.3,-0.2,-0.1,-0.1,0,0,0,-1.2,-0.9,-0.7,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-1.4,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-1.5,-1.2,-1.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-1.6,-1.4,-1.3,-1.1,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-1.7,-1.6,-1.5,-1.4,-1.3,-1.1,-0.9,-0.8,-0.7,-0.6]
  }
};

const design = {
  front: 0,
  tone: { wall: 'c69c6c', trim: 'd6b78c', roof: 'a8684a', base: 'ab8660', glass: '33384a', door: '4c3222' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1.5,4,20,48,18] },
      h: 23,
      floors: [13,10],
      face: { style: 'lancet', bay: 8, w: 1.5, h: 0.45, sillAt: 0.4, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 20, dir: 108, over: 0.2, gableColor: 'c69c6c' }
    },
    {
      of: { rect: [1.8090169943749475,3.0489434837048464,30,42,18] },
      h: 14,
      floors: 1,
      faces: { "0": 'blank' },
      face: { style: 'lancet', bay: 8, w: 1.1, h: 0.3, sillAt: 0.4 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { apse: [8.85460446612375,-18.635145087824654,10,-72,5] },
      h: 22.5,
      floors: 1,
      face: { style: 'lancet', bay: 6, w: 1.5, h: 0.55, sillAt: 0.4 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 4 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: [[0,1],[0.3,0.96],[0.55,0.62],[0.8,0.5],[1,0.42]], h: 4.6, thick: 0.7 },
    { t: 'rose', mass: 0, edge: 0, y: 17, r: 2.5, petals: 10 },
    { t: 'portico', mass: 0, edge: 0, w: 11, depth: 1.7, h: 10, n: 4, r: 0.42, order: 'corinthian', ped: 0 },
    { t: 'door', mass: 0, edge: 0, w: 3.2, h: 6.6, head: 'round' },
    { t: 'box', at: [-6.070916362186211,10.6,27.30088464923126], size: [5,2.6,0.7], deg: 18, color: 'd6b78c' },
    { t: 'steps', mass: 0, edge: 0, w: 12, h: 0.9, n: 5, out: 3 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 8, w: 1.6, d: 2.2, h: 22.5, pinnacle: 3.4 },
    { t: 'buttresses', mass: 0, edges: [0], n: 2, w: 1.5, d: 1.2, h: 22, pinnacle: 2.6 },
    { t: 'balustrade', mass: 0, edges: [1,3], y: 23, h: 1, color: 'd6b78c' },
    {
      t: 'tower',
      at: [21.470659373778673,-10.540383907466332],
      w: 6,
      h: 31,
      deg: 18,
      stages: [3,1],
      belfry: { n: 1, w: 1.7, h: 0.6, head: 'round' },
      top: 'flat',
      crenel: true
    },
    {
      t: 'dome',
      at: [17.904961171881624,-1.184327241702272],
      y: 14,
      r: 3.4,
      drum: 1.6,
      rise: 2.8,
      n: 8,
      dome: 'b79a75',
      finial: 'cross',
      finialH: 1
    }
  ],
  bury: 1.1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
