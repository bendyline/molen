// Tugela Falls: Thukela Falls: a thin ribbon that leaves the rim of the Drakensberg Amphitheatre and falls in several leaps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tugela_falls',
  title: 'Tugela Falls',
  anchor: [28.8951246,-28.7523258],
  heading: 0,
  description: 'Thukela Falls: a thin ribbon that leaves the rim of the Drakensberg Amphitheatre and falls in several leaps.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -69.3,
    z: -104.1,
    step: 15,
    nx: 24,
    h: [29.7,29,19.9,5.1,-0.5,-4.3,-15.5,-32.6,-50.4,-67.5,-82.4,-95.8,-110.9,-124.2,-138.1,-154.3,-170.5,-185.6,-200.5,-216.1,-232.8,-256,-285.1,-314.8,27.1,24.2,18.1,10.1,5.1,0.8,-8.8,-24,-41.7,-59.8,-76.1,-89.5,-106.2,-121.2,-135.6,-150.8,-165.4,-179.5,-193.6,-207.9,-224.6,-247.8,-270.9,-295.2,24.8,19.7,19.3,19.7,13,3,-7.6,-20.5,-36.8,-54.5,-70.6,-84.6,-101,-116.4,-130.9,-146.2,-160.8,-174.6,-188.6,-202.7,-220.1,-244.5,-266.1,-287.6,23,18.5,23.5,29.1,19.2,3.3,-9.5,-20.5,-34.2,-50.4,-65.8,-79.5,-95.2,-109.9,-124.4,-140.2,-155.7,-170.3,-184.9,-199.5,-217.9,-244.5,-269.6,-291.8,22,19.1,25.4,30.5,19.4,2.4,-10.7,-21,-33.1,-47.4,-61.7,-74.6,-89.5,-103.4,-117.6,-134,-150.5,-166,-181.1,-196.6,-216.2,-245.2,-273.9,-298.3,21.4,19.4,22.4,22.9,13.8,1,-10.3,-20.5,-31.6,-44.3,-57.6,-69.8,-83.7,-97.3,-111.4,-128.1,-145.2,-161.3,-176.8,-193.3,-214.2,-245.6,-276.3,-303,20.5,18.3,16.9,13.2,7,-0.8,-9.7,-19,-28.5,-39.5,-52.5,-64.1,-77.6,-90.6,-104.5,-121.4,-139.3,-156.3,-172.5,-189.7,-212.1,-246.1,-279.8,-308.4,19.5,15.6,12.9,8.7,3.6,-2.5,-9.8,-17.4,-25,-34.5,-46.9,-58.7,-72,-83.7,-96.7,-114.3,-133.5,-151.6,-168.4,-185.9,-210.3,-247,-284.8,-314.2,19.4,14,10.4,7.6,2.6,-4,-11.3,-18.1,-24.7,-33,-44.7,-57.3,-69.9,-80.7,-93.6,-111.1,-130.3,-148.6,-165.8,-183.2,-207.4,-243.9,-282,-312,21,14.9,11.4,7.7,1.9,-5.6,-14.1,-21.7,-28.6,-37.5,-49.2,-61.8,-74.4,-85.2,-97.4,-114.2,-132.1,-148.4,-163.5,-179,-200.8,-234.2,-265.9,-295,21.4,16.7,13.1,8.8,1.5,-7.5,-16.7,-24.8,-32.7,-42.8,-54.5,-67.1,-79.7,-90.6,-102.7,-117.9,-133.9,-148.6,-162.2,-176.5,-195.1,-223.6,-249,-275.9,21.4,17,14.1,9.1,0.4,-9.3,-19,-27.8,-36.3,-46.7,-58.4,-70.3,-83.4,-95,-106.8,-120.2,-134.2,-147.6,-160.1,-172.8,-188.6,-213,-235.3,-258.6,19.8,17.1,14.9,9.2,-0.5,-11.3,-22,-31.5,-40.8,-51.7,-63.9,-75.5,-88.3,-100.6,-112.4,-124.5,-136.2,-147.6,-159.1,-170.1,-183.9,-203.7,-222.4,-241.3,18.9,17.1,15.3,9.3,-0.8,-12.5,-24.4,-35.2,-45.4,-56.7,-69,-80.7,-93.2,-105.7,-117.2,-128.1,-137.5,-146.7,-156.8,-166.9,-178.4,-194.4,-209,-223.2,21.6,18.3,15.4,9.3,-0.8,-12.6,-24.9,-36.6,-47.3,-58.3,-70,-81.2,-93.8,-105.7,-116.6,-126.6,-134.7,-142.7,-151.8,-161.2,-171.1,-185,-197.2,-209,28.1,21.2,15.5,9.3,-0.5,-11.6,-23.2,-34.1,-44.4,-55.1,-65.3,-75.4,-87.4,-98.2,-108.5,-117.9,-126.2,-134.4,-143.4,-152.4,-162,-175.7,-188,-200,35,24.3,15.8,9.7,0.6,-9.7,-19.7,-29,-38.4,-48.3,-57.2,-66,-76.4,-86.6,-95.9,-104.9,-114,-123.1,-132.2,-141.1,-151.3,-166.1,-179.5,-192.4,38.2,26.5,16.6,11,2.7,-6.7,-16,-24.8,-33.2,-41.4,-50.2,-58.2,-67,-75.7,-84.6,-93.5,-102.9,-112.8,-122.1,-130.6,-141,-157.1,-170.7,-184.2]
  }
};

