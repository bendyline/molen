// Church of the Holy Trinity, Stratford-upon-Avon: Holy Trinity at Stratford-upon-Avon: a cruciform parish church of yellow-grey stone with a battlemented nave and clerestory of many windows, very large west and chancel windows, and a crossing tower with a clock carrying a slender stone spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_the_holy_trinity_stratford_upon_avon',
  title: 'Church of the Holy Trinity, Stratford-upon-Avon',
  anchor: [-1.70738492,52.18656962],
  heading: 102.52880771,
  description: 'Holy Trinity at Stratford-upon-Avon: a cruciform parish church of yellow-grey stone with a battlemented nave and clerestory of many windows, very large west and chancel windows, and a crossing tower with a clock carrying a slender stone spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.4,
    z: -35.3,
    step: 6,
    nx: 8,
    h: [-1.9,-1.9,-1.8,-1.9,-1.9,-2,-2,-2.1,-1.6,-1.5,-1.5,-1.5,-1.5,-1.6,-1.6,-1.7,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.3,-0.8,-0.8,-0.8,-0.9,-0.9,-0.9,-0.9,-0.9,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.6,-0.6,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,0,0.1,0.1,0,0,0,0,0,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.1,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.2,0.4,0.4,0.4,0.4,0.4,0.4,0.4,0.3,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.4,0.4,0.4,0.3,0.3,0.2,0.2,0.2,0.4,0.4,0.4,0.3,0.3,0.2,0.2,0.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'ab9a78', trim: 'c4b595', roof: '797f84', base: '8a7c60', glass: '39424c', door: '4c3826' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1.4,14,10.4,30,0] },
      h: 14,
      floors: [8,6],
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 2,
        h: 0.66,
        sillAt: 0.14,
        head: 'pointed',
        surround: 'hood',
        trim: 'c4b595',
        frame: 'cfc5ab',
        rows: { "0": 'blank' }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '797f84' }
    },
    {
      of: { rect: [-6.4,15,5.4,28,0] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.6,
        h: 0.66,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'hood',
        trim: 'c4b595',
        frame: 'cfc5ab'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '797f84' }
    },
    {
      of: { rect: [9,15,5.4,28,0] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.6,
        h: 0.66,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'hood',
        trim: 'c4b595',
        frame: 'cfc5ab'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '797f84' }
    },
    {
      of: { rect: [0.3,-5.9,28.6,9.6,0] },
      y: 0.02,
      h: 10.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.8,
        w: 1.6,
        h: 0.55,
        sillAt: 0.22,
        head: 'pointed',
        surround: 'hood',
        trim: 'c4b595',
        frame: 'cfc5ab'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.8, out: 0.2 },
      cornice: 'band',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'ab9a78', verge: 'coped' }
    },
    {
      of: { rect: [-0.6,-20.8,9.8,20.4,0] },
      y: 0.03,
      h: 11.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.9,
        w: 2.6,
        h: 0.68,
        sillAt: 0.18,
        head: 'pointed',
        surround: 'hood',
        trim: 'c4b595',
        frame: 'cfc5ab'
      },
      faces: { "2": 'blank' },
      base: { h: 0.9, out: 0.25 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '797f84' }
    },
    {
      of: { rect: [-12,24,6.4,5.4,0] },
      y: 0.04,
      h: 6.6,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.7, gap: 0.6, h: 0.5 }, color: '797f84' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.8999999999999999,-5.9],
      w: 9.6,
      h: 28,
      y: 0.05,
      stages: [2.3,1],
      belfry: { n: 2, w: 1.3, h: 4 },
      clock: { r: 1.3 },
      top: 'crenel',
      color: 'ab9a78',
      quoins: 'c4b595'
    },
    { t: 'turned', at: [0.8999999999999999,-5.9], layers: [[28,3.9],[61,0.12]], color: '9d9480', n: 8 },
    {
      t: 'turned',
      at: [-3.8000000000000003,-10.600000000000001],
      layers: [[28,0.65],[30.7,0.5525],[31.12,0.78],[34,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.8000000000000003,-1.2000000000000002],
      layers: [[28,0.65],[30.7,0.5525],[31.12,0.78],[34,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.6,-10.600000000000001],
      layers: [[28,0.65],[30.7,0.5525],[31.12,0.78],[34,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.6,-1.2000000000000002],
      layers: [[28,0.65],[30.7,0.5525],[31.12,0.78],[34,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    { t: 'finial', at: [0.8999999999999999,-5.9], y: 60.8, kind: 'cross', h: 2, color: '6c6658' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 4.6,
      w: 6.6,
      h: 8,
      head: 'pointed',
      lights: [7,4],
      surround: 'arch',
      trim: 'c4b595'
    },
    { t: 'portal', mass: 0, edge: 0, w: 3.6, h: 4.2, d: 0.5, rise: 1, doorW: 2.2, doorH: 3 },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      y: 2.6,
      w: 6.6,
      h: 7.8,
      head: 'pointed',
      lights: [7,4],
      surround: 'arch',
      trim: 'c4b595'
    },
    { t: 'window', mass: 3, edge: 1, y: 2.6, w: 4.6, h: 7.4, head: 'pointed', lights: [5,4] },
    { t: 'window', mass: 3, edge: 3, y: 2.6, w: 4.6, h: 7.4, head: 'pointed', lights: [5,4] },
    { t: 'door', mass: 5, edge: 3, w: 2, h: 3, head: 'pointed' },
    { t: 'buttresses', mass: 4, edges: [1,3], bay: 3.9, w: 0.7, d: 0.9, h: 10, pinnacle: true },
    {
      t: 'turned',
      at: [-3.8000000000000003,28.8],
      layers: [[14,0.45],[15.620000000000001,0.3825],[15.872,0.54],[17.6,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3.8000000000000003,-0.8],
      layers: [[14,0.45],[15.620000000000001,0.3825],[15.872,0.54],[17.6,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,28.8],
      layers: [[14,0.45],[15.620000000000001,0.3825],[15.872,0.54],[17.6,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-0.8],
      layers: [[14,0.45],[15.620000000000001,0.3825],[15.872,0.54],[17.6,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.3,-30.8],
      layers: [[11.6,0.45],[13.129999999999999,0.3825],[13.368,0.54],[15,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.1,-30.8],
      layers: [[11.6,0.45],[13.129999999999999,0.3825],[13.368,0.54],[15,0.05]],
      color: 'c4b595',
      n: 4,
      near: 1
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
