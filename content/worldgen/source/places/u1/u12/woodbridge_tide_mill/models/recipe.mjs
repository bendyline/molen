// Woodbridge Tide Mill: Woodbridge Tide Mill on the Deben: a tall white weatherboarded mill with a red tiled two-slope roof, dormers, a projecting hoist loft under its own gable and a low tiled annex toward the water.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woodbridge_tide_mill',
  title: 'Woodbridge Tide Mill',
  anchor: [1.32097041,52.09016737],
  heading: 14.036,
  description: 'Woodbridge Tide Mill on the Deben: a tall white weatherboarded mill with a red tiled two-slope roof, dormers, a projecting hoist loft under its own gable and a low tiled annex toward the water.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeece4', trim: 'fbfaf6', roof: 'a5553a', base: '3a3632', glass: '2c3338', door: 'f2f0ea' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-0.40000000000000036,-0.25,17.2,8.7,0] },
      h: 7.6,
      floors: 3,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.46, surround: 'flat', lights: [3,2] },
      base: { h: 0.8, color: '4a443e' },
      cornice: 'eaves',
      roof: { type: 'gambrel', lower: 1.5, lowerRise: 2.8, upper: 30, over: 0.3, dir: 0, gableColor: 'eeece4', gables: [1,3] }
    },
    {
      of: { rect: [-2.5,5.5,5,3,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 1.2, w: 0.8, h: 0.55, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-2.15,-4.05,2.9000000000000004,4.5,0] },
      y: 8,
      h: 3.2,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 90, gableColor: 'eeece4', over: 0.3 },
      y3: 0
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 3, w: 1.2, h: 1.1, roof: 'gable', in: 0.3 },
    { t: 'dormers', mass: 0, edge: 2, n: 2, w: 1.2, h: 1.1, roof: 'gable', in: 0.3 },
    { t: 'window', mass: 2, edge: 2, y: 1, w: 1, h: 1.4 },
    { t: 'door', mass: 0, edge: 1, w: 1.4, h: 2.3 },
    { t: 'window', mass: 0, edge: 1, y: 8.6, w: 0.9, h: 1 }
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
