// Gaarkeuken Lock: Ship lock in the Van Starkenborgh Canal west of Groningen. Two long concrete quay walls enclose a chamber of 190 by 16 metres, with steel gates at both ends, tall street lamps and a control tower with a blue roof band.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gaarkeuken_lock',
  title: 'Gaarkeuken Lock',
  anchor: [6.31134894,53.24891909],
  heading: -10,
  description: 'Ship lock in the Van Starkenborgh Canal west of Groningen. Two long concrete quay walls enclose a chamber of 190 by 16 metres, with steel gates at both ends, tall street lamps and a control tower with a blue roof band.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -108.3,
    z: -14.5,
    step: 10,
    nx: 23,
    h: [-2,-1.9,-1.7,-1.5,-1.4,-1.2,-1.1,-0.8,-0.7,-0.6,-0.4,-0.3,-0.1,0,0.1,0.1,0.1,0.1,0.1,0,0,0,0,-1.9,-1.7,-1.6,-1.4,-1.2,-1,-0.9,-0.7,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.3,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0,-1.8,-1.6,-1.5,-1.3,-1,-0.9,-0.7,-0.5,-0.4,-0.2,0,0.1,0.3,0.4,0.5,0.5,0.5,0.5,0.4,0.3,0.3,0.2,0.1,-1.7,-1.5,-1.3,-1.1,-0.9,-0.7,-0.5,-0.3,-0.2,0,0.2,0.4,0.6,0.7,0.8,0.7,0.7,0.6,0.6,0.5,0.4,0.3,0.2,-1.5,-1.4,-1.2,-0.9,-0.8,-0.6,-0.4,-0.1,0,0.2,0.4,0.7,0.9,1,1,1,0.9,0.9,0.8,0.6,0.5,0.5,0.3,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0.1,0.3,0.5,0.8,1,1.2,1.3,1.3,1.3,1.2,1,1,0.8,0.7,0.5,0.4]
  }
};

