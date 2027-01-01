// National Glass Centre: The National Glass Centre on the north bank of the Wear in Sunderland, 1998: a two-storey wall of glass along the river under a projecting steel canopy, a flat walkable glass roof, and two tall steel flues.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_glass_centre',
  title: 'National Glass Centre',
  anchor: [-1.37100496,54.91289883],
  heading: 37.185,
  description: 'The National Glass Centre on the north bank of the Wear in Sunderland, 1998: a two-storey wall of glass along the river under a projecting steel canopy, a flat walkable glass roof, and two tall steel flues.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.24,35.5],[-4.36,25.57],[2.64,25.44],[2.84,35.63],[28.07,36.52],[41.92,33.77],[28.05,-36.49],[-37.41,-36.16],[-36.84,-12.69],[-3.47,-13.01],[-2.67,-3.71],[-41.51,-0.96],[-42.17,35.09]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 5,
  tone: { wall: '8f9698', trim: 'b4babc', roof: '8e9294', base: '7c8082', glass: '4e7a78', door: '2c3438' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.3 },
      faces: { "4": { style: 'curtain', bay: 2.6, frame: 'aab2b4' }, "5": { style: 'curtain', bay: 2.6, frame: 'aab2b4' } },
      base: { h: 0.4, out: 0.06 },
      cornice: 'band',
      corniceColor: 'b4babc',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 5, w: 70, depth: 3.6, y: 8.9, thick: 0.35, color: '7c8488' },
    { t: 'colonnade', mass: 0, edges: [5], depth: 3.2, h: 8.8, bay: 7.1, r: 0.16, order: 'square', roof: 0 },
    { t: 'relief', mass: 0, edge: 5, w: 54, x: 40, y: 5, h: 3.2, d: 0.7, color: '9aa4a4' },
    { t: 'relief', mass: 0, edge: 5, x: 13, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 16.3, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 19.6, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 22.9, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 26.2, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 29.5, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 32.8, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 36.099999999999994, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 39.4, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 42.7, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 46, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 49.3, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 52.599999999999994, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 55.9, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 59.199999999999996, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 62.5, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'relief', mass: 0, edge: 5, x: 65.8, w: 0.12, y: 5, h: 3.2, d: 0.8, color: '5c6668' },
    { t: 'box', near: 1, at: [20,9.45,18], size: [20,0.12,26], color: '7ea4a6' },
    { t: 'box', near: 1, at: [14,9.45,-20], size: [22,0.12,24], color: '7ea4a6' },
    {
      t: 'turned',
      at: [-9,-22],
      color: 'b8bec0',
      layers: [[9.4,0.75],[13,0.75],[13.2,0.55],[23,0.55],[23.3,0.7],[24,0.7]]
    },
    {
      t: 'turned',
      at: [3,-26],
      color: 'b8bec0',
      layers: [[9.4,0.75],[13,0.75],[13.2,0.55],[23,0.55],[23.3,0.7],[24,0.7]]
    },
    {
      t: 'rods',
      near: 1,
      color: '6a8088',
      lines: [
        [[-24,9.4,-28],[-24,11.6,-28],0.14],
        [[-20,9.4,-28],[-20,11.6,-28],0.14],
        [[-16,9.4,-28],[-16,11.6,-28],0.14],
        [[-12,9.4,-28],[-12,11.6,-28],0.14],
        [[-8,9.4,-28],[-8,11.6,-28],0.14],
        [[-24,11.6,-28],[-8,11.6,-28],0.16]
      ]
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
