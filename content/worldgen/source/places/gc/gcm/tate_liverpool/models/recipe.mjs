// Tate Liverpool: Gallery in the river-side warehouse of the Royal Albert Dock, opened in 1846: five brick storeys over a quay walk of thick red cast-iron columns, with wide flat arches and three open bays at the back.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tate_liverpool',
  title: 'Tate Liverpool',
  anchor: [-2.9938407,53.39991354],
  heading: 248.484,
  description: 'Gallery in the river-side warehouse of the Royal Albert Dock, opened in 1846: five brick storeys over a quay walk of thick red cast-iron columns, with wide flat arches and three open bays at the back.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 20,
  tone: { wall: '9f6450', wall2: '96594a', roof: '8a9094', trim: 'cdb9a0', base: '8f8272', glass: '3a444b', door: '2f4f7d' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'metal_painted', trim: 'stone_sandstone', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[125.5,16.3],[125.6,-17.5],[77.3,-17.8],[77.9,-2],[50.3,-1.7],[50.5,-17.4],[13.8,-17.6],[14.3,-2.3],[-13.2,-1.4],[-13.3,-17.2],[-49,-17.3],[-49.4,-1.7],[-76.8,-0.8],[-77.1,-17],[-122,-17.6],[-124.3,-15.8],[-125.5,-13.2],[-125.2,7.8],[-124.8,10.8],[-123,17.9],[-98.1,16.8]]
      },
      y: 5.4,
      h: 14,
      floors: [3.8,3.5,3.4,3.3],
      face: { style: 'mill', bay: 4.3, w: 1.35, h: 0.5, lights: [3,4], surround: 'none' },
      cornice: 'classical',
      corniceScale: 0.8,
      courses: [1],
      roof: { type: 'hip', pitch: 15, top: 3, over: 0.1 }
    },
    {
      of: {
        ring: [[125.5,12.6],[125.6,-17.5],[77.3,-17.8],[77.9,-2],[50.3,-1.7],[50.5,-17.4],[13.8,-17.6],[14.3,-2.3],[-13.2,-1.4],[-13.3,-17.2],[-49,-17.3],[-49.4,-1.7],[-76.8,-0.8],[-77.1,-17],[-122,-17.6],[-124.3,-15.8],[-125.5,-13.2],[-125.2,7.8],[-124.8,10.8],[-123.6,14.1],[-98.1,13.1]]
      },
      h: 5.6,
      floors: 1,
      face: { style: 'mill', bay: 4.3, w: 1.9, h: 0.56, surround: 'none' },
      faces: { "20": { style: 'shop', bay: 4.6, w: 3.4, h: 0.7, glass: '2f3a40' } },
      base: { h: 0.8, out: 0.08 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[125.4,16.1],[125.4,12.4],[-98.1,12.9],[-123.4,14],[-122.9,17.6],[-98.1,16.6]] },
      y: 5,
      h: 0.55,
      color: 'cdb9a0',
      slot: 'trim'
    },
    {
      t: 'colonnade',
      mass: 1,
      edge: 20,
      depth: 3.5,
      h: 4.55,
      bay: 4.65,
      r: 0.6,
      order: 'doric',
      color: 'b5432f',
      beam: 0.5,
      beamColor: '9d8f80',
      roof: 0,
      inset: 0.9
    },
    {
      t: 'window',
      mass: 0,
      edge: 20,
      x: 24,
      y: 0.05,
      w: 7.6,
      h: 3,
      head: 'segment',
      lights: [6,2],
      surround: 'none',
      trim: 'cdb9a0',
      glass: '2f3a40'
    },
    {
      t: 'window',
      mass: 0,
      edge: 20,
      x: 72,
      y: 0.05,
      w: 7.6,
      h: 3,
      head: 'segment',
      lights: [6,2],
      surround: 'none',
      trim: 'cdb9a0',
      glass: '2f3a40'
    },
    {
      t: 'window',
      mass: 0,
      edge: 20,
      x: 120,
      y: 0.05,
      w: 7.6,
      h: 3,
      head: 'segment',
      lights: [6,2],
      surround: 'none',
      trim: 'cdb9a0',
      glass: '2f3a40'
    },
    {
      t: 'window',
      mass: 0,
      edge: 20,
      x: 168,
      y: 0.05,
      w: 7.6,
      h: 3,
      head: 'segment',
      lights: [6,2],
      surround: 'none',
      trim: 'cdb9a0',
      glass: '2f3a40'
    },
    {
      t: 'window',
      mass: 0,
      edge: 20,
      x: 204,
      y: 0.05,
      w: 7.6,
      h: 3,
      head: 'segment',
      lights: [6,2],
      surround: 'none',
      trim: 'cdb9a0',
      glass: '2f3a40'
    },
    { t: 'clear', mass: 0, edge: 20, x: 24, y: 0, w: 8.4, h: 3.4 },
    { t: 'clear', mass: 0, edge: 20, x: 72, y: 0, w: 8.4, h: 3.4 },
    { t: 'clear', mass: 0, edge: 20, x: 120, y: 0, w: 8.4, h: 3.4 },
    { t: 'clear', mass: 0, edge: 20, x: 168, y: 0, w: 8.4, h: 3.4 },
    { t: 'clear', mass: 0, edge: 20, x: 204, y: 0, w: 8.4, h: 3.4 },
    { t: 'relief', mass: 1, edge: 20, x: 204, y: 0, w: 9, h: 4.6, d: 0.12, color: '2f5f9e' },
    { t: 'door', mass: 1, edge: 20, x: 204, w: 4.4, h: 3.2, surround: 'none', lights: [4,2], color: '29343c' },
    { t: 'relief', mass: 1, edge: 20, x: 199.6, y: 0, w: 0.5, h: 4.6, d: 0.3, color: 'd9742c' },
    { t: 'relief', mass: 1, edge: 20, x: 208.4, y: 0, w: 0.5, h: 4.6, d: 0.3, color: 'd9742c' }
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
