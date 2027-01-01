// Cobra Museum: Low red-brick art museum on a square: a tall blank brick wall with white lettering and long banners, a glazed entrance under it and a strip of windows with awnings beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cobra_museum',
  title: 'Cobra Museum',
  anchor: [4.85783524,52.30400292],
  heading: 0,
  description: 'Low red-brick art museum on a square: a tall blank brick wall with white lettering and long banners, a glazed entrance under it and a strip of windows with awnings beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-22.68,27.19],[-3.7,19.52],[23.14,30.84],[46.33,-23.56],[7.81,-8.23],[-45.14,-30.68],[-45.69,-30.5]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b4624a', trim: 'e4e0d8', roof: '8a8884', base: '8c4e3e', glass: '2e3c40', door: '2e3c40' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 4,
      floors: 1,
      face: { style: 'curtain', bay: 2.6, glass: '2e3c40', frame: 'cfd2d0' },
      faces: { "2": { style: 'modern', bay: 4, w: 2.4, h: 0.5 }, "3": { style: 'modern', bay: 4, w: 2.4, h: 0.5 } },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 4,
      h: 5.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.45, rows: { "0": 'blank' } },
      faces: { "0": 'blank', "6": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-22.4,26.9],[-6,20.2],[-12,5],[-28.4,11.8]] },
      y: 9.4,
      h: 2.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'boxes', at: [[-20.9,4.6,26.6,1.1,6.2,0.12,-22]], color: '23262a', slot: 'trim' },
    { t: 'boxes', at: [[-19.5,4.6,26.05,1.1,6.2,0.12,-22]], color: '6fb4cc', slot: 'trim' },
    { t: 'canopy', edge: 0, u: 0.66, w: 13, depth: 2.4, y: 3.8, thick: 0.35 },
    { t: 'canopy', edge: 1, u: 0.5, w: 22, depth: 1.5, y: 3, thick: 0.15, color: 'e9e4d4' },
    {
      t: 'sign',
      at: [-16.6479,24.8075],
      deg: -22,
      y: 8.35,
      h: 1.1,
      text: 'COBRA',
      color: 'f4f2ec',
      w: 4.6,
      weight: 0.17
    },
    {
      t: 'sign',
      at: [-12.1056,22.970000000000002],
      deg: -22,
      y: 6.9,
      h: 0.8,
      text: 'MUSEUM VOOR MODERNE KUNST',
      color: 'f4f2ec',
      w: 14.4,
      weight: 0.17
    },
    {
      t: 'sign',
      at: [-14.886600000000001,24.095000000000002],
      deg: -22,
      y: 5.35,
      h: 1,
      text: 'AMSTELVEEN',
      color: 'f4f2ec',
      w: 8.4,
      weight: 0.17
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
