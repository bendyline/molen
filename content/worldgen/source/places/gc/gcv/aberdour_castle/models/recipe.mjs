// Aberdour Castle: Partly ruined Scottish castle in rough brown sandstone: a broken tower house at one end, then ranges with crow-stepped gables and tall chimneys that are still roofed.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aberdour_castle',
  title: 'Aberdour Castle',
  anchor: [-3.29822117,56.05526019],
  heading: -26.56505118,
  description: 'Partly ruined Scottish castle in rough brown sandstone: a broken tower house at one end, then ranges with crow-stepped gables and tall chimneys that are still roofed.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.4,
    z: -19.4,
    step: 6,
    nx: 13,
    h: [-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.5,0.5,0.4,0.5,0.5,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.4,0.4,0.3,0.3,0.4,-0.4,-0.3,-0.2,0,0,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.3,-0.5,-0.4,-0.3,-0.2,-0.1,0,0,0.1,0.1,0.1,0.1,0.1,0.2,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,-0.1,-0.1,0,0,0,0.1,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-1,-0.9,-0.9,-0.8,-0.7,-0.7,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-1.1,-1.1,-1,-1,-1,-0.9,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.5,-1.3,-1.3,-1.3,-1.2,-1.2,-1.1,-1,-1,-1,-0.9,-0.9,-0.8,-0.8]
  }
};

const design = {
  tone: { wall: 'a9825f', roof: '54555c', trim: 'b9966f', base: '87684d', glass: '2b3036', door: '4a3726' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [17,6.6,23,10,-6] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 3.8, w: 0.9, h: 0.42 },
      roof: { type: 'gable', pitch: 48, verge: 'stepped' }
    },
    {
      of: { rect: [25.4,9,7,11.4,-6] },
      y: 0.03,
      h: 8,
      floors: 3,
      face: { style: 'cottage', bay: 3.8, w: 0.9, h: 0.42 },
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'stepped' }
    },
    {
      of: { rect: [-1.5,3,14,12.6,-6] },
      h: 9.4,
      floors: 3,
      face: { style: 'cottage', bay: 3.8, w: 0.9, h: 0.42 },
      roof: { type: 'gable', pitch: 46, verge: 'stepped' }
    },
    { of: { rect: [-18,-3,8,8,-6] }, h: 0.6, hidden: true }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-28.6,-12.4],[-8.6,-14.6],[-7,0],[-27,8.6]],
      closed: true,
      thick: 1.6,
      h: [13,9,14,6],
      ragged: 0.45,
      step: 1.8,
      color: 'a47d5a',
      holes: [
        { edge: 0, at: 3, n: 3, bay: 5, w: 1, h: 1.4, sill: 4, head: 'flat' },
        { edge: 3, at: 4, n: 3, bay: 6, w: 1, h: 1.4, sill: 3, head: 'flat' },
        { edge: 2, at: 4, n: 2, bay: 7, w: 1.2, h: 1.8, sill: 5, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-18.5,-13.5],[-17,4]], thick: 1.2, h: [11,7], ragged: 0.5 },
    {
      t: 'tower',
      at: [-9.6,1],
      w: 5.4,
      h: 16.5,
      stages: [1,1,1],
      shrink: 1,
      belfry: false,
      top: 'flat',
      parapet: 0.8,
      y: 0.02
    },
    {
      t: 'chimneys',
      at: [[10,6.8,14.2,1.3,0.8],[20,5.8,14.2,1.3,0.8],[25.4,4,16.6,1.4,0.8],[-7,3.6,17,0.9,1.6],[4.6,2.3,17,0.9,1.6]]
    },
    { t: 'wall', path: [[-28,9.5],[-28,27],[29,22],[29,14]], thick: 0.7, h: 2.2 },
    { t: 'door', mass: 2, edge: 0, w: 1.3, h: 2.3 }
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
