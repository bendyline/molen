// Abyssinian Baptist Church: Abyssinian Baptist Church on West 138th Street in Harlem: a Gothic front of mottled rough stone with pale trim, two square battlemented towers with pinnacles and red doors on either side of a broad gable with a very large traceried window, and a four-storey stone parish house beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abyssinian_baptist_church',
  title: 'Abyssinian Baptist Church',
  anchor: [-73.94147809,40.81663865],
  heading: 119.24882634,
  description: 'Abyssinian Baptist Church on West 138th Street in Harlem: a Gothic front of mottled rough stone with pale trim, two square battlemented towers with pinnacles and red doors on either side of a broad gable with a very large traceried window, and a four-storey stone parish house beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '847869', trim: 'bdb19c', roof: '55524f', base: '665e54', glass: '2a3038', door: '95262a' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.6,9.2,27.2,24,0] },
      h: 14.4,
      floors: 1,
      face: { style: 'gothic', bay: 5.4, w: 2, h: 0.55, sillAt: 0.18, lights: [2,3], surround: 'hood', trim: 'bdb19c' },
      faces: { "3": 'blank' },
      base: { h: 1, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 33, over: 0.35, dir: 0, maxGable: 26, verge: 'coped' }
    },
    {
      of: { rect: [0.2,-12,27.4,18.4,0] },
      h: 15.2,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 3.2,
        w: 2,
        h: 0.55,
        head: 'flat',
        lights: [3,2],
        surround: 'flat',
        trim: 'bdb19c',
        rows: { "0": { style: 'tudor', bay: 5.6, w: 1.6, h: 0.62, head: 'tudor' } }
      },
      courses: true,
      base: { h: 1, out: 0.15 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-11.4,0.2],
      w: 6.2,
      d: 6.2,
      h: 21.4,
      stages: [1.5,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1.1, h: 0.66, head: 'pointed' },
      top: 'crenel',
      crenel: { w: 0.8, gap: 0.7, h: 0.9 },
      color: '7a7064',
      quoins: 'bdb19c'
    },
    { t: 'box', at: [-14.25,21.4,-2.65], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-14.25,-2.65], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-8.55,21.4,-2.65], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-8.55,-2.65], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-8.55,21.4,3.0500000000000003], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-8.55,3.0500000000000003], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-14.25,21.4,3.0500000000000003], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-14.25,3.0500000000000003], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-14.62,0,0.2], size: [0.3,4.4,3], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-14.82,0,0.2], size: [0.14,3.8,2.2], color: '95262a', deg: 0 },
    { t: 'box', at: [-14.6,6.4,0.2], size: [0.22,4.2,2.4], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-14.74,6.7,0.2], size: [0.12,3.6,1.9], deg: 0, slot: 'glass' },
    {
      t: 'tower',
      at: [-11.4,18.2],
      w: 6.2,
      d: 6.2,
      h: 21.4,
      stages: [1.5,1],
      shrink: 0.98,
      belfry: { n: 2, w: 1.1, h: 0.66, head: 'pointed' },
      top: 'crenel',
      crenel: { w: 0.8, gap: 0.7, h: 0.9 },
      color: '7a7064',
      quoins: 'bdb19c'
    },
    { t: 'box', at: [-14.25,21.4,15.35], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-14.25,15.35], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-8.55,21.4,15.35], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-8.55,15.35], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-8.55,21.4,21.05], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-8.55,21.05], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-14.25,21.4,21.05], size: [0.6,2,0.6], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-14.25,21.05], layers: [[23.4,0.42],[25.4,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-14.62,0,18.2], size: [0.3,4.4,3], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-14.82,0,18.2], size: [0.14,3.8,2.2], color: '95262a', deg: 0 },
    { t: 'box', at: [-14.6,6.4,18.2], size: [0.22,4.2,2.4], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-14.74,6.7,18.2], size: [0.12,3.6,1.9], deg: 0, slot: 'glass' },
    { t: 'window', mass: 0, edge: 3, x: 14.8, y: 3.2, w: 8.4, h: 12.4, head: 'pointed' },
    { t: 'box', at: [-13.3,3.2,7.1], size: [0.2,10.4,0.28], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-13.3,3.2,9.2], size: [0.2,10.4,0.28], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-13.3,3.2,11.299999999999999], size: [0.2,10.4,0.28], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-13.32,6.4,9.2], size: [0.18,0.35,8.4], color: 'bdb19c', deg: 0 },
    { t: 'box', at: [-13.32,10,9.2], size: [0.18,0.35,8.4], color: 'bdb19c', deg: 0 },
    { t: 'door', mass: 1, edge: 3, u: 0.25, w: 2.2, h: 3.6, head: 'pointed' },
    {
      t: 'rods',
      color: 'bdb19c',
      lines: [
        [[-13,23.4,9.2],[-13,24.799999999999997,9.2],0.12],
        [[-13.392,24.351999999999997,9.2],[-12.608,24.351999999999997,9.2],0.11]
      ]
    },
    { t: 'box', at: [-13.2,14.4,3.6], size: [0.8,2.6,0.8], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-13.2,3.6], layers: [[17,0.55],[19.2,0.05]], n: 4, color: 'bdb19c', deg: 45 },
    { t: 'box', at: [-13.2,14.4,14.8], size: [0.8,2.6,0.8], color: 'bdb19c', deg: 0 },
    { t: 'turned', at: [-13.2,14.8], layers: [[17,0.55],[19.2,0.05]], n: 4, color: 'bdb19c', deg: 45 }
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
