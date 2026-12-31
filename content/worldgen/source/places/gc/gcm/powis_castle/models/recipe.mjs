// Powis Castle: Powis Castle: a long red sandstone castle with battlements, a square tower, drum towers and clusters of chimneys above terraces.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'powis_castle',
  title: 'Powis Castle',
  anchor: [-3.1608813,52.6499551],
  heading: 41,
  description: 'Powis Castle: a long red sandstone castle with battlements, a square tower, drum towers and clusters of chimneys above terraces.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.4,
    z: -59.1,
    step: 6,
    nx: 12,
    h: [-3.9,-3.5,-3,-2.8,-2.6,-2.4,-2.2,-2.2,-2.2,-2.3,-2.6,-3.1,-3.6,-3.1,-2.7,-2.4,-2.2,-2.1,-1.9,-1.9,-1.9,-2,-2.3,-2.6,-3.2,-2.8,-2.4,-2.2,-2,-1.8,-1.7,-1.6,-1.6,-1.7,-2,-2.3,-2.9,-2.5,-2.2,-1.9,-1.7,-1.5,-1.4,-1.3,-1.3,-1.5,-1.6,-2.1,-2.6,-2.2,-2,-1.7,-1.5,-1.3,-1.1,-1,-1.1,-1.2,-1.4,-1.7,-2.5,-2.1,-1.8,-1.5,-1.2,-1,-0.9,-0.7,-0.8,-0.9,-1.1,-1.5,-2.2,-1.9,-1.6,-1.2,-1,-0.8,-0.6,-0.5,-0.5,-0.6,-0.8,-1.3,-1.9,-1.7,-1.4,-1,-0.8,-0.6,-0.3,-0.3,-0.2,-0.4,-0.6,-1,-1.8,-1.5,-1.2,-0.8,-0.5,-0.3,-0.1,0.1,0,-0.1,-0.3,-0.8,-1.6,-1.3,-1,-0.6,-0.4,-0.1,0.1,0.3,0.4,0.2,-0.1,-0.5,-1.3,-1.1,-0.8,-0.5,-0.2,0.1,0.4,0.5,0.7,0.6,0.2,-0.2,-1.2,-0.9,-0.7,-0.4,0,0.3,0.6,0.8,0.9,0.8,0.5,-0.1,-1,-0.8,-0.6,-0.3,0.1,0.4,0.7,0.9,1.1,1,0.6,0.1,-1,-0.8,-0.6,-0.2,0.1,0.5,0.8,1.1,1.2,1,0.7,0.2,-0.9,-0.7,-0.6,-0.2,0.1,0.5,0.8,1.1,1,1,0.6,0,-0.9,-0.7,-0.5,-0.3,0,0.4,0.6,0.8,0.9,0.7,0.4,-0.1,-0.8,-0.7,-0.6,-0.5,-0.2,0.1,0.4,0.6,0.6,0.5,0.1,-0.4,-0.9,-0.8,-0.8,-0.6,-0.5,-0.2,0.1,0.3,0.3,0.2,-0.2,-0.8,-1,-1,-1,-1,-0.8,-0.6,-0.4,-0.2,-0.1,-0.3,-0.7,-1.2,-1.1,-1.1,-1.2,-1.2,-1.1,-0.9,-0.8,-0.6,-0.6,-0.8,-1.2,-1.7,-1.2,-1.3,-1.4,-1.5,-1.4,-1.3,-1.2,-1.1,-1.1,-1.3,-1.6,-2.2,-1.4,-1.5,-1.6,-1.8,-1.7,-1.7,-1.7,-1.6,-1.6,-1.8,-2.1,-2.6,-1.4,-1.7,-1.9,-2,-2.1,-2.1,-2.2,-2.1,-2.2,-2.3,-2.6,-3]
  }
};

