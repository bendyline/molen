// Fernbank Museum of Natural History: The Fernbank Museum of Natural History in Atlanta: a long buff brick front crowned by a row of round-headed bays along the parapet, a wide arched glass entrance, bronze dinosaurs on the forecourt and a taller glazed hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fernbank_museum_atlanta',
  title: 'Fernbank Museum of Natural History',
  anchor: [-84.3278327,33.773929],
  heading: 32,
  description: 'The Fernbank Museum of Natural History in Atlanta: a long buff brick front crowned by a row of round-headed bays along the parapet, a wide arched glass entrance, bronze dinosaurs on the forecourt and a taller glazed hall behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.26,21.71],[-23.57,24.21],[-0.79,24.61],[-0.63,21.58],[44.59,22.3],[47.91,24.33],[51.8,25.4],[56.43,24.85],[59.9,21.52],[61.56,16.67],[58.99,8.33],[55.41,5.88],[55.83,-6.09],[48.8,-6.09],[51.19,-12.56],[32.52,-19.03],[31.49,-16.93],[24.89,-17.19],[16.66,-25.22],[5.08,-25.01],[0.55,-35.06],[3.43,-36.56],[-2.59,-51.82],[-18.41,-45.75],[-17.3,-43.5],[-28.46,-43.56],[-27.58,22.03]]
    }
  ],
  parts: [],
  ground: {
    x: -32.6,
    z: -56,
    step: 6,
    nx: 18,
    h: [-3.5,-4.1,-4.6,-5.2,-5.8,-6.5,-7.3,-8.3,-9.3,-10.1,-10.9,-11.8,-12.7,-13.4,-13.8,-14.3,-14.8,-15.1,-2.6,-3.3,-3.8,-4.3,-5,-5.7,-6.5,-7.3,-8.2,-9,-9.7,-10.5,-11.1,-11.6,-12.1,-12.6,-13.3,-13.9,-1.6,-2.2,-2.8,-3.4,-4.1,-4.9,-5.7,-6.4,-7.1,-7.9,-8.5,-8.9,-9.4,-9.9,-10.3,-10.9,-11.6,-12.4,-0.5,-1.1,-1.8,-2.5,-3.2,-4,-4.8,-5.5,-6.2,-6.7,-7.1,-7.5,-7.8,-8.3,-8.7,-9.2,-9.9,-10.8,0.6,0,-0.8,-1.6,-2.4,-3.2,-4,-4.6,-5.2,-5.6,-5.9,-6.2,-6.4,-6.9,-7.2,-7.5,-8.2,-9.2,1.4,0.7,0,-0.8,-1.5,-2.3,-3.2,-3.8,-4.3,-4.6,-4.9,-5.1,-5.3,-5.5,-5.9,-6.2,-6.6,-7.8,1.6,1.4,0.7,0,-0.8,-1.6,-2.4,-3.1,-3.6,-3.8,-4,-4.2,-4.3,-4.4,-4.8,-5.2,-5.5,-6.2,1.8,1.7,1.2,0.4,-0.3,-1,-1.8,-2.3,-2.8,-3,-3.1,-3.3,-3.5,-3.7,-3.9,-4.3,-4.5,-4.9,2,1.8,1.5,0.8,0.1,-0.5,-1,-1.6,-2,-2.2,-2.4,-2.5,-2.7,-2.9,-3.2,-3.4,-3.9,-4.4,2.1,1.9,1.6,1.2,0.6,0,-0.4,-0.9,-1.2,-1.5,-1.6,-1.8,-2,-2.2,-2.5,-2.8,-3.3,-3.8,2.2,2,1.7,1.4,0.9,0.5,0.1,-0.2,-0.5,-0.7,-0.9,-1,-1.3,-1.5,-1.9,-2.2,-2.7,-3.2,2.1,2.1,1.8,1.5,1.2,0.8,0.5,0.4,0.1,0,-0.1,-0.4,-0.6,-0.9,-1.2,-1.6,-2.2,-2.8,2.1,2.1,2,1.6,1.4,1.2,1,0.8,0.7,0.5,0.3,0.2,0,-0.3,-0.6,-1.1,-1.7,-2.3,2.1,2.1,2.1,1.8,1.6,1.5,1.3,1.2,1,0.8,0.7,0.6,0.5,0.1,-0.2,-0.6,-1.2,-1.8,2.2,2.2,2.1,2,1.8,1.7,1.6,1.4,1.2,1.1,1,0.9,0.8,0.5,0.2,-0.1,-0.7,-1.3,2.3,2.3,2.2,2.1,2,1.8,1.7,1.5,1.4,1.2,1.1,1,1,0.9,0.5,0.2,-0.2,-0.8,2.5,2.4,2.4,2.2,2.1,1.9,1.8,1.6,1.5,1.4,1.3,1.2,1.1,1,0.8,0.5,0.1,-0.4,2.8,2.7,2.6,2.5,2.2,2,1.9,1.8,1.6,1.5,1.4,1.3,1.2,1.2,1.1,0.8,0.4,0]
  }
};

