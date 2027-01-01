// Twohy Building: The 1917 Twohy Building at First Street and Paseo de San Antonio in San Jose: a five-storey block faced in pale glazed terracotta, triple windows between slim piers, storefronts below and a bracketed green cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'twohy_building',
  title: 'Twohy Building',
  anchor: [-121.8877186,37.33292023],
  heading: -30.735,
  description: 'The 1917 Twohy Building at First Street and Paseo de San Antonio in San Jose: a five-storey block faced in pale glazed terracotta, triple windows between slim piers, storefronts below and a bracketed green cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-21.53,10.29],[-12.9,10.18],[-12.86,9.64],[-7.65,9.7],[-7.64,3.64],[15.37,3.51],[15.35,9.57],[21.42,9.58],[21.42,-9.47],[21.02,-9.71],[20.97,-10.57],[-21.74,-10.28]]
    }
  ],
  parts: []
};

const design = {
  front: 11,
  ground: false,
  tone: { wall: 'd9d6c8', trim: 'e4e1d4', roof: '6f6d66', base: 'b9b4a4', glass: '39464a', door: '33302a' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 21.5,
      floors: [5.1,4.1,4.1,4.1,4.1],
      face: {
        style: 'classical',
        bay: 6.4,
        w: 4.7,
        h: 0.68,
        lights: [3,2],
        surround: 'flat',
        trim: 'e6e3d6',
        frame: '3d423c',
        head: 'flat',
        sill: true,
        rows: { "0": { style: 'shop', bay: 6.4, w: 5, h: 0.7, frame: '2c2a26', glass: '2a3036' } }
      },
      faces: { "7": 'blank', "8": 'blank', "9": 'blank' },
      courses: [1,4],
      pilasters: { bay: 6.4, w: 0.7, d: 0.28, y: 5.1, caps: true, edges: [10,11,0] },
      base: { h: 0.6, out: 0.1 },
      cornice: 'classical',
      corniceScale: 1.5,
      corniceColor: '8fa292',
      dentils: true,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 11, u: 0.4, y: 3.5, w: 11, depth: 1.2, color: '6e2c2a' },
    { t: 'door', mass: 0, edge: 11, u: 0.84, w: 2, h: 3.6, head: 'round', surround: 'arch' }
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
