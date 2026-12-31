// Railway Museum (Saitama): The Railway Museum in Omiya, Saitama: a very long low-roofed exhibition hall of dark grey metal cladding beside the railway lines, with a band of windows, a glazed entrance on the station side and its name in large white letters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'railway_museum_saitama',
  title: 'Railway Museum (Saitama)',
  anchor: [139.61804496,35.92123133],
  heading: 72.545,
  description: 'The Railway Museum in Omiya, Saitama: a very long low-roofed exhibition hall of dark grey metal cladding beside the railway lines, with a band of windows, a glazed entrance on the station side and its name in large white letters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-110.53,12.63],[-110.48,20.51],[-55.04,23.99],[148.67,23.41],[148.09,-23.91],[-136.77,-23.24],[-136.53,-18.36],[-148.37,-17.77],[-148.16,-14.41],[-133.49,-15.12],[-133.53,-13.36],[-137.22,-9.7],[-138.99,-5.69],[-139.61,-2.09],[-138.82,13.12]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: '505355', wall2: '8a5446', trim: 'b9bcbc', roof: '6e7375', base: '55565a', glass: '43565f', door: '35393c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [5,4.5,4.5],
      face: { style: 'ribbon', h: 0.34, frame: '3f4446', rows: { "0": { style: 'curtain', bay: 4.5, h: 0.78 }, "2": 'blank' } },
      base: { h: 0.5, out: 0.1 },
      courses: [2],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9, coping: true }
    },
    {
      of: { rect: [20,0,190,28,0] },
      y: 14,
      h: 2.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.5 },
      base: false,
      cornice: 'modern',
      roof: { type: 'gable', pitch: 8, over: 0.8, dir: 'x' }
    }
  ],
  parts: [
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
    { t: 'sign', mass: 0, edge: 2, x: 60, text: 'THE RAILWAY MUSEUM', h: 2.6, y: 10.4, w: 42, color: 'f2f2ee' },
    { t: 'box', near: 1, at: [-100,14.9,16], size: [10,1.6,5], color: 'a5a8a8' },
    { t: 'box', near: 1, at: [-60,14.9,16], size: [10,1.6,5], color: 'a5a8a8' },
    { t: 'box', near: 1, at: [-20,14.9,16], size: [10,1.6,5], color: 'a5a8a8' },
    { t: 'box', near: 1, at: [20,14.9,16], size: [10,1.6,5], color: 'a5a8a8' },
    { t: 'box', near: 1, at: [90,14.9,16], size: [10,1.6,5], color: 'a5a8a8' },
    { t: 'box', near: 1, at: [130,14.9,16], size: [10,1.6,5], color: 'a5a8a8' }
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
