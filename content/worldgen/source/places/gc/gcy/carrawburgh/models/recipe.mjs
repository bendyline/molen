// Carrawburgh: The fort of Brocolitia on Hadrian’s Wall: grassed banks over the buried walls on three sides of the platform with gaps at the gates, a stretch of bared masonry on the west, and below it the small roofless temple of Mithras with its stub posts, benches and three altars.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carrawburgh',
  title: 'Carrawburgh',
  anchor: [-2.22202703,55.03498186],
  heading: -4,
  description: 'The fort of Brocolitia on Hadrian’s Wall: grassed banks over the buried walls on three sides of the platform with gaps at the gates, a stretch of bared masonry on the west, and below it the small roofless temple of Mithras with its stub posts, benches and three altars.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -62.2,
    z: -65.3,
    step: 9,
    nx: 16,
    h: [-3.1,-2.5,-2,-1.6,-1.1,-0.7,-0.4,-0.1,0.1,0.3,0.5,0.6,0.6,0.7,0.8,0.8,-2.9,-2.3,-1.8,-1.4,-0.9,-0.5,-0.2,0.1,0.4,0.5,0.6,0.7,0.7,0.7,0.8,0.8,-2.8,-2.2,-1.7,-1.2,-0.7,-0.4,-0.1,0.2,0.5,0.6,0.7,0.8,0.8,0.8,0.7,0.7,-2.9,-2.3,-1.7,-1.2,-0.7,-0.3,0,0.3,0.6,0.7,0.9,0.8,0.8,0.7,0.7,0.6,-3,-2.3,-1.7,-1.2,-0.8,-0.3,0,0.3,0.6,0.8,0.9,0.9,0.8,0.7,0.6,0.6,-3.1,-2.4,-1.8,-1.2,-0.8,-0.4,0,0.3,0.6,0.8,0.9,0.9,0.8,0.7,0.5,0.4,-3.1,-2.5,-1.9,-1.3,-0.9,-0.5,-0.1,0.2,0.5,0.7,0.8,0.9,0.8,0.7,0.5,0.3,-3.3,-2.6,-2,-1.5,-1,-0.6,-0.2,0.1,0.3,0.6,0.8,0.8,0.8,0.6,0.3,0.2,-3.7,-2.9,-2.2,-1.7,-1.2,-0.8,-0.4,-0.1,0.1,0.4,0.6,0.7,0.7,0.4,0.2,0,-4.1,-3.2,-2.6,-2,-1.5,-1.1,-0.8,-0.5,-0.1,0.1,0.3,0.5,0.4,0.2,0,-0.2,-4.7,-3.8,-3.1,-2.5,-2,-1.6,-1.2,-0.9,-0.5,-0.3,0,0.1,0,-0.1,-0.3,-0.4,-5.4,-4.5,-3.7,-3.1,-2.6,-2.1,-1.7,-1.4,-1,-0.7,-0.5,-0.4,-0.3,-0.4,-0.7,-0.8,-6.1,-5.2,-4.4,-3.8,-3.3,-2.8,-2.3,-1.9,-1.6,-1.3,-1,-0.9,-0.8,-0.8,-1.1,-1.2,-6.9,-6.1,-5.3,-4.6,-4,-3.5,-3.1,-2.7,-2.4,-2,-1.6,-1.4,-1.3,-1.3,-1.5,-1.6,-7.8,-6.9,-6.1,-5.5,-5,-4.4,-3.9,-3.5,-3.1,-2.7,-2.3,-2.1,-1.9,-1.9,-1.9,-2,-8.7,-7.9,-7.2,-6.5,-5.8,-5.3,-4.8,-4.3,-3.8,-3.4,-3,-2.7,-2.5,-2.4,-2.4,-2.4,-9.4,-8.8,-8.2,-7.5,-6.9,-6.2,-5.7,-5.1,-4.6,-4.1,-3.7,-3.3,-3.1,-2.9,-2.8,-2.7,-10.2,-9.6,-9.1,-8.4,-7.9,-7.2,-6.6,-6,-5.4,-4.8,-4.4,-4,-3.6,-3.4,-3.1,-3.1,-10.9,-10.5,-9.9,-9.4,-8.8,-8.1,-7.5,-6.9,-6.2,-5.5,-5,-4.5,-4.1,-3.8,-3.6,-3.5,-11.5,-11.2,-10.8,-10.3,-9.8,-9.1,-8.4,-7.7,-7,-6.3,-5.6,-5.1,-4.6,-4.3,-4.1,-3.9,-11.9,-11.7,-11.4,-11.1,-10.6,-10,-9.4,-8.6,-7.9,-7.2,-6.3,-5.7,-5.2,-4.9,-4.6,-4.4,-12,-12,-11.9,-11.6,-11.3,-10.8,-10.2,-9.5,-8.7,-8,-7.2,-6.5,-5.9,-5.5,-5.2,-4.9,-11.9,-12.1,-12.1,-12,-11.7,-11.4,-11,-10.3,-9.6,-8.8,-8,-7.2,-6.6,-6.1,-5.8,-5.5,-11.6,-11.9,-12.1,-12.1,-12,-11.8,-11.6,-11,-10.4,-9.6,-8.8,-8.1,-7.5,-7,-6.6,-6.2]
  }
};

