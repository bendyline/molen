// National Waterways Museum: The National Waterways Museum at Ellesmere Port: the brick engine house by the basin with its arched windows, square tower and tall banded chimney, and behind it the long warehouse with three gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_waterways_museum',
  title: 'National Waterways Museum',
  anchor: [-2.8928737,53.2879457],
  heading: -0.635332,
  description: 'The National Waterways Museum at Ellesmere Port: the brick engine house by the basin with its arched windows, square tower and tall banded chimney, and behind it the long warehouse with three gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[0.96,8.38],[0.93,4.42],[8.31,4.52],[8.35,-8.37],[-3,-8.43],[-3.09,-2.82],[-8.44,-2.87],[-8.35,8.38]] },
    { ring: [[-7.96,-12.75],[-58.28,-15.13],[-59.49,19.02],[-58.19,22.28],[-9.08,23.33]] }
  ],
  parts: []
};

const design = {
  front: 1,
  tone: { wall: '80523f', wall2: '986350', trim: 'd9d5cb', roof: '6f6963', base: '6d4a3f', glass: '56636a', door: '3b3836' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    { of: 'plan', h: 0.6, hidden: true },
    { of: 'plan:1', h: 0.6, hidden: true },
    {
      of: { rect: [2.68,-1.95,11.35,12.9] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          n: 4,
          w: 2.1,
          h: 2.1,
          sillAt: 0.24,
          head: 'round',
          lights: [4,3],
          frame: 'e4e2da',
          surround: 'flat',
          trim: '80523f',
          skip: [3]
        },
        "3": 'blank'
      },
      color: '80523f',
      base: { h: 0.5, out: 0.1, color: '6d4a3f' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.3, gables: [0,2], maxGable: 20, verge: 'board', color: '6f6963' }
    },
    {
      of: { rect: [-3.72,2.76,9.28,11.24] },
      h: 5.2,
      floors: 1,
      face: {
        style: 'arched',
        n: 2,
        w: 2.1,
        h: 2.1,
        sillAt: 0.24,
        head: 'round',
        lights: [4,3],
        frame: 'e4e2da',
        surround: 'flat',
        trim: '80523f'
      },
      faces: {
        "0": {
          style: 'arched',
          n: 2,
          w: 2.1,
          h: 2.1,
          sillAt: 0.24,
          head: 'round',
          lights: [4,3],
          frame: 'e4e2da',
          surround: 'flat',
          trim: '80523f'
        },
        "2": 'blank'
      },
      color: '74493b',
      base: { h: 0.5, out: 0.1, color: '6d4a3f' },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 30, over: 0.3, gables: [0,2], maxGable: 20, verge: 'board', color: '6f6963' }
    },
    {
      of: { rect: [-5.4,-0.1,4.6,4.6] },
      h: 9.4,
      floors: [5,2.9,1.5],
      face: { style: 'slits', n: 2, w: 0.5, h: 0.5, rows: { "0": 'blank', "1": 'blank' } },
      color: '74493b',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.75, color: '7b766e' }
    },
    {
      of: { ring: [[-58.28,-15.13],[-7.96,-12.75],[-8.333,-0.723],[-58.387,-2.653]] },
      h: 6.2,
      floors: [3.3,2.9],
      face: { style: 'arched', bay: 3.6, w: 1.25, h: 0.42, sillAt: 0.3, head: 'segment', frame: 'd9d5cb', surround: 'none' },
      color: '986350',
      base: { h: 0.4, out: 0.08, color: '6d4a3f' },
      cornice: 'none',
      roof: { type: 'gable', dir: 2, pitch: 29, over: 0.35, gables: [1,3], maxGable: 20, verge: 'board', color: '625e59' }
    },
    {
      of: { ring: [[-58.387,-2.653],[-8.333,-0.723],[-8.707,11.303],[-58.493,9.823]] },
      h: 6.2,
      floors: [3.3,2.9],
      face: { style: 'arched', bay: 3.6, w: 1.25, h: 0.42, sillAt: 0.3, head: 'segment', frame: 'd9d5cb', surround: 'none' },
      color: '986350',
      base: { h: 0.4, out: 0.08, color: '6d4a3f' },
      cornice: 'none',
      roof: { type: 'gable', dir: 2, pitch: 29, over: 0.35, gables: [1,3], maxGable: 20, verge: 'board', color: '625e59' }
    },
    {
      of: { ring: [[-58.493,9.823],[-8.707,11.303],[-9.08,23.33],[-58.6,22.3]] },
      h: 6.2,
      floors: [3.3,2.9],
      face: { style: 'arched', bay: 3.6, w: 1.25, h: 0.42, sillAt: 0.3, head: 'segment', frame: 'd9d5cb', surround: 'none' },
      color: '986350',
      base: { h: 0.4, out: 0.08, color: '6d4a3f' },
      cornice: 'none',
      roof: { type: 'gable', dir: 2, pitch: 29, over: 0.35, gables: [1,3], maxGable: 20, verge: 'board', color: '625e59' }
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 2, y: 1.5, w: 4.2, h: 2.1, head: 'flat', lights: [8,3], frame: 'cfcac0' },
    { t: 'door', mass: 2, edge: 1, x: 11.4, w: 1.3, h: 2.2, color: '3b3836' },
    { t: 'finial', at: [-5.4,-0.1], y: 10.9, h: 0.8, kind: 'ball', color: '3b3836' },
    { t: 'box', at: [4.6,7.2,-4.5], size: [1.6,0.9,2.6], color: '6f6963', deg: 180, near: 1 },
    { t: 'box', at: [0.4,0,12.4], size: [3,1.5,3], color: '80523f', deg: 0, slot: 'wall' },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[1.4,1.24],[15.2,0.7],[15.5,0.98],[16.2,1.1],[16.9,1.1],[17,0.92],[17.8,0.9],[17.85,0.55]],
      color: '986350',
      slot: 'wall',
      n: 8
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[3.4,1.1244],[3.42,1.1944000000000001],[3.6,1.1944000000000001],[3.62,1.1044]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[5,1.07],[5.02,1.1400000000000001],[5.2,1.1400000000000001],[5.22,1.05]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[6.5,1.019],[6.52,1.089],[6.7,1.089],[6.72,0.9989999999999999]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[7.9,0.9714],[7.92,1.0414],[8.1,1.0414],[8.120000000000001,0.9514]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[9.2,0.9272],[9.219999999999999,0.9972],[9.399999999999999,0.9972],[9.42,0.9072]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[10.5,0.883],[10.52,0.953],[10.7,0.953],[10.72,0.863]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[11.7,0.8422000000000001],[11.719999999999999,0.9122],[11.899999999999999,0.9122],[11.92,0.8222]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[12.9,0.8013999999999999],[12.92,0.8713999999999998],[13.1,0.8713999999999998],[13.120000000000001,0.7813999999999999]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [0.4,12.4],
      layers: [[14,0.764],[14.02,0.834],[14.2,0.834],[14.22,0.744]],
      color: '3b3836',
      n: 8,
      near: 1
    },
    { t: 'turned', at: [0.4,12.4], layers: [[15.5,1.02],[15.52,1.16],[16.95,1.16],[17,0.9]], color: '4a3a35', n: 8 },
    { t: 'rose', mass: 5, edge: 1, y: 7.3, r: 0.62, petals: 4, near: 1 },
    { t: 'rose', mass: 5, edge: 3, y: 7.3, r: 0.62, petals: 4, near: 1 },
    { t: 'rose', mass: 6, edge: 1, y: 7.3, r: 0.62, petals: 4, near: 1 },
    { t: 'rose', mass: 6, edge: 3, y: 7.3, r: 0.62, petals: 4, near: 1 },
    { t: 'rose', mass: 7, edge: 1, y: 7.3, r: 0.62, petals: 4, near: 1 },
    { t: 'rose', mass: 7, edge: 3, y: 7.3, r: 0.62, petals: 4, near: 1 },
    { t: 'box', at: [-33.101,0.1,-14.34], size: [40,2.7,0.2], color: '2f2c2a', deg: 182.7, slot: 'door' },
    {
      t: 'boxes',
      color: 'e6e4dc',
      at: [[-13.113,0,-13.617,0.26,3,0.26,182.7],[-17.109,0,-13.806,0.26,3,0.26,182.7],[-21.104,0,-13.994,0.26,3,0.26,182.7],[-25.1,0,-14.182,0.26,3,0.26,182.7],[-29.095,0,-14.371,0.26,3,0.26,182.7],[-33.091,0,-14.559,0.26,3,0.26,182.7],[-37.086,0,-14.748,0.26,3,0.26,182.7],[-41.082,0,-14.936,0.26,3,0.26,182.7],[-45.077,0,-15.125,0.26,3,0.26,182.7],[-49.073,0,-15.313,0.26,3,0.26,182.7],[-53.069,0,-15.501,0.26,3,0.26,182.7]],
      near: 1
    },
    { t: 'boxes', color: 'e6e4dc', at: [[-33.092,2.85,-14.539,40.4,0.3,0.34,182.7]], near: 1 }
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
