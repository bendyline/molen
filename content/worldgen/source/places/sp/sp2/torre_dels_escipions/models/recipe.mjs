// Torre dels Escipions: Roman funerary tower by the Via Augusta: a square ashlar plinth, a middle block with two mourning figures in relief under a cornice, and a broken upper storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'torre_dels_escipions',
  title: 'Torre dels Escipions',
  anchor: [1.318939,41.1320077],
  heading: -11.31,
  description: 'Roman funerary tower by the Via Augusta: a square ashlar plinth, a middle block with two mourning figures in relief under a cornice, and a broken upper storey.',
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
      t: 'prism',
      of: { ring: [[-2.6,2.45],[2.6,2.45],[2.6,-2.45],[-2.6,-2.45]] },
      y: 0,
      h: 0.45,
      color: '9a825c',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.4,2.3],[2.4,2.3],[2.4,-2.3],[-2.4,-2.3]] },
      y: 0.45,
      h: 1.75,
      color: 'b59a70',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.46,2.36],[2.46,2.36],[2.46,-2.36],[-2.46,-2.36]] },
      y: 2.2,
      h: 0.18,
      color: 'c2a97e',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.05,1.95],[2.05,1.95],[2.05,-1.95],[-2.05,-1.95]] },
      y: 2.38,
      h: 3.25,
      color: 'b59a70',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.22,2.12],[2.22,2.12],[2.22,-2.12],[-2.22,-2.12]] },
      y: 5.63,
      h: 0.22,
      color: 'c2a97e',
      slot: 'wall'
    },
    {
      t: 'prism',
      of: { ring: [[-2.32,2.22],[2.32,2.22],[2.32,-2.22],[-2.32,-2.22]] },
      y: 5.85,
      h: 0.2,
      color: '9a825c',
      slot: 'wall'
    },
    {
      t: 'wall',
      ragged: 0.22,
      step: 0.55,
      thick: 0.6,
      y: 6.05,
      path: [[-1.55,1.45],[1.55,1.45]],
      h: [2.3,2.6],
      color: 'b59a70'
    },
    {
      t: 'wall',
      ragged: 0.45,
      step: 0.55,
      thick: 0.6,
      y: 6.05,
      path: [[1.56,1.15],[1.56,-1.5]],
      h: [2.4,1.7],
      color: 'b59a70'
    },
    {
      t: 'wall',
      ragged: 0.3,
      step: 0.55,
      thick: 0.6,
      y: 6.05,
      path: [[1.26,-1.51],[-1.57,-1.51]],
      h: [1.5,2],
      color: 'b59a70'
    },
    {
      t: 'wall',
      ragged: 0.35,
      step: 0.55,
      thick: 0.6,
      y: 6.05,
      path: [[-1.58,-1.2],[-1.58,1.14]],
      h: [2,2.5],
      color: 'b59a70'
    },
    { t: 'box', at: [0,6.5,1.76], size: [1.5,1.2,0.06], color: '9a825c', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [-1.05,3.2,2.06], size: [0.95,0.35,0.34], color: 'c2a97e', slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [-1.05,2.15],
      layers: [[3.55,0.252875,0.193375],[4.075,0.1785,0.1413125],[4.53,0.149625,0.12250000000000001]],
      color: 'a98f68',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [-1.05,2.15],
      layers: [[4.39,0.149625,0.12250000000000001],[4.6,0.149625,0.11900000000000001],[4.845,0.212625,0.14875000000000002],[4.95,0.196875,0.12250000000000001],[5.02,0.07,0.07]],
      color: 'a98f68',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [-1.05,2.15],
      layers: [[5.0375000000000005,0.0398125],[5.071625,0.0853125],[5.15125,0.11375],[5.230875,0.0853125],[5.265,0.022750000000000003]],
      color: 'a98f68',
      slot: 'trim'
    },
    {
      t: 'rods',
      color: 'a98f68',
      near: 1,
      lines: [
        [[-1.2232500000000002,4.90625,2.15],[-1.33,4.67,2.185],0.0665],
        [[-1.33,4.67,2.185],[-1.1025,4.81,2.3075],0.049]
      ]
    },
    {
      t: 'turned',
      at: [-1.1025,2.3075],
      layers: [[4.7645,0.015924999999999998],[4.778149999999999,0.034125],[4.81,0.0455],[4.84185,0.034125],[4.855499999999999,0.0091]],
      color: 'a98f68',
      slot: 'trim',
      n: 6,
      near: 1
    },
    {
      t: 'rods',
      color: 'a98f68',
      near: 1,
      lines: [
        [[-0.87675,4.90625,2.15],[-0.7875000000000001,4.6,2.2025],0.0665],
        [[-0.7875000000000001,4.6,2.2025],[-0.98,4.5649999999999995,2.3249999999999997],0.049]
      ]
    },
    {
      t: 'turned',
      at: [-0.98,2.3249999999999997],
      layers: [[4.5195,0.015924999999999998],[4.533149999999999,0.034125],[4.5649999999999995,0.0455],[4.59685,0.034125],[4.610499999999999,0.0091]],
      color: 'a98f68',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'box', at: [1.05,3.2,2.06], size: [0.95,0.35,0.34], color: 'c2a97e', slot: 'wall', deg: 0 },
    {
      t: 'turned',
      at: [1.05,2.15],
      layers: [[3.55,0.252875,0.193375],[4.075,0.1785,0.1413125],[4.53,0.149625,0.12250000000000001]],
      color: 'a98f68',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [1.05,2.15],
      layers: [[4.39,0.149625,0.12250000000000001],[4.6,0.149625,0.11900000000000001],[4.845,0.212625,0.14875000000000002],[4.95,0.196875,0.12250000000000001],[5.02,0.07,0.07]],
      color: 'a98f68',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [1.05,2.15],
      layers: [[5.0375000000000005,0.0398125],[5.071625,0.0853125],[5.15125,0.11375],[5.230875,0.0853125],[5.265,0.022750000000000003]],
      color: 'a98f68',
      slot: 'trim'
    },
    {
      t: 'rods',
      color: 'a98f68',
      near: 1,
      lines: [[[0.87675,4.90625,2.15],[0.77,4.67,2.185],0.0665],[[0.77,4.67,2.185],[0.9975,4.81,2.3075],0.049]]
    },
    {
      t: 'turned',
      at: [0.9975,2.3075],
      layers: [[4.7645,0.015924999999999998],[4.778149999999999,0.034125],[4.81,0.0455],[4.84185,0.034125],[4.855499999999999,0.0091]],
      color: 'a98f68',
      slot: 'trim',
      n: 6,
      near: 1
    },
    {
      t: 'rods',
      color: 'a98f68',
      near: 1,
      lines: [
        [[1.2232500000000002,4.90625,2.15],[1.3125,4.6,2.2025],0.0665],
        [[1.3125,4.6,2.2025],[1.12,4.5649999999999995,2.3249999999999997],0.049]
      ]
    },
    {
      t: 'turned',
      at: [1.12,2.3249999999999997],
      layers: [[4.5195,0.015924999999999998],[4.533149999999999,0.034125],[4.5649999999999995,0.0455],[4.59685,0.034125],[4.610499999999999,0.0091]],
      color: 'a98f68',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'box', at: [0,3.7,1.98], size: [0.55,0.45,0.06], color: '6e5c40', slot: 'wall', deg: 0, near: 1 },
    { t: 'box', at: [0,0.9,2.31], size: [4.7,0.035,0.03], color: '9a825c', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [0,1.5,2.31], size: [4.7,0.035,0.03], color: '9a825c', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [0,3,1.96], size: [4,0.035,0.03], color: '9a825c', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [0,4.1,1.96], size: [4,0.035,0.03], color: '9a825c', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [0,4.9,1.96], size: [4,0.035,0.03], color: '9a825c', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [-1.5,0.7,2.33], size: [0.4,0.3,0.03], color: '7d6947', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [1.7,1.55,2.33], size: [0.4,0.3,0.03], color: '7d6947', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [0.3,4.4,1.98], size: [0.4,0.3,0.03], color: '7d6947', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [-0.4,2.8,1.98], size: [0.4,0.3,0.03], color: '7d6947', slot: 'wall', deg: 0, near: 2 },
    { t: 'box', at: [1.6,5.1,1.98], size: [0.4,0.3,0.03], color: '7d6947', slot: 'wall', deg: 0, near: 2 }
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
