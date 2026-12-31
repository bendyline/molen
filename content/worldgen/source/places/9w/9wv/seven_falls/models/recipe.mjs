// Seven Falls: Seven Falls: South Cheyenne Creek steps down a pink granite wall at the head of its canyon. The seven mapped falls are drawn as two.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seven_falls',
  title: 'Seven Falls',
  anchor: [-104.8801472,38.7811757],
  heading: 0,
  description: 'Seven Falls: South Cheyenne Creek steps down a pink granite wall at the head of its canyon. The seven mapped falls are drawn as two.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -45.4,
    z: -60,
    step: 6,
    nx: 16,
    h: [7.8,2.5,-2,-6.4,-11.5,-16.5,-21.7,-26.9,-31.7,-31.5,-31.2,-27.1,-20.4,-13.6,-6.2,1.3,11.6,6,1.5,-3.1,-8,-13,-18.3,-23.7,-28.7,-28.8,-28.9,-25,-18.5,-11.8,-3.9,4,14,8.3,3.7,-1,-6.1,-11.2,-16.5,-21.8,-26.7,-26.2,-25.8,-21.5,-14.7,-7.8,-0.4,7.1,16.2,10.5,5.7,0.9,-4.4,-9.6,-14.9,-20.1,-24.8,-23.7,-22.5,-17.8,-10.7,-3.7,3.3,10.3,18,12.1,7.1,2.1,-3.3,-8.7,-13.8,-18.5,-22.7,-20.7,-18.7,-13.5,-6.3,0.9,7.3,13.6,19,12.9,7.5,2.2,-3.4,-8.9,-13.4,-17.2,-20.3,-17.1,-13.9,-8.3,-1.1,5.9,11.5,17.2,20.1,13.7,8,2.3,-3.4,-9,-13,-15.8,-18,-13.6,-9.2,-3.1,4,10.9,15.8,20.7,20.7,13.9,7.8,1.7,-3.6,-8.9,-11.9,-13,-13.6,-8.5,-3.5,2.4,8.7,14.9,19.4,23.9,21.2,14,7.5,1.1,-3.8,-8.8,-10.7,-10.1,-9,-3.4,2.3,7.9,13.4,18.7,22.9,27,21.6,14.2,7.4,0.7,-3.7,-8.1,-8.7,-6.5,-4,1.9,7.8,12.9,17.5,22.1,26,29.8,21.8,14.2,7.2,0.4,-3,-6.4,-5.8,-2.1,1.8,7.3,12.8,17.2,21,24.8,28.5,32.1,22,14.3,7.1,0.2,-2.3,-4.8,-2.9,2.3,7.5,12.6,17.8,21.6,24.5,27.5,31,34.5,21.8,14.3,7.3,0.6,-1,-2.6,0.1,6.2,12.2,17,21.8,25.2,27.7,30.2,33.3,36.4,21.7,14.4,7.5,1,0.3,-0.4,3.2,10.1,16.7,21.3,25.8,28.8,30.9,33,35.7,38.4,21.5,14.4,7.8,1.5,1.5,1.5,5.6,13,20.1,24.5,28.9,31.8,33.8,35.8,38.2,40.6,21.2,14.4,8,2.1,2.6,3.1,7.5,15,22.1,26.6,31,34.1,36.4,38.6,40.9,43.1,20.9,14.3,8.3,2.6,3.7,4.7,9.4,16.9,24.2,28.6,33.1,36.4,39,41.4,43.5,45.6,20.2,14,8.5,3.4,5,6.6,11.3,18.4,25.2,29.6,34,37.7,40.8,43.8,46.6,49.3,19.5,13.7,8.7,4.2,6.3,8.4,13.1,19.8,26.2,30.6,34.9,38.9,42.6,46.3,49.6,53,18.7,13.3,9.2,5.3,8.3,11.2,16,22.1,28,32,36,40.1,44.4,48.7,52.7,56.8,17.7,12.9,9.8,6.9,10.9,14.9,19.7,25.2,30.5,33.8,37.1,41.4,46.2,51.1,55.9,60.7,16.7,12.5,10.4,8.5,13.6,18.6,23.5,28.3,33,35.7,38.4,42.7,48.1,53.5,59.1,64.6]
  }
};

const design = {
  tone: { base: 'a5715a', wall: '6a5f4e', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '6a5f4e',
      detail: 0.82,
      t: 'falls',
      top: [-20,46],
      foot: [-3,-2],
      w: 4,
      wide: 44,
      fine: true,
      spread: 1.5,
      pool: 5
    },
    {
      cap: '6a5f4e',
      detail: 0.82,
      t: 'falls',
      top: [2,-12],
      foot: [22,-46],
      w: 4,
      wide: 44,
      fine: true,
      spread: 1.5,
      pool: 7
    },
    { t: 'rock', at: [-9.5,-7.1], w: 2.6, d: 1.9, h: 1.2, deg: 116, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [6.2,-4], w: 2.3, d: 1.7, h: 1.1, deg: 81, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [-7.4,-7.2], w: 1.5, d: 1.1, h: 0.7, deg: 36, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [4.3,-3], w: 1.9, d: 1.4, h: 0.9, deg: 133, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [-8.4,-7.6], w: 1.8, d: 1.4, h: 0.8, deg: 27, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [4.3,-4.9], w: 2.7, d: 2, h: 1.2, deg: 71, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [-9.9,-4.7], w: 1.7, d: 1.3, h: 0.8, deg: 87, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [16.7,-55.3], w: 1.4, d: 1, h: 0.6, deg: 84, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [29.5,-40.6], w: 1.5, d: 1.1, h: 0.7, deg: 4, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [13.4,-53], w: 2.8, d: 2.1, h: 1.3, deg: 116, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [31.1,-43.7], w: 2.3, d: 1.7, h: 1.1, deg: 65, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [14.8,-50.6], w: 2.8, d: 2.1, h: 1.3, deg: 81, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [32.3,-42], w: 2, d: 1.5, h: 0.9, deg: 108, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [13,-50.7], w: 2.1, d: 1.6, h: 1, deg: 36, shape: 'boulder', seed: 18, near: 1 }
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
