// Pura Lingsar: Temple court on Lombok: an open timber pavilion under a broad hip roof on a masonry platform, red brick walls, a split gate and a tall carved brick gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pura_lingsar',
  title: 'Pura Lingsar',
  anchor: [116.1800284,-8.575908],
  heading: 351,
  description: 'Temple court on Lombok: an open timber pavilion under a broad hip roof on a masonry platform, red brick walls, a split gate and a tall carved brick gate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.92,7.11],[4.91,6.73],[4.55,-6.18],[-6.26,-5.8]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c5540', trim: 'a9a398', base: '7d766c', roof: '7a5445', glass: '2a211c', door: '5a3020', wall2: '4a382c' },
  mat: { wall: 'brick', roof: 'thatch', base: 'stone_ashlar', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 1.1,
      face: 'blank',
      base: { h: 0.35, out: 0.2 },
      cornice: 'band',
      roof: { type: 'flat', color: '8f877a' }
    },
    {
      of: 'plan',
      grow: 0.1,
      y: 3.9,
      h: 0.25,
      face: 'blank',
      base: false,
      color: '4a382c',
      cornice: 'none',
      roof: { type: 'hip', pitch: 34, over: 1.3 }
    }
  ],
  parts: [
    { t: 'column', at: [-5.5,-5.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [-5.5,0], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [-5.5,6.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [-2,-5.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [-2,0], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [-2,6.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [1.6,-5.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [1.6,0], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [1.6,6.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [4.3,-5.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [4.3,0], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'column', at: [4.3,6.2], y: 1.1, h: 2.85, r: 0.14, color: '4a2e22' },
    { t: 'steps', mass: 0, edge: 0, w: 3, out: 1.2, n: 4 },
    {
      t: 'boxes',
      slot: 'wall',
      color: '9c5540',
      at: [[-12.5,0,-2.2,1.6,0.7,2.2],[-12.5,0.7,-2.2,1.3,1.5,2],[-12.5,2.2,-2.2,1.5,0.35,2.2],[-12.5,2.5500000000000003,-2.2,1.1,1.1,1.6],[-12.5,3.6500000000000004,-2.2,1.3,0.25,1.8],[-12.5,3.9000000000000004,-2.2,0.8,0.8,1.1],[-12.5,4.7,-2.2,0.5,0.7,0.6]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a9a398',
      at: [[-12.5,2.2,-2.2,1.62,0.24,2.32],[-12.5,3.65,-2.2,1.42,0.2,1.92]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'a9a398', at: [[-13.33,1,-2.2,0.12,0.9,0.9]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '6d685f', at: [[-13.9,0,-1.6,0.6,1.2,0.6]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'd8d4cc', at: [[-13.9,0.35,-1.6,0.68,0.4,0.68]], near: 2 },
    {
      t: 'boxes',
      slot: 'wall',
      color: '9c5540',
      at: [[-12.5,0,2.2,1.6,0.7,2.2],[-12.5,0.7,2.2,1.3,1.5,2],[-12.5,2.2,2.2,1.5,0.35,2.2],[-12.5,2.5500000000000003,2.2,1.1,1.1,1.6],[-12.5,3.6500000000000004,2.2,1.3,0.25,1.8],[-12.5,3.9000000000000004,2.2,0.8,0.8,1.1],[-12.5,4.7,2.2,0.5,0.7,0.6]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a9a398',
      at: [[-12.5,2.2,2.2,1.62,0.24,2.32],[-12.5,3.65,2.2,1.42,0.2,1.92]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: 'a9a398', at: [[-13.33,1,2.2,0.12,0.9,0.9]], near: 1 },
    { t: 'boxes', slot: 'trim', color: '6d685f', at: [[-13.9,0,1.6,0.6,1.2,0.6]], near: 2 },
    { t: 'boxes', slot: 'trim', color: 'd8d4cc', at: [[-13.9,0.35,1.6,0.68,0.4,0.68]], near: 2 },
    { t: 'wall', path: [[-12.5,3.5],[-12.5,9.2],[-8,9.2]], thick: 0.45, h: 2 },
    { t: 'wall', path: [[-12.5,-3.5],[-12.5,-11.5],[-4.4,-11.5]], thick: 0.45, h: 2 },
    { t: 'wall', path: [[3.4,-11.5],[9,-11.5],[9,8]], thick: 0.45, h: 2 },
    {
      t: 'boxes',
      slot: 'wall',
      color: '9c5540',
      at: [[-0.5,0,-11.5,3.4,3.6,1.8],[-0.5,3.6,-11.5,4,0.35,2.2],[-0.5,3.95,-11.5,2.8,1.2,1.6],[-0.5,5.15,-11.5,3.2,0.3,1.9],[-0.5,5.45,-11.5,2,0.9,1.2],[-0.5,6.3500000000000005,-11.5,2.3,0.22,1.4],[-0.5,6.57,-11.5,1.1,0.8,0.8],[-0.5,7.37,-11.5,0.5,0.6,0.5]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '9c5540',
      at: [[-3.2,0,-11.5,2,2.7,1.4],[-3.2,2.7,-11.5,2.3,0.3,1.6],[-3.2,3,-11.5,1.2,0.8,1],[-3.2,3.8,-11.5,0.6,0.5,0.6]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '9c5540',
      at: [[2.2,0,-11.5,2,2.7,1.4],[2.2,2.7,-11.5,2.3,0.3,1.6],[2.2,3,-11.5,1.2,0.8,1],[2.2,3.8,-11.5,0.6,0.5,0.6]]
    },
    { t: 'boxes', slot: 'trim', color: '241810', at: [[-0.5,0,-10.55,1.4,2.7,0.12]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a9a398',
      at: [[-1.45,0,-10.52,0.35,3,0.16],[0.45,0,-10.52,0.35,3,0.16],[-0.5,2.75,-10.52,2.3,0.5,0.16]],
      near: 1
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
