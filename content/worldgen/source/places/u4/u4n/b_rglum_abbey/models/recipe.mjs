// Børglum Abbey: Børglum Abbey in Vendsyssel: whitewashed two-storey ranges under steep red tile roofs, with a gabled portal in the middle of the south front, joined at their north end to the very tall abbey church with its lean-to aisle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'b_rglum_abbey',
  title: 'Børglum Abbey',
  anchor: [9.79925,57.3689652],
  heading: 1.5707963267948966,
  description: 'Børglum Abbey in Vendsyssel: whitewashed two-storey ranges under steep red tile roofs, with a gabled portal in the middle of the south front, joined at their north end to the very tall abbey church with its lean-to aisle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.8,
    z: -26.3,
    step: 6,
    nx: 14,
    h: [-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.6,-1.5,-1.5,-1.4,-1.4,-1.4,-1.4,-1.3,-1.2,-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.9,-0.9,-0.9,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,-0.5,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,0,0.1,0.1,0.1,0.2,0.2,0.2,0.2,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.5,0.5,0.6,0.7,0.7,0.6,0.1,0.2,0.4,0.5,0.6,0.7,0.9,0.9,1,1,1.1,1.1,1.1,1,0.4,0.6,0.7,0.9,1,1.1,1.3,1.3,1.4,1.4,1.5,1.5,1.5,1.4,0.7,0.9,1.1,1.3,1.4,1.5,1.6,1.7,1.8,1.8,1.9,1.9,1.9,1.8,1,1.2,1.5,1.6,1.7,1.9,2,2.1,2.1,2.2,2.2,2.2,2.2,2.1,1.3,1.5,1.8,1.9,2,2.2,2.3,2.4,2.4,2.4,2.5,2.5,2.4,2.4,1.5,1.7,2,2.1,2.3,2.5,2.6,2.7,2.7,2.7,2.7,2.7,2.7,2.6,1.6,1.9,2.1,2.3,2.5,2.7,2.8,2.9,2.9,2.9,2.9,2.9,2.9,2.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e6e4dc', trim: 'd9d6cc', roof: '86503e', base: 'a8a498', glass: '2b3036', door: '2a2724' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-20.5,-22],[27.6,-22],[27.6,-1.4],[18.4,-1.4],[18.4,-12.2],[-10.7,-12.2],[-10.7,21],[-20.5,21]] },
      h: 8.3,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 4.4,
        w: 1.35,
        h: 0.46,
        sillAt: 0.27,
        lights: [2,3],
        frame: 'b9b4a8',
        surround: 'none',
        glass: '2b3036'
      },
      cornice: 'simple',
      corniceScale: 0.7,
      base: false,
      roof: { type: 'hip', pitch: 45, over: 0.35, color: '86503e', cap: '7a4636' },
      faces: {  }
    },
    {
      of: { rect: [-17.98,0.9,8,5.12,90] },
      h: 8.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      y: 0.03,
      roof: {
        type: 'gable',
        dir: 0,
        pitch: 50,
        over: 0.05,
        verge: 'coped',
        gables: [0],
        gableColor: 'e6e4dc',
        trim: 'e6e4dc',
        color: '86503e'
      }
    },
    {
      of: { rect: [35.35,19.45,11.9,41.9,0] },
      h: 14,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.35, color: '86503e', cap: '7a4636' }
    },
    {
      of: { rect: [44.2,11.1,6,18.6,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 39, down: 0, over: 0.25, color: '86503e' }
    },
    {
      of: { rect: [26.95,9.8,5.1,21.6,0] },
      h: 6.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 39, down: 180, over: 0.25, color: '86503e' }
    }
  ],
  parts: [
    {
      t: 'door',
      at: [-20.58,0.9],
      deg: 90,
      w: 2.5,
      h: 3.5,
      head: 'round',
      surround: 'arch',
      trim: 'e6e4dc',
      color: '2a2724'
    },
    {
      t: 'window',
      at: [-20.58,0.9],
      deg: 90,
      y: 5.15,
      w: 1.35,
      h: 1.9,
      lights: [2,3],
      head: 'flat',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'window',
      at: [-20.58,0.9],
      deg: 90,
      y: 8.7,
      w: 1.15,
      h: 1.4,
      lights: [2,2],
      head: 'flat',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'window',
      at: [-20.58,0.9],
      deg: 90,
      y: 10.8,
      w: 0.45,
      h: 1.1,
      lights: [1,1],
      head: 'round',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'window',
      at: [-20.58,-2.15],
      deg: 90,
      y: 5.15,
      w: 1.25,
      h: 1.9,
      lights: [2,3],
      head: 'flat',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'window',
      at: [-20.58,3.95],
      deg: 90,
      y: 5.15,
      w: 1.25,
      h: 1.9,
      lights: [2,3],
      head: 'flat',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'window',
      at: [-20.58,-2.15],
      deg: 90,
      y: 1.15,
      w: 1.25,
      h: 1.9,
      lights: [2,3],
      head: 'flat',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'window',
      at: [-20.58,3.95],
      deg: 90,
      y: 1.15,
      w: 1.25,
      h: 1.9,
      lights: [2,3],
      head: 'flat',
      surround: 'none',
      frame: 'b9b4a8',
      glass: '2b3036'
    },
    {
      t: 'boxes',
      color: 'e6e4dc',
      at: [[-20.62,4.45,-0.7,1.5,0.16,0.14,90],[-20.62,4.45,2.5,1.5,0.16,0.14,90],[-20.6,10.3,-0.6,0.5,0.14,0.12,90],[-20.6,10.3,2.4,0.5,0.14,0.12,90]],
      near: 2
    },
    { t: 'boxes', color: '6b4238', at: [[-20.54,0,-3.25,0.14,8.3,0.14,90],[-20.54,0,5.05,0.14,8.3,0.14,90]], near: 2 },
    { t: 'box', at: [-20.32,8.2,-3], size: [0.45,1,0.45], color: 'e6e4dc', deg: 90, slot: 'wall', near: 1 },
    { t: 'box', at: [-20.32,8.2,4.8], size: [0.45,1,0.45], color: 'e6e4dc', deg: 90, slot: 'wall', near: 1 },
    {
      t: 'chimneys',
      color: '8a5f50',
      trim: '7a5144',
      pots: 0,
      at: [[-15.6,-17.5,14.2,0.9,0.9,0],[-15.6,-8.6,14.2,0.9,0.9,0],[-15.6,-4.6,13.8,0.8,0.8,0],[-15.6,6.6,14.2,0.9,0.9,0],[-15.6,14.8,14,0.8,0.8,0],[-6,-17.1,14.2,0.9,0.9,0],[1.5,-17.1,14.2,0.9,0.9,0],[9.5,-17.1,14.2,0.9,1.3,0],[16,-17.1,14.2,0.9,0.9,0],[22.6,-13,14,0.9,0.9,0],[22.6,-7,14,0.8,0.8,0]]
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      x: 7.6,
      y: 4.2,
      w: 1.5,
      h: 4.6,
      head: 'round',
      surround: 'none',
      lights: [2,5],
      frame: '5d5a54',
      glass: '262a2e'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 5.95,
      y: 4.6,
      w: 1.6,
      h: 5.2,
      head: 'round',
      surround: 'none',
      lights: [2,5],
      frame: '5d5a54',
      glass: '262a2e'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 27,
      y: 4.2,
      w: 1.5,
      h: 4.6,
      head: 'round',
      surround: 'none',
      lights: [2,5],
      frame: '5d5a54',
      glass: '262a2e'
    },
    {
      t: 'window',
      mass: 2,
      edge: 3,
      x: 35,
      y: 4.2,
      w: 1.5,
      h: 4.6,
      head: 'round',
      surround: 'none',
      lights: [2,5],
      frame: '5d5a54',
      glass: '262a2e'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 5.8,
      y: 3,
      w: 1.2,
      h: 2.5,
      head: 'round',
      surround: 'none',
      lights: [2,5],
      frame: '5d5a54',
      glass: '262a2e'
    },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 13.3,
      y: 3,
      w: 1.2,
      h: 2.5,
      head: 'round',
      surround: 'none',
      lights: [2,5],
      frame: '5d5a54',
      glass: '262a2e'
    },
    {
      t: 'door',
      mass: 3,
      edge: 1,
      x: 9.8,
      w: 1.5,
      h: 2.7,
      head: 'round',
      color: '3a2f28',
      surround: 'arch',
      trim: 'e6e4dc'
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
