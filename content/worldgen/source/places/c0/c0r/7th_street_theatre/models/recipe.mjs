// 7th Street Theatre: Theatre of 1928 in Hoquiam: a salmon stucco street front with a gabled centre, three tall blind arches over a long balcony and tiled corner roofs, wrapped on the corner by a low row of glazed shops.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: '7th_street_theatre',
  title: '7th Street Theatre',
  anchor: [-123.8854556,46.977415],
  heading: -0.768537,
  description: 'Theatre of 1928 in Hoquiam: a salmon stucco street front with a gabled centre, three tall blind arches over a long balcony and tiled corner roofs, wrapped on the corner by a low row of glazed shops.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: {
    wall: 'd6a07e',
    wall2: 'c98f6c',
    roof: '935342',
    roof2: 'a7a49b',
    trim: 'dfb492',
    base: '8b9480',
    glass: '35434a',
    door: '4c5a48',
    metal: '8c4a38'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_ceramic', roof2: 'membrane', trim: 'stucco', base: 'stucco' },
  masses: [
    {
      of: { ring: [[-24.2,15.3],[22.9,15.4],[23.25,6.5],[-23.8,6.5]] },
      h: 6.7,
      floors: [4.2,2.5],
      face: {
        style: 'shop',
        bay: 4.65,
        w: 3.8,
        h: 0.74,
        sillAt: 0.1,
        lights: [3,1],
        frame: '6f7f63',
        rows: { "1": { w: 3.8, h: 0.68, sillAt: 0.06, lights: [6,3], frame: '6f7f63' } }
      },
      base: { h: 0.45, out: 0.05 },
      pilasters: { bay: 4.65, w: 0.8, d: 0.12, color: 'd6a07e', caps: false, under: 0 },
      roof: { type: 'flat', slot: 'roof2', parapet: 0.5, coping: 'dfb492' }
    },
    {
      of: { rect: [17.4,11,11,8.6,0] },
      h: 8,
      floors: [4.2,3.4],
      face: { style: 'shop', bay: 3.6, w: 2.2, h: 0.6, lights: [2,2], frame: '6f7f63' },
      roof: { type: 'flat', slot: 'roof2', parapet: 0.4, coping: 'dfb492' }
    },
    {
      of: { ring: [[-23.85,6.7],[-17.2,6.7],[-16.6,-15.2],[-23.1,-15.2]] },
      h: 13.6,
      floors: [6.6,7],
      face: 'blank',
      roof: { type: 'hip', pitch: 24, over: 0.75, trim: '7d4433' }
    },
    {
      of: { ring: [[-23.8,-0.2],[-16.4,-0.2],[-16.2,-9.3],[-23.5,-9.3]] },
      h: 15,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'gable', dir: 0, rise: 2.9, over: 0.7, verge: 'board', trim: '7d4433' }
    },
    {
      of: { ring: [[-17,6.7],[12.6,6.7],[13,-15.1],[-16.6,-15.2]] },
      h: 12.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', slot: 'roof2', parapet: 0.5, coping: 'dfb492' }
    },
    {
      of: { ring: [[12.5,6.75],[23.25,6.75],[24.1,-15.2],[12.9,-15.2]] },
      h: 14,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', slot: 'roof2', parapet: 0.4, coping: 'dfb492' }
    }
  ],
  parts: [
    { t: 'front', mass: 5, edge: 0, w: 10.6, h: 1.5, y: 14.2, shape: 'triangle', thick: 0.4, trim: 'dfb492' },
    { t: 'front', mass: 5, edge: 2, w: 11, h: 1.5, y: 14.2, shape: 'triangle', thick: 0.4, trim: 'dfb492' },
    { t: 'relief', mass: 5, edge: 3, y: 12.75, w: 21.6, h: 1.6, d: 0.06, color: '7a6a5c' },
    { t: 'relief', mass: 5, edge: 0, u: 0.68, y: 10.4, w: 0.7, h: 2.4, d: 0.1, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.09, y: 6.9, w: 0.55, h: 3.9, d: 0.12, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.09, y: 10.8, w: 0.6, h: 0.6, d: 0.16, color: 'a5583f' },
    { t: 'relief', mass: 4, edge: 0, u: 0.25, y: 6.9, w: 0.55, h: 3.9, d: 0.12, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.25, y: 10.8, w: 0.6, h: 0.6, d: 0.16, color: 'a5583f' },
    { t: 'relief', mass: 4, edge: 0, u: 0.41, y: 6.9, w: 0.55, h: 3.9, d: 0.12, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.41, y: 10.8, w: 0.6, h: 0.6, d: 0.16, color: 'a5583f' },
    { t: 'relief', mass: 4, edge: 0, u: 0.57, y: 6.9, w: 0.55, h: 3.9, d: 0.12, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.57, y: 10.8, w: 0.6, h: 0.6, d: 0.16, color: 'a5583f' },
    { t: 'relief', mass: 4, edge: 0, u: 0.73, y: 6.9, w: 0.55, h: 3.9, d: 0.12, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.73, y: 10.8, w: 0.6, h: 0.6, d: 0.16, color: 'a5583f' },
    { t: 'relief', mass: 4, edge: 0, u: 0.89, y: 6.9, w: 0.55, h: 3.9, d: 0.12, color: '7c8a66' },
    { t: 'relief', mass: 4, edge: 0, u: 0.89, y: 10.8, w: 0.6, h: 0.6, d: 0.16, color: 'a5583f' },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 1.9499999999999997,
      y: 7,
      w: 1.95,
      h: 5.6,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      glass: 'b98362',
      trim: 'dfb492'
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 4.55,
      y: 7,
      w: 1.95,
      h: 6.3,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      glass: 'b98362',
      trim: 'dfb492'
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 7.15,
      y: 7,
      w: 1.95,
      h: 5.6,
      head: 'round',
      surround: 'none',
      lights: [1,1],
      glass: 'b98362',
      trim: 'dfb492'
    },
    {
      t: 'window',
      mass: 3,
      edge: 3,
      x: 4.55,
      y: 7.1,
      w: 1.1,
      h: 2.5,
      d: 0.08,
      head: 'flat',
      lights: [2,3],
      trim: 'a5583f'
    },
    { t: 'relief', mass: 3, edge: 3, x: 4.55, y: 9.7, w: 1.3, h: 1.2, d: 0.2, color: 'a5583f' },
    { t: 'column', at: [-23.95,-5.93], y: 7.1, h: 4.4, r: 0.22, order: 'corinthian', color: 'b8684c' },
    { t: 'column', at: [-23.95,-3.33], y: 7.1, h: 4.4, r: 0.22, order: 'corinthian', color: 'b8684c' },
    { t: 'window', mass: 3, edge: 3, x: 4.55, y: 15.3, w: 0.9, h: 0.9, head: 'round', lights: [1,1], trim: 'dfb492' },
    { t: 'box', at: [-24.25,6.5,-4.7], size: [1.1,1.3,8.2], color: 'c98f6c', slot: 'wall2' },
    { t: 'relief', mass: 2, edge: 3, x: 2.9499999999999993, y: 7.4, w: 1.7, h: 4.2, d: 0.1, color: 'bd7557' },
    { t: 'relief', mass: 2, edge: 3, x: 2.9499999999999993, y: 12.1, w: 4.9, h: 0.85, d: 0.08, color: 'c08561' },
    {
      t: 'balcony',
      mass: 2,
      edge: 3,
      x: 2.9499999999999993,
      y: 7.3,
      w: 2.3,
      depth: 0.9,
      rail: '8c4a38',
      color: 'b8684c'
    },
    { t: 'relief', mass: 2, edge: 3, x: 18.5, y: 7.4, w: 1.7, h: 4.2, d: 0.1, color: 'bd7557' },
    { t: 'relief', mass: 2, edge: 3, x: 18.5, y: 12.1, w: 4.9, h: 0.85, d: 0.08, color: 'c08561' },
    { t: 'balcony', mass: 2, edge: 3, x: 18.5, y: 7.3, w: 2.3, depth: 0.9, rail: '8c4a38', color: 'b8684c' },
    { t: 'relief', mass: 2, edge: 3, x: 18.5, y: 4.4, w: 5.8, h: 1.7, d: 0.08, slot: 'glass', color: '4c5a50' },
    { t: 'relief', mass: 2, edge: 3, x: 18.5, y: 0.5, w: 5.8, h: 3.2, d: 0.08, slot: 'glass', color: '2f3b41' },
    { t: 'relief', mass: 2, edge: 3, x: 6.8, y: 0, w: 11, h: 4.2, d: 0.42, slot: 'glass', color: '2b2a28' },
    { t: 'canopy', mass: 2, edge: 3, x: 6.8, w: 12.4, depth: 2.6, y: 4.2, thick: 1.35, color: 'eadfcd' },
    {
      t: 'front',
      mass: 2,
      edge: 3,
      x: 6.8,
      w: 9.4,
      y: 4.25,
      h: 1.5,
      out: 2.68,
      thick: 0.1,
      shape: [[0,1],[0.35,0.94],[0.7,0.7],[1,0.3],[1,0]],
      color: 'd6a07e',
      trim: 'b8684c'
    },
    { t: 'box', at: [-25.2,4.35,-1.9], size: [2.75,1.1,0.16], color: 'c2392d', slot: 'trim' },
    { t: 'box', at: [-24.9,5.4,12.5], size: [0.9,3.6,0.35], color: 'e6e2d8', slot: 'trim' }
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
