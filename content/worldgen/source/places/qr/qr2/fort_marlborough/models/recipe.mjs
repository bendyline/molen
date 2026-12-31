// Fort Marlborough: The fort of the East India Company at Bengkulu: thick white walls with four pointed bastions round a square parade, a triangular outwork before the gate, and a way over a bridge from one to the other. The walls follow the mapped star; the parade inside, which the map leaves out, and the ranges round it are set by eye.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_marlborough',
  title: 'Fort Marlborough',
  anchor: [102.2518093,-3.7871386],
  heading: 0,
  description: 'The fort of the East India Company at Bengkulu: thick white walls with four pointed bastions round a square parade, a triangular outwork before the gate, and a way over a bridge from one to the other. The walls follow the mapped star; the parade inside, which the map leaves out, and the ranges round it are set by eye.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -82.9,
    z: -86,
    step: 8,
    nx: 22,
    h: [-2.8,-2.3,-1.8,-1.4,-1.1,-0.8,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-2.6,-1.8,-1.4,-1,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-2.3,-1.5,-1.1,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-2.1,-1.5,-1.1,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-2,-1.5,-1.1,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-2.2,-1.9,-1.5,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.6,-0.6,-0.6,-2.4,-2.3,-1.9,-1.4,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.3,-1.1,-0.8,-0.6,-0.6,-0.6,-0.6,-2.7,-2.8,-2.3,-1.9,-1.7,-1.6,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.3,-1,-0.8,-0.8,-0.8,-0.8,-3,-3.2,-2.8,-2.3,-2,-1.7,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.2,-1.2,-1.2,-1.2,-1.2,-3.3,-3.6,-3.2,-2.8,-2.3,-1.8,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-3.7,-4,-3.6,-3.2,-2.6,-2,-1.4,-1,-0.7,-0.6,-0.6,-0.7,-0.9,-1.1,-1.3,-1.5,-1.7,-1.9,-2,-2,-2,-1.8,-4.1,-4.4,-4,-3.6,-2.9,-2.1,-1.3,-0.6,0.2,0.2,0.2,0,-0.4,-0.8,-1.1,-1.4,-1.8,-2.2,-2.4,-2.4,-2.4,-2,-4.1,-4.5,-4.2,-3.8,-2.9,-1.7,-0.7,0.3,1.2,1.2,1.1,0.7,0.2,-0.4,-0.8,-1.2,-1.6,-2,-2.3,-2.3,-2.3,-2,-3.9,-4.5,-4.2,-3.8,-2.6,-1.1,0.2,1.3,2.4,2.3,2,1.5,0.8,0.1,-0.3,-0.8,-1.2,-1.6,-1.8,-1.8,-1.8,-1.7,-3.7,-4.4,-4,-3.5,-2.2,-0.5,1.1,2.3,3.4,3.1,2.7,2.1,1.3,0.5,0,-0.5,-0.9,-1.3,-1.5,-1.5,-1.5,-1.5,-3.3,-4,-3.4,-2.7,-1.3,0.4,1.9,2.9,3.9,3.6,3.1,2.5,1.7,0.9,0.2,-0.5,-0.9,-1.3,-1.5,-1.5,-1.5,-1.5,-2.9,-3.6,-2.7,-1.9,-0.4,1.2,2.6,3.5,4.3,4,3.5,2.9,2.1,1.2,0.4,-0.4,-0.9,-1.3,-1.5,-1.5,-1.5,-1.5,-2,-2.8,-1.9,-1,0.3,1.8,3,3.7,4.4,4.2,3.9,3.2,2.2,1.3,0.4,-0.4,-0.9,-1.3,-1.5,-1.5,-1.5,-1.5,-1.2,-1.9,-1,-0.2,1,2.3,3.4,3.9,4.4,4.4,4.3,3.6,2.4,1.3,0.4,-0.4,-0.9,-1.3,-1.5,-1.5,-1.5,-1.5,-0.3,-1,-0.4,0.3,1.3,2.4,3.3,3.7,4.2,4.1,4,3.4,2.2,1.1,0.3,-0.4,-0.9,-1.3,-1.5,-1.5,-1.5,-1.4,0.5,-0.2,0.1,0.4,1.1,2.1,2.9,3.3,3.7,3.5,3.3,2.6,1.6,0.7,0.1,-0.5,-0.9,-1.3,-1.5,-1.5,-1.5,-1.3,1.3,0.5,0.5,0.5,1,1.8,2.5,2.9,3.3,3,2.6,1.9,1.1,0.4,0,-0.5,-0.9,-1.3,-1.5,-1.5,-1.5,-1.1,1.7,0.9,0.7,0.5,0.9,1.5,2.1,2.5,2.9,2.5,2.1,1.6,1,0.4,0,-0.5,-0.9,-1.3,-1.5,-1.5,-1.5,-1.1]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'd8d5c7',
    trim: 'c4c1b4',
    roof: '9a4a36',
    roof2: '8b9862',
    base: 'a7a496',
    glass: '37393a',
    door: '3b2f28',
    wall2: 'e5e2d6'
  },
  mat: {
    wall: 'plaster_lime',
    wall2: 'plaster_lime',
    trim: 'plaster_lime',
    roof: 'tile_ceramic',
    roof2: 'gravel',
    base: 'stone_ashlar'
  },
  masses: [
    {
      of: {
        ring: [[-22.1,28.3],[-38,20],[-46,25.4],[-78.5,6.6],[-47.5,-18.7],[-43.1,-16.9],[-21,-48.5],[-24.9,-55.1],[-8.8,-81.6],[10.3,-62.8],[8.2,-53.3],[46.3,-29.8],[50.2,-33.9],[79.4,-19.9],[53.8,7.8],[46.3,3.6],[23.7,43.2],[28.7,47.4],[12.6,81.4],[-11.5,53.7],[-4.6,46.5],[-15.2,32.5],[-10.7,26.8],[3,37.5],[15,37],[36,-1],[39,-19],[0,-43],[-12,-40],[-34,-6],[-31,11],[-17,21.9]]
      },
      h: 7.2,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "1": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "2": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "3": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "4": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "5": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "6": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "7": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' },
        "8": { style: 'arched', bay: 6, w: 2.2, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '4a4a46' }
      },
      base: { h: 1, out: 0.25, color: 'a9a698' },
      cornice: 'band',
      corniceColor: 'bdbaae',
      roof: { type: 'flat', parapet: 1.1, thick: 1.1, slot: 'roof2', coping: 'cfccbf' }
    },
    {
      of: { ring: [[-49.8,27],[-50.5,47.6],[-45.6,47.6],[-45.2,35.6],[-31.6,43.6],[-30,39.1]] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.15 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, thick: 0.9, slot: 'roof2', coping: 'cfccbf' }
    },
    {
      of: { ring: [[-50.8,55.2],[-52.3,77.8],[-8.8,60.2],[-24.6,43.8],[-27,47.4],[-17.8,58.2],[-46.6,69.8],[-46,55.2]] },
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.15 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, thick: 0.9, slot: 'roof2', coping: 'cfccbf' }
    },
    {
      of: { rect: [-18.7,-20.2,30,6.4,-57] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.52, frame: '6b5a45' },
      base: { h: 0.4 },
      roof: { type: 'hip', pitch: 32, over: 0.7 }
    },
    {
      of: { rect: [16.6,-26.4,36,6.4,31.6] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.52, frame: '6b5a45' },
      base: { h: 0.4 },
      roof: { type: 'hip', pitch: 32, over: 0.7 }
    },
    {
      of: { rect: [21,15.4,34,6.4,-61] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.4, w: 1.2, h: 0.52, frame: '6b5a45' },
      base: { h: 0.4 },
      roof: { type: 'hip', pitch: 32, over: 0.7 }
    },
    {
      of: { ring: [[-26,39.6],[-22.4,43.6],[-15.6,34.4],[-20.6,31.4]] },
      h: 0.55,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: '9d8f79', slot: 'base' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-16.3,27.4],
      deg: 38.3,
      w: 8.4,
      h: 8.7,
      thick: 8.6,
      slot: 'wall',
      arches: [{"w":3.5,"h":4.6}],
      cornice: 'band',
      trim: '4a4a4a'
    },
    {
      t: 'gate',
      at: [-19.16,31.02],
      deg: 38.3,
      w: 6.4,
      h: 7.4,
      thick: 1.3,
      slot: 'trim',
      color: '47474a',
      arches: [{"w":3.5,"h":4.6}],
      cornice: 'classical',
      trim: '3e3e41'
    },
    {
      t: 'gate',
      at: [-13.440000000000001,23.779999999999998],
      deg: 38.3,
      w: 6.4,
      h: 7.4,
      thick: 1.3,
      slot: 'trim',
      color: '47474a',
      arches: [{"w":3.5,"h":4.6}],
      cornice: 'classical',
      trim: '3e3e41'
    },
    {
      t: 'gate',
      at: [-48.4,51.4],
      deg: 88,
      w: 7.8,
      h: 6.4,
      thick: 6.4,
      slot: 'wall',
      arches: [{"w":3.5,"h":4.2}],
      cornice: 'classical',
      trim: 'b9b6a9'
    },
    {
      near: 2,
      t: 'rods',
      color: '3d3a36',
      lines: [
        [[-24.5,1.5,38.6],[-20.3,1.5,32.4],0.05],
        [[-24.5,1.05,38.6],[-20.3,1.05,32.4],0.04],
        [[-24.5,0.5,38.6],[-24.5,1.55,38.6],0.05],
        [[-23.45,0.5,37.05],[-23.45,1.55,37.05],0.05],
        [[-22.4,0.5,35.5],[-22.4,1.55,35.5],0.05],
        [[-21.35,0.5,33.95],[-21.35,1.55,33.95],0.05],
        [[-20.3,0.5,32.4],[-20.3,1.55,32.4],0.05]
      ]
    },
    {
      near: 2,
      t: 'rods',
      color: '3d3a36',
      lines: [
        [[-21.4,1.5,42.2],[-16.4,1.5,35],0.05],
        [[-21.4,1.05,42.2],[-16.4,1.05,35],0.04],
        [[-21.4,0.5,42.2],[-21.4,1.55,42.2],0.05],
        [[-20.15,0.5,40.400000000000006],[-20.15,1.55,40.400000000000006],0.05],
        [[-18.9,0.5,38.6],[-18.9,1.55,38.6],0.05],
        [[-17.65,0.5,36.8],[-17.65,1.55,36.8],0.05],
        [[-16.4,0.5,35],[-16.4,1.55,35],0.05]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'bfbbae',
      at: [[-31,0,55.6,2.6,1.1,1.4,20],[-35.4,0,57.4,2.6,1.1,1.4,20],[-39.8,0,59.2,2.6,1.1,1.4,20]]
    },
    { t: 'flag', at: [0,0,0], h: 14, color: 'c0302a' },
    {
      near: 2,
      t: 'rods',
      color: '33363a',
      lines: [[[-65.0603073792141,7.75,6.342020143325668],[-67.50350819325746,7.95,5.45276777067893],0.2]]
    },
    {
      near: 2,
      t: 'rods',
      color: '33363a',
      lines: [[[-10.17364817766693,7.75,-69.0151922469878],[-9.722162915732913,7.95,-71.57569240481953],0.2]]
    },
    {
      near: 2,
      t: 'rods',
      color: '33363a',
      lines: [[[66.0603073792141,7.75,-18.65797985667433],[68.50350819325746,7.95,-19.547232229321068],0.2]]
    },
    {
      near: 2,
      t: 'rods',
      color: '33363a',
      lines: [[[10.82635182233307,7.75,67.0151922469878],[11.27783708426709,7.95,69.57569240481953],0.2]]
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
