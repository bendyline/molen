// Hundred Oaks Castle: Hundred Oaks Castle at Winchester, Tennessee: a brick Gothic Revival house with a very tall round crenellated tower, a front porch of broad arches under a gallery of small arches, a steep roof with pointed dormers and crow-stepped gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hundred_oaks_castle',
  title: 'Hundred Oaks Castle',
  anchor: [-86.1225,35.1794444],
  heading: 6,
  description: 'Hundred Oaks Castle at Winchester, Tennessee: a brick Gothic Revival house with a very tall round crenellated tower, a front porch of broad arches under a gallery of small arches, a steep roof with pointed dormers and crow-stepped gables.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.3,
    z: -14.3,
    step: 6,
    nx: 11,
    h: [0.4,0.3,0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-1,0.5,0.4,0.2,0,-0.1,-0.3,-0.5,-0.6,-0.8,-0.9,-1,0.5,0.4,0.3,0.1,-0.1,-0.3,-0.5,-0.6,-0.8,-0.9,-1,0.5,0.5,0.3,0.2,0,-0.3,-0.5,-0.7,-0.8,-0.9,-1,0.5,0.5,0.3,0.1,-0.1,-0.4,-0.6,-0.8,-0.9,-1.1,-1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '96604c', trim: 'b9a692', base: '80685a', roof: '4e4c4e', glass: '272e33', door: 'd8d2c4' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-4.5,36,11,0] },
      h: 8.8,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        head: 'segment',
        surround: 'hood',
        lights: [2,3],
        trim: 'b9a692',
        frame: 'e0dcd0'
      },
      base: { h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, over: 0.3 }
    },
    {
      of: { rect: [12.6,-0.4,6,8,0] },
      y: 0.02,
      h: 11.4,
      floors: 3,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        head: 'segment',
        surround: 'hood',
        lights: [2,3],
        trim: 'b9a692',
        frame: 'e0dcd0'
      },
      base: { h: 0.6 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 45, verge: 'stepped', dir: 90 }
    },
    {
      of: { rect: [20.2,-3,9.4,9,0] },
      y: 0.04,
      h: 6.4,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        head: 'segment',
        surround: 'hood',
        lights: [2,3],
        trim: 'b9a692',
        frame: 'e0dcd0'
      },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 50, verge: 'coped', dir: 90 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 0, x: 0, u0: 1, u1: 26.6, depth: 3, h: 4.6, n: 5, w: 4, open: 3.8, thick: 0.45 },
    { t: 'arcade', mass: 0, edge: 0, u0: 1, u1: 26.6, depth: 3, y: 4.6, h: 3.6, n: 11, w: 1.65, open: 2.8, thick: 0.4 },
    { t: 'box', at: [-4.2,4.45,2.5], size: [25.8,0.3,3.2], color: 'b9a692', deg: 0 },
    { t: 'box', at: [-4.2,8.2,2.5], size: [26,0.5,3.4], color: '4e4c4e', deg: 0 },
    { t: 'tower', at: [-10.5,0.6], r: 3.4, n: 12, h: 22.5, stages: [1], belfry: false, top: 'crenel' },
    { t: 'bands', mass: 0, ys: [8.3], h: 0.25, color: 'b9a692' },
    { t: 'window', at: [-12.86,3.13], deg: 43, y: 12.5, w: 0.85, h: 2.2, head: 'round' },
    { t: 'window', at: [-10.5,4.06], deg: 0, y: 12.5, w: 0.85, h: 2.2, head: 'round' },
    { t: 'window', at: [-8.14,3.13], deg: -43, y: 12.5, w: 0.85, h: 2.2, head: 'round' },
    { t: 'window', at: [-12.86,3.13], deg: 43, y: 17.5, w: 0.85, h: 2.2, head: 'round' },
    { t: 'window', at: [-10.5,4.06], deg: 0, y: 17.5, w: 0.85, h: 2.2, head: 'round' },
    { t: 'window', at: [-8.14,3.13], deg: -43, y: 17.5, w: 0.85, h: 2.2, head: 'round' },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      u: 0.42,
      shape: 'stepped',
      w: 4.6,
      h: 4.4,
      thick: 0.5,
      holes: [{"x":-0.55,"y":0.6,"w":0.7,"h":1.6,"head":"round"},{"x":0.55,"y":0.6,"w":0.7,"h":1.6,"head":"round"}]
    },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.3, h: 2, roof: 'gable' },
    { t: 'chimneys', at: [[-16,-5,17,1.1,0.9],[5,-5,17.6,1.1,0.9],[15.4,-2,17.4,1.2,1],[23,-3,13.6,1.1,0.9]] },
    { t: 'gate', at: [27,0.6], w: 4.6, h: 5.4, thick: 0.9, arches: [{"w":2.8,"h":3.8}], roof: 0, deg: 0 },
    { t: 'door', mass: 0, edge: 0, u: 0.4, w: 1.6, h: 2.8, head: 'pointed' }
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
