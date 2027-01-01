// Dunster Castle: A red-brown sandstone castle above Dunster, remodeled in the 19th century, with a battlemented entrance tower, an octagonal stair turret and a gray medieval gatehouse below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunster_castle',
  title: 'Dunster Castle',
  anchor: [-3.44376127,51.18164704],
  heading: -56.31,
  description: 'A red-brown sandstone castle above Dunster, remodeled in the 19th century, with a battlemented entrance tower, an octagonal stair turret and a gray medieval gatehouse below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.8,
    z: -54.8,
    step: 6,
    nx: 17,
    h: [12.7,11.3,9.6,7.9,6.4,4.9,3.5,2.4,1.2,-0.1,-1.4,-3,-4.6,-6.4,-8.4,-10.2,-12.1,13.3,11.8,10.1,8.5,6.7,5.2,3.8,2.6,1.4,0.2,-1.1,-2.5,-4.2,-5.9,-7.8,-9.8,-11.7,13.5,12.1,10.5,8.6,6.9,5.4,4,2.7,1.6,0.5,-0.9,-2.2,-3.8,-5.6,-7.4,-9.4,-11.4,13.6,11.9,10.3,8.7,7,5.5,4.1,2.9,1.8,0.6,-0.6,-2,-3.5,-5.3,-7.2,-9.2,-11.2,12.7,11.4,9.9,8.5,6.9,5.5,4.2,3,1.9,0.8,-0.4,-1.8,-3.4,-5.1,-7,-9,-11,11.7,10.6,9.2,7.8,6.5,5.2,4.1,3,2,0.8,-0.4,-1.6,-3.3,-5,-6.9,-8.9,-11,10.4,9.3,8.3,7,5.9,4.8,3.7,2.8,1.8,0.8,-0.4,-1.8,-3.4,-5.1,-6.9,-9,-11.1,8.8,7.9,6.9,6,5,4.2,3.2,2.4,1.5,0.4,-0.7,-2.1,-3.5,-5.4,-7.3,-9.3,-11.3,6.7,6.3,5.4,4.8,4,3.2,2.5,1.7,0.8,-0.2,-1.2,-2.5,-4.2,-5.9,-7.8,-9.8,-11.9,4.6,4.2,3.8,3.2,2.7,2.1,1.4,0.6,-0.2,-0.9,-2.2,-3.4,-4.9,-6.7,-8.6,-10.6,-12.6,2.3,2,1.7,1.3,1,0.4,-0.3,-0.8,-1.6,-2.5,-3.5,-4.6,-6.1,-7.9,-9.6,-11.6,-13.8,-0.5,-0.5,-0.7,-0.9,-1.4,-1.7,-2.2,-2.9,-3.5,-4.3,-5.1,-6.5,-7.8,-9.3,-11.2,-13,-15.1,-3.7,-3.4,-3.5,-3.6,-3.8,-4.3,-4.7,-5.3,-5.7,-6.6,-7.5,-8.5,-9.8,-11.3,-13.1,-14.9,-16.7,-7,-6.8,-6.5,-6.6,-6.8,-7.2,-7.6,-8,-8.6,-9.2,-10.1,-11.1,-12.4,-13.9,-15.3,-17.1,-18.8]
  }
};