const design = {
  tone: { wall: 'a8624e', trim: 'd9c3a6', roof: '6d6560', base: '8a5446', glass: '333a42', door: '3c2a22' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-35.5,46,27,0] },
      h: 18,
      floors: 4,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [-17,-7,14,30,0] },
      h: 14.5,
      floors: 3,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [16,-22.5,12,9,0] },
      h: 16,
      floors: 4,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } },
      y: 0.01,
      near: 1
    },
    {
      of: { rect: [-13.5,28.5,11,41,0] },
      h: 11,
      floors: 3,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [0,51.5,38,9,0] },
      h: 8,
      floors: 2,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { rect: [19,-49,12,12,0] },
      h: 25,
      floors: 5,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [2.5,-51.5,11,7,0] },
      h: 20,
      floors: 4,
      face: { bay: 4, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      courses: false,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } },
      y: 0.03,
      near: 1
    },
    {
      of: { circle: [-3.6,58,6.4,16,0] },
      y: 0.02,
      h: 14,
      floors: 3,
      face: { bay: 5, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { circle: [11.8,57.4,6.4,16,0] },
      y: 0.02,
      h: 14,
      floors: 3,
      face: { bay: 5, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      base: { h: 1.4, out: 0.3 },
      roof: { type: 'flat', parapet: 1, crenel: { w: 1, gap: 0.8, h: 0.8 } }
    },
    {
      of: { circle: [-20,27.5,4.4,16,0] },
      y: 0.02,
      h: 13,
      floors: 3,
      face: { bay: 3.5, w: 1.9, h: 0.55, lights: [4,3], surround: 'hood', head: 'flat', trim: 'd9c3a6', frame: 'd9c3a6' },
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      near: 1
    }
  ],
  parts: [
    {
      t: 'chimneys',
      near: 1,
      at: [[-18.55,-47,23,0.7,0.7],[-17.45,-47,23,0.7,0.7],[-6.55,-45,24,0.7,0.7],[-5.45,-45,24,0.7,0.7],[9.45,-50,23,0.7,0.7],[10.55,-50,23,0.7,0.7],[19.45,-40,23,0.7,0.7],[20.55,-40,23,0.7,0.7],[-18.55,-20,23,0.7,0.7],[-17.45,-20,23,0.7,0.7],[7.45,-18,23,0.7,0.7],[8.55,-18,23,0.7,0.7],[-14.55,0,16,0.7,0.7],[-13.45,0,16,0.7,0.7],[-14.55,20,16,0.7,0.7],[-13.45,20,16,0.7,0.7],[-14.55,38,16,0.7,0.7],[-13.45,38,16,0.7,0.7],[-4.55,51,15,0.7,0.7],[-3.45,51,15,0.7,0.7],[11.45,51,15,0.7,0.7],[12.55,51,15,0.7,0.7]],
      color: '96503e',
      pots: false
    },
    { t: 'door', mass: 4, edge: 0, x: 22.5, w: 3, h: 4, head: 'pointed', surround: 'arch' },
    { t: 'bay', mass: 0, edge: 1, u: 0.3, w: 5, depth: 1.6, y: 4.5, floors: 3, shape: 'cant', h: 12, roof: 'flat' },
    { t: 'bay', mass: 0, edge: 1, u: 0.72, w: 5, depth: 1.6, y: 4.5, floors: 3, shape: 'cant', h: 12, roof: 'flat' },
    { t: 'box', at: [30,0,-18], size: [2,4.5,56], color: '96705e', slot: 'base' },
    { t: 'box', near: 1, at: [30,4.5,-18], size: [2.6,0.35,56.4], color: 'd9c3a6', slot: 'trim' },
    {
      t: 'rods',
      near: 1,
      color: 'd9c3a6',
      lines: [
        [[30.9,5.6,-46],[30.9,5.6,10],0.14],
        [[30.9,4.8,-46],[30.9,5.6,-46],0.13],
        [[30.9,4.8,-44.4],[30.9,5.6,-44.4],0.13],
        [[30.9,4.8,-42.8],[30.9,5.6,-42.8],0.13],
        [[30.9,4.8,-41.2],[30.9,5.6,-41.2],0.13],
        [[30.9,4.8,-39.6],[30.9,5.6,-39.6],0.13],
        [[30.9,4.8,-38],[30.9,5.6,-38],0.13],
        [[30.9,4.8,-36.4],[30.9,5.6,-36.4],0.13],
        [[30.9,4.8,-34.8],[30.9,5.6,-34.8],0.13],
        [[30.9,4.8,-33.2],[30.9,5.6,-33.2],0.13],
        [[30.9,4.8,-31.6],[30.9,5.6,-31.6],0.13],
        [[30.9,4.8,-30],[30.9,5.6,-30],0.13],
        [[30.9,4.8,-28.4],[30.9,5.6,-28.4],0.13],
        [[30.9,4.8,-26.799999999999997],[30.9,5.6,-26.799999999999997],0.13],
        [[30.9,4.8,-25.2],[30.9,5.6,-25.2],0.13],
        [[30.9,4.8,-23.599999999999998],[30.9,5.6,-23.599999999999998],0.13],
        [[30.9,4.8,-22],[30.9,5.6,-22],0.13],
        [[30.9,4.8,-20.4],[30.9,5.6,-20.4],0.13],
        [[30.9,4.8,-18.799999999999997],[30.9,5.6,-18.799999999999997],0.13],
        [[30.9,4.8,-17.2],[30.9,5.6,-17.2],0.13],
        [[30.9,4.8,-15.599999999999998],[30.9,5.6,-15.599999999999998],0.13],
        [[30.9,4.8,-14],[30.9,5.6,-14],0.13],
        [[30.9,4.8,-12.399999999999999],[30.9,5.6,-12.399999999999999],0.13],
        [[30.9,4.8,-10.799999999999997],[30.9,5.6,-10.799999999999997],0.13],
        [[30.9,4.8,-9.199999999999996],[30.9,5.6,-9.199999999999996],0.13],
        [[30.9,4.8,-7.599999999999994],[30.9,5.6,-7.599999999999994],0.13],
        [[30.9,4.8,-6],[30.9,5.6,-6],0.13],
        [[30.9,4.8,-4.399999999999999],[30.9,5.6,-4.399999999999999],0.13],
        [[30.9,4.8,-2.799999999999997],[30.9,5.6,-2.799999999999997],0.13],
        [[30.9,4.8,-1.1999999999999957],[30.9,5.6,-1.1999999999999957],0.13],
        [[30.9,4.8,0.4000000000000057],[30.9,5.6,0.4000000000000057],0.13],
        [[30.9,4.8,2],[30.9,5.6,2],0.13],
        [[30.9,4.8,3.6000000000000014],[30.9,5.6,3.6000000000000014],0.13],
        [[30.9,4.8,5.200000000000003],[30.9,5.6,5.200000000000003],0.13],
        [[30.9,4.8,6.800000000000004],[30.9,5.6,6.800000000000004],0.13],
        [[30.9,4.8,8.400000000000006],[30.9,5.6,8.400000000000006],0.13],
        [[30.9,4.8,10],[30.9,5.6,10],0.13]
      ]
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
