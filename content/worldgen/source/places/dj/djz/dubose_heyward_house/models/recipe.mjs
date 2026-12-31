// Dubose Heyward House: DuBose Heyward House at 76 Church Street, Charleston: a narrow two-storey cream stucco house with three bays to the street, dark shutters and a steep red tile roof with one white dormer, running back deep into the lot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dubose_heyward_house',
  title: 'Dubose Heyward House',
  anchor: [-79.9288952,32.7746293],
  heading: 0.098673,
  description: 'DuBose Heyward House at 76 Church Street, Charleston: a narrow two-storey cream stucco house with three bays to the street, dark shutters and a steep red tile roof with one white dormer, running back deep into the lot.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c6b9a0', roof: '8d4f3c', trim: 'd9d3c6', base: '8e8474', glass: '39434b', door: '3a2d27' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-9.8,-3.35],[-0.3,-3.3],[-0.3,3.1],[-9.8,3.2]] },
      h: 6.8,
      floors: 2,
      face: 'blank',
      base: { h: 0.45, out: 0.04 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 42, over: 0.3 }
    },
    {
      of: { ring: [[-0.45,-3.3],[9.9,-3.25],[9.9,2.1],[-0.45,2.1]] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1, h: 0.6, frame: 'e8e4da' },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.2,
      y: 1.05,
      w: 1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4',
      shutters: { color: '3a2d27', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.2,
      y: 4.35,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4',
      shutters: { color: '3a2d27', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.5,
      y: 1.05,
      w: 1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4',
      shutters: { color: '3a2d27', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.5,
      y: 4.35,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4',
      shutters: { color: '3a2d27', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.8,
      y: 1.05,
      w: 1,
      h: 2,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4',
      shutters: { color: '3a2d27', kind: 'louvre', w: 0.45 }
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      u: 0.8,
      y: 4.35,
      w: 1,
      h: 1.85,
      head: 'flat',
      surround: 'lintel',
      lights: [3,4],
      frame: 'e8e4da',
      trim: 'd8d2c4',
      shutters: { color: '3a2d27', kind: 'louvre', w: 0.45 }
    },
    { t: 'dormers', mass: 0, edges: [3], n: 1, w: 1.4, h: 1.45, in: 0.7, roof: 'gable', color: 'e8e4da' },
    { t: 'chimneys', pots: false, color: '8a5a48', at: [[-4,1.7,10.6,0.9,0.6,0],[6,-1.6,8.8,0.9,0.6,0]] }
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
