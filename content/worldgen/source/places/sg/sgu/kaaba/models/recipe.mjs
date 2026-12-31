// Kaaba: The Kaaba in Mecca: a near cube draped in black cloth with its gold belt, the raised golden door and curtain, the Black Stone at the eastern corner, the low white Hijr wall and the small golden Station of Abraham.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kaaba',
  title: 'Kaaba',
  anchor: [39.8261763,21.422518],
  heading: -35,
  description: 'The Kaaba in Mecca: a near cube draped in black cloth with its gold belt, the raised golden door and curtain, the Black Stone at the eastern corner, the low white Hijr wall and the small golden Station of Abraham.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-4.68,6.33],[5.34,6.56],[5.85,-5.3],[-4.4,-5.69]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '1b1917', trim: 'e4e0d6', roof: 'b9b2a6', base: 'd8d4ca', gold: 'b8944e' },
  mat: { wall: 'plaster_lime', roof: 'stone_marble', trim: 'stone_marble', base: 'stone_marble' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.32, color: 'd8d4ca' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: '6b5a3a' }
    }
  ],
  parts: [
    { t: 'bands', ys: [9.15], h: 0.95, d: 0.07, color: 'a9884a' },
    { t: 'bands', ys: [9.02,10.14], h: 0.1, d: 0.09, color: 'd9bc74' },
    { t: 'bands', ys: [9.45], h: 0.36, d: 0.09, color: 'cfae66' },
    { t: 'relief', edge: 0, u: 0.125, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 0, u: 0.375, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 0, u: 0.625, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 0, u: 0.875, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 1, u: 0.1, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 1, u: 0.3, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 1, u: 0.5, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 1, u: 0.7, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 1, u: 0.9, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 2, u: 0.125, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 2, u: 0.375, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 2, u: 0.625, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 2, u: 0.875, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 3, u: 0.1, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 3, u: 0.3, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 3, u: 0.5, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 3, u: 0.7, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 3, u: 0.9, w: 0.55, y: 8, h: 0.55, d: 0.06, color: 'b8944e', near: 2 },
    { t: 'relief', edge: 0, u: 0.03125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.09375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.15625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.21875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.28125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.34375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.40625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.46875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.53125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.59375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.65625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.71875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.78125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.84375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.90625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.96875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.03125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.09375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.15625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.21875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.28125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.34375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.40625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.46875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.53125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.59375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.65625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.71875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.78125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.84375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.90625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 1, u: 0.96875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.03125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.09375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.15625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.21875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.28125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.34375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.40625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.46875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.53125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.59375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.65625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.71875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.78125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.84375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.90625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 2, u: 0.96875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.03125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.09375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.15625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.21875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.28125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.34375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.40625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.46875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.53125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.59375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.65625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.71875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.78125, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.84375, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.90625, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 3, u: 0.96875, w: 0.42, y: 9.5, h: 0.26, d: 0.12, color: '6d5428', near: 3 },
    { t: 'relief', edge: 0, u: 0.5, w: 3.2, y: 10.7, h: 0.5, d: 0.05, color: '2e2a22', near: 2 },
    { t: 'relief', edge: 1, u: 0.5, w: 3.2, y: 10.7, h: 0.5, d: 0.05, color: '2e2a22', near: 2 },
    { t: 'relief', edge: 2, u: 0.5, w: 3.2, y: 10.7, h: 0.5, d: 0.05, color: '2e2a22', near: 2 },
    { t: 'relief', edge: 3, u: 0.5, w: 3.2, y: 10.7, h: 0.5, d: 0.05, color: '2e2a22', near: 2 },
    { t: 'relief', edge: 1, x: 3, w: 3.3, y: 2, h: 6.9, d: 0.09, color: '2a251b' },
    { t: 'relief', edge: 1, x: 3, w: 3.3, y: 8.55, h: 0.2, d: 0.13, color: 'b8944e' },
    { t: 'relief', edge: 1, x: 3, w: 3.3, y: 2, h: 0.16, d: 0.13, color: 'b8944e' },
    { t: 'relief', edge: 1, x: 1.45, w: 0.18, y: 2, h: 6.7, d: 0.13, color: 'b8944e' },
    { t: 'relief', edge: 1, x: 4.55, w: 0.18, y: 2, h: 6.7, d: 0.13, color: 'b8944e' },
    { t: 'relief', edge: 1, x: 3, w: 2.5, y: 6, h: 2.3, d: 0.12, color: '8f7440' },
    { t: 'relief', edge: 1, x: 3, w: 2.1, y: 6.35, h: 1.6, d: 0.14, color: '2f2a1e' },
    { t: 'relief', edge: 1, x: 3, w: 2.3, y: 2.15, h: 3.5, d: 0.15, color: 'c8a554' },
    { t: 'relief', edge: 1, x: 2.5, w: 0.86, y: 2.3, h: 3.1, d: 0.19, color: 'a9843c' },
    { t: 'relief', edge: 1, x: 3.5, w: 0.86, y: 2.3, h: 3.1, d: 0.19, color: 'a9843c' },
    { t: 'relief', edge: 1, x: 2.5, w: 0.55, y: 2.6, h: 0.6, d: 0.22, color: 'd7b96c', near: 2 },
    { t: 'relief', edge: 1, x: 2.5, w: 0.55, y: 3.55, h: 0.6, d: 0.22, color: 'd7b96c', near: 2 },
    { t: 'relief', edge: 1, x: 2.5, w: 0.55, y: 4.5, h: 0.6, d: 0.22, color: 'd7b96c', near: 2 },
    { t: 'relief', edge: 1, x: 3.5, w: 0.55, y: 2.6, h: 0.6, d: 0.22, color: 'd7b96c', near: 2 },
    { t: 'relief', edge: 1, x: 3.5, w: 0.55, y: 3.55, h: 0.6, d: 0.22, color: 'd7b96c', near: 2 },
    { t: 'relief', edge: 1, x: 3.5, w: 0.55, y: 4.5, h: 0.6, d: 0.22, color: 'd7b96c', near: 2 },
    {
      t: 'turned',
      at: [5.35,6.65],
      slot: 'metal',
      color: 'b9bcc0',
      layers: [[0.9,0.18],[1.05,0.36],[1.35,0.42],[1.65,0.36],[1.8,0.18]]
    },
    { t: 'turned', at: [5.55,6.85], slot: 'metal', color: '17120f', layers: [[1.15,0.1],[1.35,0.2],[1.55,0.1]] },
    { t: 'box', at: [0.7,13.35,-6.15], size: [0.42,0.3,1.5], slot: 'trim', color: 'c9a44e' },
    {
      t: 'wall',
      path: [[6.1,-8.3],[6.25,-10.2],[5.85,-11.9],[4.95,-13.4],[3.3,-14.45],[1.5,-15.05],[-0.4,-14.75],[-2.15,-13.85],[-3.45,-12.35],[-4.05,-10.55],[-4,-8.65]],
      h: 1.15,
      thick: 1.3,
      color: 'e6e2d8',
      slot: 'trim'
    },
    {
      t: 'wall',
      path: [[6.1,-8.3],[6.25,-10.2],[5.85,-11.9],[4.95,-13.4],[3.3,-14.45],[1.5,-15.05],[-0.4,-14.75],[-2.15,-13.85],[-3.45,-12.35],[-4.05,-10.55],[-4,-8.65]],
      y: 1.15,
      h: 0.14,
      thick: 1.5,
      color: 'f0ede4',
      slot: 'trim'
    },
    {
      t: 'turned',
      at: [6.1,-8.4],
      slot: 'metal',
      color: 'c9a44e',
      layers: [[1.29,0.1],[1.7,0.08],[1.75,0.24],[2.1,0.2],[2.3,0]]
    },
    {
      t: 'turned',
      at: [1.5,-15.05],
      slot: 'metal',
      color: 'c9a44e',
      layers: [[1.29,0.1],[1.7,0.08],[1.75,0.24],[2.1,0.2],[2.3,0]]
    },
    {
      t: 'turned',
      at: [-4,-8.75],
      slot: 'metal',
      color: 'c9a44e',
      layers: [[1.29,0.1],[1.7,0.08],[1.75,0.24],[2.1,0.2],[2.3,0]]
    },
    { t: 'turned', at: [14.9,2.1], slot: 'trim', color: 'd8d4ca', layers: [[0,1.15],[0.55,1.1],[0.56,0.85]] },
    {
      t: 'turned',
      at: [14.9,2.1],
      slot: 'gold',
      color: 'c29c46',
      layers: [[0.55,0.8],[0.75,0.8],[0.8,0.55],[2.1,0.7],[2.25,0.95],[2.45,0.8],[2.9,0.65],[3.3,0.28],[3.45,0]]
    },
    {
      t: 'rods',
      color: 'e0bc60',
      lines: [
        [[15.700000000000001,0.6,2.1],[15.76,2.2,2.1],0.05],
        [[15.465685424949239,0.6,2.6656854249492383],[15.50811183182043,2.2,2.708111831820431],0.05],
        [[14.9,0.6,2.9000000000000004],[14.9,2.2,2.96],0.05],
        [[14.334314575050762,0.6,2.6656854249492383],[14.29188816817957,2.2,2.708111831820431],0.05],
        [[14.1,0.6,2.1],[14.040000000000001,2.2,2.1],0.05],
        [[14.334314575050762,0.6,1.534314575050762],[14.29188816817957,2.2,1.4918881681795693],0.05],
        [[14.9,0.6,1.3],[14.9,2.2,1.2400000000000002],0.05],
        [[15.465685424949239,0.6,1.5343145750507619],[15.50811183182043,2.2,1.491888168179569],0.05]
      ]
    },
    { t: 'finial', at: [14.9,2.1], y: 3.4, h: 0.6, kind: 'crescent' }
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
