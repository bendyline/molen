// Harriet Beecher Stowe House (Cincinnati, Ohio): The Stowe House on Gilbert Avenue in Cincinnati: a plain two-storey house painted ochre yellow, green shutters at its windows, a white door with sidelights, a low side-gabled roof with chimneys at both ends and lower wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'harriet_beecher_stowe_house_cincinnati_ohio',
  title: 'Harriet Beecher Stowe House (Cincinnati, Ohio)',
  anchor: [-84.48733181,39.13314164],
  heading: 2.49,
  description: 'The Stowe House on Gilbert Avenue in Cincinnati: a plain two-storey house painted ochre yellow, green shutters at its windows, a white door with sidelights, a low side-gabled roof with chimneys at both ends and lower wings behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'd3bb78', trim: 'ece8dc', roof: '5c5650', base: '8d8070', glass: '2c353c', door: 'ece9e0' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-7.449999999999999,-0.20000000000000018,8.5,13.6,0] },
      h: 6.5,
      floors: 2,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 23, dir: 90, over: 0.3, gableColor: 'd3bb78' }
    },
    {
      of: { rect: [0,-0.20000000000000018,6.4,13.4,0] },
      y: 0.02,
      h: 5.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.55, frame: 'ece8dc', shutters: { color: '2f5240', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.25, gableColor: 'd3bb78' }
    },
    {
      of: { rect: [7.35,-2.9000000000000004,8.3,8,0] },
      y: 0.02,
      h: 5.2,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1, h: 0.5, frame: 'ece8dc', shutters: { color: '2f5240', kind: 'louvre' } },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.3,
      y: 4,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.9,
      y: 4,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 1.4124999999999996,
      y: 3.98,
      w: 0.525,
      h: 1.74,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 3, x: 3.1875, y: 3.98, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 5.0125, y: 3.98, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 6.7875000000000005,
      y: 3.98,
      w: 0.525,
      h: 1.74,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 10.8,
      y: 4,
      w: 1.7,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'eeeae0'
    },
    { t: 'relief', mass: 0, edge: 3, x: 9.425, y: 3.98, w: 0.85, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 0, edge: 3, x: 12.175, y: 3.98, w: 0.85, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 2.3,
      y: 0.85,
      w: 1.05,
      h: 1.85,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 1.4124999999999996,
      y: 0.83,
      w: 0.525,
      h: 1.8900000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 3.1875,
      y: 0.83,
      w: 0.525,
      h: 1.8900000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 10.8,
      y: 0.85,
      w: 1.7,
      h: 1.85,
      head: 'flat',
      surround: 'flat',
      lights: [4,4],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 9.425,
      y: 0.83,
      w: 0.85,
      h: 1.8900000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 3,
      x: 12.175,
      y: 0.83,
      w: 0.85,
      h: 1.8900000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'door', mass: 0, edge: 3, x: 6.1, y: 0.5, w: 1.15, h: 2.5, color: 'ece9e0', lights: [2,3], steps: 3 },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 5.25,
      y: 0.8,
      w: 0.34,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [1,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 6.949999999999999,
      y: 0.8,
      w: 0.34,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [1,4],
      frame: 'eeeae0'
    },
    { t: 'relief', mass: 0, edge: 3, x: 6.1, y: 3.15, w: 2.4, h: 0.25, d: 0.2, color: 'ece8dc' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.2,
      y: 4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.2,
      y: 4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 1.3125,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 3.0875000000000004,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 5.3125,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 7.0875,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 2.2,
      y: 0.9,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 6.2,
      y: 0.9,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    { t: 'relief', mass: 0, edge: 0, x: 1.3125, y: 0.88, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 0,
      x: 3.0875000000000004,
      y: 0.88,
      w: 0.525,
      h: 1.74,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 0, x: 5.3125, y: 0.88, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 7.0875, y: 0.88, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 2.2,
      y: 4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 6.2,
      y: 4,
      w: 1.05,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 1.3125,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 3.0875000000000004,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 5.3125,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 7.0875,
      y: 3.98,
      w: 0.525,
      h: 1.6400000000000001,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 2.2,
      y: 0.9,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 6.2,
      y: 0.9,
      w: 1.05,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [2,3],
      frame: 'eeeae0'
    },
    { t: 'relief', mass: 0, edge: 2, x: 1.3125, y: 0.88, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 3.0875000000000004,
      y: 0.88,
      w: 0.525,
      h: 1.74,
      d: 0.07,
      color: '2f4a37',
      near: 1
    },
    { t: 'relief', mass: 0, edge: 2, x: 5.3125, y: 0.88, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'relief', mass: 0, edge: 2, x: 7.0875, y: 0.88, w: 0.525, h: 1.74, d: 0.07, color: '2f4a37', near: 1 },
    { t: 'chimneys', at: [[-7.4,-6.6,10,1.3,0.6],[-7.4,6.2,10,1.3,0.6]], color: 'd3bb78', pots: 0 }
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
