// Willard Griffin House and Carriage House: The 1901 Willard Griffin House, a dark brown shingle house with red trim: a very steep roof with a tall front gable and half-round window, paired dormers, and a deep porch on rough stone piers, with the shingled carriage house and its cross-braced barn door behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'willard_griffin_house_and_carriage_house',
  title: 'Willard Griffin House and Carriage House',
  anchor: [-122.12498587,37.36182947],
  heading: -45,
  description: 'The 1901 Willard Griffin House, a dark brown shingle house with red trim: a very steep roof with a tall front gable and half-round window, paired dormers, and a deep porch on rough stone piers, with the shingled carriage house and its cross-braced barn door behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '5b4234', roof: '7d5a44', trim: '7e3a30', base: '6e655c', glass: '2b3032', door: '4a2a22' },
  mat: { wall: 'wood_painted_shingle', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[-8.6,8.8],[12,8.8],[12,-5.8],[-8.6,-5.8]] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 2.6, w: 1.3, h: 1.4, lights: [2,1], frame: '7e3a30', surround: 'flat', trim: '74382f' },
      base: false,
      cornice: 'eaves',
      corniceColor: '7e3a30',
      roof: { type: 'gable', pitch: 49, over: 0.7, dir: 0, gables: [1,3], maxGable: 18, verge: 'board' }
    },
    {
      of: { ring: [[8.6,-15.7],[25.2,-16.9],[24.6,-27.3],[7.9,-26.1]] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 4, w: 1.3, h: 1.4, lights: [2,1], frame: '7e3a30', surround: 'flat', trim: '74382f' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'eaves',
      corniceColor: '7e3a30',
      roof: { type: 'hip', pitch: 34, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-11.6,0,8.4,0.85,1.9,0.85],[-11.6,0,3.2,0.85,1.9,0.85],[-11.6,0,-2.6,0.85,1.9,0.85],[-11.6,0,-8.6,0.85,1.9,0.85],[-5,0,-8.6,0.85,1.9,0.85],[1.8,0,-8.6,0.85,1.9,0.85],[8.6,0,-8.6,0.85,1.9,0.85]],
      color: '8d8c88'
    },
    {
      t: 'boxes',
      at: [[-11.6,1.9,8.4,0.55,1.6,0.55],[-11.6,1.9,3.2,0.55,1.6,0.55],[-11.6,1.9,-2.6,0.55,1.6,0.55],[-11.6,1.9,-8.6,0.55,1.6,0.55],[-5,1.9,-8.6,0.55,1.6,0.55],[1.8,1.9,-8.6,0.55,1.6,0.55],[8.6,1.9,-8.6,0.55,1.6,0.55]],
      color: '5b4234'
    },
    { t: 'boxes', at: [[-10.4,0,-0.1,3.1,0.75,17.6],[-0.8,0,-7.5,19.8,0.74,2.8]], color: '6e655c' },
    {
      t: 'boxes',
      at: [[-11.6,1.6,-3,0.14,0.14,11],[-11.6,0.9,-3,0.1,0.12,11],[-2,1.6,-8.6,20,0.14,0.14],[-2,0.9,-8.6,20,0.12,0.1],[-11.6,3.45,-0.1,0.4,0.35,17.8],[-1.4,3.45,-8.6,20.8,0.35,0.4]],
      color: '7e3a30'
    },
    {
      t: 'sheet',
      faces: [
        [[-8.6,4.6,-5.8],[-8.6,4.6,8.8],[-12.4,3.7,9.4],[-12.4,3.7,-9.6]],
        [[10,4.6,-5.8],[-8.6,4.6,-5.8],[-12.4,3.7,-9.6],[10,3.7,-9.6]]
      ],
      color: '7d5a44',
      slot: 'roof'
    },
    { t: 'dormers', mass: 0, edges: [0,2], n: 2, w: 2.3, h: 2.2, in: 1.3, roof: 'hip', y: 0.3 },
    { t: 'window', mass: 0, edge: 3, u: 0.5, y: 9.2, w: 3.6, h: 2, head: 'round' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 1.6, h: 2.6, y: 0.75 },
    { t: 'steps', at: [-12.6,0], deg: -90, w: 3, n: 4, h: 0.75, out: 0.5 },
    { t: 'chimneys', at: [[5,5.5,14.2,1.3,1.1,0]], color: '8d8c88', pots: false },
    { t: 'door', mass: 1, edge: 0, u: 0.72, w: 3.4, h: 3.2, color: '2a1f1a' },
    {
      t: 'rods',
      lines: [[[18.62,0.1,-16.3],[21.9,3.1,-16.5],0.1],[[18.62,3.1,-16.3],[21.9,0.1,-16.5],0.1]],
      color: '7e3a30'
    },
    { t: 'canopy', mass: 1, edge: 0, u: 0.28, y: 2.7, w: 2.4, depth: 1, color: '7e3a30' },
    { t: 'dormers', mass: 1, edge: 0, n: 1, w: 3.4, h: 2.4, in: 0.4, roof: 'hip' }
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
