// Wave Organ: Sound sculpture of 1986 at the end of a San Francisco jetty: terraces and seats built of salvaged pale granite and marble pieces, with the curved ends of pipes that reach into the water and a harbor marker at the tip. The arrangement of the stones is representative.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wave_organ',
  title: 'Wave Organ',
  anchor: [-122.4402047,37.8084832],
  heading: 25,
  description: 'Sound sculpture of 1986 at the end of a San Francisco jetty: terraces and seats built of salvaged pale granite and marble pieces, with the curved ends of pipes that reach into the water and a harbor marker at the tip. The arrangement of the stones is representative.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b4b2aa', trim: 'c9c7bf', base: '8d8b84', door: '2a2a2a' },
  mat: { wall: 'stone_granite', base: 'stone_granite', trim: 'stone_granite' },
  masses: [],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-11,-4],[-10,3.5],[-4,5.2],[3,5],[8,3.6],[10.5,0.5],[9,-3],[2,-4.6]] },
      y: -0.6,
      h: 0.85,
      slot: 'base'
    },
    { t: 'wall', path: [[-9.4,2.6],[-6.5,0.8],[-3,0.4],[-0.5,1.6]], h: 1.1, thick: 0.8 },
    { t: 'wall', path: [[1.5,-0.6],[4,-2],[6.8,-1.6],[8,0.2]], h: 1, thick: 0.75 },
    { t: 'wall', path: [[-10,-3.6],[-6,-3.4],[-2,-4.1],[2,-4.2]], h: 1.5, thick: 0.7 },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[-8.2,0.2,-1.6,2.4,0.55,1.1,18],[-8.4,0.75,-1.7,1.2,0.45,0.9,40],[-5,0.2,-2.2,1.7,0.9,0.9,-12],[-2.2,0.2,-1.8,2.8,0.4,1,6],[3.2,0.25,2.3,2.2,0.35,1.5,-20],[3.2,0.6,2.3,1.8,0.28,1.1,-20],[6.6,0.25,1.9,1.4,0.7,0.8,52],[-4.6,0.25,3.4,1.9,0.5,0.7,-35],[-0.6,0.25,3.8,1.3,0.75,0.9,14],[0.4,0.25,-2.6,0.8,1.5,0.8,30],[5.4,0.25,-3,1.6,1.2,0.7,-18],[-9.6,0.25,0.4,0.9,1.3,0.9,25]]
    },
    {
      t: 'turned',
      at: [-6.8,-2.6],
      slot: 'trim',
      layers: [[0.2,0.45],[0.8999999999999999,0.45],[0.96,0.6075],[1.2,0.5850000000000001]]
    },
    {
      t: 'turned',
      at: [1.8,2.6],
      slot: 'trim',
      layers: [[0.2,0.35],[0.6000000000000001,0.35],[0.6400000000000001,0.4725],[0.8,0.45499999999999996]]
    },
    {
      t: 'turned',
      at: [7.2,-1.4],
      slot: 'trim',
      layers: [[0.2,0.4],[1.0499999999999998,0.4],[1.1199999999999999,0.54],[1.4,0.52]]
    },
    { t: 'turned', at: [-1,-3.1], slot: 'trim', layers: [[0.2,0.5],[0.675,0.5],[0.7200000000000001,0.675],[0.9,0.65]] },
    {
      t: 'turned',
      at: [9,0.8],
      slot: 'trim',
      layers: [[0.2,0.35],[0.5249999999999999,0.35],[0.5599999999999999,0.4725],[0.7,0.45499999999999996]]
    },
    {
      t: 'rods',
      color: 'cfcabc',
      lines: [
        [[-3.6,0.2,1.8],[-3.6,1.1,1.8],0.17],
        [[-3.6,1.1,1.8],[-3.6,1.35,2.3],0.17],
        [[1.2,0.2,0.9],[1.2,0.95,0.9],0.15],
        [[1.2,0.95,0.9],[1.7,1.15,1.1],0.15],
        [[5,0.2,-0.3],[5,1,-0.3],0.16],
        [[5,1,-0.3],[4.6,1.25,0.1],0.16],
        [[-7.4,0.2,1.9],[-7.4,1.2,1.9],0.14]
      ]
    },
    { t: 'rods', color: '33353a', lines: [[[10,0.2,-0.6],[10,5.2,-0.6],0.09]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd9602a',
      faces: [[[9.45,4.2,-0.48],[10.55,4.2,-0.48],[10,5.2,-0.48]],[[9.45,4.2,-0.72],[10,5.2,-0.72],[10.55,4.2,-0.72]]]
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
