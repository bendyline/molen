// Wainwright Tomb: Louis Sullivan’s Wainwright Tomb: a limestone cube with a low dome, carved borders, a green bronze lattice door and terrace walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wainwright_tomb',
  title: 'Wainwright Tomb',
  anchor: [-90.2249331,38.6895987],
  heading: -49.399,
  description: 'Louis Sullivan’s Wainwright Tomb: a limestone cube with a low dome, carved borders, a green bronze lattice door and terrace walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  tone: { base: '8f8a7e', trim: 'cfccc3', metal: '3a3b36' },
  mat: { base: 'stone_limestone', trim: 'stone_limestone' },
  parts: [
    { t: 'box', at: [0,0,3.2], size: [7.2,0.2,3.5], color: 'bfb7a2', slot: 'base' },
    { t: 'box', at: [0,0.2,3.04], size: [7.2,0.2,2.84], color: 'bfb7a2', slot: 'base' },
    { t: 'box', at: [0,0.4,2.8800000000000003], size: [7.2,0.2,2.1799999999999997], color: 'bfb7a2', slot: 'base' },
    { t: 'box', at: [0,0,-0.9], size: [6.7,0.6,6.7], color: 'bfb7a2', slot: 'base' },
    { t: 'box', at: [0,0.6,-0.9], size: [6.3,4.25,6.3], color: 'cdc3aa', slot: 'trim' },
    { t: 'box', at: [0,4.85,-0.9], size: [6.4399999999999995,0.14,6.4399999999999995], color: 'c4baa2', slot: 'trim' },
    { t: 'box', at: [0,4.47,2.26], size: [6.2,0.3,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [-2.95,4.3,2.26], size: [0.3,0.16999999999999976,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [2.95,4.3,2.26], size: [0.3,0.16999999999999976,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [3.1599999999999997,4.47,-0.9], size: [0.05,0.3,6.2], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [0,4.47,-4.06], size: [6.2,0.3,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [-2.95,4.3,-4.06], size: [0.3,0.16999999999999976,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [2.95,4.3,-4.06], size: [0.3,0.16999999999999976,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [-3.1599999999999997,4.47,-0.9], size: [0.05,0.3,6.2], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [0,3.68,2.27], size: [4,0.27,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [-1.865,0.6,2.27], size: [0.27,3.08,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [1.865,0.6,2.27], size: [0.27,3.08,0.05], color: '968a6e', slot: 'trim' },
    { t: 'box', at: [0,0.6,2.27], size: [1.75,2.55,0.05], color: '8f866f', slot: 'trim' },
    { t: 'box', at: [0,0.6,2.3], size: [1.45,2.35,0.05], color: '2f5d4c', slot: 'trim' },
    { t: 'box', at: [-0.48,0.65,2.335], size: [0.05,2.25,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.24,0.65,2.335], size: [0.05,2.25,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [0,0.65,2.335], size: [0.08,2.25,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [0.24,0.65,2.335], size: [0.05,2.25,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [0.48,0.65,2.335], size: [0.05,2.25,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [0,1.15,2.35], size: [1.4,0.05,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [0,1.75,2.35], size: [1.4,0.05,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [0,2.35,2.35], size: [1.4,0.05,0.02], color: '5f8f78', slot: 'trim', near: 1 },
    { t: 'box', at: [3.17,2.1,-0.9], size: [0.05,0.9,1.45], color: '8f866f', slot: 'trim' },
    { t: 'box', at: [3.195,2.22,-0.9], size: [0.05,0.68,1.15], color: '2f5d4c', slot: 'trim' },
    { t: 'box', at: [-3.17,2.1,-0.9], size: [0.05,0.9,1.45], color: '8f866f', slot: 'trim' },
    { t: 'box', at: [-3.195,2.22,-0.9], size: [0.05,0.68,1.15], color: '2f5d4c', slot: 'trim' },
    { t: 'box', at: [-2.8,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-2.4499999999999997,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-2.0999999999999996,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.75,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.4,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.0499999999999998,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.7000000000000002,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.3500000000000001,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [0,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [0.3500000000000001,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [0.7000000000000002,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.0499999999999998,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.3999999999999995,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.75,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [2.0999999999999996,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [2.45,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [2.8,4.55,2.32], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.75,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.4,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.05,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.7000000000000002,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-0.3500000000000001,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [0,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [0.34999999999999964,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [0.6999999999999997,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.0499999999999998,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.4,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.75,3.73,2.315], size: [0.17,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,0.85,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,1.2,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,1.5499999999999998,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,1.9,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,2.25,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,2.6,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,2.9499999999999997,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [-1.87,3.3,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,0.85,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,1.2,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,1.5499999999999998,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,1.9,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,2.25,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,2.6,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,2.9499999999999997,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'box', at: [1.87,3.3,2.315], size: [0.16,0.17,0.03], color: 'bcb196', slot: 'trim', near: 1 },
    { t: 'turned', at: [0,-0.9], layers: [[4.989999999999999,2.02],[5.21,1.98]], color: 'c4baa2', slot: 'trim', n: 28 },
    {
      t: 'turned',
      at: [0,-0.9],
      layers: [[5.21,1.86],[5.487028257262902,1.8242606215500088],[5.753410473958428,1.7184159304709934],[5.998909730887835,1.5465334788827343],[6.214091629284898,1.3152186130069785],[6.390686849469614,1.0333606334164602],[6.521908936166027,0.7117911841990672],[6.602715098172587,0.3628679989499987],[6.63,0.03]],
      color: 'd0c6ae',
      slot: 'trim',
      n: 28
    },
    { t: 'box', at: [4.7,0,3], size: [2.05,1.95,1.7], color: 'cdc3aa', slot: 'trim' },
    { t: 'box', at: [4.7,1.95,3], size: [2.2,0.16,1.85], color: 'c4baa2', slot: 'trim' },
    { t: 'box', at: [3.95,0,1.9], size: [0.5,1.55,0.65], color: 'cdc3aa', slot: 'trim' },
    { t: 'box', at: [3.45,0.6,3], size: [0.55,0.45,1.3], color: 'bdb39c', slot: 'trim' },
    { t: 'box', at: [-4.7,0,3], size: [2.05,1.95,1.7], color: 'cdc3aa', slot: 'trim' },
    { t: 'box', at: [-4.7,1.95,3], size: [2.2,0.16,1.85], color: 'c4baa2', slot: 'trim' },
    { t: 'box', at: [-3.95,0,1.9], size: [0.5,1.55,0.65], color: 'cdc3aa', slot: 'trim' },
    { t: 'box', at: [-3.45,0.6,3], size: [0.55,0.45,1.3], color: 'bdb39c', slot: 'trim' }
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
