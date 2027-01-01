// Castle of Belmonte (Cuenca): Fifteenth-century castle on the hill of San Cristobal: a hexagon-like circuit of tan limestone walls with six round towers on corbelled, merloned crowns, a square keep, a V of roofed palace ranges and a low outer barbican wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_of_belmonte_cuenca',
  title: 'Castle of Belmonte (Cuenca)',
  anchor: [-2.6969444,39.5579388],
  heading: 137,
  description: 'Fifteenth-century castle on the hill of San Cristobal: a hexagon-like circuit of tan limestone walls with six round towers on corbelled, merloned crowns, a square keep, a V of roofed palace ranges and a low outer barbican wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[26.28,-11.89],[29.52,-17.06],[25.32,-20.66],[21.01,-18.06],[22.55,-16],[11.14,-16.26],[6.27,-25.2],[8.53,-25.93],[6.18,-32.2],[1.81,-31.56],[0.51,-26.8],[1.99,-26.36],[-4.41,-23.2],[-7.52,-28.3],[-14.58,-29.85],[-19.2,-22.2],[-16.4,-16.75],[-22.64,-13.44],[-24.19,-15.83],[-29.05,-15.01],[-28.83,-8.84],[-24.08,-8.18],[-19.06,0.28],[-24.33,7.95],[-25.03,6.68],[-29.23,7.79],[-30.73,11.43],[-27.17,15.38],[-22.86,12.78],[-0.04,27.46],[-0.38,31.55],[4.07,33.18],[6.52,28.54],[4.65,26.49],[10.05,17.99],[20.33,18.44],[20.76,21.36],[26.33,22.15],[27.4,15.59],[24.28,14.89],[24.95,-12.82]],
      holes: [
        [[-15.34,-14.51],[-22.55,-10.84],[-16.45,0.51],[8.65,15.11],[9.43,-14.07],[3.7,-24.46],[-3.36,-20.96],[-3.56,-17.37],[-12.68,-12.65]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -43.4,
    z: -44.7,
    step: 6,
    nx: 16,
    h: [3.4,3.4,3.4,3.5,3.5,3.4,3.3,3.2,3.1,2.7,2.3,1.9,1.4,1,0.5,0.1,3.4,3.4,3.4,3.5,3.6,3.4,3.3,3.2,2.8,2.5,2,1.5,1,0.6,0.1,-0.4,3.3,3.4,3.5,3.5,3.4,3.4,3.3,2.9,2.6,2.2,1.7,1.2,0.6,0.2,-0.3,-0.8,3.1,3.2,3.3,3.3,3.2,3.1,3,2.6,2.3,1.8,1.3,0.7,0.2,-0.3,-0.8,-1.3,2.8,2.9,2.9,2.9,2.9,2.7,2.5,2.3,1.9,1.3,0.8,0.2,-0.4,-0.9,-1.3,-1.8,2.3,2.5,2.5,2.5,2.4,2.2,2,1.7,1.3,0.8,0.3,-0.4,-1,-1.5,-2,-2.4,1.7,1.8,2,2,1.8,1.7,1.5,1.1,0.7,0.2,-0.3,-1,-1.6,-2.2,-2.6,-3,1,1.2,1.2,1.2,1.2,1,0.7,0.4,0,-0.5,-1.1,-1.7,-2.3,-2.8,-3.3,-3.7,0.3,0.4,0.4,0.4,0.4,0.2,-0.1,-0.4,-0.7,-1.3,-1.8,-2.4,-2.9,-3.4,-3.9,-4.3,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-1.2,-1.6,-2.1,-2.6,-3.1,-3.6,-4.1,-4.5,-5,-1.4,-1.4,-1.4,-1.5,-1.5,-1.6,-1.8,-2.1,-2.5,-2.9,-3.4,-3.9,-4.4,-4.8,-5.2,-5.6,-2.3,-2.3,-2.3,-2.4,-2.5,-2.6,-2.8,-3.1,-3.3,-3.8,-4.3,-4.8,-5.2,-5.6,-5.9,-6.3,-3.2,-3.2,-3.3,-3.3,-3.5,-3.7,-3.9,-4.1,-4.4,-4.8,-5.2,-5.6,-6,-6.4,-6.8,-7.2,-4.3,-4.2,-4.2,-4.3,-4.5,-4.7,-4.9,-5.2,-5.5,-5.8,-6.1,-6.5,-6.9,-7.3,-7.6,-8,-5.3,-5.3,-5.3,-5.3,-5.5,-5.7,-6,-6.3,-6.6,-6.9,-7.2,-7.5,-7.9,-8.2,-8.5,-8.9,-6.2,-6.3,-6.3,-6.3,-6.5,-6.7,-7,-7.3,-7.6,-8,-8.3,-8.6,-8.8,-9.2,-9.5,-9.8,-7.2,-7.2,-7.2,-7.3,-7.5,-7.7,-7.9,-8.3,-8.6,-9,-9.4,-9.6,-9.9,-10.2,-10.4,-10.7]
  }
};

