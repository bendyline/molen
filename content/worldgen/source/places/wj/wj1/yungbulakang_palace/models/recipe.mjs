// Yungbulakang Palace: Yungbulakang (Yumbu Lakhang) in the Yarlung valley of Tibet: a slender white tower with a gilded top storey and a small golden roof on a steep rock, a white chapel with a dark red wall band stepping down behind it, low white houses with a stupa on the terrace below, and white walls with red copings along the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yungbulakang_palace',
  title: 'Yungbulakang Palace',
  anchor: [91.8027997,29.1425897],
  heading: 90,
  description: 'Yungbulakang (Yumbu Lakhang) in the Yarlung valley of Tibet: a slender white tower with a gilded top storey and a small golden roof on a steep rock, a white chapel with a dark red wall band stepping down behind it, low white houses with a stupa on the terrace below, and white walls with red copings along the ridge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.57,48.62],[27.4,30.89],[18.79,18.63],[17.22,2.72],[8.88,-15.79],[9.66,-42.39],[5.75,-56.74],[0.53,-53.87],[-9.38,-19.18],[-21.89,-17.88],[-26.85,4.55],[-10.68,56.97]]
    }
  ],
  parts: [],
  ground: {
    x: -30.8,
    z: -59.7,
    step: 6,
    nx: 12,
    h: [19.7,19.5,19.4,19,17.8,16.6,15.2,13.4,11.6,9,5.9,2.8,18.3,18,17.7,17.2,15.9,14.5,13,11.2,9.4,6.9,3.9,0.9,16.7,16.3,15.9,15.3,13.9,12.5,10.9,9.1,7.3,4.8,2,-0.8,14.5,14.1,13.8,13.2,11.7,10.3,8.8,7.1,5.4,3.1,0.4,-2.3,12.3,11.9,11.6,11,9.6,8.2,6.7,5.1,3.6,1.4,-1.2,-3.7,10.3,10,9.7,9.2,7.8,6.4,5,3.4,1.8,-0.4,-2.9,-5.5,8.5,8.4,8.2,7.8,6.5,5.3,3.8,2,0.1,-2.2,-4.9,-7.6,6.8,6.7,6.7,6.4,5.3,4.1,2.6,0.5,-1.5,-4.1,-7,-9.8,5.4,5.4,5.4,5.2,4,2.8,1.2,-1,-3.3,-5.9,-8.7,-11.5,4.3,4.3,4.3,4.1,2.8,1.5,-0.3,-2.7,-5,-7.6,-10.3,-13,3.2,3.2,3.2,2.9,1.5,0.1,-1.8,-4.3,-6.8,-9.3,-11.9,-14.4,2.5,2.4,2.2,1.8,0.3,-1.3,-3.2,-5.7,-8.3,-10.8,-13.3,-15.8,1.8,1.5,1.2,0.7,-1,-2.6,-4.6,-7.2,-9.7,-12.2,-14.7,-17.3,1,0.6,0.2,-0.5,-2.2,-4,-6.1,-8.6,-11.1,-13.6,-16.2,-18.7,0.3,-0.3,-1,-1.9,-3.8,-5.7,-7.8,-10.2,-12.6,-15.1,-17.6,-20.1,-0.4,-1.3,-2.2,-3.4,-5.4,-7.5,-9.6,-11.9,-14.2,-16.6,-19.1,-21.5,-1.4,-2.5,-3.6,-4.9,-7.1,-9.2,-11.4,-13.5,-15.7,-18,-20.5,-23,-3.2,-4.3,-5.4,-6.7,-8.9,-11,-13.1,-15.1,-17.1,-19.5,-22,-24.5,-5,-6.1,-7.2,-8.6,-10.7,-12.8,-14.9,-16.7,-18.6,-20.9,-23.4,-25.9,-6.7,-8,-9.3,-10.7,-12.9,-15,-17,-18.8,-20.6,-22.9,-25.3,-27.8,-8.1,-9.8,-11.5,-13.3,-15.4,-17.5,-19.5,-21.3,-23.2,-25.3,-27.6,-29.9]
  }
};

