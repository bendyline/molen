// Tybee Island Light: Tybee Island Light in Georgia: a tall eight-sided tower, black in the lower half with a broad white band and a black top and lantern, with a red-roofed fuel house against its foot and white keepers’ houses with brown-red roofs behind picket fences.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tybee_island_light',
  title: 'Tybee Island Light',
  anchor: [-80.84566008,32.02224917],
  heading: -32,
  description: 'Tybee Island Light in Georgia: a tall eight-sided tower, black in the lower half with a broad white band and a black top and lantern, with a red-roofed fuel house against its foot and white keepers’ houses with brown-red roofs behind picket fences.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -16,
    z: -8.7,
    step: 6,
    nx: 12,
    h: [5.7,4.4,2.5,0.8,-0.8,-1.8,-2.8,-3.6,-3.9,-4.3,-4.6,-4.5,5.4,3.5,1.7,-0.1,-1.3,-2.2,-3.2,-3.7,-3.9,-4.3,-4.5,-4.2,3.8,2.3,0.6,-0.9,-1.9,-2.8,-3.6,-3.7,-3.8,-4.1,-4.1,-4,2.2,0.8,-0.8,-1.5,-2.5,-3.4,-3.6,-3.6,-3.6,-3.7,-3.8,-3.7,0.7,-0.7,-1.6,-2.3,-3.1,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-0.9,-1.9,-2.3,-2.9,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-2.1,-2.5,-2.9,-3.4,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-3.6,-2.8,-3,-3.3,-3.6,-3.6,-3.6,-3.6,-3.5,-3.4,-3.5,-3.6,-3.6,-3.3,-3.3,-3.6,-3.6,-3.6,-3.6,-3.4,-3.2,-3.1,-3.2,-3.4,-3.6]
  }
};

const design = {
  tone: { wall: '2a2c2f', trim: 'eeede8', roof: '8c4a3e', base: '8a857d', glass: '39464e', door: '2a2c2f', wall2: '33363a' },
  mat: { wall: 'plaster_lime', wall2: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: { rect: [6.6,0,6,7,0] },
      h: 3.8,
      color: '3a3d40',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: 'eeede8' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, color: 'b3232b' }
    },
    {
      of: { rect: [33.5,6.8,13,10,0] },
      h: 4.6,
      color: 'eeede8',
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.9, h: 0.6, lights: [2,2], surround: 'flat', trim: '2f3a36' },
      base: { h: 0.9 },
      cornice: 'eaves',
      corniceColor: 'eeede8',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, color: '8c4a3e' }
    },
    {
      of: { rect: [14.8,30,12,8,0] },
      h: 3.2,
      color: 'eeede8',
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 0.9, h: 0.48, lights: [2,2], surround: 'flat', trim: '2f3a36' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, color: '6b5a52' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 37.5,
      r: 4.7,
      top: 2.65,
      n: 8,
      curve: 0.25,
      color: '2a2c2f',
      marks: [[19.5,31.5,"eeeee8"]],
      door: false,
      windows: { n: 4, deg: 0, from: 8, to: 34, w: 0.6, h: 0.9 },
      gallery: { out: 0.85, style: 'corbel', color: '222427' },
      watch: { r: 1.95, h: 2.2, out: 0.55, color: '222427' },
      lantern: { r: 1.55, h: 2, sill: 0.4, n: 8, color: '222427', roof: '222427', top: 'dome', rise: 0.9, vane: true }
    },
    {
      t: 'veranda',
      mass: 1,
      edge: 0,
      depth: 2.4,
      h: 3.2,
      y: 0.9,
      bay: 2.4,
      color: 'eeede8',
      rail: true,
      roofColor: '8c4a3e'
    },
    { t: 'chimneys', at: [[29,6.8,10.4,0.8,0.8,0],[38,6.8,10.4,0.8,0.8,0]], color: 'e6e4dc' },
    { t: 'wall', path: [[-12,10],[10,14],[30,15],[44,14]], h: 0.9, thick: 0.15, color: 'f4f3ee', slot: 'trim' }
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
