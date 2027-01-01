// The Scout (Kansas City, Missouri statue): Cyrus Dallin's The Scout: a bronze Sioux rider with a feather sits his standing horse and looks over Kansas City from a tall pedestal of rough limestone slabs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_scout_kansas_city_missouri_statue',
  title: 'The Scout (Kansas City, Missouri statue)',
  anchor: [-94.5928,39.07566407],
  heading: 170,
  description: 'Cyrus Dallin\'s The Scout: a bronze Sioux rider with a feather sits his standing horse and looks over Kansas City from a tall pedestal of rough limestone slabs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a8a498',
    trim: '55605a',
    roof: '55605a',
    base: '8a867c',
    glass: '2e3840',
    door: '3a2c24',
    metal: '55605a',
    gold: 'b8913c'
  },
  mat: { wall: 'stone_limestone', trim: 'metal_painted', roof: 'metal_painted', base: 'stone_granite', roof2: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [-0.07,-0.07],
      layers: [[0,2.25,1.395],[0.37,2.1825,1.3499999999999999]],
      color: 'b7ab92',
      slot: 'wall',
      n: 9,
      near: 1
    },
    {
      t: 'turned',
      at: [0,0.07],
      layers: [[0.38,2.1,1.302],[0.75,2.037,1.26]],
      color: 'a39780',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 17
    },
    {
      t: 'turned',
      at: [0.07,0],
      layers: [[0.76,2.2,1.364],[1.13,2.134,1.32]],
      color: 'c5baa2',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 34
    },
    {
      t: 'turned',
      at: [-0.07,-0.07],
      layers: [[1.1400000000000001,1.95,1.209],[1.5100000000000002,1.8915,1.17]],
      color: 'b7ab92',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 11
    },
    {
      t: 'turned',
      at: [0,0.07],
      layers: [[1.52,2.05,1.271],[1.8900000000000001,1.9884999999999997,1.2299999999999998]],
      color: 'a39780',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 28
    },
    {
      t: 'turned',
      at: [0.07,0],
      layers: [[1.9,1.85,1.147],[2.27,1.7945,1.11]],
      color: 'c5baa2',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 5
    },
    {
      t: 'turned',
      at: [-0.07,-0.07],
      layers: [[2.2800000000000002,1.95,1.209],[2.6500000000000004,1.8915,1.17]],
      color: 'b7ab92',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 22
    },
    {
      t: 'turned',
      at: [0,0.07],
      layers: [[2.66,1.8,1.116],[3.0300000000000002,1.746,1.08]],
      color: 'a39780',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 39
    },
    {
      t: 'turned',
      at: [0.07,0],
      layers: [[3.04,2,1.24],[3.41,1.94,1.2]],
      color: 'c5baa2',
      slot: 'wall',
      n: 9,
      near: 1,
      deg: 16
    },
    { t: 'turned', at: [0,0], layers: [[0,2,1.2],[3.38,1.7,1.05]], color: 'a39780', slot: 'wall', n: 7 },
    { t: 'box', slot: 'trim', at: [0,3.4,0], size: [3.3,0.14,1.3], color: '2f2c26' },
    {
      t: 'statue',
      at: [0,0],
      y: 3.54,
      deg: 90,
      pedestal: [0,0],
      h: 3.5,
      kind: 'rider',
      gait: 'stand',
      color: '3f3a30',
      wear: 'none',
      hair: 'long',
      hat: 'feather',
      arms: ["reins",[[0.215,0.83,0.07],[0.1,0.945,0.125],[0.062,0.968,0.112]]]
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