const design = {
  bury: 3.5,
  front: 2,
  tone: {
    wall: 'c3bcae',
    wall2: '8a6b55',
    roof: '6f7476',
    trim: 'cfcbc0',
    base: '9b958a',
    glass: '2f424d',
    door: '39434a',
    metal: '8f9693'
  },
  mat: { wall: 'concrete_plain', wall2: 'brick', roof: 'membrane', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-0.6,16.8,6.4,6.6,-0.4] },
      h: 4.6,
      floors: [2.4,2.2],
      face: { style: 'modern', bay: 3.4, w: 1.6, h: 0.4 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.6,21.6,6.2,4.8,-0.4] },
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 3, w: 1.2, h: 0.4 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-0.9,16.6,8,7.6,-0.4] },
      y: 4.6,
      h: 0.75,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.5,16.6,6.4,7,-0.4] },
      y: 5.35,
      h: 2.7,
      floors: 1,
      face: { style: 'curtain', h: 0.66, sillAt: 0.26, mullion: 1.3 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.5,16.6,7.6,8.2,-0.4] },
      y: 8.05,
      h: 0.8,
      floors: 1,
      slot: 'trim',
      color: '35549b',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.1 }
    },
    {
      of: { rect: [3.6,16.6,1.2,7,-0.4] },
      y: 4.6,
      h: 0.3,
      floors: 1,
      slot: 'trim',
      color: '35549b',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-104,-8.2],[-92,-8.2],[-92,-6.8],[92,-6.8],[92,-8.2],[104,-8.2],[104,-5.6],[-104,-5.6]] },
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: 'b7b1a4' }
    },
    {
      of: { ring: [[-104,11.4],[104,11.4],[104,14],[92,14],[92,12.6],[-92,12.6],[-92,14],[-104,14]] },
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: 'b7b1a4' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '4b5a61',
      at: [[-95.75,-3,-1.35,0.55,4.1,8.95,16.5],[-95.75,1.1,-1.35,1.1,0.14,8.95,16.5]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4b5a61',
      at: [[-95.75,-3,7.15,0.55,4.1,8.95,-16.5],[-95.75,1.1,7.15,1.1,0.14,8.95,-16.5]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4b5a61',
      at: [[95.75,-3,-1.35,0.55,4.1,8.95,-16.5],[95.75,1.1,-1.35,1.1,0.14,8.95,-16.5]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4b5a61',
      at: [[95.75,-3,7.15,0.55,4.1,8.95,16.5],[95.75,1.1,7.15,1.1,0.14,8.95,16.5]]
    },
    {
      t: 'rods',
      color: 'c9ccc9',
      lines: [
        [[-97,2.15,-5.5],[-94.5,2.15,2.75],0.05],
        [[-97,2.15,11.3],[-94.5,2.15,3.05],0.05],
        [[97,2.15,-5.5],[94.5,2.15,2.75],0.05],
        [[97,2.15,11.3],[94.5,2.15,3.05],0.05],
        [[2.9,5.35,13],[2.9,6.35,13],0.05],
        [[-4.9,5.35,13],[-4.9,6.35,13],0.05],
        [[-4.9,5.35,20.2],[-4.9,6.35,20.2],0.05],
        [[2.9,6.35,13],[-4.9,6.35,13],0.05],
        [[2.9,5.85,13],[-4.9,5.85,13],0.04],
        [[-4.9,6.35,13],[-4.9,6.35,20.2],0.05],
        [[-4.9,5.85,13],[-4.9,5.85,20.2],0.04]
      ]
    },
    {
      t: 'rods',
      color: 'a9afac',
      lines: [
        [[-88,-2,-10.4],[-88,9.4,-10.4],0.09],
        [[-88,9.4,-10.4],[-88,10.1,-9.5],0.07],
        [[-88,10.1,-9.5],[-88,10.25,-8.3],0.1],
        [[-88,-2,16.4],[-88,9.4,16.4],0.09],
        [[-88,9.4,16.4],[-88,10.1,15.499999999999998],0.07],
        [[-88,10.1,15.499999999999998],[-88,10.25,14.299999999999999],0.1],
        [[-58,-2,-10.4],[-58,9.4,-10.4],0.09],
        [[-58,9.4,-10.4],[-58,10.1,-9.5],0.07],
        [[-58,10.1,-9.5],[-58,10.25,-8.3],0.1],
        [[-58,-2,16.4],[-58,9.4,16.4],0.09],
        [[-58,9.4,16.4],[-58,10.1,15.499999999999998],0.07],
        [[-58,10.1,15.499999999999998],[-58,10.25,14.299999999999999],0.1],
        [[-28,-2,-10.4],[-28,9.4,-10.4],0.09],
        [[-28,9.4,-10.4],[-28,10.1,-9.5],0.07],
        [[-28,10.1,-9.5],[-28,10.25,-8.3],0.1],
        [[-28,-2,16.4],[-28,9.4,16.4],0.09],
        [[-28,9.4,16.4],[-28,10.1,15.499999999999998],0.07],
        [[-28,10.1,15.499999999999998],[-28,10.25,14.299999999999999],0.1],
        [[28,-2,-10.4],[28,9.4,-10.4],0.09],
        [[28,9.4,-10.4],[28,10.1,-9.5],0.07],
        [[28,10.1,-9.5],[28,10.25,-8.3],0.1],
        [[28,-2,16.4],[28,9.4,16.4],0.09],
        [[28,9.4,16.4],[28,10.1,15.499999999999998],0.07],
        [[28,10.1,15.499999999999998],[28,10.25,14.299999999999999],0.1],
        [[58,-2,-10.4],[58,9.4,-10.4],0.09],
        [[58,9.4,-10.4],[58,10.1,-9.5],0.07],
        [[58,10.1,-9.5],[58,10.25,-8.3],0.1],
        [[58,-2,16.4],[58,9.4,16.4],0.09],
        [[58,9.4,16.4],[58,10.1,15.499999999999998],0.07],
        [[58,10.1,15.499999999999998],[58,10.25,14.299999999999999],0.1],
        [[88,-2,-10.4],[88,9.4,-10.4],0.09],
        [[88,9.4,-10.4],[88,10.1,-9.5],0.07],
        [[88,10.1,-9.5],[88,10.25,-8.3],0.1],
        [[88,-2,16.4],[88,9.4,16.4],0.09],
        [[88,9.4,16.4],[88,10.1,15.499999999999998],0.07],
        [[88,10.1,15.499999999999998],[88,10.25,14.299999999999999],0.1]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3b4145',
      at: [[-80,0.99,-6.2,0.4,0.4,0.4],[-80,0.99,12,0.4,0.4,0.4],[-60,0.99,-6.2,0.4,0.4,0.4],[-60,0.99,12,0.4,0.4,0.4],[-40,0.99,-6.2,0.4,0.4,0.4],[-40,0.99,12,0.4,0.4,0.4],[-20,0.99,-6.2,0.4,0.4,0.4],[-20,0.99,12,0.4,0.4,0.4],[0,0.99,-6.2,0.4,0.4,0.4],[0,0.99,12,0.4,0.4,0.4],[20,0.99,-6.2,0.4,0.4,0.4],[20,0.99,12,0.4,0.4,0.4],[40,0.99,-6.2,0.4,0.4,0.4],[40,0.99,12,0.4,0.4,0.4],[60,0.99,-6.2,0.4,0.4,0.4],[60,0.99,12,0.4,0.4,0.4],[80,0.99,-6.2,0.4,0.4,0.4],[80,0.99,12,0.4,0.4,0.4]]
    }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
