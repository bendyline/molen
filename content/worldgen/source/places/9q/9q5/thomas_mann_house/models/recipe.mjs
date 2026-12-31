// Thomas Mann House: J. R. Davidson’s 1942 modern house for Thomas Mann: white stucco in long low wings, shallow roofs with thin white overhanging eaves, teal-framed window strips upstairs, glazed doors to the garden under a slatted pergola and red brick steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'thomas_mann_house',
  title: 'Thomas Mann House',
  anchor: [-118.49938432,34.05894163],
  heading: 0,
  description: 'J. R. Davidson’s 1942 modern house for Thomas Mann: white stucco in long low wings, shallow roofs with thin white overhanging eaves, teal-framed window strips upstairs, glazed doors to the garden under a slatted pergola and red brick steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'e6e3da', trim: 'ece9e0', roof: '8b8a84', base: 'a39d90', glass: '34464a', door: '3b3f3e' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-18.6,8.2],[-12.6,9.2],[-11.5,6.9],[-7.5,6.5],[-4.8,3],[3.1,4],[3.1,-6.9],[-11,-7.9],[-11.2,-5.2],[-17.2,-6.4]]
      },
      h: 3.5,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2.4, h: 0.72, frame: '4d5552', lights: [3,1], surround: 'none', sillAt: 0.06 },
      faces: { "4": { style: 'curtain', bay: 1.5, frame: '3b3f3e', glass: '30393c' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-17.6,2.2],[-12,3],[2.8,3],[2.8,-6],[-16.8,-6]] },
      y: 3.5,
      h: 2.5,
      floors: 1,
      face: { style: 'modern', bay: 2, w: 1.7, h: 0.42, frame: '2f6a68', lights: [2,1], surround: 'none', sillAt: 0.45 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[3.1,4],[6.1,9.7],[10.8,8.4],[11.5,11.9],[19.4,9.2],[16.5,-4],[9.8,-4.4],[9.3,-10.6],[1.9,-11.4],[1.4,-6.9],[3.1,-6.9]]
      },
      h: 6.3,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 2.4, h: 0.72, frame: '4d5552', lights: [3,1], surround: 'none', sillAt: 0.06 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    },
    {
      of: { ring: [[-17.6,2.2],[-12,3],[2.8,3],[2.8,-6],[-16.8,-6]] },
      grow: 0.8,
      y: 6,
      h: 0.22,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '9a988f' }
    },
    {
      of: {
        ring: [[3.1,4],[6.1,9.7],[10.8,8.4],[11.5,11.9],[19.4,9.2],[16.5,-4],[9.8,-4.4],[9.3,-10.6],[1.9,-11.4],[1.4,-6.9],[3.1,-6.9]]
      },
      grow: 0.8,
      y: 6.32,
      h: 0.22,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '9a988f' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-4.2,3.05,5.6,14,0.14,0.16],[-4.2,3.05,6.5,14,0.14,0.16],[-11,3.2,5,0.12,0.12,3.4],[-9,3.2,5,0.12,0.12,3.4],[-7,3.2,5,0.12,0.12,3.4],[-5,3.2,5,0.12,0.12,3.4],[-3,3.2,5,0.12,0.12,3.4],[-1,3.2,5,0.12,0.12,3.4],[1,3.2,5,0.12,0.12,3.4],[2.8,3.2,5,0.12,0.12,3.4]],
      color: 'ece9e0'
    },
    {
      t: 'boxes',
      at: [[-11,0,6.5,0.16,3.1,0.16],[-7,0,6.5,0.16,3.1,0.16],[-3,0,6.5,0.16,3.1,0.16],[1,0,6.5,0.16,3.1,0.16]],
      color: 'ece9e0'
    },
    {
      t: 'boxes',
      at: [[-1,0,8.2,5.5,0.18,0.4],[-1,0.18,7.799999999999999,5.5,0.18,0.4],[-1,0.36,7.3999999999999995,5.5,0.18,0.4]],
      color: '9a5a48'
    },
    { t: 'boxes', at: [[5.6,0,11.4,4.6,1.3,0.25]], color: 'e6e3da' }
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
