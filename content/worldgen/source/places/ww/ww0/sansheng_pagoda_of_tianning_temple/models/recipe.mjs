// Sansheng Pagoda of Tianning Temple: Square brick pagoda of 1171: a tall stone base storey with a red painted course, then thirteen corbelled eaves drawing in along a curve to a small finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sansheng_pagoda_of_tianning_temple',
  title: 'Sansheng Pagoda of Tianning Temple',
  anchor: [112.94489016,35.08710322],
  heading: -85.23635831,
  description: 'Square brick pagoda of 1171: a tall stone base storey with a red painted course, then thirteen corbelled eaves drawing in along a curve to a small finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.44,-6.35],[-5.89,6.11],[6.35,5.82],[5.57,-6.36]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'a88f6a', trim: '8c7c62', roof: '6a5a44', base: '8a7e68', glass: '1c1612', door: '6e2c22' },
  mat: { wall: 'brick', trim: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.5,
      floors: 1,
      color: '958770',
      face: 'blank',
      base: { h: 0.5, color: '8a7e68' },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [0,6.5,0], size: [11.3,0.35,11.3], color: '93794f', near: 1 },
    { t: 'box', at: [0,6.85,0], size: [10.6,0.3,10.6], color: '6a5a44' },
    { t: 'box', at: [0,7.15,0], size: [9.6,0.3,9.6], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,7.45,0], size: [8.9,0.25,8.9], color: '93794f', near: 1 },
    { t: 'box', at: [0,7.7,0], size: [7.9,0.25,7.9], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,7.9,0], size: [7.1,2.600000000000001,7.1], color: 'a88f6a' },
    {
      t: 'box',
      at: [0,10.450000000000001,0],
      size: [7.579999999999999,0.2125,7.579999999999999],
      color: '93794f',
      near: 1
    },
    {
      t: 'box',
      at: [0,10.662500000000001,0],
      size: [8.091999999999999,0.2125,8.091999999999999],
      color: 'a88f6a',
      near: 1
    },
    {
      t: 'box',
      at: [0,10.875000000000002,0],
      size: [8.475999999999999,0.2125,8.475999999999999],
      color: '93794f',
      near: 1
    },
    { t: 'box', at: [0,11.0875,0], size: [8.7,0.2125,8.7], color: '6a5a44' },
    { t: 'box', at: [0,11.3,0], size: [8.149999999999999,0.16,8.149999999999999], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,11.46,0], size: [7.549999999999999,0.16,7.549999999999999], color: '7d6a4e', near: 1 },
    { t: 'box', near: 1, at: [-3.55,9.025,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', near: 1, at: [3.55,9.025,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', at: [0,11.55,0], size: [6.9,1.649999999999999,6.9], color: 'a88f6a' },
    { t: 'box', at: [0,13.15,0], size: [7.38,0.2125,7.38], color: '93794f', near: 1 },
    { t: 'box', at: [0,13.3625,0], size: [7.892,0.2125,7.892], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,13.575000000000001,0], size: [8.276,0.2125,8.276], color: '93794f', near: 1 },
    { t: 'box', at: [0,13.7875,0], size: [8.5,0.2125,8.5], color: '6a5a44' },
    { t: 'box', at: [0,14,0], size: [7.95,0.16,7.95], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,14.16,0], size: [7.35,0.16,7.35], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,14.25,0], size: [6.9,1.5500000000000012,6.9], color: 'a88f6a' },
    {
      t: 'box',
      at: [0,15.750000000000002,0],
      size: [7.305000000000001,0.2125,7.305000000000001],
      color: '93794f',
      near: 1
    },
    { t: 'box', at: [0,15.962500000000002,0], size: [7.737,0.2125,7.737], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,16.175,0], size: [8.061,0.2125,8.061], color: '93794f', near: 1 },
    { t: 'box', at: [0,16.387500000000003,0], size: [8.25,0.2125,8.25], color: '6a5a44' },
    { t: 'box', at: [0,16.6,0], size: [7.7,0.16,7.7], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,16.76,0], size: [7.1,0.16,7.1], color: '7d6a4e', near: 1 },
    { t: 'box', near: 1, at: [-3.45,14.675,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', near: 1, at: [3.45,14.675,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', at: [0,16.85,0], size: [6.6,0.9599999999999994,6.6], color: 'a88f6a' },
    { t: 'box', at: [0,17.76,0], size: [7.005,0.21,7.005], color: '93794f', near: 1 },
    { t: 'box', at: [0,17.970000000000002,0], size: [7.437,0.21,7.437], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,18.180000000000003,0], size: [7.761,0.21,7.761], color: '93794f', near: 1 },
    { t: 'box', at: [0,18.39,0], size: [7.95,0.21,7.95], color: '6a5a44' },
    { t: 'box', at: [0,18.6,0], size: [7.4,0.16,7.4], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,18.76,0], size: [6.800000000000001,0.16,6.800000000000001], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,18.85,0], size: [6.25,0.9019999999999996,6.25], color: 'a88f6a' },
    { t: 'box', at: [0,19.702,0], size: [6.655,0.19949999999999984,6.655], color: '93794f', near: 1 },
    { t: 'box', at: [0,19.901500000000002,0], size: [7.087,0.19949999999999984,7.087], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,20.101000000000003,0], size: [7.411,0.19949999999999984,7.411], color: '93794f', near: 1 },
    { t: 'box', at: [0,20.3005,0], size: [7.6,0.19949999999999984,7.6], color: '6a5a44' },
    { t: 'box', at: [0,20.5,0], size: [7.05,0.16,7.05], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,20.66,0], size: [6.449999999999999,0.16,6.449999999999999], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,20.75,0], size: [5.85,0.8439999999999998,5.85], color: 'a88f6a' },
    { t: 'box', at: [0,21.544,0], size: [6.255,0.18900000000000006,6.255], color: '93794f', near: 1 },
    { t: 'box', at: [0,21.733,0], size: [6.687,0.18900000000000006,6.687], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,21.922,0], size: [7.011,0.18900000000000006,7.011], color: '93794f', near: 1 },
    { t: 'box', at: [0,22.111,0], size: [7.2,0.18900000000000006,7.2], color: '6a5a44' },
    { t: 'box', at: [0,22.3,0], size: [6.65,0.16,6.65], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,22.46,0], size: [6.050000000000001,0.16,6.050000000000001], color: '7d6a4e', near: 1 },
    { t: 'box', near: 1, at: [-2.925,20.822,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', near: 1, at: [2.925,20.822,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', at: [0,22.55,0], size: [5.449999999999999,0.6119999999999969,5.449999999999999], color: 'a88f6a' },
    {
      t: 'box',
      at: [0,23.112,0],
      size: [5.8549999999999995,0.14699999999999985,5.8549999999999995],
      color: '93794f',
      near: 1
    },
    { t: 'box', at: [0,23.258999999999997,0], size: [6.287,0.14699999999999985,6.287], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,23.406,0], size: [6.611,0.14699999999999985,6.611], color: '93794f', near: 1 },
    { t: 'box', at: [0,23.552999999999997,0], size: [6.8,0.14699999999999985,6.8], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,23.7,0], size: [6.25,0.16,6.25], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,23.86,0], size: [5.65,0.16,5.65], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,23.95,0], size: [5.050000000000001,0.5540000000000006,5.050000000000001], color: 'a88f6a' },
    {
      t: 'box',
      at: [0,24.454,0],
      size: [5.455000000000001,0.13650000000000007,5.455000000000001],
      color: '93794f',
      near: 1
    },
    {
      t: 'box',
      at: [0,24.590500000000002,0],
      size: [5.8870000000000005,0.13650000000000007,5.8870000000000005],
      color: 'a88f6a',
      near: 1
    },
    { t: 'box', at: [0,24.727,0], size: [6.211,0.13650000000000007,6.211], color: '93794f', near: 1 },
    { t: 'box', at: [0,24.863500000000002,0], size: [6.4,0.13650000000000007,6.4], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,25,0], size: [5.8500000000000005,0.16,5.8500000000000005], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,25.16,0], size: [5.25,0.16,5.25], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,25.25,0], size: [4.65,0.43800000000000094,4.65], color: 'a88f6a', near: 1 },
    {
      t: 'box',
      at: [0,25.638,0],
      size: [5.055000000000001,0.11550000000000014,5.055000000000001],
      color: '93794f',
      near: 1
    },
    { t: 'box', at: [0,25.753500000000003,0], size: [5.487,0.11550000000000014,5.487], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,25.869000000000003,0], size: [5.811,0.11550000000000014,5.811], color: '93794f', near: 1 },
    { t: 'box', at: [0,25.9845,0], size: [6,0.11550000000000014,6], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,26.1,0], size: [5.45,0.16,5.45], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,26.26,0], size: [4.85,0.16,4.85], color: '7d6a4e', near: 1 },
    { t: 'box', near: 1, at: [-2.325,25.119,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    { t: 'box', near: 1, at: [2.325,25.119,0], size: [0.12,0.7,0.45], slot: 'glass', color: '1c1612', bars: false },
    {
      t: 'box',
      at: [0,26.35,0],
      size: [4.199999999999999,0.37999999999999756,4.199999999999999],
      color: 'a88f6a',
      near: 1
    },
    { t: 'box', at: [0,26.68,0], size: [4.6049999999999995,0.105,4.6049999999999995], color: '93794f', near: 1 },
    { t: 'box', at: [0,26.785,0], size: [5.037,0.105,5.037], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,26.89,0], size: [5.361,0.105,5.361], color: '93794f', near: 1 },
    { t: 'box', at: [0,26.995,0], size: [5.55,0.105,5.55], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,27.1,0], size: [5,0.16,5], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,27.26,0], size: [4.4,0.16,4.4], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,27.35,0], size: [3.65,0.37999999999999756,3.65], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,27.68,0], size: [4.055,0.105,4.055], color: '93794f', near: 1 },
    { t: 'box', at: [0,27.785,0], size: [4.487,0.105,4.487], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,27.89,0], size: [4.811,0.105,4.811], color: '93794f', near: 1 },
    { t: 'box', at: [0,27.995,0], size: [5,0.105,5], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,28.1,0], size: [4.45,0.16,4.45], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,28.26,0], size: [3.85,0.16,3.85], color: '7d6a4e', near: 1 },
    {
      t: 'box',
      at: [0,28.35,0],
      size: [2.9999999999999996,0.37999999999999756,2.9999999999999996],
      color: 'a88f6a',
      near: 1
    },
    { t: 'box', at: [0,28.68,0], size: [3.4049999999999994,0.105,3.4049999999999994], color: '93794f', near: 1 },
    { t: 'box', at: [0,28.785,0], size: [3.8369999999999997,0.105,3.8369999999999997], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,28.89,0], size: [4.161,0.105,4.161], color: '93794f', near: 1 },
    { t: 'box', at: [0,28.995,0], size: [4.35,0.105,4.35], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,29.1,0], size: [3.8,0.16,3.8], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,29.26,0], size: [3.1999999999999997,0.16,3.1999999999999997], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,29.35,0], size: [2.35,0.2639999999999979,2.35], color: 'a88f6a', near: 1 },
    { t: 'box', at: [0,29.564,0], size: [2.755,0.0839999999999997,2.755], color: '93794f', near: 1 },
    {
      t: 'box',
      at: [0,29.648,0],
      size: [3.1870000000000003,0.0839999999999997,3.1870000000000003],
      color: 'a88f6a',
      near: 1
    },
    { t: 'box', at: [0,29.732,0], size: [3.511,0.0839999999999997,3.511], color: '93794f', near: 1 },
    { t: 'box', at: [0,29.816,0], size: [3.7,0.0839999999999997,3.7], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,29.9,0], size: [3.1500000000000004,0.16,3.1500000000000004], color: '6a5a44', near: 1 },
    { t: 'box', at: [0,30.06,0], size: [2.5500000000000003,0.16,2.5500000000000003], color: '7d6a4e', near: 1 },
    { t: 'box', at: [0,30.099999999999998,0], size: [2.6,0.45,2.6], color: '6a5a44' },
    {
      t: 'turned',
      at: [0,0],
      layers: [[30.5,0.95],[30.8,1.05],[31,0.6],[31.25,0.8],[31.8,0.45],[32.2,0.6],[32.7,0.12]],
      n: 10,
      deg: 0,
      color: '3c352e',
      near: 1
    },
    { t: 'turned', at: [0,0], layers: [[30.6,1.12],[30.9,1.12]], n: 10, deg: 0, color: 'd8d2c0', near: 1 },
    { t: 'bands', mass: 0, ys: [2.2], h: 0.22, out: 0.08, color: 'a03a30' },
    { t: 'bands', mass: 0, ys: [5.7], h: 0.3, out: 0.3, color: '8c7c62' },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.1, head: 'round', surround: 'arch', color: '6e2c22' },
    { t: 'relief', near: 2, mass: 0, edge: 0, w: 1.9, h: 0.9, y: 3.4, d: 0.1, color: '8a8272' }
  ],
  bury: 1.7
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
