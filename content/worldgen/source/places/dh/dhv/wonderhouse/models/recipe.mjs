// The Wonder House: The Wonder House in Bartow, Florida, which the contractor Conrad Schuck built of concrete and stone from 1926: a tall house on a cross plan under red tile gables, with porches and open roof terraces in its corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wonderhouse',
  title: 'The Wonder House',
  anchor: [-81.83387247,27.87444008],
  heading: -6.71,
  description: 'The Wonder House in Bartow, Florida, which the contractor Conrad Schuck built of concrete and stone from 1926: a tall house on a cross plan under red tile gables, with porches and open roof terraces in its corners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c6b99f', trim: 'd6cbb4', roof: 'b0604c', base: '8e8270', glass: '333c44', door: '5a4030' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-8.3,3.4],[8.5,3.4],[8.5,-4],[-8.3,-4]] },
      h: 9.4,
      floors: 3,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.56, lights: [2,3], surround: 'none', frame: '6d5a48' },
      base: { h: 0.6 },
      courses: [1,2],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, color: 'b0604c', gableColor: 'c6b99f' }
    },
    {
      of: { ring: [[-2.7,6.9],[2.3,6.9],[2.3,-7.6],[-2.7,-7.6]] },
      h: 9.6,
      floors: 3,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.56, lights: [2,3], surround: 'none', frame: '6d5a48' },
      base: { h: 0.6 },
      courses: [1,2],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, color: 'b0604c', gableColor: 'c6b99f' }
    },
    {
      of: { ring: [[-7.5,4.2],[-4.7,4.2],[-4.7,-4.9],[-7.5,-4.9]] },
      h: 8.8,
      floors: 3,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.56, lights: [2,3], surround: 'none', frame: '6d5a48' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, color: 'b0604c', gableColor: 'c6b99f' }
    },
    {
      of: { ring: [[4.5,4.2],[7.3,4.2],[7.3,-4.9],[4.5,-4.9]] },
      h: 8.8,
      floors: 3,
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.56, lights: [2,3], surround: 'none', frame: '6d5a48' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.5, color: 'b0604c', gableColor: 'c6b99f' }
    },
    {
      of: { ring: [[-8.7,7],[-2.7,7],[-2.7,3.4],[-8.7,3.4]] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 2,
        h: 0.74,
        sillAt: 0.02,
        surround: 'none',
        frame: '4a4038',
        glass: '2b2a28',
        lights: [1,1]
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, coping: true, copingColor: 'b0604c', color: 'dcd8cc' }
    },
    {
      of: { ring: [[2.3,7],[8.9,7],[8.9,3.4],[2.3,3.4]] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 2,
        h: 0.74,
        sillAt: 0.02,
        surround: 'none',
        frame: '4a4038',
        glass: '2b2a28',
        lights: [1,1]
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, coping: true, copingColor: 'b0604c', color: 'dcd8cc' }
    },
    {
      of: { ring: [[-8.7,-4],[-2.7,-4],[-2.7,-6.2],[-8.7,-6.2]] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 2,
        h: 0.74,
        sillAt: 0.02,
        surround: 'none',
        frame: '4a4038',
        glass: '2b2a28',
        lights: [1,1]
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, coping: true, copingColor: 'b0604c', color: 'dcd8cc' }
    },
    {
      of: { ring: [[2.3,-4],[8.9,-4],[8.9,-6.2],[2.3,-6.2]] },
      h: 6.8,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.9,
        w: 2,
        h: 0.74,
        sillAt: 0.02,
        surround: 'none',
        frame: '4a4038',
        glass: '2b2a28',
        lights: [1,1]
      },
      base: { h: 0.4 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9, coping: true, copingColor: 'b0604c', color: 'dcd8cc' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, y: 0.6, w: 1.6, h: 2.5, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 1, edge: 0, n: 4, w: 3, h: 0.6, out: 2 },
    { t: 'boxes', slot: 'base', color: 'cfc6b2', at: [[-0.2,0,10.6,6,0.12,3,0]] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'a99c86',
      near: 1,
      lines: [
        [[-5.5,3,-6.6],[-5.94,3,-10.2],0.09],
        [[-4.64,3,-6.6],[-5.01,3,-10.2],0.09],
        [[-3.78,3,-6.6],[-4.08,3,-10.2],0.09],
        [[-2.92,3,-6.6],[-3.15,3,-10.2],0.09],
        [[-2.06,3,-6.6],[-2.22,3,-10.2],0.09],
        [[-1.2,3,-6.6],[-1.3,3,-10.2],0.09],
        [[-0.34,3,-6.6],[-0.37,3,-10.2],0.09],
        [[0.52,3,-6.6],[0.56,3,-10.2],0.09],
        [[1.38,3,-6.6],[1.49,3,-10.2],0.09],
        [[2.24,3,-6.6],[2.42,3,-10.2],0.09],
        [[3.1,3,-6.6],[3.35,3,-10.2],0.09],
        [[3.96,3,-6.6],[4.28,3,-10.2],0.09],
        [[4.82,3,-6.6],[5.21,3,-10.2],0.09],
        [[5.68,3,-6.6],[6.13,3,-10.2],0.09],
        [[6.54,3,-6.6],[7.06,3,-10.2],0.09],
        [[7.4,3,-6.6],[7.99,3,-10.2],0.09],
        [[8.26,3,-6.6],[8.92,3,-10.2],0.09]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'a99c86',
      near: 1,
      lines: [
        [[-6,2.9,-10],[8.6,2.9,-10],0.11],
        [[-5.8,0,-10],[-5.8,2.9,-10],0.12],
        [[-2.96,0,-10],[-2.96,2.9,-10],0.12],
        [[-0.1200000000000001,0,-10],[-0.1200000000000001,2.9,-10],0.12],
        [[2.7199999999999998,0,-10],[2.7199999999999998,2.9,-10],0.12],
        [[5.56,0,-10],[5.56,2.9,-10],0.12],
        [[8.399999999999999,0,-10],[8.399999999999999,2.9,-10],0.12]
      ]
    },
    { t: 'chimneys', at: [[0.6,-1.4,13.2,0.9,0.7,0]], pots: 0, color: 'c6b99f' }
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
