// St Asaph Cathedral: St Asaph Cathedral, the small cathedral of the Vale of Clwyd: a cross-shaped church of buff stone with slate roofs, a west front with a great window between banded red buttresses with pinnacles, low aisles, and a plain square battlemented tower over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_asaph_cathedral',
  title: 'St Asaph Cathedral',
  anchor: [-3.44194985,53.25708259],
  heading: 65.55604522,
  description: 'St Asaph Cathedral, the small cathedral of the Vale of Clwyd: a cross-shaped church of buff stone with slate roofs, a west front with a great window between banded red buttresses with pinnacles, low aisles, and a plain square battlemented tower over the crossing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[28.99,-11.33],[29.14,-22.44],[8.03,-22.62],[8.1,-11.99],[13.39,-11.95],[13.46,-9.95],[16.25,-10.06],[16.25,-14.38],[20.01,-14.44],[19.96,-11.31]]
    }
  ],
  parts: [],
  ground: {
    x: -22.1,
    z: -33.6,
    step: 6,
    nx: 11,
    h: [0.2,0.4,0.5,0.7,0.9,1,1,1.2,1.3,1.4,1.4,0.1,0.3,0.5,0.6,0.8,0.9,1.1,1.3,1.4,1.4,1.5,-0.1,0.1,0.3,0.5,0.7,0.9,1.1,1.3,1.4,1.5,1.5,-0.3,0,0.2,0.4,0.7,0.9,1.1,1.2,1.3,1.4,1.6,-0.5,-0.3,0,0.3,0.6,0.7,0.9,1.1,1.3,1.4,1.5,-0.8,-0.5,-0.2,0,0.3,0.5,0.8,1,1.2,1.3,1.4,-1,-0.8,-0.5,-0.3,0,0.3,0.5,0.8,1,1.2,1.3,-1.4,-1.1,-0.8,-0.5,-0.3,0,0.3,0.6,0.8,1,1.1,-1.7,-1.4,-1.1,-0.8,-0.6,-0.3,0,0.3,0.5,0.7,0.8,-2,-1.7,-1.4,-1.1,-0.9,-0.6,-0.3,-0.1,0.2,0.4,0.5,-2.2,-1.9,-1.7,-1.4,-1.1,-0.9,-0.6,-0.4,-0.1,0.1,0.2,-2.4,-2.2,-1.9,-1.7,-1.4,-1.2,-0.9,-0.6,-0.4,-0.2,-0.1,-2.6,-2.4,-2.2,-2,-1.7,-1.4,-1.2,-0.9,-0.8,-0.6,-0.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a8977c', trim: 'bcae92', roof: '666a72', base: '877862', glass: '333a45', door: '50382a' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.9,16.2,10.8,26.4,0] },
      h: 12.4,
      floors: [7,4.5],
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.2,
        h: 0.5,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bcae92',
        frame: 'cdc4ae',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.3, gableColor: 'a8977c', verge: 'coped' }
    },
    {
      of: { rect: [-10.3,16.3,8,26,0] },
      h: 6.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2,
        h: 0.64,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bcae92',
        frame: 'cdc4ae'
      },
      base: { h: 0.7, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 22, down: 180, over: 0.2 }
    },
    {
      of: { rect: [8.5,16.1,8,25.6,0] },
      h: 6.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2,
        h: 0.64,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bcae92',
        frame: 'cdc4ae'
      },
      base: { h: 0.7, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 22, down: 0, over: 0.2 }
    },
    {
      of: { rect: [0,-3.3,35.6,12,0] },
      y: 0.02,
      h: 11.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 5,
        w: 1.4,
        h: 0.55,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bcae92',
        frame: 'cdc4ae'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.7, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 44, dir: 0, over: 0.3, gableColor: 'a8977c', verge: 'coped' }
    },
    {
      of: { rect: [-1.5,-19.4,14,19.8,0] },
      y: 0.03,
      h: 10.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.8,
        w: 1.5,
        h: 0.55,
        sillAt: 0.3,
        head: 'pointed',
        surround: 'hood',
        trim: 'bcae92',
        frame: 'cdc4ae'
      },
      base: { h: 0.7, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'a8977c', verge: 'coped' }
    },
    {
      near: 1,
      of: 'plan',
      y: 0.04,
      h: 4.5,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1,
        h: 0.5,
        sillAt: 0.24,
        head: 'pointed',
        surround: 'hood',
        trim: 'bcae92',
        frame: 'cdc4ae'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, gableColor: 'a8977c', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-1.1,-3.3],
      w: 12,
      h: 29,
      y: 0.05,
      stages: [2,1],
      belfry: { n: 1, w: 2, h: 4.4 },
      top: 'crenel',
      color: 'a8977c',
      quoins: 'bcae92'
    },
    { t: 'box', at: [-1.1,27.6,-3.3], size: [12.5,0.4,12.5], color: 'bcae92' },
    { t: 'box', at: [-6.5,0,29.4], size: [1.8,15,1.4], color: '8c5a4a' },
    { t: 'box', at: [-6.5,2.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'box', at: [-6.5,5.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'box', at: [-6.5,8.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'box', at: [-6.5,11.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'turned', at: [-6.5,29.4], layers: [[15,0.45],[17.3,0.4],[17.53,0.55],[19.6,0.05]], color: 'bcae92', n: 6 },
    { t: 'box', at: [4.7,0,29.4], size: [1.8,15,1.4], color: '8c5a4a' },
    { t: 'box', at: [4.7,2.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'box', at: [4.7,5.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'box', at: [4.7,8.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'box', at: [4.7,11.5,29.45], size: [1.9,0.7,1.5], color: 'bcae92', near: 1 },
    { t: 'turned', at: [4.7,29.4], layers: [[15,0.45],[17.3,0.4],[17.53,0.55],[19.6,0.05]], color: 'bcae92', n: 6 },
    { t: 'box', at: [-14.1,0,29], size: [1,6,1.2], color: '8c5a4a' },
    { t: 'turned', at: [-14.1,29], layers: [[6,0.45],[7.3,0.4],[7.43,0.55],[8.6,0.05]], color: 'bcae92', n: 6 },
    { t: 'box', at: [12.3,0,29], size: [1,6,1.2], color: '8c5a4a' },
    { t: 'turned', at: [12.3,29], layers: [[6,0.45],[7.3,0.4],[7.43,0.55],[8.6,0.05]], color: 'bcae92', n: 6 },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 6.6,
      w: 5.8,
      h: 8,
      head: 'pointed',
      lights: [5,4],
      surround: 'arch',
      trim: 'bcae92'
    },
    { t: 'portal', mass: 0, edge: 0, w: 4, h: 4.8, d: 0.6, rise: 1.2, doorW: 2.4, doorH: 3.4 },
    { t: 'window', mass: 1, edge: 0, y: 1.8, w: 2.2, h: 3.4, head: 'pointed' },
    { t: 'window', mass: 2, edge: 0, y: 1.8, w: 2.2, h: 3.4, head: 'pointed' },
    { t: 'window', mass: 3, edge: 1, y: 3, w: 4.4, h: 7.6, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 3, edge: 3, y: 3, w: 4.4, h: 7.6, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 4, edge: 2, y: 2.6, w: 5, h: 7.4, head: 'pointed', lights: [5,4] },
    { t: 'finial', at: [-0.9,29.3], y: 17.6, kind: 'cross', h: 1.6, color: '6c6658' }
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
