// Railway Museum (Saitama): The Railway Museum in Omiya, Saitama: an exhibition hall almost 260 meters long under one flat ribbed metal roof between the railway lines, with a roof garden and a round planted terrace above the entrance end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'railway_museum_saitama',
  title: 'Railway Museum (Saitama)',
  anchor: [139.61804496,35.92123133],
  heading: 72.545,
  description: 'The Railway Museum in Omiya, Saitama: an exhibition hall almost 260 meters long under one flat ribbed metal roof between the railway lines, with a roof garden and a round planted terrace above the entrance end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: {
    wall: '505355',
    wall2: '8a5446',
    trim: 'b9bcbc',
    roof: 'a9aca9',
    base: '55565a',
    glass: '43565f',
    door: '35393c',
    metal: 'c2c5c3'
  },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', wall2: 'brick', metal: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-110.5,20.5],[-55,24],[148.7,23.4],[148.1,-23.9],[-105,-23.4],[-105,12.6],[-110.5,12.6]] },
      h: 14.6,
      floors: [5,4.8,4.8],
      face: { style: 'ribbon', h: 0.34, frame: '3f4446', rows: { "0": { style: 'curtain', bay: 4.5, h: 0.78 }, "2": 'blank' } },
      base: { h: 0.5, out: 0.1 },
      courses: [2],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, coping: true }
    },
    {
      of: { ring: [[-105,12.7],[-105,-23.3],[-136.6,-23.2],[-136.6,-13],[-139,-5.7],[-139.6,-2],[-138.8,13]] },
      h: 9.6,
      floors: [5,4.6],
      face: { style: 'curtain', bay: 4.5, h: 0.8 },
      base: { h: 0.4, out: 0.08 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9, coping: true, color: 'c9c6bc' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'roof',
      color: 'bfc2be',
      near: 1,
      at: [[-49,14.6,-0.2,2.6,0.5,45.4,0],[-42.95,14.6,-0.2,2.6,0.5,45.4,0],[-36.9,14.6,-0.2,2.6,0.5,45.4,0],[-30.85,14.6,-0.2,2.6,0.5,45.4,0],[-24.8,14.6,-0.2,2.6,0.5,45.4,0],[-18.75,14.6,-0.2,2.6,0.5,45.4,0],[-12.7,14.6,-0.2,2.6,0.5,45.4,0],[-6.65,14.6,-0.2,2.6,0.5,45.4,0],[-0.6,14.6,-0.2,2.6,0.5,45.4,0],[5.45,14.6,-0.2,2.6,0.5,45.4,0],[11.5,14.6,-0.2,2.6,0.5,45.4,0],[17.55,14.6,-0.2,2.6,0.5,45.4,0],[23.6,14.6,-0.2,2.6,0.5,45.4,0],[29.65,14.6,-0.2,2.6,0.5,45.4,0],[35.7,14.6,-0.2,2.6,0.5,45.4,0],[41.75,14.6,-0.2,2.6,0.5,45.4,0],[47.8,14.6,-0.2,2.6,0.5,45.4,0],[53.85,14.6,-0.2,2.6,0.5,45.4,0],[59.9,14.6,-0.2,2.6,0.5,45.4,0],[65.95,14.6,-0.2,2.6,0.5,45.4,0],[72,14.6,-0.2,2.6,0.5,45.4,0],[78.05,14.6,-0.2,2.6,0.5,45.4,0],[84.1,14.6,-0.2,2.6,0.5,45.4,0],[90.15,14.6,-0.2,2.6,0.5,45.4,0],[96.2,14.6,-0.2,2.6,0.5,45.4,0],[102.25,14.6,-0.2,2.6,0.5,45.4,0],[108.3,14.6,-0.2,2.6,0.5,45.4,0],[114.35,14.6,-0.2,2.6,0.5,45.4,0],[120.4,14.6,-0.2,2.6,0.5,45.4,0],[126.45,14.6,-0.2,2.6,0.5,45.4,0],[132.5,14.6,-0.2,2.6,0.5,45.4,0],[138.55,14.6,-0.2,2.6,0.5,45.4,0]]
    },
    {
      t: 'boxes',
      slot: 'roof',
      color: 'bfc2be',
      near: 1,
      at: [[-101.6,14.6,-16,2.6,0.5,13.6,0],[-95.55,14.6,-16,2.6,0.5,13.6,0],[-89.5,14.6,-16,2.6,0.5,13.6,0],[-83.45,14.6,-16,2.6,0.5,13.6,0],[-77.4,14.6,-16,2.6,0.5,13.6,0],[-71.35,14.6,-16,2.6,0.5,13.6,0],[-65.3,14.6,-16,2.6,0.5,13.6,0],[-59.25,14.6,-16,2.6,0.5,13.6,0],[-53.2,14.6,-16,2.6,0.5,13.6,0]]
    },
    { t: 'boxes', slot: 'base', color: '8f9c6c', at: [[-79,14.6,6,48.6,0.35,28.4,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9d6cb',
      near: 1,
      at: [[-79,14.6,20.6,49.4,0.6,0.6,0],[-79,14.6,-8.6,49.4,0.6,0.6,0],[-54.4,14.6,6,0.6,0.6,29.4,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0e2e0',
      near: 1,
      at: [[145.6,14.6,0,3.6,0.9,42,0],[145.6,15.5,-17,2.2,1,3.6,0],[145.6,15.5,-10,2.2,1,3.6,0],[145.6,15.5,-3,2.2,1,3.6,0],[145.6,15.5,4,2.2,1,3.6,0],[145.6,15.5,11,2.2,1,3.6,0],[145.6,15.5,18,2.2,1,3.6,0]]
    },
    {
      t: 'turned',
      at: [-122.6,-0.6],
      n: 36,
      slot: 'wall2',
      color: 'd3cbb9',
      near: 1,
      layers: [[9.6,13.4],[10.9,13.4],[10.9,13],[9.9,13],[9.9,0]]
    },
    {
      t: 'turned',
      at: [-122.6,-0.6],
      n: 14,
      far: 0,
      slot: 'wall2',
      color: 'd3cbb9',
      layers: [[9.6,13.4],[10.6,13.4],[10.7,0]]
    },
    {
      t: 'prism',
      near: 1,
      of: {
        ring: [[-125.65,10.8],[-129.16,9.21],[-131.96,6.58],[-133.77,3.19],[-134.4,-0.6],[-133.77,-4.39],[-131.96,-7.78],[-129.16,-10.41],[-125.65,-12],[-124.72,-8.52],[-127.16,-7.42],[-129.11,-5.59],[-130.36,-3.24],[-130.8,-0.6],[-130.36,2.04],[-129.11,4.39],[-127.16,6.22],[-124.72,7.32]]
      },
      y: 9.9,
      h: 0.7,
      slot: 'base',
      color: '6f8a52',
      top: '6f8a52'
    },
    {
      t: 'prism',
      near: 1,
      of: {
        ring: [[-119.55,-12],[-118.32,-11.6],[-117.15,-11.07],[-116.04,-10.41],[-115.02,-9.64],[-114.08,-8.76],[-113.24,-7.78],[-112.51,-6.72],[-111.91,-5.59],[-115.17,-4.07],[-115.59,-4.85],[-116.09,-5.59],[-116.68,-6.27],[-117.33,-6.88],[-118.04,-7.42],[-118.81,-7.87],[-119.63,-8.24],[-120.48,-8.52]]
      },
      y: 9.9,
      h: 0.7,
      slot: 'base',
      color: '6f8a52',
      top: '6f8a52'
    },
    {
      t: 'prism',
      near: 1,
      of: {
        ring: [[-111.51,3.44],[-112.07,4.73],[-112.79,5.96],[-113.64,7.08],[-114.63,8.1],[-115.73,8.99],[-116.92,9.75],[-118.2,10.35],[-119.55,10.8],[-120.48,7.32],[-119.54,7.01],[-118.66,6.59],[-117.82,6.07],[-117.06,5.45],[-116.38,4.74],[-115.78,3.96],[-115.29,3.11],[-114.89,2.2]]
      },
      y: 9.9,
      h: 0.7,
      slot: 'base',
      color: '6f8a52',
      top: '6f8a52'
    },
    { t: 'boxes', slot: 'wall', color: '8c9092', near: 1, at: [[-107,9.6,1.4,5.6,6.4,15,0]] },
    { t: 'boxes', slot: 'trim', color: 'c9ccca', at: [[-142.4,6.6,-16.4,12,0.6,3.4,0]] },
    {
      t: 'rods',
      slot: 'metal',
      color: '8d9294',
      near: 1,
      lines: [
        [[-147.4,0,-17.7],[-147.4,6.6,-17.7],0.16],
        [[-147.4,0,-15.1],[-147.4,6.6,-15.1],0.16],
        [[-143,0,-17.7],[-143,6.6,-17.7],0.16],
        [[-143,0,-15.1],[-143,6.6,-15.1],0.16],
        [[-138.6,0,-17.7],[-138.6,6.6,-17.7],0.16],
        [[-138.6,0,-15.1],[-138.6,6.6,-15.1],0.16]
      ]
    },
    { t: 'box', near: 1, at: [48,0,23.75], size: [24,9.5,0.7], color: '8a5446' },
    { t: 'window', at: [40,24.14], y: 0.2, w: 5, h: 6.4, head: 'round' },
    { t: 'window', at: [48,24.14], y: 0.2, w: 5, h: 6.4, head: 'round' },
    { t: 'window', at: [56,24.14], y: 0.2, w: 5, h: 6.4, head: 'round' },
    { t: 'box', near: 1, at: [48,7.6,26.5], size: [28,0.4,5.6], color: '3a3d40' },
    {
      t: 'rods',
      near: 1,
      color: '3a3d40',
      lines: [
        [[34.6,0,28.8],[34.6,7.6,28.8],0.2],
        [[34.6,5.4,28.8],[36.800000000000004,7.6,28.8],0.1],
        [[44,0,28.8],[44,7.6,28.8],0.2],
        [[44,5.4,28.8],[46.2,7.6,28.8],0.1],
        [[52,0,28.8],[52,7.6,28.8],0.2],
        [[52,5.4,28.8],[54.2,7.6,28.8],0.1],
        [[61.4,0,28.8],[61.4,7.6,28.8],0.2],
        [[61.4,5.4,28.8],[63.6,7.6,28.8],0.1]
      ]
    },
    { t: 'sign', mass: 0, edge: 1, x: 143, text: 'THE RAILWAY MUSEUM', h: 2.4, y: 11, w: 42, color: 'f2f2ee' }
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
