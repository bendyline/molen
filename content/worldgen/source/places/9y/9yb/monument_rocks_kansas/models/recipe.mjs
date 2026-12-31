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
      at: [-34,14],
      w: 13,
      d: 10,
      h: 17,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 3,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [-10,18],
      w: 8,
      d: 7,
      h: 14.6,
      shape: [[0,1.3],[0.12,1.08],[0.35,0.84],[0.6,0.62],[0.78,0.46],[0.86,0.44],[0.92,0.58],[1,0.48]],
      seed: 8,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-2.4,17.4],
      w: 13,
      d: 5,
      h: 8,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 5,
      rough: 0.1
    },
    { t: 'rock', at: [6.6,16.8], w: 6, d: 5.4, h: 9.4, shape: 'crag', seed: 11, rough: 0.12 },
    {
      t: 'rock',
      at: [-52,8],
      w: 16,
      d: 6,
      h: 9,
      deg: 24,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 21,
      rough: 0.13
    },
    {
      t: 'rock',
      at: [-64,1],
      w: 9,
      d: 6,
      h: 12,
      deg: 24,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 24,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [18,-30],
      w: 30,
      d: 7.4,
      h: 13,
      deg: -8,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 31,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [35,-33],
      w: 12,
      d: 9.4,
      h: 18.6,
      deg: -8,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 37,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [-4,-26.6],
      w: 9,
      d: 6,
      h: 10.4,
      deg: -8,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 41,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [-15.4,-24.8],
      w: 7.4,
      d: 6,
      h: 10,
      deg: -8,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 43,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [-9.8,-25.8],
      y: 6.2,
      w: 12,
      d: 4.8,
      h: 4,
      deg: -8,
      shape: [[0,0.86],[0.3,1],[0.8,0.98],[1,0.84]],
      seed: 47,
      rough: 0.07
    },
    {
      t: 'rock',
      at: [-25.4,-23],
      w: 5,
      d: 4.4,
      h: 8.6,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 53,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [56,-40],
      w: 18,
      d: 7,
      h: 11,
      deg: 14,
      shape: [[0,1.12],[0.15,1],[0.4,0.92],[0.7,0.87],[0.85,0.85],[0.93,0.89],[1,0.8]],
      seed: 59,
      rough: 0.12
    },
    {
      t: 'rock',
      at: [70,-36],
      w: 9,
      d: 7.4,
      h: 14,
      deg: 14,
      shape: [[0,1.2],[0.12,1.02],[0.3,0.86],[0.52,0.74],[0.72,0.66],[0.84,0.62],[0.91,0.72],[1,0.62]],
      seed: 61,
      rough: 0.12
    },
    { near: 1, t: 'rock', at: [-26,22], w: 3, d: 2.4000000000000004, h: 1.6, shape: 'boulder', seed: 70, deg: 0 },
    { near: 1, t: 'rock', at: [14,22], w: 2.6, d: 2.08, h: 1.2, shape: 'boulder', seed: 71, deg: 40 },
    { near: 1, t: 'rock', at: [2,-20], w: 3.4, d: 2.72, h: 1.8, shape: 'boulder', seed: 72, deg: 80 },
    { near: 1, t: 'rock', at: [44,-26], w: 4, d: 3.2, h: 2, shape: 'boulder', seed: 73, deg: 120 },
    { near: 1, t: 'rock', at: [28,-22], w: 3, d: 2.4000000000000004, h: 1.4, shape: 'boulder', seed: 74, deg: 160 },
    { near: 1, t: 'rock', at: [-44,17], w: 3.4, d: 2.72, h: 1.7, shape: 'boulder', seed: 75, deg: 200 },
    { near: 1, t: 'rock', at: [62,-29], w: 2.8, d: 2.2399999999999998, h: 1.3, shape: 'boulder', seed: 76, deg: 240 }
  ],
  bury: 2.5
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
