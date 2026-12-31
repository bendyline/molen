// Goulandris Museum of Contemporary Art: The B. and E. Goulandris museum in Pangrati: an ochre neoclassical house with white window frames, a marble-slabbed balcony and iron rails, with a taller plain stone-clad new wing and glazed roof storey behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'goulandris_museum_of_contemporary_art',
  title: 'Goulandris Museum of Contemporary Art',
  anchor: [23.74282586,37.96980329],
  heading: -32.905,
  description: 'The B. and E. Goulandris museum in Pangrati: an ochre neoclassical house with white window frames, a marble-slabbed balcony and iron rails, with a taller plain stone-clad new wing and glazed roof storey behind it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.8,
    z: -17.5,
    step: 6,
    nx: 9,
    h: [-2.2,-1.8,-1.4,-1.1,-0.9,-0.6,-0.4,-0.2,0,-1.9,-1.6,-1.2,-0.8,-0.5,-0.3,-0.1,0.2,0.4,-1.6,-1.3,-0.9,-0.6,-0.2,0.1,0.3,0.6,0.9,-1.3,-1,-0.6,-0.2,0.1,0.5,0.8,1.1,1.4,-1.1,-0.7,-0.3,0.1,0.6,1,1.3,1.7,2,-0.7,-0.3,0.1,0.6,1.1,1.5,1.9,2.3,2.7,-0.2,0.2,0.6,1.1,1.6,2.1,2.5,2.9,3.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd6ae6e', wall2: 'a88a6a', trim: 'eee6d4', roof: '8a857c', base: 'b0a080', glass: '2e3a42', door: '3a3a34' },
  mat: { wall: 'plaster_lime', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_marble' },
  masses: [
    {
      of: { ring: [[-18,-12.6],[-15.9,12.3],[-7,12],[-9.1,-12.8]], holes: [] },
      h: 13.4,
      floors: [5,4.4,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.4,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        trim: 'eee6d4',
        frame: 'eee6d4',
        rows: { "2": { surround: 'lintel' } }
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'eee6d4',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-9.1,-12.8],[-7,12],[3.2,12.9],[2.8,1.7],[18,1.2],[18.1,-9.4],[1.9,-9],[1.7,-13]], holes: [] },
      h: 21,
      floors: 5,
      slot: 'wall2',
      face: { style: 'slits', bay: 4.4, w: 0.8, h: 0.6 },
      courses: [1,2,3,4],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-2.6,-0.4,8,18,-3] },
      y: 21,
      h: 3.2,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.42, w: 1.9, h: 3.6, head: 'round' },
    { t: 'balcony', mass: 0, edge: 0, u: 0.14, y: 5, w: 2.8, depth: 0.9 },
    { t: 'balcony', mass: 0, edge: 0, u: 0.42, y: 5, w: 2.8, depth: 0.9 },
    { t: 'balcony', mass: 0, edge: 0, u: 0.78, y: 5, w: 7.6, depth: 1 },
    { t: 'balcony', mass: 0, edge: 0, u: 0.42, y: 9.4, w: 2.6, depth: 0.7 },
    { t: 'relief', mass: 0, edge: 0, u: 0.96, w: 1.2, y: 7, h: 5.6, d: 0.5, color: '1f3052' }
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
