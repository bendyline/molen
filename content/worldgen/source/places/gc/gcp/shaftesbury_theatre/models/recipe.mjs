// Shaftesbury Theatre: The Shaftesbury Theatre at the corner of Shaftesbury Avenue and High Holborn: a buff stone block with rounded dormer heads and, over the corner, an open octagonal turret with a green copper cap; show posters and the theatre name face the junction above a dark canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shaftesbury_theatre',
  title: 'Shaftesbury Theatre',
  anchor: [-0.1258583,51.5161367],
  heading: 246.251,
  description: 'The Shaftesbury Theatre at the corner of Shaftesbury Avenue and High Holborn: a buff stone block with rounded dormer heads and, over the corner, an open octagonal turret with a green copper cap; show posters and the theatre name face the junction above a dark canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.1,-16.59],[-12.9,-15.75],[-14.19,-13.27],[-16.21,16.7],[10.09,16.89],[10.53,3.9],[15.97,4.46],[16.42,-16.86]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: 'c9ac80', trim: 'dcc59c', roof: '6b6a66', base: '6a5a4a', glass: '2b333b', door: '6b2020' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 15.5,
      floors: [4.4,4,3.8,3.3],
      face: {
        style: 'palazzo',
        bay: 3.2,
        w: 1.3,
        h: 0.6,
        frame: 'e8e0cc',
        rows: { "0": { style: 'shop', bay: 4, w: 2.8 }, "3": { h: 0.5, head: 'round' } }
      },
      faces: { "3": 'blank', "4": 'blank' },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [2,7,1,0], kind: 'stone', y: 16.5, d: -0.2 },
    { t: 'turned', at: [-12,-13], color: 'c9ac80', layers: [[0,3.9],[18.4,3.9],[18.4,4.4],[19.2,4.4]] },
    { t: 'box', at: [-15.9,13.8,-13], size: [1,2.6,0.16], slot: 'glass', deg: 90 },
    { t: 'box', at: [-14.757716446627535,13.8,-15.757716446627535], size: [1,2.6,0.16], slot: 'glass', deg: 135 },
    { t: 'box', at: [-12,13.8,-16.9], size: [1,2.6,0.16], slot: 'glass', deg: 180 },
    {
      t: 'tower',
      at: [-12,-13],
      r: 3.1,
      n: 8,
      y: 19.2,
      h: 6.5,
      belfry: { n: 1, w: 1.5, h: 4 },
      clock: false,
      top: 'none',
      color: 'dcc59c',
      deg: 45
    },
    {
      t: 'turned',
      at: [-12,-13],
      color: 'dcc59c',
      layers: [[25.6,3.7],[26.2,3.7],[26.2,2.5],[28.3,2.4],[28.3,2.9],[28.7,2.9]]
    },
    {
      t: 'turned',
      at: [-12,-13],
      color: '5f8577',
      layers: [[28.7,2.6],[30,2.2],[31.1,1.2],[31.6,0.5],[33,0.35],[34,0.05]]
    },
    { t: 'box', at: [-15.1,6.5,-16.1], size: [6,5.4,0.3], color: '3a2f5e', deg: 135 },
    { t: 'sign', at: [-15.26,-16.26], deg: 135, y: 8.6, h: 1, text: 'ROCK OF\nAGES', color: 'f4f0ea', w: 5.2 },
    {
      t: 'sign',
      at: [-15.45,-16.45],
      deg: 135,
      y: 12.5,
      h: 0.85,
      text: 'SHAFTESBURY',
      color: 'f4ecd8',
      w: 6,
      board: '3c3226'
    },
    { t: 'relief', mass: 0, edge: 7, x: 17.5, y: 6, w: 4.6, h: 5.6, d: 0.25, color: 'b0432c' },
    { t: 'relief', mass: 0, edge: 2, x: 9, y: 6, w: 4.6, h: 5.6, d: 0.25, color: '38558a' },
    { t: 'canopy', mass: 0, edges: [2,1,0,7], depth: 1.7, y: 3.7, thick: 0.85, color: '2a3350' },
    { t: 'box', at: [-15.3,3.65,-16.3], size: [6.8,0.9,1.4], color: '2a3350', deg: 135 },
    { t: 'sign', at: [-15.82,-16.82], deg: 135, y: 3.8, h: 0.55, text: 'SHAFTESBURY THEATRE', color: 'ffe9a8', w: 6.4 },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      x: 6,
      shape: 'ogee',
      w: 4.2,
      h: 2.8,
      thick: 0.5,
      holes: [{"x":0,"y":0.5,"w":1.1,"h":1.1,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      x: 15,
      shape: 'ogee',
      w: 4.2,
      h: 2.8,
      thick: 0.5,
      holes: [{"x":0,"y":0.5,"w":1.1,"h":1.1,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 2,
      x: 24,
      shape: 'ogee',
      w: 4.2,
      h: 2.8,
      thick: 0.5,
      holes: [{"x":0,"y":0.5,"w":1.1,"h":1.1,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 7,
      x: 8,
      shape: 'ogee',
      w: 4.2,
      h: 2.8,
      thick: 0.5,
      holes: [{"x":0,"y":0.5,"w":1.1,"h":1.1,"head":"round"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 7,
      x: 18,
      shape: 'ogee',
      w: 4.2,
      h: 2.8,
      thick: 0.5,
      holes: [{"x":0,"y":0.5,"w":1.1,"h":1.1,"head":"round"}]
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
