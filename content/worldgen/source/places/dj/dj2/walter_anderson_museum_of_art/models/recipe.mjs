// Walter Anderson Museum of Art: Low grey-green clapboard wings with metal gable roofs round a tall, lopsided glass gable that marks the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'walter_anderson_museum_of_art',
  title: 'Walter Anderson Museum of Art',
  anchor: [-88.82750521,30.41054492],
  heading: -90,
  description: 'Low grey-green clapboard wings with metal gable roofs round a tall, lopsided glass gable that marks the entrance.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.7,
    z: -20.8,
    step: 6,
    nx: 10,
    h: [-0.5,-0.1,0.2,0.5,0.5,0.5,0.6,1,1.4,0.4,-0.5,-0.2,0,0.2,0.3,0.5,0.6,0.8,1.1,0.1,-0.5,-0.3,-0.2,-0.1,0.1,0.4,0.6,0.7,0.8,-0.2,-0.6,-0.4,-0.4,-0.4,0,0.3,0.6,0.6,0.6,-0.3,-0.9,-0.7,-0.6,-0.4,0,0.3,0.6,0.8,1,0,-1.3,-1,-0.7,-0.4,0,0.3,0.6,1,1.3,0.3,-1.4,-1.1,-0.8,-0.4,0,0.3,0.6,1,1.4,0.5,-1.4,-1.1,-0.8,-0.4,0,0.3,0.6,1,1.4,0.4,-1.4,-1.1,-0.8,-0.4,0,0.3,0.6,1,1.4,0.4]
  }
};

const design = {
  tone: { wall: '96a39c', trim: 'd9ddd6', roof: '8d979b', base: '8a8378', glass: '6f8d96', door: '5c6a6e' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [-8.75,-2.3000000000000007,9.5,28.6,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 1.4, h: 0.5 },
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [1.15,-1.1500000000000004,10.3,26.3,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 1.4, h: 0.5 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [12.9,0,14.8,14.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.6, h: 0.5 },
      roof: { type: 'gable', pitch: 32, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-16.65,-0.3999999999999999,7.300000000000001,5.8,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.3 }
    },
    {
      of: { rect: [-9.7,13.85,8.200000000000001,4.699999999999999,0] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'modern', n: 1, w: 2.2, h: 0.56, lights: [1,1], sillAt: 0.14 } },
      roof: { type: 'shed', rise: 0.9, down: 180, over: 0.25 }
    },
    {
      of: { rect: [3.8,13.75,4.6,4.5,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.2, h: 0.5 },
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'glass',
      color: '6f8d96',
      faces: [[[-5.6,0,16.4],[3.6,0,16.4],[3.6,6.2,16.4],[0.9,10.6,16.4],[-5.6,7.2,16.4]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '96a39c',
      faces: [
        [[-5.6,0,10],[-5.6,0,16.35],[-5.6,7.2,16.35],[-5.6,7.2,10]],
        [[3.6,0,16.35],[3.6,0,10],[3.6,6.2,10],[3.6,6.2,16.35]],
        [[-5.6,0,10],[-5.6,7.2,10],[0.9,10.6,10],[3.6,6.2,10],[3.6,0,10]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8d979b',
      faces: [
        [[-6,7.1,17],[0.9,10.75,17],[0.9,10.75,9.8],[-6,7.1,9.8]],
        [[0.9,10.75,17],[4,5.7,17],[4,5.7,9.8],[0.9,10.75,9.8]]
      ]
    },
    {
      t: 'rods',
      color: 'e4e7e2',
      lines: [
        [[-6,7.15,17.05],[0.9,10.8,17.05],0.22],
        [[0.9,10.8,17.05],[4,5.75,17.05],0.22],
        [[-5.6,0,16.5],[-5.6,7.2,16.5],0.09],
        [[-3.7,0,16.5],[-3.7,8.188,16.5],0.09],
        [[-1.8,0,16.5],[-1.8,9.176,16.5],0.09],
        [[0.1,0,16.5],[0.1,10.164,16.5],0.09],
        [[1.9,0,16.5],[1.9,8.97,16.5],0.09],
        [[3.6,0,16.5],[3.6,6.199,16.5],0.09],
        [[-5.6,3,16.5],[3.6,3,16.5],0.07],
        [[-5.6,6.2,16.5],[3.6,6.2,16.5],0.07]
      ]
    },
    { t: 'boxes', at: [[-11.8,1,16.35,2,3.2,0.1,0]], color: '2f8f8c', slot: 'trim' },
    { t: 'boxes', at: [[-11.8,2.4,16.45,1.4,1.5,0.05,0]], color: 'b4443a', slot: 'trim', near: 1 }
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
