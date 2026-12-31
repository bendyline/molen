// St. Vladimir's Cathedral, Sevastopol: St Vladimir Cathedral in Sevastopol, the admirals' burial church: a neo-Byzantine cross-shaped building of pale banded stone with triple arched windows in each gabled arm and a tall central drum with a dark dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_vladimir_s_cathedral_sevastopol',
  title: 'St. Vladimir\'s Cathedral, Sevastopol',
  anchor: [33.5235807,44.61049178],
  heading: 119.7448813,
  description: 'St Vladimir Cathedral in Sevastopol, the admirals\' burial church: a neo-Byzantine cross-shaped building of pale banded stone with triple arched windows in each gabled arm and a tall central drum with a dark dome.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.21,11],[9.32,6.36],[10.78,5.04],[11.57,-4.71],[9.94,-6.72],[11.39,-8.03],[7.01,-13.11],[5.63,-12.09],[4.21,-13.73],[-4.01,-14.41],[-5.28,-13.2],[-6.75,-14.07],[-8.95,-14.04],[-11.68,-11.98],[-12.61,-9.75],[-12.66,-8.98],[-11.9,-7.22],[-13.08,-6.29],[-12.89,2.17],[-11.87,3.54],[-13.32,4.86],[-9.05,9.77],[-7.6,8.44],[-6.17,10.08],[3.69,11.06],[5.06,10.03],[9.01,14.38]]
    }
  ],
  parts: [],
  ground: {
    x: -17.9,
    z: -18.8,
    step: 6,
    nx: 7,
    h: [-1,-0.7,-0.1,0.5,1.2,1.7,2.4,-0.9,-0.5,0.1,0.5,0.9,1.6,2.3,-0.9,-0.5,-0.1,0.3,0.7,1.3,2,-1,-0.7,-0.3,0,0.5,0.9,1.6,-1.2,-0.9,-0.5,-0.2,0.2,0.6,1.2,-1.5,-1.1,-0.7,-0.4,0,0.3,0.4,-1.7,-1.3,-0.9,-0.7,-0.5,-0.3,-0.2,-2,-1.6,-1.4,-1.3,-1.1,-0.9,-0.7]
  }
};

const design = {
  front: 3,
  tone: { wall: 'd6c6a6', trim: 'e6dcc4', roof: '4f5660', base: 'a89a80', glass: '333c4a', door: '5a3a26' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      grow: -0.3,
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.55, sillAt: 0.24, frame: 'e6dcc4', surround: 'arch', trim: 'e6dcc4' },
      base: { h: 1.2, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-0.6,5.2,10,12,0] },
      h: 16,
      floors: [8,8],
      face: {
        style: 'arched',
        bay: 40,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'e6dcc4',
        surround: 'arch',
        trim: 'e6dcc4',
        rows: { "0": 'blank' }
      },
      cornice: 'classical',
      courses: [1],
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.4, gableColor: 'd6c6a6' }
    },
    {
      of: { rect: [-0.6,-8.2,10,12,0] },
      h: 16,
      floors: [8,8],
      face: {
        style: 'arched',
        bay: 40,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'e6dcc4',
        surround: 'arch',
        trim: 'e6dcc4',
        rows: { "0": 'blank' }
      },
      cornice: 'classical',
      courses: [1],
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.4, gableColor: 'd6c6a6' }
    },
    {
      of: { rect: [5.4,-1.5,12,10,0] },
      h: 16,
      floors: [8,8],
      face: {
        style: 'arched',
        bay: 40,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'e6dcc4',
        surround: 'arch',
        trim: 'e6dcc4',
        rows: { "0": 'blank' }
      },
      cornice: 'classical',
      courses: [1],
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.4, gableColor: 'd6c6a6' }
    },
    {
      of: { rect: [-6.8,-1.5,12,10,0] },
      h: 16,
      floors: [8,8],
      face: {
        style: 'arched',
        bay: 40,
        w: 1.1,
        h: 0.55,
        sillAt: 0.24,
        frame: 'e6dcc4',
        surround: 'arch',
        trim: 'e6dcc4',
        rows: { "0": 'blank' }
      },
      cornice: 'classical',
      courses: [1],
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.4, gableColor: 'd6c6a6' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, x: 2.6, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 1, edge: 0, x: 5, y: 9.4, w: 1.6, h: 4.6, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 1, edge: 0, x: 7.4, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'rose', mass: 1, edge: 0, x: 5, y: 16.6, r: 1.1, petals: 8 },
    { t: 'window', mass: 2, edge: 2, x: 2.6, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 2, edge: 2, x: 5, y: 9.4, w: 1.6, h: 4.6, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 2, edge: 2, x: 7.4, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'rose', mass: 2, edge: 2, x: 5, y: 16.6, r: 1.1, petals: 8 },
    { t: 'window', mass: 3, edge: 1, x: 2.6, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 3, edge: 1, x: 5, y: 9.4, w: 1.6, h: 4.6, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 3, edge: 1, x: 7.4, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'rose', mass: 3, edge: 1, x: 5, y: 16.6, r: 1.1, petals: 8 },
    { t: 'window', mass: 4, edge: 3, x: 2.6, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 4, edge: 3, x: 5, y: 9.4, w: 1.6, h: 4.6, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'window', mass: 4, edge: 3, x: 7.4, y: 8.6, w: 1.6, h: 3.8, head: 'round', lights: [2,4], frame: 'e6dcc4' },
    { t: 'rose', mass: 4, edge: 3, x: 5, y: 16.6, r: 1.1, petals: 8 },
    { t: 'bands', mass: 0, ys: [2.6,4.4,6.2], h: 0.45, d: 0.07, color: 'b89a7a' },
    { t: 'bands', mass: 1, ys: [10,13], h: 0.45, d: 0.07, color: 'b89a7a' },
    { t: 'bands', mass: 2, ys: [10,13], h: 0.45, d: 0.07, color: 'b89a7a' },
    { t: 'bands', mass: 3, ys: [10,13], h: 0.45, d: 0.07, color: 'b89a7a' },
    { t: 'bands', mass: 4, ys: [10,13], h: 0.45, d: 0.07, color: 'b89a7a' },
    {
      t: 'dome',
      at: [-0.7,-1.5],
      y: 16.5,
      r: 5.6,
      n: 'round',
      drum: 7,
      wins: 16,
      rise: 5.6,
      ribs: 16,
      finial: 'cross',
      finialH: 2.6,
      dome: '4f5660'
    },
    { t: 'portal', mass: 0, edge: 17, w: 4.2, h: 5.2, d: 1, rise: 1.6, doorW: 2.2, doorH: 4 }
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
