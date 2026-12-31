// Sheikh Karimul Makhdum Mosque: The Sheik Karimul Makhdum mosque on Simunul: a white hall fronted by pointed arches in a green patterned wall outlined in gold, a white parapet with a green edge, and a large green-and-gold dome with smaller ones beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sheikh_karimul_makhdum_mosque',
  title: 'Sheikh Karimul Makhdum Mosque',
  anchor: [119.8492139,4.8980359],
  heading: 122,
  description: 'The Sheik Karimul Makhdum mosque on Simunul: a white hall fronted by pointed arches in a green patterned wall outlined in gold, a white parapet with a green edge, and a large green-and-gold dome with smaller ones beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'ecece4', trim: 'f6f5ee', roof: 'b8bcae', base: 'c5c1b4', glass: '2f4742', door: '8a5a2e', gold: 'c9a53c' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane' },
  masses: [
    { of: { rect: [-0.2,0,18.4,29,0] }, h: 7, hidden: true },
    {
      of: { rect: [-0.2,0,14.8,25.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 3.6, w: 1.7, h: 0.55, sillAt: 0.14, head: 'pointed' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-0.2,0,19,29.6,0] },
      y: 6.4,
      h: 1.7,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edges: 'all',
      depth: 0,
      thick: 0.45,
      h: 6.4,
      bay: 3.68,
      w: 2.9,
      open: 5.5,
      head: 'pointed',
      color: '93bf9c',
      roof: 0
    },
    { t: 'box', at: [-9.4,0.1,-14.62], size: [0.4,6.3,0.16], color: 'ecece4', deg: 0 },
    { t: 'box', at: [-5.720000000000001,0.1,-14.62], size: [0.4,6.3,0.16], color: 'ecece4', deg: 0 },
    { t: 'box', at: [-2.04,0.1,-14.62], size: [0.4,6.3,0.16], color: 'ecece4', deg: 0 },
    { t: 'box', at: [1.6400000000000006,0.1,-14.62], size: [0.4,6.3,0.16], color: 'ecece4', deg: 0 },
    { t: 'box', at: [5.32,0.1,-14.62], size: [0.4,6.3,0.16], color: 'ecece4', deg: 0 },
    { t: 'box', at: [9.000000000000002,0.1,-14.62], size: [0.4,6.3,0.16], color: 'ecece4', deg: 0 },
    {
      t: 'rods',
      color: 'c9a53c',
      lines: [
        [[-9.110000000000001,3.2,-14.6],[-9.110000000000001,3.9,-14.6],0.16],
        [[-9.110000000000001,3.9,-14.6],[-8.5675,5.047,-14.6],0.16],
        [[-8.5675,5.047,-14.6],[-7.5600000000000005,5.75,-14.6],0.16],
        [[-7.5600000000000005,5.75,-14.6],[-6.5525,5.047,-14.6],0.16],
        [[-6.5525,5.047,-14.6],[-6.010000000000001,3.9,-14.6],0.16],
        [[-6.010000000000001,3.9,-14.6],[-6.010000000000001,3.2,-14.6],0.16],
        [[-5.430000000000001,3.2,-14.6],[-5.430000000000001,3.9,-14.6],0.16],
        [[-5.430000000000001,3.9,-14.6],[-4.887500000000001,5.047,-14.6],0.16],
        [[-4.887500000000001,5.047,-14.6],[-3.880000000000001,5.75,-14.6],0.16],
        [[-3.880000000000001,5.75,-14.6],[-2.8725000000000005,5.047,-14.6],0.16],
        [[-2.8725000000000005,5.047,-14.6],[-2.330000000000001,3.9,-14.6],0.16],
        [[-2.330000000000001,3.9,-14.6],[-2.330000000000001,3.2,-14.6],0.16],
        [[-1.750000000000001,3.2,-14.6],[-1.750000000000001,3.9,-14.6],0.16],
        [[-1.750000000000001,3.9,-14.6],[-1.2075000000000011,5.047,-14.6],0.16],
        [[-1.2075000000000011,5.047,-14.6],[-0.20000000000000107,5.75,-14.6],0.16],
        [[-0.20000000000000107,5.75,-14.6],[0.807499999999999,5.047,-14.6],0.16],
        [[0.807499999999999,5.047,-14.6],[1.349999999999999,3.9,-14.6],0.16],
        [[1.349999999999999,3.9,-14.6],[1.349999999999999,3.2,-14.6],0.16],
        [[1.9299999999999986,3.2,-14.6],[1.9299999999999986,3.9,-14.6],0.16],
        [[1.9299999999999986,3.9,-14.6],[2.4724999999999984,5.047,-14.6],0.16],
        [[2.4724999999999984,5.047,-14.6],[3.4799999999999986,5.75,-14.6],0.16],
        [[3.4799999999999986,5.75,-14.6],[4.487499999999999,5.047,-14.6],0.16],
        [[4.487499999999999,5.047,-14.6],[5.0299999999999985,3.9,-14.6],0.16],
        [[5.0299999999999985,3.9,-14.6],[5.0299999999999985,3.2,-14.6],0.16],
        [[5.6099999999999985,3.2,-14.6],[5.6099999999999985,3.9,-14.6],0.16],
        [[5.6099999999999985,3.9,-14.6],[6.152499999999998,5.047,-14.6],0.16],
        [[6.152499999999998,5.047,-14.6],[7.159999999999998,5.75,-14.6],0.16],
        [[7.159999999999998,5.75,-14.6],[8.167499999999999,5.047,-14.6],0.16],
        [[8.167499999999999,5.047,-14.6],[8.709999999999999,3.9,-14.6],0.16],
        [[8.709999999999999,3.9,-14.6],[8.709999999999999,3.2,-14.6],0.16]
      ]
    },
    { t: 'bands', mass: 2, ys: [0.1,1.45], h: 0.28, out: 0.14, color: '3f8a5c' },
    { t: 'door', mass: 1, edge: 2, w: 2.4, h: 3.6, color: '8a5a2e' },
    {
      t: 'dome',
      at: [-0.2,-10],
      y: 8.3,
      r: 2.4,
      drum: 1.32,
      rise: 2.688,
      shape: 'pointed',
      n: 'round',
      wins: 0,
      ribs: 16,
      ribColor: '3f8a5c',
      dome: 'c9a53c',
      roofSlot: 'trim',
      finial: 'crescent',
      finialH: 1.92
    },
    {
      t: 'dome',
      at: [-4.7,-11.6],
      y: 8.3,
      r: 1.4,
      drum: 0.77,
      rise: 1.568,
      shape: 'pointed',
      n: 'round',
      wins: 0,
      ribs: 16,
      ribColor: '3f8a5c',
      dome: 'c9a53c',
      roofSlot: 'trim',
      finial: 'crescent',
      finialH: 1.1199999999999999
    },
    {
      t: 'dome',
      at: [4.3,-11.6],
      y: 8.3,
      r: 1.4,
      drum: 0.77,
      rise: 1.568,
      shape: 'pointed',
      n: 'round',
      wins: 0,
      ribs: 16,
      ribColor: '3f8a5c',
      dome: 'c9a53c',
      roofSlot: 'trim',
      finial: 'crescent',
      finialH: 1.1199999999999999
    },
    {
      t: 'dome',
      at: [-6.4,11],
      y: 8.3,
      r: 1,
      drum: 0.55,
      rise: 1.12,
      shape: 'pointed',
      n: 'round',
      wins: 0,
      ribs: 16,
      ribColor: '3f8a5c',
      dome: 'c9a53c',
      roofSlot: 'trim',
      finial: 'crescent',
      finialH: 0.8
    },
    {
      t: 'dome',
      at: [6,11],
      y: 8.3,
      r: 1,
      drum: 0.55,
      rise: 1.12,
      shape: 'pointed',
      n: 'round',
      wins: 0,
      ribs: 16,
      ribColor: '3f8a5c',
      dome: 'c9a53c',
      roofSlot: 'trim',
      finial: 'crescent',
      finialH: 0.8
    }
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
