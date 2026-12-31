// San José Church: The Church of San José on its plaza in Old San Juan: plain cream-white masonry with a curving shaped gable and cross over the west door, a high vaulted nave with sloping buttresses, low side chapels and a taller crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_jose_church',
  title: 'San José Church',
  anchor: [-66.11825779,18.46760969],
  heading: 74.475889,
  description: 'The Church of San José on its plaza in Old San Juan: plain cream-white masonry with a curving shaped gable and cross over the west door, a high vaulted nave with sloping buttresses, low side chapels and a taller crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ece4d0', trim: 'f3eee0', roof: 'b7a58c', base: 'a39884', glass: '3a3a3c', door: '5c3c28' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-1.3,5.5,13,40,0] },
      h: 13,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'arched', bay: 8, w: 1.2, h: 0.2, sillAt: 0.7 },
        "3": { style: 'arched', bay: 8, w: 1.2, h: 0.2, sillAt: 0.7 }
      },
      base: { h: 0.6, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'barrel', rise: 2.6, dir: 90, over: 0 }
    },
    { of: { rect: [-1.3,-13,26,10,0] }, h: 11.5, face: 'blank', cornice: 'simple', roof: { type: 'flat', parapet: 0.8 } },
    {
      of: { rect: [-1.5,-22.5,18,9,0] },
      h: 13.5,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [8.4,9,6.6,19,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 0.9, h: 0.25, sillAt: 0.45 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.9 }
    },
    { of: { rect: [-9.6,10,3.8,24,0] }, h: 7, face: 'blank', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { circle: [-1.3,-13,5.2,8,22.5] },
      y: 11.5,
      h: 3.4,
      face: { style: 'arched', bay: 4, w: 0.9, h: 0.5 },
      cornice: 'simple',
      roof: { type: 'dome', rise: 3, finial: 'cross' }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'baroque', w: 13, h: 5.6, thick: 0.7, urns: true },
    { t: 'finial', at: [-1.3,18.5,25.2], h: 1.7, kind: 'cross', color: 'f3eee0' },
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 4.2, head: 'round', surround: 'arch', color: '5c3c28' },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3a3a3c',
      faces: [
        [[-0.45,11.4,25.6],[-0.699,12.001,25.6],[-1.3,12.25,25.6],[-1.901,12.001,25.6],[-2.15,11.4,25.6],[-1.901,10.799,25.6],[-1.3,10.55,25.6],[-0.699,10.799,25.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '3a3a3c',
      faces: [[[-1.8,6.4,25.6],[-0.8,6.4,25.6],[-0.8,7.8,25.6],[-1.8,7.8,25.6]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f3eee0',
      faces: [
        [[-7.8,0,25.64],[-7.1,0,25.64],[-7.1,13,25.64],[-7.8,13,25.64]],
        [[4.5,0,25.64],[5.2,0,25.64],[5.2,13,25.64],[4.5,13,25.64]],
        [[-7.8,12.6,25.64],[5.2,12.6,25.64],[5.2,13.1,25.64],[-7.8,13.1,25.64]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f3eee0',
      faces: [
        [[5.2,13,-6.4],[5.2,13,-5.6],[9,6,-5.6],[9,6,-6.4]],
        [[5.2,13,-6.4],[9,6,-6.4],[5.2,6,-6.4]],
        [[5.2,13,-5.6],[9,6,-5.6],[5.2,6,-5.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f3eee0',
      faces: [
        [[5.2,13,1.1],[5.2,13,1.9],[9,6,1.9],[9,6,1.1]],
        [[5.2,13,1.1],[9,6,1.1],[5.2,6,1.1]],
        [[5.2,13,1.9],[9,6,1.9],[5.2,6,1.9]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f3eee0',
      faces: [
        [[5.2,13,8.6],[5.2,13,9.4],[9,6,9.4],[9,6,8.6]],
        [[5.2,13,8.6],[9,6,8.6],[5.2,6,8.6]],
        [[5.2,13,9.4],[9,6,9.4],[5.2,6,9.4]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f3eee0',
      faces: [
        [[5.2,13,16.6],[5.2,13,17.4],[9,6,17.4],[9,6,16.6]],
        [[5.2,13,16.6],[9,6,16.6],[5.2,6,16.6]],
        [[5.2,13,17.4],[9,6,17.4],[5.2,6,17.4]]
      ]
    },
    { t: 'finial', at: [5.1,13.2,25.2], h: 1.1, kind: 'ball', color: 'f3eee0' },
    { t: 'finial', at: [-7.7,13.2,25.2], h: 1.1, kind: 'ball', color: 'f3eee0' },
    { t: 'finial', at: [11.4,7.3,18.2], h: 1.1, kind: 'ball', color: 'f3eee0' }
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
