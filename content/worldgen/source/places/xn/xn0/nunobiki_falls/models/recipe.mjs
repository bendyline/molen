// Nunobiki Falls: Nunobiki Falls: the 43 m Ondaki and, downstream, the smaller Mendaki.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nunobiki_falls',
  title: 'Nunobiki Falls',
  anchor: [135.1938888888889,34.709722222222226],
  heading: 0,
  description: 'Nunobiki Falls: the 43 m Ondaki and, downstream, the smaller Mendaki.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.9,
    z: -94.1,
    step: 14,
    nx: 10,
    h: [57.4,57.3,58.1,59,57.4,53.6,49.5,46.3,43.1,37.8,53.7,52.1,49.6,50,49,45.1,41.1,38.9,37.2,33.3,51.6,46.9,39.9,38.9,39.2,37.5,35.3,34.2,32.9,29.8,47.3,38.8,28.3,25.6,27.2,28.6,29.7,30.4,29.1,26.2,40.2,29.4,17.3,14.3,17.3,21.5,25.1,27.1,26.1,22.6,29.7,18.1,7.8,6.1,10.3,15.8,20.6,23.3,22.7,17.9,17.4,7.5,1.4,1.8,6.2,11.4,16,18.9,18.1,12.4,6.6,0.4,-1.6,0.3,4.1,8.4,12.2,14,12.5,7.2,-0.3,-3.5,-3.5,-1.5,1.7,5.7,8.7,9.1,6.6,1.9,-3.4,-5.3,-4.7,-3.2,-0.8,2.4,4.7,4.4,1.4,-3.1,-2.7,-6.2,-7.2,-7.2,-5.3,-2.1,0.3,0.2,-2,-5.6,-1.1,-6.2,-7.9,-8.2,-6.3,-3.5,-2,-2.3,-3.7,-6.6,-0.8,-5.4,-8,-8.4,-6.4,-4.1,-3.4,-4.4,-5.7,-6.7,0.4,-4.5,-8.4,-9.5,-8.1,-6.2,-5.4,-6.1,-7,-7.3,2.5,-5.1,-11,-13.1,-11.9,-9.9,-8.8,-8.6,-8.9,-9.1,3.3,-8.3,-15.7,-18.4,-16.9,-14.8,-13.1,-11.9,-11.6,-11.8,1.2,-13.8,-20.6,-23.1,-21.8,-19.6,-17.4,-15.5,-14.9,-15.1,-1.6,-18.3,-23.3,-25.5,-24.8,-22.8,-20.9,-19.8,-19.5,-20,-0.2,-16,-21.1,-23.5,-23.5,-22.8,-22.5,-23,-24.4,-26.5,4.5,-8.1,-15.4,-19.5,-21.1,-22.4,-24.2,-26.9,-30.9,-34.5,9,-2.7,-12.3,-17.5,-20.4,-23.8,-27.9,-32.2,-36.9,-42.5,10.4,-1.9,-12.4,-17.8,-22,-27.5,-33.3,-38.5,-43.9,-49.9,9.9,-2.5,-13.3,-19.7,-25.4,-32.5,-39.7,-45.2,-50.3,-56.4,8.6,-2.9,-13.6,-21.4,-28.6,-36.8,-44.7,-50.8,-55.9,-61.5,6.5,-3.4,-13.7,-22.7,-30.7,-38.8,-47.1,-54.4,-60.1,-64.6]
  }
};

const design = {
  tone: { base: '6a6a68', wall: '425040', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: '425040',
      detail: 0.82,
      t: 'falls',
      top: [9,-76],
      foot: [-3,-14],
      w: 4,
      wide: 66,
      spread: 1.6,
      batter: 0.3,
      pool: 9,
      poolColor: '7a8a5c'
    },
    {
      cap: '425040',
      detail: 0.82,
      t: 'falls',
      top: [32,184],
      foot: [56,221],
      w: 4,
      wide: 40,
      spread: 1.3,
      pool: 7,
      poolColor: '7a8a5c'
    },
    { t: 'rock', at: [10,-12.6], w: 4, d: 3, h: 1.8, deg: 11, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [-13.9,-11.8], w: 2.1, d: 1.5, h: 1, deg: 171, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [6.5,-7.5], w: 1.9, d: 1.4, h: 0.9, deg: 39, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [-12.8,-18.9], w: 3.7, d: 2.7, h: 1.7, deg: 38, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [9.3,-7.1], w: 2.2, d: 1.6, h: 1, deg: 155, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [-14.7,-9.2], w: 3.5, d: 2.6, h: 1.6, deg: 171, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [8.1,-9.8], w: 4.2, d: 3.1, h: 1.9, deg: 139, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [66,217.2], w: 1.5, d: 1.1, h: 0.7, deg: 32, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [50.3,229.1], w: 2, d: 1.4, h: 0.9, deg: 154, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [65.7,220.7], w: 2.5, d: 1.8, h: 1.1, deg: 142, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [47.2,227.5], w: 1.7, d: 1.2, h: 0.8, deg: 17, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [68.5,221.2], w: 1.4, d: 1.1, h: 0.7, deg: 101, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [47.5,227.9], w: 1.5, d: 1.1, h: 0.7, deg: 118, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [65.6,218.9], w: 1.1, d: 0.8, h: 0.5, deg: 48, shape: 'boulder', seed: 18, near: 1 }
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
