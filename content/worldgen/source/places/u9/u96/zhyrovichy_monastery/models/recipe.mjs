// Zhyrovichy Monastery: The Dormition Cathedral of Zhyrovichy Monastery: a tall white classical church with pedimented fronts and pilasters under a big blue dome on a round drum with a blue lantern and gold cross, with the two-storey monastery ranges and their green roofs beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhyrovichy_monastery',
  title: 'Zhyrovichy Monastery',
  anchor: [25.34457951,53.01479169],
  heading: 68.19859051,
  description: 'The Dormition Cathedral of Zhyrovichy Monastery: a tall white classical church with pedimented fronts and pilasters under a big blue dome on a round drum with a blue lantern and gold cross, with the two-storey monastery ranges and their green roofs beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[44.97,13.95],[38.23,-48.53],[42.76,-56.01],[33.45,-61.28],[25.55,-50.7],[29.65,4.33],[17.57,4.53],[17.55,15.74]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e8e1', trim: 'f4f3ec', roof: '5b7396', base: 'b9b6ac', glass: '36404a', door: '6a4a2e' },
  mat: { wall: 'plaster_lime', roof: 'metal_painted', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [1.3,3,19,40.6,0] },
      h: 17,
      floors: [8.5,8.5],
      face: { style: 'arched', bay: 5, w: 1.6, h: 0.56, sillAt: 0.22, lights: [2,4], surround: 'arch', trim: 'f6f5ef' },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      pilasters: { bay: 4.7, w: 1, d: 0.25 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'gable', pitch: 22, over: 0.35, dir: 90, maxGable: 24, gableColor: 'e9e8e1' }
    },
    {
      of: { rect: [1.3,3,32.4,17,0] },
      h: 17,
      floors: [8.5,8.5],
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.56, sillAt: 0.22, lights: [2,4], surround: 'arch', trim: 'f6f5ef' },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      pilasters: { bay: 4.2, w: 1, d: 0.25 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'gable', pitch: 22, over: 0.35, dir: 0, maxGable: 24, gableColor: 'e9e8e1' }
    },
    {
      of: { rect: [-10.8,-8.4,5.4,11.4,0] },
      h: 10.4,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.22, lights: [2,4], surround: 'arch', trim: 'f6f5ef' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 22, over: 0.35 }
    },
    {
      of: { rect: [-10.8,17.6,5.4,11.4,0] },
      h: 10.4,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.22, lights: [2,4], surround: 'arch', trim: 'f6f5ef' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 22, over: 0.35 }
    },
    {
      of: { rect: [14.4,-8.4,6.6,11.4,0] },
      h: 10.4,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.22, lights: [2,4], surround: 'arch', trim: 'f6f5ef' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 22, over: 0.35 }
    },
    {
      of: { rect: [14.4,17.6,6.6,11.4,0] },
      h: 10.4,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.5, sillAt: 0.22, lights: [2,4], surround: 'arch', trim: 'f6f5ef' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 22, over: 0.35 }
    },
    {
      of: { rect: [0,-17.6,46.4,12.4,0] },
      h: 8,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.56, sillAt: 0.26, surround: 'flat', trim: 'f6f5ef' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.35, color: '718a68' }
    },
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, h: 0.56, sillAt: 0.26, surround: 'flat', trim: 'f6f5ef' },
      base: { h: 0.8, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.35, color: '718a68' }
    },
    {
      of: { circle: [1.3,3,7.4,16,0] },
      y: 19,
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 2.9, w: 1.3, h: 0.68, sillAt: 0.14, n: 1, surround: 'arch', trim: 'f6f5ef' },
      pilasters: { bay: 2.9, w: 0.5, d: 0.2 },
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [1.3,3],
      y: 27.4,
      r: 7,
      n: 24,
      drum: 0.6,
      wins: 0,
      rise: 7.4,
      shape: 'dome',
      ribs: 16,
      dome: '33589c',
      color: 'e9e8e1',
      roofSlot: 'roof',
      finial: false
    },
    {
      t: 'cupola',
      at: [1.3,3],
      y: 34.8,
      r: 2.3,
      n: 8,
      drum: 3.4,
      wins: 8,
      rise: 2.6,
      shape: 'onion',
      dome: '33589c',
      color: 'e9e8e1',
      roofSlot: 'roof',
      finial: 'cross',
      finialH: 2.4
    },
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 13.6,
      depth: 1.4,
      h: 12.6,
      n: 4,
      r: 0.55,
      order: 'corinthian',
      ped: 3,
      back: 0.6
    },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 4.8, head: 'round', steps: 3 },
    { t: 'window', mass: 0, edge: 0, y: 18, w: 1.8, h: 2.4, head: 'round' },
    {
      t: 'rods',
      color: 'c8a84a',
      lines: [
        [[1.3,20.9,23.5],[1.3,22.7,23.5],0.12],
        [[0.7959999999999999,22.124,23.5],[1.8040000000000003,22.124,23.5],0.11]
      ]
    },
    {
      t: 'rods',
      color: 'c8a84a',
      lines: [[[-14.9,20.2,3],[-14.9,21.8,3],0.12],[[-15.348,21.288,3],[-14.452,21.288,3],0.11]]
    },
    {
      t: 'rods',
      color: 'c8a84a',
      lines: [[[17.5,20.2,3],[17.5,21.8,3],0.12],[[17.052,21.288,3],[17.948,21.288,3],0.11]]
    }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
