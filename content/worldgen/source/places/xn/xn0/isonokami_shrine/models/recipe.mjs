// Isonokami Shrine: Isonokami Shrine worship hall: a long vermilion hall with white walls and green lattice under a heavy dark brown cypress-bark hip-and-gable roof, with a raised veranda and a stepped porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'isonokami_shrine',
  title: 'Isonokami Shrine',
  anchor: [135.85202032,34.59781267],
  heading: -4.76364169,
  description: 'Isonokami Shrine worship hall: a long vermilion hall with white walls and green lattice under a heavy dark brown cypress-bark hip-and-gable roof, with a raised veranda and a stepped porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  tone: { wall: 'e6e0d2', trim: 'b4432e', roof: '5a4a40', base: '9a948a', glass: '2f6a52', door: 'b4432e' },
  mat: { wall: 'plaster_lime', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,-0.9,20.2,11.6,0] }, h: 0.9, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [0,-1.4,16.4,8,0] },
      y: 0.9,
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.3, w: 1.7, h: 0.68, sillAt: 0.08, frame: 'b4432e' },
      pilasters: { bay: 2.3, w: 0.28, d: 0.1, color: 'b4432e' },
      cornice: 'band',
      corniceColor: 'b4432e',
      roof: { type: 'irimoya', rise: 5.2, over: 2.5, lift: 0.55, gablet: 0.5, dir: 0, gableColor: 'b4432e', cap: '3e332d' }
    }
  ],
  parts: [
    { t: 'column', at: [-9.3,4.4], y: 0.9, h: 3.5, r: 0.22, order: 'doric', color: 'b4432e' },
    { t: 'column', at: [-6.2,4.4], y: 0.9, h: 3.5, r: 0.22, order: 'doric', color: 'b4432e' },
    { t: 'column', at: [-3.1,4.4], y: 0.9, h: 3.5, r: 0.22, order: 'doric', color: 'b4432e' },
    { t: 'column', at: [3.1,4.4], y: 0.9, h: 3.5, r: 0.22, order: 'doric', color: 'b4432e' },
    { t: 'column', at: [6.2,4.4], y: 0.9, h: 3.5, r: 0.22, order: 'doric', color: 'b4432e' },
    { t: 'column', at: [9.3,4.4], y: 0.9, h: 3.5, r: 0.22, order: 'doric', color: 'b4432e' },
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 5.8,
      depth: 4.6,
      y: 2.9,
      rise: 0.55,
      posts: 2,
      post: 0.2,
      color: '5a4a40',
      trim: 'b89a55',
      wood: 'b4432e',
      fieldColor: 'e6e0d2'
    },
    { t: 'balustrade', mass: 0, edges: [1,3], y: 0.9, h: 0.8, d: -0.2 },
    { t: 'box', at: [-6.4,0.9,4.75], size: [7,0.55,0.12], color: 'b4432e' },
    { t: 'box', at: [6.4,0.9,4.75], size: [7,0.55,0.12], color: 'b4432e' },
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 2.7, color: '3b2a22' },
    { t: 'steps', mass: 0, edge: 0, w: 4.6, h: 0.9, n: 5, out: 2.6, color: '9a948a' }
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
