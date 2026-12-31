// Dunsany Castle and Demesne: Grey limestone Irish castle with battlements throughout, square towers at the corners and along the entrance front, and a lower arched service range.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dunsany_castle_and_demesne',
  title: 'Dunsany Castle and Demesne',
  anchor: [-6.6208333,53.5356364],
  heading: 31,
  description: 'Grey limestone Irish castle with battlements throughout, square towers at the corners and along the entrance front, and a lower arched service range.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'aaa89c', roof: '6a6c70', trim: 'bdbbb0', base: '8b897f', glass: '333b42', door: '43352a' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [1.2,3,20,27,0] },
      h: 12.5,
      floors: 3,
      face: { style: 'gothic', bay: 3.4, w: 1.1, h: 0.56, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.2 },
      courses: true,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [2.3,-20,21.4,20,0] },
      h: 9.5,
      floors: 2,
      face: { style: 'gothic', bay: 3.4, w: 1.1, h: 0.56, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.2 },
      courses: true,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [0,22.3,22.6,12,0] },
      h: 11,
      floors: 3,
      face: { style: 'gothic', bay: 3.4, w: 1.1, h: 0.56, head: 'flat', surround: 'hood', lights: [2,2] },
      base: { h: 0.9, out: 0.2 },
      courses: true,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 0.7 } },
      y: 0.03
    },
    {
      of: { rect: [12.5,27.6,7,5,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 2, h: 0.72 },
      base: { h: 0.9, out: 0.2 },
      courses: true,
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    },
    {
      of: { rect: [-12.6,37,1.2,14,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.9, gap: 0.7, h: 0.7 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10,-4],
      w: 6.4,
      h: 19,
      stages: [1,1,1,1],
      shrink: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, head: 'flat', surround: 'hood' },
      belfry: { n: 2, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-12.6,6],
      w: 6,
      h: 16,
      stages: [1,1,1,1],
      shrink: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, head: 'flat', surround: 'hood' },
      belfry: { n: 2, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-10,16],
      w: 6.2,
      h: 18,
      stages: [1,1,1,1],
      shrink: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, head: 'flat', surround: 'hood' },
      belfry: { n: 2, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-12,26.4],
      w: 4.6,
      h: 15,
      stages: [1,1,1,1],
      shrink: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, head: 'flat', surround: 'hood' },
      belfry: { n: 2, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [10,16],
      w: 5,
      h: 16,
      stages: [1,1,1,1],
      shrink: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, head: 'flat', surround: 'hood' },
      belfry: { n: 2, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    {
      t: 'tower',
      at: [-6,-28],
      w: 5,
      h: 12,
      stages: [1,1,1,1],
      shrink: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, head: 'flat', surround: 'hood' },
      belfry: { n: 2, w: 0.7, h: 0.55 },
      top: 'crenel',
      y: 0.02
    },
    { t: 'turret', at: [-7.6,-1.4], w: 2.6, y: 0, h: 22.5, top: 'crenel', topH: 1 },
    { t: 'arcade', mass: 4, edge: 3, depth: 0, h: 4.4, bay: 3.4, w: 2.4, thick: 0.3 },
    { t: 'door', mass: 0, edge: 3, u: 0.55, w: 2.4, h: 3.8, head: 'pointed', steps: 3 },
    { t: 'chimneys', at: [[0,0,16.5,1.6,0.8],[6,8,16.5,1.6,0.8],[2,-20,13.2,1.6,0.8]] }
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
