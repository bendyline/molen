// Great American Music Hall: Great American Music Hall on O’Farrell Street: a dark red two-storey brick front with grouped upper windows under small pediments, a bracketed cornice with a raised center crest, a black entrance canopy and a tall red-and-yellow sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_american_music_hall',
  title: 'Great American Music Hall',
  anchor: [-122.4188464,37.78479715],
  heading: 80.538,
  description: 'Great American Music Hall on O’Farrell Street: a dark red two-storey brick front with grouped upper windows under small pediments, a bracketed cornice with a raised center crest, a black entrance canopy and a tall red-and-yellow sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[18.46,9.3],[18.5,-9.59],[-18.5,-10.02],[-18.55,8.88]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6e332c', trim: '93503f', roof: '4a4644', base: '332624', glass: '2a2426' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: 2,
      face: 'blank',
      base: { h: 0.8, out: 0.1, color: '332624' },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.5,
      corniceColor: '93503f',
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: '2a2426',
      faces: [
        [[18.64,6.2,5.050000000000001],[18.64,6.2,4.15],[18.64,9.6,4.15],[18.64,9.6,5.050000000000001]],
        [[18.64,6.2,6.3500000000000005],[18.64,6.2,5.45],[18.64,9.6,5.45],[18.64,9.6,6.3500000000000005]],
        [[18.64,6.2,7.65],[18.64,6.2,6.75],[18.64,9.6,6.75],[18.64,9.6,7.65]]
      ]
    },
    { t: 'box', at: [18.66,6,3.95], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,5.25], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,6.550000000000001], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,7.8500000000000005], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.72,5.7,5.9], size: [0.4,0.35,4.6], color: '93503f', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.72,9.9,5.9], size: [0.45,0.5,4.6], color: '93503f', slot: 'wall', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '93503f',
      faces: [[[18.8,10.4,8.100000000000001],[18.8,10.4,3.7],[18.8,11.3,5.9]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '2a2426',
      faces: [
        [[18.64,6.2,-6.75],[18.64,6.2,-7.65],[18.64,9.6,-7.65],[18.64,9.6,-6.75]],
        [[18.64,6.2,-5.45],[18.64,6.2,-6.3500000000000005],[18.64,9.6,-6.3500000000000005],[18.64,9.6,-5.45]],
        [[18.64,6.2,-4.15],[18.64,6.2,-5.050000000000001],[18.64,9.6,-5.050000000000001],[18.64,9.6,-4.15]]
      ]
    },
    { t: 'box', at: [18.66,6,-7.8500000000000005], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,-6.550000000000001], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,-5.25], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,-3.95], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.72,5.7,-5.9], size: [0.4,0.35,4.6], color: '93503f', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.72,9.9,-5.9], size: [0.45,0.5,4.6], color: '93503f', slot: 'wall', deg: 0 },
    {
      t: 'sheet',
      slot: 'wall',
      color: '93503f',
      faces: [[[18.8,10.4,-3.7],[18.8,10.4,-8.100000000000001],[18.8,11.3,-5.9]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '2a2426',
      faces: [
        [[18.64,6.2,-0.8500000000000001],[18.64,6.2,-1.75],[18.64,9.6,-1.75],[18.64,9.6,-0.8500000000000001]],
        [[18.64,6.2,0.45],[18.64,6.2,-0.45],[18.64,9.6,-0.45],[18.64,9.6,0.45]],
        [[18.64,6.2,1.75],[18.64,6.2,0.8500000000000001],[18.64,9.6,0.8500000000000001],[18.64,9.6,1.75]]
      ]
    },
    { t: 'box', at: [18.66,6,-1.95], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,-0.65], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,0.65], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.66,6,1.95], size: [0.22,3.9,0.26], color: '8a4238', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.72,5.7,0], size: [0.4,0.35,4.6], color: '93503f', slot: 'wall', deg: 0 },
    { t: 'box', at: [18.72,9.9,0], size: [0.45,0.5,4.6], color: '93503f', slot: 'wall', deg: 0 },
    { t: 'sheet', slot: 'wall', color: '93503f', faces: [[[18.8,10.4,2.2],[18.8,10.4,-2.2],[18.8,11.3,0]]] },
    {
      t: 'sheet',
      slot: 'wall',
      color: '17110f',
      faces: [
        [[18.62,0,8.25],[18.62,0,6.35],[18.62,3.05,6.35],[18.62,3.715,6.673],[18.62,4,7.3],[18.62,3.715,7.927],[18.62,3.05,8.25]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '17110f',
      faces: [
        [[18.62,0,4.95],[18.62,0,3.05],[18.62,3.05,3.05],[18.62,3.715,3.373],[18.62,4,4],[18.62,3.715,4.627],[18.62,3.05,4.95]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '17110f',
      faces: [
        [[18.62,0,-6.35],[18.62,0,-8.25],[18.62,3.05,-8.25],[18.62,3.715,-7.927],[18.62,4,-7.3],[18.62,3.715,-6.673],[18.62,3.05,-6.35]]
      ]
    },
    { t: 'box', at: [18.65,0,-1.6], size: [0.14,3.6,5.6], color: '15100f', slot: 'wall', deg: 0 },
    { t: 'front', mass: 0, edge: 0, w: 7, h: 1.8, y: 12.9, shape: 'arch', thick: 0.4, color: '7d3a30' },
    { t: 'box', at: [19.6,3.9,-1.6], size: [2.2,0.8,7], color: '1a1516', slot: 'wall', deg: 0 },
    { t: 'box', at: [19.9,7,0], size: [0.3,5.2,2.9], color: 'b5362c', slot: 'wall', deg: 0 },
    { t: 'turned', at: [19.9,0], layers: [[12.2,0.15],[12.6,0.15]], color: 'b5362c', slot: 'wall' },
    { t: 'box', at: [19.9,12,0], size: [0.3,0.8,2], color: 'b5362c', slot: 'wall', deg: 0 },
    { t: 'box', at: [20.1,7.7,0], size: [0.1,2.9,2.5], color: 'e3b54a', slot: 'wall', deg: 0 },
    { t: 'box', at: [20.1,11,0], size: [0.1,0.8,2], color: 'e9dcc4', slot: 'wall', deg: 0 }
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
