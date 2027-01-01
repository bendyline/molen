// St Mary's Cathedral, Glasgow: St Mary's Cathedral on Great Western Road: a Gothic Revival church of brown stone with buff dressings and steep slate roofs, a clerestory of round windows above the aisles, and a tall tower with a slender octagonal stone spire ringed by pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_cathedral_glasgow',
  title: 'St Mary\'s Cathedral, Glasgow',
  anchor: [-4.27506193,55.87352893],
  heading: 120.96375653,
  description: 'St Mary\'s Cathedral on Great Western Road: a Gothic Revival church of brown stone with buff dressings and steep slate roofs, a clerestory of round windows above the aisles, and a tall tower with a slender octagonal stone spire ringed by pinnacles.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8d7864', trim: 'bfa57e', roof: '4a4d55', base: '6c5d4f', glass: '2a2e36', door: '3c2a20', gold: 'b09a50' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { rect: [1.1,10.6,20.2,23.2,0] },
      h: 6.8,
      floors: 1,
      face: { style: 'lancet', bay: 4.3, w: 1.6, h: 0.66, sillAt: 0.2, surround: 'arch', trim: 'bfa57e' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [1.1,9.4,10.4,26,0] },
      h: 13.2,
      floors: [8.4,4.8],
      face: {
        style: 'lancet',
        bay: 3.3,
        w: 1.5,
        h: 0.6,
        head: 'round',
        trim: 'bfa57e',
        surround: 'arch',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-1.5,-10.6,27,11.4,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.7, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'bfa57e' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 50, over: 0.3, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [1.1,-16.6,11.6,12.6,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.6, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'bfa57e' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, over: 0.3, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-6,-18,6,8,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.6, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'bfa57e' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, over: 0.3, dir: 90 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, y: 5.6, w: 5.6, h: 9, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.2, head: 'pointed', surround: 'arch' },
    { t: 'window', mass: 2, edge: 3, y: 2.6, w: 4.4, h: 8, head: 'pointed' },
    { t: 'window', mass: 3, edge: 2, y: 3.6, w: 5, h: 8, head: 'pointed' },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 5, w: 0.8, d: 0.9, h: 6.4 },
    {
      t: 'tower',
      at: [9.4,-5.4],
      w: 8.8,
      h: 34,
      stages: [13,9,12],
      shrink: 0.95,
      belfry: { n: 2, w: 1.5, h: 0.72, head: 'pointed' },
      buttress: true,
      top: 'none',
      y: 0.02
    },
    { t: 'turned', at: [9.4,-5.4], slot: 'wall', color: '7d7662', n: 8, deg: 22.5, layers: [[34,4.15],[35,4],[62,0.18]] },
    { t: 'turned', at: [6.1000000000000005,-8.7], slot: 'wall', color: '8d7864', n: 8, layers: [[34,1],[39,0.9]] },
    { t: 'turned', at: [6.1000000000000005,-8.7], slot: 'wall', color: 'bfa57e', n: 8, layers: [[39,1.05],[45,0.05]] },
    { t: 'turned', at: [12.7,-8.7], slot: 'wall', color: '8d7864', n: 8, layers: [[34,1],[39,0.9]] },
    { t: 'turned', at: [12.7,-8.7], slot: 'wall', color: 'bfa57e', n: 8, layers: [[39,1.05],[45,0.05]] },
    {
      t: 'turned',
      at: [6.1000000000000005,-2.1000000000000005],
      slot: 'wall',
      color: '8d7864',
      n: 8,
      layers: [[34,1],[39,0.9]]
    },
    {
      t: 'turned',
      at: [6.1000000000000005,-2.1000000000000005],
      slot: 'wall',
      color: 'bfa57e',
      n: 8,
      layers: [[39,1.05],[45,0.05]]
    },
    { t: 'turned', at: [12.7,-2.1000000000000005], slot: 'wall', color: '8d7864', n: 8, layers: [[34,1],[39,0.9]] },
    { t: 'turned', at: [12.7,-2.1000000000000005], slot: 'wall', color: 'bfa57e', n: 8, layers: [[39,1.05],[45,0.05]] },
    { t: 'box', at: [12.75,35,-5.4], size: [0.8,3.4,1.5], color: 'bfa57e', deg: 0 },
    { t: 'box', at: [12.8,38.4,-5.4], size: [0.6,1,0.8], color: '7d7662', deg: 0 },
    { t: 'box', at: [6.050000000000001,35,-5.4], size: [0.8,3.4,1.5], color: 'bfa57e', deg: 0 },
    { t: 'box', at: [6,38.4,-5.4], size: [0.6,1,0.8], color: '7d7662', deg: 0 },
    { t: 'box', at: [9.4,35,-2.0500000000000003], size: [1.5,3.4,0.8], color: 'bfa57e', deg: 0 },
    { t: 'box', at: [9.4,38.4,-2.0000000000000004], size: [0.8,1,0.6], color: '7d7662', deg: 0 },
    { t: 'box', at: [9.4,35,-8.75], size: [1.5,3.4,0.8], color: 'bfa57e', deg: 0 },
    { t: 'box', at: [9.4,38.4,-8.8], size: [0.8,1,0.6], color: '7d7662', deg: 0 },
    { t: 'finial', at: [9.4,-5.4], y: 62, h: 1.6, kind: 'cross' }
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
