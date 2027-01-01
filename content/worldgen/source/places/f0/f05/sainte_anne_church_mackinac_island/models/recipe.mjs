// Sainte Anne Church (Mackinac Island): Sainte Anne’s Church on Mackinac Island: a white timber Gothic church on a raised white basement with stairs and railings, a central front tower with clock, belfry, corner pinnacles and a slender dark spire, two smaller turrets and tall pointed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sainte_anne_church_mackinac_island',
  title: 'Sainte Anne Church (Mackinac Island)',
  anchor: [-84.61138889,45.8503127],
  heading: 16.50436138,
  description: 'Sainte Anne’s Church on Mackinac Island: a white timber Gothic church on a raised white basement with stairs and railings, a central front tower with clock, belfry, corner pinnacles and a slender dark spire, two smaller turrets and tall pointed windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'eeede9', trim: 'fafaf6', roof: '3a3e46', base: 'dddcd6', glass: '2e3844', door: '2c5a3c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'wood_painted_lap', base: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-4.6,0.2,17.4,27,0] },
      h: 2.4,
      floors: 1,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.2,1.3,18,18.4,0] },
      y: 2.4,
      h: 9,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.2, h: 0.68, sillAt: 0.14, surround: 'hood', frame: 'ffffff', trim: 'ffffff' },
      faces: {
        "3": { style: 'lancet', bay: 6, w: 1.2, h: 0.68, sillAt: 0.14, surround: 'hood', frame: 'ffffff', trim: 'ffffff' }
      },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: 'eeede9' }
    },
    {
      of: { apse: [8.6,1.3,5,0,7,0.5] },
      y: 2.4,
      h: 8,
      floors: 1,
      face: { style: 'lancet', bay: 2.6, w: 0.9, h: 0.68, sillAt: 0.14, surround: 'hood', frame: 'ffffff', trim: 'ffffff' },
      base: false,
      roof: { type: 'spire', rise: 4.2 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-9.6,1.3],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[2.4,4.384062043356595],[18,4.31335136523794]]
    },
    {
      t: 'turned',
      at: [-9.6,1.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[18,4.879036790187178],[18.6,4.879036790187178]]
    },
    {
      t: 'turned',
      at: [-9.6,1.3],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[18.6,3.818376618407357],[24,3.747665940288702]]
    },
    {
      t: 'turned',
      at: [-9.6,1.3],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[24,4.242640687119286],[24.5,4.242640687119286]]
    },
    {
      t: 'turned',
      at: [-9.6,1.3],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '3a3e46',
      layers: [[24.5,2.75],[26,1.9],[34,0.08]]
    },
    { t: 'finial', at: [-9.6,33.9,1.3], h: 2, kind: 'cross' },
    {
      t: 'turned',
      at: [-12.149999999999999,-1.2499999999999998],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[24.5,0.6363961030678928],[25.6,0.6363961030678928]],
      near: 1
    },
    {
      t: 'turned',
      at: [-12.149999999999999,-1.2499999999999998],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[25.6,0.7778174593052024],[28,0.05656854249492381]],
      near: 1
    },
    {
      t: 'turned',
      at: [-7.05,-1.2499999999999998],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[24.5,0.6363961030678928],[25.6,0.6363961030678928]],
      near: 1
    },
    {
      t: 'turned',
      at: [-7.05,-1.2499999999999998],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[25.6,0.7778174593052024],[28,0.05656854249492381]],
      near: 1
    },
    {
      t: 'turned',
      at: [-12.149999999999999,3.8499999999999996],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[24.5,0.6363961030678928],[25.6,0.6363961030678928]],
      near: 1
    },
    {
      t: 'turned',
      at: [-12.149999999999999,3.8499999999999996],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[25.6,0.7778174593052024],[28,0.05656854249492381]],
      near: 1
    },
    {
      t: 'turned',
      at: [-7.05,3.8499999999999996],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[24.5,0.6363961030678928],[25.6,0.6363961030678928]],
      near: 1
    },
    {
      t: 'turned',
      at: [-7.05,3.8499999999999996],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[25.6,0.7778174593052024],[28,0.05656854249492381]],
      near: 1
    },
    {
      t: 'box',
      at: [-10.219999999999999,19.8,-1.4200000000000002],
      size: [0.9,3.2,0.08],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-8.98,19.8,-1.4200000000000002],
      size: [0.9,3.2,0.08],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-12.32,19.8,0.68], size: [0.08,3.2,0.9], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-12.32,19.8,1.92], size: [0.08,3.2,0.9], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-6.879999999999999,19.8,0.68],
      size: [0.08,3.2,0.9],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-6.879999999999999,19.8,1.92],
      size: [0.08,3.2,0.9],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.219999999999999,19.8,4.0200000000000005],
      size: [0.9,3.2,0.08],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-8.98,19.8,4.0200000000000005],
      size: [0.9,3.2,0.08],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.219999999999999,11.2,-1.8],
      size: [0.7,3.8,0.08],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-8.98,11.2,-1.8], size: [0.7,3.8,0.08], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-12.7,11.2,0.68], size: [0.08,3.8,0.7], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-12.7,11.2,1.92], size: [0.08,3.8,0.7], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-6.5,11.2,0.68], size: [0.08,3.8,0.7], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    { t: 'box', at: [-6.5,11.2,1.92], size: [0.08,3.8,0.7], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-10.219999999999999,11.2,4.4],
      size: [0.7,3.8,0.08],
      color: '2e3844',
      slot: 'glass',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-8.98,11.2,4.4], size: [0.7,3.8,0.08], color: '2e3844', slot: 'glass', deg: 0, near: 1 },
    { t: 'turned', at: [-9.6,1.3], n: 8, deg: 22.5, slot: 'wall', color: 'eeede9', layers: [[0,0.01],[0.01,0.01]] },
    {
      t: 'rods',
      near: 1,
      color: '2a2a2e',
      lines: [
        [[-12.76,16.4,0.4],[-12.76,16.4,2.2],0.05],
        [[-12.76,15.5,1.3],[-12.76,17.3,1.3],0.05],
        [[-12.75,16.4,2.3],[-12.75,16.9,2.1660254037844386],0.08],
        [[-12.75,16.9,2.1660254037844386],[-12.75,17.266025403784436,1.8000000000000003],0.08],
        [[-12.75,17.266025403784436,1.8000000000000003],[-12.75,17.4,1.3],0.08],
        [[-12.75,17.4,1.3],[-12.75,17.266025403784436,0.8000000000000003],0.08],
        [[-12.75,17.266025403784436,0.8000000000000003],[-12.75,16.9,0.43397459621556134],0.08],
        [[-12.75,16.9,0.43397459621556134],[-12.75,16.4,0.30000000000000004],0.08],
        [[-12.75,16.4,0.30000000000000004],[-12.75,15.899999999999999,0.4339745962155612],0.08],
        [[-12.75,15.899999999999999,0.4339745962155612],[-12.75,15.53397459621556,0.7999999999999996],0.08],
        [[-12.75,15.53397459621556,0.7999999999999996],[-12.75,15.399999999999999,1.2999999999999998],0.08],
        [[-12.75,15.399999999999999,1.2999999999999998],[-12.75,15.53397459621556,1.8000000000000003],0.08],
        [[-12.75,15.53397459621556,1.8000000000000003],[-12.75,15.899999999999999,2.166025403784438],0.08],
        [[-12.75,15.899999999999999,2.166025403784438],[-12.75,16.4,2.3],0.08]
      ]
    },
    { t: 'box', at: [-12.719999999999999,2.4,1.3], size: [0.1,3.6,2.4], color: '2c5a3c', slot: 'door', deg: 0 },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2e3844',
      faces: [[[-12.73,6,0.10000000000000009],[-12.73,6,2.5],[-12.73,7.6,1.3]]]
    },
    {
      t: 'rods',
      near: 1,
      color: 'fafaf6',
      lines: [
        [[-12.8,5.8,-0.7],[-12.8,9,1.3],0.22],
        [[-12.8,9,1.3],[-12.8,5.8,3.3],0.22],
        [[-12.8,2.4,-0.3999999999999999],[-12.8,6,-0.3999999999999999],0.22],
        [[-12.8,2.4,3],[-12.8,6,3],0.22]
      ]
    },
    {
      t: 'turned',
      at: [-9,-7.6],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[2.4,1.1313708498984762],[15,1.0606601717798214]]
    },
    {
      t: 'turned',
      at: [-9,-7.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[15,1.4142135623730951],[15.4,1.4142135623730951]]
    },
    {
      t: 'turned',
      at: [-9,-7.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[15.4,1.0606601717798214],[19,0.07071067811865477]]
    },
    { t: 'finial', near: 1, at: [-9,18.9,-7.6], h: 1, kind: 'cross' },
    {
      t: 'turned',
      at: [-9,10.2],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: 'eeede9',
      layers: [[2.4,1.1313708498984762],[15,1.0606601717798214]]
    },
    {
      t: 'turned',
      at: [-9,10.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[15,1.4142135623730951],[15.4,1.4142135623730951]]
    },
    {
      t: 'turned',
      at: [-9,10.2],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'eeede9',
      layers: [[15.4,1.0606601717798214],[19,0.07071067811865477]]
    },
    { t: 'finial', near: 1, at: [-9,18.9,10.2], h: 1, kind: 'cross' },
    { t: 'box', at: [-15.9,0,1.3], size: [0.27,0.24,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-15.63,0,1.3], size: [0.27,0.48,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-15.36,0,1.3], size: [0.27,0.72,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-15.09,0,1.3], size: [0.27,0.96,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-14.82,0,1.3], size: [0.27,1.2,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-14.55,0,1.3], size: [0.27,1.44,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-14.280000000000001,0,1.3], size: [0.27,1.68,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-14.01,0,1.3], size: [0.27,1.92,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-13.74,0,1.3], size: [0.27,2.16,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-13.47,0,1.3], size: [0.27,2.4,3.6], color: 'c9c6be', slot: 'base', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-13.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-12.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-11.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-10.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-9.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-8.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-7.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-6.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-5.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,-4.1], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-13.1,2.4,-3.0999999999999996],
      size: [0.14,1.1,0.14],
      color: 'eeede9',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-13.1,2.4,-2.0999999999999996],
      size: [0.14,1.1,0.14],
      color: 'eeede9',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-13.1,2.4,-1.0999999999999996],
      size: [0.14,1.1,0.14],
      color: 'eeede9',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-13.1,2.4,3.9000000000000004],
      size: [0.14,1.1,0.14],
      color: 'eeede9',
      slot: 'trim',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-13.1,2.4,4.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,5.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,6.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,7.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,8.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,9.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,10.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,11.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,2.4,12.9], size: [0.14,1.1,0.14], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,3.4,-7.3], size: [0.18,0.16,12.2], color: 'eeede9', slot: 'trim', deg: 0, near: 1 },
    { t: 'box', at: [-13.1,3.4,8.6], size: [0.18,0.16,10], color: 'eeede9', slot: 'trim', deg: 0, near: 1 }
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
