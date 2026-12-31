// Hierve el Agua: Hierve el Agua: two petrified falls, cream-colored curtains of travertine that spill over the edge of a mineral terrace.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hierve_el_agua',
  title: 'Hierve el Agua',
  anchor: [-96.276004,16.865519],
  heading: 0,
  description: 'Hierve el Agua: two petrified falls, cream-colored curtains of travertine that spill over the edge of a mineral terrace.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -40.1,
    z: -95.8,
    step: 8,
    nx: 21,
    h: [27.9,26.9,26,25.1,24.1,23,21.9,21,20,18.4,16.6,13.6,9.6,5.8,2.4,-0.9,-4.1,-7.4,-10.7,-14,-17.2,26.3,25.4,24.6,23.7,22.7,21.4,20.3,19.8,19.4,17.8,16,12.6,7.8,3.4,-0.2,-3.7,-6.8,-10,-13.4,-17,-20.5,24.9,23.8,22.8,22,21,19.9,19,18.5,18,16.3,14.4,10.9,6.3,2,-1.5,-5,-8.5,-12,-16,-20.1,-24.1,23.4,22.1,21.1,20.2,19.3,18.5,17.6,17.2,16.7,14.8,12.7,9.3,4.9,0.7,-2.8,-6.2,-10.1,-14,-18.5,-23.2,-27.6,21.9,20.1,18.9,18.1,17.3,16.6,15.8,14.3,12.9,10.8,8.7,6,2.9,-0.1,-3.3,-6.4,-11,-15.6,-20.6,-25.8,-30.5,20.5,18.1,16.7,15.9,15.2,14.7,13.9,11.3,8.7,6.5,4.3,2.5,1,-0.9,-3.6,-6.4,-11.8,-17.2,-22.7,-28.2,-33.2,18.9,16.2,14.7,13.8,13,12.6,11.9,9,6.2,4,1.9,0.5,-0.4,-1.8,-4.9,-8,-14.1,-20.3,-26,-31.4,-36.3,17.1,14.5,12.9,11.7,10.9,10.4,9.7,7.3,4.8,2.8,0.9,-0.4,-1.2,-2.9,-6.8,-10.6,-17.5,-24.4,-30,-35.1,-39.6,15.1,12.6,10.9,9.7,8.7,8.2,7.5,5.5,3.5,1.8,0.1,-1.4,-2.7,-5,-9.8,-14.6,-22,-29.4,-34.7,-39.2,-43.2,12.7,10.3,8.7,7.4,6.4,5.7,5,3.7,2.5,1.1,-0.4,-2.7,-5.5,-9.3,-15.5,-21.6,-29,-36.4,-41,-44.3,-47.5,10.3,8.1,6.5,5.2,4.1,3.3,2.5,2,1.5,0.3,-1.1,-4.1,-8.5,-13.7,-21.1,-28.6,-36,-43.4,-47.1,-49.3,-51.7,7.9,5.5,4,2.9,2.1,1.6,1,-0.4,-1.8,-4.3,-7,-11,-15.9,-21.3,-28,-34.7,-40.9,-47.2,-50.6,-52.8,-55.2,5.5,2.9,1.5,0.6,0.1,0,-0.4,-2.8,-5.1,-8.9,-13,-17.9,-23.4,-29,-34.9,-40.8,-45.9,-51,-54.1,-56.3,-58.8,3.3,0.4,-1,-1.9,-2.5,-2.8,-3.5,-6.6,-9.8,-14.5,-19.5,-24.9,-30.7,-36.3,-41.3,-46.3,-50.2,-54.2,-57.1,-59.6,-62.4,1.2,-2,-3.6,-4.5,-5.3,-5.9,-7,-11,-15,-20.4,-26.1,-32,-38,-43.4,-47.5,-51.5,-54.4,-57.2,-60.1,-62.9,-66,-1.3,-4.6,-6.5,-7.7,-8.9,-10,-11.5,-15.5,-19.4,-25,-30.8,-36.8,-43.1,-48.6,-52.4,-56.2,-58.4,-60.6,-63.5,-66.7,-69.9,-4.1,-7.4,-9.7,-11.7,-13.5,-15.2,-17.1,-20.1,-23.1,-27.8,-32.8,-38.8,-45.4,-51.5,-55.8,-60.2,-62.4,-64.6,-67.6,-70.9,-74.1,-7,-10.2,-13,-15.7,-18.2,-20.4,-22.6,-24.6,-26.6,-30.5,-34.8,-40.6,-47.7,-54.1,-59,-63.8,-66,-68.2,-71.2,-74.6,-77.7,-9.7,-13.5,-16.9,-20.2,-23,-25.2,-27.3,-28.3,-29.4,-32.5,-36,-41.7,-49.1,-55.9,-61,-66,-68,-70,-72.7,-75.7,-78.7,-12.4,-16.8,-20.8,-24.6,-27.8,-30,-31.9,-32.1,-32.2,-34.5,-37.2,-42.8,-50.6,-57.7,-63,-68.2,-70,-71.8,-74.2,-76.8,-79.6,-16.1,-21.5,-25.9,-29.8,-32.7,-34.3,-35.5,-35.4,-35.2,-37.6,-40.3,-45.9,-53.8,-60.9,-65.8,-70.8,-72.2,-73.6,-75.5,-77.6,-80.3,-19.9,-26.4,-31.2,-35.1,-37.7,-38.4,-39,-38.7,-38.3,-40.8,-43.7,-49.4,-57.3,-64.2,-68.8,-73.4,-74.4,-75.5,-76.9,-78.4,-80.9,-24.2,-30.9,-35.5,-39.2,-41.5,-41.9,-42.2,-41.8,-41.4,-44,-47.1,-52.7,-60.3,-67,-71.6,-76.3,-77.5,-78.7,-80.1,-81.5,-83.9]
  }
};

