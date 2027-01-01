// Searsville Dam: Searsville: a small dam of big stepped concrete blocks, dark and mossy, with water falling white down the middle steps and a railed walkway on short piers over the open crest. Step count is estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'searsville_dam',
  title: 'Searsville Dam',
  anchor: [-122.238,37.4069],
  heading: 148,
  description: 'Searsville: a small dam of big stepped concrete blocks, dark and mossy, with water falling white down the middle steps and a railed walkway on short piers over the open crest. Step count is estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -69.9,
    z: 21,
    step: 6,
    nx: 18,
    h: [5.4,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.8,-2.3,-2.7,-2.7,-2.7,-2.5,-1.9,-0.1,3.7,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-3.8,-3.5,-2.8,-2.8,-2.8,-2.8,-2.8,-1.6,0.9,2.6,3.2,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,-3.1,-2.8,-2.8,-2.8,5.8,7,3.2,-1.6,-6.7,-9.5,-15.6,-19.4,-19.7,-19,-18.3,-20.3,-20.3,-20.3,-20.3,-20.3,-20.3,5.5,7.8,8,3.2,-0.3,-5.3,-9.5,-15.7,-19.5,-19.5,-19.1,-18,-17,-12.1,-8.7,-3.6,-20.3,-20.3,6.8,8.6,7.7,3.3,-1,-5,-10.1,-16.2,-18.2,-18.5,-18.1,-17.7,-14,-10.4,-6.3,-2.9,1.6,5,7.1,9.3,6.8,1.9,-2,-6.5,-10.8,-16.7,-17.8,-17.9,-17.9,-16.5,-11.8,-8.7,-5.9,-2,1.1,4.3,6.6,8.2]
  }
};

const design = {
  masses: [],
  parts: [
    {
      t: 'dam',
      type: 'gravity',
      path: [[23.6,39.5],[12.2,37.1],[-5.7,31.8],[-23.8,28.7],[-40.8,27.6],[-57.4,27.8],[-65.5,27.5]],
      down: [-106,169.6],
      y: -0.3,
      h: 17.5,
      walk: 3.6,
      batter: 0.55,
      color: '6f6a5c',
      road: '8d887a',
      block: 6,
      parapet: { h: 1, t: 0.2, color: 'cfd0cc' },
      spill: [
        {
          at: 45,
          w: 44,
          bays: 8,
          gate: 2.4,
          pier: 0.9,
          color: '6a675c',
          pierColor: '8a8577',
          gates: false,
          chute: false,
          deck: 3
        }
      ]
    },
    {
      t: 'dam',
      type: 'gravity',
      path: [[23.99,39.58],[12.2,37.1],[-5.7,31.8],[-23.8,28.7],[-40.8,27.6],[-57.4,27.8],[-65.9,27.49]],
      down: [-106,169.6],
      y: -6.3,
      h: 1,
      walk: 1,
      batter: 0.001,
      parapet: false,
      cut: false,
      color: '8a867c',
      road: '8a867c',
      near: 1,
      houses: [
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 1.4225000000000003,
          h: 3.1,
          drop: -2.05,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 2.2750000000000004,
          h: 1.5499999999999998,
          drop: -0.5,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 3.1275000000000004,
          h: 0,
          drop: 1.0499999999999998,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 3.9800000000000013,
          h: -1.5500000000000007,
          drop: 2.6000000000000014,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 4.8325000000000005,
          h: -3.0999999999999996,
          drop: 4.15,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 5.685000000000001,
          h: -4.65,
          drop: 5.700000000000001,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 6.537500000000001,
          h: -6.200000000000001,
          drop: 7.250000000000002,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 7.390000000000001,
          h: -7.75,
          drop: 8.8,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 8.242500000000001,
          h: -9.3,
          drop: 10.350000000000001,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 9.095000000000002,
          h: -10.850000000000001,
          drop: 11.900000000000002,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 7.7,
          w: 9.9,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 18.2,
          w: 9.9,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 28.9,
          w: 10.4,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 39.9,
          w: 10.4,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 50.9,
          w: 10.4,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: 'cdd6d4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 61.9,
          w: 10.4,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: 'eef4f4',
          roofColor: 'f6f9f9',
          windows: false
        },
        {
          at: 72.7,
          w: 9.9,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: '77715f',
          roofColor: '8a8473',
          windows: false
        },
        {
          at: 83.2,
          w: 9.9,
          d: 1.4,
          out: 9.9475,
          h: -12.399999999999999,
          drop: 13.45,
          color: '5b584c',
          roofColor: '8a8473',
          windows: false
        }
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
