// Bayard's Cove Fort: Small roofless Tudor gun fort on the Dartmouth quay: a rounded rubble-stone wall with a row of low arched gun ports facing the river.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bayard_s_cove_fort',
  title: 'Bayard\'s Cove Fort',
  anchor: [-3.5775367,50.34783712],
  heading: -17,
  description: 'Small roofless Tudor gun fort on the Dartmouth quay: a rounded rubble-stone wall with a row of low arched gun ports facing the river.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a7a6c', base: '716459' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[-10,12,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-14.4,6.4],[-8,6],[-4.4,8.6],[-3.4,12.4],[-4.6,16.6],[-8,18.8],[-14.6,18.2]] },
      h: 1.6,
      inset: 0.3,
      slot: 'base',
      top: '8f877c'
    },
    {
      t: 'wall',
      path: [[-13.8,7],[-8.4,6.6],[-5.2,9],[-4.2,12.4],[-5.2,16.2],[-8.3,18],[-14,17.4]],
      y: 1.5,
      h: 5.6,
      thick: 1.2,
      ragged: 0.08,
      step: 1.2,
      holes: [
        { edge: 1, n: 1, w: 0.9, h: 1.3, sill: 0.8, head: 'round' },
        { edge: 2, n: 2, w: 0.9, h: 1.3, sill: 0.8, head: 'round' },
        { edge: 3, n: 2, w: 0.9, h: 1.3, sill: 0.8, head: 'round' },
        { edge: 4, n: 1, w: 0.9, h: 1.3, sill: 0.8, head: 'round' }
      ]
    },
    {
      t: 'wall',
      path: [[-14,17.4],[-13.8,7]],
      y: 1.5,
      h: 5,
      thick: 0.9,
      ragged: 0.1,
      holes: [{"edge":0,"at":5,"w":1.3,"h":2.4,"sill":0,"head":"round"}]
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
