// Pensacola Light: Pensacola Light: a tall tapering brick tower, white in its lower third and black above, with a black gallery and lantern, joined to the two-storey white keeper’s house with deep verandas and a red roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pensacola_light',
  title: 'Pensacola Light',
  anchor: [-87.308092,30.3461329],
  heading: 0,
  description: 'Pensacola Light: a tall tapering brick tower, white in its lower third and black above, with a black gallery and lantern, joined to the two-storey white keeper’s house with deep verandas and a red roof.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -26.1,
    z: -9.2,
    step: 6,
    nx: 8,
    h: [-0.9,-0.5,-0.2,0.1,-0.2,-0.5,-0.9,-1.2,-0.1,0.1,0.3,0.5,0.1,-0.4,-0.9,-1.2,0.6,0.7,0.8,0.9,0.3,-0.3,-0.9,-1.2,1.3,1.3,1.3,1.2,0.5,-0.3,-0.9,-1.3,2.1,1.9,1.5,1.2,0.3,-0.6,-1.3,-1.7,2.8,2.4,1.8,1.2,0.2,-0.9,-1.7,-2,3,2.5,1.8,1,-0.1,-1.2,-2.1,-2.4,2.7,2.1,1.4,0.6,-0.4,-1.5,-2.4,-2.8,2.3,1.7,1,0.2,-0.8,-1.9,-2.7,-3.1]
  }
};

const design = {
  tone: { wall: 'f0efea', trim: 'ecebe4', roof: '8e3b32', base: 'b9b4a8', glass: '303c45', door: '2c2c2e' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { ring: [[-16,14.2],[1.8,10.4],[4.1,20.9],[-13.7,24.6]] },
      h: 6.6,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.6, lights: [2,2], surround: 'none', trim: 'd8d4ca' },
      base: { h: 0.8 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, over: 0.3, maxGable: 14 }
    },
    {
      of: { ring: [[-8.5,4.5],[-6.5,8.3],[-5.7,11.9],[-11.6,13.2],[-12.6,7.5],[-10.3,7],[-10.6,5.2]] },
      h: 4.4,
      floors: 1,
      color: 'f0efea',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8e3b32', maxGable: 20 }
    },
    {
      of: { ring: [[-5.7,-0.2],[-4.1,3.7],[-0.5,5.7],[-6.5,8.3],[-9.8,2.1]] },
      h: 3.8,
      floors: 1,
      color: 'f0efea',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.3, color: '8e3b32', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: 'all',
      depth: 2.4,
      h: 3,
      y: 0.8,
      bay: 3,
      r: 0.12,
      order: 'square',
      rail: true,
      roof: 0
    },
    {
      t: 'veranda',
      mass: 0,
      edges: 'all',
      depth: 2.4,
      h: 2.8,
      y: 3.95,
      bay: 3,
      r: 0.1,
      order: 'square',
      rail: true,
      open: true
    },
    {
      t: 'beacon',
      at: [0,0.2],
      h: 39,
      r: 5.45,
      top: 2.65,
      curve: 0,
      color: 'f0efea',
      marks: [[16,39,"35373c"]],
      door: false,
      windows: { n: 5, deg: [0,180], from: 8, to: 34, w: 0.6, h: 1.1, frame: false },
      gallery: { out: 1, style: 'brackets', color: '1f2125' },
      watch: { r: 2.15, h: 2.4, out: 0.45, color: '24262a' },
      lantern: {
        r: 1.75,
        h: 2.5,
        sill: 0.4,
        n: 12,
        color: '1f2125',
        roof: '1f2125',
        top: 'dome',
        rise: 1.1,
        ball: 0.35,
        vane: true
      }
    },
    { t: 'chimneys', at: [[-11,18.4,10.8,0.9,0.9,-12],[-1,16.3,10.8,0.9,0.9,-12]], color: 'eeede7' },
    { t: 'wall', path: [[-22,3],[-20,30],[10,26],[10,4]], h: 1.1, thick: 0.12, color: 'eeede7', slot: 'trim' }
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
