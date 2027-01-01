// Kawgun Cave: Kawgun Cave: a broad overhang in an orange limestone cliff.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kawgun_cave',
  title: 'Kawgun Cave',
  anchor: [97.58568127,16.82312952],
  heading: -27,
  description: 'Kawgun Cave: a broad overhang in an orange limestone cliff.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.5,
    z: -24.3,
    step: 6,
    nx: 9,
    h: [28.2,24.1,19.8,15.8,12.3,9.5,5.1,0.3,-4.1,30.2,26.3,21.9,17.7,13.8,9.6,3.9,-1.1,-5.7,32,28.4,23.6,19.2,15,9.1,2.9,-2.6,-7.2,33.8,29.6,24.9,20.3,15.1,8,1.5,-4.5,-8.4,35.6,30.7,26,21.3,14.2,6.5,-0.5,-5.9,-9.6,36.3,31.8,27,21.3,13.4,5.6,-2.1,-7.2,-10.9,34.8,31.3,27.6,20.5,12.5,4.7,-2,-6.8,-11.5,33.4,30,25.5,18.7,11.4,3.6,-1.6,-6.4,-11.2,32.2,29,23.2,16.5,9.6,3.4,-1.3,-6.2,-11]
  }
};

const design = {
  mat: { base: 'stone_limestone_raw', wall: 'gravel', trim: 'concrete_plain' },
  tone: { base: 'bf7951', wall: '5a5931' },
  masses: [],
  parts: [
    {
      t: 'cave',
      cap: '5a5931',
      toward: [0.98,0.2],
      w: 16,
      h: 5.7,
      wide: 40,
      high: 15,
      arch: 3,
      stain: 'c98b52',
      ledges: 0.35,
      seed: 25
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
