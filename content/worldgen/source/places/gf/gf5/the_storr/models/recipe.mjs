// The Storr: The Old Man of Storr, a fifty-meter pinnacle of dark basalt below the cliffs of the Storr on Skye, with the Needle and smaller spires of the same landslip beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_storr',
  title: 'The Storr',
  anchor: [-6.1746342,57.5069623],
  heading: 0,
  description: 'The Old Man of Storr, a fifty-meter pinnacle of dark basalt below the cliffs of the Storr on Skye, with the Needle and smaller spires of the same landslip beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -48.6,
    z: -145.2,
    step: 8,
    nx: 11,
    h: [16,12.3,8.6,5.2,1.8,-1.4,-4.5,-7.5,-10.4,-13.4,-16.2,15.4,11.8,8.3,4.9,1.6,-1.5,-4.5,-7.6,-10.5,-13.4,-16.4,14.7,11.3,8,4.7,1.5,-1.5,-4.5,-7.5,-10.5,-13.4,-16.4,14.1,10.9,7.8,4.6,1.5,-1.5,-4.5,-7.4,-10.4,-13.4,-16.3,13.4,10.5,7.5,4.4,1.5,-1.4,-4.3,-7.3,-10.3,-13.2,-16.1,12.7,9.9,7.1,4.4,1.5,-1.3,-4.2,-7.1,-10,-12.9,-15.8,12,9.5,6.9,4.3,1.6,-1.2,-4,-6.9,-9.8,-12.7,-15.6,11.4,9,6.6,4.2,1.6,-1.1,-3.8,-6.6,-9.5,-12.4,-15.3,10.7,8.6,6.4,4.2,1.7,-0.9,-3.5,-6.3,-9.2,-12.1,-14.9,10,8.2,6.3,4.1,1.8,-0.6,-3.3,-6,-8.8,-11.7,-14.6,9.4,7.8,6,4.1,1.9,-0.5,-3,-5.8,-8.5,-11.3,-14.1,8.9,7.4,5.9,4.1,2,-0.2,-2.7,-5.4,-8.2,-10.9,-13.7,8.4,7.1,5.8,4.2,2.3,0.1,-2.3,-5,-7.7,-10.5,-13.2,7.9,6.8,5.6,4.2,2.5,0.4,-2,-4.6,-7.3,-10,-12.8,7.4,6.6,5.6,4.3,2.7,0.7,-1.6,-4.1,-6.8,-9.5,-12.2,7,6.4,5.6,4.5,3,1.1,-1.2,-3.7,-6.4,-9,-11.7,6.7,6.2,5.6,4.7,3.3,1.5,-0.7,-3.2,-5.8,-8.5,-11.1,6.3,6.1,5.6,4.8,3.6,1.8,-0.2,-2.7,-5.3,-7.9,-10.5,6.1,6,5.8,5.1,3.9,2.2,0.1,-2.3,-4.8,-7.4,-10.1,5.7,5.8,5.8,5.1,4.1,2.5,0.5,-1.9,-4.4,-7,-9.6,5.4,5.6,5.7,5.2,4.3,2.8,0.8,-1.5,-4,-6.6,-9.2,5,5.3,5.5,5.2,4.3,2.9,1.1,-1.3,-3.8,-6.3,-8.9,4.6,5,5.4,5.1,4.3,3,1.1,-1.2,-3.7,-6.1,-8.7]
  }
};

