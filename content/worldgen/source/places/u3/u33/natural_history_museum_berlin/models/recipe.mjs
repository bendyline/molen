// Natural History Museum, Berlin: The Museum fuer Naturkunde on Invalidenstrasse in Berlin: a long sandstone building of three storeys of round arched windows, with a taller central front with columns on the upper storey, an attic balustrade and an arched entrance porch between two statues.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'natural_history_museum_berlin',
  title: 'Natural History Museum, Berlin',
  anchor: [13.37899125,52.53058121],
  heading: 64.983,
  description: 'The Museum fuer Naturkunde on Invalidenstrasse in Berlin: a long sandstone building of three storeys of round arched windows, with a taller central front with columns on the upper storey, an attic balustrade and an arched entrance porch between two statues.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-68.36,10.09],[-66.03,30.01],[0.97,28.61],[2.38,50.52],[-34.48,51.75],[-36.79,59.69],[-34.32,69.46],[18.56,69.09],[19.86,29.8],[69.97,31.95],[69.19,-32.96],[46.13,-32.5],[46.12,-29.9],[20.21,-29.36],[18.99,-68.42],[2.79,-69.77],[1.7,-43.81],[-3.79,-42.37],[-3.76,-38.14],[1.28,-38.19],[1.82,-30.33],[-42.93,-29.36],[-44,-50.7],[-34.16,-50.73],[-34.2,-70.39],[-64.5,-69.9],[-65.08,-51.92],[-55.22,-51.13],[-55.21,-29.68],[-70.88,-29.17],[-70.52,-9.77],[-55.74,-10.49],[-55.34,10.55]],
      holes: [[[2.11,10.7],[1.12,-11.21],[-43.38,-9.93],[-42.81,11.19]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 9,
  tone: { wall: 'a89b7e', trim: 'c2b698', roof: '62666a', base: '8c806a', glass: '3d4c56', door: '473a2e' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 19.5,
      floors: [6.5,7,6],
      face: {
        style: 'arched',
        bay: 4.4,
        w: 2.2,
        h: 0.68,
        sillAt: 0.18,
        lights: [3,4],
        frame: 'd9d5c8',
        surround: 'arch',
        trim: 'c2b698'
      },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1.4, coping: true }
    },
    {
      of: { rect: [69.7,-0.5,3.6,16,0] },
      y: 0.02,
      h: 23,
      floors: [6.5,7,9.5],
      face: {
        style: 'arched',
        n: 3,
        w: 2.3,
        h: 0.6,
        sillAt: 0.18,
        lights: [3,4],
        frame: 'd9d5c8',
        surround: 'arch',
        trim: 'c2b698'
      },
      faces: { "0": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 1.6, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1.5, coping: true }
    }
  ],
  parts: [
    { t: 'column', near: 1, at: [71.95,-8.1], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,-6.4], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,-3.4], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,-1.9], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,1.1], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,2.6], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,5.6], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'column', near: 1, at: [71.95,7.1], y: 13.9, h: 8, r: 0.42, order: 'corinthian', color: 'bfb293' },
    { t: 'balcony', mass: 1, edge: 1, w: 15.6, depth: 0.8, y: 13.3, color: 'c2b698' },
    {
      t: 'portico',
      mass: 1,
      edge: 1,
      w: 7,
      depth: 2.4,
      h: 5.6,
      n: 4,
      r: 0.35,
      ped: 1.4,
      order: 'doric',
      color: 'b7aa8b'
    },
    { t: 'door', mass: 1, edge: 1, w: 2.8, h: 4.6, head: 'round', steps: 4 },
    {
      t: 'statue',
      at: [73,-6],
      deg: -90,
      y: 0,
      h: 2.3,
      wear: 'robe',
      pedestal: [1.6,3],
      stone: 'b0a488',
      color: '6d6a5e'
    },
    {
      t: 'statue',
      at: [73,5],
      deg: -90,
      y: 0,
      h: 2.3,
      wear: 'robe',
      pedestal: [1.6,3],
      stone: 'b0a488',
      color: '6d6a5e'
    },
    { t: 'box', near: 2, at: [71.72,1.4,-6.4], size: [0.1,8.4,2.6], color: 'e8e6de' },
    { t: 'box', near: 2, at: [71.72,1.4,5.4], size: [0.1,8.4,2.6], color: 'e8e6de' },
    { t: 'sign', mass: 1, edge: 1, text: 'MUSEUM FUR NATURKUNDE', h: 0.7, y: 20.7, w: 13, color: '4f4636' },
    { t: 'box', near: 1, at: [45,19.4,-0.5], size: [24,3,14], color: '98a2a4' },
    { t: 'box', near: 1, at: [45,22.4,-0.5], size: [23,1.2,12], slot: 'glass' }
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
