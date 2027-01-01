// Wu Tao Chishang Lunch Box Cultural History Museum: The Wu Tao lunch box house: two storeys of red-brown boarding and glazing under grey-green tiled roofs, with a blue railway carriage and a tall signboard beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wu_tao_chishang_lunch_box_cultural_history_museum',
  title: 'Wu Tao Chishang Lunch Box Cultural History Museum',
  anchor: [121.22081193,23.12429744],
  heading: -36.254,
  description: 'The Wu Tao lunch box house: two storeys of red-brown boarding and glazing under grey-green tiled roofs, with a blue railway carriage and a tall signboard beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.06,8.27],[-1.5,8.39],[-1.64,11.36],[14.77,10.8],[15.13,-7.33],[6.71,-8.39],[6.91,-10.98],[-15.54,-10.08]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8c5a3c', wall2: '6d5446', trim: 'a9764c', roof: '55695f', base: '6e655a', glass: '34464c', door: '3a2a22' },
  mat: { wall: 'wood_painted_lap', wall2: 'brick', roof: 'tile_flat', trim: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 3.6, w: 2.8 },
      roof: { type: 'hip', rise: 1.25, over: 1.3, top: 4 }
    },
    {
      of: 'plan',
      grow: -0.7,
      y: 3.1,
      h: 4.1,
      floors: 1,
      face: { bay: 2.2, w: 1.95, h: 0.5, sillAt: 0.4, lights: [2,2], surround: 'flat' },
      roof: { type: 'mansard', lower: 1.6, lowerRise: 2.2, deck: true, over: 0.9 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 3, w: 15, y: 1, h: 0.85, d: 0.12, color: 'a9764c' },
    { t: 'relief', mass: 1, edge: 3, x: 2.6, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 4.05, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 5.5, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 6.949999999999999, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 8.4, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 9.85, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 11.299999999999999, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'relief', mass: 1, edge: 3, x: 12.75, w: 0.8, y: 1.1, h: 0.65, d: 0.18, color: '2f4f8f' },
    { t: 'box', at: [17.41,0,12.299999999999999], size: [0.22,11.4,0.22], color: 'c8c8c4' },
    { t: 'box', at: [17.59,0,14.1], size: [0.22,11.4,0.22], color: 'c8c8c4' },
    { t: 'box', at: [17.55,9,13.2], size: [0.3,2.5,3.6], color: '2f6a44' },
    { t: 'box', at: [17.72,9.3,13.2], size: [0.06,1.9,1.1], color: 'e8c040', near: 1 },
    { t: 'box', at: [17.72,9.5,12], size: [0.06,1.3,0.9], color: 'eee8dc' },
    { t: 'box', at: [17.72,9.5,14.4], size: [0.06,1.3,0.9], color: 'eee8dc' },
    { t: 'box', at: [17.75,4,13.2], size: [0.2,4.6,0.85], color: '3a2a20' },
    { t: 'box', at: [17.87,4.35,13.2], size: [0.05,0.45,0.45], color: 'e0b23a', near: 2 },
    { t: 'box', at: [17.87,5.05,13.2], size: [0.05,0.45,0.45], color: 'e0b23a', near: 2 },
    { t: 'box', at: [17.87,5.75,13.2], size: [0.05,0.45,0.45], color: 'e0b23a', near: 2 },
    { t: 'box', at: [17.87,6.449999999999999,13.2], size: [0.05,0.45,0.45], color: 'e0b23a', near: 2 },
    { t: 'box', at: [17.87,7.1499999999999995,13.2], size: [0.05,0.45,0.45], color: 'e0b23a', near: 2 },
    { t: 'box', at: [17.87,7.85,13.2], size: [0.05,0.45,0.45], color: 'e0b23a', near: 2 },
    { t: 'box', at: [-3,0,14.58], size: [22,0.14,0.09], color: '6a5a4e' },
    { t: 'box', at: [-3,0,16.02], size: [22,0.14,0.09], color: '6a5a4e' },
    { t: 'box', at: [-13.5,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-12.4,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-11.3,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-10.2,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-9.1,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-8,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-6.8999999999999995,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-5.799999999999999,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-4.699999999999999,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-3.5999999999999996,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-2.5,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-1.3999999999999986,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-0.29999999999999893,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [0.8000000000000007,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [1.9000000000000021,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [3,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [4.100000000000001,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [5.200000000000003,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [6.300000000000001,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [7.400000000000002,0,15.3], size: [0.25,0.09,2.2], color: '4a3c30', near: 2 },
    { t: 'box', at: [-3,0.95,15.3], size: [17,2.5,2.7], color: '1f4596' },
    { t: 'box', at: [-3,3.45,15.3], size: [16.6,0.35,2.3], color: '7c8490' },
    { t: 'box', at: [-3,1.55,15.3], size: [17.05,0.12,2.76], color: 'e8e6de' },
    { t: 'box', at: [-10.4,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [-8.92,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [-7.44,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [-5.960000000000001,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [-4.48,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [-3,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    {
      t: 'box',
      at: [-1.5200000000000014,2.05,15.3],
      size: [0.95,0.95,2.78],
      color: 'b9c6cc',
      slot: 'glass',
      bars: false
    },
    {
      t: 'box',
      at: [-0.040000000000000924,2.05,15.3],
      size: [0.95,0.95,2.78],
      color: 'b9c6cc',
      slot: 'glass',
      bars: false
    },
    { t: 'box', at: [1.4399999999999995,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [2.92,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [4.4,2.05,15.3], size: [0.95,0.95,2.78], color: 'b9c6cc', slot: 'glass', bars: false },
    { t: 'box', at: [-9.8,0.14,15.3], size: [1.2,0.8,2.2], color: '2a2a2c' },
    { t: 'box', at: [-8.2,0.14,15.3], size: [1.2,0.8,2.2], color: '2a2a2c' },
    { t: 'box', at: [2.2,0.14,15.3], size: [1.2,0.8,2.2], color: '2a2a2c' },
    { t: 'box', at: [3.8,0.14,15.3], size: [1.2,0.8,2.2], color: '2a2a2c' }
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
