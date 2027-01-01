// Turkish and Islamic Arts Museum: The Ibrahim Pasha Palace on Sultanahmet Square: massive walls of grey stone striped with brick, a tall end block with a red timber balcony room under its own pointed cap, and a lower arcaded range round courtyards.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'turkish_and_islamic_arts_museum',
  title: 'Turkish and Islamic Arts Museum',
  anchor: [28.97478604,41.00647],
  heading: -55.592,
  description: 'The Ibrahim Pasha Palace on Sultanahmet Square: massive walls of grey stone striped with brick, a tall end block with a red timber balcony room under its own pointed cap, and a lower arcaded range round courtyards.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[23.66,28.25],[23.78,12.06],[18.4,12.2],[18.5,5.57],[25.76,5.79],[25.72,27.66],[64.09,27.87],[64.3,-0.94],[28.49,-0.99],[28.44,-5.06],[19.37,-5.13],[19.58,-27.95],[10.84,-27.96],[10.78,-22.46],[-65.03,-22.69],[-65.27,27.99]],
      holes: [
        [[-47.14,-10.92],[-46.82,23.82],[-15.51,23.68],[-15.57,14.43],[-8.25,14.34],[-8.51,-11.15]],
        [[50.48,3.61],[38.54,3.32],[38.25,15.25],[50.01,15.67]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -70,
    z: -32.2,
    step: 6,
    nx: 25,
    h: [3.4,3.5,3.5,3.6,3.6,3.7,3.7,3.6,3.5,3.3,3.1,2.9,2.7,2.4,2.1,1.6,1.2,0.7,0.2,-0.3,-0.8,-1.3,-1.8,-2.1,-2.4,3.2,3.2,3.3,3.3,3.3,3.4,3.3,3.3,3.1,2.9,2.7,2.4,2.2,1.9,1.4,1,0.5,0,-0.5,-1,-1.6,-2.1,-2.5,-2.9,-3.2,2.9,2.9,3,3,3,3,3.1,2.9,2.8,2.5,2.3,2,1.6,1.2,0.8,0.3,-0.2,-0.6,-1.1,-1.7,-2.3,-2.8,-3.2,-3.6,-3.9,2.7,2.7,2.7,2.7,2.7,2.7,2.7,2.6,2.4,2.2,1.8,1.5,1.1,0.6,0.2,-0.3,-0.8,-1.3,-1.8,-2.3,-2.8,-3.3,-3.8,-4.1,-4.4,2.4,2.4,2.4,2.4,2.4,2.3,2.3,2.2,2.1,1.7,1.4,0.9,0.5,0.1,-0.4,-0.9,-1.4,-1.9,-2.3,-2.8,-3.4,-3.8,-4.2,-4.5,-4.8,2.2,2.2,2.1,2.1,2,2,1.9,1.8,1.6,1.3,0.9,0.5,0,-0.4,-0.9,-1.4,-1.9,-2.4,-2.9,-3.4,-3.8,-4.2,-4.6,-5,-5.2,2,1.9,1.8,1.8,1.7,1.7,1.6,1.4,1.2,0.9,0.5,0,-0.4,-0.9,-1.4,-1.9,-2.4,-2.9,-3.4,-3.8,-4.2,-4.6,-5,-5.2,-5.4,1.8,1.7,1.6,1.5,1.4,1.3,1.2,1,0.8,0.5,0.1,-0.4,-0.9,-1.4,-1.9,-2.4,-2.9,-3.4,-3.8,-4.3,-4.7,-5,-5.2,-5.4,-5.6,1.6,1.5,1.4,1.2,1.1,1,0.9,0.7,0.4,0.1,-0.3,-0.8,-1.3,-1.8,-2.3,-2.8,-3.3,-3.8,-4.2,-4.7,-5,-5.2,-5.4,-5.5,-5.7,1.4,1.3,1.1,1,0.9,0.7,0.5,0.3,0.1,-0.3,-0.7,-1.1,-1.6,-2.2,-2.7,-3.2,-3.7,-4.2,-4.6,-4.9,-5.2,-5.4,-5.6,-5.7,-5.8,1.2,1,0.9,0.8,0.6,0.4,0.2,0,-0.3,-0.6,-1,-1.5,-2,-2.5,-3,-3.6,-4,-4.4,-4.8,-5.1,-5.4,-5.6,-5.7,-5.8,-5.9,0.9,0.7,0.6,0.5,0.3,0.2,0,-0.3,-0.6,-1,-1.4,-1.8,-2.3,-2.8,-3.4,-3.9,-4.3,-4.6,-5,-5.3,-5.5,-5.7,-5.9,-6,-6,0.6,0.4,0.3,0.2,0.1,-0.1,-0.4,-0.6,-0.9,-1.3,-1.7,-2.2,-2.7,-3.2,-3.6,-4.1,-4.5,-4.8,-5.2,-5.5,-5.7,-5.9,-6,-6,-6.1]
  }
};

