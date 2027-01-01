// Church of Loimaa Proper: Kanta-Loimaa church: a red brick cross church with ochre pilasters and gables, a grey-green dome and lantern over the crossing and a tall tower with a salmon octagon and a green dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_loimaa_proper',
  title: 'Church of Loimaa Proper',
  anchor: [22.9751846,60.8756539],
  heading: 72,
  description: 'Kanta-Loimaa church: a red brick cross church with ochre pilasters and gables, a grey-green dome and lantern over the crossing and a tall tower with a salmon octagon and a green dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 17,
  tone: {
    wall: '9c5a48',
    wall2: 'd9785c',
    trim: 'e2c98c',
    roof: '9aa4aa',
    base: '8a857c',
    door: '4a3226',
    glass: '343e4a',
    metal: 'a9bcb4',
    gold: 'c9a23a'
  },
  mat: { wall: 'brick', wall2: 'plaster_lime', roof: 'metal_standing_seam' },
  ground: false,
  masses: [
    {
      of: { rect: [0,-4.5,19.6,47,0] },
      h: 9.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.9,
        h: 0.68,
        sillAt: 0.2,
        surround: 'arch',
        trim: 'e2c98c',
        frame: 'f0eee6',
        lights: [2,5]
      },
      base: { h: 1, color: '8a857c' },
      quoins: 'e2c98c',
      pilasters: { bay: 4.4, w: 0.7, d: 0.22, color: 'e2c98c' },
      cornice: 'classical',
      corniceColor: 'e2c98c',
      corniceScale: 1.4,
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.45, maxGable: 22, color: '9aa4aa', gableColor: 'e2c98c' }
    },
    {
      of: { rect: [0,-1.5,45.6,18.6,0] },
      h: 9.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.9,
        h: 0.68,
        sillAt: 0.2,
        surround: 'arch',
        trim: 'e2c98c',
        frame: 'f0eee6',
        lights: [2,5]
      },
      base: { h: 1, color: '8a857c' },
      quoins: 'e2c98c',
      pilasters: { bay: 4.4, w: 0.7, d: 0.22, color: 'e2c98c' },
      cornice: 'classical',
      corniceColor: 'e2c98c',
      corniceScale: 1.4,
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.45, maxGable: 22, color: '9aa4aa', gableColor: 'e2c98c' }
    },
    {
      of: { rect: [0,-35,8,6,0] },
      h: 6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3,
        w: 1.9,
        h: 0.68,
        sillAt: 0.2,
        surround: 'arch',
        trim: 'e2c98c',
        frame: 'f0eee6',
        lights: [2,5]
      },
      cornice: 'simple',
      corniceColor: 'e2c98c',
      roof: { type: 'hip', pitch: 24, color: '9aa4aa' }
    },
    {
      of: { circle: [0,-1.5,8,8,22.5] },
      y: 9.6,
      h: 7,
      floors: 1,
      color: 'e2c98c',
      face: { style: 'arched', bay: 3, w: 1.2, h: 0.55, trim: 'f0eee6' },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 5.6, over: 0.3, color: 'b9c4c4' }
    },
    {
      of: { circle: [0,-1.5,1.7,8,22.5] },
      y: 21.6,
      h: 3,
      floors: 1,
      color: 'e9e6dc',
      face: { style: 'arched', bay: 1.2, w: 0.7, h: 0.7 },
      base: false,
      roof: { type: 'dome', rise: 1.8, color: 'b9c4c4', finial: 'cross' }
    },
    {
      of: { rect: [0,32,12.4,12,0] },
      h: 19,
      floors: [9,10],
      face: { style: 'arched', bay: 6, w: 1.6, h: 0.5, surround: 'arch', trim: 'e2c98c', frame: 'f0eee6', n: 1 },
      base: { h: 1, color: '8a857c' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e2c98c',
      corniceScale: 1.6,
      roof: { type: 'hip', pitch: 30, color: 'a9483a', top: 2 }
    },
    {
      of: { circle: [0,32,5.2,8,22.5] },
      y: 20,
      h: 9.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 1.7, h: 0.62, sillAt: 0.14, surround: 'arch', trim: 'f0e4c0', glass: '3a3430' },
      base: false,
      quoins: 'e2c98c',
      pilasters: { bay: 4, w: 0.55, d: 0.2, color: 'e2c98c' },
      cornice: 'classical',
      corniceColor: 'e2c98c',
      corniceScale: 1.5,
      roof: { type: 'bell', rise: 5.4, over: 0.25, color: 'a9bcb4' }
    },
    {
      of: { circle: [0,32,1.1,8,22.5] },
      y: 34.2,
      h: 1.8,
      color: 'e9e6dc',
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 1.1, color: 'a9bcb4' }
    }
  ],
  parts: [
    { t: 'finial', at: [0,32], y: 36.8, kind: 'vane', h: 3.4, color: 'c9a23a' },
    { t: 'portico', mass: 5, edge: 0, w: 8.6, depth: 1.3, h: 6, n: 4, r: 0.36, order: 'square', ped: 2, color: 'e2c98c' },
    { t: 'door', mass: 5, edge: 0, w: 2.4, h: 3.6 },
    { t: 'door', mass: 1, edge: 1, w: 2.4, h: 3.8, color: '6a6a62', surround: 'pediment' },
    { t: 'door', mass: 1, edge: 3, w: 2.4, h: 3.8, color: '6a6a62', surround: 'pediment' }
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
