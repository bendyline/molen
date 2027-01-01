// Miaoli Railway Museum: The railway park of Miaoli: a big open shed with a grey metal roof on red columns over preserved locomotives (orange and blue diesels, black steam engines), and a white gate with a red tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'miaoli_railway_museum',
  title: 'Miaoli Railway Museum',
  anchor: [120.82198025,24.56778203],
  heading: 81.158,
  description: 'The railway park of Miaoli: a big open shed with a grey metal roof on red columns over preserved locomotives (orange and blue diesels, black steam engines), and a white gate with a red tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a8473a', trim: 'a8473a', roof: '7d8286', base: '8a5a4a', glass: '333a40' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [0.1,5,45.4,19.4,0] },
      y: 6,
      h: 0.25,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 9, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-12.4,-9.9,20,10,0] },
      y: 5.6,
      h: 0.25,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 8, dir: 0, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-22,0,-4.4], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-22,0,14.2], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-22,5.5,4.9], size: [0.3,0.4,19], color: 'a8473a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8f92',
      lines: [[[-22,5.6,-4.4],[-22,7.2,4.9],0.1],[[-22,7.2,4.9],[-22,5.6,14.2],0.1],[[-22,5.6,4.9],[-22,7.2,4.9],0.08]],
      near: 2
    },
    { t: 'box', at: [-13.2,0,-4.4], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-13.2,0,14.2], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-13.2,5.5,4.9], size: [0.3,0.4,19], color: 'a8473a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8f92',
      lines: [
        [[-13.2,5.6,-4.4],[-13.2,7.2,4.9],0.1],
        [[-13.2,7.2,4.9],[-13.2,5.6,14.2],0.1],
        [[-13.2,5.6,4.9],[-13.2,7.2,4.9],0.08]
      ],
      near: 2
    },
    { t: 'box', at: [-4.399999999999999,0,-4.4], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-4.399999999999999,0,14.2], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-4.399999999999999,5.5,4.9], size: [0.3,0.4,19], color: 'a8473a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8f92',
      lines: [
        [[-4.399999999999999,5.6,-4.4],[-4.399999999999999,7.2,4.9],0.1],
        [[-4.399999999999999,7.2,4.9],[-4.399999999999999,5.6,14.2],0.1],
        [[-4.399999999999999,5.6,4.9],[-4.399999999999999,7.2,4.9],0.08]
      ],
      near: 2
    },
    { t: 'box', at: [4.400000000000002,0,-4.4], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [4.400000000000002,0,14.2], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [4.400000000000002,5.5,4.9], size: [0.3,0.4,19], color: 'a8473a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8f92',
      lines: [
        [[4.400000000000002,5.6,-4.4],[4.400000000000002,7.2,4.9],0.1],
        [[4.400000000000002,7.2,4.9],[4.400000000000002,5.6,14.2],0.1],
        [[4.400000000000002,5.6,4.9],[4.400000000000002,7.2,4.9],0.08]
      ],
      near: 2
    },
    { t: 'box', at: [13.200000000000003,0,-4.4], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [13.200000000000003,0,14.2], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [13.200000000000003,5.5,4.9], size: [0.3,0.4,19], color: 'a8473a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8f92',
      lines: [
        [[13.200000000000003,5.6,-4.4],[13.200000000000003,7.2,4.9],0.1],
        [[13.200000000000003,7.2,4.9],[13.200000000000003,5.6,14.2],0.1],
        [[13.200000000000003,5.6,4.9],[13.200000000000003,7.2,4.9],0.08]
      ],
      near: 2
    },
    { t: 'box', at: [22,0,-4.4], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [22,0,14.2], size: [0.55,6,0.55], color: 'a8473a', deg: 0 },
    { t: 'box', at: [22,5.5,4.9], size: [0.3,0.4,19], color: 'a8473a', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '8a8f92',
      lines: [[[22,5.6,-4.4],[22,7.2,4.9],0.1],[[22,7.2,4.9],[22,5.6,14.2],0.1],[[22,5.6,4.9],[22,7.2,4.9],0.08]],
      near: 2
    },
    { t: 'box', at: [-21.6,0,-14.3], size: [0.45,5.6,0.45], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-12,0,-14.3], size: [0.45,5.6,0.45], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-3,0,-14.3], size: [0.45,5.6,0.45], color: 'a8473a', deg: 0 },
    { t: 'box', at: [-12,0.9,0.5], size: [11,0.35,2.4], color: '23211f', deg: 0 },
    { t: 'rods', color: '1d1d1f', lines: [[[-13.98,2.3,0.5],[-6.9399999999999995,2.3,0.5],0.95]] },
    { t: 'rods', color: '1c1b1a', lines: [[[-8.04,3.1,0.5],[-8.04,4.3,0.5],0.32]] },
    { t: 'rods', color: '1d1d1f', lines: [[[-12,3.1,0.5],[-12,3.8,0.5],0.42]] },
    { t: 'box', at: [-15.63,1.25,0.5], size: [3.3,2.6,2.5], color: '1d1d1f', deg: 0 },
    { t: 'box', at: [-15.63,2.6,0.5], size: [2.42,0.8,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-15.63,3.85,0.5], size: [3.74,0.2,2.6], color: '23211f', deg: 0 },
    { t: 'box', at: [-6.5,0.85,0.5], size: [0.25,0.55,2.5], color: 'a83c30', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-16.5,0.7,-0.55],[-16.5,0.7,1.55],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-13.5,0.7,-0.55],[-13.5,0.7,1.55],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-10.5,0.7,-0.55],[-10.5,0.7,1.55],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-7.5,0.7,-0.55],[-7.5,0.7,1.55],0.7]], near: 2 },
    { t: 'box', at: [-12,0,-0.25], size: [13,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-12,0,1.25], size: [13,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [9,0.9,0.5], size: [12,0.35,2.4], color: '23211f', deg: 0 },
    { t: 'rods', color: '222224', lines: [[[6.84,2.3,0.5],[14.52,2.3,0.5],0.95]] },
    { t: 'rods', color: '1c1b1a', lines: [[[13.32,3.1,0.5],[13.32,4.3,0.5],0.32]] },
    { t: 'rods', color: '222224', lines: [[[9,3.1,0.5],[9,3.8,0.5],0.42]] },
    { t: 'box', at: [5.04,1.25,0.5], size: [3.5999999999999996,2.6,2.5], color: '222224', deg: 0 },
    { t: 'box', at: [5.04,2.6,0.5], size: [2.64,0.8,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [5.04,3.85,0.5], size: [4.08,0.2,2.6], color: '23211f', deg: 0 },
    { t: 'box', at: [15,0.85,0.5], size: [0.25,0.55,2.5], color: 'a83c30', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[4,0.7,-0.55],[4,0.7,1.55],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[7.333333333333334,0.7,-0.55],[7.333333333333334,0.7,1.55],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[10.666666666666668,0.7,-0.55],[10.666666666666668,0.7,1.55],0.7]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[14,0.7,-0.55],[14,0.7,1.55],0.7]], near: 2 },
    { t: 'box', at: [9,0,-0.25], size: [14,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [9,0,1.25], size: [14,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-11,0.9,9.5], size: [12,0.35,2.5], color: '2b2826', deg: 0 },
    { t: 'box', at: [-9.32,1.25,9.5], size: [7.92,1.7,1.9], color: 'd9602c', deg: 0 },
    { t: 'box', at: [-15.08,1.25,9.5], size: [3.3600000000000003,2.7,2.5], color: 'd9602c', deg: 0 },
    { t: 'box', at: [-15.08,2.9,9.5], size: [3.4799999999999995,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-15.08,3.95,9.5], size: [3.7199999999999998,0.2,2.6], color: '2b2826', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-16,0.6,8.45],[-16,0.6,10.55],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-11,0.6,8.45],[-11,0.6,10.55],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[-6,0.6,8.45],[-6,0.6,10.55],0.6]], near: 2 },
    { t: 'box', at: [-11,0,8.75], size: [14,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-11,0,10.25], size: [14,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [9,0.9,9.5], size: [11,0.35,2.5], color: 'd9b42c', deg: 0 },
    { t: 'box', at: [10.54,1.25,9.5], size: [7.260000000000001,1.7,1.9], color: '2c4a9c', deg: 0 },
    { t: 'box', at: [5.26,1.25,9.5], size: [3.08,2.7,2.5], color: '2c4a9c', deg: 0 },
    { t: 'box', at: [5.26,2.9,9.5], size: [3.19,0.6,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [5.26,3.95,9.5], size: [3.41,0.2,2.6], color: 'd9b42c', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[4.5,0.6,8.45],[4.5,0.6,10.55],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[9,0.6,8.45],[9,0.6,10.55],0.6]], near: 2 },
    { t: 'rods', color: '23211f', lines: [[[13.5,0.6,8.45],[13.5,0.6,10.55],0.6]], near: 2 },
    { t: 'box', at: [9,0,8.75], size: [13,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [9,0,10.25], size: [13,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-12,0.9,-9.5], size: [9,0.35,2.4], color: '23211f', deg: 0 },
    { t: 'rods', color: '1f1f21', lines: [[[-13.62,2.3,-9.5],[-7.859999999999999,2.3,-9.5],0.95]] },
    { t: 'rods', color: '1c1b1a', lines: [[[-8.76,3.1,-9.5],[-8.76,4.3,-9.5],0.32]] },
    { t: 'rods', color: '1f1f21', lines: [[[-12,3.1,-9.5],[-12,3.8,-9.5],0.42]] },
    { t: 'box', at: [-14.97,1.25,-9.5], size: [2.6999999999999997,2.6,2.5], color: '1f1f21', deg: 0 },
    { t: 'box', at: [-14.97,2.6,-9.5], size: [1.98,0.8,2.56], color: '30383e', deg: 0 },
    { t: 'box', at: [-14.97,3.85,-9.5], size: [3.06,0.2,2.6], color: '23211f', deg: 0 },
    { t: 'box', at: [-7.5,0.85,-9.5], size: [0.25,0.55,2.5], color: 'a83c30', deg: 0 },
    { t: 'rods', color: '23211f', lines: [[[-15.5,0.7,-10.55],[-15.5,0.7,-8.45],0.7]], near: 2 },
    {
      t: 'rods',
      color: '23211f',
      lines: [[[-13.166666666666666,0.7,-10.55],[-13.166666666666666,0.7,-8.45],0.7]],
      near: 2
    },
    {
      t: 'rods',
      color: '23211f',
      lines: [[[-10.833333333333332,0.7,-10.55],[-10.833333333333332,0.7,-8.45],0.7]],
      near: 2
    },
    { t: 'rods', color: '23211f', lines: [[[-8.5,0.7,-10.55],[-8.5,0.7,-8.45],0.7]], near: 2 },
    { t: 'box', at: [-12,0,-10.25], size: [11,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [-12,0,-8.75], size: [11,0.12,0.12], color: '6b625a', deg: 0, near: 2 },
    { t: 'box', at: [30,0,-4.2], size: [0.9,7.4,0.9], color: 'e6e2d8', deg: 0 },
    { t: 'box', at: [30,0,4.2], size: [0.9,7.4,0.9], color: 'e6e2d8', deg: 0 },
    { t: 'box', at: [30,5,0], size: [0.5,1.4,7.6], color: '2a2622', deg: 0 },
    { t: 'box', at: [30.3,5.45,0], size: [0.1,0.5,6], color: 'c9a24a', deg: 0 },
    { t: 'box', at: [30,6.9,0], size: [0.7,0.5,9.6], color: 'd9d2c2', deg: 0 },
    { t: 'box', at: [30,7.4,0], size: [2.4,0.35,11.4], color: 'a8433a', deg: 0 },
    { t: 'box', at: [30,7.75,0], size: [1.6,0.35,10.4], color: 'b04a3e', deg: 0 },
    { t: 'box', at: [30,8.1,0], size: [0.7,0.35,9.4], color: '9c3c34', deg: 0 },
    { t: 'box', at: [30,8.2,-5.2], size: [0.5,0.7,0.9], color: '9c3c34', deg: 0 },
    { t: 'box', at: [30,8.2,5.2], size: [0.5,0.7,0.9], color: '9c3c34', deg: 0 }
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