const design = {
  tone: { base: 'cfc4a8', wall: 'd6ccb2', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    {
      cap: 'd6ccb2',
      detail: 0.82,
      t: 'falls',
      top: [-5,-5],
      foot: [34,34],
      w: 30,
      wide: 84,
      spread: 1.5,
      water: 'ece6d4',
      river: 'dfe4d8',
      pool: false,
      batter: 0.3
    },
    {
      cap: 'd6ccb2',
      detail: 0.82,
      t: 'falls',
      top: [58,-72],
      foot: [92,-38],
      w: 16,
      wide: 52,
      spread: 1.5,
      water: 'ece6d4',
      river: 'dfe4d8',
      pool: false,
      batter: 0.3
    },
    { t: 'rock', at: [56.5,21], w: 2.4, d: 1.8, h: 1.1, deg: 177, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [12.7,46.6], w: 2.8, d: 2.1, h: 1.3, deg: 18, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [61.6,20.8], w: 2.5, d: 1.9, h: 1.2, deg: 153, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [24,71.1], w: 4.4, d: 3.3, h: 2, deg: 4, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [53.7,9.7], w: 3.9, d: 2.9, h: 1.8, deg: 96, shape: 'boulder', seed: 5, near: 1 },
    { t: 'rock', at: [14.2,50.9], w: 4.8, d: 3.5, h: 2.2, deg: 7, shape: 'boulder', seed: 6, near: 1 },
    { t: 'rock', at: [55.6,11.1], w: 2.3, d: 1.7, h: 1.1, deg: 44, shape: 'boulder', seed: 7, near: 1 },
    { t: 'rock', at: [107,-49], w: 2.6, d: 1.9, h: 1.2, deg: 168, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [86.6,-16.3], w: 2.8, d: 2.1, h: 1.3, deg: 140, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [105.6,-52], w: 1.4, d: 1.1, h: 0.7, deg: 92, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [90,-16.2], w: 1.3, d: 1, h: 0.6, deg: 41, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [105.6,-48.2], w: 2, d: 1.5, h: 0.9, deg: 167, shape: 'boulder', seed: 16, near: 1 },
    { t: 'rock', at: [74.1,-25.2], w: 2.2, d: 1.7, h: 1, deg: 41, shape: 'boulder', seed: 17, near: 1 },
    { t: 'rock', at: [106.9,-49.7], w: 2.9, d: 2.1, h: 1.3, deg: 88, shape: 'boulder', seed: 18, near: 1 }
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
