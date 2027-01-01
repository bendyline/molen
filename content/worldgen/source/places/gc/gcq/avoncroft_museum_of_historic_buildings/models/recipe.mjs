// Avoncroft Museum of Historic Buildings: The chain shop at Avoncroft Museum: a long single-storey red brick workshop with a tiled gable roof, red double doors in the gable, red shutters down one side and a row of brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'avoncroft_museum_of_historic_buildings',
  title: 'Avoncroft Museum of Historic Buildings',
  anchor: [-2.0734884,52.3134465],
  heading: -0.599987,
  description: 'The chain shop at Avoncroft Museum: a long single-storey red brick workshop with a tiled gable roof, red double doors in the gable, red shutters down one side and a row of brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.27,9.44],[4.29,9.34],[4.26,-9.45],[-4.14,-9.44]]}], parts: [] };

const design = {
  tone: { wall: '92503e', trim: 'b9a48a', roof: '7d4c3c', base: '6e4438', glass: '39414a', door: '9c3a32' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 3.2,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'cottage', bay: 2.3, w: 1.5, h: 0.4, sillAt: 0.42, frame: '9c3a32', glass: '5a2a26' },
        "3": { style: 'cottage', bay: 3.6, w: 1, h: 0.4, sillAt: 0.42 }
      },
      base: { h: 0.4, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.25, verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 2.5, color: '9c3a32' },
    {
      t: 'sheet',
      slot: 'door',
      color: '9c3a32',
      faces: [[[-3.1,0.3,9.47],[-1.5,0.3,9.47],[-1.5,2.7,9.47],[-3.1,2.7,9.47]]]
    },
    { t: 'sheet', slot: 'door', color: '9c3a32', faces: [[[1.5,0.3,9.47],[2.6,0.3,9.47],[2.6,2.7,9.47],[1.5,2.7,9.47]]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '5c342a',
      faces: [[[-3.6,2.85,9.5],[3.6,2.85,9.5],[3.6,3.05,9.5],[-3.6,3.05,9.5]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2b2624',
      faces: [
        [[0.35,4.6,9.47],[0.283,4.806,9.47],[0.108,4.933,9.47],[-0.108,4.933,9.47],[-0.283,4.806,9.47],[-0.35,4.6,9.47],[-0.283,4.394,9.47],[-0.108,4.267,9.47],[0.108,4.267,9.47],[0.283,4.394,9.47]]
      ]
    },
    {
      t: 'chimneys',
      at: [[1.6,-6.5,7.6,0.75,0.75],[1.6,-2.8,7.1,0.75,0.75],[1.6,0.9,7.6,0.75,0.75],[1.6,4.6,7.1,0.75,0.75],[1.6,7.6,7.6,0.75,0.75]],
      pots: 1
    },
    { t: 'box', at: [4.75,0,2], size: [0.8,1.2,3.4], color: '92503e' }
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
