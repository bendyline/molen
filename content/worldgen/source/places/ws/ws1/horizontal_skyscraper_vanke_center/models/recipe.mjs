// Horizontal Skyscraper: The Vanke Center at Dameisha, a low office building laid out like a branching skyscraper on its side, four storeys deep and carried clear of the garden on a few white concrete cores.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'horizontal_skyscraper_vanke_center',
  title: 'Horizontal Skyscraper',
  anchor: [114.29974428,22.60086534],
  heading: -47,
  description: 'The Vanke Center at Dameisha, a low office building laid out like a branching skyscraper on its side, four storeys deep and carried clear of the garden on a few white concrete cores.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-182.57,9.57],[-128.51,-8.05],[-128.97,88.87],[-107.12,88.85],[-106.96,61.94],[-42.14,93.46],[-33.1,74.47],[-106.74,38.75],[-107.41,-14.92],[-89.84,-20.74],[-75.1,26.2],[-55.98,20.42],[-70.15,-25.9],[9.56,-30.14],[26.3,-23.51],[14.01,10.2],[25.75,14.7],[38.04,-19],[42.27,-17.29],[43.83,77.74],[63.92,77.46],[62.63,-2.74],[62.87,-9.36],[110.38,9.27],[195.79,4.25],[194.39,-17.06],[123.55,-43.71],[119.46,-32.74],[166.43,-15.1],[113.85,-11.67],[13.79,-50.67],[-82.12,-46.41],[-189.45,-11.15]]
    }
  ],
  parts: [],
  ground: {
    x: -193.4,
    z: -54.7,
    step: 17,
    nx: 25,
    h: [5.9,5,4.2,4.2,4.3,3.6,2.6,2.2,0.3,-0.3,-0.2,1.9,3.3,4.4,4.5,3.5,3.4,3.3,2.6,2.5,1.7,1.4,1.4,1.4,1.8,5,3.6,2.9,2.8,2.9,2.4,1.3,0.7,-0.5,-0.7,0.3,2,2.4,2.9,2.7,2.4,2.5,2.7,2.4,1.7,1.4,1.4,1.4,1.5,1.8,4.3,3.1,2.2,1.5,1.2,0.7,0.6,0.1,-1.1,-1.3,0.3,1.9,1.6,1,0.3,0.4,1.2,2,1.7,1.4,1.4,1.4,1.8,2.4,2.2,3.4,2.6,1.9,1.2,0.5,0.5,0.5,0.4,-1,-0.7,0.7,0.6,0,-0.6,-2,-1.6,-0.8,-0.1,0.7,0.9,1.4,1.4,2.2,2.5,2.5,3.1,3.2,2.5,1.9,1.1,0.5,0.5,0.5,0.3,-0.2,0.5,-0.6,-1.7,-2.4,-3.1,-3.5,-2.7,-1.8,-1.3,-0.6,0.4,0.9,2.3,2.5,2.5,3.3,3.4,3.5,3.4,1.9,1.1,0.5,0.5,0.5,0.5,-0.1,-1.4,-2.5,-3.2,-3.6,-3.6,-3,-2.5,-2.5,-1.6,-0.4,0.9,1.8,2.3,2.3,3.2,4.2,4.8,3.9,2.1,1.4,0.7,0.5,0.5,0.8,0.2,-1.4,-2.2,-2.6,-2.7,-2.7,-2.1,-1.7,-1.8,-1.3,-0.4,0.5,1.1,1.5,1.5,4.3,5.5,5.4,3.9,2,0.7,0.1,0,1.1,1.5,0.9,-0.1,-1.2,-1.2,-1.3,-1.3,-0.6,-0.8,-0.7,-0.6,-1.1,-0.8,0.5,0.6,1,5.8,6.6,5.9,3.1,1.2,0.3,-0.5,0.2,1.4,2.2,1.5,0.8,0.1,0.1,-0.4,-0.6,-0.6,-0.6,-0.6,-1.2,-1.8,-1.8,-1,-0.2,1.2,7.9,8,6.8,3.7,1.4,0.7,0.4,0.9,1.5,2.4,2.2,1.3,0.6,0.3,-0.5,-0.4,-0.4,-0.6,-0.6,-1.5,-2.6,-2.5,-1.5,-0.1,1.1]
  }
};

const design = {
  front: 32,
  tone: { wall: '5b5f62', wall2: 'e3e4e0', trim: '74797b', roof: '9a9d96', base: 'c9c8c2', glass: '3a464c', door: '39444a' },
  mat: { wall: 'metal_painted', wall2: 'concrete_plain', roof: 'gravel', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      y: 9.1,
      h: 13.9,
      floors: 4,
      face: { ribbon: true, h: 0.56, mullion: 4.2, glass: '33393c' },
      faces: {
        "2": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "5": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "10": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "15": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "19": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "24": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "26": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' },
        "32": { ribbon: true, h: 0.7, mullion: 2, glass: '5f7d80', trim: 'dfe5e0' }
      },
      courses: true,
      courseColor: '7d8284',
      pilasters: { bay: 4.2, w: 0.16, d: 0.34, caps: false, under: 0, color: '4d5153' },
      cornice: 'band',
      corniceColor: '6a6e70',
      roof: { type: 'flat', parapet: 0.7, coping: '83888a' }
    },
    {
      of: { rect: [-172,-2,11,9,-18] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-118,-14,10,10,-2] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-118,76,10,10,0] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-52,79,10,9,26] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-68,8,8,10,-17] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [-30,-38,12,9,3] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [36,-30,9,9,20] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    { of: { rect: [22,8,7,6,20] }, h: 9.3, floors: 1, slot: 'wall2', face: 'blank', base: false, roof: { type: 'none' } },
    {
      of: { rect: [53,14,10,9,0] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [54,68,10,9,0] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [92,-7,11,9,21] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [176,-6,12,9,-3] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { rect: [132,-34,9,7,20] },
      h: 9.3,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'prism', of: 'plan', y: 8.75, h: 0.32, color: 'd8d6cc', slot: 'wall2' },
    { t: 'box', at: [-160,23.1,-8], size: [12,1.6,5], slot: 'trim', color: '8a8e8c', deg: 0 },
    { t: 'box', at: [-90,23.1,-30], size: [12,1.6,5], slot: 'trim', color: '8a8e8c', deg: 0 },
    { t: 'box', at: [-20,23.1,-39], size: [12,1.6,5], slot: 'trim', color: '8a8e8c', deg: 0 },
    { t: 'box', at: [70,23.1,-22], size: [12,1.6,5], slot: 'trim', color: '8a8e8c', deg: 0 },
    { t: 'box', at: [150,23.1,2], size: [12,1.6,5], slot: 'trim', color: '8a8e8c', deg: 0 }
  ],
  bury: 1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
