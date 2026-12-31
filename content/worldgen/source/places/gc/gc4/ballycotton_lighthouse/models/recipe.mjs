// Ballycotton Lighthouse: Ballycotton Lighthouse on Ballycotton Island: a black round tower with a red bracketed gallery and black lantern on the green crown of the island, beside grey-roofed keepers’ buildings with ochre chimneys inside long walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ballycotton_lighthouse',
  title: 'Ballycotton Lighthouse',
  anchor: [-7.984159,51.825737],
  heading: 0,
  description: 'Ballycotton Lighthouse on Ballycotton Island: a black round tower with a red bracketed gallery and black lantern on the green crown of the island, beside grey-roofed keepers’ buildings with ochre chimneys inside long walls.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.2,
    z: -10.1,
    step: 6,
    nx: 14,
    h: [1.1,1.6,1.5,1.4,1,0.5,0.1,-0.3,-0.4,-0.5,-0.5,-0.6,-0.6,-0.6,1.7,2.2,2.1,2.1,1.5,1,0.6,0.1,-0.1,-0.3,-0.3,-0.3,-0.3,-0.3,2.2,2.8,2.8,2.7,2.1,1.5,1,0.5,0.3,0.1,0,-0.1,-0.1,-0.1,2.6,3.3,3.2,3.1,2.5,1.9,1.3,0.8,0.5,0.3,0.2,0.2,0.2,0.2,2.9,3.6,3.5,3.4,2.8,2.2,1.6,1,0.8,0.5,0.5,0.4,0.4,0.4,2.9,3.6,3.6,3.5,2.9,2.3,1.7,1.1,0.9,0.7,0.6,0.5,0.5,0.5,2.8,3.5,3.5,3.4,2.8,2.3,1.7,1.2,1,0.8,0.7,0.6,0.5,0.5,2.5,3.1,3.1,3,2.5,2,1.5,1,0.8,0.6,0.5,0.5,0.4,0.4,2,2.5,2.5,2.5,2,1.5,1.1,0.7,0.5,0.4,0.3,0.3,0.3,0.4,1.5,1.8,1.8,1.8,1.4,1,0.7,0.3,0.2,0,0,0,0,0.3]
  }
};

const design = {
  tone: { wall: '1f2124', trim: 'e8e4d8', roof: '6b6d70', base: '8b8370', glass: '39464e', door: '9a3328' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-45.4,12.1],[-42.6,5.3],[-39.5,6.4],[-38.2,3.1],[-27.4,7.5],[-31.5,17.6]] },
      h: 4,
      color: '9a8f76',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.3, color: '6b6d70', maxGable: 20 }
    },
    {
      of: { ring: [[-12.9,23.2],[-27.4,17.8],[-23.8,8.1],[-13.3,11.9],[-13.8,13.4],[-9.7,14.9]] },
      h: 4.4,
      color: 'b9a36e',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.3, color: '6b6d70', maxGable: 20 }
    },
    {
      of: { ring: [[6.9,23.2],[3.7,31.7],[-8.4,28.4],[-4.8,19.7]] },
      h: 3.8,
      color: 'b9a36e',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '6b6d70', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-5,14],
      h: 10.6,
      r: 2.6,
      top: 2.2,
      curve: 0,
      color: '202225',
      door: { deg: 180, w: 1, h: 2.1 },
      windows: { n: 2, deg: [180,300], from: 4, to: 8, w: 0.55, h: 0.95 },
      gallery: { out: 0.75, style: 'brackets', color: 'ab3a2c', deck: 'ab3a2c' },
      iron: 'ab3a2c',
      lantern: {
        r: 1.7,
        h: 2.2,
        sill: 0.8,
        n: 12,
        bars: 'diamond',
        color: '202225',
        roof: '202225',
        top: 'dome',
        rise: 1,
        vane: true
      }
    },
    {
      t: 'chimneys',
      at: [[-22,13,8.4,1.3,0.8,-20],[-12,17,7.6,1.2,0.8,-20],[-33,9,6.8,1.1,0.7,-22],[0,27,6.6,1,0.7,-16]],
      color: 'b9a36e'
    },
    {
      t: 'wall',
      path: [[-48,2],[-46,20],[-26,32],[-6,37],[14,30],[16,12],[6,-6]],
      h: 1.9,
      thick: 0.45,
      color: 'd6d2c4',
      slot: 'trim'
    },
    { t: 'wall', path: [[-30,4],[-30,-3],[-18,-3],[-18,7]], h: 2.2, thick: 0.45, color: '8b8370', slot: 'trim' }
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
