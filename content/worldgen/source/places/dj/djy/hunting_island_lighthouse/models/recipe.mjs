// Hunting Island Lighthouse: Hunting Island Lighthouse in South Carolina: a tall cast-iron conical tower, white for its lower three fifths and black above, with a black gallery and black lantern rising over the maritime forest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hunting_island_lighthouse',
  title: 'Hunting Island Lighthouse',
  anchor: [-80.43753191,32.37557352],
  heading: -2,
  description: 'Hunting Island Lighthouse in South Carolina: a tall cast-iron conical tower, white for its lower three fifths and black above, with a black gallery and black lantern rising over the maritime forest.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19,
    z: -14,
    step: 6,
    nx: 8,
    h: [1.1,0.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.5,1.1,0.7,0.3,-0.1,-0.5,-0.9,-1.2,-1.5,1.4,0.9,0.5,0,-0.5,-0.9,-1.3,-1.6,2.1,1.5,0.9,0.2,-0.4,-0.9,-1.5,-2,2.7,2,1.2,0.5,-0.3,-1,-1.7,-2.3,3.1,2.3,1.6,0.8,0,-0.8,-1.7,-2.5,3.4,2.6,1.9,1.1,0.3,-0.5,-1.5,-2.5]
  }
};

const design = {
  tone: { wall: 'f2f1ec', trim: 'e8e6df', roof: '24262a', base: 'b4b0a6', glass: '303b43', door: '2c2c2e' },
  mat: { wall: 'metal_painted', trim: 'wood_painted_lap', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-10,2,4.5,3.6,0] },
      h: 2.8,
      floors: 1,
      face: { style: 'cottage', bay: 2, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, over: 0.25, color: '6a6c70' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0.6],
      h: 33.6,
      r: 4.3,
      top: 2.3,
      curve: 0,
      color: 'f2f1ec',
      marks: [[25,33.6,"24262a"]],
      door: { deg: 0, w: 1.3, h: 2.6 },
      windows: { n: 5, deg: [0,180], from: 6, to: 29, w: 0.6, h: 1 },
      gallery: { out: 0.95, style: 'brackets', color: '24262a' },
      watch: { r: 1.85, h: 2.4, out: 0.4, color: '24262a' },
      lantern: { r: 1.5, h: 2.4, sill: 0.4, n: 10, color: '24262a', roof: '24262a', top: 'dome', rise: 0.95, ball: 0.3, vane: true }
    },
    {
      t: 'wall',
      path: [[-15,13],[15,13],[15,-10],[-15,-10]],
      h: 1.1,
      thick: 0.12,
      color: 'eeede7',
      slot: 'trim',
      closed: true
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
