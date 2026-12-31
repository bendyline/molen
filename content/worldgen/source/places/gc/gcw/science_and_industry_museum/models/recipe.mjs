// Science and Industry Museum: The Science and Industry Museum at Liverpool Road station, Manchester: the long two-storey brick range of the 1830 station along the street, and the tall dark red steel sign frame topped by a cog wheel.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'science_and_industry_museum',
  title: 'Science and Industry Museum',
  anchor: [-2.25547254,53.47690054],
  heading: 16.133,
  description: 'The Science and Industry Museum at Liverpool Road station, Manchester: the long two-storey brick range of the 1830 station along the street, and the tall dark red steel sign frame topped by a cog wheel.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-43.56,13.04],[-65.99,12.86],[-65.81,18],[60.12,17.83],[65.72,12.88],[65.49,-17.95],[57.61,-17.7],[57.28,-5.41],[-42.99,-5.44]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '8e4a3a', trim: 'd2c6ae', roof: '565c62', base: '6e5a50', glass: '39444c', door: '3a3230' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3.6, w: 1.2, h: 0.56 },
      base: { h: 0.6, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 2, x: 78, w: 5, depth: 0.9, h: 3.8, n: 2, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 2, x: 78, w: 2, h: 3 },
    { t: 'door', mass: 0, edge: 2, x: 30, w: 2.4, h: 3.2, head: 'round' },
    {
      t: 'chimneys',
      at: [[-34,6,13.2,1.6,0.8],[-18,6,13.2,1.6,0.8],[-2,6,13.2,1.6,0.8],[14,6,13.2,1.6,0.8],[30,6,13.2,1.6,0.8],[46,6,13.2,1.6,0.8]],
      pots: 3
    },
    {
      t: 'rods',
      color: '8c2f2c',
      lines: [
        [[40,0,23],[42.4,16,23],0.38],
        [[41.5,0,23],[43.5,15.5,23],0.2],
        [[42.1,13.5,23],[46,13.5,23],0.12],
        [[52,0,23],[49.6,16,23],0.38],
        [[50.5,0,23],[48.5,15.5,23],0.2],
        [[49.9,13.5,23],[46,13.5,23],0.12]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '22405a',
      faces: [[[41.4,6.6,23.45],[50.6,6.6,23.45],[50.6,11.4,23.45],[41.4,11.4,23.45]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '22405a',
      faces: [[[41.4,6.6,22.55],[50.6,6.6,22.55],[50.6,11.4,22.55],[41.4,11.4,22.55]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'eef0f2',
      faces: [
        [[42.2,10,23.52],[49.4,10,23.52],[49.4,10.7,23.52],[42.2,10.7,23.52]],
        [[42.2,8.7,23.52],[48.6,8.7,23.52],[48.6,9.4,23.52],[42.2,9.4,23.52]],
        [[42.2,7.4,23.52],[47.6,7.4,23.52],[47.6,8.1,23.52],[42.2,8.1,23.52]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8c2f2c',
      faces: [
        [[48.1,14.6,23.1],[47.94,15.404,23.1],[47.485,16.085,23.1],[46.804,16.54,23.1],[46,16.7,23.1],[45.196,16.54,23.1],[44.515,16.085,23.1],[44.06,15.404,23.1],[43.9,14.6,23.1],[44.06,13.796,23.1],[44.515,13.115,23.1],[45.196,12.66,23.1],[46,12.5,23.1],[46.804,12.66,23.1],[47.485,13.115,23.1],[47.94,13.796,23.1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c8ccd0',
      faces: [
        [[46.7,14.6,23.18],[46.566,15.011,23.18],[46.216,15.266,23.18],[45.784,15.266,23.18],[45.434,15.011,23.18],[45.3,14.6,23.18],[45.434,14.189,23.18],[45.784,13.934,23.18],[46.216,13.934,23.18],[46.566,14.189,23.18]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8c2f2c',
      faces: [
        [[47.974,14.281,23.1],[48.736,14.325,23.1],[48.736,14.875,23.1],[47.974,14.919,23.1]],
        [[47.785,15.503,23.1],[48.375,15.986,23.1],[48.052,16.43,23.1],[47.41,16.018,23.1]],
        [[46.913,16.379,23.1],[47.107,17.118,23.1],[46.584,17.287,23.1],[46.307,16.576,23.1]],
        [[45.693,16.576,23.1],[45.416,17.287,23.1],[44.893,17.118,23.1],[45.087,16.379,23.1]],
        [[44.59,16.018,23.1],[43.948,16.43,23.1],[43.625,15.986,23.1],[44.215,15.503,23.1]],
        [[44.026,14.919,23.1],[43.264,14.875,23.1],[43.264,14.325,23.1],[44.026,14.281,23.1]],
        [[44.215,13.697,23.1],[43.625,13.214,23.1],[43.948,12.77,23.1],[44.59,13.182,23.1]],
        [[45.087,12.821,23.1],[44.893,12.082,23.1],[45.416,11.913,23.1],[45.693,12.624,23.1]],
        [[46.307,12.624,23.1],[46.584,11.913,23.1],[47.107,12.082,23.1],[46.913,12.821,23.1]],
        [[47.41,13.182,23.1],[48.052,12.77,23.1],[48.375,13.214,23.1],[47.785,13.697,23.1]]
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
