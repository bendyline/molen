// Illinois State Museum: The Illinois State Museum: a tall pale stone box with small square windows that juts over a dark glazed ground floor with a thin canopy, and blank stone wings topped by ribbon windows behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'illinois_state_museum',
  title: 'Illinois State Museum',
  anchor: [-89.65544677,39.79661915],
  heading: 0,
  description: 'The Illinois State Museum: a tall pale stone box with small square windows that juts over a dark glazed ground floor with a thin canopy, and blank stone wings topped by ribbon windows behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'beb6a2', trim: 'd8d2c2', roof: '77746c', base: '4a4844', glass: '2a3238', door: '22282c' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-19,16],[6,16],[6,-8],[-19,-8]] },
      h: 5.2,
      floors: 1,
      face: { style: 'curtain', bay: 2.2 },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-25,-8],[21.6,-8],[21.6,-28],[-25,-28]] },
      h: 13.5,
      floors: 3,
      y: 0.02,
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-25,-8],[21.6,-8],[21.6,-28],[-25,-28]] },
      y: 13.5,
      h: 4,
      floors: 1,
      face: { style: 'ribbon', h: 0.65 },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[6,15],[21.6,15],[21.6,-8],[6,-8]] },
      h: 14.5,
      floors: 3,
      y: 0.02,
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[6,15],[21.6,15],[21.6,-8],[6,-8]] },
      y: 14.5,
      h: 4.3,
      floors: 1,
      face: { style: 'ribbon', h: 0.65 },
      base: false,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[6,15.02],[21.6,15.02],[21.6,-8],[6,-8]] },
      h: 5.2,
      floors: 1,
      y: 0.02,
      grow: 0.04,
      face: { style: 'curtain', bay: 2.4 },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-11,19],[5.5,19],[5.5,-9],[-11,-9]] },
      y: 5.2,
      h: 17.3,
      floors: 4,
      face: 'blank',
      faces: { "3": { bay: 3.4, w: 1.2, h: 0.42, lights: [1,1], surround: 'flat' } },
      base: false,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [-8,4.6,13], size: [28,0.7,20], color: 'b4b0a6' },
    { t: 'box', at: [-12,4.75,23.05], size: [9,0.4,0.06], color: '3a3a38', near: 1 },
    { t: 'box', at: [-21,0,21.6], size: [0.7,4.6,0.7], color: '33322e' },
    { t: 'box', at: [-15,0,21.6], size: [0.7,4.6,0.7], color: '33322e' },
    { t: 'box', at: [-9,0,21.6], size: [0.7,4.6,0.7], color: '33322e' },
    { t: 'box', at: [-3,0,21.6], size: [0.7,4.6,0.7], color: '33322e' },
    { t: 'box', at: [3,0,21.6], size: [0.7,4.6,0.7], color: '33322e' },
    { t: 'box', at: [-7,0,24.5], size: [9,0.4,2.6], color: '8a867c' },
    {
      t: 'rods',
      color: 'c9a62c',
      lines: [[[-25,0,17],[-20,5,19],0.3],[[-20,0,17],[-25,5,19],0.3],[[-23,0,20],[-22,4,15],0.3]]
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
