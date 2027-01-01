// Grote or Jacobijnerkerk: The Grote or Jacobijnerkerk in Leeuwarden: a long brick Gothic church with a steep slate roof, a row of pointed side gables each with a tall white-framed window, a tall gabled end with a great blind arch and a slender spire on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grote_or_jacobijnerkerk',
  title: 'Grote or Jacobijnerkerk',
  anchor: [5.79743764,53.20416211],
  heading: 96.34019175,
  description: 'The Grote or Jacobijnerkerk in Leeuwarden: a long brick Gothic church with a steep slate roof, a row of pointed side gables each with a tall white-framed window, a tall gabled end with a great blind arch and a slender spire on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a9775a', trim: 'cbbfa6', roof: '454b54', base: '7d5a48', glass: '2c3440', door: '7a4a2a' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [-4.4,5.4,16,50,0] },
      h: 10.5,
      floors: 1,
      face: {
        style: 'arched',
        w: 3.4,
        h: 0.68,
        sillAt: 0.14,
        surround: 'arch',
        trim: 'cbbfa6',
        frame: 'e8e4da',
        lights: [4,8],
        bay: 9.8
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [8.2,8.5,9.4,39.4,0] },
      h: 9.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 25, top: 1.5 }
    },
    {
      of: { rect: [8.4,23.099999999999998,10.2,9.6,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          n: 1,
          w: 3.4,
          h: 0.68,
          sillAt: 0.14,
          surround: 'arch',
          trim: 'cbbfa6',
          frame: 'e8e4da',
          lights: [4,8]
        }
      },
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [8.4,13.3,10.2,9.6,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          n: 1,
          w: 3.4,
          h: 0.68,
          sillAt: 0.14,
          surround: 'arch',
          trim: 'cbbfa6',
          frame: 'e8e4da',
          lights: [4,8]
        }
      },
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [8.4,3.5,10.2,9.6,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          n: 1,
          w: 3.4,
          h: 0.68,
          sillAt: 0.14,
          surround: 'arch',
          trim: 'cbbfa6',
          frame: 'e8e4da',
          lights: [4,8]
        }
      },
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [8.4,-6.3,10.2,9.6,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'arched',
          n: 1,
          w: 3.4,
          h: 0.68,
          sillAt: 0.14,
          surround: 'arch',
          trim: 'cbbfa6',
          frame: 'e8e4da',
          lights: [4,8]
        }
      },
      cornice: 'none',
      y: 0.02,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-2.8,-15,12.6,10,0] },
      h: 9.6,
      floors: 1,
      face: {
        style: 'arched',
        n: 1,
        w: 3.4,
        h: 0.68,
        sillAt: 0.14,
        surround: 'arch',
        trim: 'cbbfa6',
        frame: 'e8e4da',
        lights: [4,8]
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 50 }
    },
    {
      of: { rect: [-9,31.2,6,2.6,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-10.4,-19.4],[-10.4,-27],[-7.4,-31.6],[-1.4,-31.6],[1.6,-27],[1.6,-19.4]] },
      y: 0.03,
      h: 10.4,
      floors: 1,
      face: {
        style: 'arched',
        w: 2,
        h: 0.68,
        sillAt: 0.14,
        surround: 'arch',
        trim: 'cbbfa6',
        frame: 'e8e4da',
        lights: [4,8],
        bay: 4.6
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 52, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 4.6,
      w: 4.6,
      h: 11.4,
      head: 'pointed',
      glass: '9a6a52',
      frame: 'b98a6c',
      trim: 'cbbfa6',
      lights: [4,2]
    },
    { t: 'rose', mass: 0, edge: 0, y: 17.6, r: 1.1, petals: 8 },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.4, head: 'round', surround: 'arch' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.14,
      y: 2.2,
      w: 2.6,
      h: 6.4,
      head: 'round',
      trim: 'cbbfa6',
      frame: 'e8e4da',
      lights: [3,6]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.86,
      y: 2.2,
      w: 2.6,
      h: 6.4,
      head: 'round',
      trim: 'cbbfa6',
      frame: 'e8e4da',
      lights: [3,6]
    },
    { t: 'buttresses', mass: 0, edges: [0], n: 4, w: 0.8, d: 0.8, h: 10.5 },
    { t: 'box', at: [13.8,0,18.3], size: [0.8,8.6,0.9], color: 'a9775a', deg: 0 },
    { t: 'box', at: [13.8,0,8.5], size: [0.8,8.6,0.9], color: 'a9775a', deg: 0 },
    { t: 'box', at: [13.8,0,-1.3], size: [0.8,8.6,0.9], color: 'a9775a', deg: 0 },
    {
      t: 'turned',
      at: [-4.4,-4],
      color: 'b9bcbc',
      layers: [[19.6,1.3],[23.4,1.2],[23.8,1.5],[24.2,1],[27,0.95],[27.3,1.15],[34.8,0.06]]
    },
    { t: 'finial', at: [-4.4,-4], y: 34.7, h: 1.6, kind: 'vane' }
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
