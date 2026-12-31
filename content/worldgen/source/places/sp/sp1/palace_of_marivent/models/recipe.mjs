// Palace of Marivent: Pale Mallorcan villa above the sea: two-storey wings under low, wide-eaved ochre tile roofs, and a raised central lookout with its own pyramid roof and finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palace_of_marivent',
  title: 'Palace of Marivent',
  anchor: [2.61149474,39.5500977],
  heading: 3.814,
  description: 'Pale Mallorcan villa above the sea: two-storey wings under low, wide-eaved ochre tile roofs, and a raised central lookout with its own pyramid roof and finial.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.9,
    z: -17,
    step: 6,
    nx: 10,
    h: [-1.3,-0.8,0,0.9,1.9,2.6,3.4,4.1,4.8,5.5,-1.9,-1.2,-0.5,0.4,1.2,2,2.8,3.6,4.3,4.9,-2.4,-1.7,-0.9,-0.2,0.5,1.4,2.3,3,3.7,4.3,-3,-2.1,-1.4,-0.8,-0.3,0.6,1.4,2.1,2.7,3.3,-3.8,-2.7,-1.9,-1.5,-1.2,-0.4,0.4,1.1,1.7,2.3,-4.7,-3.3,-2.3,-2.2,-2,-1.3,-0.6,0.1,0.6,1.2,-5.1,-3.6,-2.5,-2.4,-2.5,-2,-1.4,-0.9,-0.4,0.1]
  }
};

const design = {
  front: 2,
  tone: { wall: 'e6ddca', trim: 'f0e9da', base: 'a89a84', roof: 'c2925c', glass: '33404a', door: '5a3a28' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[16.6,-12],[-13.4,-12],[-13.4,1.2],[16.6,1.2]] },
      h: 7.4,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.55, frame: '5a3a28', surround: 'flat', rows: { "1": { head: 'flat' } } },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 1, dir: 0 }
    },
    {
      of: { ring: [[-13,-10.2],[-19.9,-10.2],[-19.9,-0.4],[-13,-0.4]] },
      h: 6.8,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.55, frame: '5a3a28', surround: 'flat', rows: { "1": { head: 'flat' } } },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 1, dir: 0 },
      y: 0
    },
    {
      of: { ring: [[-4.1,1],[-12,1],[-12,9.8],[-4.1,9.8]] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.55, frame: '5a3a28', surround: 'flat', rows: { "1": { head: 'flat' } } },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 1, dir: 90 },
      y: 0
    },
    {
      of: { ring: [[20,1],[10.6,1],[10.6,11.8],[20,11.8]] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.55, frame: '5a3a28', surround: 'flat', rows: { "1": { head: 'flat' } } },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 20, over: 1, dir: 90 },
      y: 0
    },
    {
      of: { ring: [[7,-11],[-5,-11],[-5,-0.5],[7,-0.5]] },
      h: 11.4,
      floors: 3,
      face: { style: 'arched', bay: 2.4, w: 1.1, h: 0.55 },
      cornice: 'simple',
      y: 0,
      roof: { type: 'hip', pitch: 21, over: 1.6 }
    }
  ],
  parts: [
    { t: 'finial', at: [1,-5.7], y: 13.5, h: 1.8, kind: 'ball' },
    { t: 'arcade', mass: 0, edge: 2, depth: 2.4, h: 3.4, bay: 2.8, roofColor: 'c2925c' },
    { t: 'chimneys', at: [[-9,-8,10.4,0.8,0.8],[12,-8,10.4,0.8,0.8]] }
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
