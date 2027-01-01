// Dungiven Castle: Dungiven Castle: a two-storey battlemented stone house with a taller canted tower in the middle holding the pointed window and door, round towers at both ends, and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dungiven_castle',
  title: 'Dungiven Castle',
  anchor: [-6.92098968,54.92513579],
  heading: -53.13010235,
  description: 'Dungiven Castle: a two-storey battlemented stone house with a taller canted tower in the middle holding the pointed window and door, round towers at both ends, and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: '8c8272', trim: 'b9b09c', roof: '55585c', base: '746c5e', glass: '333c46', door: '2e3a4a' },
  mat: { wall: 'stone_ashlar', trim: 'stone_sandstone', base: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,1.9,40.4,20.8,0] },
      h: 8.6,
      floors: [4.4,4.2],
      face: {
        style: 'tudor',
        bay: 3.5,
        w: 1.4,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        trim: 'b9b09c',
        frame: 'e6e2d8',
        lights: [2,3]
      },
      base: { h: 0.8, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.6, h: 0.75 } }
    },
    {
      of: { ring: [[-0.4,-7],[-0.4,-10.4],[2.6,-13.4],[9,-13.4],[12.2,-10.4],[12.2,-7]] },
      y: 0.02,
      h: 13.2,
      floors: [4.4,4.4,4.4],
      face: {
        style: 'tudor',
        bay: 3.5,
        w: 1.1,
        h: 0.52,
        head: 'flat',
        surround: 'hood',
        trim: 'b9b09c',
        frame: 'e6e2d8',
        lights: [2,3],
        n: 1
      },
      base: { h: 0.8, out: 0.2 },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 1 } }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-19.8,-8.2],
      slot: 'wall',
      color: '8c8272',
      layers: [[-2,3.132],[2,2.9],[12.4,2.8129999999999997]]
    },
    {
      t: 'wall',
      path: [[-17.19,-8.2],[-17.45,-7.07],[-18.17,-6.16],[-19.22,-5.66],[-20.38,-5.66],[-21.43,-6.16],[-22.15,-7.07],[-22.41,-8.2],[-22.15,-9.33],[-21.43,-10.24],[-20.38,-10.74],[-19.22,-10.74],[-18.17,-10.24],[-17.45,-9.33]],
      h: 12.55,
      thick: 0.45,
      closed: true,
      color: '8c8272',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    },
    { t: 'box', at: [-19.8,2.2,-11.071], size: [0.8,1.8,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [-19.8,6,-11.071], size: [0.8,1.8,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [-19.8,9.6,-11.071], size: [0.5,1.4,0.3], deg: -180, color: '23201b', slot: 'trim' },
    {
      t: 'box',
      at: [-22.151785519153695,6,-9.846737948763852],
      size: [0.6,1.6,0.3],
      deg: -235,
      color: '23201b',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [20.3,-7.2],
      slot: 'wall',
      color: '8c8272',
      layers: [[-2,3.132],[2,2.9],[12.4,2.8129999999999997]]
    },
    {
      t: 'wall',
      path: [[22.91,-7.2],[22.65,-6.07],[21.93,-5.16],[20.88,-4.66],[19.72,-4.66],[18.67,-5.16],[17.95,-6.07],[17.69,-7.2],[17.95,-8.33],[18.67,-9.24],[19.72,-9.74],[20.88,-9.74],[21.93,-9.24],[22.65,-8.33]],
      h: 12.55,
      thick: 0.45,
      closed: true,
      color: '8c8272',
      crenel: { w: 0.7, gap: 0.595, h: 0.95 }
    },
    { t: 'box', at: [20.3,2.2,-10.071], size: [0.8,1.8,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [20.3,6,-10.071], size: [0.8,1.8,0.3], deg: -180, color: '23201b', slot: 'trim' },
    { t: 'box', at: [20.3,9.6,-10.071], size: [0.5,1.4,0.3], deg: -180, color: '23201b', slot: 'trim' },
    {
      t: 'box',
      at: [22.651785519153698,6,-8.846737948763852],
      size: [0.6,1.6,0.3],
      deg: -125,
      color: '23201b',
      slot: 'trim'
    },
    { t: 'box', at: [5.9,5.6,-13.52], size: [2.2,2.9,0.16], deg: 0, slot: 'glass' },
    { t: 'sheet', slot: 'trim', color: '39434e', faces: [[[7,8.5,-13.56],[4.8,8.5,-13.56],[5.9,9.9,-13.56]]] },
    { t: 'box', at: [4.75,5.6,-13.64], size: [0.14,2.9,0.1], color: 'b9b09c', deg: 0 },
    { t: 'box', at: [5.9,5.6,-13.64], size: [0.14,2.9,0.1], color: 'b9b09c', deg: 0 },
    { t: 'box', at: [7.05,5.6,-13.64], size: [0.14,2.9,0.1], color: 'b9b09c', deg: 0 },
    { t: 'box', at: [5.9,8.45,-13.64], size: [2.5,0.16,0.12], color: 'b9b09c', deg: 0 },
    { t: 'box', at: [5.9,0,-14.3], size: [3.6,1.2,1.8], color: '8a8476', deg: 0 },
    { t: 'box', at: [5.9,0,-15.4], size: [3.4,1.2,0.46], color: '8a8476', deg: 0, near: 1 },
    { t: 'box', at: [5.9,0,-15.85], size: [3.4,0.98,0.46], color: '8a8476', deg: 0, near: 1 },
    { t: 'box', at: [5.9,0,-16.3], size: [3.4,0.76,0.46], color: '8a8476', deg: 0, near: 1 },
    { t: 'box', at: [5.9,0,-16.75], size: [3.4,0.5399999999999999,0.46], color: '8a8476', deg: 0, near: 1 },
    { t: 'box', at: [5.9,0,-17.2], size: [3.4,0.31999999999999995,0.46], color: '8a8476', deg: 0, near: 1 },
    { t: 'box', at: [5.9,1.2,-13.5], size: [1.7,2.8,0.2], deg: 0, slot: 'glass' },
    { t: 'box', at: [5.9,4.05,-13.6], size: [2.3,0.3,0.2], color: 'b9b09c', deg: 0 },
    { t: 'chimneys', at: [[-10,-2,13.4,1.6,1],[-10,6,12.6,1.6,1],[16,-2,13.4,1.6,1],[10,6,12.6,1.6,1]], color: '968c7a' }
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