const design = {
  tone: { base: '8d7c68', wall: '64664f', trim: 'eef4f6' },
  mat: { base: 'stone_basalt_raw', wall: 'gravel', trim: 'concrete_plain' },
  masses: [],
  parts: [
    { cap: '64664f', detail: 0.44, t: 'falls', top: [-48,-6], foot: [50,10], w: 4, wide: 190, spread: 1.8, pool: false },
    { cap: '64664f', detail: 0.44, t: 'falls', top: [58,13], foot: [158,38], w: 4, wide: 170, spread: 1.8, pool: false },
    { cap: '64664f', detail: 0.44, t: 'falls', top: [166,41], foot: [250,70], w: 5, wide: 150, spread: 1.8, pool: false },
    { t: 'rock', at: [49.1,1.7], w: 6.6, d: 4.9, h: 3, deg: 99, shape: 'boulder', seed: 1, near: 1 },
    { t: 'rock', at: [64,19.7], w: 4.4, d: 3.2, h: 2, deg: 42, shape: 'boulder', seed: 2, near: 1 },
    { t: 'rock', at: [65.1,5], w: 4.5, d: 3.3, h: 2.1, deg: 90, shape: 'boulder', seed: 3, near: 1 },
    { t: 'rock', at: [49.1,17.4], w: 3.7, d: 2.7, h: 1.7, deg: 50, shape: 'boulder', seed: 4, near: 1 },
    { t: 'rock', at: [168.9,32.1], w: 4.7, d: 3.5, h: 2.2, deg: 58, shape: 'boulder', seed: 12, near: 1 },
    { t: 'rock', at: [169.8,48.5], w: 8.3, d: 6.2, h: 3.8, deg: 154, shape: 'boulder', seed: 13, near: 1 },
    { t: 'rock', at: [173,33.7], w: 3.7, d: 2.7, h: 1.7, deg: 113, shape: 'boulder', seed: 14, near: 1 },
    { t: 'rock', at: [167.9,48.3], w: 9.3, d: 6.9, h: 4.3, deg: 127, shape: 'boulder', seed: 15, near: 1 },
    { t: 'rock', at: [263.2,64.5], w: 9.5, d: 7, h: 4.3, deg: 14, shape: 'boulder', seed: 23, near: 1 },
    { t: 'rock', at: [250,78.9], w: 4.7, d: 3.5, h: 2.1, deg: 110, shape: 'boulder', seed: 24, near: 1 },
    { t: 'rock', at: [263,65.6], w: 8.6, d: 6.4, h: 4, deg: 26, shape: 'boulder', seed: 25, near: 1 },
    { t: 'rock', at: [255.2,81.4], w: 6.1, d: 4.5, h: 2.8, deg: 82, shape: 'boulder', seed: 26, near: 1 }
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
