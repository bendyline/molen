// Point Hueneme Light: Point Hueneme Light in California: a white Art Deco fog signal house with stepped pilasters rising above its parapet and large dark windows, and a square tower with corner fins carrying a red lantern with diamond glazing and a red cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_hueneme_light',
  title: 'Point Hueneme Light',
  anchor: [-119.210019,34.14516738],
  heading: 0,
  description: 'Point Hueneme Light in California: a white Art Deco fog signal house with stepped pilasters rising above its parapet and large dark windows, and a square tower with corner fins carrying a red lantern with diamond glazing and a red cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'f4f2e8', trim: 'f2f0e6', roof: 'c8c4b8', base: 'd4d0c2', glass: '2a3138', door: '6a4038' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'membrane', base: 'stucco' },
  masses: [
    {
      of: { rect: [0.2,2.7,13.6,7.6,0] },
      h: 4.7,
      floors: 1,
      face: 'blank',
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [0.25,-0.9,4.1,4.1,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-6.35,0,6.55], size: [0.75,5.5,0.45], slot: 'trim' },
    { t: 'box', at: [-6.35,5.5,6.55], size: [0.45,0.45,0.35], slot: 'trim' },
    { t: 'box', at: [-2.3,0,6.55], size: [0.75,5.5,0.45], slot: 'trim' },
    { t: 'box', at: [-2.3,5.5,6.55], size: [0.45,0.45,0.35], slot: 'trim' },
    { t: 'box', at: [2.7,0,6.55], size: [0.75,5.5,0.45], slot: 'trim' },
    { t: 'box', at: [2.7,5.5,6.55], size: [0.45,0.45,0.35], slot: 'trim' },
    { t: 'box', at: [6.75,0,6.55], size: [0.75,5.5,0.45], slot: 'trim' },
    { t: 'box', at: [6.75,5.5,6.55], size: [0.45,0.45,0.35], slot: 'trim' },
    { t: 'box', at: [-6.55,0,-0.7], size: [0.45,5.6,0.75], slot: 'trim' },
    { t: 'box', at: [-6.55,0,2.7], size: [0.45,5.6,0.75], slot: 'trim' },
    { t: 'box', at: [6.95,0,-0.7], size: [0.45,5.6,0.75], slot: 'trim' },
    { t: 'box', at: [6.95,0,2.7], size: [0.45,5.6,0.75], slot: 'trim' },
    { t: 'boxes', slot: 'trim', color: '7a4038', near: 1, at: [[-4.35,0.85,6.52,3,2.75,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[-4.35,0.95,6.57,2.8,2.55,0.12,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7a4038',
      near: 2,
      at: [[-5.05,0.95,6.66,0.08,2.55,0.06,0],[-4.35,0.95,6.66,0.08,2.55,0.06,0],[-3.6499999999999995,0.95,6.66,0.08,2.55,0.06,0],[-4.35,2.2,6.66,2.8,0.08,0.06,0]]
    },
    { t: 'boxes', slot: 'trim', color: '7a4038', near: 1, at: [[0.2,0.85,6.52,3,2.75,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[0.2,0.95,6.57,2.8,2.55,0.12,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7a4038',
      near: 2,
      at: [[-0.49999999999999994,0.95,6.66,0.08,2.55,0.06,0],[0.2,0.95,6.66,0.08,2.55,0.06,0],[0.8999999999999999,0.95,6.66,0.08,2.55,0.06,0],[0.2,2.2,6.66,2.8,0.08,0.06,0]]
    },
    { t: 'boxes', slot: 'trim', color: '7a4038', near: 1, at: [[4.75,0.85,6.52,3,2.75,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[4.75,0.95,6.57,2.8,2.55,0.12,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '7a4038',
      near: 2,
      at: [[4.05,0.95,6.66,0.08,2.55,0.06,0],[4.75,0.95,6.66,0.08,2.55,0.06,0],[5.45,0.95,6.66,0.08,2.55,0.06,0],[4.75,2.2,6.66,2.8,0.08,0.06,0]]
    },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[-6.619999999999999,0.95,1,2,2.55,0.12,90]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[-6.619999999999999,0.95,4.6,2,2.55,0.12,90]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[7.02,0.95,1,2,2.55,0.12,90]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[7.02,0.95,4.6,2,2.55,0.12,90]] },
    { t: 'box', at: [-1.8,0,1.15], size: [0.55,11.7,0.55], slot: 'trim' },
    { t: 'box', at: [-1.8,11.7,1.15], size: [0.34,0.35,0.34], slot: 'trim' },
    { t: 'box', at: [2.3,0,1.15], size: [0.55,11.7,0.55], slot: 'trim' },
    { t: 'box', at: [2.3,11.7,1.15], size: [0.34,0.35,0.34], slot: 'trim' },
    { t: 'box', at: [-1.8,0,-2.95], size: [0.55,11.7,0.55], slot: 'trim' },
    { t: 'box', at: [-1.8,11.7,-2.95], size: [0.34,0.35,0.34], slot: 'trim' },
    { t: 'box', at: [2.3,0,-2.95], size: [0.55,11.7,0.55], slot: 'trim' },
    { t: 'box', at: [2.3,11.7,-2.95], size: [0.34,0.35,0.34], slot: 'trim' },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[0.25,5.3,1.19,1.35,1.6,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[2.34,5.3,-0.9,1.35,1.6,0.12,90]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[-1.84,5.3,-0.9,1.35,1.6,0.12,90]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[0.25,8.6,1.19,1.35,1.6,0.12,0]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[2.34,8.6,-0.9,1.35,1.6,0.12,90]] },
    { t: 'boxes', slot: 'glass', color: '2a3138', at: [[-1.84,8.6,-0.9,1.35,1.6,0.12,90]] },
    {
      t: 'beacon',
      at: [0.25,-0.9],
      y: 11.3,
      h: 0.3,
      r: 1.5,
      top: 1.5,
      color: 'f4f2e8',
      door: false,
      windows: false,
      gallery: { out: 0.35, style: 'plain', color: 'f2f0e6' },
      lantern: {
        r: 1.25,
        h: 1.6,
        sill: 0.5,
        n: 10,
        bars: 'diamond',
        color: 'a8463c',
        roof: 'a8463c',
        sillColor: 'eeeade',
        top: 'cone',
        rise: 0.95,
        rod: 0.4,
        ball: 0.3
      }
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
