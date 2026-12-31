// Space Sciences Laboratory: The Space Sciences Laboratory of the University of California high in the Berkeley hills: a long concrete laboratory block along the slope with continuous window strips, and three closed service towers on the uphill side. Built on the mapped outline of the building named Silver Space Sciences Laboratory; no photograph of the building was available, so heights and window pattern are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'space_sciences_laboratory',
  title: 'Space Sciences Laboratory',
  anchor: [-122.2446142,37.880594],
  heading: 0.424974,
  description: 'The Space Sciences Laboratory of the University of California high in the Berkeley hills: a long concrete laboratory block along the slope with continuous window strips, and three closed service towers on the uphill side. Built on the mapped outline of the building named Silver Space Sciences Laboratory; no photograph of the building was available, so heights and window pattern are estimates.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.3,
    z: -39.3,
    step: 6,
    nx: 6,
    h: [-1.9,-0.9,-0.1,0.7,1.5,2.3,-2.1,-1.1,-0.2,0.6,1.6,2.6,-2.2,-1.2,-0.3,0.6,1.7,2.7,-2.2,-1.3,-0.4,0.7,1.8,2.9,-2.4,-1.4,-0.4,0.7,1.8,2.9,-2.5,-1.4,-0.4,0.7,1.7,2.9,-2.5,-1.3,-0.3,0.7,1.8,2.9,-2.4,-1.2,-0.2,0.8,1.9,3.1,-2.2,-1.1,-0.1,0.9,2.1,3.2,-2,-0.9,0.1,1.1,2.2,3.4,-2,-0.8,0.4,1.3,2.2,3.2,-2.1,-0.7,0.3,1.2,2.2,3,-2,-0.6,0.1,0.9,1.8,2.5,-2.2,-0.9,-0.1,0.6,1.2,1.8,-2.3,-1.4,-0.7,0.1,0.5,0.9]
  }
};

const design = {
  front: 4,
  tone: { wall: 'bcb5a7', wall2: 'a8a194', trim: 'cfc9bc', roof: 'aaa69c', base: '8f897d', glass: '3f4d54', door: '4a4a48' },
  mat: { wall: 'concrete_plain', wall2: 'concrete_plain', trim: 'concrete_plain', roof: 'gravel', base: 'concrete_plain' },
  masses: [
    {
      of: {
        ring: [[-6.1,-34.9],[-6.1,-31.4],[-8.8,-31.2],[-9,-7.8],[-7.5,11.7],[-7.4,29.9],[7,29.9],[7.34,16.3],[7.55,9.3],[7.7,1.5],[7.75,-3.9],[7.7,-11.7],[7.65,-18.8],[7.5,-31.1],[5,-31.3],[4.9,-35.2]]
      },
      h: 10.8,
      floors: 3,
      face: { style: 'ribbon', h: 0.44, sillAt: 0.3, frame: '6d6f6c' },
      faces: { "0": 'blank', "1": 'blank', "7": 'blank', "9": 'blank', "11": 'blank', "13": 'blank', "14": 'blank' },
      base: { h: 0.5, out: 0.05 },
      courses: true,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [1.2,32.6,11.6,5.4] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', h: 0.8, mullion: 1.6 },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [9,12.8,3.8,6.8] },
      h: 13,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [9.4,-1.2,4.6,5.2] },
      h: 13,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [9,-15.2,3.8,6.9] },
      h: 13,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-1,-6,7,24] },
      y: 10.8,
      h: 2.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 3, w: 2, h: 0.4 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { near: 1, t: 'fins', mass: 0, edges: [2,3,4,6,8,10,12], bay: 3.6, w: 0.35, depth: 0.35, color: 'cfc9bc' },
    { near: 1, t: 'canopy', mass: 1, edge: 0, w: 6, depth: 2, y: 3, thick: 0.25, color: 'cfc9bc' },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: '9b9d9b',
      at: [[-1,11.5,14,3,1.4,4],[-3,11.5,22,2,1.1,2],[2,11.5,-24,3.4,1.5,3],[-3.4,11.5,-27,1.6,1,1.6]]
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
