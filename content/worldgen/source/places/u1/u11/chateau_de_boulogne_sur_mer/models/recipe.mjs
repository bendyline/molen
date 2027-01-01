// Chateau de Boulogne-sur-Mer: The count’s castle in Boulogne-sur-Mer: a many-sided ring of brown stone ranges with slate roofs round a yard, round towers with slate domes and cones, and a pale pedimented gate at the end of an arched bridge over the moat.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_de_boulogne_sur_mer',
  title: 'Chateau de Boulogne-sur-Mer',
  anchor: [1.61742989,50.72562714],
  heading: 52.69605172,
  description: 'The count’s castle in Boulogne-sur-Mer: a many-sided ring of brown stone ranges with slate roofs round a yard, round towers with slate domes and cones, and a pale pedimented gate at the end of an arched bridge over the moat.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8b765a', trim: 'c9bda4', roof: '4b525c', base: '75654e', glass: '2f3740', door: '2c241e' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-18,30],[-10,33],[7,33],[2.5,18.2],[-4.8,21.6],[-16.8,15.6]] },
      h: 13,
      floors: 3,
      face: {
        bay: 4.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": { w: 0.5, h: 0.3 } }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[7,33],[15,30],[30,27],[40,16],[10.4,4.5],[2.5,18.2]] },
      h: 12.4,
      floors: 3,
      face: {
        bay: 4.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": { w: 0.5, h: 0.3 } }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[40,16],[40,-10],[36.8,-20],[7.3,-2.4],[10.4,4.5]] },
      h: 12.8,
      floors: 3,
      face: {
        bay: 4.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": { w: 0.5, h: 0.3 } }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[36.8,-20],[13.6,-35],[-10.7,-37.5],[-6,-12.7],[7.3,-2.4]] },
      h: 12.2,
      floors: 3,
      face: {
        bay: 4.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": { w: 0.5, h: 0.3 } }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[-10.7,-37.5],[-38.4,-30.3],[-40.7,-12.6],[-30,-10.2],[-20.7,-10.2],[-6,-12.7]] },
      h: 12.6,
      floors: 3,
      face: {
        bay: 4.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": { w: 0.5, h: 0.3 } }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { ring: [[-30,-10.2],[-32,10],[-18,30],[-16.8,15.6],[-15.4,13.1],[-22.7,-3.6],[-20.7,-10.2]] },
      h: 11.8,
      floors: 3,
      face: {
        bay: 4.2,
        w: 1.1,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": { w: 0.5, h: 0.3 } }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: { circle: [-11.5,32.6,5.6,8] },
      h: 17.599999999999998,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'bell', rise: 4.6, color: '525a66' }
    },
    {
      of: { circle: [10.6,33,5.2,8] },
      h: 17.599999999999998,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'bell', rise: 4.6, color: '525a66' }
    },
    {
      of: { circle: [-35.2,6,4.4,8] },
      h: 14.8,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '6b4a40' }
    },
    {
      of: { circle: [30,24.5,4.8,8] },
      h: 16,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'bell', rise: 4.6, color: '525a66' }
    },
    {
      of: { circle: [39,3,4.4,8] },
      h: 15,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '4b525c' }
    },
    {
      of: { circle: [37,-19,4.8,8] },
      h: 15.200000000000001,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '6b4a40' }
    },
    {
      of: { circle: [13,-34,4.8,8] },
      h: 14.8,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '4b525c' }
    },
    {
      of: { circle: [-10.5,-36.5,4.6,8] },
      h: 15.200000000000001,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '4b525c' }
    },
    {
      of: { circle: [-37,-29,5,8] },
      h: 15.6,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '6b4a40' }
    },
    {
      of: { circle: [-38.5,-12,4.4,8] },
      h: 14.6,
      floors: 4,
      y: 0.02,
      face: {
        bay: 5.5,
        w: 0.9,
        h: 0.5,
        head: 'segment',
        surround: 'flat',
        trim: 'c9bda4',
        frame: 'e4ded0',
        lights: [2,3],
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: '9a8a6e',
      roof: { type: 'cone', rise: 6, over: 0.3, color: '4b525c' }
    }
  ],
  parts: [
    { t: 'box', at: [-0.4,0,33.1], size: [4,3.6,0.4], color: 'c9bda4', deg: 0, near: 1 },
    { t: 'box', at: [-0.4,0,33.35], size: [2.8,3,0.15], color: '221c18', deg: 0, near: 1 },
    { t: 'box', at: [-0.4,3,33.35], size: [2,0.6,0.15], color: '221c18', deg: 0, near: 1 },
    { t: 'box', at: [-11.5,17.8,37.6], size: [1.3,1.8,0.8], color: 'c9bda4', deg: 0 },
    { t: 'box', at: [-11.5,18.05,38.02], size: [0.75,1.2,0.05], deg: 0, slot: 'glass' },
    { t: 'box', at: [-11.5,19.6,37.6], size: [1.6,0.35,1], color: '4b525c', deg: 0 },
    { t: 'box', at: [10.6,17.8,37.6], size: [1.3,1.8,0.8], color: 'c9bda4', deg: 0 },
    { t: 'box', at: [10.6,18.05,38.02], size: [0.75,1.2,0.05], deg: 0, slot: 'glass' },
    { t: 'box', at: [10.6,19.6,37.6], size: [1.6,0.35,1], color: '4b525c', deg: 0 },
    { t: 'box', at: [30,16.2,28.8], size: [1.3,1.8,0.8], color: 'c9bda4', deg: 0 },
    { t: 'box', at: [30,16.45,29.220000000000002], size: [0.75,1.2,0.05], deg: 0, slot: 'glass' },
    { t: 'box', at: [30,18,28.8], size: [1.6,0.35,1], color: '4b525c', deg: 0 },
    { t: 'wall', path: [[-2.8,34],[-2.8,44.4]], h: 1.2, thick: 0.7, color: '7d6c54', near: 1 },
    { t: 'wall', path: [[2.2,34],[2.2,44.4]], h: 1.2, thick: 0.7, color: '7d6c54', near: 1 },
    {
      t: 'gate',
      near: 1,
      at: [-0.3,45.4],
      w: 9,
      h: 7.4,
      thick: 1.6,
      arches: [{"w":4.4,"h":5.6}],
      color: 'b9ac90',
      roof: 'none',
      crenel: false,
      y: 0.02
    },
    { t: 'box', at: [-3.9,0,46.3], size: [0.6,6.6,0.25], color: 'c9bda4', deg: 0, near: 1 },
    { t: 'box', at: [-2.8,0,46.3], size: [0.6,6.6,0.25], color: 'c9bda4', deg: 0, near: 1 },
    { t: 'box', at: [2.2,0,46.3], size: [0.6,6.6,0.25], color: 'c9bda4', deg: 0, near: 1 },
    { t: 'box', at: [3.3,0,46.3], size: [0.6,6.6,0.25], color: 'c9bda4', deg: 0, near: 1 },
    { t: 'box', at: [-0.3,7.4,45.4], size: [9.8,0.6,2], color: 'c9bda4', deg: 0, near: 1 },
    {
      t: 'sheet',
      near: 1,
      color: 'c9bda4',
      faces: [
        [[-4.9,8,46.2],[4.3,8,46.2],[-0.3,10.4,46.2]],
        [[4.3,8,44.6],[-4.9,8,44.6],[-0.3,10.4,44.6]],
        [[-4.9,8,44.6],[-4.9,8,46.2],[-0.3,10.4,46.2],[-0.3,10.4,44.6]],
        [[4.3,8,46.2],[4.3,8,44.6],[-0.3,10.4,44.6],[-0.3,10.4,46.2]]
      ]
    },
    {
      t: 'turned',
      at: [-0.3,45.4],
      n: 8,
      near: 1,
      color: 'b4a78c',
      layers: [[10.3,0.5],[11,0.3],[11.4,0.6],[12.1,0.4],[12.5,0.1]]
    },
    { t: 'turned', at: [-4.4,45.4], n: 8, near: 1, color: 'b4a78c', layers: [[8,0.4],[8.5,0.2],[8.9,0.45],[9.5,0.1]] },
    { t: 'turned', at: [3.8,45.4], n: 8, near: 1, color: 'b4a78c', layers: [[8,0.4],[8.5,0.2],[8.9,0.45],[9.5,0.1]] },
    { t: 'wall', path: [[-40,20],[-27,41],[-9,46],[-4.8,45.6]], h: 1.8, thick: 0.9, color: '7d6c54', near: 1 },
    { t: 'wall', path: [[4.2,45.6],[18,44],[36,34],[46,20]], h: 1.8, thick: 0.9, color: '7d6c54', near: 1 },
    {
      t: 'chimneys',
      at: [[-24,14,19.5,1,1.6],[22,16,19.5,1,1.6],[28,-10,19.5,1,1.6],[2,-26,19,1.6,1],[-26,-22,19,1.6,1]],
      color: '7b5a48',
      near: 1
    },
    { t: 'flag', near: 1, at: [-11.5,32.6], y: 21.8, h: 4 }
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
