// Star Ferry Pier, Central: The Central Star Ferry pier: a two-deck waterfront building of cream columns under green roofs, with a gabled entrance front, a great arched window and a clock tower crowned by a small dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'star_ferry_pier_central',
  title: 'Star Ferry Pier, Central',
  anchor: [114.1612039,22.2870742],
  heading: -68.062,
  description: 'The Central Star Ferry pier: a two-deck waterfront building of cream columns under green roofs, with a gabled entrance front, a great arched window and a clock tower crowned by a small dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e6e0c6', trim: 'f0ecd8', roof: '4f8070', base: '7d8078', glass: '33474a', door: '3a5248' },
  mat: { wall: 'stucco', roof: 'metal_painted', trim: 'stucco' },
  masses: [
    {
      of: { rect: [4,0,68,22,0] },
      h: 10.5,
      floors: [5.4,5.1],
      face: { style: 'modern', bay: 3.8, w: 2.9, h: 0.62 },
      base: { h: 0.8, out: 2.2 },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '4f8070',
      roof: { type: 'hip', pitch: 20, color: '4f8070', over: 0.9 }
    },
    {
      of: { rect: [-34,0,10,23.6,0] },
      h: 13,
      floors: [5.4,7.6],
      face: { style: 'arched', bay: 4.8, w: 1.8, h: 0.55, surround: 'arch', trim: 'f4f0dc', frame: '4f8070' },
      faces: {  },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-33.6,0,5.6,5.6,0] },
      y: 13,
      h: 7.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'dome', rise: 2.6, color: '8aa89a', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'column', at: [-26,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-26,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-26,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-26,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-22.2,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-22.2,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-22.2,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-22.2,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-18.4,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-18.4,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-18.4,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-18.4,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-14.600000000000001,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-14.600000000000001,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-14.600000000000001,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-14.600000000000001,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-10.8,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-10.8,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-10.8,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-10.8,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-7,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-7,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-7,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-7,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-3.200000000000003,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-3.200000000000003,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-3.200000000000003,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [-3.200000000000003,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [0.5999999999999979,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [0.5999999999999979,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [0.5999999999999979,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [0.5999999999999979,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [4.399999999999999,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [4.399999999999999,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [4.399999999999999,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [4.399999999999999,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [8.199999999999996,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [8.199999999999996,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [8.199999999999996,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [8.199999999999996,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [12,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [12,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [12,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [12,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [15.799999999999997,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [15.799999999999997,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [15.799999999999997,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [15.799999999999997,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [19.599999999999994,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [19.599999999999994,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [19.599999999999994,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [19.599999999999994,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [23.4,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [23.4,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [23.4,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [23.4,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [27.199999999999996,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [27.199999999999996,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [27.199999999999996,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [27.199999999999996,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [31,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [31,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [31,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [31,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [34.8,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [34.8,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [34.8,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [34.8,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [38.599999999999994,-12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [38.599999999999994,-12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [38.599999999999994,12.7], y: 0, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'column', at: [38.599999999999994,12.7], y: 5.45, h: 4.7, r: 0.26, color: 'e6e0c6' },
    { t: 'box', at: [4,4.7,-12.7], size: [68,0.55,0.9], slot: 'trim', color: '4f8070', deg: 0 },
    { t: 'box', at: [4,10.15,-12.7], size: [68,0.55,0.9], slot: 'trim', color: '4f8070', deg: 0 },
    { t: 'box', at: [4,4.7,12.7], size: [68,0.55,0.9], slot: 'trim', color: '4f8070', deg: 0 },
    { t: 'box', at: [4,10.15,12.7], size: [68,0.55,0.9], slot: 'trim', color: '4f8070', deg: 0 },
    { t: 'front', mass: 1, edge: 3, shape: 'arch', w: 11, h: 3, thick: 0.5, out: 0.1, color: 'e6e0c6' },
    { t: 'window', mass: 1, edge: 3, y: 5.8, w: 9, h: 6, head: 'round' },
    { t: 'canopy', mass: 1, edge: 3, w: 19, depth: 3.6, y: 4.6, thick: 0.6, color: '4f8070' },
    { t: 'column', at: [-42.2,-8.5], h: 4.6, r: 0.4, color: 'e6e0c6' },
    { t: 'column', at: [-42.2,-4.2], h: 4.6, r: 0.4, color: 'e6e0c6' },
    { t: 'column', at: [-42.2,4.2], h: 4.6, r: 0.4, color: 'e6e0c6' },
    { t: 'column', at: [-42.2,8.5], h: 4.6, r: 0.4, color: 'e6e0c6' },
    { t: 'clock', mass: 2, edge: 0, y: 4, r: 1.5 },
    { t: 'clock', mass: 2, edge: 1, y: 4, r: 1.5 },
    { t: 'clock', mass: 2, edge: 2, y: 4, r: 1.5 },
    { t: 'clock', mass: 2, edge: 3, y: 4, r: 1.5 },
    { t: 'balustrade', mass: 1, edges: 'all', kind: 'iron', h: 1.1, y: 13.4, d: -0.3 }
  ],
  bury: 2.29
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
