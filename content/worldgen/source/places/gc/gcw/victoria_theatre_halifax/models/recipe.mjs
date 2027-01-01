// Victoria Theatre, Halifax: The Victoria Theatre in Halifax: a golden gritstone Edwardian hall with a rounded front to the road junction, two slender domed towers flanking it, a grey roof crowned with a red-capped lantern and a red fascia with the name over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'victoria_theatre_halifax',
  title: 'Victoria Theatre, Halifax',
  anchor: [-1.8616457,53.7212494],
  heading: 169.992,
  description: 'The Victoria Theatre in Halifax: a golden gritstone Edwardian hall with a rounded front to the road junction, two slender domed towers flanking it, a grey roof crowned with a red-capped lantern and a red fascia with the name over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[16.56,-8.29],[15.23,-10.86],[13.06,-12.86],[-2.71,-25.14],[-5.05,-26.1],[-7.87,-26.41],[-10.6,-26.18],[-13.07,-25.36],[-14.57,-24.01],[-16.07,-21.58],[-17.28,-16.77],[-10.66,-16.68],[-11.35,25.9],[16.52,26.52]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'ae9466', trim: 'c6b084', roof: '6a6c70', base: '7c6c4c', glass: '2c343a', door: '9c3a30' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [4.6,4,3.8],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.5,
        h: 0.6,
        lights: [2,2],
        surround: 'hood',
        trim: 'c6b084',
        frame: 'e6e0d0',
        rows: { "0": { style: 'shop', bay: 3.4, w: 2.4 }, "2": { style: 'arched', w: 1.2, h: 0.55 } }
      },
      faces: { "12": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-9,-5],[14,-5],[15,23],[-9,23]] },
      y: 12.4,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    },
    {
      of: { circle: [-3.5,-14,8,16,0] },
      y: 12.4,
      h: 1.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 4.4, over: 0.2 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [2,3,4,5,6,7,8,9,13], kind: 'stone', y: 13.3, d: -0.2 },
    {
      t: 'tower',
      at: [13,-9.6],
      w: 4.2,
      h: 21.5,
      deg: 45,
      stages: [3,1.4],
      shrink: 0.9,
      belfry: { n: 2, w: 0.8, h: 3 },
      clock: false,
      cornice: 'classical',
      top: 'dome',
      topH: 2.8,
      topColor: '8d7a58',
      pinnacles: true,
      finial: 'spire'
    },
    {
      t: 'tower',
      at: [-14,-15],
      w: 4.2,
      h: 21.5,
      deg: -10,
      stages: [3,1.4],
      shrink: 0.9,
      belfry: { n: 2, w: 0.8, h: 3 },
      clock: false,
      cornice: 'classical',
      top: 'dome',
      topH: 2.8,
      topColor: '8d7a58',
      pinnacles: true,
      finial: 'spire'
    },
    {
      t: 'turned',
      at: [-3.5,-14],
      color: '9c3a30',
      layers: [[18,1.7],[18.5,1.7],[18.5,1.25],[20.4,1.25],[20.4,1.7],[20.8,1.7],[21.8,1.1],[22.6,0.3],[23.8,0.08]]
    },
    { t: 'box', at: [-3.5,18.8,-12.75], size: [0.5,1.4,0.12], slot: 'glass', deg: 0, bars: false },
    {
      t: 'box',
      at: [-2.6161165235168156,18.8,-13.116116523516816],
      size: [0.5,1.4,0.12],
      slot: 'glass',
      deg: -45,
      bars: false
    },
    { t: 'box', at: [-2.25,18.8,-14], size: [0.5,1.4,0.12], slot: 'glass', deg: -90, bars: false },
    {
      t: 'box',
      at: [-2.6161165235168156,18.8,-14.883883476483184],
      size: [0.5,1.4,0.12],
      slot: 'glass',
      deg: -135,
      bars: false
    },
    { t: 'box', at: [-3.5,18.8,-15.25], size: [0.5,1.4,0.12], slot: 'glass', deg: -180, bars: false },
    {
      t: 'box',
      at: [-4.383883476483184,18.8,-14.883883476483184],
      size: [0.5,1.4,0.12],
      slot: 'glass',
      deg: -225,
      bars: false
    },
    { t: 'box', at: [-4.75,18.8,-14], size: [0.5,1.4,0.12], slot: 'glass', deg: -270, bars: false },
    {
      t: 'box',
      at: [-4.383883476483184,18.8,-13.116116523516816],
      size: [0.5,1.4,0.12],
      slot: 'glass',
      deg: -315,
      bars: false
    },
    { t: 'canopy', mass: 0, edges: [3,4,5,6,7,8], depth: 1.5, y: 3.5, thick: 0.9, color: '9c3a30' },
    {
      t: 'sign',
      at: [-6.4,-28.1],
      deg: 180,
      y: 3.65,
      h: 0.6,
      text: 'VICTORIA THEATRE',
      color: 'f2e8c4',
      w: 8,
      board: '9c3a30'
    },
    { t: 'door', mass: 0, edge: 13, x: 3.5, w: 1.6, h: 3, color: '9c3a30' },
    { t: 'door', mass: 0, edge: 13, x: 18, w: 1.6, h: 3, color: '9c3a30' },
    { t: 'door', mass: 0, edge: 13, x: 28, w: 1.6, h: 3, color: '9c3a30' },
    { t: 'front', mass: 0, edge: 13, x: 28, shape: 'triangle', w: 8, h: 2.6, thick: 0.6 }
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
