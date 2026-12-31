// Bank of California Building: The Bank of California at 400 California Street: a grey granite temple with a ring of giant Corinthian columns before tall windows, a deep cornice, and the pale banded office tower standing behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bank_of_california_building_san_francisco',
  title: 'Bank of California Building',
  anchor: [-122.4014777,37.7933152],
  heading: -9.462,
  description: 'The Bank of California at 400 California Street: a grey granite temple with a ring of giant Corinthian columns before tall windows, a deep cornice, and the pale banded office tower standing behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-13.94,19.74],[13.09,19.69],[12.98,17.52],[13.9,17.68],[13.91,-19.64],[-13.79,-19.95]] },
    {
      ring: [[-45.33,-8.7],[-43.16,-8.81],[-43.19,-7.15],[-45.1,-7.22],[-45.09,7.12],[-43.43,7.17],[-43.55,17.91],[-18.72,18.22],[-18.8,14.38],[-14.03,14.46],[-13.91,-13.51],[-14.61,-13.63],[-14.53,-19.83],[-43.19,-20.06],[-43.04,-12.38],[-45.44,-12.31]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b9b6ae', trim: 'cac7bf', base: '98958e', roof: '68666a', glass: '2b333c', door: '2e281f' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-13.8,18],[12.2,18],[12.2,-18.2],[-13.8,-18.2]] },
      h: 17.5,
      floors: 1,
      face: { style: 'arched', bay: 4.1, w: 2.2, h: 0.72, sillAt: 0.14, lights: [3,6] },
      faces: { "2": 'blank', "3": 'blank' },
      base: { h: 2.2, out: 1.9, color: '98958e' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 17.5,
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      corniceScale: 2.4,
      dentils: true,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: 'plan:1',
      h: 89,
      floors: 23,
      color: 'bab7ae',
      face: { bay: 2.3, w: 1.35, h: 0.6, surround: 'none', sill: false },
      courses: false,
      base: { h: 5, out: 0.1 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1.2 }
    }
  ],
  parts: [
    { t: 'column', at: [-12.7,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [-8.54,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [-4.38,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [-0.22,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [3.94,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [8.1,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [12.26,18.95], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,-18.4], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,-14.28], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,-10.16], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,-6.04], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,-1.92], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,2.2], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,6.32], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,10.44], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'column', at: [13.1,14.56], y: 2.2, h: 15.3, r: 0.78, order: 'corinthian' },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 5.5, y: 2.2 },
    { t: 'steps', mass: 0, edge: 0, n: 7, w: 12, h: 2.2, out: 3.2 }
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
