// Bruce Castle: Bruce Castle in Tottenham, a red brick manor house of three storeys: a white porch tower with a blue clock and an octagonal cupola in the middle, a faceted bay to each side, stone quoins, a darker eastern block and a round brick Tudor tower on the lawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bruce_castle',
  title: 'Bruce Castle',
  anchor: [-0.07545392,51.59919595],
  heading: -8.13,
  description: 'Bruce Castle in Tottenham, a red brick manor house of three storeys: a white porch tower with a blue clock and an octagonal cupola in the middle, a faceted bay to each side, stone quoins, a darker eastern block and a round brick Tudor tower on the lawn.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.17,25.19],[-18.87,26.22],[-19.21,27.29],[-19,28.44],[-18.43,29.65],[-17.4,30.35],[-16.12,30.54],[-14.96,30.33],[-13.94,29.73],[-13.23,28.71],[-12.86,27.45],[-13.08,26.29],[-13.86,25.24],[-14.89,24.53],[-15.99,24.37],[-17.14,24.58]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 14,
  tone: { wall: '84503e', trim: 'c8bfa8', roof: '62646a', base: '6a5a4a', door: '8a2a22' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: {
        ring: [[13.1,2.1],[-4.2,2.7],[-4.2,-0.7],[-8.5,-0.2],[-8.7,-17.3],[-11.3,-17.3],[-11.4,-19.2],[-14.6,-19.3],[-14.5,-17.2],[-17.2,-17.2],[-17,0.1],[-25.8,0.1],[-25.8,7.6],[-10.4,7.4],[-9.9,15.7],[18.6,16],[18.6,-1.5]]
      },
      h: 11.4,
      floors: [4,3.9,3.5],
      face: { style: 'georgian', bay: 3, w: 1.25, h: 0.64, lights: [3,4], surround: 'flat', frame: 'eeebe2', trim: 'c8bfa8' },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'c8bfa8',
      quoins: 'c8bfa8',
      base: { h: 0.4, color: '6a5a4a' },
      roof: { type: 'flat', parapet: 0.9, coping: 'c8bfa8' }
    },
    {
      of: { rect: [21.85,6.9750000000000005,8.099999999999998,18.150000000000002,0] },
      h: 11.7,
      floors: [4,3.9,3.8],
      color: '6b4a3a',
      face: { style: 'georgian', bay: 2.7, w: 1.25, h: 0.64, lights: [3,4], surround: 'flat', frame: 'eeebe2', trim: 'c8bfa8' },
      cornice: 'simple',
      base: { h: 0.4, color: '6a5a4a' },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: {
        ring: [[-8.899999999999999,15.8],[-8.899999999999999,18.2],[-7.3999999999999995,19.55],[-5.699999999999999,19.6],[-4.199999999999999,18.1],[-4.199999999999999,15.8]]
      },
      h: 12.1,
      floors: [4.2,4,3.6],
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.1,
        h: 0.64,
        lights: [3,4],
        surround: 'flat',
        frame: 'eeebe2',
        trim: 'c8bfa8',
        edge: 0.15
      },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'c8bfa8',
      quoins: 'c8bfa8',
      base: { h: 0.4, color: '6a5a4a' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[11.3,15.8],[11.3,18.2],[12.8,19.55],[14.5,19.6],[16,18.1],[16,15.8]] },
      h: 12.1,
      floors: [4.2,4,3.6],
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 1.1,
        h: 0.64,
        lights: [3,4],
        surround: 'flat',
        frame: 'eeebe2',
        trim: 'c8bfa8',
        edge: 0.15
      },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'c8bfa8',
      quoins: 'c8bfa8',
      base: { h: 0.4, color: '6a5a4a' },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [4.6,17.25,5.2,3.700000000000001,0] },
      h: 11.8,
      floors: [4.3,4,3.5],
      color: 'dcd8cc',
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.4,
        h: 0.64,
        lights: [3,4],
        surround: 'flat',
        frame: 'eeebe2',
        trim: 'c8bfa8',
        n: 1
      },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'dcd8cc',
      base: { h: 0.4, color: '6a5a4a' },
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [4.6,17.25,3.8,2.8999999999999986,0] },
      y: 11.8,
      h: 5.4,
      color: 'dcd8cc',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'dcd8cc',
      base: false,
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { circle: [4.6,17.25,1.35,8,22.5] },
      y: 17.2,
      h: 2.8,
      color: 'dcd8cc',
      face: { style: 'arched', n: 1, w: 0.6, h: 0.7, edge: 0.1, frame: 'eeebe2' },
      cornice: 'simple',
      corniceColor: 'dcd8cc',
      base: false,
      roof: { type: 'bell', rise: 1.6, color: 'b6b8b4', finial: 'vane' }
    },
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { style: 'slits' },
      cornice: 'corbel',
      corniceColor: '84503e',
      base: { h: 0.5, color: '6a5a4a' },
      roof: { type: 'flat', parapet: 0.8, crenel: true }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 4, edges: 'all', y: 12, h: 1, color: 'dcd8cc' },
    { t: 'balustrade', mass: 5, edges: 'all', y: 5.5, h: 0.8, color: 'dcd8cc' },
    { t: 'box', at: [4.6,12.25,18.72], size: [2.4,2.3,0.04], color: '2c5a8a' },
    { t: 'box', at: [6.52,12.25,17.25], size: [0.04,2.3,2.2], color: '2c5a8a' },
    { t: 'box', at: [2.68,12.25,17.25], size: [0.04,2.3,2.2], color: '2c5a8a' },
    { t: 'clock', at: [4.6,18.76], deg: 0, y: 13.4, r: 1.05 },
    { t: 'clock', at: [6.56,17.25], deg: -90, y: 13.4, r: 0.95 },
    { t: 'clock', at: [2.64,17.25], deg: 90, y: 13.4, r: 0.95 },
    { t: 'door', mass: 4, edge: 0, w: 1.7, h: 3, head: 'round', hood: 'pediment', color: '8a2a22', steps: 1 },
    { t: 'chimneys', at: [[22,2,15.4,2.2,0.9],[22,11,15.4,2.2,0.9],[-13,-10,14.6,1.8,0.9,90],[-20,4,14.4,1.8,0.9]] }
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