const design = {
  deg: 0,
  tone: {
    wall: 'f3f1ec',
    wall2: '6e2b24',
    trim: 'e7e3da',
    roof: 'c99a35',
    roof2: '8e7a62',
    base: '8f7a62',
    glass: '3a3230',
    door: '5a2a22',
    gold: 'c99a35'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'stucco',
    trim: 'plaster_lime',
    roof: 'metal_painted',
    roof2: 'gravel',
    base: 'stone_drywall'
  },
  masses: [
    { of: 'plan', h: 1, hidden: true },
    {
      of: { rect: [0.5,-6.5,5.5,5.5,0] },
      y: 17.86,
      h: 3.1,
      floors: 1,
      face: 'blank',
      color: 'c99a35',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.5,-6.5,5,5,0] },
      y: 20.86,
      h: 1.5,
      floors: 1,
      slot: 'wall2',
      color: '4a2420',
      face: 'blank',
      base: false,
      cornice: 'none',
      corniceColor: '6e2b24',
      roof: { type: 'flared', rise: 2.5, over: 0.95, lift: 0.3, finial: 'ball' }
    },
    {
      of: { rect: [1.6,6,4.4,4.4,0] },
      y: 13.86,
      h: 1.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.4, over: 0.6, lift: 0.2 }
    },
    {
      of: { rect: [-0.5,40,8.6,5.6,0] },
      y: -11.14,
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.3, w: 0.95, h: 0.45, sillAt: 0.3, lights: [2,2], surround: 'flat', trim: '3a2c28' },
      base: false,
      cornice: 'band',
      corniceColor: '6e2b24',
      roof: { type: 'flat', parapet: 0.35, coping: 'e7e3da', slot: 'wall', color: 'b7a994' }
    },
    {
      of: { rect: [8.6,39,7,6,0] },
      y: -11.14,
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.3, w: 0.95, h: 0.45, sillAt: 0.3, lights: [2,2], surround: 'flat', trim: '3a2c28' },
      base: false,
      cornice: 'band',
      corniceColor: '6e2b24',
      roof: { type: 'flat', parapet: 0.35, coping: 'e7e3da', slot: 'wall', color: 'b7a994' }
    },
    {
      of: { rect: [16.6,31.6,6.4,6.4,0] },
      y: -11.14,
      h: 3.5,
      floors: 1,
      face: { style: 'cottage', bay: 2.3, w: 0.95, h: 0.45, sillAt: 0.3, lights: [2,2], surround: 'flat', trim: '3a2c28' },
      base: false,
      cornice: 'band',
      corniceColor: '6e2b24',
      roof: { type: 'flat', parapet: 0.35, coping: 'e7e3da', slot: 'wall', color: 'b7a994' }
    },
    {
      of: { rect: [-8.4,44,4.6,5,0] },
      y: -11.14,
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.3, w: 0.95, h: 0.45, sillAt: 0.3, lights: [2,2], surround: 'flat', trim: '3a2c28' },
      base: false,
      cornice: 'band',
      corniceColor: '6e2b24',
      roof: { type: 'flat', parapet: 0.35, coping: 'e7e3da', slot: 'wall', color: 'b7a994' }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [1.4,3],
      y: -16.14,
      w: 29,
      d: 38,
      h: 24.4,
      rough: 0.09,
      seed: 5,
      color: '94806a',
      shape: [[0,1.06],[0.3,0.98],[0.52,0.9],[0.72,0.78],[0.88,0.64],[1,0.5]]
    },
    {
      t: 'prism',
      of: { rect: [0.5,-6.5,8.6,8.4,0] },
      y: 2.86,
      h: 15.1,
      inset: 1.5,
      color: 'f3f1ec',
      rows: [
        { y: 7.4, h: 0.7, w: 0.42, bay: 40, edge: 0, color: '3a3230' },
        { y: 10, h: 0.7, w: 0.42, bay: 40, edge: 0, color: '3a3230' },
        { y: 12.6, h: 0.7, w: 0.42, bay: 40, edge: 0, color: '3a3230' }
      ]
    },
    { t: 'boxes', slot: 'wall2', color: '6e2b24', at: [[0.5,17.61,-6.5,5.9,0.35,5.9,0],[0.5,20.76,-6.5,5.9,0.3,5.9,0]] },
    {
      t: 'prism',
      of: { rect: [1.4,5.4,14,16.5,0] },
      y: -2.14,
      h: 16,
      inset: 0.7,
      color: 'f3f1ec',
      band: 0.55,
      bandColor: '6e2b24',
      rows: [
        { y: 7.6, h: 1.15, w: 0.8, bay: 2.3, frame: '2c2422', hood: '8a3a30', color: '3a3230' },
        { y: 11, h: 1.15, w: 0.8, bay: 2.3, frame: '2c2422', hood: '8a3a30', color: '3a3230' }
      ]
    },
    {
      t: 'prism',
      of: { rect: [2,16.4,11.4,8,0] },
      y: -6.14,
      h: 15.6,
      inset: 0.7,
      color: 'f3f1ec',
      band: 0.55,
      bandColor: '6e2b24',
      rows: [
        { y: 7.4, h: 1.15, w: 0.8, bay: 2.3, frame: '2c2422', hood: '8a3a30', color: '3a3230' },
        { y: 11, h: 1.15, w: 0.8, bay: 2.3, frame: '2c2422', hood: '8a3a30', color: '3a3230' }
      ]
    },
    {
      t: 'prism',
      of: { rect: [3,24,13,9.4,0] },
      y: -15.14,
      h: 15.4,
      inset: 0.8,
      color: 'f3f1ec',
      band: 0.55,
      bandColor: '6e2b24',
      rows: [{"y":10.4,"h":1.15,"w":0.8,"bay":2.3,"frame":"2c2422","hood":"8a3a30","color":"3a3230"}]
    },
    {
      t: 'prism',
      of: { rect: [9.4,1.6,6.4,9.6,0] },
      y: -7.14,
      h: 16.8,
      inset: 0.6,
      color: 'f3f1ec',
      band: 0.55,
      bandColor: '6e2b24',
      rows: [{"y":12.4,"h":1.15,"w":0.8,"bay":2.3,"frame":"2c2422","hood":"8a3a30","color":"3a3230"}]
    },
    {
      t: 'prism',
      of: { rect: [13.6,3.4,5,8.6,0] },
      y: -12.14,
      h: 17.2,
      inset: 0.5,
      color: 'f3f1ec',
      band: 0.55,
      bandColor: '6e2b24',
      rows: [{"y":13,"h":1.15,"w":0.8,"bay":2.3,"frame":"2c2422","hood":"8a3a30","color":"3a3230"}]
    },
    {
      t: 'prism',
      of: { rect: [16.3,7.2,5,8.6,0] },
      y: -15.14,
      h: 15.8,
      inset: 0.5,
      color: 'f3f1ec',
      band: 0.55,
      bandColor: '6e2b24',
      rows: [{"y":11.6,"h":1.15,"w":0.8,"bay":2.3,"frame":"2c2422","hood":"8a3a30","color":"3a3230"}]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e7e3da',
      at: [[1.4,13.84,-2.15,13,0.6,0.45,0],[1.4,13.84,12.95,13,0.6,0.45,0],[-4.9,13.8,5.4,0.45,0.6,14.6,0],[7.7,13.8,5.4,0.45,0.6,14.6,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e7e3da',
      at: [[2,9.44,13,10.6,0.6,0.45,0],[2,9.44,19.8,10.6,0.6,0.45,0],[-3.1,9.4,16.4,0.45,0.6,6.3,0],[7.1,9.4,16.4,0.45,0.6,6.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e7e3da',
      at: [[9.4,9.64,-2.5,5.4,0.6,0.45,0],[9.4,9.64,5.7,5.4,0.6,0.45,0],[6.9,9.6,1.6,0.45,0.6,7.7,0],[11.9,9.6,1.6,0.45,0.6,7.7,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e7e3da',
      at: [[13.6,5.04,-0.3,4.2,0.6,0.45,0],[13.6,5.04,7.1,4.2,0.6,0.45,0],[11.7,5,3.4,0.45,0.6,6.9,0],[15.5,5,3.4,0.45,0.6,6.9,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e7e3da',
      at: [[16.3,0.64,3.5,4.2,0.6,0.45,0],[16.3,0.64,10.9,4.2,0.6,0.45,0],[14.4,0.6,7.2,0.45,0.6,6.9,0],[18.2,0.6,7.2,0.45,0.6,6.9,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'roof',
      color: 'c99a35',
      at: [[-3.2,14.36,12.6,0.7,1.3,0.7,0],[6,14.36,12.6,0.7,1.3,0.7,0],[6,14.36,-1.6,0.7,1.3,0.7,0]]
    },
    {
      t: 'prism',
      of: { ring: [[-9.6,35],[-9,54.6],[12.4,47.4],[25.6,31],[19.4,22.6],[6,26]] },
      y: -25.14,
      h: 14,
      inset: 0.9,
      color: 'ece9e2',
      top: 'a89a86'
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'e7e3da',
      at: [[1.5,-11.19,50.3,22.14,1,0.5,-18.43],[18.35,-11.19,38.9,20.27,1,0.5,-51.21]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'f3f1ec',
      at: [[5,-11.14,45.9,3.6,0.8,3.6,-20],[5,-10.34,45.9,2.9,0.7,2.9,-20],[5,-9.64,45.9,2.3,0.5,2.3,-20]]
    },
    {
      t: 'turned',
      at: [5,45.9],
      n: 12,
      slot: 'wall',
      color: 'f3f1ec',
      layers: [[-9.14,0.9],[-8.44,1.2],[-7.64,1.05],[-7.34,0.5]]
    },
    {
      t: 'turned',
      at: [5,45.9],
      n: 8,
      slot: 'roof',
      color: 'c99a35',
      layers: [[-7.44,0.45],[-5.74,0.14],[-5.64,0.4],[-5.44,0.05]]
    },
    {
      t: 'wall',
      path: [[0.9,-53.4],[-9.1,-18.8],[-21.4,-17.5],[-26.3,4.5],[-18.6,30],[-11,53.6]],
      thick: 0.8,
      h: 1.45,
      color: 'e9e6df'
    },
    {
      t: 'wall',
      path: [[0.9,-53.4],[-9.1,-18.8],[-21.4,-17.5],[-26.3,4.5],[-18.6,30],[-11,53.6]],
      thick: 0.56,
      h: 1.8,
      slot: 'wall2',
      color: 'b23c30'
    },
    { t: 'wall', path: [[5.4,-55.6],[9.1,-42.3],[8.4,-15.9],[15.6,-1.2]], thick: 0.8, h: 1.45, color: 'e9e6df' },
    {
      t: 'wall',
      path: [[5.4,-55.6],[9.1,-42.3],[8.4,-15.9],[15.6,-1.2]],
      thick: 0.56,
      h: 1.8,
      slot: 'wall2',
      color: 'b23c30'
    },
    { t: 'door', mass: 4, edge: 3, w: 1.1, h: 2, near: 9 }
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
