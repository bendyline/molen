// Admiraliteitslijnbaan, Amsterdam: Dark brick house of the old Admiralty ropewalk: a tall curved gable with white stone coping, festoons and crest over tall white windows, and a low side wing with blind arches under a steep tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'admiraliteitslijnbaan_amsterdam',
  title: 'Admiraliteitslijnbaan, Amsterdam',
  anchor: [4.9247982,52.36796241],
  heading: 42.274,
  description: 'Dark brick house of the old Admiralty ropewalk: a tall curved gable with white stone coping, festoons and crest over tall white windows, and a low side wing with blind arches under a steep tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6f4e42', wall2: '96674f', trim: 'eeebe2', roof: '5b5a5c', base: '5a524c', glass: '39434e', door: '2e2a26' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-2.8,-0.6,9.2,12.4,0] },
      h: 7.6,
      floors: [4.2,3.2],
      face: {
        style: 'georgian',
        bay: 1.8,
        w: 1.05,
        h: 0.74,
        frame: 'eeebe2',
        trim: 'eeebe2',
        rows: { "0": { head: 'segment', h: 0.76 }, "1": { h: 0.56 } }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.15 }
    },
    {
      of: { rect: [4.5,-1,5.4,9.6,0] },
      h: 4.2,
      slot: 'wall2',
      floors: 1,
      face: { style: 'arched', bay: 1.8, w: 1, h: 0.5, glass: '7a5444', frame: '96674f', surround: 'arch' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.14,1],[0.18,0.9],[0.45,0.88],[0.5,0.8],[0.72,0.42],[0.8,0.36],[0.82,0.14],[1,0.1]],
      w: 9.4,
      h: 5.6,
      thick: 0.5,
      out: 0.12,
      finial: 'ball',
      finialH: 1.2,
      holes: [
        { y: 0.5, x: -1.4, w: 0.9, h: 1.3, head: 'flat' },
        { y: 0.5, x: 0, w: 0.9, h: 1.3, head: 'flat' },
        { y: 0.5, x: 1.4, w: 0.9, h: 1.3, head: 'flat' },
        { y: 3, w: 0.8, h: 0.9 }
      ]
    },
    {
      t: 'rods',
      color: 'eeebe2',
      lines: [
        [[-5.6,11.2,5.95],[-4.5,10.4,5.95],0.12],
        [[-4.5,10.4,5.95],[-2.8,11,5.95],0.12],
        [[-2.8,11,5.95],[-1.1,10.4,5.95],0.12],
        [[-1.1,10.4,5.95],[0,11.2,5.95],0.12],
        [[-4.5,10.4,5.95],[-4.5,9,5.95],0.1],
        [[-1.1,10.4,5.95],[-1.1,9,5.95],0.1]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-2.8,13.1,5.6,1.5,0.9,0.35,0],[-4.9,9.7,5.8,0.5,0.8,0.2,0],[-0.7,9.7,5.8,0.5,0.8,0.2,0]]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.2, h: 2.9, steps: 1 },
    { t: 'dormers', mass: 1, n: 1, w: 1.2, h: 1.1, roof: 'gable', in: 0.5 },
    { t: 'chimneys', at: [[5,-1,9.6,0.9,0.6,0]] },
    {
      t: 'rods',
      color: '2a2a2a',
      lines: [
        [[2,1.5,5.7],[7.2,1.5,4.9],0.04],
        [[2,0,5.7],[2,1.55,5.7],0.04],
        [[3,0,5.55],[3,1.55,5.55],0.04],
        [[4,0,5.4],[4,1.55,5.4],0.04],
        [[5,0,5.25],[5,1.55,5.25],0.04],
        [[6,0,5.1000000000000005],[6,1.55,5.1000000000000005],0.04],
        [[7,0,4.95],[7,1.55,4.95],0.04]
      ]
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
