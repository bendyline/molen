// Balat Fountain: A free-standing six-sided Ottoman fountain in Balat: weathered limestone with a tap panel and trough on alternate faces, a heavy cornice and a low dome with plants growing on it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'balat_fountain',
  title: 'Balat Fountain',
  anchor: [28.946921,41.034342],
  heading: 0,
  description: 'A free-standing six-sided Ottoman fountain in Balat: weathered limestone with a tap panel and trough on alternate faces, a heavy cornice and a low dome with plants growing on it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [
    {
      of: { circle: [0,0,2.05,6,0] },
      h: 3.25,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'saucer', rise: 0.95, finial: false }
    }
  ],
  parts: [
    {
      t: 'box',
      at: [1.1054593216802398e-16,0.45,1.8053520777580991],
      size: [1.02,1.75,0.08],
      color: 'c3b89c',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [1.1360754916589236e-16,0.45,1.8553520777580992],
      size: [0.82,1.62,0.06],
      color: 'a3a198',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [1.4054977874713412e-16,0,2.295352077758099],
      size: [1.45,0.22,0.85],
      color: 'b5a98b',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [1.6381806793093385e-16,0.22,2.6753520777580992],
      size: [1.45,0.33,0.14],
      color: 'c3b89c',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [0.6600000000000001,0.22,2.225352077758099],
      size: [0.14,0.36,0.76],
      color: 'c3b89c',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [-0.6599999999999999,0.22,2.225352077758099],
      size: [0.14,0.36,0.76],
      color: 'c3b89c',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [1.172814895633344e-16,0.82,1.915352077758099],
      size: [0.08,0.08,0.16],
      color: '6d5a38',
      slot: 'trim',
      deg: 0
    },
    {
      t: 'box',
      at: [-1.563480762113533,0.45,-0.9026760388790498],
      size: [1.02,1.75,0.08],
      color: 'c3b89c',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [-1.606782032302755,0.45,-0.9276760388790498],
      size: [0.82,1.62,0.06],
      color: 'a3a198',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [-1.9878332099679077,0,-1.1476760388790497],
      size: [1.45,0.22,0.85],
      color: 'b5a98b',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [-2.3169228634059946,0.22,-1.3376760388790498],
      size: [1.45,0.33,0.14],
      color: 'c3b89c',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [-2.257211431702997,0.22,-0.5410992723813203],
      size: [0.14,0.36,0.76],
      color: 'c3b89c',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [-1.597211431702997,0.22,-1.6842528053767793],
      size: [0.14,0.36,0.76],
      color: 'c3b89c',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [-1.6587435565298212,0.82,-0.9576760388790497],
      size: [0.08,0.08,0.16],
      color: '6d5a38',
      slot: 'trim',
      deg: 120
    },
    {
      t: 'box',
      at: [1.5634807621135325,0.45,-0.9026760388790503],
      size: [1.02,1.75,0.08],
      color: 'c3b89c',
      slot: 'trim',
      deg: 240
    },
    {
      t: 'box',
      at: [1.6067820323027546,0.45,-0.9276760388790504],
      size: [0.82,1.62,0.06],
      color: 'a3a198',
      slot: 'trim',
      deg: 240
    },
    {
      t: 'box',
      at: [1.9878332099679072,0,-1.1476760388790506],
      size: [1.45,0.22,0.85],
      color: 'b5a98b',
      slot: 'trim',
      deg: 240
    },
    {
      t: 'box',
      at: [2.316922863405994,0.22,-1.3376760388790507],
      size: [1.45,0.33,0.14],
      color: 'c3b89c',
      slot: 'trim',
      deg: 240
    },
    {
      t: 'box',
      at: [1.5972114317029964,0.22,-1.6842528053767798],
      size: [0.14,0.36,0.76],
      color: 'c3b89c',
      slot: 'trim',
      deg: 240
    },
    {
      t: 'box',
      at: [2.2572114317029968,0.22,-0.541099272381321],
      size: [0.14,0.36,0.76],
      color: 'c3b89c',
      slot: 'trim',
      deg: 240
    },
    {
      t: 'box',
      at: [1.6587435565298208,0.82,-0.9576760388790504],
      size: [0.08,0.08,0.16],
      color: '6d5a38',
      slot: 'trim',
      deg: 240
    },
    { t: 'box', at: [0,3,1.895352077758099], size: [0.75,0.62,0.34], color: '6f6c62', slot: 'trim' },
    { t: 'box', at: [0,3.08,2.075352077758099], size: [0.45,0.42,0.04], color: '24201b', slot: 'trim' },
    { t: 'box', at: [0,3.62,1.915352077758099], size: [0.9,0.09,0.45], color: '87857a', slot: 'trim' },
    {
      t: 'sculpt',
      at: [-0.5,-0.3],
      y: 3.7,
      h: 0.55,
      tall: 0.55,
      color: '68754a',
      shapes: [
        { ball: [0,0.1,0.9], r: [0.45,0.16,0.3] },
        { ball: [1.2,0.35,0], r: [0.3,0.22,0.3] },
        { ball: [0.2,0.45,-0.4], r: [0.2,0.16,0.2] }
      ]
    }
  ],
  tone: { wall: 'b5a98b', trim: 'c3b89c', base: '8f877a', roof: '87857a' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'stone_granite' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