const design = {
  front: 3,
  tone: { wall: 'a8865f', trim: 'd4c4a2', roof: '77736b', base: '9a8b73', glass: '39505a', door: '3c3630' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: [4.4,4,4.1],
      face: { style: 'georgian', bay: 4.4, w: 1.7, h: 0.52, lights: [2,2], surround: 'lintel' },
      faces: { "3": { style: 'georgian', bay: 4.4, w: 1.9, h: 0.55, surround: 'lintel' } },
      base: { h: 1, out: 0.12 },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.7, coping: true }
    },
    {
      of: { rect: [6,-12,30,20,0] },
      h: 18.5,
      floors: [12.5,6],
      face: { style: 'curtain', bay: 2.4, rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-17,-2,18,34,0] },
      y: 12.5,
      h: 3.4,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 1.8,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 6.25,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 10.700000000000001,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 15.150000000000002,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 19.6,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 24.05,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 28.500000000000004,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 32.95,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 37.4,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      x: 41.85,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 2.6,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 6.9,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 11.2,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 15.499999999999998,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      x: 19.8,
      w: 3,
      h: 2.6,
      shape: 'arch',
      thick: 0.5,
      out: 0.1,
      holes: [{"x":0,"y":0.35,"w":1.2,"h":1.5,"head":"round"}]
    },
    { t: 'relief', mass: 0, edge: 3, u: 0.48, w: 11.4, y: 0.1, h: 10.4, d: 0.16, color: 'd4c4a2' },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.48,
      y: 4.2,
      w: 9.4,
      h: 5.8,
      head: 'round',
      lights: [8,5],
      surround: 'arch',
      frame: 'e2dccb',
      d: 0.2
    },
    { t: 'canopy', mass: 0, edge: 3, u: 0.48, w: 12, depth: 3, y: 3.5, color: '5d5a54' },
    { t: 'door', mass: 0, edge: 3, u: 0.48, w: 6, h: 3.1, lights: [6,2] },
    {
      t: 'sculpt',
      at: [2,36],
      deg: 0,
      h: 5.2,
      color: '4c4a42',
      shapes: [
        { limb: [[-6,2.4,0,0.15],[-3.4,3,0,0.45],[-1,3.2,0,1],[1.2,3.4,0,0.9],[2.8,4.4,0,0.45],[3.6,5,0,0.4]] },
        { limb: [[3.4,5,0,0.5],[4.8,4.7,0,0.3]] },
        { limb: [[-0.2,3,0.7,0.45],[-0.8,1.6,0.9,0.28],[-0.2,0.2,0.9,0.22]] },
        { limb: [[-0.2,3,-0.7,0.45],[0.8,1.6,-0.9,0.28],[1.4,0.2,-0.9,0.22]] },
        { limb: [[1.8,3.2,0.5,0.2],[2.6,2.4,0.7,0.1]] }
      ]
    },
    {
      t: 'sculpt',
      at: [17,36.5],
      deg: 0,
      h: 3.6,
      color: '56524a',
      shapes: [
        { limb: [[4.4,1.6,0,0.12],[2.4,2.1,0,0.35],[0.4,2.3,0,0.9],[-1.4,2.2,0,0.75],[-2.4,2.5,0,0.5]] },
        { ball: [-3.1,2.4,0], r: [0.8,0.6,0.55] },
        { limb: [[-3,2.8,0.3,0.2],[-4.1,3.5,0.45,0.04]] },
        { limb: [[-3,2.8,-0.3,0.2],[-4.1,3.5,-0.45,0.04]] },
        { limb: [[0.8,2,0.6,0.35],[1,0.2,0.7,0.22]] },
        { limb: [[0.8,2,-0.6,0.35],[1,0.2,-0.7,0.22]] },
        { limb: [[-1.4,2,0.6,0.3],[-1.5,0.2,0.7,0.2]] },
        { limb: [[-1.4,2,-0.6,0.3],[-1.5,0.2,-0.7,0.2]] }
      ]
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
