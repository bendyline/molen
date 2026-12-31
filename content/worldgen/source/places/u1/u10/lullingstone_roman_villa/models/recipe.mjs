// Lullingstone Roman Villa: Modern cover building over the excavated Roman villa: a long olive-green clad hall under one shallow dark roof that rises toward the glazed entrance with its white name board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lullingstone_roman_villa',
  title: 'Lullingstone Roman Villa',
  anchor: [0.19641047,51.36402246],
  heading: -70.71,
  description: 'Modern cover building over the excavated Roman villa: a long olive-green clad hall under one shallow dark roof that rises toward the glazed entrance with its white name board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-21.07,-11.02],[-21.28,10.98],[21.3,11.29],[21.56,-10.53]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: '8c8a66', trim: 'd8d8d0', roof: '4a5058', base: '6e6c58', glass: '2c343c', door: '3a4048' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'shed', rise: 4.6, down: 180, over: 0.7, gableColor: '8c8a66' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'glass', at: [[14.6,0,11.45,7,2.9,0.1,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      at: [[14.6,2.9,11.9,7.6,0.18,1.2,0],[11.1,0,11.55,0.14,2.9,0.08,0],[12.9,0,11.55,0.14,2.9,0.08,0],[14.6,0,11.55,0.14,2.9,0.08,0],[16.3,0,11.55,0.14,2.9,0.08,0],[18.1,0,11.55,0.14,2.9,0.08,0],[14.6,3.4,11.5,5.8,1.9,0.1,0]]
    },
    {
      t: 'rods',
      color: 'a8502c',
      lines: [
        [[12.4,3.9,11.6],[13.2,4.8,11.6],0.09],
        [[13.2,4.8,11.6],[14.3,4.9,11.6],0.09],
        [[14.3,4.9,11.6],[15.1,4.3,11.6],0.09],
        [[12.6,3.75,11.6],[16.8,3.75,11.6],0.06]
      ]
    },
    { t: 'boxes', slot: 'glass', at: [[7.5,1.3,11.42,2.4,1.3,0.1,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7c7a5a',
      at: [[-18.5,0,11.38,0.1,3.16,0.05,0],[-16,0,11.38,0.1,3.41,0.05,0],[-13.5,0,11.38,0.1,3.66,0.05,0],[-11,0,11.38,0.1,3.91,0.05,0],[-8.5,0,11.38,0.1,4.16,0.05,0],[-6,0,11.38,0.1,4.41,0.05,0],[-3.5,0,11.38,0.1,4.66,0.05,0],[-1,0,11.38,0.1,4.91,0.05,0],[1.5,0,11.38,0.1,5.16,0.05,0],[4,0,11.38,0.1,5.41,0.05,0],[6.5,0,11.38,0.1,5.66,0.05,0],[9,0,11.38,0.1,5.91,0.05,0]]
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
