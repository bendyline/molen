// Susendal Church: Log church of golden-brown timber with steep slate roofs, a porch on posts at the gable and a square wooden tower with a dark pointed spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'susendal_church',
  title: 'Susendal Church',
  anchor: [14.0133262,65.3946285],
  heading: 153,
  description: 'Log church of golden-brown timber with steep slate roofs, a porch on posts at the gable and a square wooden tower with a dark pointed spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  gutter: false,
  tone: { wall: '9a6a3c', wall2: '8a5c34', roof: '666b70', trim: '6e4526', base: '77736c', door: '4a2f1c', glass: '2f3a42' },
  mat: { wall: 'wood_log', wall2: 'wood_vertical', roof: 'slate', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.7,0.85,11.4,17.8,0] },
      h: 4.2,
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.05,
        h: 0.42,
        sillAt: 0.34,
        lights: [3,3],
        surround: 'flat',
        trim: 'd9cdb5',
        frame: 'd9cdb5'
      },
      base: { h: 0.55, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.6, verge: 'board', gableColor: '8a5c34' }
    },
    {
      of: { rect: [-0.85,-9.75,8.1,3.5,0] },
      h: 3.7,
      face: {
        style: 'cottage',
        bay: 3,
        w: 0.8,
        h: 0.42,
        sillAt: 0.34,
        lights: [3,3],
        surround: 'flat',
        trim: 'd9cdb5',
        frame: 'd9cdb5'
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.5, verge: 'board', gableColor: '8a5c34' },
      y: 0.02
    },
    {
      of: { rect: [-0.55,11.65,7.3,3.9,0] },
      h: 3.6,
      face: {
        style: 'cottage',
        bay: 3,
        w: 0.8,
        h: 0.42,
        sillAt: 0.34,
        lights: [3,3],
        surround: 'flat',
        trim: 'd9cdb5',
        frame: 'd9cdb5'
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.5, verge: 'board', gableColor: '8a5c34' },
      y: 0.03
    },
    {
      of: { rect: [-0.6,10.2,3.7,3.7,0] },
      h: 10.8,
      face: 'blank',
      slot: 'wall2',
      cornice: 'eaves',
      roof: { type: 'flat' },
      y: 0.04
    }
  ],
  parts: [
    { t: 'turned', at: [-0.6,10.2], n: 4, deg: 45, layers: [[10.7,3.25],[11.6,2.2],[17.6,0.06]], slot: 'roof' },
    { t: 'finial', at: [-0.6,10.2], y: 17.5, kind: 'vane', h: 1.3 },
    { t: 'box', at: [1.27,8.6,10.2], size: [0.06,1.1,1], color: '3a2a1c' },
    { t: 'box', at: [-2.47,8.6,10.2], size: [0.06,1.1,1], color: '3a2a1c' },
    {
      t: 'portico',
      mass: 1,
      edge: 2,
      w: 2.8,
      depth: 1.6,
      h: 2.6,
      n: 2,
      r: 0.13,
      order: 'square',
      ped: 1.3,
      rows: 1,
      y: 0.2
    },
    { t: 'door', mass: 1, edge: 2, w: 1.3, h: 2.1, y: 0.2, surround: 'flat' },
    { t: 'window', mass: 1, edge: 2, w: 0.7, h: 0.7, y: 4.4, head: 'round', surround: 'flat', trim: '6e4526' }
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
