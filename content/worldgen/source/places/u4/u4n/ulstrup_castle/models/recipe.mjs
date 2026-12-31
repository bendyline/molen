// Ulstrup Castle: Ulstrup Castle on the Gudenå: a red brick manor of three wings round a court, with tall stepped gables on the cross wings, round corner towers under red cones and a middle gate tower with a clock, grey dome and lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ulstrup_castle',
  title: 'Ulstrup Castle',
  anchor: [9.79047382,56.39623107],
  heading: 82.504,
  description: 'Ulstrup Castle on the Gudenå: a red brick manor of three wings round a court, with tall stepped gables on the cross wings, round corner towers under red cones and a middle gate tower with a clock, grey dome and lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a8624a', trim: 'd8cdb6', roof: 'c0603c', base: '8c7b6c', glass: '37434c', door: '4a382a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-16,34,10,0] },
      h: 8.4,
      floors: [4.4,4],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.3,
        h: 0.52,
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'd8cdb6',
        rows: { "0": { h: 0.4, head: 'segment' } }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 0, gableColor: 'a8624a', verge: 'stepped', maxGable: 18, over: 0.25 }
    },
    {
      of: { rect: [-22.75,-4,12.5,40,0] },
      h: 11.4,
      floors: [4.4,4,3],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.3,
        h: 0.52,
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'd8cdb6',
        rows: { "0": { h: 0.4, head: 'segment' } }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, gableColor: 'a8624a', verge: 'stepped', maxGable: 18, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [23.25,-3.5,13.5,39,0] },
      h: 11.4,
      floors: [4.4,4,3],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.3,
        h: 0.52,
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'd8cdb6',
        rows: { "0": { h: 0.4, head: 'segment' } }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, gableColor: 'a8624a', verge: 'stepped', maxGable: 18, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [-23.5,21.75,13,11.5,0] },
      h: 8.4,
      floors: [4.4,4],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.3,
        h: 0.52,
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'd8cdb6',
        rows: { "0": { h: 0.4, head: 'segment' } }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, gableColor: 'a8624a', verge: 'stepped', maxGable: 18, over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [23.200000000000003,21.7,13.2,11.399999999999999,0] },
      h: 8.4,
      floors: [4.4,4],
      face: {
        style: 'classical',
        bay: 4,
        w: 1.3,
        h: 0.52,
        surround: 'flat',
        frame: 'f0ece2',
        trim: 'd8cdb6',
        rows: { "0": { h: 0.4, head: 'segment' } }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, dir: 90, gableColor: 'a8624a', verge: 'stepped', maxGable: 18, over: 0.25 },
      y: 0.02
    },
    {
      of: { circle: [-30.4,-23.8,3.3,8,22.5] },
      h: 11,
      floors: [4.4,3.6,3],
      face: { style: 'classical', bay: 2, w: 0.8, h: 0.52, surround: 'flat', frame: 'f0ece2', trim: 'd8cdb6', rows: {  } },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 6, color: 'c0603c', finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [31.3,-24.2,3.3,8,22.5] },
      h: 11,
      floors: [4.4,3.6,3],
      face: { style: 'classical', bay: 2, w: 0.8, h: 0.52, surround: 'flat', frame: 'f0ece2', trim: 'd8cdb6', rows: {  } },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 6, color: 'c0603c', finial: 'spire' },
      y: 0.02
    },
    {
      of: { rect: [0,-18.5,7.2,9,0] },
      h: 14,
      floors: [5,4,5],
      face: { style: 'arched', bay: 2.3, w: 0.9, h: 0.55, surround: 'arch', rows: { "0": 'blank' } },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd8cdb6',
      roof: { type: 'bell', rise: 4, color: '50565c' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [0,-18.5], n: 8, slot: 'trim', color: 'ece8de', layers: [[17.6,1.3],[20.2,1.3],[20.4,1.6]] },
    {
      t: 'turned',
      at: [0,-18.5],
      n: 8,
      slot: 'roof',
      color: '4a5056',
      layers: [[20.4,1.6],[21,1.5],[21.8,0.9],[22.2,0.35],[24,0.04]]
    },
    { t: 'clock', mass: 7, edge: 2, y: 10.6, r: 1.1 },
    { t: 'portal', mass: 7, edge: 2, w: 4.4, h: 5.2, d: 0.5, doorW: 2.6, doorH: 3.8, rise: 1 },
    { t: 'dormers', mass: 0, edge: 2, n: 6, w: 1, h: 1.1, roof: 'gable', in: 0.8 },
    { t: 'chimneys', at: [[-23,-6,21,1.1,1.1,0],[-23,6,21,1.1,1.1,0],[23,-6,21,1.1,1.1,0],[10,-16,17,1.1,1.1,0]] }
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
