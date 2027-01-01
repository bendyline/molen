// Rufus Castle: The ruined five-sided keep of Rufus Castle on its rock of Portland stone above Church Ope Cove. The road to the cove passes under a small stone arch at the foot of the rock.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rufus_castle',
  title: 'Rufus Castle',
  anchor: [-2.4282759,50.539525],
  heading: -0.22689280275926285,
  description: 'The ruined five-sided keep of Rufus Castle on its rock of Portland stone above Church Ope Cove. The road to the cove passes under a small stone arch at the foot of the rock.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  bury: 6,
  tone: { wall: 'c9c3b3', trim: 'b7b0a0', roof: '8d8a6a', roof2: '4a6434', base: 'b3ad9d', glass: '2f2b25' },
  mat: {
    wall: 'stone_limestone_weathered',
    trim: 'stone_limestone_weathered',
    base: 'stone_limestone_raw',
    roof: 'gravel',
    roof2: 'gravel'
  },
  masses: [
    {
      of: { ring: [[-6.05,-5.49],[-6.16,5.15],[-0.67,7.73],[5.6,3.36],[4.14,-5.38]] },
      y: 4.2,
      h: 3.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8d8a6a' }
    }
  ],
  parts: [
    {
      t: 'crag',
      at: [0.2,-0.3],
      y: -8.6,
      h: 15.8,
      w: 19,
      d: 18.4,
      seed: 5,
      shape: [1.03,1.02,1,1.01,0.99,1,0.96,0.97,0.9],
      rough: 0.5,
      ribs: 0.5,
      beds: 2.4,
      bed: 1.35,
      color: 'b3ad9d',
      stain: '8b8677',
      cap: '66743f',
      capFrom: 0.95,
      detail: 0.5
    },
    {
      t: 'crag',
      at: [6.8,-3.6],
      y: -9,
      h: 15.399999999999999,
      w: 9,
      d: 11,
      seed: 9,
      shape: [1.08,1.03,1,1.02,0.98,1,0.9],
      rough: 0.6,
      ribs: 0.7,
      beds: 2.4,
      bed: 1.35,
      color: 'bab4a4',
      stain: '8b8677',
      cap: '66743f',
      capFrom: 0.97,
      detail: 0.3
    },
    {
      t: 'crag',
      at: [5.4,6],
      y: -9.4,
      h: 14.600000000000001,
      w: 10,
      d: 9,
      seed: 12,
      shape: [1.15,1.08,1,1,0.94,0.8],
      rough: 0.7,
      ribs: 0.6,
      beds: 2.2,
      bed: 1.35,
      color: 'b3ad9d',
      stain: '8b8677',
      cap: '5d7038',
      capFrom: 0.9,
      detail: 0.26
    },
    { t: 'wall', path: [[-6.05,-5.49],[-6.16,5.15]], y: 6.8, h: 9.3, thick: 1.9, ragged: 0.09, step: 0.7 },
    { t: 'wall', path: [[-6.16,5.15],[-0.67,7.73]], y: 6.8, h: [9.1,7.6], thick: 1.9, ragged: 0.12, step: 0.7 },
    { t: 'wall', path: [[-0.67,7.73],[5.6,3.36]], y: 6.8, h: [7.2,2.6], thick: 1.9, ragged: 0.28, step: 0.7 },
    { t: 'wall', path: [[4.14,-5.38],[-6.05,-5.49]], y: 6.8, h: [8.6,9.3], thick: 1.9, ragged: 0.1, step: 0.7 },
    { t: 'wall', path: [[5.6,3.36],[4.14,-5.38]], y: 6.8, h: [3.2,7.9], thick: 1.9, ragged: 0.26, step: 0.7 },
    {
      t: 'boxes',
      slot: 'glass',
      color: '3a352c',
      near: 2,
      at: [[-6.99,9.37,-4.14,0.26,0.26,0.12,90.59],[-7.01,9.43,-2.82,0.26,0.26,0.12,90.59],[-7.02,9.49,-1.5,0.26,0.26,0.12,90.59],[-7.04,9.37,-0.18,0.26,0.26,0.12,90.59],[-7.05,9.43,1.14,0.26,0.26,0.12,90.59],[-7.06,9.49,2.46,0.26,0.26,0.12,90.59],[-7.08,9.37,3.78,0.26,0.26,0.12,90.59],[-6.99,12.17,-4.14,0.26,0.26,0.12,90.59],[-7.01,12.23,-2.82,0.26,0.26,0.12,90.59],[-7.02,12.29,-1.5,0.26,0.26,0.12,90.59],[-7.04,12.17,-0.18,0.26,0.26,0.12,90.59],[-7.05,12.23,1.14,0.26,0.26,0.12,90.59],[-7.06,12.29,2.46,0.26,0.26,0.12,90.59],[-7.08,12.17,3.78,0.26,0.26,0.12,90.59],[2.72,9.47,-6.33,0.26,0.26,0.12,-179.38],[1.25,9.53,-6.34,0.26,0.26,0.12,-179.38],[-0.21,9.59,-6.36,0.26,0.26,0.12,-179.38],[-1.68,9.47,-6.37,0.26,0.26,0.12,-179.38],[-3.14,9.53,-6.39,0.26,0.26,0.12,-179.38],[-4.61,9.59,-6.4,0.26,0.26,0.12,-179.38],[2.72,12.27,-6.33,0.26,0.26,0.12,-179.38],[1.25,12.33,-6.34,0.26,0.26,0.12,-179.38],[-0.21,12.39,-6.36,0.26,0.26,0.12,-179.38],[-1.68,12.27,-6.37,0.26,0.26,0.12,-179.38],[-3.14,12.33,-6.39,0.26,0.26,0.12,-179.38],[-4.61,12.39,-6.4,0.26,0.26,0.12,-179.38],[-5.39,9.47,6.54,0.26,0.26,0.12,25.17],[-4.33,9.53,7.03,0.26,0.26,0.12,25.17],[-3.28,9.59,7.53,0.26,0.26,0.12,25.17],[-2.22,9.47,8.03,0.26,0.26,0.12,25.17],[-5.39,12.07,6.54,0.26,0.26,0.12,25.17],[-4.33,12.13,7.03,0.26,0.26,0.12,25.17],[-3.28,12.19,7.53,0.26,0.26,0.12,25.17],[-2.22,12.07,8.03,0.26,0.26,0.12,25.17]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'aaa393',
      near: 2,
      at: [[-6.99,14.73,-4.29,0.34,0.34,0.5,90.59],[-7,14.79,-3.26,0.34,0.34,0.5,90.59],[-7.01,14.85,-2.23,0.34,0.34,0.5,90.59],[-7.02,14.73,-1.21,0.34,0.34,0.5,90.59],[-7.04,14.79,-0.18,0.34,0.34,0.5,90.59],[-7.05,14.85,0.85,0.34,0.34,0.5,90.59],[-7.06,14.73,1.87,0.34,0.34,0.5,90.59],[-7.07,14.79,2.9,0.34,0.34,0.5,90.59],[-7.08,14.85,3.93,0.34,0.34,0.5,90.59],[2.9,14.63,-6.32,0.34,0.34,0.5,-179.38],[1.8,14.69,-6.34,0.34,0.34,0.5,-179.38],[0.7,14.75,-6.35,0.34,0.34,0.5,-179.38],[-0.4,14.63,-6.36,0.34,0.34,0.5,-179.38],[-1.49,14.69,-6.37,0.34,0.34,0.5,-179.38],[-2.59,14.75,-6.38,0.34,0.34,0.5,-179.38],[-3.69,14.63,-6.39,0.34,0.34,0.5,-179.38],[-4.79,14.69,-6.41,0.34,0.34,0.5,-179.38]]
    },
    { t: 'boxes', slot: 'glass', color: '2c2822', near: 1, at: [[-7.09,8.3,-3.6,0.12,2.3,0.9,0]] },
    {
      t: 'archbridge',
      at: [-2.4,-12.5],
      deg: 90,
      len: 7.6,
      y: 6.5,
      w: 2.7,
      drop: 7.5,
      color: 'c9c3b3',
      ringColor: 'a9a292',
      deck: '8f8a78',
      lanes: 0,
      spans: [[0,4.3,2.1,0.75]]
    },
    {
      t: 'crag',
      at: [-1.6,-18.2],
      y: -2.5,
      h: 9.1,
      w: 10,
      d: 5.6,
      seed: 21,
      shape: [1.1,1.04,1,0.98,0.9],
      rough: 0.7,
      beds: 2.2,
      bed: 1.2,
      color: 'b3ad9d',
      stain: '8b8677',
      cap: '5d7038',
      capFrom: 0.9,
      detail: 0.2
    },
    { t: 'wall', path: [[-9.3,-7.6],[-22,-4.4]], y: 0, h: [6.2,6.6], thick: 0.7, near: 1, color: 'b9b19e' },
    { t: 'wall', path: [[-6,-16],[-22,-11.4]], y: 0, h: [6.4,6.8], thick: 0.7, near: 1, color: 'b9b19e' },
    {
      t: 'crag',
      at: [9.9,-5.4],
      y: -6,
      h: 12.9,
      w: 2.6,
      d: 4.2,
      seed: 31,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 1
    },
    {
      t: 'crag',
      at: [8.6,3.4],
      y: -5,
      h: 12,
      w: 2.6,
      d: 5.6,
      seed: 32,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 1
    },
    {
      t: 'crag',
      at: [3.2,-8.7],
      y: -4,
      h: 11.4,
      w: 4.6,
      d: 1.8,
      seed: 33,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 1
    },
    {
      t: 'crag',
      at: [-8.6,1.4],
      y: 0.5,
      h: 6.9,
      w: 2.2,
      d: 13,
      seed: 34,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 1
    },
    {
      t: 'crag',
      at: [-8.2,-6.8],
      y: 1,
      h: 6.8,
      w: 3,
      d: 3,
      seed: 38,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 1
    },
    {
      t: 'crag',
      at: [-3.4,-15.7],
      y: 1,
      h: 6.2,
      w: 5,
      d: 1.2,
      seed: 36,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 2
    },
    {
      t: 'crag',
      at: [1.4,8.3],
      y: 5.6,
      h: 2.3,
      w: 9,
      d: 1.8,
      seed: 37,
      shape: [0.8,0.95,0.9,1,1.05,0.95,0.7],
      rough: 1.1,
      ribs: 0.5,
      beds: 0,
      detail: 0.09,
      color: '4a6434',
      stain: '3b5229',
      slot: 'roof2',
      near: 2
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
