// Golden Gumboot: The Golden Gumboot in Tully: a 7.9 m tall golden-yellow rubber boot with a green tree frog climbing its shaft, a monument to the wettest town.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'golden_gumboot',
  title: 'Golden Gumboot',
  anchor: [145.9271676,-17.9339505],
  heading: 0,
  description: 'The Golden Gumboot in Tully: a 7.9 m tall golden-yellow rubber boot with a green tree frog climbing its shaft, a monument to the wettest town.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b7a447', base: '6f6a3c' },
  front: 0,
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      layers: [[0.3,1.5],[1.6,1.46],[3,1.4],[5.5,1.52],[7.55,1.66],[7.9,1.68]],
      color: 'b7a447',
      n: 28
    },
    { t: 'turned', at: [0,0], layers: [[7.05,1.731],[7.17,1.771],[7.25,1.731]], color: 'a8953e', n: 28, near: 1 },
    { t: 'turned', at: [0,0], layers: [[7.45,1.751],[7.57,1.791],[7.65,1.751]], color: 'a8953e', n: 28, near: 1 },
    { t: 'turned', at: [0,0], layers: [[7.88,1.5],[7.93,1.45]], color: '4a4426', n: 28 },
    {
      t: 'sculpt',
      at: [0,0],
      h: 2.9,
      tall: 2.9,
      color: 'b7a447',
      detail: 1.4,
      shapes: [
        { box: [-1.2,0.85,0], size: [3,1.1,2.7], round: 0.5 },
        { ball: [-2.9,0.82,0], r: [1.3,0.68,1.36], k: 0.5 },
        { limb: [[-0.1,1,0,1.45],[0,2.3,0,1.42]], k: 0.4 },
        { limb: [[-0.5,1.7,0,1.2],[-2.4,1.05,0,0.75]], k: 0.5 }
      ]
    },
    {
      t: 'sculpt',
      at: [0,0],
      h: 0.45,
      tall: 0.45,
      color: '7d7234',
      shapes: [
        { box: [-0.6,0.2,0], size: [4.4,0.42,2.9], round: 0.18 },
        { ball: [-2.9,0.2,0], r: [1.4,0.26,1.45] },
        { ball: [0.4,0.2,0], r: [1.45,0.26,1.55] }
      ]
    },
    {
      t: 'sculpt',
      at: [0,0],
      y: 0,
      h: 7.2,
      tall: 7.2,
      color: '3f7f46',
      detail: 2,
      shapes: [
        { ball: [0.05,5.2,1.66], r: [0.52,0.95,0.34], turn: [0,0,-0.2] },
        { ball: [0.25,6.3,1.72], r: [0.48,0.42,0.34], k: 0.2 },
        { ball: [-0.02,6.6,1.85], r: 0.17 },
        { ball: [0.55,6.55,1.85], r: 0.17 },
        { limb: [[-0.2,5.8,1.7,0.17],[-0.8,5.9,1.5,0.12],[-0.7,6.9,1.55,0.09]] },
        { limb: [[0.45,5.7,1.7,0.17],[1,5.5,1.4,0.12],[1.05,6.3,1.35,0.09]] },
        { limb: [[-0.2,4.5,1.7,0.2],[-0.95,4.9,1.4,0.15],[-0.85,3.9,1.45,0.08]] },
        { limb: [[0.2,4.4,1.7,0.2],[0.75,4,1.55,0.15],[0.55,3,1.62,0.1],[0.95,2.4,1.45,0.07]] },
        { ball: [-0.7,6.95,1.55], r: [0.17,0.14,0.1] },
        { ball: [1.05,6.35,1.36], r: [0.17,0.14,0.1] },
        { ball: [-0.85,3.85,1.45], r: [0.17,0.14,0.1] },
        { ball: [0.95,2.35,1.45], r: [0.17,0.14,0.1] }
      ]
    },
    { t: 'box', at: [-0.02,6.57,2], size: [0.1,0.1,0.05], color: '1f241c', deg: 0, near: 1 },
    { t: 'box', at: [0.55,6.5200000000000005,2], size: [0.1,0.1,0.05], color: '1f241c', deg: 0, near: 1 },
    { t: 'box', at: [0.9,0.55,2.6], size: [1.7,0.65,0.1], color: '3f5a46', deg: 0, near: 1 },
    { t: 'boxes', color: '6a6a62', near: 1, at: [[0.2,0,2.6,0.1,0.6,0.1,0],[1.6,0,2.6,0.1,0.6,0.1,0]] }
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
