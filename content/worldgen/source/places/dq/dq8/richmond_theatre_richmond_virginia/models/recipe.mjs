// Richmond Theatre (Richmond, Virginia): The first Richmond Theatre on Shockoe Hill, burned with great loss of life in December 1811: a tall plain hall like a barn, with a boarded and timber-framed upper part, a house with a large outside chimney and a low arched range beside it. Monumental Church was built on the site as the memorial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'richmond_theatre_richmond_virginia',
  title: 'Richmond Theatre (Richmond, Virginia)',
  anchor: [-77.4298408,37.5388915],
  heading: -0.668065,
  description: 'The first Richmond Theatre on Shockoe Hill, burned with great loss of life in December 1811: a tall plain hall like a barn, with a boarded and timber-framed upper part, a house with a large outside chimney and a low arched range beside it. Monumental Church was built on the site as the memorial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a2664c', wall2: '9d8b72', trim: 'd8cfba', roof: '7d7263', base: '8a5a45', glass: '40474a', door: '4f3a29' },
  mat: { wall: 'brick', wall2: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'brick' },
  masses: [
    {
      of: { ring: [[-10,10.4],[5.4,10.4],[5.4,-17.4],[-10,-17.4]] },
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.46, surround: 'none' },
      faces: { "0": 'blank' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-10.1,10.5],[5.5,10.5],[5.5,-17.5],[-10.1,-17.5]] },
      y: 3.8,
      h: 6.8,
      floors: [3.4,3.4],
      slot: 'wall2',
      face: { style: 'cottage', bay: 5.6, w: 1.05, h: 0.4, lights: [3,4], surround: 'flat' },
      faces: { "0": { style: 'cottage', n: 3, w: 1.1, h: 0.42, lights: [3,4], surround: 'flat', rows: { "1": { skip: [1] } } } },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 39, over: 0.5, gables: [0,2], maxGable: 20, verge: 'board', gableColor: '9d8b72' }
    },
    {
      of: { ring: [[5.6,5.6],[15.4,5.6],[15.4,-6.4],[5.6,-6.4]] },
      h: 6.2,
      floors: [3.2,3],
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.5, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.3, gables: [1,3], dir: 0, verge: 'board' }
    },
    {
      of: { ring: [[7.2,12.4],[25.4,12.4],[25.4,6],[7.2,6]] },
      h: 3.9,
      floors: 1,
      color: 'b57b60',
      face: {
        style: 'arched',
        n: 5,
        w: 2.5,
        h: 0.78,
        sillAt: 0.01,
        sill: false,
        lights: [1,1],
        surround: 'arch',
        glass: '35302a'
      },
      faces: {
        "1": { style: 'arched', n: 1, w: 2.5, h: 0.78, sillAt: 0.01, sill: false, lights: [1,1], glass: '35302a' },
        "2": 'blank'
      },
      base: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, over: 0.35, gables: [1,3], verge: 'board' }
    },
    {
      of: { ring: [[8,-7],[23,-7],[23,-18],[8,-18]] },
      h: 8.2,
      floors: [4.2,4],
      face: { style: 'georgian', bay: 3.7, w: 1.05, h: 0.5, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 27, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 2.9, head: 'round', surround: 'arch', color: '4f3a29', steps: 2 },
    { t: 'door', mass: 2, edge: 0, x: 0.9, w: 1.1, h: 2.3, color: '4f3a29' },
    { t: 'window', mass: 1, edge: 0, y: 8.7, w: 1.5, h: 1.5, head: 'round', surround: 'flat', lights: [2,2] },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall2',
      color: '6f5c48',
      at: [[-2.3,7.1,10.62,15.3,0.26,0.2],[-2.3,10.4,10.62,15.5,0.28,0.2],[-2.3,3.82,10.62,15.3,0.26,0.2],[-9.95,3.82,10.62,0.3,6.7,0.2],[5.35,3.82,10.62,0.3,6.7,0.2]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall2',
      color: '6f5c48',
      at: [[-5,4.05,10.61,0.24,6.4,0.16],[0.4,4.05,10.61,0.24,6.4,0.16],[-2.3,10.66,10.61,0.24,1.4,0.16]]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'wall2',
      color: '6f5c48',
      lines: [
        [[-9.8,8.4,10.62],[-7.8,10.4,10.62],0.1],
        [[5.2,8.4,10.62],[3.2,10.4,10.62],0.1],
        [[-6.2,10.7,10.62],[-2.4,14.6,10.62],0.1],
        [[1.6,10.7,10.62],[-2.2,14.6,10.62],0.1]
      ]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a2664c',
      at: [[15.9,0,-0.4,1.5,4.4,3.4],[15.8,4.4,-0.4,1.2,2.2,2.3],[15.7,6.6,-0.4,1,6,1.4]]
    },
    { t: 'chimneys', at: [[11,-12.5,15,1,1.4],[22,-12.5,15.6,1,1.4]], color: 'a2664c' },
    { t: 'wall', near: 1, slot: 'wall2', path: [[-10.2,10.6],[-16,11.4],[-21,12]], thick: 0.12, h: 1.5, color: '8d7b63' }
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
