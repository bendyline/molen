// Saint Fin Barre's Cathedral: Saint Fin Barre's Cathedral in Cork by William Burges: grey limestone with three pointed stone spires, two over the west front and a taller one over the crossing, three deep arched portals, a rose window, a round apse and a gilded angel above its east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'saint_fin_barre_s_cathedral',
  title: 'Saint Fin Barre\'s Cathedral',
  anchor: [-8.48049443,51.89436407],
  heading: 90,
  description: 'Saint Fin Barre\'s Cathedral in Cork by William Burges: grey limestone with three pointed stone spires, two over the west front and a taller one over the crossing, three deep arched portals, a rose window, a round apse and a gilded angel above its east end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e8e89', roof: '545a62', trim: 'bcb8ac', base: '76767a', glass: '343b46', door: '3f3530', gold: 'd1a94a' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [2,11.4,10.6,30,0] },
      h: 17,
      floors: [1.2,1],
      face: {
        style: 'lancet',
        bay: 4.6,
        w: 1.4,
        h: 0.6,
        sillAt: 0.22,
        frame: 'bcb8ac',
        surround: 'arch',
        trim: 'bcb8ac',
        rows: { "0": 'blank' }
      },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: '8e8e89', verge: 'coped' }
    },
    {
      of: { rect: [-6.4,12.6,6.4,27,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'bcb8ac', surround: 'arch', trim: 'bcb8ac' },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'shed', down: 180, pitch: 30 }
    },
    {
      of: { rect: [10.2,12.2,6.2,27,0] },
      y: 0.03,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'bcb8ac', surround: 'arch', trim: 'bcb8ac' },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'shed', down: 0, pitch: 30 }
    },
    {
      of: { rect: [0.6,-5.4,35,10.2,0] },
      y: 0.04,
      h: 17,
      floors: [1,1],
      face: { style: 'lancet', bay: 4.6, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'bcb8ac', surround: 'arch', trim: 'bcb8ac' },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.4, gableColor: '8e8e89', verge: 'coped' }
    },
    {
      of: { rect: [1.6,-13.4,10.6,6,0] },
      y: 0.05,
      h: 17,
      floors: [1.2,1],
      face: {
        style: 'lancet',
        bay: 4.6,
        w: 1.4,
        h: 0.6,
        sillAt: 0.22,
        frame: 'bcb8ac',
        surround: 'arch',
        trim: 'bcb8ac',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.4, gableColor: '8e8e89' }
    },
    {
      of: { apse: [1.6,-16.2,5.3,-90,10,0] },
      y: 0.06,
      h: 16.8,
      floors: [1.2,1],
      face: {
        style: 'lancet',
        bay: 3,
        w: 1,
        h: 0.6,
        sillAt: 0.22,
        frame: 'bcb8ac',
        surround: 'arch',
        trim: 'bcb8ac',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'hip', pitch: 50, over: 0.4 }
    },
    {
      of: { apse: [1.6,-16,10,-90,12,0] },
      y: 0.07,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'bcb8ac', surround: 'arch', trim: 'bcb8ac' },
      base: { h: 1, out: 0.2 },
      cornice: 'corbel',
      corniceColor: 'bcb8ac',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { rect: [16,-15.6,6,9,0] },
      y: 0.08,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.4, h: 0.6, sillAt: 0.22, frame: 'bcb8ac', surround: 'arch', trim: 'bcb8ac' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 40, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { rect: [-6.6,23,8.2,8.2,0] },
      y: 0,
      h: 30,
      inset: 0.1,
      color: '8e8e89',
      top: 'bcb8ac',
      rows: [
        { y: 20.6, h: 6.4, w: 1.2, bay: 3.1538461538461533, color: '2c2e30', frame: 'bcb8ac', hood: 'bcb8ac' },
        { y: 14, h: 3.6, w: 0.9, bay: 2.05, frame: 'bcb8ac' }
      ]
    },
    { t: 'box', at: [-6.6,19.4,23], size: [8.7,0.45,8.7], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [-6.6,28.4,23], size: [8.7,0.45,8.7], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [-6.6,29.8,23], size: [8.7,0.45,8.7], color: 'bcb8ac' },
    {
      t: 'turned',
      at: [-10.299999999999999,19.3],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-10.299999999999999,26.7],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.9,19.3],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-2.9,26.7],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [-6.6,23], layers: [[30,3.8539999999999996],[54,0.08]], color: '83837f', n: 8 },
    { t: 'turned', at: [-6.6,23], layers: [[34.5,3.251375],[34.85,3.111375]], color: 'bcb8ac', n: 8, near: 1 },
    { t: 'turned', at: [-6.6,23], layers: [[39,2.52875],[39.35,2.38875]], color: 'bcb8ac', n: 8, near: 1 },
    { t: 'finial', at: [-6.6,23], y: 53.8, kind: 'cross', h: 1.6 },
    {
      t: 'prism',
      of: { rect: [10.6,23,8.2,8.2,0] },
      y: 0,
      h: 30,
      inset: 0.1,
      color: '8e8e89',
      top: 'bcb8ac',
      rows: [
        { y: 20.6, h: 6.4, w: 1.2, bay: 3.1538461538461533, color: '2c2e30', frame: 'bcb8ac', hood: 'bcb8ac' },
        { y: 14, h: 3.6, w: 0.9, bay: 2.05, frame: 'bcb8ac' }
      ]
    },
    { t: 'box', at: [10.6,19.4,23], size: [8.7,0.45,8.7], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [10.6,28.4,23], size: [8.7,0.45,8.7], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [10.6,29.8,23], size: [8.7,0.45,8.7], color: 'bcb8ac' },
    {
      t: 'turned',
      at: [6.9,19.3],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.9,26.7],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [14.299999999999999,19.3],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [14.299999999999999,26.7],
      layers: [[30.6,0.85],[33.2,0.85],[33.5,1.0625],[38,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [10.6,23], layers: [[30,3.8539999999999996],[54,0.08]], color: '83837f', n: 8 },
    { t: 'turned', at: [10.6,23], layers: [[34.5,3.251375],[34.85,3.111375]], color: 'bcb8ac', n: 8, near: 1 },
    { t: 'turned', at: [10.6,23], layers: [[39,2.52875],[39.35,2.38875]], color: 'bcb8ac', n: 8, near: 1 },
    { t: 'finial', at: [10.6,23], y: 53.8, kind: 'cross', h: 1.6 },
    {
      t: 'prism',
      of: { rect: [1.8,-5.3,10.4,10.4,0] },
      y: 0,
      h: 38,
      inset: 0.1,
      color: '8e8e89',
      top: 'bcb8ac',
      rows: [
        { y: 28.6, h: 6.4, w: 1.2, bay: 4, color: '2c2e30', frame: 'bcb8ac', hood: 'bcb8ac' },
        { y: 22, h: 3.6, w: 0.9, bay: 2.6, frame: 'bcb8ac' }
      ]
    },
    { t: 'box', at: [1.8,27.4,-5.3], size: [10.9,0.45,10.9], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [1.8,36.4,-5.3], size: [10.9,0.45,10.9], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [1.8,37.8,-5.3], size: [10.9,0.45,10.9], color: 'bcb8ac' },
    {
      t: 'turned',
      at: [-3,-10.1],
      layers: [[38.6,0.85],[41.2,0.85],[41.5,1.0625],[46,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-3,-0.5],
      layers: [[38.6,0.85],[41.2,0.85],[41.5,1.0625],[46,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-10.1],
      layers: [[38.6,0.85],[41.2,0.85],[41.5,1.0625],[46,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [6.6,-0.5],
      layers: [[38.6,0.85],[41.2,0.85],[41.5,1.0625],[46,0.04]],
      color: '83837f',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [1.8,-5.3], layers: [[38,4.888],[72,0.08]], color: '83837f', n: 8 },
    {
      t: 'turned',
      at: [1.8,-5.3],
      layers: [[42.5,4.361058823529412],[42.85,4.221058823529412]],
      color: 'bcb8ac',
      n: 8,
      near: 1
    },
    {
      t: 'turned',
      at: [1.8,-5.3],
      layers: [[47,3.7141176470588237],[47.35,3.5741176470588236]],
      color: 'bcb8ac',
      n: 8,
      near: 1
    },
    { t: 'finial', at: [1.8,-5.3], y: 71.8, kind: 'cross', h: 1.6 },
    { t: 'box', at: [2,0,26.6], size: [9.2,8.4,1.6], color: '8e8e89' },
    { t: 'portal', at: [2,27.4], w: 5.4, h: 6.6, d: 1.2, rise: 3.4, doorW: 3.2, doorH: 5, roofColor: 'bcb8ac' },
    { t: 'portal', at: [-6.6,27.1], w: 4.4, h: 5.2, d: 0.9, rise: 2.8, doorW: 2.4, doorH: 3.9, roofColor: 'bcb8ac' },
    { t: 'portal', at: [10.6,27.1], w: 4.4, h: 5.2, d: 0.9, rise: 2.8, doorW: 2.4, doorH: 3.9, roofColor: 'bcb8ac' },
    { t: 'rose', at: [2,26.45], y: 15.4, r: 3.2, petals: 12 },
    { t: 'box', at: [2,10,26.5], size: [9.6,0.5,0.5], color: 'bcb8ac', near: 1 },
    { t: 'box', at: [2,19.4,26.5], size: [9.6,0.5,0.5], color: 'bcb8ac', near: 1 },
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 7, h: 3.4, y: 22, thick: 0.6, finial: 'cross' },
    {
      t: 'statue',
      at: [1.6,-19.4],
      y: 24.6,
      h: 3,
      kind: 'angel',
      arms: ["chest","chest"],
      wings: true,
      pedestal: [1,0.5],
      color: 'd1a94a'
    },
    { t: 'box', at: [1.6,0,-19.4], size: [1.4,24.6,1.2], color: '8e8e89' },
    { t: 'rose', mass: 3, edge: 1, y: 13, r: 2.4, petals: 8 },
    { t: 'rose', mass: 3, edge: 3, y: 13, r: 2.4, petals: 8 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.7, h: 7, d: 0.9 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.7, h: 7, d: 0.9 }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
