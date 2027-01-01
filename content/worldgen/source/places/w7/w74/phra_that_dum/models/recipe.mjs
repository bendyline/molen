// Phra That Dum: Phra That Dum near Sakon Nakhon: the one remaining brick Khmer tower on a low laterite platform, square with stepped corners, a blind doorway on each side and a tapering, weathered crown of receding tiers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'phra_that_dum',
  title: 'Phra That Dum',
  anchor: [104.16437562,17.14404243],
  heading: 90,
  description: 'Phra That Dum near Sakon Nakhon: the one remaining brick Khmer tower on a low laterite platform, square with stepped corners, a blind doorway on each side and a tapering, weathered crown of receding tiers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a85a38', trim: 'b06a42', roof: '8e4e34', base: '6e4a3a', glass: '3a2a22', door: '5a3020' },
  mat: { wall: 'brick', roof: 'brick', base: 'stone_drywall', trim: 'brick' },
  masses: [
    { of: { rect: [-0.3,0.3,9,8.6,-8.5] }, h: 0.7, floors: 1, slot: 'base', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-0.3,0.3,5.6,5.4,-8.5] },
      y: 0.7,
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: { h: 0.6, out: 0.25 },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [-0.3,0.3,5.2,4.992,-8.5] }, y: 4.6, h: 1.3, inset: 0.18, slot: 'wall' },
    { t: 'prism', of: { rect: [-0.3,0.3,5.5,5.292,-8.5] }, y: 5.68, h: 0.2, inset: 0.05, slot: 'trim' },
    { t: 'prism', of: { rect: [-0.3,0.3,4.6,4.4159999999999995,-8.5] }, y: 5.9, h: 1.2, inset: 0.18, slot: 'wall' },
    {
      t: 'prism',
      of: { rect: [-0.3,0.3,4.8999999999999995,4.715999999999999,-8.5] },
      y: 6.880000000000001,
      h: 0.2,
      inset: 0.05,
      slot: 'trim'
    },
    { t: 'prism', of: { rect: [-0.3,0.3,3.9,3.7439999999999998,-8.5] }, y: 7.1, h: 1.05, inset: 0.18, slot: 'wall' },
    { t: 'prism', of: { rect: [-0.3,0.3,4.2,4.044,-8.5] }, y: 7.930000000000001, h: 0.2, inset: 0.05, slot: 'trim' },
    { t: 'prism', of: { rect: [-0.3,0.3,3.1,2.976,-8.5] }, y: 8.15, h: 0.85, inset: 0.18, slot: 'wall' },
    { t: 'prism', of: { rect: [-0.3,0.3,3.4,3.276,-8.5] }, y: 8.78, h: 0.2, inset: 0.05, slot: 'trim' },
    { t: 'prism', of: { rect: [-0.3,0.3,2.2,2.112,-8.5] }, y: 9, h: 0.7, inset: 0.18, slot: 'wall' },
    { t: 'prism', of: { rect: [-0.3,0.3,2.5,2.412,-8.5] }, y: 9.479999999999999, h: 0.2, inset: 0.05, slot: 'trim' },
    { t: 'prism', of: { rect: [-0.3,0.3,1.3,1.248,-8.5] }, y: 9.7, h: 0.55, inset: 0.18, slot: 'wall' },
    { t: 'prism', of: { rect: [-0.3,0.3,1.6,1.548,-8.5] }, y: 10.03, h: 0.2, inset: 0.05, slot: 'trim' },
    { t: 'prism', of: { rect: [-0.3,0.3,0.8,0.8,20] }, y: 10.2, h: 0.6, inset: 0.28, slot: 'wall' },
    { t: 'relief', mass: 1, edge: 0, y: 0.5, w: 2.3, h: 2.7, d: 0.3, color: '94502f' },
    { t: 'relief', mass: 1, edge: 0, y: 0.6, w: 1.4, h: 2.2, d: 0.36, color: '7e3e26' },
    { t: 'relief', mass: 1, edge: 0, y: 3.2, w: 3, h: 0.5, d: 0.45, color: '7a5a48' },
    { t: 'relief', mass: 1, edge: 1, y: 0.5, w: 2.3, h: 2.7, d: 0.3, color: '94502f' },
    { t: 'relief', mass: 1, edge: 1, y: 0.6, w: 1.4, h: 2.2, d: 0.36, color: '7e3e26' },
    { t: 'relief', mass: 1, edge: 1, y: 3.2, w: 3, h: 0.5, d: 0.45, color: '7a5a48' },
    { t: 'relief', mass: 1, edge: 2, y: 0.5, w: 2.3, h: 2.7, d: 0.3, color: '94502f' },
    { t: 'relief', mass: 1, edge: 2, y: 0.6, w: 1.4, h: 2.2, d: 0.36, color: '7e3e26' },
    { t: 'relief', mass: 1, edge: 2, y: 3.2, w: 3, h: 0.5, d: 0.45, color: '7a5a48' },
    { t: 'relief', mass: 1, edge: 3, y: 0.5, w: 2.3, h: 2.7, d: 0.3, color: '94502f' },
    { t: 'relief', mass: 1, edge: 3, y: 0.6, w: 1.4, h: 2.2, d: 0.36, color: '7e3e26' },
    { t: 'relief', mass: 1, edge: 3, y: 3.2, w: 3, h: 0.5, d: 0.45, color: '7a5a48' },
    {
      t: 'boxes',
      slot: 'base',
      at: [[3.9,0,3.2,1,1.1,1.6,-10],[4.2,0,0.8,0.9,0.8,1.4,12],[3.7,0,-2.4,1.1,0.9,1.2,-4],[1,0,4.6,1.8,0.8,0.8,-8],[-2.6,0,4.8,1.2,1,0.9,6]]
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
