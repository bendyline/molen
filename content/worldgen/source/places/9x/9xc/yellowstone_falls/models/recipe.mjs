// Yellowstone Falls: The falls of the Yellowstone: the Upper Falls (33 m) and the Lower Falls (94 m), where the river leaves its valley for a yellow canyon.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yellowstone_falls',
  title: 'Yellowstone Falls',
  anchor: [-110.499722,44.712778],
  heading: 0,
  description: 'The falls of the Yellowstone: the Upper Falls (33 m) and the Lower Falls (94 m), where the river leaves its valley for a yellow canyon.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36.3,
    z: -700.9,
    step: 31,
    nx: 15,
    h: [37.5,38.3,38.7,37.7,34.7,30.6,26.9,27.1,23.7,16.7,4.5,-44,-69.4,-76.4,-83.2,34.6,34.5,32.9,27.5,18.9,11.3,6.6,4.1,0.8,2,-25.1,-81.9,-96.1,-99.7,-107,31.9,31.5,25.6,9.3,-4.9,-12.3,-19,-22.7,-22.4,-18.9,-32.2,-103.3,-125.3,-127.4,-126.7,30.8,25.4,6.6,-13,-26.7,-36.1,-40,-40.7,-39.8,-38.9,-56.2,-129.6,-128.2,-130.9,-132.7,25.4,8.3,-11.2,-30.2,-40.6,-40.6,-40,-40.2,-42.6,-47.5,-62.4,-95.8,-126.5,-118.5,-105.3,16.6,-3.4,-22.8,-38.7,-40.4,-37.8,-33.1,-28,-23.8,-24.8,-31.4,-14,-68,-80.9,-79.1,6.4,-10.9,-31.1,-40.2,-38.1,-24,-8.3,-5.7,5.4,18.2,7.6,9.9,-9.6,-55.9,-60.2,-1.9,-19.6,-35.2,-40.1,-33.6,-6.7,6.2,16,29.8,34.8,28.2,25.4,4.9,-13.3,-29.2,-8.9,-19.8,-37,-39.6,-23.9,4.8,24.6,42.7,43.6,41.7,33.9,28,10.7,1.7,8.8,-20.6,-27.2,-37.8,-38.9,-16.5,5.4,30.8,45.7,45.4,44.2,37.9,30.6,21.9,16.7,17.9,-33.1,-31.3,-37,-38.4,-14.7,3.7,27.3,44.2,46,45.3,43.2,38.1,28.7,24.6,28.5,-15.5,-23.2,-36.5,-39.5,-14.2,2.1,24.1,40.9,45.8,46,45,42.4,34,31.5,33.1,-6.3,-15,-34.9,-40.2,-16.2,0.9,21.6,38.6,45.6,46.3,45.8,44.2,40.4,38.8,36.3,-2.6,-4.2,-31.9,-39.6,-24.7,-1.8,19.6,37,45,46.1,46.1,45.2,43.7,42.5,39,4.8,-8.2,-32.2,-39.7,-33.6,-7.6,14.3,34.7,43.9,45.6,45.7,45,43.8,42.4,39.5,6.5,-8.8,-31.2,-39.7,-38.1,-16.5,9.1,32,42.4,44.4,44.5,44.3,43.2,41.3,38.8,7.1,-10.7,-28.9,-39.9,-39.1,-26.4,2,27.3,39.1,41.6,43,43.6,43.1,41.1,38.1,8.4,-10.7,-27.9,-39.7,-39.8,-33.1,-4.9,21.8,37,39.5,41.5,42.2,42.2,40.5,38,11.2,-10.1,-28.2,-39.5,-40.4,-36.8,-10.6,16.4,35.5,38.3,39.7,40.8,41.1,40.8,40.6,16.9,-7.6,-29.9,-39.3,-40.4,-38.4,-13.9,14.2,34,38.3,39.8,40.9,41.5,42.2,42.4,16.6,-6.3,-31.8,-39.7,-40.2,-38.5,-15.4,14.6,33.9,38.4,40.9,41.8,42.9,43.7,42.3,14.6,3.6,-32.3,-40.2,-39.8,-37.9,-1.9,28.8,36,39.8,42.1,43.6,45.6,46.9,46.3,5.4,-4.7,-41.4,-39.1,-39.4,-31.9,26.4,38.2,40.6,42.4,44.6,46.7,48.8,51.4,53.1,-2.1,6.4,-6.6,-30.8,-20.6,2.7,34.9,41.8,44.2,46.1,48.3,51,53.8,56.4,59.2,-2.2,10.9,22.2,17.7,26.7,34.5,38.8,42.9,46.6,49.4,52.9,55.7,57.9,60.5,62.9]
  }
};

const design = {
  tone: { base: 'b79a62', wall: '666747', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '666747',
      detail: 0.82,
      t: 'falls',
      top: [-12,-11],
      foot: [24,-26],
      w: 24,
      wide: 96,
      spread: 1.2,
      pool: 14,
      color: '8f7f5c'
    },
    { cap: '666747', detail: 0.82, t: 'falls', top: [230,-551], foot: [306,-602], w: 24, wide: 240, spread: 1.6 },
    { t: 'rock', at: [15.3,-42.6], w: 5.4, d: 4, h: 2.5, deg: 97, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [34.4,-9.8], w: 3.6, d: 2.7, h: 1.7, deg: 142, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [26.8,-47], w: 4.3, d: 3.2, h: 2, deg: 115, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [43,-14.3], w: 3.5, d: 2.6, h: 1.6, deg: 2, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [27.6,-45], w: 6, d: 4.4, h: 2.8, deg: 126, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [45.3,-13.4], w: 4.3, d: 3.2, h: 2, deg: 11, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [28.4,-48.3], w: 3.2, d: 2.4, h: 1.5, deg: 48, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [290.7,-627.4], w: 3.9, d: 2.9, h: 1.8, deg: 118, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [322.9,-581.6], w: 5.7, d: 4.2, h: 2.6, deg: 151, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [305.5,-635], w: 8.4, d: 6.2, h: 3.8, deg: 71, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [331.7,-583.9], w: 9.4, d: 7, h: 4.3, deg: 166, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [299.2,-626.4], w: 4.5, d: 3.3, h: 2, deg: 107, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [325.8,-584.7], w: 7.2, d: 5.3, h: 3.3, deg: 105, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [293.6,-629.1], w: 6, d: 4.4, h: 2.7, deg: 110, shape: 'boulder', seed: 18, near: 1 }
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
