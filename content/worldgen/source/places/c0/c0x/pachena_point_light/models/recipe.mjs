// Pachena Point Light: Pachena Point light on the West Coast Trail: a white eight-sided wooden tower, tapering, with a red gallery and a red-framed lantern under a red dome, beside single-storey white keepers’ houses with brown trim.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pachena_point_light',
  title: 'Pachena Point Light',
  anchor: [-125.097563,48.722113],
  heading: 16,
  description: 'Pachena Point light on the West Coast Trail: a white eight-sided wooden tower, tapering, with a red gallery and a red-framed lantern under a red dome, beside single-storey white keepers’ houses with brown trim.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.5,
    z: -92,
    step: 6,
    nx: 17,
    h: [3.9,3.9,3.9,3.9,3.9,3.6,3.1,2.8,2.7,2.5,2.4,2.3,2.1,2,1.2,0.2,-0.5,3.9,3.9,3.9,3.9,3.7,3.5,3.1,2.8,2.5,2.1,2,1.8,1.7,1.5,1.1,0.3,-0.5,3.8,3.7,3.5,3.4,3.2,3.1,2.9,2.8,2.5,2,1.8,1.5,1.2,1.1,0.8,0.3,-0.3,3.3,3.2,3,2.9,2.8,2.8,2.8,2.8,2.6,2.2,1.8,1.3,0.7,0.6,0.5,-0.1,-0.6,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.8,2.7,2.1,1.6,1,0.4,0.2,0.1,-0.4,-1.1,2.5,2.7,2.8,2.8,2.8,2.7,2.6,2.5,2.3,1.8,1.2,0.6,0.1,-0.1,-0.3,-0.9,-2.3,2.1,2.4,2.7,2.5,2.4,2.3,2.2,2.1,1.9,1.5,1,0.6,0.2,-0.2,-0.6,-1.1,-3.1,1.9,2.1,2.2,2.1,2,1.9,1.7,1.6,1.5,1.2,0.9,0.7,0.3,-0.1,-0.7,-1.6,-3.9,1.8,1.9,1.8,1.7,1.5,1.4,1.2,1.1,1,0.8,0.8,0.6,0.2,0,-0.8,-2.1,-4.4,1.4,1.5,1.3,1.2,1,0.9,0.8,0.8,0.8,0.8,0.6,0.3,0,-0.1,-1,-3,-5.6,1,1,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.6,0.2,-0.2,-0.9,-2,-4.4,-7.1,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.7,0.3,-0.1,-1.3,-2.9,-5.5,-8.4,0.8,0.8,0.8,0.8,0.8,0.6,0.5,0.6,0.8,0.8,0.8,0.4,-0.2,-1.7,-3.7,-6.3,-9.4,0.8,0.8,0.8,0.8,0.8,0.4,0,0.3,0.6,0.6,0.4,0,-0.5,-1.8,-4.3,-7.1,-10,0.8,0.8,0.8,0.8,0.8,0.4,0,0,0.2,0.1,0,-0.3,-1.4,-2.9,-5.7,-8.2,-10.5,0.8,0.7,0.6,0.6,0.7,0.6,0.1,-0.1,-0.2,-0.5,-1.1,-2,-3.5,-5.2,-7.5,-9.6,-11.5,0.3,0.3,0.1,0.2,0.5,0.5,-0.1,-0.5,-0.9,-1.4,-2.3,-3.6,-5.4,-7.4,-9.3,-11.1,-12.8,-0.3,-0.3,-0.5,-0.6,-0.5,-0.3,-0.7,-1,-1.5,-2.2,-3.6,-5.3,-7.3,-9.3,-11.2,-12.8,-14.3,-1.8,-1.6,-1.7,-1.7,-1.5,-1.4,-1.8,-2.1,-2.7,-3.5,-4.7,-6.9,-9.1,-11.2,-13.4,-15,-16.4,-3.7,-3.2,-3.2,-3.2,-3.3,-3.4,-3.5,-3.7,-4,-4.8,-6,-8.6,-11.4,-13.6,-15.7,-17.3,-18.6,-5.9,-5.4,-5.1,-5.2,-5.3,-5.3,-5.5,-5.9,-6.3,-7.3,-8.1,-10.5,-13.5,-16,-17.9,-19.5,-20.9]
  }
};

const design = {
  tone: { wall: 'f0eee8', trim: 'ece9e0', roof: '594438', base: '8f8a80', glass: '39444b', door: '8a2a22' },
  mat: { wall: 'wood_painted_shingle', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [10.5,4.5,9,7,90] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: '5c4034' },
      base: { h: 0.3, color: '5c4034' },
      cornice: 'eaves',
      corniceColor: '4a342a',
      quoins: '5c4034',
      roof: { type: 'hip', pitch: 17, over: 0.6 }
    },
    {
      of: { rect: [-25.7,13.4,16.2,10.8,1] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: '5c4034' },
      base: { h: 0.3, color: '5c4034' },
      cornice: 'eaves',
      corniceColor: '4a342a',
      quoins: '5c4034',
      roof: { type: 'hip', pitch: 17, over: 0.6 }
    },
    {
      of: { rect: [45.85,-43.3,7.5,6,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: '5c4034' },
      base: { h: 0.3, color: '5c4034' },
      cornice: 'eaves',
      corniceColor: '4a342a',
      quoins: '5c4034',
      roof: { type: 'hip', pitch: 17, over: 0.6 }
    },
    {
      of: { rect: [18.62,-80.23,14,10.5,15] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.8, w: 1.1, h: 0.48, sillAt: 0.26, lights: [2,2], surround: 'flat', trim: '5c4034' },
      base: { h: 0.3, color: '5c4034' },
      cornice: 'eaves',
      corniceColor: '4a342a',
      quoins: '5c4034',
      roof: { type: 'hip', pitch: 17, over: 0.6 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      n: 8,
      deg: 0,
      h: 14,
      r: 3.3,
      top: 1.95,
      color: 'f0eee8',
      door: { deg: 90, w: 1.2, h: 2.2, color: '8a2a22' },
      windows: { n: 2, from: 4.5, to: 9.5, w: 0.7, h: 1.1, deg: [0,180] },
      gallery: { out: 0.9, style: 'brackets', color: 'b4202a', deck: 'b4202a' },
      iron: 'e8e6e0',
      watch: { r: 1.75, h: 1.6, out: 0.35, color: 'b4202a' },
      lantern: { r: 1.55, h: 2.1, color: 'b4202a', sillColor: 'b4202a', roof: 'b4202a', top: 'dome', rise: 1.2, vane: true }
    },
    { t: 'turned', at: [0,0], n: 8, slot: 'base', deg: 22.5, layers: [[-1,3.75],[0.7,3.72],[0.75,3.4]] },
    { t: 'flag', at: [13,0,-6], h: 9, color: 'c4262e', near: 1 },
    { t: 'chimneys', at: [[12,3,5.6,0.7,0.7,0],[-31,4,6,0.8,0.8,0]], color: '8a7a6c' }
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
