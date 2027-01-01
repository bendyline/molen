// St. Michael's Anglican Church (Charleston, South Carolina): St. Michael’s Church in Charleston: a white church with a giant four-column portico and pediment over the pavement, and behind it the tall white steeple of a square tower with clock faces, diminishing arcaded octagons and a slender spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_michael_s_anglican_church_charleston_south_carolina',
  title: 'St. Michael\'s Anglican Church (Charleston, South Carolina)',
  anchor: [-79.9307396,32.7763196],
  heading: 82,
  description: 'St. Michael’s Church in Charleston: a white church with a giant four-column portico and pediment over the pavement, and behind it the tall white steeple of a square tower with clock faces, diminishing arcaded octagons and a slender spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dedbd2', roof: '5c5a58', trim: 'ece9e1', base: 'a8a49a', glass: '3a4048', door: '3e3a34' },
  mat: { wall: 'stucco', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.6,-1,18.8,34,0] },
      h: 12,
      floors: [5.4,6.6],
      face: {
        style: 'arched',
        bay: 4.1,
        w: 1.5,
        h: 0.64,
        sillAt: 0.18,
        frame: 'd6d3ca',
        surround: 'arch',
        rows: { "0": { style: 'georgian', bay: 4.1, w: 1.4, h: 0.6, frame: 'd6d3ca' } }
      },
      faces: { "0": 'blank' },
      base: { h: 0.9, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [1,-19,9.7,3.4,0] },
      y: 0.02,
      h: 11,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.5, h: 0.6, sillAt: 0.25, frame: 'd6d3ca' },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    },
    {
      of: { rect: [0,11.6,8.2,8.2,0] },
      y: 0.04,
      h: 24,
      floors: [11,7,6],
      face: { style: 'arched', bay: 9, w: 1.6, h: 0.62, sillAt: 0.2, frame: 'ece9e1', rows: { "0": 'blank', "2": 'blank' } },
      base: false,
      courses: [2],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,11.6,3.75,8,22.5] },
      y: 24,
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 3.15, w: 1.575, h: 0.62, sillAt: 0.16, edge: 0.15, frame: 'ece9e1', glass: '2a2a28' },
      base: false,
      cornice: 'classical',
      corniceScale: 0.55,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,11.6,2.9,8,22.5] },
      y: 31.4,
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.5039999999999996,
        w: 1.218,
        h: 0.62,
        sillAt: 0.16,
        edge: 0.15,
        frame: 'ece9e1',
        glass: '2a2a28'
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.55,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,11.6,2.15,8,22.5] },
      y: 37.8,
      h: 5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.934,
        w: 0.9029999999999999,
        h: 0.62,
        sillAt: 0.16,
        edge: 0.15,
        frame: 'ece9e1',
        glass: '2a2a28'
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.55,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, w: 15, depth: 4.8, h: 10.2, n: 4, r: 0.62, order: 'doric', ped: 3.2 },
    { t: 'door', mass: 0, edge: 0, u: 0.28, w: 1.7, h: 3.6, head: 'flat', hood: 'pediment' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 1.7, h: 3.6, head: 'round', hood: true },
    { t: 'door', mass: 0, edge: 0, u: 0.72, w: 1.7, h: 3.6, head: 'flat', hood: 'pediment' },
    { t: 'window', mass: 0, edge: 0, u: 0.28, y: 6.6, w: 1.4, h: 3, head: 'round', frame: 'd6d3ca' },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 6.6, w: 1.4, h: 3, head: 'round', frame: 'd6d3ca' },
    { t: 'window', mass: 0, edge: 0, u: 0.72, y: 6.6, w: 1.4, h: 3, head: 'round', frame: 'd6d3ca' },
    { t: 'clock', at: [0,15.78], deg: 0, y: 20.8, r: 1.45 },
    { t: 'clock', at: [4.18,11.6], deg: -90, y: 20.8, r: 1.45 },
    { t: 'clock', at: [0,7.42], deg: 180, y: 20.8, r: 1.45 },
    { t: 'clock', at: [-4.18,11.6], deg: 90, y: 20.8, r: 1.45 },
    { t: 'prism', of: { circle: [0,11.6,1.75,8,22.5] }, y: 42.8, h: 12, inset: 1.5, color: 'dedbd2' },
    { t: 'turned', at: [0,11.6], layers: [[54.4,0.14],[55.2,0.4],[55.7,0.1],[57.2,0.05]], color: 'b89a4a', n: 8 },
    {
      t: 'turned',
      at: [1.4924653862238502,15.203130176794017],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [3.6031301767940183,13.09246538622385],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [3.6031301767940183,10.10753461377615],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [1.4924653862238506,7.996869823205982],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-1.4924653862238497,7.996869823205981],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-3.6031301767940174,10.107534613776147],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-3.603130176794018,13.09246538622385],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-1.4924653862238524,15.203130176794017],
      layers: [[24,0.2],[24.5,0.16],[25.3,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [1.1480502970952693,14.37163859753386],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [2.77163859753386,12.748050297095268],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [2.77163859753386,10.45194970290473],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [1.1480502970952697,8.82836140246614],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-1.148050297095269,8.82836140246614],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.7716385975338595,10.451949702904729],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.77163859753386,12.74805029709527],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-1.148050297095271,14.37163859753386],
      layers: [[31.4,0.2],[31.9,0.16],[32.699999999999996,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [0.8419035512031976,13.63253497152483],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [2.032534971524831,12.441903551203197],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [2.032534971524831,10.758096448796802],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [0.8419035512031978,9.56746502847517],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.8419035512031974,9.56746502847517],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.0325349715248304,10.7580964487968],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-2.032534971524831,12.441903551203197],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
      near: 2
    },
    {
      t: 'turned',
      at: [-0.8419035512031989,13.63253497152483],
      layers: [[37.8,0.2],[38.3,0.16],[39.099999999999994,0.03]],
      color: 'ece9e1',
      n: 4,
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
