// Johnstown Castle: Gothic Revival castle in dark grey stone with pale dressings: two tall round towers with corbelled battlemented crowns flank a battlemented front over the lake.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'johnstown_castle',
  title: 'Johnstown Castle',
  anchor: [-6.5053386,52.2940793],
  heading: 22,
  description: 'Gothic Revival castle in dark grey stone with pale dressings: two tall round towers with corbelled battlemented crowns flank a battlemented front over the lake.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8d8b82', roof: '6c6e72', trim: 'c8c4b6', base: '74726b', glass: '2e363e', door: '40342a' },
  mat: { wall: 'stone_drywall', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-5.5,7,34,17,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { ring: [[-9,14],[-9,18.4],[-6,20.2],[0,20.2],[3,18.4],[3,14]] },
      h: 15.2,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      y: 0.03
    },
    {
      of: { rect: [-27,14.2,11,9.6,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [15.6,1,10.4,8.6,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [28,-7.6,12.6,13,0] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [-12,-3,13,6,0] },
      h: 10,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [-6,-13,7.4,15,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.6,
        h: 0.6,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        frame: 'c8c4b6',
        trim: 'c8c4b6'
      },
      base: { h: 1, out: 0.2 },
      courses: true,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-21,14.6],
      n: 10,
      w: 6.6,
      h: 22,
      stages: [2,2],
      shrink: 1,
      belfry: false,
      top: 'none',
      y: 0.02,
      face: { style: 'gothic', bay: 2.6, w: 0.7, h: 0.5, head: 'pointed' }
    },
    { t: 'turned', at: [-21,14.6], slot: 'wall', n: 10, layers: [[21.1,3.3],[22.1,4]] },
    {
      t: 'tower',
      at: [-21,14.6],
      n: 10,
      w: 8,
      y: 22.1,
      h: 2.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      parapet: 1.3,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.4 }
    },
    {
      t: 'tower',
      at: [9.6,16.4],
      n: 10,
      w: 6.6,
      h: 22.6,
      stages: [2,2],
      shrink: 1,
      belfry: false,
      top: 'none',
      y: 0.02,
      face: { style: 'gothic', bay: 2.6, w: 0.7, h: 0.5, head: 'pointed' }
    },
    { t: 'turned', at: [9.6,16.4], slot: 'wall', n: 10, layers: [[21.700000000000003,3.3],[22.700000000000003,4]] },
    {
      t: 'tower',
      at: [9.6,16.4],
      n: 10,
      w: 8,
      y: 22.700000000000003,
      h: 2.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      parapet: 1.3,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.4 }
    },
    {
      t: 'tower',
      at: [-32.6,11],
      n: 8,
      w: 3.6,
      h: 12.5,
      stages: [2,2],
      shrink: 1,
      belfry: false,
      top: 'none',
      y: 0.02,
      face: { style: 'gothic', bay: 2.6, w: 0.7, h: 0.5, head: 'pointed' }
    },
    { t: 'turned', at: [-32.6,11], slot: 'wall', n: 8, layers: [[11.6,1.8],[12.6,2.5]] },
    {
      t: 'tower',
      at: [-32.6,11],
      n: 8,
      w: 5,
      y: 12.6,
      h: 2.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      parapet: 1.3,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.4 }
    },
    {
      t: 'tower',
      at: [20.4,-7.8],
      n: 8,
      w: 3.6,
      h: 15,
      stages: [2,2],
      shrink: 1,
      belfry: false,
      top: 'none',
      y: 0.02,
      face: { style: 'gothic', bay: 2.6, w: 0.7, h: 0.5, head: 'pointed' }
    },
    { t: 'turned', at: [20.4,-7.8], slot: 'wall', n: 8, layers: [[14.1,1.8],[15.1,2.5]] },
    {
      t: 'tower',
      at: [20.4,-7.8],
      n: 8,
      w: 5,
      y: 15.1,
      h: 2.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      parapet: 1.3,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.4 }
    },
    {
      t: 'tower',
      at: [-19,-8],
      n: 8,
      w: 4.4,
      h: 11,
      stages: [2,2],
      shrink: 1,
      belfry: false,
      top: 'none',
      y: 0.02,
      face: { style: 'gothic', bay: 2.6, w: 0.7, h: 0.5, head: 'pointed' }
    },
    { t: 'turned', at: [-19,-8], slot: 'wall', n: 8, layers: [[10.1,2.2],[11.1,2.9000000000000004]] },
    {
      t: 'tower',
      at: [-19,-8],
      n: 8,
      w: 5.800000000000001,
      y: 11.1,
      h: 2.9,
      stages: [1],
      belfry: false,
      top: 'crenel',
      parapet: 1.3,
      face: { style: 'slits', bay: 3, w: 0.4, h: 0.4 }
    },
    { t: 'bay', mass: 1, edge: 2, w: 3.6, depth: 0.8, shape: 'cant', y: 4.6, h: 4.2, floors: 1 },
    { t: 'door', mass: 2, edge: 0, u: 0.7, w: 2.2, h: 3.2, head: 'pointed' },
    { t: 'chimneys', at: [[-14,4,17.5,1.4,0.8],[2,4,17.5,1.4,0.8],[16,0,11.5,1,0.8]] }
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
