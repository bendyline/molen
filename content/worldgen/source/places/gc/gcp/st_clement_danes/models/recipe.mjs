// St Clement Danes: St Clement Danes on the Strand, Wren church and central church of the Royal Air Force: a Portland stone nave with two rows of windows and a rounded apse, and a west tower carrying Gibbs's diminishing open stages with clock faces, a small cap and a gilded vane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_clement_danes',
  title: 'St Clement Danes',
  anchor: [-0.11383987,51.5131248],
  heading: 79.21570213,
  description: 'St Clement Danes on the Strand, Wren church and central church of the Royal Air Force: a Portland stone nave with two rows of windows and a rounded apse, and a west tower carrying Gibbs\'s diminishing open stages with clock faces, a small cap and a gilded vane.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[10.68,-7.16],[10.09,-7.08],[9.85,-9.77],[7.96,-12.78],[6.01,-14.47],[5.63,-16.44],[4.45,-18.18],[2.8,-19.44],[1.74,-19.82],[-0.33,-19.84],[-1.54,-19.51],[-2.62,-18.77],[-4.06,-17.15],[-4.7,-14.81],[-7.85,-12.19],[-9.54,-9.3],[-9.88,-7.48],[-10.42,-7.58],[-10.27,13.45],[10.32,13.58]]
    }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9c2b0', trim: 'ddd6c4', roof: '73787e', base: 'aaa292', glass: '343c48', door: '2e261e' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 13,
      floors: [5.4,7],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.7,
        h: 0.6,
        sillAt: 0.22,
        frame: 'ddd6c4',
        surround: 'arch',
        trim: 'ddd6c4',
        lights: [3,4],
        rows: { "0": { head: 'segment', h: 0.45, surround: 'lintel' } }
      },
      base: { h: 1, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      quoins: false,
      roof: { type: 'flat', parapet: 1, coping: 'ddd6c4' }
    },
    {
      of: { rect: [0,2.6,15,21,0] },
      y: 13,
      h: 1.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.3 }
    },
    {
      of: { rect: [-5.9,16.2,5.8,5.2,0] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'arched',
        bay: 6,
        w: 1.4,
        h: 0.6,
        sillAt: 0.22,
        frame: 'ddd6c4',
        surround: 'arch',
        trim: 'ddd6c4',
        lights: [3,4],
        rows: { "0": { head: 'segment', h: 0.45, surround: 'lintel' } }
      },
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.6 }
    },
    {
      of: { rect: [6.5,16.2,6,5.1,0] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'arched',
        bay: 6,
        w: 1.4,
        h: 0.6,
        sillAt: 0.22,
        frame: 'ddd6c4',
        surround: 'arch',
        trim: 'ddd6c4',
        lights: [3,4],
        rows: { "0": { head: 'segment', h: 0.45, surround: 'lintel' } }
      },
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.6 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.3,16.75],
      w: 6.6,
      h: 26,
      stages: [2.2,1.1,1.2],
      shrink: 0.97,
      quoins: true,
      belfry: { n: 1, w: 1.7, h: 0.66, head: 'round' },
      cornice: 'classical',
      clock: { r: 1.15 },
      top: 'flat'
    },
    {
      t: 'turned',
      at: [-2.7,14],
      layers: [[26,0.3],[26.6,0.16],[27,0.42],[27.6,0.18],[28.1,0.04]],
      color: 'ddd6c4',
      near: 1
    },
    {
      t: 'turned',
      at: [3.3,14],
      layers: [[26,0.3],[26.6,0.16],[27,0.42],[27.6,0.18],[28.1,0.04]],
      color: 'ddd6c4',
      near: 1
    },
    {
      t: 'turned',
      at: [-2.7,19.5],
      layers: [[26,0.3],[26.6,0.16],[27,0.42],[27.6,0.18],[28.1,0.04]],
      color: 'ddd6c4',
      near: 1
    },
    {
      t: 'turned',
      at: [3.3,19.5],
      layers: [[26,0.3],[26.6,0.16],[27,0.42],[27.6,0.18],[28.1,0.04]],
      color: 'ddd6c4',
      near: 1
    },
    {
      t: 'tower',
      at: [0.3,16.6],
      r: 2.6,
      n: 8,
      y: 26,
      h: 6,
      color: 'ddd6c4',
      belfry: { n: 1, w: 1.4300000000000002, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [0.3,16.6],
      r: 1.95,
      n: 8,
      y: 32,
      h: 5,
      color: 'ddd6c4',
      belfry: { n: 1, w: 1.0725, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'flat'
    },
    {
      t: 'tower',
      at: [0.3,16.6],
      r: 1.35,
      n: 8,
      y: 37,
      h: 3.8,
      color: 'ddd6c4',
      belfry: { n: 1, w: 0.7425000000000002, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'flat'
    },
    {
      t: 'turned',
      at: [0.3,16.6],
      layers: [[40.8,1.35],[41.2,1.25],[42.3,0.7],[42.7,0.3],[44.6,0.1]],
      color: '73787e',
      n: 8
    },
    { t: 'finial', at: [0.3,16.6], y: 44.5, kind: 'vane', h: 2.2, color: 'c9a13c' },
    { t: 'door', edge: 0, mass: 2, w: 1.5, h: 3, hood: 'pediment' },
    { t: 'door', edge: 0, mass: 3, w: 1.5, h: 3, hood: 'pediment' }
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
