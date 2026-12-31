// Shugakuin Imperial Villa: A small tea pavilion of the lower garden: raised timber floor and veranda, white paper screens in dark wood frames and low shingled hip-and-gable roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shugakuin_imperial_villa',
  title: 'Shugakuin Imperial Villa',
  anchor: [135.80071507,35.0537018],
  heading: -63.435,
  description: 'A small tea pavilion of the lower garden: raised timber floor and veranda, white paper screens in dark wood frames and low shingled hip-and-gable roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: '6e503a', trim: '4a3526', base: '8d877b', roof: '6b5d4c', glass: 'e8e2d0' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[0,-4.1],[-6.9,-4.1],[-6.9,4.2],[0,4.2]] },
      y: 0.55,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.55, h: 0.78, frame: '4a3526', glass: 'e8e2d0' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.1, lift: 0.15, dir: 0, gablet: 0.5, gableColor: 'e6e0d0' }
    },
    {
      of: { ring: [[5.9,0.5],[-2.6,0.5],[-2.6,6.4],[5.9,6.4]] },
      y: 0.55,
      h: 2.9,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.55, h: 0.78, frame: '4a3526', glass: 'e8e2d0' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.1, lift: 0.15, dir: 0, gablet: 0.5, gableColor: 'e6e0d0' }
    },
    {
      of: { ring: [[7.1,-6.2],[4.1,-6.2],[4.1,1],[7.1,1]] },
      y: 0.55,
      h: 2.5,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.55, h: 0.78, frame: '4a3526', glass: 'e8e2d0' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1.1, lift: 0.15, dir: 90, gablet: 0.5, gableColor: 'e6e0d0' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '8a6a4c',
      at: [[-3.45,0.35,0.05,8.3,0.2,9.7],[1.65,0.33,3.45,9.9,0.2,7.3],[5.6,0.31,-2.6,4.4,0.2,8.6]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a3526',
      at: [[-7.4,0,-4.6,0.16,2.9,0.16],[-7.4,0,0,0.16,2.9,0.16],[-7.4,0,4.7,0.16,2.9,0.16],[-3,0,6.9,0.16,2.9,0.16],[1.6,0,6.9,0.16,2.9,0.16],[6.3,0,6.9,0.16,2.9,0.16],[-3.5,0,-4.6,0.16,2.9,0.16]]
    }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
