// Loltun Cave: Loltun Cave: a narrow shadowed entrance beneath a near vertical pale limestone face, with long root bundles hanging at its right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'loltun_cave',
  title: 'Loltun Cave',
  anchor: [-89.455793,20.253559],
  heading: 31,
  description: 'Loltun Cave: a narrow shadowed entrance beneath a near vertical pale limestone face, with long root bundles hanging at its right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'd7c8af', wall: '465027' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '465027',
      toward: [-0.42,-0.9],
      w: 2.8,
      h: 3.7,
      wide: 13,
      high: 7.4,
      arch: 2,
      skew: 0.2,
      stain: '807767',
      ledges: 0.4,
      seed: 13
    },
    {
      t: 'rods',
      lines: [[[1.2,0.1,-0.6],[1.35,5.6,1],0.05],[[1.5,0.1,-0.7],[1.55,5.8,0.9],0.04],[[1.8,0.1,-0.5],[1.7,5.4,1],0.06]],
      color: '63573e',
      slot: 'paint'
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
