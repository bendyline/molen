// National Library of Wales: The National Library of Wales above Aberystwyth: a long front of pale granite and Portland stone between two taller end pavilions, each with one great round-headed window, behind which spread plainer stack blocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_library_of_wales',
  title: 'National Library of Wales',
  anchor: [-4.06782437,52.4145114],
  heading: -5.29,
  description: 'The National Library of Wales above Aberystwyth: a long front of pale granite and Portland stone between two taller end pavilions, each with one great round-headed window, behind which spread plainer stack blocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -78.9,
    z: -50.2,
    step: 7,
    nx: 24,
    h: [-7.2,-6.2,-5.2,-4.1,-3.3,-2.6,-2.2,-1.8,-1.6,-1.6,-1.6,-1.7,-1.8,-1.8,-1.9,-1.9,-1.7,-1.6,-1.3,-1,-0.8,-0.4,-0.1,0.3,-7.2,-6.1,-5.1,-4.1,-3.2,-2.4,-2,-1.6,-1.4,-1.3,-1.2,-1.4,-1.4,-1.5,-1.5,-1.5,-1.4,-1.3,-1.1,-0.8,-0.6,-0.2,0.1,0.4,-7.3,-6.2,-5.1,-4,-3.1,-2.4,-1.8,-1.4,-1.1,-1,-0.9,-1,-1.1,-1.2,-1.2,-1.2,-1.1,-1,-0.9,-0.6,-0.4,-0.1,0.2,0.5,-7.4,-6.3,-5.1,-4,-3.1,-2.3,-1.6,-1.2,-0.8,-0.7,-0.7,-0.7,-0.8,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.4,-0.2,0,0.3,0.5,-7.6,-6.4,-5.2,-4.1,-3.1,-2.2,-1.5,-1,-0.6,-0.5,-0.5,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.4,-0.3,-0.1,0.1,0.3,0.5,-7.7,-6.5,-5.3,-4.2,-3.2,-2.2,-1.4,-0.9,-0.5,-0.4,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.2,0.4,0.6,-7.9,-6.7,-5.4,-4.3,-3.3,-2.3,-1.4,-0.9,-0.5,-0.2,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0.1,0.2,0.2,0.4,0.6,-8.2,-6.8,-5.6,-4.4,-3.4,-2.3,-1.4,-0.9,-0.4,-0.2,-0.1,0,0,0,0,0,0,0,0.1,0.2,0.3,0.3,0.4,0.6,-8.3,-7,-5.7,-4.5,-3.4,-2.4,-1.5,-0.9,-0.4,-0.1,0,0.1,0.2,0.2,0.2,0.2,0.1,0.1,0.2,0.2,0.3,0.4,0.5,0.6,-8.5,-7.1,-5.8,-4.7,-3.5,-2.5,-1.6,-0.9,-0.5,-0.1,0,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.4,0.5,0.6,-8.6,-7.2,-5.9,-4.7,-3.6,-2.7,-1.8,-1.1,-0.6,-0.2,0,0.1,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.4,-8.7,-7.3,-6,-4.9,-3.8,-2.8,-2,-1.2,-0.7,-0.4,-0.2,0,0.1,0.1,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,-8.9,-7.5,-6.2,-5.1,-4.1,-3,-2.2,-1.5,-1,-0.6,-0.4,-0.2,-0.1,0,0.1,0,0,0,0,-0.1,-0.1,-0.1,0,0,-9.1,-7.7,-6.4,-5.4,-4.3,-3.3,-2.5,-1.8,-1.3,-0.9,-0.6,-0.4,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.4,-0.4,-0.4,-0.4,-0.3,-9.4,-8,-6.7,-5.6,-4.6,-3.7,-2.9,-2.2,-1.7,-1.3,-0.9,-0.7,-0.6,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-0.7,-9.7,-8.3,-7,-6,-5,-4,-3.3,-2.7,-2.2,-1.7,-1.3,-1.1,-1,-0.8,-0.8,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.3,-1.3,-1.2,-10.1,-8.7,-7.5,-6.4,-5.4,-4.5,-3.7,-3.1,-2.6,-2.2,-1.8,-1.6,-1.4,-1.3,-1.3,-1.3,-1.3,-1.4,-1.6,-1.7,-1.7,-1.8,-1.8,-1.8]
  }
};

const design = {
  front: 3,
  tone: { wall: 'c9c1ac', trim: 'ddd6c2', roof: '7c7a74', base: 'a59e8c', glass: '39434c', door: '45382c' },
  mat: { wall: 'stone_granite', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-62.5,13.5,15,51,0] },
      h: 16.5,
      floors: [4.6,4.4,4.4,3.1],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.6,
        h: 0.68,
        rows: { "0": { surround: 'none', h: 0.55 }, "3": { h: 0.45, surround: 'flat' } }
      },
      base: { h: 2, out: 0.3 },
      courses: [1,3],
      cornice: 'classical',
      pilasters: { bay: 4.2, w: 0.7, d: 0.3, y: 4.6, edges: [3] },
      roof: { type: 'flat', parapet: 1.5 }
    },
    {
      of: { rect: [-62.5,-19.7,21,17.4,0] },
      h: 19.5,
      floors: [4.6,11,3.9],
      face: { style: 'classical', bay: 5, w: 1.5, h: 0.6, rows: { "1": { h: 0.8, head: 'round', w: 3.2, n: 1 }, "2": 'blank' } },
      base: { h: 2, out: 0.3 },
      courses: [1,2],
      cornice: 'classical',
      pilasters: { bay: 8, w: 1.4, d: 0.4, y: 4.6 },
      roof: { type: 'flat', parapet: 1.8 },
      y: 0.02
    },
    {
      of: { rect: [-62.5,46,21,18,0] },
      h: 19.5,
      floors: [4.6,11,3.9],
      face: { style: 'classical', bay: 5, w: 1.5, h: 0.6, rows: { "1": { h: 0.8, head: 'round', w: 3.2, n: 1 }, "2": 'blank' } },
      base: { h: 2, out: 0.3 },
      courses: [1,2],
      cornice: 'classical',
      pilasters: { bay: 8, w: 1.4, d: 0.4, y: 4.6 },
      roof: { type: 'flat', parapet: 1.8 },
      y: 0.04
    },
    {
      of: { rect: [9,47.5,128,15,0] },
      h: 12,
      floors: 3,
      face: { style: 'classical', bay: 5, w: 1.6, surround: 'none' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-5,6.5,100,67,0] },
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [1.5,-36.5,23,19,0] },
      h: 14,
      floors: 3,
      face: 'modern',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [54,8,18,64,0] },
      h: 11,
      floors: 3,
      face: 'modern',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.06
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 3, w: 12, depth: 1.6, h: 8.6, n: 4, order: 'doric', ped: 0, steps: 8, y: 4.6 },
    { t: 'door', mass: 0, edge: 3, w: 3, h: 4.2, y: 4.6, steps: 0 },
    { t: 'steps', mass: 0, edge: 3, w: 16, n: 8 },
    { t: 'boxes', slot: 'trim', at: [[-70.4,18,13.5,1.4,2,13]] },
    { t: 'flag', at: [-60,-19], y: 21, h: 8, color: '2f7a48' },
    { t: 'flag', at: [-60,46], y: 21, h: 8, color: 'b0302c' }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
