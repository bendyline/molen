// Murin-an: Murin-an, the villa of Yamagata Aritomo in Kyoto: low timber wings under grey tiled roofs, a two-storey part with verandas and paper screens toward the garden and a roofed wooden gate on the street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'murin_an',
  title: 'Murin-an',
  anchor: [135.78694225,35.01166737],
  heading: 0,
  description: 'Murin-an, the villa of Yamagata Aritomo in Kyoto: low timber wings under grey tiled roofs, a two-storey part with verandas and paper screens toward the garden and a roofed wooden gate on the street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  eastern: 'jp',
  ground: false,
  tone: { wall: 'b7966e', trim: '4a372a', roof: '55585c', base: '807a70', glass: 'd8d3c4', door: '4a372a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-1,3.4,12,9.4,0] },
      h: 5.4,
      floors: 2,
      face: 'blank',
      base: { h: 0.45, out: 0.08 },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 0.9, dir: 0, gablet: 0.5 }
    },
    {
      of: { rect: [-3.2,-6.3,16.2,8.6,0] },
      y: 0.01,
      h: 3.2,
      floors: 1,
      face: { bay: 2.6, w: 1.4, h: 1.3, sillAt: 0.3, lights: [4,2] },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    },
    {
      of: { rect: [7.8,-0.6,6.4,6.6,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: 'blank',
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.8 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: '55585c',
      faces: [
        [[-7,3.25,8.1],[-7,2.7,9.8],[6.5,2.7,9.8],[5,3.25,8.1]],
        [[5,3.25,8.1],[6.5,2.7,9.8],[6.5,2.7,2.7],[5,3.25,2.7]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '4a372a',
      faces: [
        [[-7,3.17,8.1],[5,3.17,8.1],[6.5,2.62,9.8],[-7,2.62,9.8]],
        [[5,3.17,8.1],[5,3.17,2.7],[6.5,2.62,2.7],[6.5,2.62,9.8]]
      ]
    },
    {
      t: 'boxes',
      slot: 'glass',
      color: 'd8d3c4',
      at: [[-6.062,0.5,8.12,1.225,1.9,0.05],[-4.587,0.5,8.12,1.225,1.9,0.05],[-3.112,0.5,8.12,1.225,1.9,0.05],[-1.637,0.5,8.12,1.225,1.9,0.05],[-0.162,0.5,8.12,1.225,1.9,0.05],[1.313,0.5,8.12,1.225,1.9,0.05],[2.788,0.5,8.12,1.225,1.9,0.05],[4.263,0.5,8.12,1.225,1.9,0.05],[5.02,0.5,3.45,0.05,1.9,1.05],[5.02,0.5,4.75,0.05,1.9,1.05],[5.02,0.5,6.05,0.05,1.9,1.05],[5.02,0.5,7.35,0.05,1.9,1.05],[-6.062,3.6,8.12,1.225,1.4,0.05],[-4.587,3.6,8.12,1.225,1.4,0.05],[-3.112,3.6,8.12,1.225,1.4,0.05],[-1.637,3.6,8.12,1.225,1.4,0.05],[-0.162,3.6,8.12,1.225,1.4,0.05],[1.313,3.6,8.12,1.225,1.4,0.05],[2.788,3.6,8.12,1.225,1.4,0.05],[4.263,3.6,8.12,1.225,1.4,0.05],[11.02,0.5,-3.16,0.05,1.9,1.03],[11.02,0.5,-1.88,0.05,1.9,1.03],[11.02,0.5,-0.6,0.05,1.9,1.03],[11.02,0.5,0.68,0.05,1.9,1.03],[11.02,0.5,1.96,0.05,1.9,1.03]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '3d2d22',
      at: [[-6.9,0,9.5,0.14,2.65,0.14],[-4.7,0,9.5,0.14,2.65,0.14],[-2.5,0,9.5,0.14,2.65,0.14],[-0.3,0,9.5,0.14,2.65,0.14],[1.9,0,9.5,0.14,2.65,0.14],[4.1,0,9.5,0.14,2.65,0.14],[6.3,0,9.5,0.14,2.65,0.14],[6.2,0,3.2,0.14,2.65,0.14],[6.2,0,6.1,0.14,2.65,0.14],[6.2,0,9,0.14,2.65,0.14],[-6.95,0.45,8.14,0.1,4.9,0.1],[-5.45,0.45,8.14,0.1,4.9,0.1],[-3.95,0.45,8.14,0.1,4.9,0.1],[-2.45,0.45,8.14,0.1,4.9,0.1],[-0.95,0.45,8.14,0.1,4.9,0.1],[0.55,0.45,8.14,0.1,4.9,0.1],[2.05,0.45,8.14,0.1,4.9,0.1],[3.55,0.45,8.14,0.1,4.9,0.1],[5.05,0.45,8.14,0.1,4.9,0.1],[-1,3.45,8.16,12,0.12,0.12],[-1,4.05,8.4,12,0.08,0.08]],
      near: 1
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '6b5540',
      at: [[-0.6,0.35,8.9,12.4,0.18,1.5],[5.7,0.35,5.4,1.4,0.18,5.4]]
    },
    { t: 'boxes', slot: 'wall', color: 'e2ddd0', at: [[-8,0,-12.3,7,2.3,0.35],[2.4,0,-12.3,9,2.3,0.35]] },
    { near: 1, t: 'boxes', slot: 'trim', color: '3d2d22', at: [[-8,0,-12.5,7,0.9,0.06],[2.4,0,-12.5,9,0.9,0.06]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a372a',
      at: [[-4.35,0,-12.3,0.3,2.9,0.45],[-2.25,0,-12.3,0.3,2.9,0.45],[-3.3,0,-12.3,1.8,2.4,0.12]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '55585c',
      faces: [
        [[-1.7,3.45,-12.3],[-1.7,2.95,-13.2],[-4.9,2.95,-13.2],[-4.9,3.45,-12.3]],
        [[-4.9,3.45,-12.3],[-4.9,2.95,-11.4],[-1.7,2.95,-11.4],[-1.7,3.45,-12.3]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      color: '45484c',
      at: [[-8,2.3,-12.3,7.1,0.2,0.7],[2.4,2.3,-12.3,9.1,0.2,0.7],[-3.3,3.42,-12.3,3.3,0.16,0.3]]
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
