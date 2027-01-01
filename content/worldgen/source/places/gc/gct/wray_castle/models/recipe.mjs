// Wray Castle: Victorian mock castle above Windermere: grey stone blocks with battlements, many octagonal turrets on corbels, a tall square keep tower and a porte-cochere with pointed arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wray_castle',
  title: 'Wray Castle',
  anchor: [-2.96430503,54.40065708],
  heading: 45,
  description: 'Victorian mock castle above Windermere: grey stone blocks with battlements, many octagonal turrets on corbels, a tall square keep tower and a porte-cochere with pointed arches.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.3,
    z: -22.3,
    step: 6,
    nx: 13,
    h: [-3.5,-3.2,-3,-2.8,-2.7,-2.5,-2.3,-2.1,-2.1,-2.1,-2.2,-2.5,-2.8,-2.7,-2.3,-2.1,-2,-1.9,-1.7,-1.6,-1.5,-1.5,-1.5,-1.7,-2,-2.5,-2,-1.7,-1.4,-1.3,-1.2,-1,-0.9,-0.9,-0.8,-1,-1.2,-1.5,-2.1,-1.4,-1.1,-0.8,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.4,-0.7,-1.1,-1.6,-0.9,-0.5,-0.3,-0.1,0,0.1,0.2,0.2,0.2,0.1,-0.2,-0.6,-1.2,-0.4,-0.1,0.2,0.4,0.5,0.6,0.7,0.7,0.7,0.5,0.2,-0.2,-0.8,0.1,0.4,0.6,0.8,0.9,1,1.2,1.2,1.1,0.9,0.5,0.1,-0.4,0.5,0.8,1.1,1.3,1.3,1.4,1.5,1.5,1.4,1.1,0.8,0.4,-0.2,1,1.3,1.6,1.7,1.8,1.8,1.7,1.7,1.6,1.3,1,0.5,-0.1]
  }
};

const design = {
  front: 1,
  tone: { wall: '8b8982', trim: 'aaa79d', base: '7a776f', roof: '5f6468', glass: '2b3036', door: '3b2e24' },
  mat: { wall: 'stone_ashlar', roof: 'membrane', trim: 'stone_ashlar' },
  masses: [
    {
      of: { ring: [[2,-12.5],[-20.4,-12.5],[-20.4,11],[2,11]] },
      h: 12,
      floors: 3,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.52,
        sillAt: 0.22,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        glass: '2b3036',
        trim: 'b9b6ac'
      },
      cornice: 'corbel',
      base: { h: 0.9, out: 0.18 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[13,-13.6],[1.6,-13.6],[1.6,11],[13,11]] },
      h: 10.5,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.52,
        sillAt: 0.22,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        glass: '2b3036',
        trim: 'b9b6ac'
      },
      cornice: 'corbel',
      base: { h: 0.9, out: 0.18 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[24,0.6],[2.4,0.6],[2.4,15.6],[24,15.6]] },
      h: 8.5,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.52,
        sillAt: 0.22,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        glass: '2b3036',
        trim: 'b9b6ac'
      },
      cornice: 'corbel',
      base: { h: 0.9, out: 0.18 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[30.2,3.4],[23.6,3.4],[23.6,16.8],[30.2,16.8]] },
      h: 9.5,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.52,
        sillAt: 0.22,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        glass: '2b3036',
        trim: 'b9b6ac'
      },
      cornice: 'corbel',
      base: { h: 0.9, out: 0.18 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[-20,-5.2],[-29.3,-5.2],[-29.3,5.3],[-20,5.3]] },
      h: 9,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.5, h: 0.4 },
      cornice: 'corbel',
      base: { h: 0.9, out: 0.18 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[-1,-7.5],[-11.5,-7.5],[-11.5,3],[-1,3]] },
      h: 20.5,
      floors: [4.5,4,4,4,4],
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.52,
        sillAt: 0.22,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        glass: '2b3036',
        trim: 'b9b6ac'
      },
      cornice: 'corbel',
      base: { h: 0.9, out: 0.18 },
      roof: { type: 'flat', parapet: 0.7, crenel: { w: 0.8, gap: 0.7, h: 0.8 } },
      y: 0.02
    },
    {
      of: { circle: [-29.2,-5.2,1.9,8,22.5] },
      y: 0,
      h: 11.8,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-29.2,5.2,1.9,8,22.5] },
      y: 0,
      h: 11.8,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-20.4,-12.4,1.9,8,22.5] },
      y: 0,
      h: 14.5,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-20.4,11,1.9,8,22.5] },
      y: 0,
      h: 14.5,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-11.6,3,2,8,22.5] },
      y: 0,
      h: 23.5,
      floors: 5,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-1,-7.4,1.5,8,22.5] },
      y: 0,
      h: 22.6,
      floors: 5,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [5.4,-15,2.2,8,22.5] },
      y: 0,
      h: 13,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [-4.5,-15.6,2.2,8,22.5] },
      y: 0,
      h: 13.5,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [2,12.8,1.7,8,22.5] },
      y: 0,
      h: 14,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [30.1,16.9,1.6,8,22.5] },
      y: 0,
      h: 11.5,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { circle: [30.1,3.4,1.6,8,22.5] },
      y: 0,
      h: 11.5,
      floors: 3,
      face: { style: 'slits', bay: 3, w: 0.45, h: 0.4 },
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    }
  ],
  parts: [
    { t: 'door', mass: 4, edge: 1, w: 3.6, h: 5, head: 'pointed', surround: 'hood', steps: 1 },
    { t: 'door', mass: 4, edge: 2, w: 3, h: 4.4, head: 'pointed', surround: 'hood', steps: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3a3c3e',
      at: [[-29.42,6.2,0,0.12,1.5,0.35],[-29.43,6.7,0,0.14,0.3,1.1]],
      near: 2
    },
    { t: 'flag', at: [-6,-2.5], y: 21, h: 6 }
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
