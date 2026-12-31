// Temple of Sangri: Ruined marble temple of Demeter on Naxos, about 530 BC, partly rebuilt from its own blocks. Two full columns with their beam and corner wall, three broken columns and a marble door frame stand on an almost square platform.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_sangri',
  title: 'Temple of Sangri',
  anchor: [25.43128388,37.02911883],
  heading: 32.47119229,
  description: 'Ruined marble temple of Demeter on Naxos, about 530 BC, partly rebuilt from its own blocks. Two full columns with their beam and corner wall, three broken columns and a marble door frame stand on an almost square platform.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.65,6.34],[5.91,6.54],[6.13,-6.87],[-6.43,-7.07]]}], parts: [] };

const design = {
  bury: 1.2,
  front: 0,
  tone: { wall: 'ddd8cd', wall2: 'cbc5b8', roof: 'cfc9bd', trim: 'e6e2d9', base: 'c4bdae' },
  mat: { wall: 'stone_marble', wall2: 'stone_marble', roof: 'stone_marble', trim: 'stone_marble', base: 'stone_limestone' },
  masses: [
    { of: 'plan', h: 0.35, floors: 1, slot: 'base', face: 'blank', base: false, roof: { type: 'flat', color: 'cfc9bd' } },
    {
      of: 'plan',
      grow: -0.32,
      y: 0.35,
      h: 0.3,
      floors: 1,
      slot: 'wall',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'd6d1c5' }
    }
  ],
  parts: [
    { t: 'turned', at: [-3.75,5.55], layers: [[0.64,0.5],[0.8,0.42],[3.4,0.36]], slot: 'trim' },
    { t: 'turned', at: [-1.95,5.55], layers: [[0.64,0.5],[0.8,0.42],[2.6999999999999997,0.36]], slot: 'trim' },
    { t: 'turned', at: [-0.1,5.55], layers: [[0.64,0.5],[0.8,0.42],[3.6999999999999997,0.36]], slot: 'trim' },
    { t: 'column', at: [1.75,5.55], y: 0.65, h: 4.75, r: 0.4, order: 'doric', slot: 'trim' },
    { t: 'column', at: [3.65,5.55], y: 0.65, h: 4.75, r: 0.4, order: 'doric', slot: 'trim' },
    { t: 'box', at: [3.75,5.42,5.55], size: [4.9,0.62,0.78], slot: 'trim', deg: 0.8 },
    { t: 'box', at: [3.75,6.04,5.55], size: [4.96,0.2,0.86], slot: 'wall', deg: 0.8 },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[5.35,0.64,5.45,0.95,4.76,1.15,0.8],[5.4,0.64,4.3,0.82,4.1,1.2,0.8],[5.42,0.64,3.15,0.84,3.35,1.2,0.8],[5.4,0.64,1.9,0.82,2.6,1.35,0.8],[5.44,0.64,0.4,0.84,1.95,1.7,0.8],[5.48,0.64,-1.92,2.9,1.6,0.8,-89.99],[5.53,0.64,-4.78,2.85,1.4,0.86,-87.79]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-5.66,0.64,5.4,1,2.5,1.2,0.8],[-5.62,0.64,4.2,0.86,1.95,1.25,0.8],[-5.62,0.64,1.98,3.28,1.6,0.82,-91],[-5.62,0.64,-1.25,3.23,1.1,0.88,-88.8],[-5.62,0.64,-4.48,3.28,1.4,0.94,-91]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      at: [[-4.29,0.64,-6.19,2.88,1.2,0.8,-0.49],[-1.46,0.64,-6.16,2.83,1.65,0.86,1.71],[1.36,0.64,-6.14,2.88,2.2,0.92,-0.49],[4.19,0.64,-6.11,2.83,1.6,0.8,1.71]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      at: [[-4.35,0.64,2.2,1.75,1.2,0.7,-1],[-0.94,0.64,2.21,1.38,1,0.7,0.08],[0.39,0.64,2.24,1.33,1.5,0.76,2.28],[4.28,0.64,2.28,1.5,1.9,0.7,0.97]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[1.3,0.64,2.25,0.46,4.1,0.82,0.8],[3.3,0.64,2.28,0.46,4.1,0.82,0.8],[2.3,4.74,2.27,2.7,0.5,0.86,0.8],[-3.1,0.64,2.2,0.48,4,0.7,0.8],[-1.75,0.64,2.2,0.44,1.5,0.7,0.8]]
    },
    { t: 'turned', at: [-3.4,-2.3], layers: [[0.64,0.38],[2.15,0.33]], slot: 'trim' },
    { t: 'turned', at: [-1.7,-2.3], layers: [[0.64,0.38],[2.75,0.33]], slot: 'trim' },
    { t: 'turned', at: [0,-2.3], layers: [[0.64,0.38],[1.9500000000000002,0.33]], slot: 'trim' },
    { t: 'turned', at: [1.8,-2.3], layers: [[0.64,0.38],[3.05,0.33]], slot: 'trim' },
    { t: 'turned', at: [3.5,-2.3], layers: [[0.64,0.38],[2.25,0.33]], slot: 'trim' },
    {
      t: 'boxes',
      slot: 'wall2',
      at: [[7.6,-0.6,4.8,1.1,1.2,0.9,24],[8.4,-0.6,3.4,0.8,1,1.2,-15],[7.4,-0.6,2.2,0.9,0.95,0.7,8],[-7.8,-0.6,4.6,0.9,1,0.8,12]]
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
