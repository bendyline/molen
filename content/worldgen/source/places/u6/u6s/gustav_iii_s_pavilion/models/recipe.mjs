// Gustav III's Pavilion: Gustav III's Pavilion at Haga, Stockholm: a yellow plastered neoclassical villa with white trim, a three-storey middle block between long low galleries of tall arched windows, flat roofs edged with railings and white pedestals, and columned end fronts of glass.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gustav_iii_s_pavilion',
  title: 'Gustav III\'s Pavilion',
  anchor: [18.0390896,59.3626202],
  heading: -79.114,
  description: 'Gustav III\'s Pavilion at Haga, Stockholm: a yellow plastered neoclassical villa with white trim, a three-storey middle block between long low galleries of tall arched windows, flat roofs edged with railings and white pedestals, and columned end fronts of glass.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'cfa95f', trim: 'e2ded0', roof: '6d7276', base: '9b9a92', glass: '3a4650', door: 'd8d4c6' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [1.4,0.3999999999999999,15.399999999999999,14.8,0] },
      h: 12.4,
      floors: [4.6,4.6,3.2],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.5,
        h: 0.7,
        lights: [2,4],
        surround: 'lintel',
        trim: 'e2ded0',
        rows: { "0": { sillAt: 0.08, surround: 'pediment' }, "2": { w: 1.2, h: 0.5, lights: [2,2] } }
      },
      base: { h: 0.6, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [-16.099999999999998,2.6,19.599999999999998,9.8,0] },
      h: 5.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.1,
        w: 1.7,
        h: 0.76,
        sillAt: 0.1,
        lights: [3,5],
        frame: 'eeeae0',
        surround: 'arch',
        trim: 'e2ded0'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.6, out: 0.12, color: '9b9a92' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [17.7,2.6,17.200000000000003,9.8,0] },
      h: 5.8,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.1,
        w: 1.7,
        h: 0.76,
        sillAt: 0.1,
        lights: [3,5],
        frame: 'eeeae0',
        surround: 'arch',
        trim: 'e2ded0'
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.6, out: 0.12, color: '9b9a92' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'balustrade', near: 1, mass: 0, edges: 'all', y: 12.7, d: -0.2, color: 'e2ded0' },
    { t: 'balustrade', near: 1, mass: 1, edges: [0,2], y: 6.1, d: -0.2, color: 'e2ded0' },
    { t: 'balustrade', near: 1, mass: 2, edges: [0,2], y: 6.1, d: -0.2, color: 'e2ded0' },
    { t: 'balustrade', near: 1, mass: 1, edges: [3], y: 6.1, d: -0.2, color: 'e2ded0' },
    { t: 'balustrade', near: 1, mass: 2, edges: [1], y: 6.1, d: -0.2, color: 'e2ded0' },
    { t: 'box', at: [-6,12.6,7.4], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-6,12.6,-6.6], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-2.3,12.6,7.4], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-2.3,12.6,-6.6], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [5.1,12.6,7.4], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [5.1,12.6,-6.6], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [8.8,12.6,7.4], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [8.8,12.6,-6.6], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-25.4,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-25.4,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-20,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-20,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-14,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-14,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-8,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [-8,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [11,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [11,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [17,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [17,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [23,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [23,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [25.8,6,7], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'box', at: [25.8,6,-1.8], size: [0.9,1.1,0.9], color: 'e2ded0', near: 1 },
    { t: 'relief', mass: 1, edge: 3, w: 9.2, h: 5.2, y: 0.5, d: 0.1, color: 'e2ded0' },
    { t: 'window', mass: 1, edge: 3, y: 0.7, w: 2.6, h: 4.5, head: 'round', surround: 'arch', lights: [4,6] },
    { t: 'window', mass: 1, edge: 3, x: 1.9000000000000004, y: 0.7, w: 1.3, h: 3.6, head: 'flat', lights: [2,5] },
    { t: 'window', mass: 1, edge: 3, x: 7.9, y: 0.7, w: 1.3, h: 3.6, head: 'flat', lights: [2,5] },
    { t: 'relief', mass: 2, edge: 1, w: 9.2, h: 5.2, y: 0.5, d: 0.1, color: 'e2ded0' },
    { t: 'window', mass: 2, edge: 1, y: 0.7, w: 2.6, h: 4.5, head: 'round', surround: 'arch', lights: [4,6] },
    { t: 'window', mass: 2, edge: 1, x: 1.9000000000000004, y: 0.7, w: 1.3, h: 3.6, head: 'flat', lights: [2,5] },
    { t: 'window', mass: 2, edge: 1, x: 7.9, y: 0.7, w: 1.3, h: 3.6, head: 'flat', lights: [2,5] },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,-1],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,-1],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,0.3999999999999999],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,0.3999999999999999],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,4.800000000000001],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,4.800000000000001],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,6.2],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-26.5,6.2],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    { t: 'box', at: [-26.5,5.1,2.6], size: [1,0.7,9.4], color: 'e2ded0' },
    { t: 'box', at: [-26.8,0,2.6], size: [1.6,0.25,9.4], color: 'a8a498' },
    {
      t: 'turned',
      near: 1,
      at: [26.9,-1],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,-1],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,0.3999999999999999],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,0.3999999999999999],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,4.800000000000001],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,4.800000000000001],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,6.2],
      color: 'c8b08c',
      layers: [[0.5,0.3375],[0.743,0.29700000000000004],[0.77,0.27],[4.56,0.2295]]
    },
    {
      t: 'turned',
      near: 1,
      at: [26.9,6.2],
      color: 'e2ded0',
      layers: [[4.56,0.2295],[4.938,0.36450000000000005],[5.1,0.3915]]
    },
    { t: 'box', at: [26.9,5.1,2.6], size: [1,0.7,9.4], color: 'e2ded0' },
    { t: 'box', at: [27.2,0,2.6], size: [1.6,0.25,9.4], color: 'a8a498' },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3.2, lights: [2,4], steps: 2 },
    { t: 'chimneys', at: [[-3,0,14.6,1,0.8],[5.8,0,14.6,1,0.8]], color: 'cfa95f' }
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
