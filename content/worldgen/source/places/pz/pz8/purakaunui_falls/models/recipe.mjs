// Purakaunui Falls: Purakaunui Falls: a wide three-step cascade in dense rainforest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'purakaunui_falls',
  title: 'Purakaunui Falls',
  anchor: [169.5606393,-46.5172435],
  heading: 0,
  description: 'Purakaunui Falls: a wide three-step cascade in dense rainforest.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -48.2,
    z: -55.6,
    step: 6,
    nx: 17,
    h: [17.8,18.4,19.1,19.8,20.3,20.8,21.3,21.7,22,22.2,22.4,22.6,22.8,22.9,23,23,23.1,16.1,16.8,17.5,18.2,18.8,19.4,19.9,20.3,20.6,20.9,21.1,21.3,21.4,21.5,21.5,21.5,21.5,14,14.6,15.4,16.1,16.7,17.4,17.9,18.3,18.7,19,19.3,19.5,19.6,19.7,19.8,19.8,19.7,11.4,11.9,12.7,13.4,14.1,14.7,15.3,15.9,16.3,16.7,17,17.3,17.5,17.7,17.8,17.8,17.8,8.8,9.3,9.9,10.6,11.2,11.9,12.6,13.2,13.7,14.2,14.6,15,15.3,15.5,15.6,15.7,15.8,6.3,6.6,7,7.5,8.1,8.8,9.4,10.1,10.7,11.2,11.8,12.3,12.7,13,13.3,13.4,13.6,3.9,4.1,4.3,4.6,5.2,5.8,6.4,7,7.7,8.4,9,9.6,10.1,10.5,10.9,11.1,11.4,2.5,2.4,2.4,2.5,2.9,3.3,3.8,4.4,5,5.7,6.4,7,7.6,8.1,8.6,8.8,9.1,1.2,0.7,0.5,0.4,0.6,0.8,1.3,1.7,2.4,3.1,3.8,4.5,5.1,5.7,6.2,6.5,6.9,1.3,0.6,0.1,-0.4,-0.5,-0.5,-0.3,0,0.5,1,1.6,2.3,2.9,3.5,4,4.4,4.7,1.5,0.5,-0.3,-1.1,-1.5,-1.8,-1.8,-1.7,-1.4,-1,-0.5,0.2,0.8,1.3,1.9,2.2,2.6,2.8,1.6,0.4,-0.7,-1.3,-2,-2.2,-2.4,-2.3,-2.2,-1.8,-1.3,-0.8,-0.3,0.1,0.5,0.8,4.3,3,1.5,0.2,-0.8,-1.8,-2.4,-2.8,-3,-3.1,-2.9,-2.6,-2.2,-1.9,-1.5,-1.2,-0.9,6.2,4.7,3.1,1.5,0.3,-1,-1.9,-2.7,-3.2,-3.5,-3.6,-3.5,-3.3,-3,-2.7,-2.4,-2.2,8.3,6.8,5.1,3.3,1.8,0.2,-1,-2.1,-2.9,-3.5,-3.9,-4,-4,-3.9,-3.7,-3.4,-3.1,10.2,8.7,6.9,5.1,3.3,1.5,0,-1.4,-2.5,-3.4,-4,-4.3,-4.5,-4.5,-4.4,-4.2,-3.9,11.8,10.4,8.5,6.7,4.7,2.7,1.1,-0.6,-1.9,-3,-3.8,-4.3,-4.6,-4.7,-4.8,-4.5,-4.3,13.2,11.8,9.9,8,5.9,3.8,2,0.1,-1.3,-2.7,-3.6,-4.2,-4.6,-4.8,-5,-4.8,-4.6,13.9,12.4,10.4,8.4,6.2,4,2.1,0.3,-1.2,-2.5,-3.4,-3.9,-4.3,-4.5,-4.7,-4.4,-4.2]
  }
};

const design = {
  tone: { base: '5a5649', wall: '3f4f35', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '3f4f35',
      detail: 2.6,
      t: 'falls',
      top: [-16,-36],
      foot: [16,36],
      w: 14,
      wide: 60,
      spread: 1.9,
      batter: 1.1,
      pool: 9
    },
    { t: 'rock', at: [35.4,37.3], w: 3.5, d: 2.6, h: 1.6, deg: 97, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-1.6,45.1], w: 1.6, d: 1.2, h: 0.7, deg: 85, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [29.9,32.4], w: 3.5, d: 2.6, h: 1.6, deg: 117, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [3.2,43.4], w: 2.3, d: 1.7, h: 1.1, deg: 114, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [34.3,26.7], w: 1.8, d: 1.3, h: 0.8, deg: 151, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-2.7,42.7], w: 2.9, d: 2.1, h: 1.3, deg: 160, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [30.7,32.9], w: 2, d: 1.4, h: 0.9, deg: 12, shape: 'boulder', seed: 7, near: 1 }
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
