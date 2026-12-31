// Palais-Royal: The Palais-Royal in Paris: pale stone ranges with slate mansard roofs round the entrance court and the Cour d'Honneur, where Daniel Buren's black and white striped columns stand beside a double colonnade.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palais_royal',
  title: 'Palais-Royal',
  anchor: [2.3368484,48.8635486],
  heading: 19,
  description: 'The Palais-Royal in Paris: pale stone ranges with slate mansard roofs round the entrance court and the Cour d\'Honneur, where Daniel Buren\'s black and white striped columns stand beside a double colonnade.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'd9cbae', trim: 'e8ddc4', roof: '5f6870', base: 'b8ab92', glass: '3a4046', door: '2f4a48' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-48,19,40,40,0] },
      h: 15,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 }
    },
    {
      of: { rect: [-9,26.5,40,18,0] },
      h: 17,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 }
    },
    {
      of: { rect: [30,26,40,19,0] },
      h: 17,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 }
    },
    {
      of: { rect: [0.2,50,21.6,30,0] },
      h: 17,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [60,51,21,31,0] },
      h: 17,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [58.5,-19,24,72,0] },
      h: 15,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 }
    },
    {
      of: { rect: [-32.5,-35,25,58,0] },
      h: 15,
      floors: [6,6,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 2, lowerRise: 3.6, upper: 14, over: 0.3 }
    },
    {
      of: { rect: [12.5,-60,65,5.4,0] },
      h: 9,
      floors: [5,4],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courtFace: {
        style: 'classical',
        bay: 3.6,
        w: 1.5,
        h: 0.66,
        surround: 'hood',
        lights: [2,4],
        glass: '3a4046',
        trim: 'e8ddc4',
        rows: { "0": { style: 'arched', bay: 3.6, w: 2, h: 0.78, surround: 'arch' }, "2": { h: 0.55, w: 1.2, surround: 'flat' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'mansard', lower: 1.2, lowerRise: 2, upper: 12 }
    },
    { of: { rect: [13,-35,66,3.2,0] }, h: 6, hidden: true }
  ],
  parts: [
    { t: 'column', at: [-18,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-14.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-11,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-7.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-4,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-0.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [3,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [6.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [10,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [13.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [17,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [20.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [24,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [27.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [31,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [34.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [38,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [41.5,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [45,-36.4], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-18,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-14.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-11,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-7.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-4,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [-0.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [3,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [6.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [10,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [13.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [17,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [20.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [24,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [27.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [31,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [34.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [38,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [41.5,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [45,-33.8], h: 6, r: 0.34, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'box', at: [13,6,-35.1], size: [65.5,1,3.4], slot: 'trim', color: 'e8ddc4' },
    {
      t: 'colonnade',
      mass: 1,
      edges: [2],
      depth: 2.4,
      h: 5.6,
      bay: 3.6,
      r: 0.3,
      order: 'doric',
      color: 'e3d8be',
      roof: 0,
      beam: 0.6
    },
    { t: 'front', mass: 2, edge: 0, w: 15, h: 4.2, shape: 'arch', thick: 0.8, out: 0.2 },
    { t: 'clock', mass: 2, edge: 0, y: 18, r: 1.1 },
    { t: 'front', mass: 3, edge: 0, w: 19, h: 4.6, shape: 'triangle', thick: 0.8, out: 0.2 },
    { t: 'front', mass: 4, edge: 0, w: 18.6, h: 4.6, shape: 'triangle', thick: 0.8, out: 0.2 },
    {
      t: 'colonnade',
      mass: 3,
      edges: [0],
      y: 6,
      h: 9.4,
      depth: 0.8,
      inset: 0.4,
      bay: 3.6,
      r: 0.4,
      order: 'ionic',
      color: 'e3d8be',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 4,
      edges: [0],
      y: 6,
      h: 9.4,
      depth: 0.8,
      inset: 0.4,
      bay: 3.6,
      r: 0.4,
      order: 'ionic',
      color: 'e3d8be',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 2,
      edges: [0],
      y: 6,
      h: 9.4,
      depth: 0.8,
      inset: 0.4,
      bay: 4,
      r: 0.4,
      order: 'ionic',
      color: 'e3d8be',
      roof: 0
    },
    { t: 'arcade', mass: 2, edge: 0, depth: 0, h: 1, bay: 30, w: 1, near: 3 },
    { t: 'wall', path: [[11,63],[49.5,63]], h: 2, thick: 0.8, color: 'd9cbae' },
    { t: 'column', at: [12.6,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [15.899999999999999,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [19.2,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [22.5,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [25.799999999999997,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [29.1,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [32.4,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [35.699999999999996,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [39,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [42.3,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [45.6,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'column', at: [48.9,63], y: 2, h: 3.6, r: 0.32, order: 'doric', color: 'e3d8be', near: 1 },
    { t: 'box', at: [30.2,5.6,63], size: [38.6,0.8,1.2], slot: 'trim', color: 'e8ddc4' },
    {
      t: 'chimneys',
      at: [[-60,19,23,2.4,1],[-38,19,23,2.4,1],[-10,27,25,2.4,1],[30,27,25,2.4,1],[60,45,25,1,2.4],[60,0,23,1,2.4],[60,-40,23,1,2.4],[-33,-20,23,1,2.4],[-33,-50,23,1,2.4]],
      color: 'd9cbae',
      near: 1
    },
    { t: 'box', at: [-12,0,-27], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,-21.4], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,-15.8], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,-10.200000000000003], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,-4.600000000000001], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,1], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,6.599999999999994], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0,12.199999999999996], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-12.3,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-12,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-11.7,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0,-27], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-7.1,0.02,-27], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0.02,-27], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.5,0.02,-27], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0,-21.4], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-7.1,0.02,-21.4], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0.02,-21.4], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.5,0.02,-21.4], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0,-15.8], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-7.1,0.02,-15.8], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0.02,-15.8], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.5,0.02,-15.8], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0,-10.200000000000003], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [-7.1,0.02,-10.200000000000003],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.8,0.02,-10.200000000000003],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.5,0.02,-10.200000000000003],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [-6.8,0,-4.600000000000001], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [-7.1,0.02,-4.600000000000001],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.8,0.02,-4.600000000000001],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.5,0.02,-4.600000000000001],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [-6.8,0,1], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-7.1,0.02,1], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0.02,1], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.5,0.02,1], size: [0.13,0.8300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-6.8,0,6.599999999999994], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [-7.1,0.02,6.599999999999994],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.8,0.02,6.599999999999994],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.5,0.02,6.599999999999994],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [-6.8,0,12.199999999999996], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [-7.1,0.02,12.199999999999996],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.8,0.02,12.199999999999996],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-6.5,0.02,12.199999999999996],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [-1.5999999999999996,0,-27], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-1.8999999999999997,0.02,-27], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.5999999999999996,0.02,-27], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.2999999999999996,0.02,-27], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.5999999999999996,0,-21.4], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-1.8999999999999997,0.02,-21.4], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.5999999999999996,0.02,-21.4], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.2999999999999996,0.02,-21.4], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.5999999999999996,0,-15.8], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-1.8999999999999997,0.02,-15.8], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.5999999999999996,0.02,-15.8], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.2999999999999996,0.02,-15.8], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [-1.5999999999999996,0,-10.200000000000003],
      size: [0.9,1.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [-1.8999999999999997,0.02,-10.200000000000003],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.5999999999999996,0.02,-10.200000000000003],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.2999999999999996,0.02,-10.200000000000003],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.5999999999999996,0,-4.600000000000001],
      size: [0.9,1.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [-1.8999999999999997,0.02,-4.600000000000001],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.5999999999999996,0.02,-4.600000000000001],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.2999999999999996,0.02,-4.600000000000001],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [-1.5999999999999996,0,1], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [-1.8999999999999997,0.02,1], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.5999999999999996,0.02,1], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [-1.2999999999999996,0.02,1], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [-1.5999999999999996,0,6.599999999999994],
      size: [0.9,1.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [-1.8999999999999997,0.02,6.599999999999994],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.5999999999999996,0.02,6.599999999999994],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.2999999999999996,0.02,6.599999999999994],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.5999999999999996,0,12.199999999999996],
      size: [0.9,1.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [-1.8999999999999997,0.02,12.199999999999996],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.5999999999999996,0.02,12.199999999999996],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [-1.2999999999999996,0.02,12.199999999999996],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [3.6000000000000014,0,-27], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,-27],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,-27],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,-27],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [3.6000000000000014,0,-21.4], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,-21.4],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,-21.4],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,-21.4],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [3.6000000000000014,0,-15.8], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,-15.8],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,-15.8],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,-15.8],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0,-10.200000000000003],
      size: [0.9,1.6,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,-10.200000000000003],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,-10.200000000000003],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,-10.200000000000003],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0,-4.600000000000001],
      size: [0.9,1.6,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,-4.600000000000001],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,-4.600000000000001],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,-4.600000000000001],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [3.6000000000000014,0,1], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,1],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,1],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,1],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0,6.599999999999994],
      size: [0.9,1.6,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,6.599999999999994],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,6.599999999999994],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,6.599999999999994],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0,12.199999999999996],
      size: [0.9,1.6,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [3.3000000000000016,0.02,12.199999999999996],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.6000000000000014,0.02,12.199999999999996],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [3.9000000000000012,0.02,12.199999999999996],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [8.8,0,-27], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,-27], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,-27], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [9.100000000000001,0.02,-27], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0,-21.4], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,-21.4], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,-21.4], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [9.100000000000001,0.02,-21.4], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0,-15.8], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,-15.8], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,-15.8], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [9.100000000000001,0.02,-15.8], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0,-10.200000000000003], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,-10.200000000000003], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,-10.200000000000003], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [9.100000000000001,0.02,-10.200000000000003],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [8.8,0,-4.600000000000001], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,-4.600000000000001], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,-4.600000000000001], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [9.100000000000001,0.02,-4.600000000000001],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [8.8,0,1], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,1], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,1], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [9.100000000000001,0.02,1], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0,6.599999999999994], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,6.599999999999994], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,6.599999999999994], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [9.100000000000001,0.02,6.599999999999994],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [8.8,0,12.199999999999996], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [8.5,0.02,12.199999999999996], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [8.8,0.02,12.199999999999996], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [9.100000000000001,0.02,12.199999999999996],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [14,0,-27], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,-21.4], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,-15.8], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,-10.200000000000003], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,-4.600000000000001], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,1], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,6.599999999999994], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0,12.199999999999996], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [13.7,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [14.3,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [19.200000000000003,0,-27], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [18.900000000000002,0.02,-27],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,-27],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,-27],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [19.200000000000003,0,-21.4], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [18.900000000000002,0.02,-21.4],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,-21.4],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,-21.4],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [19.200000000000003,0,-15.8], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [18.900000000000002,0.02,-15.8],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,-15.8],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,-15.8],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0,-10.200000000000003],
      size: [0.9,0.8,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [18.900000000000002,0.02,-10.200000000000003],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,-10.200000000000003],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,-10.200000000000003],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0,-4.600000000000001],
      size: [0.9,0.8,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [18.900000000000002,0.02,-4.600000000000001],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,-4.600000000000001],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,-4.600000000000001],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [19.200000000000003,0,1], size: [0.9,0.8,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [18.900000000000002,0.02,1],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,1],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,1],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0,6.599999999999994],
      size: [0.9,0.8,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [18.900000000000002,0.02,6.599999999999994],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,6.599999999999994],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,6.599999999999994],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0,12.199999999999996],
      size: [0.9,0.8,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [18.900000000000002,0.02,12.199999999999996],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.200000000000003,0.02,12.199999999999996],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [19.500000000000004,0.02,12.199999999999996],
      size: [0.13,0.8300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [24.4,0,-27], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [24.099999999999998,0.02,-27], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0.02,-27], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,-27], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,-21.4], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [24.099999999999998,0.02,-21.4], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0.02,-21.4], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,-21.4], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,-15.8], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [24.099999999999998,0.02,-15.8], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0.02,-15.8], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,-15.8], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,-10.200000000000003], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [24.099999999999998,0.02,-10.200000000000003],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [24.4,0.02,-10.200000000000003], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,-10.200000000000003], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,-4.600000000000001], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [24.099999999999998,0.02,-4.600000000000001],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [24.4,0.02,-4.600000000000001], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,-4.600000000000001], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,1], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [24.099999999999998,0.02,1], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0.02,1], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,1], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,6.599999999999994], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [24.099999999999998,0.02,6.599999999999994],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [24.4,0.02,6.599999999999994], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,6.599999999999994], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.4,0,12.199999999999996], size: [0.9,1.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [24.099999999999998,0.02,12.199999999999996],
      size: [0.13,1.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [24.4,0.02,12.199999999999996], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [24.7,0.02,12.199999999999996], size: [0.13,1.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [29.6,0,-27], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [29.3,0.02,-27], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [29.6,0.02,-27], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [29.900000000000002,0.02,-27],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,-21.4], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [29.3,0.02,-21.4], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [29.6,0.02,-21.4], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [29.900000000000002,0.02,-21.4],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,-15.8], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [29.3,0.02,-15.8], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [29.6,0.02,-15.8], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [29.900000000000002,0.02,-15.8],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,-10.200000000000003], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [29.3,0.02,-10.200000000000003],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.6,0.02,-10.200000000000003],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.900000000000002,0.02,-10.200000000000003],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,-4.600000000000001], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [29.3,0.02,-4.600000000000001],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.6,0.02,-4.600000000000001],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.900000000000002,0.02,-4.600000000000001],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,1], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [29.3,0.02,1], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [29.6,0.02,1], size: [0.13,1.6300000000000001,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [29.900000000000002,0.02,1],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,6.599999999999994], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [29.3,0.02,6.599999999999994],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.6,0.02,6.599999999999994],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.900000000000002,0.02,6.599999999999994],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [29.6,0,12.199999999999996], size: [0.9,1.6,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    {
      t: 'box',
      at: [29.3,0.02,12.199999999999996],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.6,0.02,12.199999999999996],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [29.900000000000002,0.02,12.199999999999996],
      size: [0.13,1.6300000000000001,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [34.800000000000004,0,-27], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [34.50000000000001,0.02,-27], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0.02,-27], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [35.1,0.02,-27], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0,-21.4], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [34.50000000000001,0.02,-21.4], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0.02,-21.4], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [35.1,0.02,-21.4], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0,-15.8], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [34.50000000000001,0.02,-15.8], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0.02,-15.8], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [35.1,0.02,-15.8], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [34.800000000000004,0,-10.200000000000003],
      size: [0.9,2.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [34.50000000000001,0.02,-10.200000000000003],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [34.800000000000004,0.02,-10.200000000000003],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [35.1,0.02,-10.200000000000003], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [34.800000000000004,0,-4.600000000000001],
      size: [0.9,2.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [34.50000000000001,0.02,-4.600000000000001],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [34.800000000000004,0.02,-4.600000000000001],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [35.1,0.02,-4.600000000000001], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0,1], size: [0.9,2.2,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [34.50000000000001,0.02,1], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [34.800000000000004,0.02,1], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [35.1,0.02,1], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [34.800000000000004,0,6.599999999999994],
      size: [0.9,2.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [34.50000000000001,0.02,6.599999999999994],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [34.800000000000004,0.02,6.599999999999994],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [35.1,0.02,6.599999999999994], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    {
      t: 'box',
      at: [34.800000000000004,0,12.199999999999996],
      size: [0.9,2.2,0.9],
      slot: 'trim',
      color: 'eeece6',
      near: 2
    },
    {
      t: 'box',
      at: [34.50000000000001,0.02,12.199999999999996],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    {
      t: 'box',
      at: [34.800000000000004,0.02,12.199999999999996],
      size: [0.13,2.23,0.96],
      slot: 'trim',
      color: '2b2a2c',
      near: 2
    },
    { t: 'box', at: [35.1,0.02,12.199999999999996], size: [0.13,2.23,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,-27], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,-27], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,-21.4], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,-21.4], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,-15.8], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,-15.8], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,-10.200000000000003], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,-10.200000000000003], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,-4.600000000000001], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,-4.600000000000001], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,1], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,1], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,6.599999999999994], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,6.599999999999994], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0,12.199999999999996], size: [0.9,0.5,0.9], slot: 'trim', color: 'eeece6', near: 2 },
    { t: 'box', at: [39.7,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 },
    { t: 'box', at: [40.3,0.02,12.199999999999996], size: [0.13,0.53,0.96], slot: 'trim', color: '2b2a2c', near: 2 }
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
