// Katori Shrine: Katori Jingu in Chiba: a black-lacquered worship hall with gold fittings under a thick cypress-bark roof with a large front gable and a humped porch roof, and behind it the main sanctuary with green lattices, crossed finials and logs on the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'katori_shrine',
  title: 'Katori Shrine',
  anchor: [140.52870594,35.88615154],
  heading: 165.96375653,
  description: 'Katori Jingu in Chiba: a black-lacquered worship hall with gold fittings under a thick cypress-bark roof with a large front gable and a humped porch roof, and behind it the main sanctuary with green lattices, crossed finials and logs on the ridge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  eastern: 'jp',
  ground: false,
  tone: { wall: '35302c', trim: 'c0a050', roof: '63554a', base: '99958a', glass: '1e1a16', door: '241c18' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-6.6,21,13,0] },
      y: 1,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.2, h: 0.62, frame: 'c0a050' },
      pilasters: { bay: 3, w: 0.32, d: 0.18, color: '221d1a' },
      cornice: 'band',
      corniceColor: '9c3c2c',
      base: false,
      roof: { type: 'irimoya', pitch: 38, dir: 0, over: 2.6, lift: 0.9, gableColor: '35302c', cap: '2e2824' }
    },
    {
      of: { rect: [0,-11.4,8,5,0] },
      y: 6.2,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.7, gableColor: '35302c', verge: 'board' }
    },
    {
      of: { rect: [1.4,5,8,9,0] },
      y: 1.4,
      h: 3.4,
      floors: 1,
      color: '4c6a56',
      face: { style: 'shoji', bay: 3, w: 2.4, h: 0.8, frame: 'c0a050' },
      pilasters: { bay: 3, w: 0.32, d: 0.18, color: '221d1a' },
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 30, dir: 90, over: 1, gableColor: '35302c' }
    },
    {
      of: { rect: [1.4,11.6,12,8,0] },
      y: 1.8,
      h: 4.2,
      floors: 1,
      color: '4c6a56',
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.75, frame: 'c0a050' },
      pilasters: { bay: 3, w: 0.32, d: 0.18, color: '221d1a' },
      cornice: 'band',
      corniceColor: '35302c',
      base: false,
      roof: { type: 'irimoya', pitch: 45, dir: 0, over: 1.8, lift: 0.5, gableColor: '35302c', cap: '2e2824' }
    }
  ],
  parts: [
    { t: 'box', at: [0,0,-6.6], size: [24,1,16], color: '99958a' },
    { t: 'box', at: [1.4,0,10], size: [15,1.4,14], color: '99958a' },
    {
      t: 'karahafu',
      mass: 0,
      edge: 2,
      w: 8,
      depth: 4,
      y: 3.7,
      rise: 1.5,
      color: '63554a',
      trim: 'c0a050',
      wood: '35302c',
      posts: 0.26
    },
    { t: 'door', mass: 0, edge: 2, w: 3.6, h: 3.2, color: '15100e' },
    {
      t: 'boxes',
      at: [[0,0,-14.85,6,1,0.4],[0,0,-15.25,6,0.76,0.4],[0,0,-15.65,6,0.52,0.4],[0,0,-16.05,6,0.28,0.4]],
      color: 'aaa69a'
    },
    { t: 'balustrade', mass: 0, y: 0, h: 0.8, color: '9c3c2c', near: 1 },
    { t: 'balustrade', mass: 3, y: 0, h: 0.8, color: '9c3c2c', near: 1 },
    {
      t: 'rods',
      color: '2a2420',
      lines: [
        [[-1.1500000000000001,9.5,10.7],[-1.1500000000000001,11.3,12.5],0.11],
        [[-1.1500000000000001,9.5,12.5],[-1.1500000000000001,11.3,10.7],0.11],
        [[-1.05,9.5,10.719999999999999],[-1.05,11.3,12.5],0.11],
        [[-1.05,9.5,12.5],[-1.05,11.3,10.7],0.11]
      ]
    },
    {
      t: 'rods',
      color: '2a2420',
      lines: [
        [[3.85,9.5,10.7],[3.85,11.3,12.5],0.11],
        [[3.85,9.5,12.5],[3.85,11.3,10.7],0.11],
        [[3.9499999999999997,9.5,10.719999999999999],[3.9499999999999997,11.3,12.5],0.11],
        [[3.9499999999999997,9.5,12.5],[3.9499999999999997,11.3,10.7],0.11]
      ]
    },
    {
      t: 'rods',
      color: '2a2420',
      near: 1,
      lines: [
        [[0,9.9,10.9],[0,9.9,12.3],0.18],
        [[0.9,9.9,10.9],[0.9,9.9,12.3],0.18],
        [[1.9,9.9,10.9],[1.9,9.9,12.3],0.18],
        [[2.8,9.9,10.9],[2.8,9.9,12.3],0.18]
      ]
    },
    {
      t: 'turned',
      at: [-7,-18.5],
      layers: [[0,0.55],[0.3,0.18],[1.7,0.14],[1.8,0.45],[2.4,0.4],[2.5,0.68],[3,0.05]],
      color: '8c887e'
    },
    {
      t: 'turned',
      at: [7,-18.5],
      layers: [[0,0.55],[0.3,0.18],[1.7,0.14],[1.8,0.45],[2.4,0.4],[2.5,0.68],[3,0.05]],
      color: '8c887e'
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
