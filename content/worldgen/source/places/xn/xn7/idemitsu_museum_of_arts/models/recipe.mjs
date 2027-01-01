// Idemitsu Museum of Arts: The old Imperial Theatre building at Marunouchi, where the Idemitsu Museum of Arts kept its galleries on the ninth floor until 2024: a brown block of nine storeys with close upright fins, a dark top storey under a thin projecting roof, a tall black sign strip on one corner and a roof house behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'idemitsu_museum_of_arts',
  title: 'Idemitsu Museum of Arts',
  anchor: [139.76075,35.67652778],
  heading: -74,
  description: 'The old Imperial Theatre building at Marunouchi, where the Idemitsu Museum of Arts kept its galleries on the ninth floor until 2024: a brown block of nine storeys with close upright fins, a dark top storey under a thin projecting roof, a tall black sign strip on one corner and a roof house behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '74574a', trim: '3b3a3c', roof: '6a6864', base: '6e4438', glass: '2c3438', door: '2a2624' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: { rect: [0,0,62,50,0] },
      h: 4.8,
      floors: 1,
      color: '7a4a3c',
      face: { style: 'shop', bay: 4.4, w: 3.2, h: 0.74, frame: '2e2a28' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'band',
      corniceColor: '3b3a3c',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,61.7,49.7,0] },
      y: 4.8,
      h: 30,
      floors: 8,
      face: { style: 'modern', bay: 1.9, w: 1.25, h: 0.7, frame: '4a3c34', surround: 'none', glass: '2c3438' },
      base: false,
      cornice: 'band',
      corniceColor: '3b3a3c',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,59,47,0] },
      y: 34.8,
      h: 4,
      floors: 1,
      color: '3b3a3c',
      face: { style: 'modern', bay: 3.2, w: 2.6, h: 0.66, frame: '4a3c34', surround: 'none', glass: '2c3438' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,63,51,0] },
      y: 38.8,
      h: 0.5,
      color: '3b3a3c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-14,10,22,18,0] },
      y: 39.3,
      h: 7,
      floors: 2,
      color: 'b9b6ae',
      face: { style: 'modern', bay: 4, w: 1.25, h: 0.7, frame: '4a3c34', surround: 'none', glass: '2c3438' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'fins', mass: 1, edge: 0, bay: 1.9, w: 0.16, depth: 0.4, y: 0.2, h: 29.4, color: '9a7a66', near: 1 },
    { t: 'fins', mass: 1, edge: 1, bay: 1.9, w: 0.16, depth: 0.4, y: 0.2, h: 29.4, color: '9a7a66', near: 1 },
    { t: 'fins', mass: 1, edge: 2, bay: 1.9, w: 0.16, depth: 0.4, y: 0.2, h: 29.4, color: '9a7a66', near: 1 },
    { t: 'fins', mass: 1, edge: 3, bay: 1.9, w: 0.16, depth: 0.4, y: 0.2, h: 29.4, color: '9a7a66', near: 1 },
    { t: 'box', at: [29.4,12,-25.55], size: [3,24,0.5], color: '1e1e20' },
    { t: 'canopy', mass: 0, edge: 2, y: 4.2, w: 26, depth: 2.2, color: '3b3a3c' },
    {
      t: 'rods',
      color: '8a8c90',
      near: 1,
      lines: [[[-19,46.3,6],[-19,51,6],0.08],[[-15,46.3,6],[-15,51,6],0.08],[[-11,46.3,6],[-11,51,6],0.08]]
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
