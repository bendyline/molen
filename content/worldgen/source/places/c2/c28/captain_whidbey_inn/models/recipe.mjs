// Captain Whidbey Inn: Two-storey log lodge of 1907 with a wide shingled gable roof, stone chimneys and a porch on posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'captain_whidbey_inn',
  title: 'Captain Whidbey Inn',
  anchor: [-122.72826967,48.22292364],
  heading: 15.068,
  description: 'Two-storey log lodge of 1907 with a wide shingled gable roof, stone chimneys and a porch on posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[13.26,6.17],[13.53,-5.86],[-13.55,-6.19],[-13.82,5.83]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '6e452c', wall2: '7a5236', trim: 'd8d0bc', base: '6a645a', roof: '4e4a44', glass: '3a4650', door: '3a2418' },
  mat: { wall: 'wood_log', roof: 'shingle_cedar' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.3, h: 0.5, frame: 'e0d8c4', trim: 'd8d0bc' },
      base: { h: 0.7, out: 0.14 },
      cornice: 'eaves',
      corniceColor: '5a3a26',
      roof: { type: 'gable', pitch: 34, over: 0.8, gableColor: '6e452c' }
    }
  ],
  parts: [
    {
      t: 'veranda',
      edge: 3,
      depth: 2.6,
      h: 2.8,
      bay: 3.4,
      r: 0.18,
      order: 'square',
      color: '8a5a3a',
      roofColor: '4e4a44'
    },
    { t: 'door', edge: 3, u: 0.5, w: 1.4, h: 2.3 },
    { t: 'dormers', edges: [3], bay: 7, w: 2, h: 1.3, in: 1, roof: 'shed' },
    { t: 'dormers', edges: [1], bay: 9, w: 2, h: 1.3, in: 1, roof: 'shed' },
    { t: 'boxes', slot: 'trim', color: '8a8276', at: [[-14.2,0,0,1.2,10,2.2,0],[8,6,0,1.2,5.2,1.2,0]], near: 0 }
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
