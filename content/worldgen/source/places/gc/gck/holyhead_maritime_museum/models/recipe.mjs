// Holyhead Maritime Museum: Former lifeboat house on Newry Beach, built in 1858: a long white shed with a curved gable, tall dark doors and a round window, and a small gabled entrance beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holyhead_maritime_museum',
  title: 'Holyhead Maritime Museum',
  anchor: [-4.6356337,53.3168045],
  heading: -0.339153,
  description: 'Former lifeboat house on Newry Beach, built in 1858: a long white shed with a curved gable, tall dark doors and a round window, and a small gabled entrance beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -8.6,
    z: -17.2,
    step: 6,
    nx: 5,
    h: [-1,-1.1,-1,-0.9,-0.9,-0.8,-0.8,-0.9,-0.9,-0.9,-0.2,-0.4,-0.8,-0.8,-0.6,0.5,0.2,0.1,0.1,0.1,1.1,0.8,0.9,1,0.3,1.7,0.8,0.3,-0.1,-0.5,0.3,-0.4,-1,-1.2,-1]
  }
};

const design = {
  front: 1,
  tone: { wall: 'f0efea', roof: '4d5157', trim: 'e9e7e0', base: '8d877c', glass: '3a4650', door: '1f2222' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.4,-0.1,7.8,26.1,0] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      faces: { "3": { style: 'cottage', bay: 5, w: 1, h: 0.26, sillAt: 0.4, head: 'round' } },
      base: { h: 0.5, out: 0.06 },
      roof: { type: 'gable', dir: 90, rise: 2.7, over: 0.15, verge: 'none' }
    },
    {
      of: { ring: [[3.4,11.2],[8.8,11.2],[8.7,-0.3],[3.4,-0.3]] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3.8, w: 1.2, h: 0.4 },
      base: { h: 0.5, out: 0.06 },
      roof: { type: 'gable', dir: 90, rise: 2.4, over: 0.15, verge: 'board', trim: 'e9e7e0' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 8.3,
      y: 4.3,
      h: 4.4,
      thick: 0.5,
      out: 0.12,
      trim: 'f0efea',
      finial: 'ball',
      finialColor: 'e9e7e0',
      finialH: 0.9,
      shape: [[0,1],[0.05,1],[0.07,0.9],[0.12,0.84],[0.24,0.8],[0.42,0.74],[0.58,0.62],[0.7,0.46],[0.76,0.32],[0.8,0.24],[0.88,0.18],[0.9,0.18],[0.9,0.24],[1,0.24],[1,0]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'dedbd2',
      faces: [
        [[0.45999999999999996,6.35,13.14],[0.417908604013832,6.615754615162454,13.14],[0.2957546151624548,6.855495316971527,13.14],[0.10549531697152692,7.045754615162455,13.14],[-0.13424538483754522,7.167908604013832,13.14],[-0.39999999999999997,7.21,13.14],[-0.6657546151624547,7.167908604013832,13.14],[-0.9054953169715269,7.045754615162455,13.14],[-1.0957546151624546,6.855495316971527,13.14],[-1.217908604013832,6.615754615162454,13.14],[-1.26,6.35,13.14],[-1.217908604013832,6.084245384837544,13.14],[-1.0957546151624549,5.844504683028473,13.14],[-0.905495316971527,5.6542453848375445,13.14],[-0.6657546151624549,5.532091395986168,13.14],[-0.4000000000000002,5.489999999999999,13.14],[-0.1342453848375454,5.532091395986168,13.14],[0.1054953169715267,5.6542453848375445,13.14],[0.2957546151624547,5.844504683028473,13.14],[0.417908604013832,6.084245384837545,13.14]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '1f2524',
      faces: [
        [[0.29999999999999993,6.35,13.18],[0.26573956140660737,6.566311896062463,13.18],[0.1663118960624631,6.761449676604731,13.18],[0.011449676604731174,6.916311896062463,13.18],[-0.18368810393753682,7.015739561406607,13.18],[-0.39999999999999997,7.05,13.18],[-0.6163118960624632,7.015739561406607,13.18],[-0.8114496766047311,6.916311896062463,13.18],[-0.9663118960624631,6.761449676604731,13.18],[-1.0657395614066074,6.566311896062463,13.18],[-1.1,6.35,13.18],[-1.0657395614066074,6.133688103937536,13.18],[-0.9663118960624631,5.938550323395269,13.18],[-0.8114496766047312,5.7836881039375365,13.18],[-0.6163118960624633,5.684260438593392,13.18],[-0.40000000000000013,5.6499999999999995,13.18],[-0.18368810393753698,5.684260438593392,13.18],[0.011449676604731007,5.7836881039375365,13.18],[0.1663118960624631,5.938550323395268,13.18],[0.26573956140660737,6.133688103937536,13.18]]
      ]
    },
    {
      t: 'rods',
      color: 'e9e7e0',
      lines: [[[-1.1,6.35,13.2],[0.3,6.35,13.2],0.045],[[-0.4,5.65,13.2],[-0.4,7.05,13.2],0.045]]
    },
    { t: 'door', mass: 0, edge: 0, w: 4.3, h: 3.8, head: 'segment', surround: 'flat', lights: [2,2] },
    { t: 'relief', mass: 1, edge: 0, w: 3.5, y: 2.75, h: 1.2, d: 0.1, color: 'f6f6f4' },
    { t: 'relief', mass: 1, edge: 0, w: 2.9, y: 3.1, h: 0.14, d: 0.14, color: '3f4a63' },
    { t: 'relief', mass: 1, edge: 0, w: 2.4, y: 3.45, h: 0.14, d: 0.14, color: 'b5372c' },
    { t: 'door', mass: 1, edge: 0, w: 2.1, h: 2.1, surround: 'none', lights: [2,1] },
    { t: 'flag', at: [10.6,0,14.5], h: 9 }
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
