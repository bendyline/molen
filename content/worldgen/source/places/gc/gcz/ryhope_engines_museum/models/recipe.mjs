// Ryhope Engines Museum: A Victorian waterworks pumping station in red brick with stone trim: a tall engine house with shaped gables and long round-headed windows, a lower boiler house with three slate roofs, and a tall brick chimney. The water ponds lie on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ryhope_engines_museum',
  title: 'Ryhope Engines Museum',
  anchor: [-1.372257,54.8653399],
  heading: 0.455001,
  description: 'A Victorian waterworks pumping station in red brick with stone trim: a tall engine house with shaped gables and long round-headed windows, a lower boiler house with three slate roofs, and a tall brick chimney. The water ponds lie on both sides.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.8,
    z: -19.8,
    step: 6,
    nx: 10,
    h: [1.9,1.6,1.2,0.9,0.6,0.3,0,-0.3,-0.7,-1,1.7,1.4,1.1,0.8,0.4,0.1,-0.2,-0.5,-0.8,-1.1,1.5,1.2,0.9,0.6,0.3,0,-0.4,-0.7,-1,-1.3,1.3,1,0.7,0.4,0.1,-0.2,-0.5,-0.8,-1.1,-1.5,1.2,0.8,0.5,0.2,-0.1,-0.4,-0.7,-1,-1.3,-1.7,1,0.7,0.4,0.1,-0.3,-0.6,-0.9,-1.2,-1.5,-1.9,0.8,0.5,0.2,-0.1,-0.4,-0.7,-1,-1.4,-1.7,-2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a8583e', trim: 'dccba6', roof: '58616b', base: 'b9a988', glass: '35424a', door: '4a3326', wall2: '9b4f38' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [11.675,0.30000000000000027,20.15,12.3,0] },
      h: 12.6,
      floors: [7.4,5.2],
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.7, lights: [3,5], surround: 'arch' },
      base: { h: 1.1, out: 0.14 },
      courses: [1],
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'gable', dir: 0, pitch: 44, over: 0.1, verge: 'none' }
    },
    {
      of: { rect: [-16.8,-1.3150000000000004,7.4,15.47,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 2.1, h: 0.62, lights: [4,5], surround: 'arch' },
      faces: {
        "1": { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, lights: [3,4] },
        "3": { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, lights: [3,4] }
      },
      base: { h: 0.8, out: 0.12 },
      quoins: true,
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-9.45,-1.3150000000000004,7.3,15.47,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 2.1, h: 0.62, lights: [4,5], surround: 'arch' },
      faces: {
        "1": { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, lights: [3,4] },
        "3": { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, lights: [3,4] }
      },
      base: { h: 0.8, out: 0.12 },
      quoins: true,
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-2.0999999999999996,-1.3150000000000004,7.4,15.47,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 2.1, h: 0.62, lights: [4,5], surround: 'arch' },
      faces: {
        "1": { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, lights: [3,4] },
        "3": { style: 'arched', bay: 4.2, w: 1.6, h: 0.6, lights: [3,4] }
      },
      base: { h: 0.8, out: 0.12 },
      quoins: true,
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 36, over: 0.1, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 1,
      shape: 'dutch',
      h: 7,
      thick: 0.6,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1.5,"w":1.4,"h":2.2,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      shape: 'dutch',
      h: 7,
      thick: 0.6,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1.5,"w":1.4,"h":2.2,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      w: 7.4,
      shape: 'dutch',
      h: 6,
      thick: 0.6,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1.3,"w":1.2,"h":1.9,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      w: 7.4,
      shape: 'dutch',
      h: 6,
      thick: 0.6,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1.3,"w":1.2,"h":1.9,"head":"round"}]
    },
    { t: 'portal', mass: 0, edge: 0, w: 3.6, h: 4.4, d: 0.7, rise: 1.2, doorW: 1.8, doorH: 3.2, steps: 3, slot: 'trim' },
    { t: 'cupola', at: [11.7,0.3], y: 18.2, r: 0.9, n: 6, drum: 1.5, wins: 6, rise: 1.4, shape: 'cone', finial: 'vane' },
    { t: 'rose', mass: 1, edge: 0, y: 7.3, r: 0.55, petals: 6 },
    { t: 'rose', mass: 2, edge: 0, y: 7.3, r: 0.55, petals: 6 },
    { t: 'rose', mass: 3, edge: 0, y: 7.3, r: 0.55, petals: 6 },
    { t: 'door', mass: 2, edge: 0, x: 1.4, w: 1.2, h: 2.3 },
    {
      t: 'tower',
      at: [-9.5,-13],
      w: 4.6,
      h: 8,
      n: 4,
      stages: [1,5],
      shrink: 0.98,
      belfry: false,
      faces: { "0": null },
      face: 'blank',
      top: 'none',
      cornice: 'classical',
      base: true
    },
    {
      t: 'turned',
      at: [-9.5,-13],
      n: 8,
      deg: 22.5,
      slot: 'wall2',
      color: '9b4f38',
      layers: [[7.9,2.15],[41,1.45],[41.4,1.75],[42.6,1.95],[43.4,1.95],[43.4,1.75],[45.4,1.6],[45.4,1.1]]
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
