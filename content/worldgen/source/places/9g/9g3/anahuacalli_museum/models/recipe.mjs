// Anahuacalli Museum: Museum that Diego Rivera designed for his collection of ancient Mexican art: a dark temple-like block of volcanic stone with a sloping base, leaning upper tiers with ledges, three giant studio windows over a pointed doorway, and a smaller block with a stepped roof on top. The main front is set toward the open square on the north side, which the map suggests but does not state.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'anahuacalli_museum',
  title: 'Anahuacalli Museum',
  anchor: [-99.14407957,19.32260331],
  heading: 18.435,
  description: 'Museum that Diego Rivera designed for his collection of ancient Mexican art: a dark temple-like block of volcanic stone with a sloping base, leaning upper tiers with ledges, three giant studio windows over a pointed doorway, and a smaller block with a stepped roof on top. The main front is set toward the open square on the north side, which the map suggests but does not state.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: '5b5d5d',
    wall2: '686a6a',
    trim: '6b6d6d',
    roof: '8d8b88',
    roof2: 'b7a994',
    base: '5d5f5f',
    glass: '26313f',
    door: '262322'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    trim: 'stone_ashlar',
    roof: 'stone_ashlar',
    roof2: 'stone_limestone',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: { rect: [0,0,22.2,20,0] },
      h: 14.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: 'b7a994' }
    }
  ],
  parts: [
    { t: 'prism', slot: 'base', of: { rect: [0,0,27.4,25,0] }, y: 0, h: 1.5, inset: 0.1 },
    { t: 'prism', slot: 'wall', of: { rect: [0,0,25.2,22.9,0] }, y: 0, h: 7.2, inset: 0.8 },
    { t: 'prism', slot: 'trim', of: { rect: [0,0,24.3,22,0] }, y: 7.2, h: 0.6, inset: 0.05 },
    { t: 'prism', slot: 'wall', of: { rect: [0,0,23.6,21.3,0] }, y: 7.8, h: 2.3, inset: 0 },
    { t: 'prism', slot: 'trim', of: { rect: [0,0,23.6,21.3,0] }, y: 10.1, h: 0.6, inset: -0.3 },
    { t: 'prism', slot: 'wall', of: { rect: [0,0,23.3,21,0] }, y: 10.7, h: 4.3, inset: -0.4 },
    {
      t: 'boxes',
      slot: 'wall',
      color: '626464',
      at: [[0,14.9,-10,22.8,1,0.8],[0,14.9,10,22.8,1,0.8],[11,14.9,0,0.8,1,19.2],[-11,14.9,0,0.8,1,19.2]]
    },
    { t: 'prism', slot: 'wall', of: { rect: [0,-1.4,14.2,15.4,0] }, y: 14.6, h: 2.2, inset: 0.1 },
    { t: 'prism', slot: 'trim', of: { rect: [0,-1.4,14.5,15.7,0] }, y: 16.8, h: 0.6, inset: -0.1 },
    { t: 'prism', slot: 'wall', of: { rect: [0,-1.4,14.3,15.5,0] }, y: 17.4, h: 1.5, inset: -0.25 },
    { t: 'prism', slot: 'roof', of: { rect: [0,-1.4,15,16.2,0] }, y: 18.9, h: 1.7, inset: 3.9 },
    { t: 'prism', slot: 'wall', of: { rect: [0,-1.4,6.6,7.8,0] }, y: 20.5, h: 1.6, inset: -0.2, color: '535556' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '26313f',
      at: [[4.9,7.9,-10.75,2.9,6.6,0.5],[-0.3,7.9,-10.75,5.9,6.6,0.5],[-5.3,7.9,-10.75,2.5,6.6,0.5],[-0.3,15.6,-9.1,5.8,1.1,0.5]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: '716e70',
      at: [[3.05,7.8,-10.85,0.85,7.4,0.9],[-3.65,7.8,-10.85,0.85,7.4,0.9],[6.7,7.8,-10.85,0.7,7.4,0.8],[-6.9,7.8,-10.85,0.7,7.4,0.8],[-0.1,14.5,-10.85,14.3,0.7,0.85]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '15191f',
      at: [[3.75,7.9,-11.02,0.07,6.6,0.07],[4.5,7.9,-11.02,0.07,6.6,0.07],[5.25,7.9,-11.02,0.07,6.6,0.07],[-2.85,7.9,-11.02,0.07,6.6,0.07],[-2.12,7.9,-11.02,0.07,6.6,0.07],[-1.39,7.9,-11.02,0.07,6.6,0.07],[-0.66,7.9,-11.02,0.07,6.6,0.07],[0.07,7.9,-11.02,0.07,6.6,0.07],[0.8,7.9,-11.02,0.07,6.6,0.07],[1.53,7.9,-11.02,0.07,6.6,0.07],[2.26,7.9,-11.02,0.07,6.6,0.07],[-6.1,7.9,-11.02,0.07,6.6,0.07],[-5.4,7.9,-11.02,0.07,6.6,0.07],[-4.7,7.9,-11.02,0.07,6.6,0.07],[-0.1,8.8,-11.02,13.2,0.06,0.06],[-0.1,9.75,-11.02,13.2,0.06,0.06],[-0.1,10.7,-11.02,13.2,0.06,0.06],[-0.1,11.65,-11.02,13.2,0.06,0.06],[-0.1,12.6,-11.02,13.2,0.06,0.06],[-0.1,13.55,-11.02,13.2,0.06,0.06]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '7b7879',
      at: [[3.05,7.9,-11.5,0.9,0.7,0.7],[-3.65,7.9,-11.5,0.9,0.7,0.7]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: '1d1b1c',
      at: [[4.85,2.2,-11.02,2.3,3,0.62],[4.85,5.2,-11,1.3,0.55,0.5],[1.45,2.2,-11.02,2.3,3,0.62],[1.45,5.2,-11,1.3,0.55,0.5],[-2.3,2.2,-11.02,2.3,3,0.62],[-2.3,5.2,-11,1.3,0.55,0.5],[-5.55,2.2,-11.02,2.3,3,0.62],[-5.55,5.2,-11,1.3,0.55,0.5]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall2',
      color: '757274',
      at: [[3.9,2.2,-11.36,0.2,3,0.2],[4.37,2.2,-11.36,0.2,3.5,0.2],[4.85,2.2,-11.36,0.2,3.5,0.2],[5.33,2.2,-11.36,0.2,3.5,0.2],[5.8,2.2,-11.36,0.2,3,0.2],[0.5,2.2,-11.36,0.2,3,0.2],[0.97,2.2,-11.36,0.2,3.5,0.2],[1.45,2.2,-11.36,0.2,3.5,0.2],[1.93,2.2,-11.36,0.2,3.5,0.2],[2.4,2.2,-11.36,0.2,3,0.2],[-3.25,2.2,-11.36,0.2,3,0.2],[-2.78,2.2,-11.36,0.2,3.5,0.2],[-2.3,2.2,-11.36,0.2,3.5,0.2],[-1.82,2.2,-11.36,0.2,3.5,0.2],[-1.35,2.2,-11.36,0.2,3,0.2],[-6.5,2.2,-11.36,0.2,3,0.2],[-6.03,2.2,-11.36,0.2,3.5,0.2],[-5.55,2.2,-11.36,0.2,3.5,0.2],[-5.07,2.2,-11.36,0.2,3.5,0.2],[-4.6,2.2,-11.36,0.2,3,0.2]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: '141213',
      at: [[1.45,0,-11.5,1.1,2.7,0.3],[1.45,2.7,-11.4,0.6,0.6,0.3],[4.85,0.3,-11.6,1.9,1,1.8],[-2.3,0.3,-11.6,1.6,1,1.8],[-5.55,0.3,-11.6,1.9,1,1.8]]
    },
    {
      t: 'rods',
      near: 2,
      slot: 'wall2',
      color: '7d7a7b',
      lines: [[[2.35,0,-11.75],[1.6,3.5,-11.55],0.2],[[0.55,0,-11.75],[1.3,3.5,-11.55],0.2]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'glass',
      color: '1f2329',
      at: [[-12.05,2.4,-7.5,0.7,3,0.6],[-12.05,2.4,-4.5,0.7,3,0.6],[-12.05,2.4,-1.5,0.7,3,0.6],[-12.05,2.4,1.5,0.7,3,0.6],[-12.05,2.4,4.5,0.7,3,0.6],[-12.05,2.4,7.5,0.7,3,0.6],[-11.75,8.1,-5.4,0.3,1.5,1.1],[-11.75,8.1,-1.8,0.3,1.5,1.1],[-11.75,8.1,1.8,0.3,1.5,1.1],[-11.75,8.1,5.4,0.3,1.5,1.1],[-11.8,11.6,-6.6,0.3,1.7,1.2],[-11.8,11.6,-2.2,0.3,1.7,1.2],[-11.8,11.6,2.2,0.3,1.7,1.2],[-11.8,11.6,6.6,0.3,1.7,1.2],[12.05,2.4,-7.5,0.7,3,0.6],[12.05,2.4,-4.5,0.7,3,0.6],[12.05,2.4,-1.5,0.7,3,0.6],[12.05,2.4,1.5,0.7,3,0.6],[12.05,2.4,4.5,0.7,3,0.6],[12.05,2.4,7.5,0.7,3,0.6],[11.75,8.1,-5.4,0.3,1.5,1.1],[11.75,8.1,-1.8,0.3,1.5,1.1],[11.75,8.1,1.8,0.3,1.5,1.1],[11.75,8.1,5.4,0.3,1.5,1.1],[11.8,11.6,-6.6,0.3,1.7,1.2],[11.8,11.6,-2.2,0.3,1.7,1.2],[11.8,11.6,2.2,0.3,1.7,1.2],[11.8,11.6,6.6,0.3,1.7,1.2],[-7.5,2.4,10.95,0.6,3,0.7],[-4.5,2.4,10.95,0.6,3,0.7],[-1.5,2.4,10.95,0.6,3,0.7],[1.5,2.4,10.95,0.6,3,0.7],[4.5,2.4,10.95,0.6,3,0.7],[7.5,2.4,10.95,0.6,3,0.7],[-6,11.4,10.65,2,2,0.3],[0,11.4,10.65,2,2,0.3],[6,11.4,10.65,2,2,0.3]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall',
      color: '626464',
      at: [[-11.9,7.8,-2,0.8,7.2,0.9],[-11.9,7.8,2.6,0.8,7.2,0.9],[-11.9,7.8,7.2,0.8,7.2,0.9],[11.9,7.8,-2,0.8,7.2,0.9],[11.9,7.8,2.6,0.8,7.2,0.9],[11.9,7.8,7.2,0.8,7.2,0.9]]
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
