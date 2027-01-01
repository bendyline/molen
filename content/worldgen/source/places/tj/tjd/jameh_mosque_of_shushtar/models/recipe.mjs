// Jameh Mosque of Shushtar: Jameh Mosque of Shushtar: a tan brick courtyard mosque with a tall two-tier wall of pointed arches between great round buttresses, a turquoise tiled octagonal lantern, a patterned round brick minaret and a steel canopy over the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jameh_mosque_of_shushtar',
  title: 'Jameh Mosque of Shushtar',
  anchor: [48.84729239,32.04157222],
  heading: 49,
  description: 'Jameh Mosque of Shushtar: a tan brick courtyard mosque with a tall two-tier wall of pointed arches between great round buttresses, a turquoise tiled octagonal lantern, a patterned round brick minaret and a steel canopy over the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.1,
    z: -29.1,
    step: 6,
    nx: 12,
    h: [-2.6,-2,-1.5,-1,-0.8,-0.3,0.4,1,1.3,1.4,1.3,0.8,-2.1,-1.5,-1,-0.7,-0.5,-0.1,0.4,1,1.5,1.8,1.3,0.8,-1.9,-1.2,-0.8,-0.5,-0.3,0,0.4,0.9,1.5,1.6,1.4,0.9,-1.8,-1.2,-0.7,-0.3,-0.1,0.1,0.5,0.9,1.2,1.2,1.2,0.9,-1.8,-1.3,-0.7,-0.3,-0.1,0.1,0.4,0.7,1,1,1,0.5,-1.9,-1.3,-0.8,-0.7,-0.4,-0.1,0.1,0.3,0.5,1,0.7,0.2,-2.1,-1.5,-1.2,-1.2,-1,-0.7,-0.5,-0.3,0,0.3,0.4,0,-2.5,-2.1,-1.9,-1.9,-1.7,-1.5,-1.2,-1,-0.7,-0.4,-0.2,-0.2,-3,-2.7,-2.4,-2.4,-2.4,-2.2,-2,-1.7,-1.2,-0.8,-0.6,-0.8,-3.3,-3.1,-2.8,-2.9,-2.9,-2.9,-2.7,-2.2,-1.7,-1.3,-1.1,-1.4,-3.6,-3.4,-3.3,-3.4,-3.4,-3.4,-3.1,-2.8,-2.3,-1.9,-1.7,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'bb9a72', trim: 'a5855f', roof: 'b09372', base: '9a8163', glass: '2a241e', door: '5a3a22' },
  mat: { wall: 'brick', roof: 'gravel', trim: 'brick' },
  masses: [
    {
      of: { rect: [0,-18,50,14,0] },
      h: 7.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.74,
        sillAt: 0.02,
        head: 'pointed',
        surround: 'arch',
        trim: 'd2b58c',
        frame: '6a4a30',
        glass: '2a2018'
      },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-23,4,4.5,30,0] },
      h: 6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.74,
        sillAt: 0.02,
        head: 'pointed',
        surround: 'arch',
        trim: 'd2b58c',
        frame: '6a4a30',
        glass: '2a2018'
      },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [23,4,4.5,30,0] },
      h: 6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 2.4,
        h: 0.74,
        sillAt: 0.02,
        head: 'pointed',
        surround: 'arch',
        trim: 'd2b58c',
        frame: '6a4a30',
        glass: '2a2018'
      },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-15.3,19.6,19.4,2,0] },
      h: 12.5,
      floors: [6,6.5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 3,
        h: 0.78,
        sillAt: 0.04,
        head: 'pointed',
        surround: 'arch',
        trim: 'd2b58c',
        frame: '6a4a30',
        glass: '2a2018',
        lights: [1,1]
      },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [15.3,19.6,19.4,2,0] },
      h: 12.5,
      floors: [6,6.5],
      face: {
        style: 'arched',
        bay: 4.6,
        w: 3,
        h: 0.78,
        sillAt: 0.04,
        head: 'pointed',
        surround: 'arch',
        trim: 'd2b58c',
        frame: '6a4a30',
        glass: '2a2018',
        lights: [1,1]
      },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0,19.7,11.2,2.4,0] },
      h: 15,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.6,
        w: 5.4,
        h: 0.66,
        sillAt: 0.02,
        head: 'pointed',
        surround: 'arch',
        trim: 'd2b58c',
        frame: '6a4a30',
        glass: '2a2018',
        n: 1
      },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-25.2,20.2],
      layers: [[0,1.785],[12.4,1.7],[12.5,1.9040000000000001],[13,1.9040000000000001],[13,0.05]],
      color: 'bb9a72',
      near: 0
    },
    {
      t: 'turned',
      at: [-15.9,20.2],
      layers: [[0,1.785],[12.4,1.7],[12.5,1.9040000000000001],[13,1.9040000000000001],[13,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [-6.4,20.2],
      layers: [[0,1.785],[15,1.7],[15.1,1.9040000000000001],[15.6,1.9040000000000001],[15.6,0.05]],
      color: 'bb9a72',
      near: 0
    },
    {
      t: 'turned',
      at: [6.4,20.2],
      layers: [[0,1.785],[15,1.7],[15.1,1.9040000000000001],[15.6,1.9040000000000001],[15.6,0.05]],
      color: 'bb9a72',
      near: 0
    },
    {
      t: 'turned',
      at: [15.9,20.2],
      layers: [[0,1.785],[12.4,1.7],[12.5,1.9040000000000001],[13,1.9040000000000001],[13,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [25.2,20.2],
      layers: [[0,1.785],[12.4,1.7],[12.5,1.9040000000000001],[13,1.9040000000000001],[13,0.05]],
      color: 'bb9a72',
      near: 0
    },
    { t: 'turned', at: [-6.4,20.2], layers: [[15.6,1.35],[16.2,1.35],[16.2,0.1]], color: 'bb9a72' },
    {
      t: 'boxes',
      at: [[-5.15,16.2,20.72,0.55,3.3,0.55],[-5.88,16.2,21.45,0.55,3.3,0.55],[-6.92,16.2,21.45,0.55,3.3,0.55],[-7.65,16.2,20.72,0.55,3.3,0.55],[-7.65,16.2,19.68,0.55,3.3,0.55],[-6.92,16.2,18.95,0.55,3.3,0.55],[-5.88,16.2,18.95,0.55,3.3,0.55],[-5.15,16.2,19.68,0.55,3.3,0.55]],
      color: '3f9aa6'
    },
    {
      t: 'turned',
      at: [-6.4,20.2],
      layers: [[19.2,1.5],[19.5,1.6],[19.5,1.7],[20.3,1.55],[20.3,0.4],[21.1,0.35],[21.1,0.05]],
      color: '3f9aa6'
    },
    { t: 'turned', at: [-6.4,20.2], layers: [[19.75,1.68],[20,1.66]], color: '2a4a78', near: 1 },
    {
      t: 'turned',
      at: [23.6,17],
      layers: [[0,2.1],[13,1.75],[24,1.3],[24.6,1.55],[25.2,1.55],[25.2,0.9],[27,0.7],[27.6,0.05]],
      color: 'bb9a72'
    },
    { t: 'turned', at: [23.6,17], layers: [[14,1.749],[14.6,1.7244000000000002]], color: '3f9aa6', near: 1 },
    { t: 'turned', at: [23.6,17], layers: [[15.6,1.6834],[16.2,1.6588]], color: '2a4a78', near: 1 },
    { t: 'turned', at: [23.6,17], layers: [[17.2,1.6178000000000001],[17.8,1.5932]], color: '3f9aa6', near: 1 },
    { t: 'turned', at: [23.6,17], layers: [[18.8,1.5522],[19.400000000000002,1.5276]], color: '2a4a78', near: 1 },
    { t: 'turned', at: [23.6,17], layers: [[20.4,1.4866000000000001],[21,1.4620000000000002]], color: '3f9aa6', near: 1 },
    { t: 'turned', at: [23.6,17], layers: [[22,1.421],[22.6,1.3964]], color: '2a4a78', near: 1 },
    {
      t: 'boxes',
      at: [[-14.5,0,-3,0.25,7.4,0.25],[-14.5,0,4,0.25,7.4,0.25],[-14.5,0,11,0.25,7.4,0.25],[-6,0,-3,0.25,7.4,0.25],[-6,0,4,0.25,7.4,0.25],[-6,0,11,0.25,7.4,0.25],[3,0,-3,0.25,7.4,0.25],[3,0,4,0.25,7.4,0.25],[3,0,11,0.25,7.4,0.25],[7.5,0,-3,0.25,7.4,0.25],[7.5,0,4,0.25,7.4,0.25],[7.5,0,11,0.25,7.4,0.25]],
      color: '5d5f60',
      near: 1
    },
    { t: 'box', at: [-2,7.4,4], size: [26,0.25,15], color: '8a8d8c' },
    {
      t: 'turned',
      at: [-18,-9.6],
      layers: [[0,0.9974999999999999],[7,0.95],[7.1,1.064],[7.6,1.064],[7.6,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [-12,-9.6],
      layers: [[0,0.9974999999999999],[7,0.95],[7.1,1.064],[7.6,1.064],[7.6,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [-6,-9.6],
      layers: [[0,0.9974999999999999],[7,0.95],[7.1,1.064],[7.6,1.064],[7.6,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [6,-9.6],
      layers: [[0,0.9974999999999999],[7,0.95],[7.1,1.064],[7.6,1.064],[7.6,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [12,-9.6],
      layers: [[0,0.9974999999999999],[7,0.95],[7.1,1.064],[7.6,1.064],[7.6,0.05]],
      color: 'bb9a72',
      near: 1
    },
    {
      t: 'turned',
      at: [18,-9.6],
      layers: [[0,0.9974999999999999],[7,0.95],[7.1,1.064],[7.6,1.064],[7.6,0.05]],
      color: 'bb9a72',
      near: 1
    },
    { t: 'door', mass: 0, edge: 0, w: 3, h: 5, head: 'pointed', surround: 'a5855f' }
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
