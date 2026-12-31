// Dunstaffnage Castle: A thirteenth-century castle: a high, thick curtain wall of dark rubble stone on a rock, round towers at two corners, and a gabled gatehouse house with dormers rising above the wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunstaffnage_castle',
  title: 'Dunstaffnage Castle',
  anchor: [-5.4376676,56.4547157],
  heading: 43,
  description: 'A thirteenth-century castle: a high, thick curtain wall of dark rubble stone on a rock, round towers at two corners, and a gabled gatehouse house with dormers rising above the wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.24,19.61],[-13.27,20.27],[-7.29,19.66],[14.91,15.65],[16.36,14.06],[16.8,11.39],[14.76,3.15],[15.37,2.35],[14.33,-1.42],[16.25,-2.75],[16.55,-4.62],[16.05,-7.08],[16.01,-9.3],[10.52,-12.53],[9.4,-10.58],[-0.55,-16.41],[-4.88,-16.22],[-5.41,-17.75],[-7.21,-19.68],[-9.28,-20.45],[-11.39,-20.29],[-13.18,-19.31],[-14.63,-17.73],[-15.16,-15.88],[-15.61,10.26],[-15.94,13.28],[-16.82,14.77],[-17.01,16.75],[-16.36,18.4]],
      holes: [
        [[-13.69,12.08],[-12.63,12],[-10.9,12.4],[-9.76,13.39],[-8.79,15.4],[-8.81,16.1],[-2.93,15.14],[-2.52,16.32],[13.11,13.48],[14.3,13.06],[11.76,2.11],[-7.22,-9.53],[-7.67,3.53],[-13.01,2.88]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '77716a', wall2: 'b9ac96', trim: 'b49a76', roof: '55575c', base: '55504a', glass: '262c30', door: '4a3524' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate', base: 'stone_granite', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11.5,
      floors: 3,
      face: { style: 'slits', bay: 9, w: 0.35, h: 1, rows: { "0": 'blank', "1": 'blank' } },
      courtFace: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4, color: '6f6a62' }
    },
    {
      of: { circle: [-9.6,-14.8,5.6,16,0] },
      h: 13,
      floors: 3,
      face: { style: 'slits', bay: 6, w: 0.4, h: 1.1, rows: { "0": 'blank' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { circle: [-13.4,16.6,3.7,14,0] },
      h: 12,
      floors: 3,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [11,9,8,13,-8] },
      h: 14.6,
      floors: [5,3.4,3.4,2.8],
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 0.8, h: 0.42, rows: { "0": 'blank', "1": 'blank' } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 47, dir: 98, verge: 'coped', over: 0.15 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'wall',
      closed: true,
      path: [[-15.3,10],[-14.9,-14],[-9.5,-19.4],[-5,-15.5],[9.4,-9.8],[15.5,-8.6],[14,3],[15.8,14.8],[-7.3,18.9],[-13.5,19.5],[-16.2,16]],
      thick: 0.9,
      h: 1.7,
      y: 11.5,
      ragged: 0.6,
      step: 1.6
    },
    { t: 'rock', at: [-13,6], w: 6, d: 17, h: 2.6, rough: 0.12, seed: 3, shape: 'boulder', color: '4c4842' },
    { t: 'rock', at: [2,19], w: 24, d: 6, h: 2.8, rough: 0.12, seed: 5, shape: 'boulder', color: '4c4842' },
    { t: 'rock', at: [-11,-17], w: 11, d: 10, h: 2.4, rough: 0.12, seed: 7, shape: 'boulder', color: '4c4842' },
    { t: 'dormers', mass: 3, bay: 3.6, w: 1.3, h: 1.5, roof: 'gable', in: 0.3 },
    { t: 'chimneys', at: [[11.9,3.4,22,1.4,0.8,-8],[10.1,14.8,22,1.4,0.8,-8]], pots: 2 },
    { t: 'turned', at: [15.6,8.4], slot: 'wall', layers: [[0,2.7],[9,2.6],[9,0.1]] },
    { t: 'door', at: [18.3,8.6], deg: -90, y: 3.4, w: 1.5, h: 2.7, head: 'round', surround: 'arch', color: '4a3524' },
    {
      t: 'boxes',
      slot: 'base',
      at: [[19.1,0,13.6,1.8,0.3090909090909091,0.45,0],[19.1,0,13.15,1.8,0.6181818181818182,0.45,0],[19.1,0,12.7,1.8,0.9272727272727272,0.45,0],[19.1,0,12.25,1.8,1.2363636363636363,0.45,0],[19.1,0,11.799999999999999,1.8,1.5454545454545454,0.45,0],[19.1,0,11.35,1.8,1.8545454545454545,0.45,0],[19.1,0,10.899999999999999,1.8,2.1636363636363636,0.45,0],[19.1,0,10.45,1.8,2.4727272727272727,0.45,0],[19.1,0,10,1.8,2.7818181818181817,0.45,0],[19.1,0,9.55,1.8,3.090909090909091,0.45,0],[19.1,0,9.1,1.8,3.4,0.45,0],[19.1,0,8.6,1.8,3.4,1.2,0]]
    }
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