const design = {
  tone: { wall: 'c0ad94', trim: 'd8cab0', roof: '8b8f92', base: '9a8a76', glass: '2e3538', door: '5a3a28', wall2: 'b4735a' },
  mat: { wall: 'stone_limestone', wall2: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: 2,
      face: { style: 'slits', bay: 7, w: 1.3, h: 0.3 },
      courses: [1],
      base: { h: 1.6, out: 0.2 },
      cornice: 'eaves',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-53.5,2,23,51,0] },
      y: 0.02,
      h: 20,
      floors: [6,4.6,4.6,4.8],
      face: { style: 'slits', bay: 6.4, w: 1.2, h: 0.42 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 17, over: 1 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [4], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'bands', mass: 1, ys: [6.4], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'bands', mass: 1, ys: [8.6], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'bands', mass: 1, ys: [11], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'bands', mass: 1, ys: [13.4], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'bands', mass: 1, ys: [15.6], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'bands', mass: 1, ys: [17.6], h: 0.5, d: 0.05, color: 'b4735a' },
    { t: 'relief', mass: 0, edge: 15, x: 31, y: 0.6, w: 6.4, h: 5.6, d: 0.12, color: '8a7864' },
    { t: 'relief', mass: 0, edge: 15, x: 42, y: 0.6, w: 6.4, h: 5.6, d: 0.12, color: '8a7864' },
    { t: 'relief', mass: 0, edge: 15, x: 53, y: 0.6, w: 6.4, h: 5.6, d: 0.12, color: '8a7864' },
    { t: 'relief', mass: 0, edge: 15, x: 64, y: 0.6, w: 6.4, h: 5.6, d: 0.12, color: '8a7864' },
    { t: 'relief', mass: 0, edge: 15, x: 75, y: 0.6, w: 6.4, h: 5.6, d: 0.12, color: '8a7864' },
    { t: 'turned', at: [-34,28.05], layers: [[5.9,3.2],[6.6,2.4],[7.1,0.3]], color: '8a7864' },
    { t: 'turned', at: [-23,28.05], layers: [[5.9,3.2],[6.6,2.4],[7.1,0.3]], color: '8a7864' },
    { t: 'turned', at: [-12,28.05], layers: [[5.9,3.2],[6.6,2.4],[7.1,0.3]], color: '8a7864' },
    { t: 'turned', at: [-1,28.05], layers: [[5.9,3.2],[6.6,2.4],[7.1,0.3]], color: '8a7864' },
    { t: 'turned', at: [10,28.05], layers: [[5.9,3.2],[6.6,2.4],[7.1,0.3]], color: '8a7864' },
    { t: 'box', at: [-57,13.2,29], size: [7,0.5,3.4], color: '8c3a2a' },
    { t: 'box', at: [-57,16.4,29], size: [7.4,0.4,3.8], color: '8c3a2a' },
    { t: 'box', at: [-60.2,13.7,30.4], size: [0.25,2.7,0.25], color: '8c3a2a' },
    { t: 'box', at: [-57,13.7,30.4], size: [0.25,2.7,0.25], color: '8c3a2a' },
    { t: 'box', at: [-53.8,13.7,30.4], size: [0.25,2.7,0.25], color: '8c3a2a' },
    { t: 'box', at: [-57,13.7,28.4], size: [6.6,2.7,1.6], color: 'a04a34' },
    { t: 'box', at: [-57,14,30.45], size: [6.6,0.8,0.12], color: '8c3a2a' },
    { t: 'rods', color: '6e2e22', lines: [[[-59.5,11,27.6],[-59.5,13.2,30.2],0.18]] },
    { t: 'rods', color: '6e2e22', lines: [[[-57,11,27.6],[-57,13.2,30.2],0.18]] },
    { t: 'rods', color: '6e2e22', lines: [[[-54.5,11,27.6],[-54.5,13.2,30.2],0.18]] },
    { t: 'prism', of: { rect: [-57,29,8,4.4,0] }, h: 1.8, y: 16.8, inset: 1.9, slot: 'roof' },
    { t: 'box', at: [-9,10.6,27], size: [64,0.2,0.3], color: '8c3a2a' },
    { t: 'box', at: [-9,11.5,27], size: [64,0.15,0.25], color: '8c3a2a' },
    {
      t: 'boxes',
      color: '8c3a2a',
      at: [[-40,10.6,27,0.22,0.9,0.22],[-37,10.6,27,0.22,0.9,0.22],[-34,10.6,27,0.22,0.9,0.22],[-31,10.6,27,0.22,0.9,0.22],[-28,10.6,27,0.22,0.9,0.22],[-25,10.6,27,0.22,0.9,0.22],[-22,10.6,27,0.22,0.9,0.22],[-19,10.6,27,0.22,0.9,0.22],[-16,10.6,27,0.22,0.9,0.22],[-13,10.6,27,0.22,0.9,0.22],[-10,10.6,27,0.22,0.9,0.22],[-7,10.6,27,0.22,0.9,0.22],[-4,10.6,27,0.22,0.9,0.22],[-1,10.6,27,0.22,0.9,0.22],[2,10.6,27,0.22,0.9,0.22],[5,10.6,27,0.22,0.9,0.22],[8,10.6,27,0.22,0.9,0.22],[11,10.6,27,0.22,0.9,0.22],[14,10.6,27,0.22,0.9,0.22],[17,10.6,27,0.22,0.9,0.22],[20,10.6,27,0.22,0.9,0.22],[23,10.6,27,0.22,0.9,0.22]]
    },
    { t: 'door', mass: 0, edge: 15, x: 60, w: 3, h: 4, head: 'pointed' }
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
