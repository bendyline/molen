// That Sikhottabong: That Sikhottabong near Thakhek: a tall stupa on stepped white terraces, a white square waisted body and a long golden lotus bud ending in a thin spire, with small gilded stupas at the corners inside a low white enclosure.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'that_sikhottabong',
  title: 'That Sikhottabong',
  anchor: [104.7404971,17.4359819],
  heading: 0,
  description: 'That Sikhottabong near Thakhek: a tall stupa on stepped white terraces, a white square waisted body and a long golden lotus bud ending in a thin spire, with small gilded stupas at the corners inside a low white enclosure.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e6dc', trim: 'dedacd', roof: 'b39447', base: 'cfcabd', glass: '7a5c2a', door: '6a4a22', gold: 'c9a640' },
  mat: { wall: 'plaster_lime', trim: 'metal_painted', roof: 'metal_painted' },
  masses: [
    {
      of: { rect: [0,0,18,18,0] },
      h: 1.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [0,0,14,14,0] },
      y: 1.6,
      h: 1.7,
      floors: 1,
      face: { style: 'arched', bay: 1.75, w: 0.8, h: 0.7, sillAt: 0.1, glass: '8a6a30' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0,0,10.6,10.6,0] },
      y: 3.3,
      h: 1.5,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [0,0,8.6,8.6,0] }, y: 4.8, h: 0.8, inset: 0.1, color: 'b39447', slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,7.8,7.8,0] }, y: 5.6, h: 1.2, inset: 0.5, color: 'e9e6dc', slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,7.4,7.4,0] }, y: 6.8, h: 0.35, inset: 0, color: 'b39447', slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,6.4,6.4,0] }, y: 7.15, h: 2.2, inset: 0.55, color: 'e9e6dc', slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,5.3,5.3,0] }, y: 9.35, h: 3.6, inset: 0.15, color: 'e9e6dc', slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,5,5,0] }, y: 12.95, h: 1, inset: -0.45, color: 'e9e6dc', slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,6,6,0] }, y: 13.95, h: 0.4, inset: 0, color: 'b39447', slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,5.5,5.5,0] }, y: 14.35, h: 0.9, inset: 0.3, color: 'e9e6dc', slot: 'wall' },
    { t: 'prism', of: { rect: [0,0,4.2,4.2,0] }, y: 15.25, h: 0.6, inset: 0, color: 'b39447', slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,3.8,3.8,0] }, y: 15.85, h: 3.2, inset: -0.4, color: 'c5a857', slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,4.6,4.6,0] }, y: 19.05, h: 2.6, inset: 0.5, color: 'c5a857', slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,3.6,3.6,0] }, y: 21.65, h: 2.4, inset: 0.9, color: 'c5a857', slot: 'trim' },
    { t: 'prism', of: { rect: [0,0,1.8,1.8,0] }, y: 24.05, h: 1.4, inset: 0.5, color: 'b39447', slot: 'trim' },
    {
      t: 'turned',
      at: [0,0],
      slot: 'trim',
      color: 'b39447',
      n: 8,
      layers: [[25.4,0.75],[25.7,0.45],[26.2,0.6],[28,0.14],[29,0.04]]
    },
    { t: 'turned', at: [-6.2,-6.2], slot: 'wall', color: 'e9e6dc', n: 8, layers: [[3.3,1],[4.4,0.8],[5.4,0.55]] },
    {
      t: 'turned',
      at: [-6.2,-6.2],
      slot: 'trim',
      color: 'c5a857',
      n: 8,
      layers: [[5.4,0.65],[6.6,0.75],[8,0.3],[10,0.04]]
    },
    { t: 'turned', at: [6.2,-6.2], slot: 'wall', color: 'e9e6dc', n: 8, layers: [[3.3,1],[4.4,0.8],[5.4,0.55]] },
    {
      t: 'turned',
      at: [6.2,-6.2],
      slot: 'trim',
      color: 'c5a857',
      n: 8,
      layers: [[5.4,0.65],[6.6,0.75],[8,0.3],[10,0.04]]
    },
    { t: 'turned', at: [-6.2,6.2], slot: 'wall', color: 'e9e6dc', n: 8, layers: [[3.3,1],[4.4,0.8],[5.4,0.55]] },
    {
      t: 'turned',
      at: [-6.2,6.2],
      slot: 'trim',
      color: 'c5a857',
      n: 8,
      layers: [[5.4,0.65],[6.6,0.75],[8,0.3],[10,0.04]]
    },
    { t: 'turned', at: [6.2,6.2], slot: 'wall', color: 'e9e6dc', n: 8, layers: [[3.3,1],[4.4,0.8],[5.4,0.55]] },
    {
      t: 'turned',
      at: [6.2,6.2],
      slot: 'trim',
      color: 'c5a857',
      n: 8,
      layers: [[5.4,0.65],[6.6,0.75],[8,0.3],[10,0.04]]
    },
    { t: 'box', at: [-14,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-12.25,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-12.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-12.25,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-12.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-10.5,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-10.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-10.5,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-10.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-8.75,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-8.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-8.75,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-8.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-7,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-7], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-7,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-7], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-5.25,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-5.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-5.25,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-5.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-3.5,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-3.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-3.5,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-3.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-1.75,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,-1.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-1.75,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-1.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [0,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,0], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [0,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,0], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [1.75,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,1.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [1.75,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,1.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [3.5,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,3.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [3.5,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,3.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [5.25,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,5.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [5.25,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,5.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [7,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,7], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [7,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,7], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [8.75,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,8.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [8.75,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,8.75], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [10.5,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,10.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [10.5,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,10.5], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [12.25,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [-14,0,12.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [12.25,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,12.25], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,-14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [14,0,14], size: [0.45,1.5,0.45], color: 'e9e6dc', deg: 0, near: 1 },
    { t: 'box', at: [0,0.85,-14], size: [28,0.2,0.25], color: 'e9e6dc', deg: 0 },
    { t: 'box', at: [-14,0.85,0], size: [0.25,0.2,28], color: 'e9e6dc', deg: 0 },
    { t: 'box', at: [0,0.85,14], size: [28,0.2,0.25], color: 'e9e6dc', deg: 0 },
    { t: 'box', at: [14,0.85,0], size: [0.25,0.2,28], color: 'e9e6dc', deg: 0 }
  ],
  bury: 1.57
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
