// Charles Dickens Museum: The Charles Dickens Museum at 48 Doughty Street, London, with the house next door: a Georgian terrace of dark stock brick with white sash windows, round-headed doorways with fanlights and black iron railings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'charles_dickens_museum',
  title: 'Charles Dickens Museum',
  anchor: [-0.1163261,51.523596],
  heading: 0.463217,
  description: 'The Charles Dickens Museum at 48 Doughty Street, London, with the house next door: a Georgian terrace of dark stock brick with white sash windows, round-headed doorways with fanlights and black iron railings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: '75604a', trim: 'ece8de', roof: '55585c', base: '6a5a48', glass: '28343c', door: '2f6f70' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-5.14,9.27],[5.24,9.27],[5.2,3.03],[5.15,-3.03],[-5.24,-3.03],[-5.15,3.04]] },
      h: 11.6,
      floors: [3.9,3.9,3,0.8],
      face: {
        style: 'georgian',
        bay: 2.05,
        w: 1.05,
        h: 0.66,
        sillAt: 0.16,
        lights: [3,4],
        head: 'flat',
        surround: 'lintel',
        trim: '9a6a4c',
        frame: 'f0ede4',
        edge: 0.3,
        rows: { "0": { h: 0.56, sillAt: 0.26, n: 2 }, "2": { h: 0.6, lights: [3,3] }, "3": 'blank' }
      },
      faces: { "0": 'blank', "3": 'blank' },
      base: { h: 0.35, out: 0.06 },
      cornice: 'simple',
      corniceColor: 'b8ac96',
      roof: { type: 'flat', parapet: 0.7, coping: 'b8ac96' }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 1,
      x: 0.9,
      w: 1.15,
      h: 2.75,
      head: 'round',
      surround: 'arch',
      trim: 'ece8de',
      color: '2f6f70'
    },
    {
      t: 'door',
      mass: 0,
      edge: 2,
      x: 0.9,
      w: 1.15,
      h: 2.75,
      head: 'round',
      surround: 'arch',
      trim: 'ece8de',
      color: '2f6f70'
    },
    {
      t: 'rods',
      near: 1,
      color: '17181a',
      lines: [
        [[6.5,1.15,-3],[6.5,1.15,1.2],0.05],
        [[6.5,0,-3],[6.5,1.35,-3],0.03],
        [[6.5,0,-2.58],[6.5,1.35,-2.58],0.03],
        [[6.5,0,-2.16],[6.5,1.35,-2.16],0.03],
        [[6.5,0,-1.7399999999999998],[6.5,1.35,-1.7399999999999998],0.03],
        [[6.5,0,-1.3199999999999998],[6.5,1.35,-1.3199999999999998],0.03],
        [[6.5,0,-0.8999999999999999],[6.5,1.35,-0.8999999999999999],0.03],
        [[6.5,0,-0.47999999999999954],[6.5,1.35,-0.47999999999999954],0.03],
        [[6.5,0,-0.05999999999999961],[6.5,1.35,-0.05999999999999961],0.03],
        [[6.5,0,0.3600000000000003],[6.5,1.35,0.3600000000000003],0.03],
        [[6.5,0,0.7800000000000002],[6.5,1.35,0.7800000000000002],0.03],
        [[6.5,0,1.2000000000000002],[6.5,1.35,1.2000000000000002],0.03],
        [[6.5,1.15,3],[6.5,1.15,7.3],0.05],
        [[6.5,0,3],[6.5,1.35,3],0.03],
        [[6.5,0,3.43],[6.5,1.35,3.43],0.03],
        [[6.5,0,3.86],[6.5,1.35,3.86],0.03],
        [[6.5,0,4.29],[6.5,1.35,4.29],0.03],
        [[6.5,0,4.72],[6.5,1.35,4.72],0.03],
        [[6.5,0,5.15],[6.5,1.35,5.15],0.03],
        [[6.5,0,5.58],[6.5,1.35,5.58],0.03],
        [[6.5,0,6.01],[6.5,1.35,6.01],0.03],
        [[6.5,0,6.4399999999999995],[6.5,1.35,6.4399999999999995],0.03],
        [[6.5,0,6.869999999999999],[6.5,1.35,6.869999999999999],0.03],
        [[6.5,0,7.3],[6.5,1.35,7.3],0.03]
      ]
    },
    { t: 'box', near: 1, at: [6.56,0.45,-1], size: [0.05,0.7,2.4], color: '1d6c72' },
    { t: 'sign', at: [6.62,-1], deg: -90, text: 'CHARLES DICKENS\nMUSEUM', h: 0.2, y: 0.62, w: 2.2, color: 'f2f0e8' },
    { t: 'chimneys', at: [[-1,-2.6,14.6,4.2,0.7],[-1,3.03,14.8,4.2,0.9],[-1,8.8,14.6,4.2,0.7]], color: '6f5a46' }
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
