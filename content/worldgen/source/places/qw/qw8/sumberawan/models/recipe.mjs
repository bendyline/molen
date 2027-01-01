// Sumberawan: A Buddhist stupa of the Majapahit period on the slopes of Mount Arjuno in East Java. A stepped square base of dark stone carries a smaller square stage and a banded bell that ends in a flat broken top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sumberawan',
  title: 'Sumberawan',
  anchor: [112.644815,-7.855354],
  heading: -0.43,
  description: 'A Buddhist stupa of the Majapahit period on the slopes of Mount Arjuno in East Java. A stepped square base of dark stone carries a smaller square stage and a banded bell that ends in a flat broken top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '7e7b70', trim: '8b887c', base: '74716a', roof: '86837a' },
  mat: { wall: 'stone_basalt', trim: 'stone_basalt', base: 'stone_basalt', roof: 'stone_basalt' },
  masses: [
    {
      of: { rect: [0,0,5.1,5.1,0] },
      y: 0.7,
      h: 0.92,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 1.6, w: 0.24, d: 0.05, slot: 'wall', color: '868379', caps: false, under: 0 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 4,
      deg: 45,
      slot: 'base',
      layers: [[-0.6,4.53],[0.16,4.53],[0.16,4.36],[0.34,4.36],[0.34,4.2],[0.5,4.2],[0.5,4.02],[0.62,3.9],[0.72,3.72]]
    },
    {
      t: 'turned',
      at: [0,0],
      n: 4,
      deg: 45,
      slot: 'wall',
      layers: [[1.5,3.7],[1.58,3.92],[1.72,4.05],[1.84,4.05],[1.84,3.86],[1.98,3.86],[1.98,3.12],[2.1,3.12],[2.2,2.94],[2.32,2.78],[2.6,2.78],[2.68,2.96],[2.8,3.08],[2.92,3.08],[2.92,2.8],[3.02,2.8]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof',
      layers: [[2.95,1.96],[3.1,1.96],[3.1,1.86],[3.2,1.9],[3.3,1.9],[3.34,1.8],[3.52,1.76],[3.56,1.66],[3.7,1.66],[3.74,1.56],[3.92,1.55],[3.96,1.45],[4.12,1.44],[4.16,1.34],[4.34,1.32],[4.38,1.2],[4.56,1.18],[4.6,1.04],[4.8,1.02],[4.84,0.9],[5.1,0.88]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '6a675f',
      at: [[0.3,5.05,0.2,0.7,0.14,0.5,14],[-0.32,5.05,-0.24,0.6,0.1,0.55,-20]]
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
