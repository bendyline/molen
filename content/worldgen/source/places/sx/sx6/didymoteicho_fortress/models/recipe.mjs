// Didymoteicho Fortress: Byzantine hill walls of Didymoteicho at the round Vasilopoula tower: rough mixed stone with brick bands, broken curtain walls and an arched gate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'didymoteicho_fortress',
  title: 'Didymoteicho Fortress',
  anchor: [26.4896478,41.3490368],
  heading: -0.353125,
  description: 'Byzantine hill walls of Didymoteicho at the round Vasilopoula tower: rough mixed stone with brick bands, broken curtain walls and an arched gate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -59.8,
    z: -30.2,
    step: 6,
    nx: 14,
    h: [8.5,8.1,7.7,7.2,6.8,6.3,5.8,5.2,4.6,4,3.3,2.6,1.9,1.2,7.6,7.2,6.9,6.5,6.1,5.7,5.1,4.6,4.1,3.5,2.9,2.2,1.4,0.7,6.6,6.3,6,5.7,5.3,4.9,4.5,4,3.5,2.9,2.3,1.6,0.9,0.2,5.5,5.3,5,4.8,4.4,4.1,3.7,3.2,2.8,2.2,1.6,1.1,0.4,-0.3,4.3,4.2,3.9,3.7,3.4,3.1,2.8,2.4,1.9,1.5,0.9,0.3,-0.3,-0.9,3.1,2.9,2.7,2.5,2.3,2,1.8,1.4,1,0.6,0,-0.5,-1,-1.6,1.7,1.6,1.4,1.3,1.1,0.9,0.6,0.3,-0.1,-0.5,-0.9,-1.4,-2,-2.6,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.7,-0.9,-1.2,-1.6,-2.1,-2.6,-3.1,-3.6,-1.1,-1.2,-1.4,-1.5,-1.6,-1.8,-2,-2.3,-2.6,-3,-3.3,-3.8,-4.2,-4.6,-2.6,-2.7,-2.8,-3,-3.2,-3.4,-3.6,-3.8,-4,-4.4,-4.6,-5,-5.4,-5.7,-4.1,-4.3,-4.5,-4.7,-4.9,-5,-5.2,-5.4,-5.5,-5.7,-5.9,-6.2,-6.5,-6.8,-5.9,-6.1,-6.2,-6.4,-6.6,-6.6,-6.7,-6.8,-6.9,-7.1,-7.3,-7.5,-7.8,-8.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '95826c', trim: 'a5563c', base: '7f705e' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":{"rect":[0,0,1,1,0]},"h":0.5,"hidden":true}],
  parts: [
    { t: 'turned', at: [0,0], color: '8c7864', n: 16, layers: [[-3,5.4],[2,4.4],[15,4],[15.2,4.2],[15.8,4.2]] },
    { t: 'wall', path: [[-4,0],[-18,1],[-30,7]], h: [11,9,7], thick: 2, ragged: 0.18, step: 1.4 },
    { t: 'wall', path: [[2,-4],[6,-16],[8,-26]], h: [8,6,5], thick: 1.8, ragged: 0.35, step: 1.4 },
    { t: 'gate', at: [-36,9.6], deg: -25, w: 9, h: 8, thick: 3.6, arches: [{"w":3,"h":5.2}] },
    { t: 'wall', path: [[-40.2,11.6],[-48,17],[-55,27]], h: [9,10,6], thick: 2, ragged: 0.35, step: 1.4 },
    { t: 'wall', path: [[-33,8],[-37,7.4],[-40,10]], h: [10,9.5,8.5], thick: 0.8, ragged: 0.15, step: 1.4, y: 0 },
    { t: 'turned', at: [0,0], color: 'a0644a', n: 16, layers: [[3.2,4.45],[3.5500000000000003,4.45]] },
    { t: 'turned', at: [0,0], color: 'a0644a', n: 16, layers: [[6.4,4.45],[6.75,4.45]] }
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
