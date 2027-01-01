// Fort Edward Johnson: Fort Edward Johnson on Shenandoah Mountain: the Virginia historical marker W 149, a silver-white tablet with a black rim and a pointed crest on a post. The Confederate breastworks are only low earth ridges in the woods.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_edward_johnson',
  title: 'Fort Edward Johnson',
  anchor: [-79.3826607,38.3132402],
  heading: -0.3141592653589793,
  description: 'Fort Edward Johnson on Shenandoah Mountain: the Virginia historical marker W 149, a silver-white tablet with a black rim and a pointed crest on a post. The Confederate breastworks are only low earth ridges in the woods.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd9dad6' },
  mat: { wall: 'metal_painted' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,0.09],[1.25,0.08]], color: '8d908c' },
    { t: 'box', at: [0,1.2,0], size: [1.32,1.28,0.08], color: '232524', deg: 0 },
    { t: 'box', at: [0,1.25,0.015], size: [1.22,1.18,0.09], color: 'd9dad6', deg: 0 },
    { t: 'box', at: [0,2.47,0], size: [0.62,0.14,0.07], color: '232524', deg: 0 },
    { t: 'box', at: [0,2.6,0], size: [0.42,0.14,0.064], color: '232524', deg: 0 },
    { t: 'box', at: [0,2.73,0], size: [0.2,0.12,0.058], color: '232524', deg: 0 },
    { t: 'box', at: [0,2.55,0.06], size: [0.13,0.13,0.03], color: 'd9dad6', deg: 0 },
    {
      t: 'sign',
      text: 'W 149\nFORT\nEDWARD JOHNSON',
      at: [0,0.07],
      y: 1.9,
      h: 0.11,
      w: 1.1,
      d: 0.012,
      color: '1b1d1c',
      deg: 0
    },
    { t: 'box', at: [0,1.76,0.052], size: [1.02,0.028,0.012], color: '55585a', deg: 0, near: 2 },
    { t: 'box', at: [0,1.675,0.052], size: [1.02,0.028,0.012], color: '55585a', deg: 0, near: 2 },
    { t: 'box', at: [0,1.59,0.052], size: [1.02,0.028,0.012], color: '55585a', deg: 0, near: 2 },
    { t: 'box', at: [0,1.505,0.052], size: [1.02,0.028,0.012], color: '55585a', deg: 0, near: 2 },
    { t: 'box', at: [0,1.42,0.052], size: [1.02,0.028,0.012], color: '55585a', deg: 0, near: 2 },
    { t: 'box', at: [-0.12,1.335,0.052], size: [0.76,0.028,0.012], color: '55585a', deg: 0, near: 2 }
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
