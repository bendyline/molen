// Croft Castle: Croft Castle: a Herefordshire country house round a small courtyard, grey-brown stone with four slim round battlemented corner towers, a castellated entrance front with a projecting middle bay facing east, and many tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'croft_castle',
  title: 'Croft Castle',
  anchor: [-2.8084992,52.28437],
  heading: 0,
  description: 'Croft Castle: a Herefordshire country house round a small courtyard, grey-brown stone with four slim round battlemented corner towers, a castellated entrance front with a projecting middle bay facing east, and many tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[16.51,0.91],[17.79,0.91],[17.42,-3.47],[16.33,-3.47],[16.33,-5.12],[18.15,-6.94],[17.97,-9.14],[16.15,-10.6],[15.96,-16.08],[17.24,-16.62],[17.79,-18.09],[17.24,-19.55],[16.15,-20.09],[14.32,-19.55],[13.59,-18.09],[13.95,-17.35],[2.08,-15.53],[1.72,-18.27],[-3.76,-17.54],[-3.4,-14.8],[-16,-12.97],[-16.55,-14.43],[-17.65,-14.98],[-19.47,-14.43],[-20.02,-12.97],[-19.65,-11.88],[-18.01,-10.78],[-17.65,-10.96],[-17.65,14.43],[-19.11,14.98],[-19.65,16.44],[-19.11,17.9],[-17.65,18.63],[-16.18,17.9],[-15.64,16.62],[15.41,16.98],[15.96,18.08],[17.42,18.63],[19.07,17.9],[19.43,16.62],[18.89,15.16],[17.79,14.61],[17.06,14.61],[16.88,8.95],[18.52,7.12],[18.52,4.93],[16.69,3.65]],
      holes: [[[-8.33,-6.4],[-8.15,4.75],[6.28,4.93],[5.92,-8.22]]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8f8371', base: '807566', trim: 'c0b49d', roof: '585c60', glass: '2a3237', door: '3a2e24' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.56,
        head: 'flat',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.8
      },
      courtFace: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.56,
        head: 'flat',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.8
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'band',
      corniceColor: 'c0b49d',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 }, color: '5d5f60' }
    },
    {
      of: { rect: [0,-11.2,26,7,0] },
      y: 10.4,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [0,11,26,8,0] },
      y: 10.4,
      h: 0.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, gables: [1,3] }
    },
    {
      of: { rect: [-12.6,0,7,16,0] },
      y: 10.4,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { circle: [16.6,-17.6,2.7,12,15] },
      h: 13.6,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.7 }, color: '63605a' }
    },
    {
      of: { circle: [-17.9,-12.8,2.7,12,15] },
      h: 13.6,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.7 }, color: '63605a' }
    },
    {
      of: { circle: [-17.6,16.6,2.7,12,15] },
      h: 13.6,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.7 }, color: '63605a' }
    },
    {
      of: { circle: [17.4,16.4,2.7,12,15] },
      h: 13.6,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 0.6,
        h: 0.4,
        head: 'round',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.7, gap: 0.5, h: 0.7 }, color: '63605a' }
    },
    {
      of: { rect: [17.4,-1.2,3,7,0] },
      h: 12,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.56,
        head: 'flat',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.8
      },
      base: false,
      cornice: 'band',
      corniceColor: 'c0b49d',
      y: 0.04,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.7, gap: 0.5, h: 0.6 } }
    },
    {
      of: { rect: [-11,14.6,6,6,0] },
      h: 10.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.56,
        head: 'flat',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.8
      },
      base: false,
      cornice: 'none',
      y: 0.04,
      roof: { type: 'gable', pitch: 45, gables: [0,2], over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [11,14.6,6,6,0] },
      h: 10.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.56,
        head: 'flat',
        surround: 'lintel',
        trim: 'c0b49d',
        frame: 'e9e6dc',
        edge: 0.8
      },
      base: false,
      cornice: 'none',
      y: 0.04,
      roof: { type: 'gable', pitch: 45, gables: [0,2], over: 0.1, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', at: [18.95,-1.2], deg: -90, w: 2, h: 3.2, head: 'round', surround: true },
    {
      t: 'chimneys',
      at: [[12,-9,15.6,2,0.9],[13,5,15.6,2,0.9],[2,-11,15,2.4,0.9],[-9,-11,15,1.8,0.9],[-13,3,15,1.8,0.9],[-6,11,15.2,2,0.9],[7,11,15.2,2,0.9]],
      color: '965a45'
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