const design = {
  front: 39,
  tone: { wall: 'b99c72', trim: 'd2bc93', roof: '7f776e', base: '9d8563', glass: '2c2a28', door: '54402c', wall2: 'ab8f68' },
  mat: { wall: 'stone_ashlar', wall2: 'stone_drywall', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: 3,
      face: { style: 'gothic', bay: 5, w: 0.9, h: 0.34, head: 'flat' },
      base: { h: 1.4 },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.1, gap: 0.8, h: 1, style: 'pointed' } }
    },
    {
      of: { rect: [17,0,11,27,0] },
      h: 15.6,
      floors: 3,
      face: { style: 'gothic', bay: 4, w: 1.1, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 30, over: 0.3 }
    },
    {
      of: { rect: [-8,14,26,10,32] },
      h: 15.6,
      floors: 3,
      face: { style: 'gothic', bay: 4, w: 1.1, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 30, over: 0.3 }
    },
    {
      of: { circle: [25.8,-16,4.7,12,0] },
      h: 21,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.5 },
      base: { h: 1.6, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1, gap: 0.7, h: 0.9, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [4.5,-28,4.7,12,0] },
      h: 21,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.5 },
      base: { h: 1.6, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1, gap: 0.7, h: 0.9, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [-26,-12,4.7,12,0] },
      h: 21,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.5 },
      base: { h: 1.6, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1, gap: 0.7, h: 0.9, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [-26.5,11,4.7,12,0] },
      h: 21,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.5 },
      base: { h: 1.6, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1, gap: 0.7, h: 0.9, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [3,29.5,4.7,12,0] },
      h: 21,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.5 },
      base: { h: 1.6, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1, gap: 0.7, h: 0.9, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [24,19,4.7,12,0] },
      h: 21,
      floors: 4,
      face: { style: 'slits', bay: 5, w: 0.5 },
      base: { h: 1.6, out: 0.5 },
      cornice: 'corbel',
      corniceScale: 2.6,
      roof: { type: 'flat', parapet: 1.6, crenel: { w: 1, gap: 0.7, h: 0.9, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { rect: [-11.5,-22,13,11.5,0] },
      h: 23,
      floors: 4,
      face: { style: 'gothic', bay: 4.2, w: 1, h: 0.45 },
      cornice: 'corbel',
      corniceScale: 2,
      roof: { type: 'hip', rise: 5, over: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 39, w: 3, h: 4.6, head: 'ogee', trim: 'e6d8b8' },
    { t: 'relief', mass: 0, edge: 39, w: 4.4, y: 5, h: 2.6, d: 0.2, color: 'ddcba4' },
    {
      t: 'wall',
      near: 1,
      path: [[34,-20],[20,-33],[0,-40],[-24,-35],[-37,-15],[-37,14],[-18,27],[0,42],[14,39],[35,24],[38,2],[34,-20]],
      thick: 1.3,
      h: 4.2,
      color: 'ab8f68',
      crenel: { w: 1, gap: 0.8, h: 0.9, style: 'pointed' }
    },
    { t: 'tower', near: 1, at: [20,-33], r: 2.3, n: 12, h: 6, faces: {  }, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', near: 1, at: [-24,-35], r: 2.3, n: 12, h: 6, faces: {  }, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', near: 1, at: [-37,14], r: 2.3, n: 12, h: 6, faces: {  }, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', near: 1, at: [14,39], r: 2.3, n: 12, h: 6, faces: {  }, belfry: false, top: 'crenel', y: 0.02 },
    { t: 'tower', near: 1, at: [38,2], r: 2.3, n: 12, h: 6, faces: {  }, belfry: false, top: 'crenel', y: 0.02 }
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
