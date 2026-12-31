// The Fresno Bee Building: The 1922 Fresno Bee building: orange brick over a banded tan base, three tall round-headed windows above three lower arches on the front, small windows along the sides and a bracketed cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fresno_bee_building',
  title: 'The Fresno Bee Building',
  anchor: [-119.79510324,36.74054719],
  heading: 48.918,
  description: 'The 1922 Fresno Bee building: orange brick over a banded tan base, three tall round-headed windows above three lower arches on the front, small windows along the sides and a bracketed cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.41,22.84],[22.24,19.19],[22.12,7.66],[10.93,7.75],[9.9,-14.73],[26.22,-14.16],[26.07,-23.81],[-25.97,-23.47],[-25.98,-6.34],[-9.73,-6.78],[-8.74,20.12],[-5.79,23.65]]
    }
  ],
  parts: []
};

const design = {
  front: 11,
  ground: false,
  tone: { wall: 'a8704a', trim: 'd2c2a0', roof: '75716a', base: 'b79a74', glass: '34414a', door: '2c2a24' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.8,
      floors: 1,
      slot: 'base',
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.8,
        h: 0.66,
        lights: [2,3],
        surround: 'flat',
        trim: 'd2c2a0',
        frame: '35383a',
        head: 'flat'
      },
      faces: {
        "11": {
          style: 'arched',
          bay: 6.6,
          n: 3,
          w: 3.4,
          h: 0.84,
          sillAt: 0.02,
          edge: 2,
          lights: [3,4],
          surround: 'arch',
          trim: 'd2c2a0',
          frame: '2f2e2a'
        }
      },
      base: { h: 0.7, out: 0.15 },
      courses: [],
      cornice: 'band',
      corniceColor: 'd2c2a0',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.1,
      y: 6.8,
      h: 11.4,
      floors: [3.6,4.2,3.6],
      face: {
        style: 'classical',
        bay: 3.6,
        w: 1.6,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        trim: 'd2c2a0',
        frame: '35383a',
        head: 'flat'
      },
      faces: { "11": 'blank' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.8,
      corniceColor: 'c6ac82',
      dentils: true,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'bands', ys: [1.6,2.8,4,5.2], h: 0.22, out: 0.07, color: '9c8160', near: 2 },
    {
      t: 'window',
      mass: 1,
      edge: 11,
      u: 0.2,
      y: 0.9,
      w: 3.3,
      h: 9,
      head: 'round',
      frame: '33506a',
      glass: '35546c',
      surround: 'arch',
      trim: 'd2c2a0',
      lights: [3,6]
    },
    {
      t: 'window',
      mass: 1,
      edge: 11,
      u: 0.5,
      y: 0.9,
      w: 3.3,
      h: 9,
      head: 'round',
      frame: '33506a',
      glass: '35546c',
      surround: 'arch',
      trim: 'd2c2a0',
      lights: [3,6]
    },
    {
      t: 'window',
      mass: 1,
      edge: 11,
      u: 0.8,
      y: 0.9,
      w: 3.3,
      h: 9,
      head: 'round',
      frame: '33506a',
      glass: '35546c',
      surround: 'arch',
      trim: 'd2c2a0',
      lights: [3,6]
    },
    { t: 'window', mass: 1, edge: 10, y: 4, w: 1.6, h: 2.4 }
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
