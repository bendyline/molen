// Lovell House: Lovell Health House of 1929 by Richard Neutra: a steel frame house on a steep slope, with long white concrete bands, strips of steel windows between them and open frames carried on slender posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lovell_house',
  title: 'Lovell House',
  anchor: [-118.28781556,34.11814369],
  heading: 24.444,
  description: 'Lovell Health House of 1929 by Richard Neutra: a steel frame house on a steep slope, with long white concrete bands, strips of steel windows between them and open frames carried on slender posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'eceae3', trim: 'f1efe9', roof: 'c9c6bd', base: 'b9b6ad', glass: '3f4b52', door: '3c4a58', gold: '6a7076' },
  mat: { wall: 'stucco', trim: 'concrete_plain', roof: 'gravel', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-2.4,-0.4,19.6,11.6,0] },
      y: -6,
      h: 9.2,
      floors: [2.8,3.2,3.2],
      face: { style: 'curtain', h: 0.72, sillAt: 0.14, mullion: 1.1, frame: '4b555d' },
      faces: { "2": 'blank' },
      base: false,
      roof: { type: 'flat' }
    },
    { of: { rect: [-3.6,0.4,19.4,13,0] }, y: 3.2, h: 1.25, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-3.7,0,18.4,11.6,0] },
      y: 4.45,
      h: 1.7,
      floors: 1,
      face: { style: 'curtain', h: 0.98, sillAt: 0.01, mullion: 1.05, frame: '4b555d', edge: 0.1 },
      faces: { "2": { style: 'ribbon', h: 0.5, sillAt: 0.4, mullion: 1.05, frame: '4b555d' } },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.4,0.4,20,13.2,0] },
      y: 6.15,
      h: 1.35,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.12, coping: 'f1efe9' }
    },
    {
      of: { ring: [[-13.4,0.5],[6,0.5],[10.8,-2],[10.9,-5.9],[3.4,-6.1],[-13.4,-6.2]] },
      y: -5,
      h: 12.2,
      floors: [1.8,3.2,3.6,3.6],
      face: { style: 'ribbon', h: 0.34, sillAt: 0.5, mullion: 1.05, frame: '4b555d', edge: 1.4 },
      base: false,
      roof: { type: 'flat', parapet: 0.12, coping: 'f1efe9' }
    },
    { of: { rect: [-1.5,-2.6,9,4.6,0] }, y: 7.5, h: 1.15, floors: 1, face: 'blank', roof: { type: 'flat' } },
    { of: { rect: [-9.6,-2,2.2,1.5,0] }, y: 7.5, h: 2, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [1.2,6.5,6.4,1.6,0] },
      h: 6.1,
      floors: 1,
      face: { style: 'curtain', h: 0.97, sillAt: 0.01, mullion: 1.05, frame: '4b555d', edge: 0.08 },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [12.6,0.8,3.6,2.7,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.1 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      at: [[10.1,6.16,6.85,7.4,1.3,0.28],[13.7,6.16,2.1,0.28,1.3,9.2],[10.3,6.16,-2.4,7,1.3,0.28],[8.7,7.05,2.2,0.26,0.4,9.2],[10.5,7.05,2.2,0.26,0.4,9.2],[12.2,7.05,2.2,0.26,0.4,9.2]]
    },
    { t: 'boxes', slot: 'trim', at: [[10.1,3.18,6.85,7.4,1.2,0.26],[13.7,3.18,2.1,0.26,1.2,9.2],[9.9,3.18,2,7,0.25,9]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '56616b',
      at: [[13.4,0,6.6,0.2,7.2,0.2],[9.6,0,6.6,0.2,7.2,0.2],[6.5,0,6.75,0.2,7.2,0.2],[13.4,0,-2,0.2,7.2,0.2],[-13,-6.4,6.6,0.2,13.6,0.2],[-8.6,-6.4,6.75,0.2,13.6,0.2],[-4,-6.4,6.75,0.2,13.6,0.2]]
    },
    { t: 'boxes', slot: 'wall', color: 'c3c0b7', at: [[-11.8,3.2,6.6,3.1,1.2,0.8]] },
    { t: 'boxes', slot: 'trim', at: [[-13.3,6.2,3.4,0.28,1.3,7.2]] },
    { near: 2, t: 'rods', color: '56616b', lines: [[[1.2,7.4,-0.2],[1.2,9.6,-0.2],0.09]] }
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
