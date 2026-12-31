// Dundas Castle: Dundas Castle: a grey ashlar Tudor-Gothic mansion with battlements everywhere, slender octagonal and round turrets at the corners and beside the centre bay, a higher square tower, a porch on the south front and lower service ranges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dundas_castle',
  title: 'Dundas Castle',
  anchor: [-3.41460056,55.97504365],
  heading: -3.57633437,
  description: 'Dundas Castle: a grey ashlar Tudor-Gothic mansion with battlements everywhere, slender octagonal and round turrets at the corners and beside the centre bay, a higher square tower, a porch on the south front and lower service ranges.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.9,
    z: -37.5,
    step: 6,
    nx: 17,
    h: [-4.9,-4.3,-3.7,-3.1,-2.6,-2.1,-1.8,-1.5,-1.3,-1.1,-1.1,-0.9,-0.8,-0.6,-0.3,-0.1,0.1,-4.6,-3.9,-3.3,-2.7,-2.2,-1.8,-1.5,-1.3,-1,-0.9,-0.8,-0.7,-0.5,-0.3,-0.1,0.1,0.3,-4.2,-3.5,-2.9,-2.3,-1.9,-1.5,-1.2,-1,-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,0.1,0.3,0.5,-3.7,-3.1,-2.6,-2,-1.6,-1.2,-1,-0.8,-0.6,-0.5,-0.3,-0.2,0,0.2,0.3,0.5,0.7,-3.3,-2.7,-2.2,-1.7,-1.3,-0.9,-0.7,-0.5,-0.4,-0.3,-0.1,0,0.2,0.3,0.5,0.7,0.9,-2.8,-2.3,-1.8,-1.4,-1,-0.7,-0.5,-0.3,-0.2,-0.1,0,0.2,0.4,0.5,0.7,0.8,1.1,-2.3,-1.8,-1.4,-1,-0.7,-0.4,-0.3,-0.1,0,0.1,0.2,0.4,0.6,0.7,0.9,1,1.2,-1.8,-1.3,-0.9,-0.6,-0.3,-0.1,0,0.1,0.2,0.4,0.5,0.6,0.8,0.9,1.1,1.2,1.4,-1.2,-0.8,-0.5,-0.1,0.1,0.2,0.3,0.4,0.4,0.6,0.7,0.9,1,1.1,1.2,1.4,1.5,-0.6,-0.2,0.1,0.3,0.5,0.6,0.6,0.6,0.7,0.8,1,1.1,1.2,1.3,1.4,1.6,1.7,0.1,0.4,0.6,0.7,0.8,0.9,0.9,0.9,1,1.1,1.2,1.3,1.4,1.5,1.6,1.8,1.8,0.8,1,1.1,1.1,1.2,1.2,1.2,1.3,1.3,1.4,1.5,1.6,1.6,1.7,1.8,1.9,2,1.5,1.6,1.6,1.6,1.6,1.6,1.6,1.6,1.7,1.7,1.8,1.8,1.9,2,2,2,2,2.2,2.2,2.1,2.1,2.1,2,2,2,2,2,2,2.1,2.1,2.2,2.1,2.1,2.2]
  }
};

const design = {
  front: 2,
  tone: { wall: 'aaa698', trim: 'c4c0b2', base: '8e8a7e', roof: '6e7074', glass: '39424c', door: '4a3426' },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [16,-6,47,29,0] },
      h: 11.5,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.6,
        h: 0.56,
        lights: [2,2],
        surround: 'hood',
        trim: 'c4c0b2',
        frame: 'e4e0d4',
        head: 'flat',
        rows: { "1": { head: 'round', surround: 'arch' } }
      },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [-20,-12,25.5,22,0] },
      h: 10,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.6,
        h: 0.56,
        lights: [2,2],
        surround: 'hood',
        trim: 'c4c0b2',
        frame: 'e4e0d4',
        head: 'flat',
        rows: { "1": { head: 'round', surround: 'arch' } }
      },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [-25.2,16,29,36,0] },
      h: 6.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 5,
        w: 1.6,
        h: 0.56,
        lights: [2,2],
        surround: 'hood',
        trim: 'c4c0b2',
        frame: 'e4e0d4',
        head: 'flat',
        rows: {  }
      },
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [-25.2,16,22,29,0] },
      near: 1,
      y: 6.6,
      h: 0.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [33.6,-18,12,12,0] },
      y: 0.02,
      h: 19,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.6,
        h: 0.56,
        lights: [2,2],
        surround: 'hood',
        trim: 'c4c0b2',
        frame: 'e4e0d4',
        head: 'flat',
        rows: { "1": { head: 'round', surround: 'arch' } }
      },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.8, h: 0.7 } }
    },
    {
      of: { rect: [9,-28.4,36,9.6,0] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.6,
        h: 0.56,
        lights: [2,2],
        surround: 'hood',
        trim: 'c4c0b2',
        frame: 'e4e0d4',
        head: 'flat',
        rows: { "1": { head: 'round', surround: 'arch' } }
      },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.1, crenel: { w: 1.1, gap: 0.8, h: 0.7 } }
    },
    { of: { rect: [14,-6,36,14,0] }, y: 11.5, h: 1.2, floors: 1, face: 'blank', roof: { type: 'hip', pitch: 24 } },
    {
      of: { rect: [22,9.4,11,4.4,0] },
      y: 0.02,
      h: 13,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 1.6,
        h: 0.56,
        lights: [2,2],
        surround: 'hood',
        trim: 'c4c0b2',
        frame: 'e4e0d4',
        head: 'flat',
        rows: { "1": { head: 'round', surround: 'arch' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 32, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [40,8.4],
      r: 2.6,
      n: 8,
      h: 17,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [-1.6,8.6],
      r: 2.2,
      n: 8,
      h: 17,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      near: 1,
      at: [16.4,11.4],
      r: 1.3,
      n: 8,
      h: 17,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      near: 1,
      at: [27.6,11.4],
      r: 1.3,
      n: 8,
      h: 17,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      near: 1,
      at: [40,-12],
      r: 1.6,
      n: 8,
      h: 15,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      at: [-32.6,-22],
      r: 2,
      n: 8,
      h: 14,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      near: 1,
      at: [-32.6,-1.5],
      r: 1.6,
      n: 8,
      h: 13,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      near: 1,
      at: [39.2,-23.4],
      r: 1.2,
      n: 8,
      h: 22.5,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'tower',
      near: 1,
      at: [28,-23.4],
      r: 1.2,
      n: 8,
      h: 22.5,
      stages: [1.2,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.5, h: 0.45 },
      top: 'crenel'
    },
    {
      t: 'portal',
      near: 1,
      mass: 0,
      edge: 2,
      x: 10,
      w: 8,
      h: 5.4,
      d: 4.4,
      doorW: 3,
      doorH: 4,
      rise: 0.8,
      roofColor: 'c4c0b2'
    },
    { t: 'window', mass: 6, edge: 2, y: 6.6, w: 3.4, h: 3.6, head: 'pointed' },
    {
      t: 'chimneys',
      near: 1,
      at: [[2,-6,16.5,2.4,1],[12,-6,16.5,2.4,1],[26,-6,16.5,2.4,1],[-20,-12,14.5,2.4,1],[33.6,-18,23,2.2,1]],
      pots: 3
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
