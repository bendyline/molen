// Glasgow Cross: The Tolbooth Steeple at Glasgow Cross: a square sandstone tower with blue clock faces and an open stone crown.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glasgow_cross',
  title: 'Glasgow Cross',
  anchor: [-4.2436059,55.8568246],
  heading: 26.565,
  description: 'The Tolbooth Steeple at Glasgow Cross: a square sandstone tower with blue clock faces and an open stone crown.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[2.34,2.45],[2.12,-2.5],[-2.3,-2.35],[-2.08,2.6]]}], parts: [] };

const design = {
  front: 3,
  masses: [
    {
      of: 'plan',
      h: 29,
      floors: 1,
      face: 'blank',
      color: '8b7a62',
      roof: { type: 'flat' },
      base: { h: 1, out: 0.12, color: 'a7967a' }
    }
  ],
  tone: { wall: '8b7a62', trim: 'a7967a', base: '7a6a55' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', base: 'stone_sandstone' },
  parts: [
    {
      t: 'window',
      edge: 0,
      y: 6.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 0,
      y: 10.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 0,
      y: 14.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 0,
      y: 18.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 0,
      y: 22.4,
      w: 1.15,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 1,
      y: 6.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 1,
      y: 10.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 1,
      y: 14.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 1,
      y: 18.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 1,
      y: 22.4,
      w: 1.15,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 2,
      y: 6.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 2,
      y: 10.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 2,
      y: 14.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 2,
      y: 18.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 2,
      y: 22.4,
      w: 1.15,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 3,
      y: 6.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 3,
      y: 10.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 3,
      y: 14.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 3,
      y: 18.4,
      w: 0.85,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    {
      t: 'window',
      edge: 3,
      y: 22.4,
      w: 1.15,
      h: 1.65,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      trim: 'a7967a',
      glass: '2c3338'
    },
    { t: 'door', w: 1.5, h: 3.2, head: 'round', color: '3a2d22' },
    { t: 'bands', ys: [4.9,9.2,13.2,17.2,21.2], h: 0.24, out: 0.14, color: 'a7967a' },
    { t: 'bands', ys: [25], h: 0.3, out: 0.2, color: 'a7967a' },
    { t: 'clock', edge: 0, y: 27, r: 1.15, face: '7cc3e0', rim: 'c9a648', hands: 'd8b65a', near: 1 },
    { t: 'clock', edge: 1, y: 27, r: 1.15, face: '7cc3e0', rim: 'c9a648', hands: 'd8b65a', near: 1 },
    { t: 'clock', edge: 2, y: 27, r: 1.15, face: '7cc3e0', rim: 'c9a648', hands: 'd8b65a', near: 1 },
    { t: 'clock', edge: 3, y: 27, r: 1.15, face: '7cc3e0', rim: 'c9a648', hands: 'd8b65a' },
    { t: 'bands', ys: [29], h: 0.45, out: 0.42, color: 'a7967a' },
    {
      t: 'turned',
      at: [-2.25,2.35],
      layers: [[28.6,0.2],[29.4,0.45],[30.9,0.42],[31.05,0.5],[31.2,0.36],[32.1,0.02]],
      color: 'a7967a',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [-2.1825,0,2.2795], size: [0.45,25,0.45], color: 'a7967a', slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [2.3,2.4],
      layers: [[28.6,0.2],[29.4,0.45],[30.9,0.42],[31.05,0.5],[31.2,0.36],[32.1,0.02]],
      color: 'a7967a',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [2.231,0,2.328], size: [0.45,25,0.45], color: 'a7967a', slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [2.2,-2.35],
      layers: [[28.6,0.2],[29.4,0.45],[30.9,0.42],[31.05,0.5],[31.2,0.36],[32.1,0.02]],
      color: 'a7967a',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [2.134,0,-2.2795], size: [0.45,25,0.45], color: 'a7967a', slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [-2.3,-2.3],
      layers: [[28.6,0.2],[29.4,0.45],[30.9,0.42],[31.05,0.5],[31.2,0.36],[32.1,0.02]],
      color: 'a7967a',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [-2.231,0,-2.231], size: [0.45,25,0.45], color: 'a7967a', slot: 'trim', near: 1 },
    {
      t: 'rods',
      lines: [
        [[-2.25,30.55,2.35],[2.3,30.55,2.4],0.12],
        [[2.3,30.55,2.4],[2.2,30.55,-2.35],0.12],
        [[2.2,30.55,-2.35],[-2.3,30.55,-2.3],0.12],
        [[-2.3,30.55,-2.3],[-2.25,30.55,2.35],0.12]
      ],
      color: 'a7967a'
    },
    { t: 'turned', at: [0,0], layers: [[29.4,1.55],[31.2,1.35],[31.5,0.7]], color: '8b7a62', slot: 'trim', n: 8 },
    {
      t: 'rods',
      lines: [
        [[-2.025,31,2.115],[-1.70859375,32.140625,1.7845312500000001],0.17],
        [[-1.70859375,32.140625,1.7845312500000001],[-1.265625,33.3125,1.3218750000000001],0.17],
        [[-1.265625,33.3125,1.3218750000000001],[-0.69609375,34.515625,0.72703125],0.17],
        [[-0.69609375,34.515625,0.72703125],[0,35.75,0],0.17],
        [[2.07,31,2.16],[1.7465624999999998,32.140625,1.8225000000000002],0.17],
        [[1.7465624999999998,32.140625,1.8225000000000002],[1.29375,33.3125,1.35],0.17],
        [[1.29375,33.3125,1.35],[0.7115625,34.515625,0.7425],0.17],
        [[0.7115625,34.515625,0.7425],[0,35.75,0],0.17],
        [[1.9800000000000002,31,-2.115],[1.6706250000000002,32.140625,-1.7845312500000001],0.17],
        [[1.6706250000000002,32.140625,-1.7845312500000001],[1.2375,33.3125,-1.3218750000000001],0.17],
        [[1.2375,33.3125,-1.3218750000000001],[0.680625,34.515625,-0.72703125],0.17],
        [[0.680625,34.515625,-0.72703125],[0,35.75,0],0.17],
        [[-2.07,31,-2.07],[-1.7465624999999998,32.140625,-1.7465624999999998],0.17],
        [[-1.7465624999999998,32.140625,-1.7465624999999998],[-1.29375,33.3125,-1.29375],0.17],
        [[-1.29375,33.3125,-1.29375],[-0.7115625,34.515625,-0.7115625],0.17],
        [[-0.7115625,34.515625,-0.7115625],[0,35.75,0],0.17],
        [[0.02249999999999992,31,2.1375],[0.018984374999999932,32.140625,1.8035156250000002],0.17],
        [[0.018984374999999932,32.140625,1.8035156250000002],[0.01406249999999995,33.3125,1.3359375],0.17],
        [[0.01406249999999995,33.3125,1.3359375],[0.007734374999999972,34.515625,0.7347656250000001],0.17],
        [[0.007734374999999972,34.515625,0.7347656250000001],[0,35.75,0],0.17],
        [[2.025,31,0.02249999999999992],[1.70859375,32.140625,0.018984374999999932],0.17],
        [[1.70859375,32.140625,0.018984374999999932],[1.265625,33.3125,0.01406249999999995],0.17],
        [[1.265625,33.3125,0.01406249999999995],[0.69609375,34.515625,0.007734374999999972],0.17],
        [[0.69609375,34.515625,0.007734374999999972],[0,35.75,0],0.17],
        [[-0.04499999999999984,31,-2.0925000000000002],[-0.037968749999999864,32.140625,-1.7655468750000003],0.17],
        [[-0.037968749999999864,32.140625,-1.7655468750000003],[-0.0281249999999999,33.3125,-1.3078125000000003],0.17],
        [[-0.0281249999999999,33.3125,-1.3078125000000003],[-0.015468749999999944,34.515625,-0.7192968750000001],0.17],
        [[-0.015468749999999944,34.515625,-0.7192968750000001],[0,35.75,0],0.17],
        [[-2.0475,31,0.02250000000000012],[-1.727578125,32.140625,0.018984375000000102],0.17],
        [[-1.727578125,32.140625,0.018984375000000102],[-1.2796874999999999,33.3125,0.014062500000000075],0.17],
        [[-1.2796874999999999,33.3125,0.014062500000000075],[-0.7038281249999999,34.515625,0.0077343750000000416],0.17],
        [[-0.7038281249999999,34.515625,0.0077343750000000416],[0,35.75,0],0.17]
      ],
      color: 'a7967a'
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[31.5,0.42],[35.4,0.36],[35.5,0.85],[36,0.72],[36.5,0.3],[36.9,0.45],[37.3,0.12],[37.8,0.05]],
      color: 'a7967a',
      slot: 'trim',
      n: 8
    },
    { t: 'finial', at: [0,37.7,0], h: 1.2, kind: 'vane', color: 'c9a648' }
  ],
  ground: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
