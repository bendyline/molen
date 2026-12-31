// Miraikan: Miraikan, the science museum on Odaiba: a long curved glass front banded in dark lines under thin overhanging metal roofs, with a silver sphere at one end beside a flat end block with a canopy roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'miraikan',
  title: 'Miraikan',
  anchor: [139.77671371,35.61927509],
  heading: -24.775,
  description: 'Miraikan, the science museum on Odaiba: a long curved glass front banded in dark lines under thin overhanging metal roofs, with a silver sphere at one end beside a flat end block with a canopy roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-55.92,-24.2],[-59.35,-19.64],[-59.71,-13.66],[-57.17,-8.74],[-52.97,-6.27],[-52.62,-2.37],[-63.54,-0.73],[-61.13,31.13],[-50,29.59],[-49.38,35.22],[31.38,24.11],[26.17,34.27],[41.11,29.13],[50.89,22.42],[61.31,8.52],[63.16,-1.86],[59.38,-11.63],[49.43,-20.76],[60.79,-22.2],[56.68,-24.9],[40.51,-31.56],[32.2,-33.26],[1.1,-34.78],[-38.66,-31.48],[-63.61,-27.22]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: '6f8f96', trim: 'c5ccd0', base: '6b7276', roof: '9aa1a5', glass: '4a7480', door: '2c3438' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 23,
      floors: 5,
      face: { style: 'curtain', bay: 3.4 },
      base: false,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-62,24],[-42,24],[-42,1],[-62,1]] },
      y: 23,
      h: 4.6,
      floors: 1,
      face: { style: 'curtain', bay: 3 },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-30,14],[36,14],[36,-14],[-30,-14]] },
      y: 23,
      h: 3.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.5 },
      color: 'c5ccd0',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.4,9,13.6,18.2], h: 0.5, out: 0.55, color: '3a454a' },
    { t: 'bands', mass: 0, ys: [22.6], h: 0.5, out: 2.4, color: 'c5ccd0' },
    { t: 'box', at: [-62,27.6,12.5], size: [8,0.5,27], color: 'c5ccd0', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 6, u: 0.66, w: 14, y: 0, h: 22, d: 1.4, color: 'b4bdc2' },
    { t: 'relief', mass: 0, edge: 6, u: 0.66, w: 10, y: 4, h: 16, d: 1.5, slot: 'glass', color: '40606c' },
    {
      t: 'turned',
      slot: 'trim',
      at: [-58.5,-14.5],
      n: 20,
      color: 'b9bfc4',
      layers: [[6.800000000000001,0.3],[7.42418783340745,3.138004145393736],[9.201724394270311,5.79827560572969],[11.861995854606263,7.57581216659255],[15,8.2],[18.138004145393737,7.57581216659255],[20.79827560572969,5.79827560572969],[22.57581216659255,3.138004145393736],[23.2,0.3]]
    },
    { t: 'column', at: [-57,-14.5], h: 7.2, r: 1.2, color: '8d9499' }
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
