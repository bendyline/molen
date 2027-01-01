// Barnwell Priory: The Cellarer's Chequer, the one building left of the priory: a small square block of rough pale stone with brick patched buttresses, blocked arched windows, a great round arched door and a hipped tile roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barnwell_priory',
  title: 'Barnwell Priory',
  anchor: [0.13904709,52.20959208],
  heading: 60.9453959,
  description: 'The Cellarer\'s Chequer, the one building left of the priory: a small square block of rough pale stone with brick patched buttresses, blocked arched windows, a great round arched door and a hipped tile roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.5,-4.72],[-4.85,-4.47],[-4.53,5.13],[4.82,4.87]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'b5a380', trim: 'c9b896', roof: '8a5644', base: '97856a', door: '4a3a30', glass: '2a2723' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: '2e2a28',
      roof: { type: 'hip', pitch: 33, over: 0.35, color: '8a5644' }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[5.1,0,4.4,0.75,3.6,1,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[4.2,0,5.3,1,3.6,0.75,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[4.87,0,4.4,0.34,5,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[4.2,0,5.07,0.8,5,0.34,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[5.05,0,-4.1000000000000005,0.75,3.6,1,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[4.15,0,-5,1,3.6,0.75,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[4.82,0,-4.1000000000000005,0.34,5,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[4.15,0,-4.7700000000000005,0.8,5,0.34,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[-4.949999999999999,0,4.45,0.75,3.6,1,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[-4.05,0,5.35,1,3.6,0.75,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[-4.72,0,4.45,0.34,5,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[-4.05,0,5.12,0.8,5,0.34,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[-5.1,0,-3.95,0.75,3.6,1,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[-4.2,0,-4.85,1,3.6,0.75,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[-4.87,0,-3.95,0.34,5,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[-4.2,0,-4.62,0.8,5,0.34,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[-1,0,-4.95,0.9,3.4,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: '8e5c48', at: [[1.6,0,5.35,0.9,3.4,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'c9b896', at: [[-5.05,0,0.2,0.8,3.4,0.9,0]] },
    { t: 'door', at: [4.85,0.6], deg: -90, w: 2.5, h: 3.9, head: 'round', surround: 'arch', color: '4a3a30' },
    { t: 'boxes', near: 1, slot: 'wall', color: 'a18d6c', at: [[4.819999999999999,1.9,-2.9,0.9,2.3,0.1,-90]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall',
      color: 'c9b896',
      at: [[4.85,1.9,-2.3499999999999996,0.2,2.3,0.16,-90],[4.85,1.9,-3.45,0.2,2.3,0.16,-90],[4.85,4.3,-2.6,0.5,0.22,0.16,-90],[4.85,4.3,-3.1999999999999997,0.5,0.22,0.16,-90],[4.85,4.55,-2.9,0.3,0.2,0.16,-90],[4.859999999999999,1.72,-2.9,1.4,0.18,0.2,-90]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'a18d6c', at: [[1.9,1.9,5.119999999999999,0.9,2.3,0.1,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall',
      color: 'c9b896',
      at: [[1.3499999999999999,1.9,5.1499999999999995,0.2,2.3,0.16,0],[2.45,1.9,5.1499999999999995,0.2,2.3,0.16,0],[1.5999999999999999,4.3,5.1499999999999995,0.5,0.22,0.16,0],[2.1999999999999997,4.3,5.1499999999999995,0.5,0.22,0.16,0],[1.9,4.55,5.1499999999999995,0.3,0.2,0.16,0],[1.9,1.72,5.159999999999999,1.4,0.18,0.2,0]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'a18d6c', at: [[-2.2,1.9,5.119999999999999,0.9,2.3,0.1,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall',
      color: 'c9b896',
      at: [[-2.75,1.9,5.1499999999999995,0.2,2.3,0.16,0],[-1.6500000000000001,1.9,5.1499999999999995,0.2,2.3,0.16,0],[-2.5,4.3,5.1499999999999995,0.5,0.22,0.16,0],[-1.9000000000000001,4.3,5.1499999999999995,0.5,0.22,0.16,0],[-2.2,4.55,5.1499999999999995,0.3,0.2,0.16,0],[-2.2,1.72,5.159999999999999,1.4,0.18,0.2,0]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'a18d6c', at: [[-4.739999999999999,1.9,1.8,0.9,2.3,0.1,90]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall',
      color: 'c9b896',
      at: [[-4.77,1.9,1.25,0.2,2.3,0.16,90],[-4.77,1.9,2.35,0.2,2.3,0.16,90],[-4.77,4.3,1.5,0.5,0.22,0.16,90],[-4.77,4.3,2.1,0.5,0.22,0.16,90],[-4.77,4.55,1.8,0.3,0.2,0.16,90],[-4.779999999999999,1.72,1.8,1.4,0.18,0.2,90]]
    },
    { t: 'boxes', near: 1, slot: 'wall', color: 'a18d6c', at: [[-4.739999999999999,1.9,-2,0.9,2.3,0.1,90]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'wall',
      color: 'c9b896',
      at: [[-4.77,1.9,-2.55,0.2,2.3,0.16,90],[-4.77,1.9,-1.45,0.2,2.3,0.16,90],[-4.77,4.3,-2.3,0.5,0.22,0.16,90],[-4.77,4.3,-1.7,0.5,0.22,0.16,90],[-4.77,4.55,-2,0.3,0.2,0.16,90],[-4.779999999999999,1.72,-2,1.4,0.18,0.2,90]]
    },
    {
      t: 'turned',
      at: [5.1,4.4],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'c9b896',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [4.2,5.3],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8e5c48',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [5.05,-4.1000000000000005],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'c9b896',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [4.15,-5],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8e5c48',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [-4.949999999999999,4.45],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'c9b896',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [-4.05,5.35],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8e5c48',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [-5.1,-3.95],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'c9b896',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    {
      t: 'turned',
      at: [-4.2,-4.85],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8e5c48',
      near: 1,
      layers: [[3.6,0.55],[4.3,0.08]]
    },
    { t: 'bands', mass: 0, ys: [1.5], h: 0.22, out: 0.04, color: '9c8262' },
    { t: 'bands', mass: 0, ys: [3.9], h: 0.14, out: 0.03, color: 'a4785a' }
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
