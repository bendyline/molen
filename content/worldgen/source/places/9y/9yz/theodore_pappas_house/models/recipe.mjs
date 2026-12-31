// Theodore A. Pappas House: Frank Lloyd Wright’s Usonian Automatic house for Theodore and Bette Pappas: long low wings of reddish concrete block under broad flat roofs, a taller living pavilion with narrow full-height windows between block piers, and a walled terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'theodore_pappas_house',
  title: 'Theodore A. Pappas House',
  anchor: [-90.484233,38.636872],
  heading: 0,
  description: 'Frank Lloyd Wright’s Usonian Automatic house for Theodore and Bette Pappas: long low wings of reddish concrete block under broad flat roofs, a taller living pavilion with narrow full-height windows between block piers, and a walled terrace.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c5a45', trim: '8a4638', base: '7e4a3a', roof: 'b4a38a', glass: '2e3a3c', door: '5e342a' },
  mat: { wall: 'concrete_panel', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-10.2,-1.5,11.6,6.5,0] },
      h: 2.9,
      floors: 1,
      face: { style: 'modern', bay: 1.5, w: 1.1, h: 0.28, frame: '6a3a30', lights: [1,1], sillAt: 0.62, surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,1,8.8,9,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'modern', bay: 1.5, w: 1.1, h: 0.28, frame: '6a3a30', lights: [1,1], sillAt: 0.62, surround: 'none' },
      faces: { "0": { style: 'curtain', bay: 1.3, frame: '5e342a', glass: '2e3a3c' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { rect: [10,-1.8,11.2,7,0] },
      h: 3,
      floors: 1,
      face: { style: 'modern', bay: 1.5, w: 1.1, h: 0.28, frame: '6a3a30', lights: [1,1], sillAt: 0.62, surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.03
    },
    {
      of: { rect: [2.4,-4.4,3.4,3,0] },
      h: 4.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8a4638',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'boxes', at: [[-10.8,2.9,-1.4,13.6,0.3,8.2]], color: '8a4638' },
    { t: 'boxes', at: [[-10.8,3.1999999999999997,-1.4,12.9,0.08,7.499999999999999]], color: 'b4a38a' },
    { t: 'boxes', at: [[0,3.9,1.7,10.6,0.3,11.4]], color: '8a4638' },
    { t: 'boxes', at: [[0,4.2,1.7,9.9,0.08,10.700000000000001]], color: 'b4a38a' },
    { t: 'boxes', at: [[10.8,3,-1.8,13.4,0.3,8.6]], color: '8a4638' },
    { t: 'boxes', at: [[10.8,3.3,-1.8,12.700000000000001,0.08,7.8999999999999995]], color: 'b4a38a' },
    {
      t: 'boxes',
      at: [[-3.9,0,5.65,0.42,3.9,0.45],[-2.6,0,5.65,0.42,3.9,0.45],[-1.3,0,5.65,0.42,3.9,0.45],[0,0,5.65,0.42,3.9,0.45],[1.3,0,5.65,0.42,3.9,0.45],[2.6,0,5.65,0.42,3.9,0.45],[3.9,0,5.65,0.42,3.9,0.45]],
      color: '9c5a45'
    },
    {
      t: 'boxes',
      at: [[-10.2,3.35,0.08,0.25,0.18,0.06],[-10.2,3.7,0.08,0.25,0.18,0.06],[-9.649999999999999,3.35,0.08,0.25,0.18,0.06],[-9.649999999999999,3.7,0.08,0.25,0.18,0.06],[-9.1,3.35,0.08,0.25,0.18,0.06],[-9.1,3.7,0.08,0.25,0.18,0.06],[-8.549999999999999,3.35,0.08,0.25,0.18,0.06],[-8.549999999999999,3.7,0.08,0.25,0.18,0.06],[-7.999999999999999,3.35,0.08,0.25,0.18,0.06],[-7.999999999999999,3.7,0.08,0.25,0.18,0.06],[-7.449999999999999,3.35,0.08,0.25,0.18,0.06],[-7.449999999999999,3.7,0.08,0.25,0.18,0.06],[-6.899999999999999,3.35,0.08,0.25,0.18,0.06],[-6.899999999999999,3.7,0.08,0.25,0.18,0.06],[-6.349999999999999,3.35,0.08,0.25,0.18,0.06],[-6.349999999999999,3.7,0.08,0.25,0.18,0.06],[-5.799999999999999,3.35,0.08,0.25,0.18,0.06],[-5.799999999999999,3.7,0.08,0.25,0.18,0.06]],
      color: '4a2a22',
      near: 2
    },
    { t: 'boxes', at: [[0,0,9.6,12,1.1,0.35],[-5.9,0,7.6,0.35,1.1,4.4],[5.9,0,7.6,0.35,1.1,4.4]], color: '9c5a45' },
    { t: 'boxes', at: [[0,1.1,9.6,12.2,0.14,0.5],[-6.6,0,9.6,1.4,1.3,1]], color: '8a4638' },
    { t: 'chimneys', at: [[2.4,-4.4,6,1.2,1,0]], color: '9c5a45', pots: false }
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
