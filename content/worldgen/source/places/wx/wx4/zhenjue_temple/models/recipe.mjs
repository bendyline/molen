// Zhenjue Temple: Zhenjue Temple, the Five Pagoda Temple in Beijing: a high square stone platform of 1473 covered with rows of carved Buddhas under small eaves, with five square stone pagodas on top and a round-roofed glazed pavilion over the stairs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhenjue_temple',
  title: 'Zhenjue Temple',
  anchor: [116.3242078,39.9436072],
  heading: 0.100641,
  description: 'Zhenjue Temple, the Five Pagoda Temple in Beijing: a high square stone platform of 1473 covered with rows of carved Buddhas under small eaves, with five square stone pagodas on top and a round-roofed glazed pavilion over the stairs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-11.7,13.32],[11.76,13.39],[11.7,-13.31],[-11.77,-13.38]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: 'a7977d',
    trim: '93836a',
    roof: '466b59',
    base: '9d9484',
    glass: '6d5f4b',
    door: '9c2f26',
    wall2: 'a33a2c',
    gold: 'c9a24a'
  },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'tile_glazed', base: 'stone_granite', wall2: 'wood_plain' },
  masses: [
    {
      of: 'plan',
      h: 0.7,
      floors: 1,
      slot: 'base',
      color: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a59c8b' }
    },
    {
      of: { rect: [0,0,16.9,19.8,0] },
      y: 0.7,
      h: 0.9,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', color: '93836a' }
    },
    {
      of: { rect: [0,0,15.8,18.7,0] },
      y: 1.6,
      h: 6.1,
      floors: 5,
      face: {
        style: 'arched',
        bay: 0.95,
        w: 0.5,
        h: 0.56,
        sillAt: 0.14,
        surround: 'none',
        sill: false,
        glass: '75664f',
        lights: [1,1]
      },
      base: false,
      roof: { type: 'flat', parapet: 0.7, thick: 0.4, color: 'a59c8b', coping: '93836a' }
    },
    {
      of: { rect: [0,5.2,3.3,3.3,0] },
      y: 7.7,
      h: 2.5,
      floors: 1,
      color: 'bcae96',
      face: { style: 'arched', bay: 3, n: 1, w: 1.1, h: 0.7, sillAt: 0.02, sill: false, surround: 'none', glass: '3a2a24' },
      base: false,
      roof: { type: 'flared', rise: 1, top: 0.7, over: 0.9, lift: 0.25, color: '466b59', trim: '3f6a4d' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '93836a',
      at: [[0,2.72,0,16.5,0.2,19.4],[0,3.94,0,16.5,0.2,19.4],[0,5.16,0,16.5,0.2,19.4],[0,6.38,0,16.5,0.2,19.4],[0,7.46,0,16.5,0.2,19.4]]
    },
    { t: 'box', at: [0,0.72,9.35], size: [4.3,4.9,0.62], slot: 'wall', color: 'bfb196' },
    { t: 'relief', mass: 2, edge: 0, w: 3.1, y: -0.86, h: 2.6, d: 0.46, slot: 'door', color: '9c2f26' },
    { t: 'relief', mass: 2, edge: 0, w: 3.05, y: 1.74, h: 0.59, d: 0.46, slot: 'door', color: '9c2f26' },
    { t: 'relief', mass: 2, edge: 0, w: 2.68, y: 2.33, h: 0.5, d: 0.46, slot: 'door', color: '9c2f26' },
    { t: 'relief', mass: 2, edge: 0, w: 1.99, y: 2.84, h: 0.34, d: 0.46, slot: 'door', color: '9c2f26' },
    { t: 'relief', mass: 2, edge: 0, w: 1.06, y: 3.17, h: 0.12, d: 0.46, slot: 'door', color: '9c2f26' },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 6, h: 0.7, out: 1.4 },
    { t: 'turned', at: [0,5.2], n: 16, slot: 'wall', color: 'bcae96', layers: [[10.6,1.35],[11.7,1.35]] },
    {
      t: 'turned',
      at: [0,5.2],
      slot: 'roof',
      color: '466b59',
      layers: [[11.6,1.3],[11.62,2.25],[11.85,2.2],[12.3,1.3],[12.9,0.55],[13.2,0.3]]
    },
    { t: 'finial', at: [0,13.1,5.2], h: 0.8, kind: 'ball', color: 'c9a24a' },
    {
      t: 'turned',
      at: [0,-1.2],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '93836a',
      layers: [[7.7,2.56],[9.38,2.56],[16.1,0.94],[16.4,0.52]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,-1.2],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'a7977d',
      layers: [[7.7,2.62],[9.38,2.62],[9.39,3.14],[9.56,3.14],[9.7,2.35],[9.89,2.3],[9.91,3.06],[10.07,3.06],[10.22,2.3],[10.4,2.24],[10.42,2.95],[10.59,2.95],[10.73,2.21],[10.92,2.16],[10.94,2.83],[11.11,2.83],[11.25,2.12],[11.44,2.07],[11.46,2.69],[11.62,2.69],[11.77,2.02],[11.95,1.98],[11.97,2.55],[12.14,2.55],[12.29,1.91],[12.47,1.87],[12.49,2.4],[12.66,2.4],[12.8,1.8],[12.99,1.76],[13.01,2.24],[13.17,2.24],[13.32,1.68],[13.51,1.64],[13.53,2.08],[13.69,2.08],[13.84,1.56],[14.02,1.52],[14.04,1.91],[14.21,1.91],[14.35,1.43],[14.54,1.4],[14.56,1.74],[14.72,1.74],[14.87,1.3],[15.06,1.27],[15.08,1.56],[15.24,1.56],[15.39,1.17],[15.57,1.14],[15.59,1.38],[15.76,1.38],[15.9,1.03],[16.09,1.01],[16.1,0.78],[16.45,0.58]]
    },
    {
      t: 'turned',
      near: 1,
      at: [0,-1.2],
      n: 6,
      slot: 'wall',
      color: 'a7977d',
      layers: [[16.4,0.42],[16.65,0.52],[17.05,0.31],[17.6,0.04]]
    },
    { t: 'box', near: 2, at: [0,8.04,0.65], size: [1.18,1.04,0.14], deg: 0, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [1.85,8.04,-1.2], size: [1.18,1.04,0.14], deg: 90, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [0,8.04,-3.05], size: [1.18,1.04,0.14], deg: 180, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-1.85,8.04,-1.2], size: [1.18,1.04,0.14], deg: 270, slot: 'wall', color: '6d5f4b' },
    {
      t: 'turned',
      at: [-5.35,6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '93836a',
      layers: [[7.7,2.08],[9.1,2.08],[14.7,0.76],[15,0.42]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.35,6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'a7977d',
      layers: [[7.7,2.12],[9.1,2.12],[9.11,2.55],[9.27,2.55],[9.42,1.91],[9.6,1.87],[9.62,2.47],[9.78,2.47],[9.92,1.85],[10.11,1.81],[10.13,2.36],[10.29,2.36],[10.43,1.77],[10.62,1.73],[10.64,2.23],[10.8,2.23],[10.94,1.68],[11.13,1.64],[11.15,2.1],[11.31,2.1],[11.45,1.57],[11.64,1.54],[11.66,1.96],[11.82,1.96],[11.96,1.47],[12.14,1.43],[12.16,1.81],[12.33,1.81],[12.47,1.35],[12.65,1.32],[12.67,1.65],[12.84,1.65],[12.98,1.24],[13.16,1.21],[13.18,1.49],[13.35,1.49],[13.49,1.11],[13.67,1.09],[13.69,1.32],[13.85,1.32],[14,0.99],[14.18,0.97],[14.2,1.14],[14.36,1.14],[14.51,0.86],[14.69,0.84],[14.7,0.64],[15.05,0.47]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.35,6.75],
      n: 6,
      slot: 'wall',
      color: 'a7977d',
      layers: [[15,0.34],[15.25,0.42],[15.65,0.25],[16.2,0.04]]
    },
    { t: 'box', near: 2, at: [-5.35,7.98,8.25], size: [0.96,0.87,0.14], deg: 0, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-3.85,7.98,6.75], size: [0.96,0.87,0.14], deg: 90, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-5.35,7.98,5.25], size: [0.96,0.87,0.14], deg: 180, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-6.85,7.98,6.75], size: [0.96,0.87,0.14], deg: 270, slot: 'wall', color: '6d5f4b' },
    {
      t: 'turned',
      at: [5.35,6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '93836a',
      layers: [[7.7,2.08],[9.1,2.08],[14.7,0.76],[15,0.42]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.35,6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'a7977d',
      layers: [[7.7,2.12],[9.1,2.12],[9.11,2.55],[9.27,2.55],[9.42,1.91],[9.6,1.87],[9.62,2.47],[9.78,2.47],[9.92,1.85],[10.11,1.81],[10.13,2.36],[10.29,2.36],[10.43,1.77],[10.62,1.73],[10.64,2.23],[10.8,2.23],[10.94,1.68],[11.13,1.64],[11.15,2.1],[11.31,2.1],[11.45,1.57],[11.64,1.54],[11.66,1.96],[11.82,1.96],[11.96,1.47],[12.14,1.43],[12.16,1.81],[12.33,1.81],[12.47,1.35],[12.65,1.32],[12.67,1.65],[12.84,1.65],[12.98,1.24],[13.16,1.21],[13.18,1.49],[13.35,1.49],[13.49,1.11],[13.67,1.09],[13.69,1.32],[13.85,1.32],[14,0.99],[14.18,0.97],[14.2,1.14],[14.36,1.14],[14.51,0.86],[14.69,0.84],[14.7,0.64],[15.05,0.47]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.35,6.75],
      n: 6,
      slot: 'wall',
      color: 'a7977d',
      layers: [[15,0.34],[15.25,0.42],[15.65,0.25],[16.2,0.04]]
    },
    { t: 'box', near: 2, at: [5.35,7.98,8.25], size: [0.96,0.87,0.14], deg: 0, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [6.85,7.98,6.75], size: [0.96,0.87,0.14], deg: 90, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [5.35,7.98,5.25], size: [0.96,0.87,0.14], deg: 180, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [3.85,7.98,6.75], size: [0.96,0.87,0.14], deg: 270, slot: 'wall', color: '6d5f4b' },
    {
      t: 'turned',
      at: [-5.35,-6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '93836a',
      layers: [[7.7,2.08],[9.1,2.08],[14.7,0.76],[15,0.42]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.35,-6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'a7977d',
      layers: [[7.7,2.12],[9.1,2.12],[9.11,2.55],[9.27,2.55],[9.42,1.91],[9.6,1.87],[9.62,2.47],[9.78,2.47],[9.92,1.85],[10.11,1.81],[10.13,2.36],[10.29,2.36],[10.43,1.77],[10.62,1.73],[10.64,2.23],[10.8,2.23],[10.94,1.68],[11.13,1.64],[11.15,2.1],[11.31,2.1],[11.45,1.57],[11.64,1.54],[11.66,1.96],[11.82,1.96],[11.96,1.47],[12.14,1.43],[12.16,1.81],[12.33,1.81],[12.47,1.35],[12.65,1.32],[12.67,1.65],[12.84,1.65],[12.98,1.24],[13.16,1.21],[13.18,1.49],[13.35,1.49],[13.49,1.11],[13.67,1.09],[13.69,1.32],[13.85,1.32],[14,0.99],[14.18,0.97],[14.2,1.14],[14.36,1.14],[14.51,0.86],[14.69,0.84],[14.7,0.64],[15.05,0.47]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-5.35,-6.75],
      n: 6,
      slot: 'wall',
      color: 'a7977d',
      layers: [[15,0.34],[15.25,0.42],[15.65,0.25],[16.2,0.04]]
    },
    { t: 'box', near: 2, at: [-5.35,7.98,-5.25], size: [0.96,0.87,0.14], deg: 0, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-3.85,7.98,-6.75], size: [0.96,0.87,0.14], deg: 90, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-5.35,7.98,-8.25], size: [0.96,0.87,0.14], deg: 180, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [-6.85,7.98,-6.75], size: [0.96,0.87,0.14], deg: 270, slot: 'wall', color: '6d5f4b' },
    {
      t: 'turned',
      at: [5.35,-6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '93836a',
      layers: [[7.7,2.08],[9.1,2.08],[14.7,0.76],[15,0.42]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.35,-6.75],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'a7977d',
      layers: [[7.7,2.12],[9.1,2.12],[9.11,2.55],[9.27,2.55],[9.42,1.91],[9.6,1.87],[9.62,2.47],[9.78,2.47],[9.92,1.85],[10.11,1.81],[10.13,2.36],[10.29,2.36],[10.43,1.77],[10.62,1.73],[10.64,2.23],[10.8,2.23],[10.94,1.68],[11.13,1.64],[11.15,2.1],[11.31,2.1],[11.45,1.57],[11.64,1.54],[11.66,1.96],[11.82,1.96],[11.96,1.47],[12.14,1.43],[12.16,1.81],[12.33,1.81],[12.47,1.35],[12.65,1.32],[12.67,1.65],[12.84,1.65],[12.98,1.24],[13.16,1.21],[13.18,1.49],[13.35,1.49],[13.49,1.11],[13.67,1.09],[13.69,1.32],[13.85,1.32],[14,0.99],[14.18,0.97],[14.2,1.14],[14.36,1.14],[14.51,0.86],[14.69,0.84],[14.7,0.64],[15.05,0.47]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5.35,-6.75],
      n: 6,
      slot: 'wall',
      color: 'a7977d',
      layers: [[15,0.34],[15.25,0.42],[15.65,0.25],[16.2,0.04]]
    },
    { t: 'box', near: 2, at: [5.35,7.98,-5.25], size: [0.96,0.87,0.14], deg: 0, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [6.85,7.98,-6.75], size: [0.96,0.87,0.14], deg: 90, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [5.35,7.98,-8.25], size: [0.96,0.87,0.14], deg: 180, slot: 'wall', color: '6d5f4b' },
    { t: 'box', near: 2, at: [3.85,7.98,-6.75], size: [0.96,0.87,0.14], deg: 270, slot: 'wall', color: '6d5f4b' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
