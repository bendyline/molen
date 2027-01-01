// Monument Rocks (Kansas): Monument Rocks, chalk towers and thin walls up to about 20 m high that stand on open prairie in western Kansas. The rocks spread at the foot, narrow to a neck and end in a harder cap; one wall has a window worn through it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monument_rocks_kansas',
  title: 'Monument Rocks (Kansas)',
  anchor: [-100.7620576,38.7935016],
  heading: 0,
  description: 'Monument Rocks, chalk towers and thin walls up to about 20 m high that stand on open prairie in western Kansas. The rocks spread at the foot, narrow to a neck and end in a harder cap; one wall has a window worn through it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { base: 'd3c8ae', wall: 'd3c8ae', trim: 'c4b89d' },
  mat: { base: 'stone_limestone_weathered', wall: 'stone_limestone_weathered', trim: 'stone_limestone_weathered' },
  masses: [],
  parts: [
    {
      t: 'rock',
      at: [-37,9],
      w: 13,
      d: 10,
      h: 17,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 3,
      deg: 0,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-35,19],
      w: 23,
      d: 8,
      h: 13,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 31,
      deg: 45,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-26,14],
      w: 8,
      d: 7,
      h: 18.6,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 37,
      deg: 45,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-42,27],
      w: 7.4,
      d: 6,
      h: 10,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 43,
      deg: -8,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-30.6,25.2],
      w: 9,
      d: 6,
      h: 10.4,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 41,
      deg: -8,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-36.4,26],
      w: 12,
      d: 4.8,
      h: 4,
      shape: [[0,0.86],[0.3,1],[0.8,0.98],[1,0.84]],
      seed: 47,
      deg: -8,
      rough: 0.07,
      y: 6.2
    },
    {
      t: 'rock',
      at: [-20,36],
      w: 6,
      d: 5,
      h: 8.6,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 53,
      deg: 0,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-50,38],
      w: 16,
      d: 5,
      h: 8,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 21,
      deg: -25,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-21,-15],
      w: 13,
      d: 6.4,
      h: 10,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 59,
      deg: -15,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-42,64],
      w: 10,
      d: 8,
      h: 17,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 61,
      deg: -60,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-47,73],
      w: 20,
      d: 6.4,
      h: 12,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 5,
      deg: -62,
      rough: 0.11
    },
    { t: 'rock', at: [-52,82], w: 7, d: 5, h: 8, shape: 'crag', seed: 11, deg: 0, rough: 0.11 },
    {
      t: 'rock',
      at: [-70,95],
      w: 9,
      d: 6,
      h: 9,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 24,
      deg: 15,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-48,99],
      w: 8,
      d: 7,
      h: 14.6,
      shape: [[0,1.3],[0.12,1.08],[0.35,0.84],[0.6,0.62],[0.78,0.46],[0.86,0.44],[0.92,0.58],[1,0.48]],
      seed: 8,
      deg: 0,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-44,103],
      w: 9,
      d: 4,
      h: 6,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 45,
      deg: 35,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-76,127],
      w: 13,
      d: 10,
      h: 17,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 13,
      deg: 0,
      rough: 0.11
    },
    { t: 'rock', at: [-70,133], w: 7, d: 6, h: 9.4, shape: 'crag', seed: 19, deg: 0, rough: 0.11 },
    {
      t: 'rock',
      at: [-126,36],
      w: 14,
      d: 9,
      h: 14,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 71,
      deg: 15,
      rough: 0.11
    },
    {
      t: 'rock',
      at: [-119,39],
      w: 8,
      d: 5,
      h: 6,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 73,
      deg: 20,
      rough: 0.11
    },
    { t: 'rock', at: [-26,31], w: 3, d: 2.4000000000000004, h: 1.6, shape: 'boulder', seed: 70, deg: 0, near: 1 },
    { t: 'rock', at: [-52,12], w: 2.6, d: 2.08, h: 1.2, shape: 'boulder', seed: 71, deg: 40, near: 1 },
    { t: 'rock', at: [-28,6], w: 3.4, d: 2.72, h: 1.8, shape: 'boulder', seed: 72, deg: 80, near: 1 },
    { t: 'rock', at: [-45,45], w: 4, d: 3.2, h: 2, shape: 'boulder', seed: 73, deg: 120, near: 1 },
    { t: 'rock', at: [-38,70], w: 3, d: 2.4000000000000004, h: 1.4, shape: 'boulder', seed: 74, deg: 160, near: 1 },
    { t: 'rock', at: [-60,101], w: 3.4, d: 2.72, h: 1.7, shape: 'boulder', seed: 75, deg: 200, near: 1 },
    { t: 'rock', at: [-66,138], w: 2.8, d: 2.2399999999999998, h: 1.3, shape: 'boulder', seed: 76, deg: 240, near: 1 },
    { t: 'rock', at: [-113,42], w: 3, d: 2.4000000000000004, h: 1.5, shape: 'boulder', seed: 77, deg: 280, near: 1 }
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
