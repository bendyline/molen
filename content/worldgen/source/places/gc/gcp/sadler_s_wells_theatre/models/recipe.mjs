// Sadler's Wells Theatre: The dance theatre on Rosebery Avenue in its building of 1998: a glazed foyer four storeys high between brick piers at the south corner, a long brick wing along the avenue, and the fly tower behind. Built on the mapped outline.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sadler_s_wells_theatre',
  title: 'Sadler\'s Wells Theatre',
  anchor: [-0.1061676,51.5294734],
  heading: 16.699,
  description: 'The dance theatre on Rosebery Avenue in its building of 1998: a glazed foyer four storeys high between brick piers at the south corner, a long brick wing along the avenue, and the fly tower behind. Built on the mapped outline.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.14,52.56],[4.89,35.59],[14.49,1.68],[20.94,-9.17],[12.68,-14.07],[14.51,-18.3],[6.5,-21.71],[-0.19,-23.98],[12.53,-50.09],[10.56,-50.86],[9.99,-49.53],[7.39,-49.14],[7.27,-52.78],[-4.03,-52.3],[-3.28,-42.05],[-20.99,-41.59],[-20.14,-5.19],[-18.44,-5.32],[-10.24,-0.6],[-20.74,18.06],[-21.18,28.86]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '8d5746',
    wall2: 'a9aeae',
    trim: '6d7072',
    roof: '8b8f90',
    roof2: '9ba1a3',
    base: '6a5a50',
    glass: '5f7f8a',
    door: 'd4304a'
  },
  mat: {
    wall: 'brick',
    wall2: 'metal_painted',
    trim: 'metal_painted',
    roof: 'membrane',
    roof2: 'metal_standing_seam',
    base: 'brick'
  },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: 4,
      face: { bay: 4.6, w: 1.5, h: 0.46, lights: [1,2], surround: 'none' },
      faces: { "0": 'blank', "20": { bay: 5, w: 1.5, h: 0.46, lights: [1,2], surround: 'none' } },
      base: { h: 0.8, out: 0.08 },
      cornice: 'band',
      corniceColor: '8a5a47',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-20.2,19],[12.6,9.2],[14.3,1.6],[19,-8.6],[9,-14.6],[-19.6,-8],[-10.6,-0.6]] },
      h: 18.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a5a47',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-20.4,-9],[2,-9],[2,-28.6],[-20.6,-28.6]] },
      h: 27.5,
      floors: 1,
      slot: 'wall2',
      color: 'b1b5b3',
      face: 'blank',
      pilasters: { bay: 2.8, w: 0.18, d: 0.12, color: '9da2a1', caps: false },
      cornice: 'band',
      corniceColor: '8d9292',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { ring: [[-3.1,49.72],[4.3,37.02],[-1,34],[-8.4,46.6]] },
      y: 4.1,
      h: 11.6,
      floors: 4,
      slot: 'wall2',
      color: '8f9799',
      face: { style: 'curtain', h: 0.93, mullion: 1.7, glass: '6f93a0', frame: 'b9bfc0' },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-4.75,52.8],[-2.75,49.4],[-7.4,46.7],[-8.2,47.9]] },
      h: 16,
      floors: 4,
      face: { bay: 9, n: 1, w: 1.3, h: 0.42, lights: [1,1], surround: 'none' },
      base: { h: 0.8, out: 0.06 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[4.2,37.7],[5.3,35.7],[6.5,31.4],[-1.8,29.2],[-2.6,33.8]] },
      h: 16,
      floors: 4,
      face: { bay: 9, n: 1, w: 1.2, h: 0.42, lights: [1,1], surround: 'none' },
      base: { h: 0.8, out: 0.06 },
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-15,27],[2.6,21],[-1,33],[-9.5,40]] },
      y: 13.4,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      color: '9ba1a3',
      face: { style: 'ribbon', h: 0.3 },
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-5.9,53.6],[6.4,32.8],[-1.2,28.3],[-13.4,49]] },
      y: 16.4,
      h: 0.35,
      slot: 'roof2',
      color: 'a7adae'
    },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '9aa0a2',
      lines: [
        [[-2.95,5.2,49.95],[4.5,5.2,37.2],0.07],
        [[-2.95,7.5,49.95],[4.5,7.5,37.2],0.07],
        [[-2.95,9.8,49.95],[4.5,9.8,37.2],0.07],
        [[-2.95,12.1,49.95],[4.5,12.1,37.2],0.07],
        [[-2.95,14.399999999999999,49.95],[4.5,14.399999999999999,37.2],0.07]
      ]
    },
    { t: 'canopy', edge: 0, x: 10, w: 17.4, depth: 2.6, y: 3.7, thick: 0.3, color: '4f5355' },
    { t: 'canopy', edge: 1, x: 9, w: 17, depth: 2.2, y: 3.7, thick: 0.3, color: '4f5355' },
    { t: 'relief', edge: 0, x: 5.6, w: 9, y: 0.5, h: 2.9, d: 0.1, slot: 'glass', color: '7fa0aa' },
    {
      t: 'portal',
      edge: 0,
      x: 14,
      w: 5,
      h: 3.5,
      d: 1.4,
      slot: 'door',
      color: 'e0344e',
      doorW: 2.6,
      doorH: 2.8,
      doorColor: '8b8f90'
    },
    { near: 1, t: 'relief', edge: 1, x: 8.9, w: 1.3, y: 5, h: 6.4, d: 0.25, slot: 'trim', color: 'c23a48' },
    { near: 1, t: 'relief', edge: 1, x: 16.4, w: 1.3, y: 5, h: 6.4, d: 0.25, slot: 'trim', color: 'dfdcd4' },
    { near: 1, t: 'relief', edge: 1, x: 23.9, w: 1.3, y: 5, h: 6.4, d: 0.25, slot: 'trim', color: '3f5a7c' }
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
