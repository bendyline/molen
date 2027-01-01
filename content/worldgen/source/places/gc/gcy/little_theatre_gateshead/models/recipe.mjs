// Little Theatre Gateshead: The Little Theatre in Saltwell View, Gateshead, opened in 1943: a two-storey rendered front with ribbon windows, a dark red cornice, red doors under a thin canopy and a round glazed bay at the corner, with a slate-roofed hall and a brick stage tower behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'little_theatre_gateshead',
  title: 'Little Theatre Gateshead',
  anchor: [-1.6015371,54.9477328],
  heading: 173.418,
  description: 'The Little Theatre in Saltwell View, Gateshead, opened in 1943: a two-storey rendered front with ribbon windows, a dark red cornice, red doors under a thin canopy and a round glazed bay at the corner, with a slate-roofed hall and a brick stage tower behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  stack: false,
  tone: {
    wall: 'e2dccf',
    trim: 'd6cfc0',
    roof: '5a5f64',
    base: 'c9c3b5',
    glass: '33404a',
    door: 'a3252a',
    wall2: 'a4684e',
    metal: '8f9396'
  },
  mat: { wall: 'stucco', wall2: 'brick', trim: 'plaster_lime', roof: 'slate', base: 'stucco', metal: 'metal_painted' },
  masses: [
    {
      of: { ring: [[7.05,-6.6],[7.05,-12.75],[-0.7,-12.75],[-1.5,-12.55],[-2.05,-12.05],[-2.25,-11.3],[-2.25,-6.6]] },
      h: 5.45,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [-2.02,-8.5,1.95,20] },
      y: 0.01,
      h: 5.2,
      floors: [2.7,2.5],
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { ring: [[7.05,6.75],[7.05,-6.65],[-2.25,-6.65],[-2.4,6.75]] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 4.4, w: 1, h: 0.36, sillAt: 0.4, frame: 'f1efe9' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 29, over: 0.2, gables: [0,2], gableColor: 'e2dccf' }
    },
    {
      of: { ring: [[7.1,12.95],[7.1,6.7],[-6.96,6.7],[-7.23,12.96]] },
      y: 0.03,
      h: 7.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.25, color: '6a6d70' }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: {
        ring: [[7.05,-6.6],[7.05,-12.97],[-0.75,-12.97],[-1.65,-12.704],[-2.2039999999999997,-12.187999999999999],[-2.47,-11.3],[-2.47,-6.6]]
      },
      y: 5.4,
      h: 0.16,
      inset: 0,
      slot: 'metal',
      color: '8e2b2c'
    },
    {
      t: 'prism',
      of: {
        ring: [[7.05,-6.6],[7.05,-12.89],[-0.75,-12.89],[-1.65,-12.648000000000001],[-2.1479999999999997,-12.155999999999999],[-2.39,-11.3],[-2.39,-6.6]]
      },
      y: 5.56,
      h: 0.13,
      inset: 0,
      slot: 'wall',
      color: 'e2dccf'
    },
    {
      t: 'prism',
      of: {
        ring: [[7.05,-6.6],[7.05,-13.01],[-0.75,-13.01],[-1.65,-12.732000000000001],[-2.2319999999999998,-12.203999999999999],[-2.51,-11.3],[-2.51,-6.6]]
      },
      y: 5.69,
      h: 0.3,
      inset: 0,
      slot: 'metal',
      color: '8e2b2c'
    },
    { t: 'prism', of: { circle: [-2.02,-8.5,2.15,20] }, y: 5.15, h: 0.14, inset: 0, slot: 'metal', color: '8e2b2c' },
    { t: 'prism', of: { circle: [-2.02,-8.5,2.07,20] }, y: 5.29, h: 0.11, inset: 0, slot: 'wall', color: 'e2dccf' },
    { t: 'prism', of: { circle: [-2.02,-8.5,2.19,20] }, y: 5.4, h: 0.25, inset: 0, slot: 'metal', color: '8e2b2c' },
    {
      t: 'prism',
      of: { ring: [[6.9,-6.7],[6.9,-12.75],[-0.75,-12.75],[-2,-12.1],[-2.3,-11.3],[-2.3,-6.7]] },
      y: 5.99,
      h: 0.03,
      inset: 0,
      slot: 'roof',
      color: '6a6d70'
    },
    { t: 'prism', of: { circle: [-2.02,-8.5,1.95,20] }, y: 5.65, h: 0.03, inset: 0, slot: 'roof', color: '6a6d70' },
    {
      t: 'window',
      at: [-2.6213446805477822,-6.649251376510179],
      deg: 18,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-3.218072468325383,-6.966537169406019],
      deg: 38,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-3.670295034756461,-7.46878121117255],
      deg: 58,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-3.923467664235157,-8.095405458040107],
      deg: 78,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-3.947054001216273,-8.770829777847519],
      deg: 98,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-3.7382091853626234,-9.413588029424693],
      deg: 118,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-3.3221229836873754,-9.946154081529928],
      deg: 138,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [-2.74898153289089,-10.3042926084415],
      deg: 158,
      y: 3.25,
      w: 0.56,
      h: 1.65,
      head: 'flat',
      lights: [1,2],
      surround: 'none',
      sill: false,
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [5.25,-12.77],
      deg: 180,
      y: 3.42,
      w: 1.3,
      h: 1.45,
      head: 'flat',
      lights: [2,2],
      surround: 'none',
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [2.78,-12.77],
      deg: 180,
      y: 3.42,
      w: 3.15,
      h: 1.45,
      head: 'flat',
      lights: [4,2],
      surround: 'none',
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    {
      t: 'window',
      at: [0.21,-12.77],
      deg: 180,
      y: 3.42,
      w: 1.45,
      h: 1.45,
      head: 'flat',
      lights: [2,2],
      surround: 'none',
      frame: 'f1efe9',
      trim: 'f1efe9'
    },
    { t: 'sign', text: 'LITTLE THEATRE', at: [2.78,-12.8], deg: 180, y: 2.72, h: 0.44, w: 4.4, d: 0.06, color: '3a3130' },
    { t: 'boxes', slot: 'metal', color: '8e2b2c', at: [[2.78,2.28,-13.05,4.6,0.16,0.6]] },
    {
      t: 'door',
      at: [3.83,-12.77],
      deg: 180,
      w: 0.98,
      h: 2.15,
      head: 'flat',
      lights: [2,3],
      color: 'a3252a',
      surround: 'none'
    },
    {
      t: 'door',
      at: [2.78,-12.77],
      deg: 180,
      w: 0.98,
      h: 2.15,
      head: 'flat',
      lights: [2,3],
      color: 'a3252a',
      surround: 'none'
    },
    {
      t: 'door',
      at: [1.73,-12.77],
      deg: 180,
      w: 0.98,
      h: 2.15,
      head: 'flat',
      lights: [2,3],
      color: 'a3252a',
      surround: 'none'
    },
    { t: 'boxes', slot: 'paint', color: '7fbf5a', near: 1, at: [[-0.35,1.05,-12.81,1.75,0.95,0.06]] },
    { t: 'boxes', slot: 'paint', color: '4a2a28', near: 1, at: [[5.7,1.1,-12.81,0.8,0.7,0.06]] },
    { t: 'boxes', slot: 'paint', color: 'c7642f', near: 1, at: [[-7.2,3.2,8.6,0.06,3,0.8]] }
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
