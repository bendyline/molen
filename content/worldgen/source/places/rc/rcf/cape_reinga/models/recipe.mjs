// Cape Reinga: The lighthouse of Cape Reinga at the northern tip of New Zealand: a short white eight-sided tower with a railed gallery and a glazed lantern, and beside it the yellow signpost with the distances to far places.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_reinga',
  title: 'Cape Reinga',
  anchor: [172.6775761,-34.4267154],
  heading: 0.415714,
  description: 'The lighthouse of Cape Reinga at the northern tip of New Zealand: a short white eight-sided tower with a railed gallery and a glazed lantern, and beside it the yellow signpost with the distances to far places.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-2.38,3.26],[-1.02,3.85],[1.4,3.84],[2.57,3.02],[3.7,1.09],[3.68,-1.34],[3.09,-2.41],[1.02,-3.85],[-1.82,-3.5],[-3.49,-1.54],[-3.81,1.01]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  bury: 3,
  tone: {
    wall: 'eff0ee',
    trim: 'f1f2f0',
    roof: 'eceeec',
    base: 'dcdcd6',
    glass: '46525a',
    door: 'c9cdca',
    metal: 'e9ebea',
    gold: 'e0a91f'
  },
  mat: { wall: 'stucco', trim: 'metal_painted', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 0.7,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: 'd6d6cf' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'eff0ee',
      layers: [[0.7,2.5],[1.1,2.5],[1.3,2.2],[5.7,1.7],[5.9,1.95],[6.2,2.35]]
    },
    { t: 'turned', at: [0,0], n: 16, slot: 'trim', color: 'e6e8e5', layers: [[6.2,2.6],[6.42,2.6]] },
    { t: 'turned', at: [0,0], n: 12, slot: 'trim', color: 'eff0ee', layers: [[6.42,1.35],[7.3,1.35],[7.3,1.28]] },
    { t: 'turned', at: [0,0], n: 12, slot: 'glass', color: '5b6a72', layers: [[7.3,1.22],[8.8,1.22]] },
    {
      t: 'rods',
      color: 'eceeec',
      lines: [
        [[1.27,7.3,0],[1.1,8.8,0.63],0.035],
        [[1.1,7.3,0.63],[1.27,8.8,0],0.035],
        [[1.1,7.3,0.63],[0.64,8.8,1.1],0.035],
        [[0.64,7.3,1.1],[1.1,8.8,0.63],0.035],
        [[0.64,7.3,1.1],[0,8.8,1.27],0.035],
        [[0,7.3,1.27],[0.64,8.8,1.1],0.035],
        [[0,7.3,1.27],[-0.63,8.8,1.1],0.035],
        [[-0.63,7.3,1.1],[0,8.8,1.27],0.035],
        [[-0.63,7.3,1.1],[-1.1,8.8,0.63],0.035],
        [[-1.1,7.3,0.63],[-0.63,8.8,1.1],0.035],
        [[-1.1,7.3,0.63],[-1.27,8.8,0],0.035],
        [[-1.27,7.3,0],[-1.1,8.8,0.63],0.035],
        [[-1.27,7.3,0],[-1.1,8.8,-0.64],0.035],
        [[-1.1,7.3,-0.64],[-1.27,8.8,0],0.035],
        [[-1.1,7.3,-0.64],[-0.64,8.8,-1.1],0.035],
        [[-0.64,7.3,-1.1],[-1.1,8.8,-0.64],0.035],
        [[-0.64,7.3,-1.1],[0,8.8,-1.27],0.035],
        [[0,7.3,-1.27],[-0.64,8.8,-1.1],0.035],
        [[0,7.3,-1.27],[0.64,8.8,-1.1],0.035],
        [[0.64,7.3,-1.1],[0,8.8,-1.27],0.035],
        [[0.64,7.3,-1.1],[1.1,8.8,-0.64],0.035],
        [[1.1,7.3,-0.64],[0.64,8.8,-1.1],0.035],
        [[1.1,7.3,-0.64],[1.27,8.8,0],0.035],
        [[1.27,7.3,0],[1.1,8.8,-0.64],0.035]
      ]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'eceeec',
      layers: [[8.8,1.5],[8.95,1.5],[9.35,1.12],[9.65,0.6],[9.75,0.28],[10,0.32],[10.15,0.1]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'e9ebea',
      lines: [
        [[2.5,6.4,0],[2.5,7.45,0],0.03],
        [[2.5,7.45,0],[2.17,7.45,1.25],0.035],
        [[2.5,6.95,0],[2.17,6.95,1.25],0.022],
        [[2.17,6.4,1.25],[2.17,7.45,1.25],0.03],
        [[2.17,7.45,1.25],[1.25,7.45,2.17],0.035],
        [[2.17,6.95,1.25],[1.25,6.95,2.17],0.022],
        [[1.25,6.4,2.17],[1.25,7.45,2.17],0.03],
        [[1.25,7.45,2.17],[0,7.45,2.5],0.035],
        [[1.25,6.95,2.17],[0,6.95,2.5],0.022],
        [[0,6.4,2.5],[0,7.45,2.5],0.03],
        [[0,7.45,2.5],[-1.25,7.45,2.17],0.035],
        [[0,6.95,2.5],[-1.25,6.95,2.17],0.022],
        [[-1.25,6.4,2.17],[-1.25,7.45,2.17],0.03],
        [[-1.25,7.45,2.17],[-2.17,7.45,1.25],0.035],
        [[-1.25,6.95,2.17],[-2.17,6.95,1.25],0.022],
        [[-2.17,6.4,1.25],[-2.17,7.45,1.25],0.03],
        [[-2.17,7.45,1.25],[-2.5,7.45,0],0.035],
        [[-2.17,6.95,1.25],[-2.5,6.95,0],0.022],
        [[-2.5,6.4,0],[-2.5,7.45,0],0.03],
        [[-2.5,7.45,0],[-2.17,7.45,-1.25],0.035],
        [[-2.5,6.95,0],[-2.17,6.95,-1.25],0.022],
        [[-2.17,6.4,-1.25],[-2.17,7.45,-1.25],0.03],
        [[-2.17,7.45,-1.25],[-1.25,7.45,-2.17],0.035],
        [[-2.17,6.95,-1.25],[-1.25,6.95,-2.17],0.022],
        [[-1.25,6.4,-2.17],[-1.25,7.45,-2.17],0.03],
        [[-1.25,7.45,-2.17],[0,7.45,-2.5],0.035],
        [[-1.25,6.95,-2.17],[0,6.95,-2.5],0.022],
        [[0,6.4,-2.5],[0,7.45,-2.5],0.03],
        [[0,7.45,-2.5],[1.25,7.45,-2.17],0.035],
        [[0,6.95,-2.5],[1.25,6.95,-2.17],0.022],
        [[1.25,6.4,-2.17],[1.25,7.45,-2.17],0.03],
        [[1.25,7.45,-2.17],[2.17,7.45,-1.25],0.035],
        [[1.25,6.95,-2.17],[2.17,6.95,-1.25],0.022],
        [[2.17,6.4,-1.25],[2.17,7.45,-1.25],0.03],
        [[2.17,7.45,-1.25],[2.5,7.45,0],0.035],
        [[2.17,6.95,-1.25],[2.5,6.95,0],0.022]
      ]
    },
    { t: 'box', at: [0,0.7,2.2], size: [0.95,2.1,0.5], slot: 'trim', color: 'd3d8d6' },
    { t: 'rods', color: 'd9dcd8', lines: [[[-6.2,-1.6,4],[-6.2,4,4],0.08]] },
    { t: 'box', at: [-5.5,3.75,4.26], size: [1.5,0.24,0.06], deg: 20, slot: 'trim', color: 'e2ae24' },
    { t: 'box', at: [-6.01,3.4,4.72], size: [1.5,0.24,0.06], deg: 75, slot: 'trim', color: 'e2ae24' },
    { t: 'box', at: [-5.59,3.05,3.57], size: [1.5,0.24,0.06], deg: -35, slot: 'trim', color: 'e2ae24' },
    { t: 'box', at: [-6.68,2.7,4.57], size: [1.5,0.24,0.06], deg: 130, slot: 'trim', color: 'e2ae24' },
    { t: 'box', at: [-5.72,2.35,4.57], size: [1.5,0.24,0.06], deg: 50, slot: 'trim', color: 'e2ae24' },
    { t: 'box', at: [-6.07,2,3.26], size: [1.5,0.24,0.06], deg: -80, slot: 'trim', color: 'e2ae24' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
