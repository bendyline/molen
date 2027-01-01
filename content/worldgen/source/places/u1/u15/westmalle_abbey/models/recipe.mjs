// Westmalle Abbey: Westmalle Abbey, the Trappist monastery: two-storey red brick wings under steep slate roofs around the cloister garden, the abbey church with its rounded end along one side, and a tall square brick tower with clock, arched belfry openings and a slate pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'westmalle_abbey',
  title: 'Westmalle Abbey',
  anchor: [4.65669425,51.28470998],
  heading: 30.96375653,
  description: 'Westmalle Abbey, the Trappist monastery: two-storey red brick wings under steep slate roofs around the cloister garden, the abbey church with its rounded end along one side, and a tall square brick tower with clock, arched belfry openings and a slate pyramid roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53.4,
    z: -49.4,
    step: 6,
    nx: 18,
    h: [-1.5,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.3,-0.2,-0.1,0.1,0.2,0.3,0.4,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,0.3,0.5,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.7,-0.6,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.5,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.8,-0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.2,0.3,0.5,-1.5,-1.4,-1.3,-1.1,-1,-0.9,-0.8,-0.6,-0.5,-0.4,-0.2,-0.1,0.1,0.2,0.2,0.3,0.4,0.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.7,-0.6,-0.4,-0.3,-0.1,0,0.1,0.2,0.3,0.3,0.4,0.5,-1.4,-1.3,-1.2,-1.1,-0.9,-0.8,-0.6,-0.5,-0.3,-0.2,0,0.1,0.2,0.3,0.4,0.5,0.5,0.6,-1.4,-1.3,-1.2,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,-0.1,0,0.2,0.3,0.4,0.5,0.6,0.7,0.7,-1.4,-1.3,-1.2,-1.1,-0.9,-0.7,-0.6,-0.4,-0.2,0,0.1,0.3,0.4,0.5,0.6,0.7,0.7,0.8,-1.5,-1.4,-1.2,-1.1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.5,0.5,0.6,0.7,0.8,0.8,-1.5,-1.3,-1.2,-1,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.6,0.7,0.8,0.8,0.9,0.9,-1.4,-1.3,-1.1,-1,-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.6,0.7,0.8,0.8,0.9,0.9,1,-1.4,-1.3,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0,0.3,0.5,0.6,0.8,0.9,0.9,1,1,1,-1.4,-1.3,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0.1,0.3,0.5,0.7,0.8,0.9,1,1,1.1,1.1,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0,0.3,0.6,0.7,0.8,0.9,1,1.1,1.1,1.2,-1.5,-1.4,-1.2,-1,-0.8,-0.6,-0.4,-0.2,0.1,0.3,0.6,0.7,0.8,1,1.1,1.2,1.2,1.2,-1.5,-1.4,-1.2,-1.1,-0.9,-0.6,-0.4,-0.2,0.1,0.3,0.6,0.8,0.9,1,1.1,1.2,1.3,1.3,-1.6,-1.4,-1.3,-1.1,-0.9,-0.7,-0.4,-0.2,0,0.3,0.5,0.7,0.9,1,1.1,1.2,1.3,1.3,-1.6,-1.4,-1.4,-1.2,-1,-0.7,-0.5,-0.2,0,0.2,0.4,0.6,0.8,0.9,1.1,1.2,1.2,1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '98604e', roof: '50545a', trim: 'd8d0bc', base: '6f5248', glass: '3c4450', door: '54311f' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.5,-39,83,12,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.2,
        h: 0.6,
        sillAt: 0.24,
        frame: 'e4ddcc',
        rows: { "1": { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, frame: 'e4ddcc' } }
      },
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: '98604e' }
    },
    {
      of: { rect: [33,-6.5,13,77,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.2,
        h: 0.6,
        sillAt: 0.24,
        frame: 'e4ddcc',
        rows: { "1": { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, frame: 'e4ddcc' } }
      },
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '98604e' },
      y: 0.02
    },
    {
      of: { rect: [24,36,30,17.6,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.2,
        h: 0.6,
        sillAt: 0.24,
        frame: 'e4ddcc',
        rows: { "1": { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, frame: 'e4ddcc' } }
      },
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4, gableColor: '98604e' },
      y: 0.03
    },
    {
      of: { rect: [-31,-2,13.6,64,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.2,
        h: 0.6,
        sillAt: 0.24,
        frame: 'e4ddcc',
        rows: { "1": { style: 'georgian', bay: 3.6, w: 1.1, h: 0.55, frame: 'e4ddcc' } }
      },
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: '98604e' },
      y: 0.04
    },
    {
      of: { rect: [-7.5,28.4,33,3,0] },
      y: 0.05,
      h: 4,
      floors: 1,
      face: 'arched',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-14.5,37.5,47,14.6,0] },
      y: 0.06,
      h: 13,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.55, sillAt: 0.3, frame: 'e4ddcc' },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.4, gableColor: '98604e' }
    },
    {
      of: { apse: [-38,37.5,7.3,180,10,0] },
      y: 0.07,
      h: 12.6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.3, frame: 'e4ddcc' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 46, over: 0.4 }
    },
    {
      of: { apse: [-38,37.5,11,180,10,0] },
      y: 0.08,
      h: 5,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 0.9, h: 0.55, sillAt: 0.22, frame: 'e4ddcc' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-31,46],
      w: 6.6,
      h: 30,
      stages: [2.2,1,1],
      belfry: { n: 3, w: 1, h: 2.8 },
      clock: { r: 1.1 },
      top: 'pyramid',
      topH: 8.5,
      topColor: '50545a',
      quoins: false,
      color: '98604e'
    },
    { t: 'box', at: [-31,18.6,46], size: [7.1,0.35,7.1], color: 'd8d0bc' },
    { t: 'box', at: [-31,25.4,46], size: [7.1,0.35,7.1], color: 'd8d0bc' },
    { t: 'box', at: [-31,29.6,46], size: [7.1,0.35,7.1], color: 'd8d0bc' },
    { t: 'finial', at: [-31,46], y: 38.4, kind: 'cross', h: 1.8 }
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
