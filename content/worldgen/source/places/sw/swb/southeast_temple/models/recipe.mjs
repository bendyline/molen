// Southeast Temple: Footings of the Southeast Temple in the Athenian Agora: the stone bases of the porch columns and broken lines of low blocks round the cella.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'southeast_temple',
  title: 'Southeast Temple',
  anchor: [23.724235,37.9740236],
  heading: 7,
  description: 'Footings of the Southeast Temple in the Athenian Agora: the stone bases of the porch columns and broken lines of low blocks round the cella.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b9ac92' },
  mat: { wall: 'stone_limestone' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.3,"hidden":true}],
  parts: [
    { t: 'box', at: [-4.5,0,8.6], size: [1.426,0.22,1.426], color: 'a89c86', deg: 12 },
    { t: 'turned', at: [-4.5,8.6], n: 12, color: 'bfae94', layers: [[0.22,0.62],[0.97,0.5766]] },
    { t: 'box', at: [-1.5,0,8.6], size: [1.426,0.22,1.426], color: 'a89c86', deg: 12 },
    { t: 'turned', at: [-1.5,8.6], n: 12, color: 'bfae94', layers: [[0.22,0.62],[0.77,0.5766]] },
    { t: 'box', at: [1.5,0,8.6], size: [1.426,0.22,1.426], color: 'a89c86', deg: 12 },
    { t: 'turned', at: [1.5,8.6], n: 12, color: 'bfae94', layers: [[0.22,0.62],[0.97,0.5766]] },
    { t: 'box', at: [4.5,0,8.6], size: [1.426,0.22,1.426], color: 'a89c86', deg: 12 },
    { t: 'turned', at: [4.5,8.6], n: 12, color: 'bfae94', layers: [[0.22,0.62],[0.77,0.5766]] },
    { t: 'box', at: [-4.8125,0,4.8], size: [1.1824999999999999,0.28,0.85], color: 'b9ac92', deg: 0 },
    { t: 'box', at: [-3.4375,0,4.8], size: [1.1824999999999999,0.38,0.85], color: 'a89c86', deg: 0 },
    { t: 'box', at: [-0.6875,0,4.8], size: [1.1824999999999999,0.28,0.85], color: 'b9ac92', deg: 0 },
    { t: 'box', at: [0.6875,0,4.8], size: [1.1824999999999999,0.38,0.85], color: 'a89c86', deg: 0 },
    { t: 'box', at: [2.0625,0,4.8], size: [1.1824999999999999,0.48000000000000004,0.85], color: 'c4b69a', deg: 0 },
    { t: 'box', at: [4.8125,0,4.8], size: [1.1824999999999999,0.38,0.85], color: 'a89c86', deg: 0 },
    { t: 'box', at: [-5.5,0,3.3], size: [1.204,0.38,0.85], color: 'a89c86', deg: 90 },
    { t: 'box', at: [-5.5,0,0.5], size: [1.204,0.28,0.85], color: 'b9ac92', deg: 90 },
    { t: 'box', at: [-5.5,0,-0.9000000000000004], size: [1.204,0.38,0.85], color: 'a89c86', deg: 90 },
    { t: 'box', at: [-5.5,0,-2.3], size: [1.204,0.48000000000000004,0.85], color: 'c4b69a', deg: 90 },
    { t: 'box', at: [-5.5,0,-5.1], size: [1.204,0.38,0.85], color: 'a89c86', deg: 90 },
    { t: 'box', at: [-5.5,0,-6.5], size: [1.204,0.48000000000000004,0.85], color: 'c4b69a', deg: 90 },
    { t: 'box', at: [-5.5,0,-7.899999999999999], size: [1.204,0.28,0.85], color: 'b9ac92', deg: 90 },
    { t: 'box', at: [5.5,0,3.3], size: [1.204,0.28,0.85], color: 'b9ac92', deg: 90 },
    { t: 'box', at: [5.5,0,1.9000000000000004], size: [1.204,0.38,0.85], color: 'a89c86', deg: 90 },
    { t: 'box', at: [5.5,0,0.5], size: [1.204,0.48000000000000004,0.85], color: 'c4b69a', deg: 90 },
    { t: 'box', at: [5.5,0,-2.3], size: [1.204,0.38,0.85], color: 'a89c86', deg: 90 },
    { t: 'box', at: [5.5,0,-3.7], size: [1.204,0.48000000000000004,0.85], color: 'c4b69a', deg: 90 },
    { t: 'box', at: [5.5,0,-5.1], size: [1.204,0.28,0.85], color: 'b9ac92', deg: 90 },
    { t: 'box', at: [5.5,0,-7.899999999999999], size: [1.204,0.48000000000000004,0.85], color: 'c4b69a', deg: 90 },
    { t: 'box', at: [-2.857142857142857,0,-9.2], size: [1.2285714285714286,0.28,0.85], color: 'b9ac92', deg: 0 },
    { t: 'box', at: [-1.4285714285714284,0,-9.2], size: [1.2285714285714286,0.38,0.85], color: 'a89c86', deg: 0 },
    { t: 'box', at: [0,0,-9.2], size: [1.2285714285714286,0.48000000000000004,0.85], color: 'c4b69a', deg: 0 },
    { t: 'box', at: [2.8571428571428568,0,-9.2], size: [1.2285714285714286,0.38,0.85], color: 'a89c86', deg: 0 },
    {
      t: 'box',
      at: [4.2857142857142865,0,-9.2],
      size: [1.2285714285714286,0.48000000000000004,0.85],
      color: 'c4b69a',
      deg: 0
    },
    { t: 'box', at: [-2.55,0,-3.5], size: [1.462,0.38,0.85], color: 'a89c86', deg: 0 },
    { t: 'box', at: [0.8500000000000001,0,-3.5], size: [1.462,0.28,0.85], color: 'b9ac92', deg: 0 },
    { t: 'box', at: [2.5500000000000003,0,-3.5], size: [1.462,0.38,0.85], color: 'a89c86', deg: 0 },
    { t: 'box', at: [-2.2,0,1.2], size: [1.6,0.45,1.1], color: 'c4b69a', deg: 24 },
    { t: 'box', at: [2.8,0,-6], size: [1.3,0.5,0.9], color: 'b9ac92', deg: -31 },
    { t: 'box', at: [7.6,0,1], size: [1.1,0.6,1.1], color: 'bfae94', deg: 40 },
    { t: 'turned', at: [-7.6,6], n: 12, color: 'c4b69a', layers: [[0,0.55],[0.9,0.53]] }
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
