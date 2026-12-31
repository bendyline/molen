// Caverna Aroe Jari: Caverna Aroe Jari: a very long shallow arch, about 60 m by 10 m, in sandstone, with a flooded margin.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caverna_aroe_jari',
  title: 'Caverna Aroe Jari',
  anchor: [-55.478554,-15.600816],
  heading: -45,
  description: 'Caverna Aroe Jari: a very long shallow arch, about 60 m by 10 m, in sandstone, with a flooded margin.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -52.8,
    z: -45.6,
    step: 6,
    nx: 19,
    h: [-2.5,-2.6,-2.6,-2.5,-2.1,-1.8,-1.5,-1.3,-1.2,-0.8,-0.5,-0.4,-0.3,0,0.3,0.6,0.7,0.6,0.3,-2.5,-2.5,-2.4,-2.2,-1.7,-1.2,-1,-0.8,-0.6,-0.3,0,0.2,0.3,0.5,0.8,1.1,1,0.8,0.6,-2.6,-2.5,-2.2,-1.9,-1.4,-0.9,-0.4,-0.3,-0.1,0.2,0.6,0.7,0.8,1,1.4,1.4,1.2,1,0.8,-2.9,-2.6,-2.2,-1.7,-1.3,-0.7,-0.3,0.1,0.3,0.6,0.8,1,1.2,1.4,1.6,1.6,1.4,1.2,1,-3.1,-2.8,-2.3,-1.7,-1.2,-0.7,-0.3,0.2,0.6,0.7,0.8,1.1,1.4,1.6,1.6,1.6,1.6,1.4,1.1,-3.4,-3,-2.5,-2,-1.3,-0.7,-0.3,0.2,0.4,0.7,0.8,1.1,1.3,1.5,1.6,1.6,1.6,1.6,1.4,-3.6,-3.4,-2.9,-2.2,-1.5,-0.9,-0.3,-0.1,0.2,0.4,0.7,0.9,1.1,1.3,1.5,1.6,1.6,1.6,1.6,-3.9,-3.6,-3.1,-2.4,-1.8,-1.1,-0.6,-0.3,-0.1,0.2,0.4,0.7,0.9,1.1,1.3,1.5,1.6,1.6,1.6,-4.1,-3.7,-3.2,-2.7,-2,-1.6,-1.1,-0.6,-0.3,-0.1,0.1,0.3,0.7,0.9,1.1,1.3,1.5,1.6,1.5,-4.3,-4,-3.5,-2.9,-2.5,-2,-1.6,-1.1,-0.8,-0.6,-0.4,-0.1,0.3,0.7,0.9,1.1,1.3,1.5,1.5,-4.8,-4.3,-3.8,-3.3,-2.8,-2.4,-2,-1.6,-1.3,-1.1,-1,-0.6,-0.2,0.3,0.7,0.9,1.1,1.3,1.5,-5.2,-4.8,-4.1,-3.5,-3,-2.7,-2.4,-2.1,-1.8,-1.6,-1.5,-1.1,-0.6,-0.2,0.3,0.7,0.9,1.1,1.3,-5.7,-5,-4.3,-3.6,-3.1,-2.9,-2.7,-2.4,-2.2,-2,-1.8,-1.5,-1.1,-0.6,-0.2,0.3,0.7,0.9,1.1]
  }
};

const design = {
  mat: { base: 'stone_sandstone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'b4926f', wall: '465d34' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '465d34',
      toward: [-0.35,0.94],
      w: 60,
      h: 10,
      wide: 104,
      high: 17,
      arch: 2.8,
      beds: 2,
      stain: '766354',
      ledges: 0.5,
      seed: 11,
      stream: { w: 21, x: -4, color: '496e72', out: 16 }
    }
  ],
  bury: 1.26
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
