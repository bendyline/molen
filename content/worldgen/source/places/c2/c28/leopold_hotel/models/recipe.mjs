// Leopold Hotel: A nine-storey dark brown brick hotel block with a pale cornice and rows of small windows, a red-striped awning at the street and a lower four-storey wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leopold_hotel',
  title: 'Leopold Hotel',
  anchor: [-122.47965055,48.74904953],
  heading: -45,
  description: 'A nine-storey dark brown brick hotel block with a pale cornice and rows of small windows, a red-striped awning at the street and a lower four-storey wing.',
  estimates: ["Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[4.52,-19.17],[4.66,-5.66],[35.01,-5.95],[34.87,-19.17]] },
    {
      ring: [[-32.51,-8.31],[-35.01,-8.31],[-34.87,2.14],[-32.36,2.13],[-32.37,6.31],[0.76,6.02],[0.49,-12.07],[-32.36,-12.07]]
    },
    { ring: [[0.91,18.98],[35.01,18.83],[35.01,-5.95],[4.66,-5.66],[4.52,-19.17],[0.49,-19.03]] }
  ]
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: '745949', trim: 'c9bda4', roof: '55504a', base: '5d4a3e', glass: '303a44', door: '3a2a22' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 30,
      floors: [4.6,3.15,3.15,3.15,3.15,3.15,3.15,3.15,3.15],
      face: { bay: 2.6, w: 1.15, h: 0.56, lights: [1,2], surround: 'lintel', rows: { "0": { style: 'shop', bay: 4.4, w: 3.4 } } },
      courses: [1,2,8],
      cornice: 'classical',
      corniceColor: 'c9bda4',
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:1',
      h: 14,
      floors: [4.6,3.1,3.1,3.1],
      face: { bay: 2.8, w: 1.2, h: 0.56, surround: 'lintel', rows: { "0": { style: 'shop', bay: 4.4, w: 3.2 } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.7 }
    },
    { of: 'part:2', h: 5.4, floors: 1, face: { bay: 4, w: 2.4 }, cornice: 'band', roof: { type: 'flat', parapet: 0.5 } }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 3, w: 29, depth: 2.4, y: 3.7, thick: 0.5, color: '8e3a34' },
    { t: 'front', mass: 0, edge: 3, w: 4.4, shape: 'triangle', h: 1.6, y: 30.9, color: 'c9bda4', thick: 0.4 },
    { t: 'box', at: [24,30.9,-12], size: [8,3,6], color: '6b5446' }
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
