// Wan Chai Pier: The old Wan Chai ferry pier, a long two-deck landing on piles with green lower walls and white flat roofs that overhang the water. The shore here has since been reclaimed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wan_chai_pier',
  title: 'Wan Chai Pier',
  anchor: [114.176,22.2821],
  heading: 2,
  description: 'The old Wan Chai ferry pier, a long two-deck landing on piles with green lower walls and white flat roofs that overhang the water. The shore here has since been reclaimed.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: '2f7a64',
    wall2: 'eceae2',
    trim: 'f1efe8',
    roof: 'd9d7ce',
    base: '6b5a48',
    glass: '2c363c',
    door: '2b5f50',
    metal: '5a4a3c'
  },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', roof: 'metal_painted', trim: 'metal_painted', base: 'wood_plain' },
  masses: [
    {
      of: { rect: [0,0,64,16,0] },
      y: 1.6,
      h: 0.7,
      floors: 1,
      slot: 'base',
      color: '6b5a48',
      face: 'blank',
      roof: { type: 'flat', color: '8d8374' }
    },
    {
      of: { rect: [-20,0,23,14.4,0] },
      y: 2.3,
      h: 3,
      floors: 1,
      face: { style: 'modern', bay: 1.7, w: 1.15, h: 0.46, sillAt: 0.42, lights: [1,1] },
      roof: { type: 'flat', color: 'e4e2d9' }
    },
    {
      of: { rect: [-20,0,24.4,16,0] },
      y: 5.3,
      h: 1.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', color: 'e9e7df', parapet: 0.3 }
    },
    {
      of: { rect: [-19,-1,15,10.4,0] },
      y: 6.6,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'ribbon', h: 0.36 },
      cornice: 'modern',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [12,-1.4,39,10.4,0] },
      y: 2.3,
      h: 6,
      floors: 2,
      face: { style: 'modern', bay: 3.2, w: 2.3, h: 0.5, lights: [2,1] },
      faces: {  },
      slot: 'wall2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [12,0,40.6,15.6,0] },
      y: 8.3,
      h: 0.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', color: 'e4e2d9' }
    },
    {
      of: { rect: [12,0,40,15,0] },
      y: 5,
      h: 0.34,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', color: 'cfcdc4' }
    },
    {
      of: { rect: [9,-2.4,26,9,0] },
      y: 8.8,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'modern',
      roof: { type: 'shed', down: 90, rise: 1.6, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [0,-0.9,0], size: [61,2.52,13.4], slot: 'base', color: '2f2822' },
    { t: 'fins', mass: 0, edges: 'all', y: -4.4, h: 4.42, w: 0.34, d: 0.02, bay: 1.3, slot: 'base', color: '6b5846' },
    {
      t: 'colonnade',
      mass: 6,
      edges: [0,1],
      y: -2.7,
      h: 2.62,
      depth: 0.24,
      inset: 0.4,
      bay: 3.2,
      r: 0.12,
      beam: 0.08,
      roof: 0,
      color: '2f7a64',
      rail: 1,
      railColor: '2f7a64'
    },
    {
      t: 'colonnade',
      mass: 6,
      edges: [0,1],
      y: 0.36,
      h: 2.5,
      depth: 0.24,
      inset: 0.4,
      bay: 3.2,
      r: 0.1,
      beam: 0.42,
      roof: 0,
      color: 'f1efe8',
      rail: 1,
      railColor: '2f7a64'
    },
    { t: 'box', at: [-6,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [0.4,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [3.6,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [10,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [13.2,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [19.6,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [22.8,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'box', at: [29.2,5.7,7.36], size: [2.7,1.5,0.06], slot: 'trim', color: 'f4f3ee' },
    { t: 'bands', mass: 0, ys: [0.1], h: 0.5, out: 0.18, slot: 'base', color: '4d4136' },
    { t: 'door', mass: 1, edge: 3, w: 2.4, h: 2.2 }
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
