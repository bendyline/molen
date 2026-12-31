// Walt Disney Family Museum: The Walt Disney Family Museum in a Presidio barracks: a long red brick range with arched white windows, a red tile hip roof with dormers, and a white columned porch along the whole front, with a glass pavilion added behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'walt_disney_family_museum',
  title: 'Walt Disney Family Museum',
  anchor: [-122.4587117,37.801374],
  heading: -59.036,
  description: 'The Walt Disney Family Museum in a Presidio barracks: a long red brick range with arched white windows, a red tile hip roof with dormers, and a white columned porch along the whole front, with a glass pavilion added behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9c4a36', trim: 'f2eee4', roof: 'a8432f', base: 'c9c2b2', glass: '39434b', door: '4a2a22' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,-1,45,33,0] },
      h: 10,
      floors: [4.8,5.2],
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.6, frame: 'f2eee4', surround: 'arch', trim: 'f2eee4' },
      base: false,
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30, over: 0.6, top: 15 }
    },
    {
      of: { rect: [0,-20,20,7,0] },
      h: 8.6,
      floors: 2,
      y: 0.02,
      face: { style: 'curtain', bay: 2.4 },
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edge: 0, y: 1.22, depth: 3.2, h: 3.5, bay: 3.2, r: 0.18, beam: 0.45, rise: 0.6, rail: true },
    { t: 'dormers', mass: 0, edge: 0, n: 4, w: 3.2, h: 1.5, in: 1.6, roof: 'hip' },
    { t: 'dormers', mass: 0, edge: 2, n: 3, w: 3.2, h: 1.5, in: 1.6, roof: 'hip' },
    { t: 'relief', mass: 0, edge: 0, x: 9.5, y: 2, w: 3, h: 2.6, d: 3.45, color: 'b8262c' },
    { t: 'relief', mass: 0, edge: 0, x: 35.5, y: 2, w: 3, h: 2.6, d: 3.45, color: 'b8262c' },
    { t: 'relief', mass: 0, edge: 0, y: 3.9, w: 5, h: 0.9, d: 3.45, color: '4a2a66' },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 5, h: 1.1, out: 5.2 },
    { t: 'chimneys', at: [[0,-1,17.2,0.9,2.4],[-13,-1,17,0.9,1.6],[13,-1,17,0.9,1.6]] }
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
