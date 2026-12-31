// Sacred Heart Cultural Center: Sacred Heart Cultural Center in Augusta, a former church of red brick: two round front towers with tall silver spires, a gabled front above a white stone porch of three deep arches, transepts with rose windows and a silver dome over the back.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sacred_heart_cultural_center',
  title: 'Sacred Heart Cultural Center',
  anchor: [-81.9765244,33.4772402],
  heading: 20,
  description: 'Sacred Heart Cultural Center in Augusta, a former church of red brick: two round front towers with tall silver spires, a gabled front above a white stone porch of three deep arches, transepts with rose windows and a silver dome over the back.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9d5541', trim: 'e6e0d0', roof: '5d636b', base: '8d877e', glass: '34404e', door: '8e3a2a', metal: 'b9bfc2' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-5,19.4,37,0] },
      h: 11.5,
      floors: [6,5.5],
      face: { style: 'arched', bay: 3.2, w: 1.3, h: 0.66, sillAt: 0.2, trim: 'e6e0d0', frame: 'd8d2c2' },
      base: { h: 1.8, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 16 }
    },
    {
      of: { rect: [0,-6,12.6,39,0] },
      y: 0.02,
      h: 17,
      floors: [11.5,5.5],
      face: { style: 'arched', bay: 3.2, w: 1.3, h: 0.66, sillAt: 0.2, trim: 'e6e0d0', frame: 'd8d2c2', rows: { "0": 'blank' } },
      base: false,
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [0,13.6,15.4,8,0] },
      y: 0.04,
      h: 18.4,
      floors: [7,6.4,5],
      face: 'blank',
      faces: {
        "0": {
          style: 'arched',
          bay: 3.6,
          w: 1.3,
          h: 0.66,
          sillAt: 0.2,
          trim: 'e6e0d0',
          frame: 'd8d2c2',
          n: 3,
          rows: { "0": 'blank', "1": { w: 2, h: 0.78 } }
        }
      },
      base: { h: 1.8, out: 0.2 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped', gables: [0,2] }
    },
    {
      of: { rect: [0,-13.2,26.2,13,0] },
      y: 0.06,
      h: 16,
      floors: [6.5,9.5],
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.3,
        h: 0.66,
        sillAt: 0.2,
        trim: 'e6e0d0',
        frame: 'd8d2c2',
        rows: { "1": { w: 1.4, h: 0.45 } }
      },
      faces: { "0": { style: 'arched', bay: 3.2, w: 1.3, h: 0.66, sillAt: 0.2, trim: 'e6e0d0', frame: 'd8d2c2' } },
      base: { h: 1.8, out: 0.2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [0,-32,21,25,0] },
      y: 0.08,
      h: 12,
      floors: [4,4,4],
      face: { style: 'arched', bay: 3.1, w: 1.3, h: 0.66, trim: 'e6e0d0' },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.5 }
    },
    {
      of: { rect: [0,19,17,3.2,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      color: 'ded8c8',
      slot: 'trim',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-9.9,15.4],
      r: 3.2,
      n: 8,
      h: 24,
      y: 0.02,
      stages: [1.3,1,1,0.9],
      shrink: 0.95,
      belfry: { n: 1, w: 1, h: 0.62, head: 'round' },
      quoins: false,
      top: 'spire',
      topH: 10,
      topColor: 'b9bfc2',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [9.9,15.4],
      r: 3.2,
      n: 8,
      h: 24,
      y: 0.02,
      stages: [1.3,1,1,0.9],
      shrink: 0.95,
      belfry: { n: 1, w: 1, h: 0.62, head: 'round' },
      quoins: false,
      top: 'spire',
      topH: 10,
      topColor: 'b9bfc2',
      finial: 'cross'
    },
    {
      t: 'door',
      mass: 5,
      edge: 0,
      u: 0.5,
      w: 2.6,
      h: 4.2,
      head: 'round',
      hood: true,
      color: '8e3a2a',
      surround: 'f2ede0'
    },
    {
      t: 'door',
      mass: 5,
      edge: 0,
      u: 0.19,
      w: 2.2,
      h: 3.8,
      head: 'round',
      hood: true,
      color: '8e3a2a',
      surround: 'f2ede0'
    },
    {
      t: 'door',
      mass: 5,
      edge: 0,
      u: 0.81,
      w: 2.2,
      h: 3.8,
      head: 'round',
      hood: true,
      color: '8e3a2a',
      surround: 'f2ede0'
    },
    { t: 'gable', mass: 5, edge: 0, u: 0.5, w: 6, h: 3.6, out: 0.15 },
    { t: 'gable', mass: 5, edge: 0, u: 0.19, w: 4.6, h: 1.8, out: 0.1 },
    { t: 'gable', mass: 5, edge: 0, u: 0.81, w: 4.6, h: 1.8, out: 0.1 },
    { t: 'steps', mass: 5, edge: 0, w: 15, h: 1.8, n: 11, out: 0.4 },
    { t: 'rose', mass: 3, edge: 1, y: 13, r: 2.6, petals: 12 },
    { t: 'rose', mass: 3, edge: 3, y: 13, r: 2.6, petals: 12 },
    { t: 'window', mass: 2, edge: 0, y: 19, w: 1.4, h: 2.4, head: 'round' },
    { t: 'boxes', at: [[0,25.2,17.4,0.25,1.8,0.25,0],[0,26.2,17.4,1.1,0.25,0.25,0]], color: 'e8e4d8' },
    {
      t: 'dome',
      at: [0,-23],
      r: 3.8,
      y: 18,
      drum: 6,
      rise: 4,
      shape: 'dome',
      n: 8,
      wins: 8,
      ribs: true,
      lantern: true,
      dome: 'b9bfc2',
      color: 'd8d6cc'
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
