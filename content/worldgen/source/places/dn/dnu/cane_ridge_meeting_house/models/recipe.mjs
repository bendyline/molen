// Cane Ridge Meeting House: The stone building at Cane Ridge that shelters the 1791 log meeting house: tan rough-cut limestone under a broad pale grey slate roof, a small gabled porch with a deep round arch, and a many-sided bay with arched windows at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cane_ridge_meeting_house',
  title: 'Cane Ridge Meeting House',
  anchor: [-84.1191061,38.2126622],
  heading: -1.158899,
  description: 'The stone building at Cane Ridge that shelters the 1791 log meeting house: tan rough-cut limestone under a broad pale grey slate roof, a small gabled porch with a deep round arch, and a many-sided bay with arched windows at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'b09a74', trim: 'd8cdb2', roof: '8f9298', base: '8a7a60', glass: '333d45', door: 'd9d4c6' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,0,17.5,23,0] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.2,
        h: 0.55,
        sillAt: 0.26,
        surround: 'lintel',
        trim: 'd8cdb2',
        frame: 'ece8dc',
        lights: [3,4]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 35, over: 0.45, dir: 90 }
    },
    {
      of: { ring: [[-5.5,-11.3],[5.5,-11.3],[5.5,-13.8],[2.7,-16.5],[-2.7,-16.5],[-5.5,-13.8]] },
      h: 3.9,
      floors: 1,
      face: { style: 'arched', bay: 2.6, w: 1.2, h: 0.62, sillAt: 0.2, trim: 'd8cdb2', surround: 'arch' },
      base: { h: 0.5 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.4 }
    },
    {
      of: { rect: [9.75,1.5,2.2,5,0] },
      h: 3.5,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.3, dir: 0 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 2,
      edge: 1,
      y: 0.05,
      w: 2.3,
      h: 3.3,
      head: 'round',
      trim: 'd8cdb2',
      glass: '4a3c32',
      frame: 'd9d4c6',
      lights: [2,2]
    },
    { t: 'dormers', mass: 0, edge: 1, n: 3, w: 0.9, h: 0.5, roof: 'round', in: 2.4 },
    { t: 'chimneys', at: [[0,10.8,11.4,1.4,0.9]], color: 'b09a74' }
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
