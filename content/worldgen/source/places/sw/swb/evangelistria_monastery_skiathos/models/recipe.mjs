// Evangelistria Monastery, Skiathos: Stone monastery round a paved court: tall wings with arched windows, a low slate-roofed wing with round-arched doors, a gate tower under red tiles and the cross-shaped church with an eight-sided drum and slate cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'evangelistria_monastery_skiathos',
  title: 'Evangelistria Monastery, Skiathos',
  anchor: [23.48039661,39.19026652],
  heading: 93.69138599,
  description: 'Stone monastery round a paved court: tall wings with arched windows, a low slate-roofed wing with round-arched doors, a gate tower under red tiles and the cross-shaped church with an eight-sided drum and slate cap.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-19.41,-13.05],[-19.69,18.52],[-13.19,18.56],[-13.14,-12.98]]}],
  parts: [],
  ground: {
    x: -24.4,
    z: -36.2,
    step: 6,
    nx: 10,
    h: [-5.8,-4.5,-3.3,-1.9,-0.6,0.7,1.8,3,4.2,5.4,-5.8,-4.6,-3.4,-2.1,-0.8,0.5,1.6,2.8,4.1,5.3,-5.7,-4.6,-3.4,-2.2,-0.9,0.4,1.5,2.7,4,5.3,-5.5,-4.4,-3.3,-2,-0.8,0.4,1.6,2.8,4.1,5.4,-5.2,-4.2,-3.1,-1.9,-0.7,0.5,1.6,2.8,4.1,5.4,-4.8,-3.7,-2.7,-1.6,-0.4,0.7,1.9,3.1,4.3,5.6,-4.2,-3.2,-2.2,-1.2,-0.1,1,2.2,3.3,4.5,5.8,-3.5,-2.6,-1.7,-0.7,0.4,1.4,2.5,3.6,4.8,6,-2.5,-1.8,-1,-0.1,1,2,3,4,5.1,6.2,-1.6,-0.9,-0.2,0.6,1.6,2.5,3.5,4.4,5.4,6.3,-0.5,0.1,0.6,1.3,2.1,2.9,3.8,4.6,5.4,6.3,0.7,1.1,1.5,2,2.7,3.3,4,4.7,5.5,6.3,2,2.2,2.5,2.8,3.3,3.8,4.3,4.8,5.5,6.3,3.6,3.6,3.6,3.7,4,4.2,4.5,5,5.5,6.2]
  }
};

const design = {
  tone: {
    wall: 'a3927a',
    trim: 'c9b9a0',
    roof: '7c7a74',
    roof2: 'a25a42',
    base: '8a7c68',
    glass: '2f353a',
    door: '4f3524',
    wall2: 'e6e2d8'
  },
  mat: { wall: 'stone_drywall', roof: 'slate', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [15,0.2,9.8,62.6,0] },
      h: 10,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 1, h: 0.52 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [1.6,-27,24,8.6,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5, slot: 'roof2' }
    },
    {
      of: { rect: [-0.8,25.6,21.8,11,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1, h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [-12,-17.6,15,8.8,0] },
      h: 6,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 0.9 },
      cornice: 'eaves',
      slot: 'wall2',
      roof: { type: 'hip', pitch: 22, over: 0.4, slot: 'roof2' }
    },
    {
      of: 'plan',
      h: 3.8,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1.6, h: 0.7, sillAt: 0.04 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 22, over: 0.5, dir: 90 }
    },
    {
      of: { rect: [-9,-27,7.4,9.4,0] },
      h: 9.6,
      floors: [5,4.6],
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 2.6, w: 0.8, rows: { "0": 'blank' } },
        "2": { style: 'arched', bay: 2.6, w: 0.8, rows: { "0": 'blank' } }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5, slot: 'roof2' },
      y: 0.02
    },
    {
      of: { rect: [-2.3,6.8,8.4,18.4,-3] },
      h: 5.6,
      face: { style: 'arched', bay: 4.6, w: 0.8, h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 25, over: 0.4, dir: 93 },
      y: 0.02
    },
    {
      of: { rect: [-2.2,4.6,11.6,6,-3] },
      h: 5.6,
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.45 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, over: 0.4, dir: 3 },
      y: 0.02
    },
    {
      of: { apse: [-1.7,-2.3,2.3,267,7,0.8] },
      h: 4.4,
      face: { style: 'arched', bay: 1.6, w: 0.5 },
      roof: { type: 'cone', rise: 1.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 5, edge: 2, y: 0, w: 3.2, h: 4.4, head: 'round', glass: '211d18', frame: '9a6a50' },
    {
      t: 'dome',
      at: [-2.2,4.6],
      y: 7,
      r: 2.6,
      drum: 4,
      rise: 1.5,
      n: 8,
      wins: 8,
      shape: 'cone',
      dome: '6c6a66',
      finial: 'cross'
    },
    {
      t: 'dome',
      at: [-2.7,12.8],
      y: 6.8,
      r: 1.5,
      drum: 2,
      rise: 1,
      n: 8,
      wins: 6,
      shape: 'cone',
      dome: '6c6a66',
      finial: 'cross'
    },
    { t: 'door', mass: 6, edge: 0, w: 1.5, h: 2.6, head: 'round' }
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
