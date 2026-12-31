// Dolstad Church: Dolstad Church in Mosjoen: a red-painted timber church of 1735 on an eight-sided cross plan, with white window frames, a broad central roof and a red octagonal drum carrying a slender green spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dolstad_church',
  title: 'Dolstad Church',
  anchor: [13.204022,65.8444731],
  heading: 90,
  description: 'Dolstad Church in Mosjoen: a red-painted timber church of 1735 on an eight-sided cross plan, with white window frames, a broad central roof and a red octagonal drum carrying a slender green spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.2,
    z: -25.5,
    step: 6,
    nx: 9,
    h: [0.4,0.2,-0.1,-0.3,-0.4,-0.6,-0.8,-1.1,-1.3,0.4,0.2,0,-0.2,-0.4,-0.6,-0.8,-1.1,-1.3,0.5,0.3,0.1,-0.1,-0.3,-0.5,-0.8,-1.1,-1.3,0.6,0.4,0.2,0,-0.2,-0.5,-0.7,-1,-1.3,0.6,0.5,0.3,0.1,-0.1,-0.3,-0.6,-1,-1.3,0.7,0.6,0.4,0.3,0,-0.2,-0.5,-0.9,-1.2,0.7,0.6,0.5,0.3,0.1,-0.1,-0.5,-0.8,-1.2,0.8,0.7,0.6,0.4,0.2,-0.1,-0.4,-0.8,-1.1,0.9,0.7,0.6,0.5,0.2,0,-0.3,-0.7,-1,0.9,0.7,0.6,0.4,0.2,0,-0.3,-0.7,-1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a23c2c', trim: 'e8e4da', roof: '54565a', base: '8d867a', glass: '333b46', door: '6e2a20' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { circle: [0.9,1,10.6,8,22.5] },
      h: 7.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        frame: 'e8e4da',
        lights: [3,4],
        surround: 'flat',
        trim: 'e8e4da'
      },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'pyramid', rise: 6.6, over: 0.7 }
    },
    {
      of: { rect: [-0.1,14.5,9,9,0] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        frame: 'e8e4da',
        lights: [3,4],
        surround: 'flat',
        trim: 'e8e4da'
      },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [1.6,-12.4,8.8,9,0] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        frame: 'e8e4da',
        lights: [3,4],
        surround: 'flat',
        trim: 'e8e4da'
      },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [12.4,1,8,7,0] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        frame: 'e8e4da',
        lights: [3,4],
        surround: 'flat',
        trim: 'e8e4da'
      },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [-11.3,0.4,7.2,8.8,0] },
      h: 6.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        frame: 'e8e4da',
        lights: [3,4],
        surround: 'flat',
        trim: 'e8e4da'
      },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [-0.2,20.2,5.4,3.2,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [1.8,-18.8,5.4,4.4,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [17.1,2.2,2.8,4,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    },
    {
      of: { rect: [-16.1,0.3,3,3.8,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.6, gableColor: 'a23c2c', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.9,1],
      r: 2.3,
      n: 8,
      y: 12,
      h: 6.2,
      color: 'a23c2c',
      belfry: { n: 1, w: 0.8, h: 0.5, head: 'round' },
      top: 'bell',
      topH: 2.6,
      topColor: '5f8a72'
    },
    {
      t: 'turned',
      at: [0.9,1],
      layers: [[20.6,1.2],[21,1.15],[21.1,0.8],[22.8,0.8],[23,1.15],[23.6,0.9],[31.5,0.08]],
      color: '5f8a72'
    },
    { t: 'finial', at: [0.9,1], y: 31.4, kind: 'vane', h: 1.6, color: '2e3234' },
    { t: 'door', mass: 5, edge: 0, w: 1.8, h: 2.7, color: '6e2a20', surround: 'e8e4da' },
    { t: 'door', mass: 7, edge: 1, w: 1.6, h: 2.5, color: '6e2a20' },
    { t: 'door', mass: 8, edge: 3, w: 1.6, h: 2.5, color: '6e2a20' }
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
