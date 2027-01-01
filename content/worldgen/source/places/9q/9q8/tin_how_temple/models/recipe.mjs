// Tin How Temple: Tin How Temple on Waverly Place: a narrow tan brick building with a dark shop front, three green iron balconies, and on top the temple floor with red columns, painted eaves and a green tiled roof edge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tin_how_temple',
  title: 'Tin How Temple',
  anchor: [-122.4070773,37.7945463],
  heading: 262,
  description: 'Tin How Temple on Waverly Place: a narrow tan brick building with a dark shop front, three green iron balconies, and on top the temple floor with red columns, painted eaves and a green tiled roof edge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.51,-10.37],[-4.53,10.12],[4.78,9.99],[4.8,-10.49]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c3ae7e', roof: '3f7260', trim: '2f5a4a', base: '35332f', glass: '3a3a3c', door: '4a2c22', metal: '2f5a4a' },
  mat: { wall: 'brick', roof: 'tile_glazed', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 4.4,
      h: 15.4,
      floors: 4,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.62, sillAt: 0.12, frame: '5a3428', lights: [2,3] },
      faces: { "0": 'blank', "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.5, h: 3, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.17, y: 0.8, w: 2.2, h: 2.4, frame: '4a3a30', head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.83, y: 0.8, w: 2.2, h: 2.4, frame: '4a3a30', head: 'flat' },
    { t: 'box', at: [0.15,3.55,10.16], size: [8.6,0.7,0.1], color: '23221f' },
    { t: 'balcony', mass: 0, edge: 1, y: 4.4, w: 9.1, depth: 1.2, color: '2f5a4a', rail: '2f5a4a' },
    { t: 'balcony', mass: 0, edge: 1, y: 8.3, w: 9.1, depth: 1.2, color: '2f5a4a', rail: '2f5a4a' },
    { t: 'balcony', mass: 0, edge: 1, y: 12.2, w: 9.1, depth: 1.2, color: '2f5a4a', rail: '2f5a4a' },
    { t: 'box', at: [0.15,4.5,11.24], size: [4.6,0.85,0.06], color: 'e6e0cc' },
    {
      t: 'sign',
      at: [0.15,11.29],
      deg: 0,
      y: 4.68,
      h: 0.48,
      text: 'KIU CHI SOCIAL CLUB',
      w: 4.3,
      color: 'a8362c',
      near: 2
    },
    {
      t: 'turned',
      at: [-4.1499999999999995,11.15],
      layers: [[8.3,0.13],[11.600000000000001,0.12]],
      color: 'a8362c',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.4500000000000002,11.15],
      layers: [[8.3,0.13],[11.600000000000001,0.12]],
      color: 'a8362c',
      n: 6,
      near: 1
    },
    { t: 'turned', at: [1.75,11.15], layers: [[8.3,0.13],[11.600000000000001,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'turned', at: [4.45,11.15], layers: [[8.3,0.13],[11.600000000000001,0.12]], color: 'a8362c', n: 6, near: 1 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd2a640',
      faces: [
        [[-4.6,12.299999999999999,10.1],[-4.8,11.75,11.65],[5.1000000000000005,11.75,11.65],[4.9,12.299999999999999,10.1]]
      ]
    },
    { t: 'box', at: [0.15,11.5,10.85], size: [9.2,0.3,1.5], color: 'd2a640' },
    { t: 'box', at: [0.15,11.23,11.52], size: [9.2,0.26,0.1], color: 'a8362c', near: 1 },
    { t: 'box', at: [0.15,10.5,11.24], size: [4.4,0.85,0.06], color: 'c8b88c' },
    {
      t: 'sign',
      at: [0.15,11.29],
      deg: 0,
      y: 10.68,
      h: 0.48,
      text: 'SUE HING ASSOCIATION',
      w: 4.1000000000000005,
      color: '35332f',
      near: 2
    },
    { t: 'turned', at: [-4.1499999999999995,11.15], layers: [[12.2,0.13],[15.7,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'turned', at: [-1.6500000000000001,11.15], layers: [[12.2,0.13],[15.7,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'turned', at: [1.95,11.15], layers: [[12.2,0.13],[15.7,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'turned', at: [4.45,11.15], layers: [[12.2,0.13],[15.7,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'balcony', mass: 0, edge: 1, y: 16.1, w: 9.1, depth: 1.2, color: 'a8362c', rail: '2f5a4a' },
    {
      t: 'turned',
      at: [-4.1499999999999995,11.15],
      layers: [[16.1,0.13],[19.200000000000003,0.12]],
      color: 'a8362c',
      n: 6,
      near: 1
    },
    { t: 'turned', at: [-1.85,11.15], layers: [[16.1,0.13],[19.200000000000003,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'turned', at: [2.15,11.15], layers: [[16.1,0.13],[19.200000000000003,0.12]], color: 'a8362c', n: 6, near: 1 },
    { t: 'turned', at: [4.45,11.15], layers: [[16.1,0.13],[19.200000000000003,0.12]], color: 'a8362c', n: 6, near: 1 },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'd2a640',
      faces: [
        [[-4.6,16.400000000000002,10.1],[-4.8,15.850000000000001,11.65],[5.1000000000000005,15.850000000000001,11.65],[4.9,16.400000000000002,10.1]]
      ]
    },
    { t: 'box', at: [0.15,15.600000000000001,10.85], size: [9.2,0.3,1.5], color: 'd2a640' },
    { t: 'box', at: [0.15,15.330000000000002,11.52], size: [9.2,0.26,0.1], color: 'a8362c', near: 1 },
    { t: 'rods', lines: [[[-2.45,12.95,11.26],[-2.45,12.95,11.34],0.5]], color: 'e6e0cc' },
    { t: 'rods', lines: [[[-1.1500000000000001,12.95,11.26],[-1.1500000000000001,12.95,11.34],0.5]], color: 'e6e0cc' },
    { t: 'rods', lines: [[[0.15,12.95,11.26],[0.15,12.95,11.34],0.5]], color: 'e6e0cc' },
    { t: 'rods', lines: [[[1.45,12.95,11.26],[1.45,12.95,11.34],0.5]], color: 'e6e0cc' },
    { t: 'rods', lines: [[[2.75,12.95,11.26],[2.75,12.95,11.34],0.5]], color: 'e6e0cc' },
    { t: 'box', at: [-2.45,12.7,11.36], size: [0.5,0.5,0.04], color: 'a8362c', near: 2 },
    { t: 'box', at: [-1.1500000000000001,12.7,11.36], size: [0.5,0.5,0.04], color: 'a8362c', near: 2 },
    { t: 'box', at: [0.15,12.7,11.36], size: [0.5,0.5,0.04], color: 'a8362c', near: 2 },
    { t: 'box', at: [1.45,12.7,11.36], size: [0.5,0.5,0.04], color: 'a8362c', near: 2 },
    { t: 'box', at: [2.75,12.7,11.36], size: [0.5,0.5,0.04], color: 'a8362c', near: 2 },
    { t: 'box', at: [0.15,18.200000000000003,11.24], size: [3.6,0.85,0.06], color: 'e3c24a' },
    {
      t: 'sign',
      at: [0.15,11.29],
      deg: 0,
      y: 18.380000000000003,
      h: 0.48,
      text: 'TIN HOW TEMPLE',
      w: 3.3000000000000003,
      color: 'a8362c',
      near: 2
    },
    {
      t: 'turned',
      at: [-3.0500000000000003,11.299999999999999],
      layers: [[18.3,0.1],[18.55,0.3],[18.85,0.1]],
      color: 'a8362c',
      n: 8,
      near: 2
    },
    {
      t: 'turned',
      at: [3.35,11.299999999999999],
      layers: [[18.3,0.1],[18.55,0.3],[18.85,0.1]],
      color: 'a8362c',
      n: 8,
      near: 2
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '3f7260',
      faces: [
        [[-4.6499999999999995,20.9,9.2],[-4.8999999999999995,19.65,11.799999999999999],[5.2,19.65,11.799999999999999],[4.95,20.9,9.2]]
      ]
    },
    {
      t: 'rods',
      lines: [
        [[-4.75,20.95,9.2],[5.050000000000001,20.95,9.2],0.2],
        [[-4.8999999999999995,19.65,11.799999999999999],[5.2,19.65,11.799999999999999],0.12]
      ],
      color: '2f5a48'
    },
    { t: 'box', at: [0.15,19.2,10.799999999999999], size: [9.3,0.45,1.4], color: '2e6a7a' },
    {
      t: 'rods',
      lines: [
        [[3.25,4.6,11.4],[4.25,15.9,11.4],0.06],
        [[3.75,4.6,11.4],[4.75,15.9,11.4],0.06],
        [[3.3,4.9,11.4],[3.8,4.9,11.4],0.035],
        [[3.3449999999999998,5.4,11.4],[3.8449999999999998,5.4,11.4],0.035],
        [[3.3899999999999997,5.9,11.4],[3.8899999999999997,5.9,11.4],0.035],
        [[3.4349999999999996,6.4,11.4],[3.9349999999999996,6.4,11.4],0.035],
        [[3.48,6.9,11.4],[3.98,6.9,11.4],0.035],
        [[3.525,7.4,11.4],[4.0249999999999995,7.4,11.4],0.035],
        [[3.57,7.9,11.4],[4.07,7.9,11.4],0.035],
        [[3.6149999999999998,8.4,11.4],[4.115,8.4,11.4],0.035],
        [[3.6599999999999997,8.9,11.4],[4.16,8.9,11.4],0.035],
        [[3.7049999999999996,9.4,11.4],[4.205,9.4,11.4],0.035],
        [[3.75,9.9,11.4],[4.25,9.9,11.4],0.035],
        [[3.795,10.4,11.4],[4.295,10.4,11.4],0.035],
        [[3.84,10.9,11.4],[4.34,10.9,11.4],0.035],
        [[3.885,11.4,11.4],[4.385,11.4,11.4],0.035],
        [[3.9299999999999997,11.9,11.4],[4.43,11.9,11.4],0.035],
        [[3.9749999999999996,12.4,11.4],[4.475,12.4,11.4],0.035],
        [[4.02,12.9,11.4],[4.52,12.9,11.4],0.035],
        [[4.0649999999999995,13.4,11.4],[4.5649999999999995,13.4,11.4],0.035],
        [[4.109999999999999,13.9,11.4],[4.609999999999999,13.9,11.4],0.035],
        [[4.154999999999999,14.4,11.4],[4.654999999999999,14.4,11.4],0.035],
        [[4.199999999999999,14.9,11.4],[4.699999999999999,14.9,11.4],0.035],
        [[4.245,15.4,11.4],[4.745,15.4,11.4],0.035]
      ],
      color: 'd8d8d4',
      near: 2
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
