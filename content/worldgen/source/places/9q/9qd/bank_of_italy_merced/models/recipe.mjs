// The Mondo Building: The former Bank of Italy in Merced: a travertine-faced block with a giant order of columns framing tall entrance windows, a carved frieze, two floors of paired windows and a deep bracketed cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bank_of_italy_merced',
  title: 'The Mondo Building',
  anchor: [-120.48252683,37.30137583],
  heading: 23.962,
  description: 'The former Bank of Italy in Merced: a travertine-faced block with a giant order of columns framing tall entrance windows, a carved frieze, two floors of paired windows and a deep bracketed cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[34.28,11.22],[34.28,4.21],[16.12,3.7],[16.27,-11.18],[-33.99,-11.97],[-34.39,11.08]]}],
  parts: []
};

const design = {
  front: 5,
  tone: { wall: 'd3bf9c', trim: 'e0cfae', roof: '6c6a66', base: 'a8957a', glass: '2b3138', door: '33291f' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [8.6,4.2,4.2],
      face: {
        bay: 4.4,
        w: 2.2,
        h: 0.62,
        lights: [2,2],
        surround: 'flat',
        rows: { "0": { style: 'shop', bay: 4.4, w: 2.8, h: 0.8 } }
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      pilasters: { bay: 4.4, w: 0.85, d: 0.4, y: 0.8, under: 8.6 },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: [5,0], ys: [7.7], h: 0.9, d: 0.3, color: 'cbb28c' },
    { t: 'column', at: [-32.2,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-27.800000000000004,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-23.400000000000002,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-19,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-14.600000000000001,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-10.200000000000003,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-5.800000000000001,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [-1.3999999999999986,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [3,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [7.399999999999999,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [11.799999999999997,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [16.200000000000003,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [20.6,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [25,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [29.400000000000006,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'column', at: [33.8,11.85], h: 7.6, r: 0.42, order: 'corinthian' },
    { t: 'door', mass: 0, edge: 5, w: 2.4, h: 4.2 }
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
