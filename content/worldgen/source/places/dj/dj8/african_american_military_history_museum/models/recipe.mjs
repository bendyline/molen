// African American Military History Museum: The African American Military History Museum in Hattiesburg, the 1942 East Sixth Street USO Club: a white one-storey building with a broad dark shingled gable and a brick chimney, a flat-roofed wing with a canopied entrance, an M60 tank by the street and a row of service flags in the memorial garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'african_american_military_history_museum',
  title: 'African American Military History Museum',
  anchor: [-89.29269386,31.33415353],
  heading: -90,
  description: 'The African American Military History Museum in Hattiesburg, the 1942 East Sixth Street USO Club: a white one-storey building with a broad dark shingled gable and a brick chimney, a flat-roofed wing with a canopied entrance, an M60 tank by the street and a row of service flags in the memorial garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'd8d8d2', trim: 'eeeee8', roof: '4a4e54', base: '9a968c', glass: '2e3a42', door: '3a4650' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-17.3,-9.6],[-17,8.7],[-12.4,8.7],[-12.4,6.6],[16.6,6.5],[16.6,-9.6]] },
      h: 4.3,
      floors: 1,
      face: { style: 'modern', bay: 2.4, w: 1.15, h: 1.9, sillAt: 0.24, frame: 'f0f0ea' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, over: 0.5, maxGable: 24 }
    },
    {
      of: { rect: [8.85,10.100000000000001,17.099999999999998,7.4,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'modern', bay: 2.4, w: 1.15, h: 1.9, sillAt: 0.24, frame: 'f0f0ea' },
      base: { h: 0.5, out: 0.05 },
      cornice: 'band',
      corniceColor: 'eeeee8',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [9.05,-11.85,15.9,4.699999999999999,0] },
      h: 3.7,
      floors: 1,
      face: { style: 'modern', bay: 2.4, w: 1.15, h: 1.9, sillAt: 0.24, frame: 'f0f0ea' },
      base: { h: 0.5 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 1, u: 0.7, w: 1.8, h: 2.5, lights: [2,2] },
    { t: 'canopy', mass: 1, edge: 1, u: 0.7, y: 3, w: 3.4, depth: 1.6, color: 'eeeee8' },
    { t: 'box', at: [18.8,0,7.2], size: [0.14,3,0.14], color: 'eeeee8' },
    { t: 'box', at: [18.8,0,10], size: [0.14,3,0.14], color: 'eeeee8' },
    { t: 'chimneys', at: [[14.6,-1.5,9.4,0.9,1.4]], color: '8a4e3e' },
    { t: 'box', at: [27,0,-15], size: [5,0.15,9], color: '96604c' },
    { t: 'box', at: [25.65,0.15,-15], size: [0.6,1.05,6.6], color: '2e3228' },
    { t: 'rods', lines: [[[25.38,0.65,-17.6],[25.28,0.65,-17.6],0.42]], color: '4a5040', near: 2 },
    {
      t: 'rods',
      lines: [[[25.38,0.65,-16.560000000000002],[25.28,0.65,-16.560000000000002],0.42]],
      color: '4a5040',
      near: 2
    },
    {
      t: 'rods',
      lines: [[[25.38,0.65,-15.520000000000001],[25.28,0.65,-15.520000000000001],0.42]],
      color: '4a5040',
      near: 2
    },
    { t: 'rods', lines: [[[25.38,0.65,-14.48],[25.28,0.65,-14.48],0.42]], color: '4a5040', near: 2 },
    {
      t: 'rods',
      lines: [[[25.38,0.65,-13.440000000000001],[25.28,0.65,-13.440000000000001],0.42]],
      color: '4a5040',
      near: 2
    },
    {
      t: 'rods',
      lines: [[[25.38,0.65,-12.400000000000002],[25.28,0.65,-12.400000000000002],0.42]],
      color: '4a5040',
      near: 2
    },
    { t: 'box', at: [28.35,0.15,-15], size: [0.6,1.05,6.6], color: '2e3228' },
    { t: 'rods', lines: [[[28.62,0.65,-17.6],[28.72,0.65,-17.6],0.42]], color: '4a5040', near: 2 },
    {
      t: 'rods',
      lines: [[[28.62,0.65,-16.560000000000002],[28.72,0.65,-16.560000000000002],0.42]],
      color: '4a5040',
      near: 2
    },
    {
      t: 'rods',
      lines: [[[28.62,0.65,-15.520000000000001],[28.72,0.65,-15.520000000000001],0.42]],
      color: '4a5040',
      near: 2
    },
    { t: 'rods', lines: [[[28.62,0.65,-14.48],[28.72,0.65,-14.48],0.42]], color: '4a5040', near: 2 },
    {
      t: 'rods',
      lines: [[[28.62,0.65,-13.440000000000001],[28.72,0.65,-13.440000000000001],0.42]],
      color: '4a5040',
      near: 2
    },
    {
      t: 'rods',
      lines: [[[28.62,0.65,-12.400000000000002],[28.72,0.65,-12.400000000000002],0.42]],
      color: '4a5040',
      near: 2
    },
    { t: 'box', at: [27,0.85,-15], size: [2.3,0.9,6.8], color: '5a6048' },
    {
      t: 'sculpt',
      at: [27,-15],
      y: 1.7,
      h: 1.45,
      color: '5a6048',
      shapes: [{"ball":[0,0.5,0],"r":[1.45,0.55,1.9]},{"limb":[[0,1.05,-0.5,0.4],[0,1.1,-0.4,0.35]]}]
    },
    { t: 'rods', lines: [[[27,2.25,-16.6],[27,2.45,-21.4],0.14]], color: '5a6048' },
    { t: 'flag', at: [-12,25], h: 9, color: 'e8e8e4' },
    { t: 'flag', at: [-8,25], h: 9, color: 'b42a2a' },
    { t: 'flag', at: [-4,25], h: 9, color: '24305a' },
    { t: 'flag', at: [0,25], h: 9, color: '2450a0' },
    { t: 'flag', at: [4,25], h: 10.5, color: 'e8e8e4' },
    { t: 'box', at: [-4,0,22], size: [0.7,2.6,0.7], color: 'a8a8a4' }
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