const design = {
  front: 0,
  bury: 6,
  tone: { wall: '4b4946', base: '4b4946', trim: '4b4946', roof: '4b4946', wall2: '43423f' },
  mat: { wall: 'stone_basalt_raw', base: 'stone_basalt_raw', wall2: 'stone_basalt_raw' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [0,0],
      w: 34,
      d: 29,
      deg: 20,
      h: 11,
      shape: [[0,1.05],[0.3,0.86],[0.6,0.66],[0.85,0.47],[1,0.34]],
      rough: 0.08,
      seed: 3,
      color: '4f4d4a'
    },
    {
      t: 'rock',
      at: [-0.6,0],
      w: 13.5,
      d: 11,
      deg: 12,
      h: 41,
      shape: [[0,1.1],[0.08,0.98],[0.17,0.8],[0.3,0.95],[0.46,1],[0.62,0.93],[0.78,0.82],[0.9,0.64],[0.97,0.42],[1,0.26]],
      lean: [1.4,0.4],
      rough: 0.12,
      seed: 7,
      color: '484643'
    },
    {
      t: 'rock',
      at: [1.5,0.4],
      w: 9,
      d: 8,
      deg: 30,
      h: 50,
      shape: [[0,1],[0.5,1],[0.68,0.94],[0.8,0.78],[0.88,0.6],[0.95,0.36],[1,0.1]],
      lean: [1.4,0.4],
      rough: 0.1,
      seed: 8,
      color: '444240'
    },
    {
      t: 'rock',
      at: [4.6,1.6],
      w: 6.5,
      d: 6,
      h: 25,
      shape: [[0,1.1],[0.4,0.95],[0.7,0.82],[0.9,0.5],[1,0.2]],
      lean: [-1,0],
      rough: 0.12,
      seed: 9,
      color: '4c4a47'
    },
    {
      t: 'rock',
      at: [-10.5,2],
      w: 7,
      d: 6,
      h: 15,
      shape: [[0,1.1],[0.3,0.95],[0.6,0.85],[0.82,0.6],[0.94,0.34],[1,0.12]],
      lean: [-1.6,0],
      rough: 0.13,
      seed: 12,
      color: '4b4846'
    },
    {
      t: 'rock',
      at: [-24,-33],
      w: 13,
      d: 9,
      deg: 30,
      h: 24,
      shape: [[0,1.05],[0.3,0.95],[0.55,0.9],[0.75,0.72],[0.9,0.48],[1,0.2]],
      lean: [2.5,1],
      rough: 0.13,
      seed: 15,
      color: '474542'
    },
    {
      t: 'rock',
      at: [-29.5,-36],
      w: 8,
      d: 7,
      h: 15,
      shape: [[0,1.05],[0.4,0.95],[0.7,0.8],[0.9,0.5],[1,0.24]],
      lean: [-1,0],
      rough: 0.13,
      seed: 16,
      color: '4b4946'
    },
    {
      t: 'rock',
      at: [-36,-45],
      w: 17,
      d: 11,
      deg: 12,
      h: 18,
      shape: [[0,1.05],[0.35,0.96],[0.65,0.88],[0.86,0.66],[1,0.42]],
      lean: [-1.5,0],
      rough: 0.13,
      seed: 18,
      color: '4d4b48'
    },
    {
      t: 'rock',
      at: [-13,-58],
      w: 10,
      d: 8,
      h: 15,
      shape: [[0,1.05],[0.35,0.88],[0.65,0.62],[0.88,0.36],[1,0.14]],
      lean: [1.4,0],
      rough: 0.13,
      seed: 21,
      color: '494744'
    },
    {
      t: 'rock',
      at: [-4.5,-137],
      w: 12,
      d: 7.5,
      deg: 24,
      h: 27,
      shape: [[0,1.05],[0.25,0.96],[0.5,0.88],[0.72,0.7],[0.9,0.4],[1,0.12]],
      lean: [2,0],
      rough: 0.12,
      seed: 24,
      color: '484643'
    },
    {
      t: 'rock',
      at: [4.5,-134],
      w: 8,
      d: 6,
      deg: 20,
      h: 18,
      shape: [[0,1.05],[0.3,0.96],[0.6,0.85],[0.84,0.58],[1,0.2]],
      lean: [-1.6,0],
      rough: 0.12,
      seed: 27,
      color: '4b4946'
    },
    {
      t: 'turned',
      at: [15,13],
      n: 7,
      slot: 'base',
      color: '52504d',
      layers: [[-3,2.6],[1.1,2.3920000000000003],[1.87,1.56],[2.2,0.52]]
    },
    {
      t: 'turned',
      at: [21,5],
      n: 7,
      slot: 'base',
      color: '52504d',
      layers: [[-3,1.8],[0.75,1.6560000000000001],[1.275,1.08],[1.5,0.36000000000000004]]
    },
    {
      t: 'turned',
      at: [12,24],
      n: 7,
      slot: 'base',
      color: '52504d',
      layers: [[-3,2.1],[0.85,1.9320000000000002],[1.4449999999999998,1.26],[1.7,0.42000000000000004]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