const design = {
  tone: { wall: '8f8a7c', wall2: 'a39d8d', trim: 'b3ad9c', roof: '7e8a52', roof2: '7e8a52', base: '7e8a52', glass: '2b2c2c' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_ashlar',
    trim: 'stone_sandstone',
    roof: 'gravel',
    roof2: 'gravel',
    base: 'gravel'
  },
  masses: [],
  parts: [
    {
      t: 'rampart',
      closed: false,
      path: [[-55,-44],[-51.5,-2]],
      h: 1.5,
      batter: 3.2,
      walk: 1.6,
      slope: 4.2,
      parapet: { t: 1.4, h: 0.25 },
      slot: 'roof2',
      color: '76834c',
      top: '808c55'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[-50.2,9],[-46.5,60],[-36,69.5],[3,65.8]],
      h: 1.5,
      batter: 3.2,
      walk: 1.6,
      slope: 4.2,
      parapet: { t: 1.4, h: 0.25 },
      slot: 'roof2',
      color: '76834c',
      top: '808c55'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[15,64.6],[52,61],[60.8,50],[57.5,4]],
      h: 1.5,
      batter: 3.2,
      walk: 1.6,
      slope: 4.2,
      parapet: { t: 1.4, h: 0.25 },
      slot: 'roof2',
      color: '76834c',
      top: '808c55'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[56.4,-9],[51,-61]],
      h: 1.5,
      batter: 3.2,
      walk: 1.6,
      slope: 4.2,
      parapet: { t: 1.4, h: 0.25 },
      slot: 'roof2',
      color: '76834c',
      top: '808c55'
    },
    { t: 'wall', path: [[-49.2,24],[-48.2,38]], h: [1.7,1.3], thick: 1.2, ragged: 0.35, step: 1.1 },
    {
      t: 'wall',
      path: [[-43.6,28.4],[-47.4,28.7],[-46.8,34.6],[-43,34.2]],
      h: [1.6,2,1.8,1.4],
      thick: 0.7,
      ragged: 0.4,
      step: 0.9
    },
    { t: 'wall', path: [[-51.4,1],[-47.6,0.7]], h: [1.1,0.8], thick: 1, ragged: 0.4 },
    { t: 'wall', path: [[-50.9,7],[-47,6.7]], h: [1,0.8], thick: 1, ragged: 0.4 },
    {
      t: 'wall',
      path: [[-32.08,130.32],[-33.8,131.24],[-39.06,121.35],[-34.2,118.76],[-28.94,128.65],[-30.66,129.57]],
      h: [1,1.05,1.25,1.2,1.05,1],
      thick: 0.6,
      ragged: 0.15,
      step: 1.6
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '9c9585',
      at: [[-35.36,0,126.17,8.4,0.42,1.1,62],[-32.27,0,124.53,8.4,0.42,1.1,62]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b9b19c',
      at: [[-35.27,0,120.58,0.42,1.25,0.5,62],[-36.21,0,120.85,0.42,1.25,0.5,62],[-36.95,0,121.47,0.42,1.25,0.5,62]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'c7bfaa',
      at: [[-35.27,1.24,120.58,0.54,0.16,0.62,62],[-36.21,1.24,120.85,0.54,0.16,0.62,62],[-36.95,1.24,121.47,0.54,0.16,0.62,62],[-35.27,0,120.58,0.52,0.2,0.6,62],[-36.21,0,120.85,0.52,0.2,0.6,62],[-36.95,0,121.47,0.52,0.2,0.6,62]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '6e6658',
      at: [[-34.51,0,121.65,0.22,1.35,0.22,62],[-36.49,0,122.7,0.22,1.35,0.22,62],[-33.53,0,123.5,0.22,1.35,0.22,62],[-35.51,0,124.55,0.22,1.35,0.22,62],[-32.54,0,125.36,0.22,1.35,0.22,62],[-34.52,0,126.41,0.22,1.35,0.22,62],[-31.56,0,127.21,0.22,1.35,0.22,62],[-33.53,0,128.26,0.22,1.35,0.22,62]]
    }
  ],
  bury: 1.07
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
