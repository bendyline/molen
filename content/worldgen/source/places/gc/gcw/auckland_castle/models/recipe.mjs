// Auckland Castle: The palace of the bishops of Durham at Bishop Auckland: dark sandstone ranges with battlements and tall pointed windows round a gravel forecourt, the buttressed chapel of St Peter with its pinnacles at the north end, and the long low Scotland Wing toward the town. Built on the mapped outline.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'auckland_castle',
  title: 'Auckland Castle',
  anchor: [-1.6704481,54.6666156],
  heading: 20,
  description: 'The palace of the bishops of Durham at Bishop Auckland: dark sandstone ranges with battlements and tall pointed windows round a gravel forecourt, the buttressed chapel of St Peter with its pinnacles at the north end, and the long low Scotland Wing toward the town. Built on the mapped outline.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  tone: { wall: '837a6b', wall2: '968a75', trim: 'aba08a', roof: '5d6064', base: '6d6558', glass: '414a50', door: '4c3826' },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'metal_standing_seam',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: {
        ring: [[5.4,-22.7],[-6.4,-13.3],[7.4,4.1],[-13.1,20.4],[-8.2,26.7],[9.5,20.4],[20,17.4],[25.6,12.8],[32.2,7.6],[27.1,1],[25.1,2.7],[11.2,-14.9],[18.3,-20.6],[15.6,-24]]
      },
      h: 11.6,
      floors: [4.4,7.2],
      face: {
        style: 'gothic',
        bay: 4.7,
        w: 1.75,
        h: 0.66,
        lights: [3,6],
        frame: 'e8e6dd',
        sillAt: 0.14,
        rows: { "0": { style: 'tudor', bay: 4.7, w: 2, h: 0.46, lights: [4,1] } }
      },
      base: { h: 0.7 },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { ring: [[35,-41.4],[23.7,-53.6],[-2.4,-32.5],[8.7,-19.8]] },
      h: 9.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'gothic', bay: 6.4, w: 3.2, h: 0.62, sillAt: 0.2, lights: [4,3] },
      faces: { "0": { style: 'gothic', bay: 20, n: 1, w: 6.4, h: 0.8, sillAt: 0.16, lights: [6,5] } },
      base: { h: 1, out: 0.16 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[32.8,-43.6],[26,-51],[0,-30.2],[6.6,-22.6]] },
      h: 15.2,
      floors: [10.4,4.8],
      slot: 'wall2',
      face: { style: 'gothic', bay: 6.4, w: 2.4, h: 0.62, lights: [3,2], rows: { "0": { style: 'blank' } } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[9.7,31.6],[15.5,39],[34.4,23.7],[25.6,12.8],[19.6,17.4],[9.5,20.5],[14.9,27.3]] },
      h: 12.6,
      floors: [4.4,4.4,3.8],
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.6,
        lights: [3,4],
        frame: 'e8e6dd',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.8, h: 0.46, lights: [3,1] } }
      },
      base: { h: 0.7 },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { ring: [[-35.8,48.9],[-32,53.8],[9.5,20.6],[5.4,15.8]] },
      h: 7.4,
      floors: 2,
      face: { style: 'tudor', bay: 4.2, w: 1.5, h: 0.5, lights: [3,1], surround: 'none' },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4, crenel: { w: 1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { ring: [[8.6,-11.4],[15.4,-2.8],[6,4.6],[-0.6,-4.2]] },
      h: 13.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'gable', pitch: 22, over: 0.1 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 1, edges: [1,3], bay: 6.6, w: 0.9, d: 1.2, h: 9.8, pinnacle: 1.4 },
    {
      near: 1,
      t: 'turned',
      at: [32.6,-43.7],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [25.9,-50.8],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [27.42,-39.52],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [20.759999999999998,-46.68],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [22.240000000000002,-35.34],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [15.619999999999997,-42.559999999999995],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [17.060000000000002,-31.160000000000004],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [10.48,-38.44],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [11.879999999999999,-26.98],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [5.339999999999996,-34.31999999999999],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [6.699999999999999,-22.8],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0.1999999999999993,-30.2],
      slot: 'trim',
      color: 'a3947a',
      n: 4,
      deg: 39,
      layers: [[15,0.42],[17.4,0.36],[17.5,0.5],[17.8,0.3],[19.6,0.04]]
    },
    {
      t: 'tower',
      at: [34.9,-41.5],
      w: 1.7,
      n: 8,
      h: 11.4,
      stages: [1],
      belfry: false,
      faces: {  },
      top: 'cone',
      topH: 3,
      topColor: 'a3947a',
      topSlot: 'wall2',
      slot: 'wall2'
    },
    {
      t: 'tower',
      at: [23.7,-53.4],
      w: 1.7,
      n: 8,
      h: 11.4,
      stages: [1],
      belfry: false,
      faces: {  },
      top: 'cone',
      topH: 3,
      topColor: 'a3947a',
      topSlot: 'wall2',
      slot: 'wall2'
    },
    {
      t: 'tower',
      at: [-2.2,-32.5],
      w: 1.7,
      n: 8,
      h: 11.4,
      stages: [1],
      belfry: false,
      faces: {  },
      top: 'cone',
      topH: 3,
      topColor: 'a3947a',
      topSlot: 'wall2',
      slot: 'wall2'
    },
    {
      t: 'front',
      mass: 0,
      edge: 9,
      x: 9,
      w: 10.5,
      h: 2,
      shape: [[0,1],[0.3,0.82],[0.3,0.64],[0.62,0.5],[0.62,0.3],[1,0.16]],
      thick: 0.5
    },
    {
      near: 1,
      t: 'turned',
      at: [25.4,2.4],
      slot: 'trim',
      color: 'a3947a',
      n: 8,
      layers: [[11.4,0.45],[13.3,0.4],[13.4,0.6],[13.8,0.3],[14.8,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [32,7.6],
      slot: 'trim',
      color: 'a3947a',
      n: 8,
      layers: [[11.4,0.45],[13.3,0.4],[13.4,0.6],[13.8,0.3],[14.8,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [25.8,12.6],
      slot: 'trim',
      color: 'a3947a',
      n: 8,
      layers: [[11.4,0.45],[13.3,0.4],[13.4,0.6],[13.8,0.3],[14.8,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [11.3,-14.7],
      slot: 'trim',
      color: 'a3947a',
      n: 8,
      layers: [[11.4,0.45],[13.3,0.4],[13.4,0.6],[13.8,0.3],[14.8,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [34.3,23.7],
      slot: 'trim',
      color: 'a3947a',
      n: 8,
      layers: [[12.4,0.45],[14.3,0.4],[14.4,0.6],[14.8,0.3],[15.8,0.05]]
    },
    {
      near: 1,
      t: 'turned',
      at: [15.5,38.8],
      slot: 'trim',
      color: 'a3947a',
      n: 8,
      layers: [[12.4,0.45],[14.3,0.4],[14.4,0.6],[14.8,0.3],[15.8,0.05]]
    },
    { t: 'portal', mass: 0, edge: 9, x: 19, w: 3, h: 4.2, d: 0.7, doorW: 1.5, doorH: 2.8, head: 'pointed' },
    {
      t: 'chimneys',
      at: [[-2,12.6,15,1.8,0.9,-39],[-17,36,10.4,1.6,0.8,-39],[20,27,16,1.8,0.9,-39],[2,-14,15,1.6,0.9,51]],
      color: '8f8069'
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
