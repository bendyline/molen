// Vorontsov Palace (Odesa): Vorontsov Palace in Odesa: a cream two storey classical palace with a balustraded flat roof, a white columned gallery wrapping its eastern end, and the white semicircular colonnade on the cliff beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vorontsov_palace_odesa',
  title: 'Vorontsov Palace (Odesa)',
  anchor: [30.7388135,46.4901583],
  heading: 99,
  description: 'Vorontsov Palace in Odesa: a cream two storey classical palace with a balustraded flat roof, a white columned gallery wrapping its eastern end, and the white semicircular colonnade on the cliff beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -66.6,
    z: -20.6,
    step: 6,
    nx: 18,
    h: [-10.3,-8.7,-7.1,-5.7,-4.4,-3.5,-2.9,-2.4,-2,-1.6,-1.4,-1.3,-1.2,-1,-0.7,-0.3,0.1,0.5,-10.1,-8.3,-6.6,-5.1,-4,-3,-2.5,-1.9,-1.5,-1,-0.8,-0.7,-0.6,-0.6,-0.4,-0.2,0.1,0.5,-9.9,-8,-6.1,-4.6,-3.6,-2.6,-2.1,-1.6,-1.1,-0.6,-0.3,-0.2,-0.2,-0.1,0,-0.1,-0.1,0.2,-9.3,-7.4,-5.8,-4.3,-3.3,-2.3,-1.7,-1.2,-0.7,-0.2,0,0,0,-0.2,-0.5,-0.6,-0.6,-0.3,-8.7,-6.8,-5.4,-4,-3,-2,-1.4,-0.9,-0.4,-0.2,0,0,0,-0.4,-0.9,-1,-1.1,-0.9,-8.4,-6.6,-5.2,-3.8,-2.7,-1.7,-1,-0.5,-0.1,0,0,-0.1,-0.2,-0.7,-1.3,-1.5,-1.5,-1.5,-8.3,-6.5,-5,-3.5,-2.4,-1.5,-0.7,-0.3,0,0,0,-0.3,-0.6,-1.1,-1.6,-1.9,-1.9,-2,-8.3,-6.3,-4.8,-3.6,-2.5,-1.3,-0.3,-0.1,0,0,0,-0.5,-1.1,-1.7,-2.3,-2.7,-2.8,-3,-8.4,-6.2,-4.7,-3.7,-2.6,-1.3,-0.1,-0.2,-0.3,-0.5,-0.8,-1.3,-1.9,-2.5,-3.1,-3.6,-3.8,-3.9,-8.6,-6.5,-4.9,-3.9,-2.8,-1.7,-0.7,-0.7,-0.8,-1.1,-1.5,-2.1,-2.7,-3.3,-4,-4.6,-4.7,-4.8,-8.7,-7,-5.5,-4.3,-3,-2.1,-1.3,-1.2,-1.2,-1.5,-2,-2.6,-3.4,-4.2,-4.8,-5.4,-5.6,-5.7,-8.6,-7.3,-6,-4.8,-3.6,-2.7,-1.8,-1.6,-1.6,-1.9,-2.4,-3,-4,-5,-5.6,-6.1,-6.3,-6.3,-8.8,-7.5,-6.2,-5.2,-4.2,-3.3,-2.4,-2,-2.1,-2.4,-3,-3.7,-4.5,-5.4,-5.9,-6.5,-6.7,-6.8]
  }
};

const design = {
  front: 0,
  tone: { wall: 'dccb94', trim: 'eceae0', base: 'bdb6a2', roof: '8a8a86' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-12.7,15],[-12.9,5.8],[-15.8,5.9],[-19.8,2.6],[-20,-2.4],[-15.9,-5.5],[-13,-5.6],[-13.2,-14.5],[-3.4,-14.6],[-3.4,-15.6],[10.7,-16],[10.7,-14.8],[20.3,-15],[20.7,9.9],[-4.7,10.2],[-4.6,14.7]]
      },
      h: 10.6,
      floors: 2,
      face: {
        style: 'palazzo',
        bay: 3.6,
        w: 1.4,
        h: 0.62,
        surround: 'hood',
        trim: 'eceae0',
        frame: 'e8e6de',
        rows: { "0": { head: 'round' }, "1": { h: 0.6, surround: 'pediment' } }
      },
      courses: [1],
      cornice: 'classical',
      base: { h: 0.6 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [5.3,-2,10,6.4,0] },
      y: 0.02,
      h: 13.4,
      floors: 3,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', pitch: 16 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 11.3, h: 1.1 },
    { t: 'column', at: [29,-14], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [29,-9.3], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [29,-4.2], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [28.9,0.8], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [28.8,5.6], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [28.8,10.5], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [27.6,13.9], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [24.3,15.3], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [21,15.2], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [17.5,15.3], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [16,20.5], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [13.3,20.5], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [10.2,20.6], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [7.9,20.6], y: 0, h: 5, r: 0.36, order: 'ionic', color: 'eceae0', slot: 'trim' },
    {
      t: 'prism',
      of: { ring: [[20.4,-15.2],[29.8,-15.1],[30.2,11.1],[28.7,14.7],[25.2,16.1],[16.5,16.3],[16.5,10.1],[20.6,10]] },
      y: 5,
      h: 1.2,
      slot: 'trim',
      color: 'eceae0'
    },
    { t: 'prism', of: { rect: [11.6,18.5,10.4,6.4,0] }, y: 5.03, h: 1.14, slot: 'trim', color: 'eceae0' },
    { t: 'balustrade', mass: 0, edges: [12], y: 6.2, h: 0.9 },
    { t: 'column', at: [-20.4,-2.6], y: 0, h: 10, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-20.3,2.8], y: 0, h: 10, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-16.2,6.3], y: 0, h: 10, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-16.3,-5.9], y: 0, h: 10, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-13.3,15.4], y: 0, h: 10, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-4.3,15.3], y: 0, h: 10, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-59,21], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-60.3,23.6], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-61.2,26.3], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-61.8,29], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-61.6,32], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-60.8,35], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-59.6,37.8], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-57.8,40.2], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-56,42], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-55.6,20.5], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-57,26], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-57.6,31], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-56.6,36], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    { t: 'column', at: [-54,40.6], y: 0.5, h: 8, r: 0.42, order: 'ionic', color: 'eceae0', slot: 'trim' },
    {
      t: 'prism',
      of: {
        ring: [[-59.4,19.3],[-61,22],[-62.3,26],[-62.6,30.6],[-61.6,36],[-59,40.8],[-55.8,43.7],[-51.7,38],[-54.8,33.9],[-55.6,29],[-54.3,25.3],[-52,22.7],[-56.4,17.1]]
      },
      y: 0,
      h: 0.55,
      slot: 'base',
      color: 'bdb6a2'
    },
    {
      t: 'prism',
      of: {
        ring: [[-59.4,19.3],[-61,22],[-62.3,26],[-62.6,30.6],[-61.6,36],[-59,40.8],[-55.8,43.7],[-51.7,38],[-54.8,33.9],[-55.6,29],[-54.3,25.3],[-52,22.7],[-56.4,17.1]]
      },
      y: 8.4,
      h: 1.7,
      slot: 'trim',
      color: 'eceae0'
    },
    { t: 'statue', kind: 'lion', pose: 'stand', at: [-23.3,23.1], h: 1.6, pedestal: [1.6,1.6], deg: 90, color: 'd8d4c8' }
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
