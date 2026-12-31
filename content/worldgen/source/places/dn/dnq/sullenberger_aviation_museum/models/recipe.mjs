// Sullenberger Aviation Museum: Main hall of the aviation museum beside Charlotte Douglas airport, which shows the Airbus A320 that ditched in the Hudson River in 2009. A wide hangar of pale metal panels with a lower glazed entrance side toward the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sullenberger_aviation_museum',
  title: 'Sullenberger Aviation Museum',
  anchor: [-80.933184,35.2244647],
  heading: 0.064267,
  description: 'Main hall of the aviation museum beside Charlotte Douglas airport, which shows the Airbus A320 that ditched in the Hudson River in 2009. A wide hangar of pale metal panels with a lower glazed entrance side toward the street.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.9,
    z: -38.1,
    step: 6,
    nx: 14,
    h: [4.4,4.4,4.2,3.8,3.5,3.2,2.9,2.6,2.5,2.4,2.1,1.6,1.2,0.2,4.4,4.3,4,3.6,3.2,2.9,2.5,2.2,2,1.8,1.5,1.1,0.6,-0.3,4.2,4,3.7,3.3,2.9,2.5,2.1,1.7,1.5,1.3,1,0.5,0.1,-0.7,4,3.7,3.4,2.9,2.4,2,1.6,1.2,1,0.8,0.4,0.1,-0.4,-1.1,3.8,3.5,3,2.5,2,1.5,1.1,0.7,0.5,0.2,-0.1,-0.4,-0.8,-1.4,3.6,3.2,2.6,2.1,1.6,1.1,0.7,0.4,0.1,-0.2,-0.5,-0.8,-1.2,-1.8,3.4,2.9,2.3,1.7,1.1,0.7,0.3,0,-0.3,-0.5,-0.9,-1.2,-1.6,-2.1,3.1,2.6,1.9,1.3,0.7,0.3,-0.1,-0.4,-0.6,-0.9,-1.2,-1.6,-2,-2.5,3,2.3,1.6,0.9,0.3,-0.1,-0.4,-0.7,-1,-1.3,-1.6,-1.9,-2.4,-2.9,2.7,2,1.3,0.6,0,-0.4,-0.8,-1.1,-1.4,-1.7,-2,-2.3,-2.7,-3.2,2.4,1.7,0.9,0.2,-0.4,-0.9,-1.3,-1.5,-1.8,-2,-2.4,-2.7,-3.1,-3.6,2.1,1.4,0.6,-0.2,-0.8,-1.3,-1.8,-2,-2.2,-2.4,-2.7,-3.1,-3.5,-4,1.8,1,0.2,-0.6,-1.2,-1.7,-2.3,-2.4,-2.6,-2.8,-3.1,-3.4,-3.9,-4.3,1.5,0.7,-0.1,-0.9,-1.6,-2.1,-2.7,-2.8,-3,-3.2,-3.5,-3.7,-4.1,-4.5]
  }
};

const design = {
  front: 3,
  tone: {
    wall: 'b9bec2',
    wall2: '3f4a55',
    roof: '9ea3a5',
    trim: 'e3e6e7',
    base: '8a8d8e',
    glass: '3b5566',
    door: '2f3a44',
    metal: '6a7277'
  },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [4.2,0,51.2,67.5,0] },
      h: 13.2,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'curtain', h: 0.16, sillAt: 0.72 } },
      base: { h: 1.2, out: 0.08 },
      cornice: 'modern',
      roof: { type: 'gable', dir: 0, pitch: 4.5, maxGable: 90, over: 0.4 }
    },
    {
      of: { rect: [-25.6,-6,8.6,55.4,0] },
      h: 6.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', h: 0.7, sillAt: 0.06, mullion: 2 },
      base: { h: 0.3, out: 0.05 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-25.6,27.7,8.6,12,0] },
      h: 10.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'fins', mass: 0, edges: [0,2], y: 1.3, h: 11.5, bay: 2.4, w: 0.22, d: 0.2, color: 'a7adb1' },
    { t: 'fins', mass: 0, edges: [1], y: 1.3, h: 7.8, bay: 2.4, w: 0.22, d: 0.2, color: 'a7adb1' },
    { t: 'relief', mass: 0, edge: 1, y: 0.1, w: 30, h: 8.6, d: 0.3, color: 'd5dadd' },
    { t: 'fins', mass: 0, edges: [3], y: 6.8, h: 5.9, bay: 2.4, w: 0.22, d: 0.12, color: 'a7adb1' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 26,
      y: 7.4,
      w: 42,
      h: 4.4,
      head: 'flat',
      lights: [14,2],
      surround: 'none',
      trim: 'e3e6e7'
    },
    { t: 'canopy', mass: 1, edge: 3, x: 47, w: 13, depth: 5, y: 4.4, thick: 0.4, posts: 3, r: 0.16, color: 'e3e6e7' },
    { t: 'door', mass: 1, edge: 3, x: 47, w: 4.6, h: 2.9, surround: 'none', lights: [4,2], color: '3b5566' },
    { t: 'relief', mass: 2, edge: 3, y: 6.6, w: 8.6, h: 1.3, d: 0.12, color: '2f6fa3' }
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
