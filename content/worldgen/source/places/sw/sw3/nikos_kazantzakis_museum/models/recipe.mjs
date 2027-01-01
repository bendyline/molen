// Nikos Kazantzakis Museum: A writer's museum of white blocks around a rust-colored louvred screen with his signature.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nikos_kazantzakis_museum',
  title: 'Nikos Kazantzakis Museum',
  anchor: [25.209375,35.23484722],
  heading: 0,
  description: 'A writer\'s museum of white blocks around a rust-colored louvred screen with his signature.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -25.1,
    z: -22.3,
    step: 6,
    nx: 7,
    h: [-0.4,0.2,0.8,1.3,1.8,2.3,2.7,-0.8,-0.1,0.4,0.9,1.3,1.7,2.1,-1.2,-0.5,-0.1,0.4,0.8,1.2,1.5,-1.7,-1.1,-0.6,-0.1,0.3,0.7,1.1,-2.2,-1.6,-1.1,-0.7,-0.2,0.2,0.6,-2.8,-2.2,-1.7,-1.2,-0.8,-0.4,0]
  }
};

const design = {
  tone: { wall: 'e8e5de', wall2: '7a4a3c', trim: 'd8d4ca', base: 'c9bfae', roof: 'b8b2a6', glass: '2d3338', door: '3a3430' },
  mat: { wall: 'plaster_lime', wall2: 'wood_vertical', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-5,-15],[-13.6,-15],[-13.6,-5],[-5,-5]] },
      h: 9.4,
      floors: 3,
      face: { style: 'modern', bay: 3.4, w: 1.1, h: 0.45, sillAt: 0.3, frame: 'e8e5de' },
      faces: { "2": 'blank' },
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[3,-13],[-5,-13],[-5,-6],[3,-6]] },
      h: 7.6,
      floors: 2,
      y: 0.02,
      face: { style: 'modern', bay: 3.4, w: 1.1, h: 0.45, sillAt: 0.3, frame: 'e8e5de' },
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[-13.6,-13],[-21,-13],[-21,-4],[-13.6,-4]] },
      h: 3.8,
      floors: 1,
      y: 0.02,
      face: { style: 'curtain', h: 0.7 },
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { ring: [[-13.6,-18],[-18,-18],[-18,-13],[-13.6,-13]] },
      h: 6.4,
      floors: 2,
      y: 0.02,
      face: { style: 'modern', bay: 3.4, w: 1.1, h: 0.45, sillAt: 0.3, frame: 'e8e5de' },
      roof: { type: 'hip', pitch: 24, over: 0.3, color: 'a8583e' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall2', color: '7a4a3c', at: [[-9.3,2.8,-4.85,6.6,7.1,0.3]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5c372c',
      at: [[-9.3,3,-4.66,6.62,0.12,0.08],[-9.3,3.42,-4.66,6.62,0.12,0.08],[-9.3,3.84,-4.66,6.62,0.12,0.08],[-9.3,4.26,-4.66,6.62,0.12,0.08],[-9.3,4.68,-4.66,6.62,0.12,0.08],[-9.3,5.1,-4.66,6.62,0.12,0.08],[-9.3,5.52,-4.66,6.62,0.12,0.08],[-9.3,5.94,-4.66,6.62,0.12,0.08],[-9.3,6.36,-4.66,6.62,0.12,0.08],[-9.3,6.78,-4.66,6.62,0.12,0.08],[-9.3,7.2,-4.66,6.62,0.12,0.08],[-9.3,7.62,-4.66,6.62,0.12,0.08],[-9.3,8.04,-4.66,6.62,0.12,0.08],[-9.3,8.46,-4.66,6.62,0.12,0.08],[-9.3,8.88,-4.66,6.62,0.12,0.08],[-9.3,9.3,-4.66,6.62,0.12,0.08]],
      near: 2
    },
    {
      t: 'rods',
      color: 'f4f2ec',
      near: 1,
      lines: [
        [[-10.75,7.9,-4.55],[-10.45,5.4,-4.55],0.06],
        [[-10.45,5.4,-4.55],[-10.3,6.3,-4.55],0.06],
        [[-10.3,6.3,-4.55],[-9.6,7.6,-4.55],0.06],
        [[-9.6,7.6,-4.55],[-10.2,6.2,-4.55],0.06],
        [[-10.2,6.2,-4.55],[-9.5,5.2,-4.55],0.06],
        [[-9.5,5.2,-4.55],[-9.2,5.9,-4.55],0.06],
        [[-9.2,5.9,-4.55],[-8.9,5.3,-4.55],0.06],
        [[-8.9,5.3,-4.55],[-8.7,6.5,-4.55],0.06],
        [[-8.7,6.5,-4.55],[-8.5,5.3,-4.55],0.06],
        [[-8.5,5.3,-4.55],[-8.2,5.8,-4.55],0.06],
        [[-8.2,5.8,-4.55],[-7.9,5.2,-4.55],0.06],
        [[-7.9,5.2,-4.55],[-7.6,7.2,-4.55],0.06],
        [[-7.6,7.2,-4.55],[-7.4,4.6,-4.55],0.06],
        [[-7.4,4.6,-4.55],[-7,5.6,-4.55],0.06]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '6e2f3a', at: [[-12,0,-4.9,2.2,4.6,0.2]], near: 1 },
    { t: 'chimneys', at: [[-6,-9,11.6,0.9,0.7]], color: 'e8e5de' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.6, w: 2.4, depth: 0.8, y: 3.9 },
    { t: 'door', mass: 0, edge: 2, u: 0.12, w: 1.3, h: 2.6, steps: 0, head: 'flat' },
    { t: 'canopy', mass: 2, edge: 2, w: 6.4, depth: 1.8, y: 3 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfc8ba',
      at: [[-16,0,-1.4,9,0.18,0.5],[-16,0,-1.9,9,0.36,0.5],[-16,0,-2.4,9,0.54,0.5],[-16,0,-2.9,9,0.72,0.5]],
      near: 1
    },
    { t: 'statue', at: [-9.5,-2.2], h: 2, pedestal: [0.7,0.3], color: '5a3f30' },
    { t: 'statue', at: [-7.8,-2.2], h: 2, pedestal: [0.7,0.3], color: '5a3f30' }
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
