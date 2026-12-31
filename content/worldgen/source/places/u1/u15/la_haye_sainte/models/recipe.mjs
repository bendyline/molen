// La Haye Sainte: La Haye Sainte on the field of Waterloo: a walled Belgian farmyard of pale rubble stone, with a square gate tower with an arched green door and slate roof on the road, a slate-roofed farmhouse gable, long red-tiled barns and a high yard wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_haye_sainte',
  title: 'La Haye Sainte',
  anchor: [4.41192482,50.67798967],
  heading: 86.186,
  description: 'La Haye Sainte on the field of Waterloo: a walled Belgian farmyard of pale rubble stone, with a square gate tower with an arched green door and slate roof on the road, a slate-roofed farmhouse gable, long red-tiled barns and a high yard wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'bcae92', trim: 'a89a80', roof: '9c5440', roof2: '565a60', base: '8d806a', glass: '262c30', door: '3f5c4c' },
  mat: { wall: 'stone_drywall', roof: 'tile_flat', roof2: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-25.15,-13.4,11.7,22.8,0] },
      h: 6,
      floors: 2,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', over: 0.3, color: '565a60' }
    },
    {
      of: { rect: [-25.05,10.7,11.5,28.6,0] },
      h: 4.6,
      floors: 2,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'coped', over: 0.3, color: '9c5440' },
      y: 0.02
    },
    {
      of: { rect: [-1.5,20.799999999999997,36.2,8.8,0] },
      h: 4.8,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'coped', over: 0.3, color: '9c5440' },
      y: 0.02
    },
    {
      of: { rect: [23.4,6.25,14.400000000000002,33.9,0] },
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 90, verge: 'coped', over: 0.3, color: '9c5440' },
      y: 0.02
    },
    {
      of: { rect: [-8.6,-21.85,7.199999999999999,6.099999999999998,0] },
      h: 7.2,
      floors: 2,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 44, over: 0.35, color: '565a60' },
      y: 0.02
    },
    {
      of: { rect: [10.25,-23.25,13.299999999999999,2.8999999999999986,0] },
      h: 3,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'shed', rise: 1, down: 270, color: '9c5440' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'door',
      at: [-8.6,-25.05],
      deg: 180,
      w: 3.4,
      h: 4.2,
      head: 'round',
      color: '3f5c4c',
      surround: 'arch',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-10.2,-25.029999999999998],
      deg: 180,
      y: 5.3,
      w: 0.7,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-7,-25.029999999999998],
      deg: 180,
      y: 5.3,
      w: 0.7,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    { t: 'wall', path: [[-19.4,-23.9],[-12,-23.9]], h: 3.4, thick: 0.6 },
    { t: 'wall', path: [[-5.2,-23.9],[3.8,-23.9]], h: 3.2, thick: 0.6 },
    { t: 'wall', path: [[16.7,-23.9],[30.2,-23.9],[30.2,-10.5]], h: 3.2, thick: 0.6 },
    {
      t: 'window',
      at: [-19.220000000000002,-20],
      deg: -90,
      y: 1,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-15.5],
      deg: -90,
      y: 1,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-11],
      deg: -90,
      y: 1,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-6.5],
      deg: -90,
      y: 1,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-20],
      deg: -90,
      y: 3.9,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-15.5],
      deg: -90,
      y: 3.9,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-11],
      deg: -90,
      y: 3.9,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-19.220000000000002,-6.5],
      deg: -90,
      y: 3.9,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-28,-24.88],
      deg: 180,
      y: 1.2,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-22.4,-24.88],
      deg: 180,
      y: 1.2,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-28,-24.88],
      deg: 180,
      y: 4,
      w: 1,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-22.4,-24.88],
      deg: 180,
      y: 4,
      w: 1,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-25.2,-24.88],
      deg: 180,
      y: 7.8,
      w: 0.8,
      h: 1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-31.08,-19],
      deg: 90,
      y: 1.6,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-31.08,-13],
      deg: 90,
      y: 1.6,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-31.08,-7],
      deg: 90,
      y: 1.6,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-31.08,1],
      deg: 90,
      y: 1.6,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-31.08,9],
      deg: 90,
      y: 1.6,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-31.08,17],
      deg: 90,
      y: 1.6,
      w: 0.8,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    { t: 'door', at: [-19.15,-8.8], deg: -90, w: 1.3, h: 2.4, color: '3f5c4c' },
    { t: 'door', at: [-2,16.3], deg: 180, w: 3.2, h: 3.6, head: 'segment', color: '4a3a2a' },
    { t: 'door', at: [-15,16.3], deg: 180, w: 1.2, h: 2.2, color: '3f5c4c' },
    { t: 'door', at: [-9,16.3], deg: 180, w: 1.2, h: 2.2, color: '3f5c4c' },
    { t: 'door', at: [6,16.3], deg: 180, w: 1.2, h: 2.2, color: '3f5c4c' },
    { t: 'door', at: [12,16.3], deg: 180, w: 1.2, h: 2.2, color: '3f5c4c' },
    { t: 'door', at: [16.1,-2], deg: 90, w: 1.6, h: 2.4, color: '3f5c4c' },
    { t: 'door', at: [16.1,6], deg: 90, w: 1.6, h: 2.4, color: '3f5c4c' },
    { t: 'door', at: [16.1,14], deg: 90, w: 1.6, h: 2.4, color: '3f5c4c' },
    { t: 'dormers', mass: 2, edge: 2, n: 5, w: 0.9, h: 0.9, roof: 'gable' },
    {
      t: 'window',
      at: [-14,25.279999999999998],
      deg: 0,
      y: 2.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [-6,25.279999999999998],
      deg: 0,
      y: 2.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [2,25.279999999999998],
      deg: 0,
      y: 2.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    {
      t: 'window',
      at: [10,25.279999999999998],
      deg: 0,
      y: 2.4,
      w: 0.5,
      h: 0.8,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'd8d2c2',
      trim: 'a89a80'
    },
    { t: 'chimneys', at: [[-25.2,-23.8,13.4,1.2,0.7],[-25.2,-3,12.6,1.2,0.7]] }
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
