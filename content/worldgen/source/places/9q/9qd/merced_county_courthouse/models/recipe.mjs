// The Palazzo on N Street: White Italianate courthouse of 1875: a raised basement and two tall storeys of round-headed windows, a pedimented central bay with columns and stair, and a tall two-stage domed cupola with a figure on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'merced_county_courthouse',
  title: 'The Palazzo on N Street',
  anchor: [-120.4840616,37.3065761],
  heading: 296,
  description: 'White Italianate courthouse of 1875: a raised basement and two tall storeys of round-headed windows, a pedimented central bay with columns and stair, and a tall two-stage domed cupola with a figure on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[9.26,-7.44],[9.27,-9.04],[-0.94,-8.29],[-1.02,-10.63],[-11.43,-10.3],[-11.23,-8.82],[-20.48,-8.27],[-20.76,-1.79],[-24.36,-1.61],[-23.9,4.76],[-20.08,5.01],[-19.93,11.28],[10.04,10.4],[10.06,8.28],[25.03,8.64],[24.87,-7.93]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  tone: { wall: 'ebe8de', trim: 'f5f2ea', roof: '77787a', base: 'cfcabd', glass: '333b46', door: '5a3a24', gold: 'd8d4c8' },
  mat: { wall: 'stucco', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 13.4,
      floors: [3,5.4,5],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.35,
        h: 0.72,
        frame: 'eeebe2',
        rows: { "0": { head: 'flat', h: 0.6, surround: 'none' } }
      },
      base: { h: 0.5, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.3,
      quoins: true,
      roof: { type: 'hip', pitch: 17 }
    },
    {
      of: { rect: [-20.6,-1.7,8,9,0] },
      h: 15.4,
      y: 0.02,
      floors: [3,5.4,5,2],
      face: 'blank',
      faces: { "3": { style: 'arched', bay: 2.2, w: 1.1, h: 0.74, rows: { "0": 'blank', "3": 'blank' } } },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 22, dir: 0 }
    },
    {
      of: { rect: [-14,-0.5,7.6,7.6,0] },
      y: 13.4,
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1, h: 0.5 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-14,-0.5,3.1,8,22.5] },
      y: 19.4,
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 2.2, w: 1.2, h: 0.72 },
      pilasters: { bay: 2.2, w: 0.3, d: 0.2 },
      cornice: 'classical',
      roof: { type: 'dome', rise: 3.6, ribs: true, color: 'e8e5dc' }
    },
    {
      of: { circle: [-14,-0.5,1,8] },
      y: 28.2,
      h: 1.8,
      floors: 1,
      face: { style: 'slits', bay: 0.8 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 1 }
    }
  ],
  parts: [
    { t: 'statue', at: [-14,-0.5], h: 2.4, pedestal: [0.5,30.8], color: 'f2efe6' },
    {
      t: 'colonnade',
      mass: 1,
      edge: 3,
      depth: 1.6,
      y: 4,
      h: 8,
      bay: 2.6,
      r: 0.3,
      order: 'corinthian',
      roof: 0,
      color: 'f5f2ea'
    },
    { t: 'door', mass: 1, edge: 3, y: 3, w: 2.2, h: 3.6, head: 'round', steps: 0 },
    { t: 'steps', mass: 1, edge: 3, w: 5, n: 16, h: 3, out: 1.8, color: '6e6a62' },
    { t: 'balustrade', mass: 2, edges: 'all', y: 6, d: 0 },
    { t: 'flag', at: [-27,0,8], h: 17, color: 'b03a34' }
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
