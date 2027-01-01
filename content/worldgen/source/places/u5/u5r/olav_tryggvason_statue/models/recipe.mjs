// Olav Tryggvason (statue): Olav Tryggvason on Torvet in Trondheim: a green bronze of the king with conical helmet, sword and orb on a slender granite column of about 18 m that serves as the hand of a sundial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'olav_tryggvason_statue',
  title: 'Olav Tryggvason (statue)',
  anchor: [10.39505983,63.43049102],
  heading: 0,
  description: 'Olav Tryggvason on Torvet in Trondheim: a green bronze of the king with conical helmet, sword and orb on a slender granite column of about 18 m that serves as the hand of a sundial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  ground: false,
  tone: { base: '746d64', trim: '8d857a', wall: '8d857a', roof: '746d64' },
  mat: { base: 'stone_granite', trim: 'stone_granite', wall: 'stone_ashlar' },
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,3.4],[0.35,3.4],[0.35,2.7],[0.7,2.7]], color: '746d64', slot: 'trim', n: 8 },
    { t: 'box', at: [0,0.7,0], size: [3,0.5,3], color: '8d857a', slot: 'trim' },
    { t: 'box', at: [0,1.2,0], size: [2.3,1.5,2.3], color: '8d857a', slot: 'trim' },
    { t: 'box', at: [0,2.7,0], size: [2.6,0.3,2.6], color: '746d64', slot: 'trim' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[3,1.02],[3.5,0.92],[13.2,0.7],[13.35,0.84],[13.55,0.74],[14.15,1.18],[14.35,1.22]],
      color: '8d857a',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [0,14.35,0], size: [2.1,0.3,2.1], color: '746d64', slot: 'trim' },
    { t: 'box', at: [0,14.65,0], size: [1.3,0.3,1.3], color: '5d5850', slot: 'trim' },
    {
      t: 'statue',
      at: [0,0],
      y: 14.95,
      h: 3.25,
      pedestal: [0,0],
      color: '436459',
      wear: 'coat',
      beard: true,
      hat: 'helmet',
      detail: 3,
      arms: [[[0.25,0.72,0.03],[0.36,0.77,0.12],[0.39,0.78,0.13]],[[0.19,0.63,0.01],[0.19,0.5,0.07],[0.19,0.46,0.09]]],
      add: [
        { ball: [0.4,0.835,0.14], r: 0.042, k: 0.004, color: '436459' },
        { limb: [[0.4,0.87,0.14,0.008],[0.4,0.93,0.14,0.008]], k: 0.001, color: '436459' },
        { limb: [[0.378,0.912,0.14,0.008],[0.422,0.912,0.14,0.008]], k: 0.001, color: '436459' },
        { limb: [[-0.2,0.475,0.09,0.016],[0.05,0.3,0.14,0.012]], k: 0.001, color: '5a7d70' },
        { ball: [0,0.995,-0.005], r: [0.03,0.055,0.03], k: 0.02, color: '436459' },
        { ball: [0.12,0.03,0.06], r: 0.045, k: 0.008, color: '436459' }
      ]
    },
    { t: 'box', at: [0,0,8], size: [0.45,0.14,0.45], color: '746d64', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [3.9999999999999996,0,6.92820323027551],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [6.928203230275509,0,4.000000000000001],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [8,0,4.898587196589413e-16], size: [0.45,0.14,0.45], color: '746d64', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [6.92820323027551,0,-3.9999999999999982],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [3.9999999999999996,0,-6.92820323027551],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [9.797174393178826e-16,0,-8], size: [0.45,0.14,0.45], color: '746d64', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-4.000000000000001,0,-6.928203230275509],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-6.928203230275508,0,-4.0000000000000036],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-8,0,-1.4695761589768238e-15], size: [0.45,0.14,0.45], color: '746d64', slot: 'trim', near: 2 },
    {
      t: 'box',
      at: [-6.928203230275509,0,4.000000000000001],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
    },
    {
      t: 'box',
      at: [-4.0000000000000036,0,6.928203230275507],
      size: [0.45,0.14,0.45],
      color: '746d64',
      slot: 'trim',
      near: 2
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
