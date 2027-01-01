// Oude Kerk, Amsterdam: The Oude Kerk in Amsterdam: a brick hall church with three parallel slate roofs and a row of steep chapel gables with tall pointed windows, and a slender west tower with a stepped wooden spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oude_kerk_amsterdam',
  title: 'Oude Kerk, Amsterdam',
  anchor: [4.8980707,52.3743556],
  heading: 87,
  description: 'The Oude Kerk in Amsterdam: a brick hall church with three parallel slate roofs and a row of steep chapel gables with tall pointed windows, and a slender west tower with a stepped wooden spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[16.26,-26.33],[16.6,-11.71],[23.72,-11.87],[23.57,-26.3]] },
    { ring: [[24.07,30.3],[28.44,30.35],[28,14.45],[23.62,14.41]] }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: {
    wall: '8c5443',
    trim: 'c9bda6',
    roof: '565c66',
    base: '6f665e',
    glass: '39444c',
    door: '3c2a20',
    wall2: '9a6a50',
    gold: 'd2a63f'
  },
  mat: { wall: 'brick', wall2: 'brick', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-1,1,12.4,59,0] },
      h: 15,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 11, dir: 90, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-13,1,11.8,59,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 8.5, dir: 90, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [11,1,11.8,59,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 8.5, dir: 90, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [21.6,-5.6,19,12,0] },
      h: 15,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 9, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-22,-5,18.6,12,0] },
      h: 15,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 9, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-19.4,6,11.4,9.6,0] },
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-19.4,16,11.4,9.6,0] },
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-19.4,25.6,11.4,9.6,0] },
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [18,5.4,11.4,9.6,0] },
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [18,15.2,11.4,9.6,0] },
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [18,25,11.4,9.6,0] },
      h: 10,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 14,
        n: 1,
        w: 5.6,
        h: 0.74,
        sillAt: 0.16,
        lights: [4,5],
        trim: 'c9bda6',
        frame: 'c9bda6',
        glass: '39444c'
      },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 7, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-20,-24,12.8,9,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 6.5, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-19,-15.2,12.8,9,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 6.5, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-1,-34,11,12,0] },
      h: 11,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 8, dir: 90, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [11,-24,11.6,9.4,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 6.5, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [11,-15.4,11.6,9.4,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 2, h: 0.66, trim: 'c9bda6', glass: '39444c' },
      courses: false,
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', rise: 6.5, dir: 0, verge: 'coped', over: 0.3 },
      maxGable: 20
    },
    {
      of: { rect: [-1,35.8,10,10,0] },
      y: 0.02,
      h: 37,
      floors: [12,9,8,8],
      face: { style: 'arched', bay: 3.4, w: 1.2, h: 0.55, trim: 'c9bda6', rows: { "3": { w: 1.9, h: 0.75, glass: '23282c' } } },
      courses: true,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: 'plan',
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 2.2, w: 1.1 },
      slot: 'wall2',
      roof: { type: 'gable', pitch: 42 }
    },
    {
      of: 'plan:1',
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 2.2, w: 1.1 },
      slot: 'wall2',
      roof: { type: 'gable', pitch: 42 }
    }
  ],
  parts: [
    { t: 'clock', mass: 16, edge: 0, y: 33, r: 1.7 },
    { t: 'clock', mass: 16, edge: 1, y: 33, r: 1.7 },
    { t: 'clock', mass: 16, edge: 3, y: 33, r: 1.7 },
    {
      t: 'tower',
      at: [-1,35.8],
      y: 38,
      w: 6.6,
      n: 8,
      h: 10,
      stages: 1,
      color: 'b9b6ae',
      belfry: { n: 1, w: 1.5, h: 0.66, head: 'round' },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'tower',
      at: [-1,35.8],
      y: 48,
      w: 4.8,
      n: 8,
      h: 6.5,
      stages: 1,
      color: 'c6c3bb',
      belfry: { n: 1, w: 1.1, h: 0.66 },
      cornice: 'classical',
      top: 'none'
    },
    {
      t: 'tower',
      at: [-1,35.8],
      y: 54.5,
      w: 3.2,
      n: 8,
      h: 4.5,
      stages: 1,
      color: 'c6c3bb',
      belfry: { n: 1, w: 0.7, h: 0.66 },
      cornice: 'simple',
      top: 'onion',
      topH: 4,
      topColor: '4c525c',
      finial: false
    },
    {
      t: 'tower',
      at: [-1,35.8],
      y: 62.2,
      w: 1.4,
      n: 8,
      h: 1.6,
      stages: 1,
      belfry: false,
      color: 'c6c3bb',
      top: 'spire',
      topH: 4.5,
      topColor: '4c525c',
      finial: 'vane'
    },
    {
      t: 'tower',
      at: [-1,-6],
      y: 24,
      w: 2.2,
      n: 8,
      h: 4,
      stages: 1,
      color: 'c6c3bb',
      belfry: { n: 1, w: 0.6, h: 0.6 },
      top: 'spire',
      topH: 6,
      topColor: '4c525c',
      finial: 'cross'
    },
    { t: 'door', mass: 4, edge: 1, w: 2.6, h: 4.2, head: 'pointed' }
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
