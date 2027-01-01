// Travel Town Museum: Travel Town in Griffith Park: an open steel-roofed pavilion on thin posts with a raised ridge lantern, black steam locomotives on track under it and beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'travel_town_museum',
  title: 'Travel Town Museum',
  anchor: [-118.30791316,34.15443593],
  heading: -20.095,
  description: 'Travel Town in Griffith Park: an open steel-roofed pavilion on thin posts with a raised ridge lantern, black steam locomotives on track under it and beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8a8c84', trim: '5d6660', roof: '9a9a92', base: '8a8478', glass: '39444c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [0.3,0,44,30.2,0] },
      y: 6,
      h: 0.45,
      face: 'blank',
      color: '5d6660',
      base: false,
      roof: { type: 'gable', pitch: 14, dir: 0, over: 0.8, gableColor: '7a827a' }
    },
    {
      of: { rect: [0.3,0,38,7,0] },
      y: 9.1,
      h: 1.6,
      floors: 1,
      color: '7a827a',
      base: false,
      face: { style: 'ribbon', h: 0.6, sillAt: 0.2 },
      roof: { type: 'gable', pitch: 16, dir: 0, over: 0.6 }
    }
  ],
  parts: [
    { t: 'rods', color: '55605a', lines: [[[-21.4,0,-14.8],[-21.4,6.2,-14.8],0.16]], slot: 'trim', near: 1 },
    { t: 'rods', color: '55605a', lines: [[[-21.4,0,-5],[-21.4,6.2,-5],0.16]], slot: 'trim', near: 1 },
    { t: 'rods', color: '55605a', lines: [[[-21.4,0,5],[-21.4,6.2,5],0.16]], slot: 'trim', near: 1 },
    { t: 'rods', color: '55605a', lines: [[[-21.4,0,14.8],[-21.4,6.2,14.8],0.16]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-14.169999999999998,0,-14.8],[-14.169999999999998,6.2,-14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-14.169999999999998,0,-5],[-14.169999999999998,6.2,-5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-14.169999999999998,0,5],[-14.169999999999998,6.2,5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-14.169999999999998,0,14.8],[-14.169999999999998,6.2,14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-6.939999999999998,0,-14.8],[-6.939999999999998,6.2,-14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-6.939999999999998,0,-5],[-6.939999999999998,6.2,-5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-6.939999999999998,0,5],[-6.939999999999998,6.2,5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-6.939999999999998,0,14.8],[-6.939999999999998,6.2,14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[0.2900000000000027,0,-14.8],[0.2900000000000027,6.2,-14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[0.2900000000000027,0,-5],[0.2900000000000027,6.2,-5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[0.2900000000000027,0,5],[0.2900000000000027,6.2,5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[0.2900000000000027,0,14.8],[0.2900000000000027,6.2,14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[7.520000000000003,0,-14.8],[7.520000000000003,6.2,-14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[7.520000000000003,0,-5],[7.520000000000003,6.2,-5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[7.520000000000003,0,5],[7.520000000000003,6.2,5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[7.520000000000003,0,14.8],[7.520000000000003,6.2,14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[14.750000000000007,0,-14.8],[14.750000000000007,6.2,-14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[14.750000000000007,0,-5],[14.750000000000007,6.2,-5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[14.750000000000007,0,5],[14.750000000000007,6.2,5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[14.750000000000007,0,14.8],[14.750000000000007,6.2,14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[21.980000000000004,0,-14.8],[21.980000000000004,6.2,-14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[21.980000000000004,0,-5],[21.980000000000004,6.2,-5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[21.980000000000004,0,5],[21.980000000000004,6.2,5],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[21.980000000000004,0,14.8],[21.980000000000004,6.2,14.8],0.16]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [[[-21.4,6,-14.8],[-21.4,6,14.8],0.12],[[-21.4,6,-5],[-21.4,9.2,0],0.08],[[-21.4,6,5],[-21.4,9.2,0],0.08]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [
        [[-14.169999999999998,6,-14.8],[-14.169999999999998,6,14.8],0.12],
        [[-14.169999999999998,6,-5],[-14.169999999999998,9.2,0],0.08],
        [[-14.169999999999998,6,5],[-14.169999999999998,9.2,0],0.08]
      ],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [
        [[-6.939999999999998,6,-14.8],[-6.939999999999998,6,14.8],0.12],
        [[-6.939999999999998,6,-5],[-6.939999999999998,9.2,0],0.08],
        [[-6.939999999999998,6,5],[-6.939999999999998,9.2,0],0.08]
      ],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [
        [[0.2900000000000027,6,-14.8],[0.2900000000000027,6,14.8],0.12],
        [[0.2900000000000027,6,-5],[0.2900000000000027,9.2,0],0.08],
        [[0.2900000000000027,6,5],[0.2900000000000027,9.2,0],0.08]
      ],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [
        [[7.520000000000003,6,-14.8],[7.520000000000003,6,14.8],0.12],
        [[7.520000000000003,6,-5],[7.520000000000003,9.2,0],0.08],
        [[7.520000000000003,6,5],[7.520000000000003,9.2,0],0.08]
      ],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [
        [[14.750000000000007,6,-14.8],[14.750000000000007,6,14.8],0.12],
        [[14.750000000000007,6,-5],[14.750000000000007,9.2,0],0.08],
        [[14.750000000000007,6,5],[14.750000000000007,9.2,0],0.08]
      ],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '55605a',
      lines: [
        [[21.980000000000004,6,-14.8],[21.980000000000004,6,14.8],0.12],
        [[21.980000000000004,6,-5],[21.980000000000004,9.2,0],0.08],
        [[21.980000000000004,6,5],[21.980000000000004,9.2,0],0.08]
      ],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [10,0.02,8.78], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'box', at: [10,0.02,10.22], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'rods', color: '222326', lines: [[[9.6,2.35,9.5],[14.8,2.35,9.5],1.05]], slot: 'trim' },
    { t: 'rods', color: '9a9c9e', lines: [[[14.75,2.35,9.5],[15.45,2.35,9.5],1.1]], slot: 'trim' },
    { t: 'rods', color: '222326', lines: [[[14.3,3.2,9.5],[14.3,4.7,9.5],0.34]], slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [11,9.5],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    {
      t: 'turned',
      at: [12.6,9.5],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    { t: 'box', at: [8.3,1.5,9.5], size: [2.6,2.7,2.7], color: '222326', deg: 0, near: 1 },
    { t: 'box', at: [8.3,4.2,9.5], size: [3,0.2,2.9], color: '34363a', deg: 0, near: 1 },
    { t: 'box', at: [7.7,3,8.120000000000001], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [8.8,3,8.120000000000001], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [7.7,3,10.879999999999999], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [8.8,3,10.879999999999999], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [11.6,1,9.5], size: [8.8,0.35,2], color: '2c2d30', deg: 0 },
    { t: 'box', at: [16.1,0.35,9.5], size: [0.9,0.7,2.4], color: '222326', deg: 0, near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[9.6,0.82,8.530000000000001],[9.6,0.82,8.77],0.72]], slot: 'trim', near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[11.3,0.82,8.530000000000001],[11.3,0.82,8.77],0.72]], slot: 'trim', near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[13,0.82,8.530000000000001],[13,0.82,8.77],0.72]], slot: 'trim', near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[14.8,0.55,8.530000000000001],[14.8,0.55,8.77],0.45]], slot: 'trim', near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[9.6,0.82,10.23],[9.6,0.82,10.469999999999999],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[11.3,0.82,10.23],[11.3,0.82,10.469999999999999],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[13,0.82,10.23],[13,0.82,10.469999999999999],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[14.8,0.55,10.23],[14.8,0.55,10.469999999999999],0.45]],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [4,1,9.5], size: [4.8,2,2.6], color: '222326', deg: 0 },
    { t: 'box', at: [4,0.4,9.5], size: [4.6,0.6,1.8], color: '303134', deg: 0 },
    { t: 'box', at: [-9,0.02,-10.22], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'box', at: [-9,0.02,-8.78], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'rods', color: '222326', lines: [[[-9.4,2.35,-9.5],[-4.2,2.35,-9.5],1.05]], slot: 'trim' },
    { t: 'rods', color: '9a9c9e', lines: [[[-4.25,2.35,-9.5],[-3.55,2.35,-9.5],1.1]], slot: 'trim' },
    { t: 'rods', color: '222326', lines: [[[-4.7,3.2,-9.5],[-4.7,4.7,-9.5],0.34]], slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [-8,-9.5],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    {
      t: 'turned',
      at: [-6.4,-9.5],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    { t: 'box', at: [-10.7,1.5,-9.5], size: [2.6,2.7,2.7], color: '222326', deg: 0, near: 1 },
    { t: 'box', at: [-10.7,4.2,-9.5], size: [3,0.2,2.9], color: '34363a', deg: 0, near: 1 },
    { t: 'box', at: [-11.3,3,-10.879999999999999], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-10.2,3,-10.879999999999999], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-11.3,3,-8.120000000000001], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-10.2,3,-8.120000000000001], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-7.4,1,-9.5], size: [8.8,0.35,2], color: '2c2d30', deg: 0 },
    { t: 'box', at: [-2.9000000000000004,0.35,-9.5], size: [0.9,0.7,2.4], color: '222326', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-9.4,0.82,-10.469999999999999],[-9.4,0.82,-10.23],0.72]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-7.7,0.82,-10.469999999999999],[-7.7,0.82,-10.23],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[-6,0.82,-10.469999999999999],[-6,0.82,-10.23],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-4.2,0.55,-10.469999999999999],[-4.2,0.55,-10.23],0.45]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-9.4,0.82,-8.77],[-9.4,0.82,-8.530000000000001],0.72]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-7.7,0.82,-8.77],[-7.7,0.82,-8.530000000000001],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[-6,0.82,-8.77],[-6,0.82,-8.530000000000001],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-4.2,0.55,-8.77],[-4.2,0.55,-8.530000000000001],0.45]],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-15,1,-9.5], size: [4.8,2,2.6], color: '222326', deg: 0 },
    { t: 'box', at: [-15,0.4,-9.5], size: [4.6,0.6,1.8], color: '303134', deg: 0 },
    { t: 'box', at: [-11,0.02,8.78], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'box', at: [-11,0.02,10.22], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'rods', color: '222326', lines: [[[-11.4,2.35,9.5],[-6.2,2.35,9.5],1.05]], slot: 'trim' },
    { t: 'rods', color: '9a9c9e', lines: [[[-6.25,2.35,9.5],[-5.55,2.35,9.5],1.1]], slot: 'trim' },
    { t: 'rods', color: '222326', lines: [[[-6.7,3.2,9.5],[-6.7,4.7,9.5],0.34]], slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [-10,9.5],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    {
      t: 'turned',
      at: [-8.4,9.5],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    { t: 'box', at: [-12.7,1.5,9.5], size: [2.6,2.7,2.7], color: '222326', deg: 0, near: 1 },
    { t: 'box', at: [-12.7,4.2,9.5], size: [3,0.2,2.9], color: '34363a', deg: 0, near: 1 },
    { t: 'box', at: [-13.3,3,8.120000000000001], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-12.2,3,8.120000000000001], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-13.3,3,10.879999999999999], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-12.2,3,10.879999999999999], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [-9.4,1,9.5], size: [8.8,0.35,2], color: '2c2d30', deg: 0 },
    { t: 'box', at: [-4.9,0.35,9.5], size: [0.9,0.7,2.4], color: '222326', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-11.4,0.82,8.530000000000001],[-11.4,0.82,8.77],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[-9.7,0.82,8.530000000000001],[-9.7,0.82,8.77],0.72]], slot: 'trim', near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[-8,0.82,8.530000000000001],[-8,0.82,8.77],0.72]], slot: 'trim', near: 1 },
    { t: 'rods', color: '3a3b3f', lines: [[[-6.2,0.55,8.530000000000001],[-6.2,0.55,8.77],0.45]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-11.4,0.82,10.23],[-11.4,0.82,10.469999999999999],0.72]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-9.7,0.82,10.23],[-9.7,0.82,10.469999999999999],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[-8,0.82,10.23],[-8,0.82,10.469999999999999],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[-6.2,0.55,10.23],[-6.2,0.55,10.469999999999999],0.45]],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [-17,1,9.5], size: [4.8,2,2.6], color: '222326', deg: 0 },
    { t: 'box', at: [-17,0.4,9.5], size: [4.6,0.6,1.8], color: '303134', deg: 0 },
    { t: 'box', at: [13,0.02,20.28], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'box', at: [13,0.02,21.72], size: [17,0.16,0.12], color: '6a5040', deg: 0 },
    { t: 'rods', color: '222326', lines: [[[12.6,2.35,21],[17.8,2.35,21],1.05]], slot: 'trim' },
    { t: 'rods', color: '9a9c9e', lines: [[[17.75,2.35,21],[18.45,2.35,21],1.1]], slot: 'trim' },
    { t: 'rods', color: '222326', lines: [[[17.3,3.2,21],[17.3,4.7,21],0.34]], slot: 'trim', near: 1 },
    {
      t: 'turned',
      at: [14,21],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    {
      t: 'turned',
      at: [15.6,21],
      n: 10,
      color: '222326',
      slot: 'trim',
      layers: [[3.2,0.5],[3.9,0.45],[4.15,0.1]],
      near: 1
    },
    { t: 'box', at: [11.3,1.5,21], size: [2.6,2.7,2.7], color: '222326', deg: 0, near: 1 },
    { t: 'box', at: [11.3,4.2,21], size: [3,0.2,2.9], color: '34363a', deg: 0, near: 1 },
    { t: 'box', at: [10.7,3,19.62], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [11.8,3,19.62], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [10.7,3,22.38], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [11.8,3,22.38], size: [0.75,0.8,0.06], color: '8a9498', deg: 0, near: 2 },
    { t: 'box', at: [14.6,1,21], size: [8.8,0.35,2], color: '2c2d30', deg: 0 },
    { t: 'box', at: [19.1,0.35,21], size: [0.9,0.7,2.4], color: '222326', deg: 0, near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[12.6,0.82,20.029999999999998],[12.6,0.82,20.27],0.72]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[14.3,0.82,20.029999999999998],[14.3,0.82,20.27],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[16,0.82,20.029999999999998],[16,0.82,20.27],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[17.8,0.55,20.029999999999998],[17.8,0.55,20.27],0.45]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[12.6,0.82,21.73],[12.6,0.82,21.970000000000002],0.72]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[14.3,0.82,21.73],[14.3,0.82,21.970000000000002],0.72]],
      slot: 'trim',
      near: 1
    },
    { t: 'rods', color: '3a3b3f', lines: [[[16,0.82,21.73],[16,0.82,21.970000000000002],0.72]], slot: 'trim', near: 1 },
    {
      t: 'rods',
      color: '3a3b3f',
      lines: [[[17.8,0.55,21.73],[17.8,0.55,21.970000000000002],0.45]],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [7,1,21], size: [4.8,2,2.6], color: '222326', deg: 0 },
    { t: 'box', at: [7,0.4,21], size: [4.6,0.6,1.8], color: '303134', deg: 0 },
    { t: 'box', at: [-8,0.9,0], size: [12,2.4,2.7], color: '7a3a30', deg: 0 },
    { t: 'box', at: [-8,3.3,0], size: [12.3,0.25,2.9], color: '4a2a26', deg: 0 },
    { t: 'box', at: [8,0.9,0], size: [11,2.2,2.7], color: 'b08a3a', deg: 0 },
    { t: 'box', at: [8,3.1,0], size: [11.3,0.25,2.9], color: '4a4640', deg: 0 }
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
