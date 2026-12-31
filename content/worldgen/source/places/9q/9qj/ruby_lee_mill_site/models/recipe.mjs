// Ruby Lee Mill Site: The Ruby Lee mill site among granite boulders in the Mojave: a great rounded rock painted with the words Ruby Lee 1935 mill site, a small roofless shed of mortared fieldstone with old machinery, cracked concrete floors with a step, and a stone-lined well.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ruby_lee_mill_site',
  title: 'Ruby Lee Mill Site',
  anchor: [-115.87,33.97],
  heading: 0,
  description: 'The Ruby Lee mill site among granite boulders in the Mojave: a great rounded rock painted with the words Ruby Lee 1935 mill site, a small roofless shed of mortared fieldstone with old machinery, cracked concrete floors with a step, and a stone-lined well.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.7,
    z: -12,
    step: 6,
    nx: 7,
    h: [-1.4,-0.1,1.1,2.4,3.6,4.5,5.2,-2.2,-1,0.2,1.4,2.7,3.6,4.2,-3.1,-2,-0.8,0.5,1.8,2.7,3.2,-4.6,-3.6,-2.6,-1.4,-0.2,0.6,1.1,-6.4,-5.5,-4.7,-3.6,-2.6,-1.9,-1.3]
  }
};

const design = {
  tone: { wall: '8d8478', base: 'b0a999' },
  mat: { wall: 'stone_drywall', base: 'concrete_plain' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.4,"hidden":true}],
  parts: [
    {
      t: 'sculpt',
      at: [6.5,-1],
      y: -0.4,
      h: 4.9,
      color: '7a6254',
      detail: 1.4,
      shapes: [
        { ball: [0,1.3,0], r: [2.9,2.4,2.3] },
        { ball: [-0.15,3,-0.2], r: [2,1.9,1.7], k: 0.7 },
        { box: [0,2.5,3.1], size: [8,7,2.9], round: 0.05, cut: true }
      ]
    },
    {
      t: 'sign',
      at: [6.45,0.7],
      deg: 0,
      y: 1.3,
      h: 0.42,
      text: 'RUBY LEE\n1935\nMILL SITE',
      color: 'e2dccc',
      w: 3.4,
      weight: 0.16,
      gap: 0.2
    },
    { t: 'wall', path: [[-6.6,-0.6],[-7.8,-0.6],[-7.8,-4.4],[-2.8,-4.4],[-2.8,-0.6],[-4,-0.6]], h: 2.3, thick: 0.6 },
    { t: 'box', at: [-5.3,2.3,-0.6], size: [3.4,0.2,0.7], color: '77706a' },
    {
      t: 'rods',
      lines: [
        [[-5.6,0,-2],[-4.9,1.9,-2.6],0.09],
        [[-4.6,0,-1.8],[-5.2,1.5,-2.8],0.07],
        [[-6,0.9,-2.4],[-4.4,0.9,-2.4],0.12]
      ],
      color: '6a3e2a',
      near: 1
    },
    { t: 'turned', at: [-5.3,-2.6], color: '5c4436', layers: [[0,0.5],[0.9,0.5],[1.3,0.28],[1.5,0.1]] },
    { t: 'box', at: [-1.6,-0.3,2.4], size: [7.4,0.65,4.6], color: 'b0a999' },
    { t: 'box', at: [-1.2,-0.3,5.05], size: [1.8,0.48,0.7], color: 'a59d8c' },
    {
      t: 'turned',
      at: [-9.5,4],
      color: 'c4bdac',
      layers: [[-0.2,1.45],[0.8,1.4],[0.92,1.2],[0.8,1],[0.05,0.95],[0.04,0]]
    },
    { t: 'rock', at: [0.8,-5.2], w: 4.4, d: 3, h: 2.6, shape: 'boulder', color: 'ab9580', seed: 3, rough: 0.1 },
    { t: 'rock', at: [4.2,-5.6], w: 3.8, d: 3.4, h: 3.4, shape: 'boulder', color: 'ab9580', seed: 8, rough: 0.1 },
    { t: 'rock', at: [-10,-4], w: 3.6, d: 3, h: 2.2, shape: 'boulder', color: 'b7a28c', seed: 5, rough: 0.1 },
    { t: 'rock', at: [10.4,-2.4], w: 2.8, d: 2.4, h: 1.8, shape: 'boulder', color: 'b7a28c', seed: 11, rough: 0.1 },
    { t: 'rock', at: [-1.2,-7], w: 2.6, d: 2, h: 1.5, shape: 'boulder', color: 'ab9580', seed: 2, rough: 0.1 },
    { t: 'rock', at: [3.6,3.4], w: 0.9, d: 0.8, h: 0.5, shape: 'boulder', color: '8d8478', seed: 4, rough: 0.1 },
    { t: 'rock', at: [2.9,4.3], w: 0.6, d: 0.6, h: 0.35, shape: 'boulder', color: 'b0a999', seed: 9, rough: 0.1 }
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
