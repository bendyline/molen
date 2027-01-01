// Boho Caves: Boho Caves: the angular dark entrance under blocky level limestone beds, with a brown stream before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'boho_caves',
  title: 'Boho Caves',
  anchor: [-7.8019,54.3468],
  heading: -144,
  description: 'Boho Caves: the angular dark entrance under blocky level limestone beds, with a brown stream before it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -11.5,
    z: -21.1,
    step: 6,
    nx: 5,
    h: [4.3,4.4,4.5,4.5,4.6,3.1,3.1,3.2,3.3,3.3,1.9,1.9,1.9,2,2.1,0.6,0.7,0.7,0.7,0.8,-0.6,-0.6,-0.6,-0.6,-0.6,-1.9,-1.9,-2,-1.9,-1.9,-3.1,-3.2,-3.3,-3.3,-3.2]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: '726757', wall: '43572b' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '43572b',
      toward: [0,1],
      w: 3.9,
      h: 3.75,
      wide: 15,
      high: 7.6,
      arch: 7,
      beds: 3,
      bed: 0.9,
      stain: '9b9179',
      ledges: 0.45,
      seed: 15,
      stream: { w: 2.6, color: '564d47', out: 7 }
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
