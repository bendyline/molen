// Fugaku Wind Cave: Fugaku Wind Cave: steps with brown handrails go down to a very low mouth in dark lava under green growth.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fugaku_wind_cave',
  title: 'Fugaku Wind Cave',
  anchor: [138.6575,35.4775],
  heading: -148,
  description: 'Fugaku Wind Cave: steps with brown handrails go down to a very low mouth in dark lava under green growth.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '615b50', wall: '3b5130' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '3b5130',
      toward: [0.66,0.75],
      w: 3.1,
      h: 1.9,
      wide: 12,
      high: 3.4,
      arch: 2.6,
      stain: '453e37',
      ledges: 0.7,
      seed: 29
    },
    {
      t: 'rods',
      lines: [
        [[-0.9,0.9,0.7],[0.9999999999999998,0.9,2.9],0.04],
        [[-0.9,0,0.7],[-0.9,0.9,0.7],0.035],
        [[0.050000000000000044,0,1.8],[0.050000000000000044,0.9,1.8],0.035],
        [[0.9999999999999998,0,2.9],[0.9999999999999998,0.9,2.9],0.035],
        [[1.7000000000000002,0.9,0.7],[3.5999999999999996,0.9,2.9],0.04],
        [[1.7000000000000002,0,0.7],[1.7000000000000002,0.9,0.7],0.035],
        [[2.6500000000000004,0,1.8],[2.6500000000000004,0.9,1.8],0.035],
        [[3.5999999999999996,0,2.9],[3.5999999999999996,0.9,2.9],0.035]
      ],
      color: '704238',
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
