// Rand Club: The Rand Club in central Johannesburg: a five-storey Edwardian clubhouse with a rusticated stone ground floor, giant columns across the middle storeys, balconies and a heavy cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rand_club',
  title: 'Rand Club',
  anchor: [28.04100772,-26.20589753],
  heading: -7.125,
  description: 'The Rand Club in central Johannesburg: a five-storey Edwardian clubhouse with a rusticated stone ground floor, giant columns across the middle storeys, balconies and a heavy cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'b39377', trim: 'd9caa8', roof: '69625a', base: 'bfae8e', glass: '2e3438', door: '3a2a1e', wall2: 'c9b794' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [8.55,0,46.9,45.6,0] },
      h: 22.6,
      floors: [5.4,4.8,4.4,4.2,3.4],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.55,
        h: 0.64,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 2.1, h: 0.62, head: 'round' },
          "1": { surround: 'pediment', h: 0.68 },
          "2": { head: 'segment', surround: 'hood' },
          "3": { head: 'round', surround: 'arch' },
          "4": { w: 1.1, h: 0.5 }
        }
      },
      courses: [1,2,4],
      base: { h: 1.2, out: 0.2 },
      cornice: 'classical',
      corniceScale: 1.25,
      dentils: true,
      roof: { type: 'flat', parapet: 1.3 }
    },
    {
      of: { rect: [-23.4,0,17,44.4,0] },
      h: 14.4,
      floors: [5.4,4.8,4.2],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.55,
        h: 0.64,
        surround: 'flat',
        lights: [2,3],
        rows: {
          "0": { style: 'arched', bay: 4.1, w: 2.1, h: 0.62, head: 'round' },
          "1": { surround: 'pediment', h: 0.68 },
          "2": { head: 'segment', surround: 'hood' },
          "3": { head: 'round', surround: 'arch' },
          "4": { w: 1.1, h: 0.5 }
        }
      },
      courses: [1],
      base: { h: 1.2, out: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.6,2.5,3.4,4.3], h: 0.14, out: 0.07, color: 'd9caa8' },
    { t: 'bands', mass: 0, ys: [5.25,14.5], h: 0.55, out: 0.55, color: 'd9caa8' },
    {
      t: 'colonnade',
      mass: 0,
      edges: [1],
      y: 5.8,
      h: 8.6,
      depth: 0.75,
      bay: 4.1,
      r: 0.34,
      order: 'ionic',
      beam: 0.5,
      roof: 0,
      open: 0.25,
      color: 'd9caa8'
    },
    {
      t: 'colonnade',
      mass: 0,
      edges: [0],
      y: 5.8,
      h: 8.6,
      depth: 0.75,
      bay: 4.1,
      r: 0.34,
      order: 'ionic',
      beam: 0.5,
      roof: 0,
      open: 0.25,
      color: 'd9caa8'
    },
    { t: 'front', mass: 0, edge: 0, u: 0.1, w: 7, h: 2.9, shape: 'triangle', thick: 0.6 },
    { t: 'front', mass: 0, edge: 0, u: 0.9, w: 7, h: 2.9, shape: 'triangle', thick: 0.6 },
    { t: 'front', mass: 0, edge: 1, u: 0.92, w: 7, h: 2.9, shape: 'triangle', thick: 0.6 },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.2, head: 'round', surround: true, steps: 3 },
    { t: 'balcony', mass: 0, edge: 0, w: 14, depth: 0.9, y: 10.4 },
    { t: 'balcony', mass: 0, edge: 1, w: 26, depth: 0.9, y: 10.4 },
    { t: 'sign', text: 'RAND CLUB', mass: 0, edge: 0, h: 0.42, y: 4.55, color: '3a2a1e' }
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
