// Morpeth Castle: The 14th century gatehouse of Morpeth Castle: a square golden sandstone tower with a pointed gate arch, small arched windows, a corbelled battlement with corner turrets and a length of curtain wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morpeth_castle',
  title: 'Morpeth Castle',
  anchor: [-1.6874731,55.1635707],
  heading: 58,
  description: 'The 14th century gatehouse of Morpeth Castle: a square golden sandstone tower with a pointed gate arch, small arched windows, a corbelled battlement with corner turrets and a length of curtain wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'b49c74', trim: 'c6b08a', base: '8a785c', roof: '5a5a58', glass: '2a3238', door: '6a5a44' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[7.9,-13.2],[-5.8,-13.2],[-5.8,-2.2],[7.9,-2.2]] },
      h: 11.6,
      floors: [4.6,3.6,3.4],
      base: { h: 1.1, out: 0.25 },
      courses: [2],
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 0.9,
        h: 0.48,
        head: 'pointed',
        surround: 'hood',
        lights: [2,2],
        n: 2,
        rows: {
          "0": 'blank',
          "1": { style: 'gothic', bay: 3.4, w: 0.9, h: 0.48, head: 'pointed', surround: 'hood', lights: [2,2] },
          "2": { style: 'gothic', bay: 3.4, w: 0.7, h: 0.4, head: 'pointed', surround: 'hood', lights: [2,2] }
        }
      },
      cornice: 'corbel',
      corniceScale: 1.8,
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.7, h: 0.55 } }
    },
    {
      of: { ring: [[5.5,-11],[-3.4,-11],[-3.4,-4.4],[5.5,-4.4]] },
      y: 11.6,
      h: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.1, gableColor: 'b49c74' }
    }
  ],
  parts: [
    { t: 'door', edge: 3, u: 0.5, w: 3.1, h: 3.9, head: 'pointed', surround: 'arch', color: '746048' },
    { t: 'tower', at: [7.3,-12.6], y: 10.6, w: 1.9, d: 1.9, h: 3.5, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [7.3,-2.8], y: 10.6, w: 1.9, d: 1.9, h: 3.9, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [-5.2,-2.8], y: 10.6, w: 1.9, d: 1.9, h: 3.5, stages: [1], belfry: false, top: 'crenel' },
    { t: 'tower', at: [-5.2,-12.6], y: 10.6, w: 1.9, d: 1.9, h: 3.9, stages: [1], belfry: false, top: 'crenel' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a8916c',
      at: [[8.02,0,-12.2,0.5,11.6,1.3,0],[8.02,0,-3.2,0.5,11.6,1.3,0]],
      near: 1
    },
    { t: 'wall', path: [[-5.3,-2],[-5.9,13]], thick: 1.1, h: [5,4.2], ragged: 0.12, step: 1.2, color: 'a08a66' }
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
