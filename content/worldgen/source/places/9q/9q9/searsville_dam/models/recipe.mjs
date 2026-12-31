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
    x: -69.8,
    z: 21,
    step: 6,
    nx: 18,
    h: [9,5.8,3.2,0.9,-0.9,-1.7,-2.1,-2.2,-2,-1.5,-1,-1.1,-1,-0.7,-0.3,-0.4,-0.2,0.5,8.2,5.1,2.3,-0.2,-1.7,-2.7,-3.2,-3.6,-3.6,-3.3,-2.8,-2.2,-2,-1.4,-0.9,-0.5,0.7,1.4,7.7,-1.1,-8.9,-16.5,-18.1,-19.7,-20.4,-20.8,-21.3,-21.1,-20.9,-20.7,-3.2,-2,-1.4,-0.1,1.3,2.3,7.2,-2.2,-9.9,-16.7,-18.3,-19.9,-20.4,-20.8,-21.3,-21,-20.9,-20.6,-19.9,-17.9,-10.2,-2.5,2.2,3.6,7.4,-3.2,-11,-16.9,-18.5,-20.1,-20.5,-20.9,-21.3,-21,-20.9,-20.5,-19.8,-16.9,-9.2,-1.4,3.4,5.2,7.6,-4.3,-12,-17.1,-18.7,-20.1,-20.5,-21,-21.2,-21,-20.8,-20.4,-19.8,-15.8,-8.1,-0.4,4.2,6.5,7.5,-5.3,-13,-17.3,-19,-20.2,-20.6,-21,-21.2,-21,-20.8,-20.3,-19.7,-14.8,-7.1,0.7,4.9,7.2]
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
      y: 2,
      h: 19.8,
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
      path: [[23.6,39.5],[12.2,37.1],[-5.7,31.8],[-23.8,28.7],[-40.8,27.6],[-57.4,27.8],[-65.5,27.5]],
      down: [-106,169.6],
      y: -4,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
          at: 7.25,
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
          at: 17.75,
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
          at: 28.5,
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
          at: 39.5,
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
          at: 50.5,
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
          at: 61.5,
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
          at: 72.25,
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
          at: 82.75,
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
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