const design = {
  tone: { wall: '96705f', trim: 'c9b086', roof: '6c6a68', base: '83574a', glass: '39434a', door: '4a3527' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'gravel', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[-30.3,1.8],[-31.7,7.9],[-20.2,10.2],[1.2,9.4],[23.5,9.4],[30.6,1.1],[31,-4],[18,-4],[15.7,-0.7],[3,-0.8],[-1.4,-1.3],[-5.4,-5.6],[-22,-1.4],[-25,-2]]
      },
      h: 11.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 1.7,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { rect: [6.4,-2,6.2,9,2] },
      h: 16.4,
      floors: [5.6,3.8,3.6,3.4],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a',
        n: 1
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { rect: [24.5,-7.4,13.2,16.4,2] },
      h: 16.6,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 1.7,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { rect: [-12.8,-1.4,16.8,13,2] },
      h: 14.8,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 1.7,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { ring: [[11.9,6],[11.9,15.3],[13.7,16.3],[16.1,16.6],[17.8,16.1],[19.3,15.4],[19.4,6]] },
      h: 15.6,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 1.7,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { ring: [[-11.9,8],[-11.9,11.3],[-11,13],[-6,14],[-4.6,12.8],[-2.5,12.9],[-1.3,14],[0.8,12.4],[0.5,8]] },
      h: 13,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.9,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { circle: [-22.2,8.7,2.7,8,22.5] },
      h: 14.2,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 99,
        w: 1,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a',
        n: 1
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { circle: [-16,8.8,2.6,8,22.5] },
      h: 14.2,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 99,
        w: 1,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a',
        n: 1
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { circle: [15.6,-6.4,2.7,8,22.5] },
      h: 20.4,
      floors: 5,
      face: {
        style: 'tudor',
        bay: 99,
        w: 0.7,
        h: 0.4,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a',
        n: 1
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { rect: [31.6,-46,20.4,7.4,4] },
      h: 13.4,
      floors: [5,4.2,4.2],
      face: {
        style: 'tudor',
        bay: 3.8,
        w: 1.7,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      color: 'a79c8b',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { circle: [25.6,-42.8,2.6,8,22.5] },
      h: 16,
      floors: 4,
      face: 'slits',
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      color: 'a79c8b',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { circle: [39.6,-42.2,2.6,8,22.5] },
      h: 16,
      floors: 4,
      face: 'slits',
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      color: 'a79c8b',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { circle: [28.8,-32,3.4,12] },
      h: 8.6,
      floors: 1,
      face: 'blank',
      base: { h: 1.2 },
      courses: false,
      cornice: 'none',
      corniceScale: 0.7,
      color: '94705f',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[21.4,-30],[20.2,-15.7],[31,-15],[28.7,-29.4]] },
      h: 7.2,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1,
        h: 0.5,
        lights: [2,2],
        surround: 'flat',
        stoneBars: true,
        trim: 'cdb48a',
        frame: 'cdb48a'
      },
      base: { h: 1.2 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.7,
      color: '94705f',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 1, gap: 0.7, h: 0.85 } }
    },
    {
      of: { ring: [[-28.4,-13.8],[-33.1,-3.7],[-39.3,-2.8],[-40,0.8],[-35.2,2.6],[-27.5,-3.4],[-23.3,-5.8],[-22.4,-12.6]] },
      h: 3.6,
      floors: 1,
      face: { style: 'curtain', h: 0.86, glass: '8fa6a4', frame: 'e9e8e2' },
      slot: 'trim',
      color: 'e2ddd0',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, slot: 'glass', color: '9db4b1', over: 0.1 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, y: 1.2, w: 2.4, h: 3.8, head: 'segment', surround: 'arch', steps: 7, color: '3f2f26' },
    { t: 'relief', mass: 1, edge: 2, y: 6.6, w: 2.9, h: 2.8, d: 0.14 },
    { t: 'relief', mass: 1, edge: 2, y: 7.1, w: 1.9, h: 1.8, d: 0.26, color: 'b2976c', near: 3 },
    {
      t: 'gate',
      at: [31.6,-46],
      deg: 4,
      w: 6.4,
      h: 5,
      thick: 8.4,
      color: 'a79c8b',
      arches: [{"w":3.2,"h":4.4,"head":"pointed"}],
      cornice: 'none'
    },
    { t: 'wall', path: [[20.4,-30.4],[20,-33.2],[26.4,-35]], h: 6, thick: 1.5, color: '94705f' },
    {
      t: 'chimneys',
      color: '94655a',
      at: [[-26,4,15.4,1.6,0.9],[-2,4,15.6,1.8,0.9],[9,5,15.6,1.8,0.9],[27,2.6,20.4,1.8,0.9],[-15,-2,19,1.6,0.9]]
    },
    { t: 'flag', at: [15.6,20.6,-6.4], h: 6, color: 'b8392f' }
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
