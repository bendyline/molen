// Fort Miley Military Reservation: The octagonal observation station at Fort Miley: a weathered white two tier octagon with a ring of sash windows in the upper room and a small wooden booth hung on braces from one face.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_miley_military_reservation',
  title: 'Fort Miley Military Reservation',
  anchor: [-122.51004011,37.78272566],
  heading: -45,
  description: 'The octagonal observation station at Fort Miley: a weathered white two tier octagon with a ring of sash windows in the upper room and a small wooden booth hung on braces from one face.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[2.17,-5.35],[-2.34,-5.52],[-5.68,-2.18],[-5.5,2.32],[-2.33,5.49],[2.17,5.32],[5.34,2.16],[5.17,-2.35]] }
  ],
  parts: [
    { ring: [[-1.67,-3.52],[-3.67,-1.52],[-3.68,1.48],[-1.5,3.32],[1.34,3.49],[3.34,1.48],[3.34,-1.51],[1.33,-3.52]] }
  ]
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'd6d3ca', trim: 'e6e3da', roof: '77756e', base: '8f8b82', glass: '333c42', door: '6d6558' },
  mat: { wall: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      face: { style: 'georgian', bay: 3.4, w: 1.1, h: 1.6, sillAt: 0.45, head: 'flat', lights: [2,2], frame: '5d5a52', n: 1 },
      faces: { "3": 'blank' },
      base: { h: 0.4, out: 0.05 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: 'part:0',
      y: 6.8,
      h: 3.1,
      face: {
        style: 'georgian',
        bay: 1.3,
        w: 0.85,
        h: 1.3,
        sillAt: 0.3,
        head: 'flat',
        lights: [2,2],
        frame: 'e8e6de',
        edge: 0.2
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 16, over: 0.45 }
    }
  ],
  parts: [
    {
      t: 'bay',
      edge: 3,
      u: 0.45,
      w: 2.8,
      depth: 1.5,
      y: 3.1,
      h: 2.5,
      shape: 'box',
      floors: 1,
      roof: { type: 'shed' },
      color: 'b0a590'
    },
    { t: 'door', edge: 3, u: 0.85, w: 0.9, h: 2 },
    {
      t: 'rods',
      color: '7a6f5c',
      lines: [
        [[-4.3,0,4.6],[-4.9,3.1,5.2],0.09],
        [[-2.9,0,6],[-3.5,3.1,6.6],0.09],
        [[-4.1,1.6,4.4],[-4.9,3.1,5.2],0.07],
        [[-2.7,1.6,5.8],[-3.5,3.1,6.6],0.07]
      ]
    },
    { t: 'rods', color: '55524c', lines: [[[0,10,0],[0,14,0],0.06],[[-0.6,12.6,0],[0.6,12.6,0],0.03]] }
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
