// Lismore Seminary: Kilcheran House on the island of Lismore, a Catholic seminary from 1803 to 1828: two white houses in line above the bay, with steep slate roofs, gray chimney stacks on the gables, round-headed dormers, a gabled porch and a garden wing with a bay window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lismore_seminary',
  title: 'Lismore Seminary',
  anchor: [-5.5354651,56.4907461],
  heading: 300,
  description: 'Kilcheran House on the island of Lismore, a Catholic seminary from 1803 to 1828: two white houses in line above the bay, with steep slate roofs, gray chimney stacks on the gables, round-headed dormers, a gabled porch and a garden wing with a bay window.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26,
    z: -14.3,
    step: 6,
    nx: 10,
    h: [-0.4,-0.3,-0.3,-0.3,-0.2,0,0.2,0.4,0.6,0.8,-0.4,-0.4,-0.3,-0.3,-0.1,0.1,0.3,0.5,0.7,0.9,-0.5,-0.4,-0.3,-0.3,-0.1,0.1,0.4,0.6,0.9,1.1,-0.5,-0.5,-0.3,-0.2,0,0.2,0.5,0.8,1.1,1.3,-0.6,-0.4,-0.3,-0.1,0.1,0.4,0.6,0.9,1.2,1.4,-0.5,-0.4,-0.3,0,0.2,0.5,0.7,1,1.3,1.5]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e8e6df', wall2: 'dedbd2', roof: '4a4b52', trim: 'd8d5cb', base: '8c887e', glass: '3c464c', door: '3f4a45' },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[0.1,3.9],[20.6,3.9],[20.6,-7.4],[0.1,-7.4]] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 6.4, w: 1.05, h: 0.55, head: 'flat', lights: [2,3], frame: 'f4f3ee', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 0.15, verge: 'none' }
    },
    {
      of: { ring: [[-16.2,2.8],[-3.9,2.8],[-3.9,-6.8],[-16.2,-6.8]] },
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 4, w: 1.05, h: 0.52, head: 'flat', lights: [2,3], frame: 'f4f3ee', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 40, over: 0.15, verge: 'none' }
    },
    {
      of: { ring: [[-3.9,2.2],[0.1,2.2],[0.1,-6.8],[-3.9,-6.8]] },
      h: 3.6,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.1, verge: 'none' }
    },
    {
      of: { ring: [[-1.9,9.3],[7.5,9.3],[7.5,3.9],[-1.9,3.9]] },
      h: 2.9,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 38, over: 0.15, verge: 'none' }
    },
    {
      of: { ring: [[-9.4,5.6],[-5.2,5.6],[-5.2,2.8],[-9.4,2.8]] },
      h: 2.7,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 38, over: 0.15, verge: 'none' }
    },
    {
      of: { ring: [[-21.6,8.7],[-13.3,8.7],[-13.3,0.9],[-21.6,0.9]] },
      h: 3.4,
      face: { style: 'cottage', bay: 4, w: 1.05, h: 0.4, head: 'flat', lights: [2,3], frame: 'f4f3ee', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 38, over: 0.15, verge: 'none' }
    },
    {
      of: { ring: [[-0.4,-7.4],[15.4,-7.4],[15.4,-9.9],[-0.4,-9.9]] },
      h: 3.2,
      face: { style: 'cottage', bay: 5, w: 1.05, h: 0.36, head: 'flat', lights: [2,3], frame: 'f4f3ee', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'shed', down: -90, pitch: 14, over: 0.1 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall', near: 1, at: [[5.4,7.35,1.8000000000000003,1.35,1.55,2.2,0]] },
    {
      t: 'prism',
      near: 1,
      of: { rect: [5.4,1.8000000000000003,1.35,2.2,0] },
      y: 8.9,
      h: 0.5,
      inset: 0.42,
      slot: 'roof',
      color: '4a4b52',
      top: '4a4b52'
    },
    {
      t: 'window',
      near: 1,
      at: [5.4,2.9000000000000004],
      deg: 0,
      y: 7.6499999999999995,
      w: 0.75,
      h: 1.25,
      head: 'round',
      frame: 'f4f3ee'
    },
    { t: 'boxes', slot: 'wall', near: 1, at: [[16.8,7.35,1.8000000000000003,1.35,1.55,2.2,0]] },
    {
      t: 'prism',
      near: 1,
      of: { rect: [16.8,1.8000000000000003,1.35,2.2,0] },
      y: 8.9,
      h: 0.5,
      inset: 0.42,
      slot: 'roof',
      color: '4a4b52',
      top: '4a4b52'
    },
    {
      t: 'window',
      near: 1,
      at: [16.8,2.9000000000000004],
      deg: 0,
      y: 7.6499999999999995,
      w: 0.75,
      h: 1.25,
      head: 'round',
      frame: 'f4f3ee'
    },
    { t: 'boxes', slot: 'wall', near: 1, at: [[-13,6.75,0.7000000000000001,1.35,1.55,2.2,0]] },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-13,0.7000000000000001,1.35,2.2,0] },
      y: 8.3,
      h: 0.5,
      inset: 0.42,
      slot: 'roof',
      color: '4a4b52',
      top: '4a4b52'
    },
    { t: 'window', near: 1, at: [-13,1.8], deg: 0, y: 7.05, w: 0.75, h: 1.25, head: 'round', frame: 'f4f3ee' },
    { t: 'boxes', slot: 'wall', near: 1, at: [[-7,6.75,0.7000000000000001,1.35,1.55,2.2,0]] },
    {
      t: 'prism',
      near: 1,
      of: { rect: [-7,0.7000000000000001,1.35,2.2,0] },
      y: 8.3,
      h: 0.5,
      inset: 0.42,
      slot: 'roof',
      color: '4a4b52',
      top: '4a4b52'
    },
    { t: 'window', near: 1, at: [-7,1.8], deg: 0, y: 7.05, w: 0.75, h: 1.25, head: 'round', frame: 'f4f3ee' },
    { t: 'boxes', slot: 'glass', near: 2, at: [[11.1,8.35,1.62,0.7,0.75,0.75,0]] },
    { t: 'prism', of: { ring: [[9.4,5.7],[13,5.7],[13,3.9],[9.4,3.9]] }, h: 2.1, color: 'e8e6df', top: 'e8e6df' },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4a4b52',
      faces: [
        [[9.15,1.98,6],[11.2,3.35,6],[11.2,3.35,3.9],[9.15,1.98,3.9]],
        [[11.2,3.35,6],[13.25,1.98,6],[13.25,1.98,3.9],[11.2,3.35,3.9]]
      ]
    },
    { t: 'sheet', slot: 'wall', color: 'e8e6df', one: false, faces: [[[9.4,2.05,5.68],[13,2.05,5.68],[11.2,3.25,5.68]]] },
    { t: 'boxes', slot: 'glass', near: 1, at: [[10.3,0.9,5.7,0.9,1.05,0.12,0],[12.1,0.9,5.7,0.9,1.05,0.12,0]] },
    { t: 'boxes', slot: 'door', near: 1, at: [[13.02,0.05,4.8,0.12,1.95,0.9,0]] },
    { t: 'prism', of: { ring: [[0.6,9.3],[1.3,10.5],[4.3,10.5],[5,9.3]] }, h: 0.7, color: 'e8e6df', top: 'e8e6df' },
    {
      t: 'prism',
      of: { ring: [[0.65,9.3],[1.33,10.45],[4.27,10.45],[4.95,9.3]] },
      y: 0.7,
      h: 1.75,
      slot: 'glass',
      color: '3c464c'
    },
    {
      t: 'prism',
      of: { ring: [[0.5,9.3],[1.24,10.62],[4.36,10.62],[5.1,9.3]] },
      y: 2.42,
      h: 0.75,
      inset: 0.6,
      slot: 'roof',
      color: '4a4b52',
      top: '4a4b52'
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f4f3ee',
      near: 1,
      at: [[0.62,0.7,9.34,0.14,1.75,0.14,0],[1.32,0.7,10.46,0.16,1.75,0.16,0],[2.8,0.7,10.46,0.12,1.75,0.12,0],[4.28,0.7,10.46,0.16,1.75,0.16,0],[4.98,0.7,9.34,0.14,1.75,0.14,0]]
    },
    {
      t: 'chimneys',
      at: [[0.75,-1.75,13.7,1.1,1.9,0],[19.95,-1.75,13.7,1.1,1.9,0],[-4.5,-2,12.2,1,1.7,0],[-15.6,-2,12.2,1,1.7,0],[-1.2,5.6,8,0.8,0.8,0]],
      pots: 2,
      color: '9a978f'
    }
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
