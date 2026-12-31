// Aikey Brae Stone Circle: A recumbent stone circle with a huge lying block on the south-south-west, a broad pointed flanker beside it, separate slim uprights and several fallen stones.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aikey_brae_stone_circle',
  title: 'Aikey Brae Stone Circle',
  anchor: [-2.07041667,57.51396324],
  heading: 0,
  description: 'A recumbent stone circle with a huge lying block on the south-south-west, a broad pointed flanker beside it, separate slim uprights and several fallen stones.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  mat: { base: 'stone_granite', roof2: 'gravel', wall: 'stone_drywall', trim: 'stone_granite' },
  parts: [
    {
      t: 'rock',
      at: [-2.095,7.306],
      w: 4.1,
      d: 1.15,
      h: 1.35,
      deg: 196,
      color: '8f8b7d',
      shape: [[0,0.82],[0.28,1],[0.7,0.98],[1,0.9]],
      seed: 51,
      rough: 0.07
    },
    {
      t: 'rock',
      at: [0.938,7.643],
      w: 1.55,
      d: 0.8,
      h: 2.15,
      deg: 173,
      color: 'a9a69a',
      shape: [[0,1],[0.35,0.94],[0.68,0.72],[1,0.16]],
      seed: 58,
      rough: 0.07
    },
    {
      t: 'rock',
      at: [-5.085,5.648],
      w: 2.3,
      d: 0.9,
      h: 0.35,
      deg: 236,
      color: '7f7c70',
      shape: [[0,1],[1,0.76]],
      seed: 65,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-7.857,-0.826],
      w: 0.85,
      d: 0.55,
      h: 1.6,
      deg: 276,
      color: '9c9a8f',
      shape: [[0,1],[0.6,0.82],[1,0.26]],
      seed: 72,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-5.035,-6.217],
      w: 0.75,
      d: 0.5,
      h: 1.45,
      deg: 321,
      color: '8d8c82',
      shape: [[0,1],[0.6,0.82],[1,0.26]],
      seed: 79,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [1.663,-7.825],
      w: 1.1,
      d: 0.6,
      h: 1.75,
      deg: 12,
      color: '807d70',
      shape: [[0,0.88],[0.55,1],[1,0.45]],
      seed: 86,
      rough: 0.1,
      lean: [0.08,0.05]
    },
    {
      t: 'rock',
      at: [7.724,1.086],
      w: 0.95,
      d: 0.5,
      h: 1.8,
      deg: 98,
      color: 'a6a398',
      shape: [[0,1],[0.66,0.92],[1,0.58]],
      seed: 93,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [6.225,-4.864],
      w: 2,
      d: 0.8,
      h: 0.45,
      deg: 77,
      color: '8a877a',
      shape: [[0,1],[1,0.76]],
      seed: 3,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [5.303,5.303],
      w: 1.9,
      d: 0.9,
      h: 0.5,
      deg: 105,
      color: '98948a',
      shape: [[0,1],[1,0.76]],
      seed: 10,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-7.417,2.997],
      w: 1.5,
      d: 0.7,
      h: 0.3,
      deg: 268,
      color: '85827a',
      shape: [[0,1],[1,0.76]],
      seed: 17,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-1.732,-7.503],
      w: 1.2,
      d: 0.8,
      h: 0.3,
      deg: 347,
      color: '8a877e',
      shape: [[0,1],[1,0.76]],
      seed: 24,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [0.025,-7.481],
      w: 0.43456771172641306,
      d: 0.31122854899294905,
      h: 0.2759915110561997,
      deg: 0.2,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 31,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [1.867,-7.291],
      w: 0.6801634273404489,
      d: 0.3311423642779118,
      h: 0.2505315318342764,
      deg: 14.4,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 38,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [3.772,-6.47],
      w: 0.5654675115903955,
      d: 0.32230322941395567,
      h: 0.12572267856332472,
      deg: 30.2,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 45,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [5.318,-5.529],
      w: 0.36373277001093807,
      d: 0.462051439955394,
      h: 0.12362979184137657,
      deg: 43.9,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 52,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [6.696,-3.565],
      w: 0.39281847789534363,
      d: 0.33978239831176327,
      h: 0.2516069466237968,
      deg: 62,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 59,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [7.337,-2.244],
      w: 0.45687532725569324,
      d: 0.3375696011171385,
      h: 0.1337298693062621,
      deg: 73,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 66,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [7.596,-0.39],
      w: 0.7396563943650107,
      d: 0.436054217632045,
      h: 0.16156621684262062,
      deg: 87.1,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 73,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [7.302,1.405],
      w: 0.5212040874204831,
      d: 0.48631178395880853,
      h: 0.14283455697703173,
      deg: 100.9,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 80,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [6.948,3.209],
      w: 0.35125826847215647,
      d: 0.4343681573722279,
      h: 0.22715235956828111,
      deg: 114.8,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 87,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [5.798,4.627],
      w: 0.5499312152562197,
      d: 0.4950533726907452,
      h: 0.186730712816352,
      deg: 128.6,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 94,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [4.7,5.826],
      w: 0.5809195293684752,
      d: 0.47434327243317964,
      h: 0.2382450334436726,
      deg: 141.1,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 4,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [2.766,7.103],
      w: 0.6448477164143696,
      d: 0.4055430570842645,
      h: 0.2550803821379668,
      deg: 158.7,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 11,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [1.077,7.513],
      w: 0.6024752744924626,
      d: 0.48427206665146516,
      h: 0.23168704399620765,
      deg: 171.8,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 18,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-0.18,7.438],
      w: 0.35799632738635406,
      d: 0.4051149862527382,
      h: 0.2605911719129653,
      deg: 181.4,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 25,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-2.425,7.011],
      w: 0.5182313087279908,
      d: 0.36394077104923783,
      h: 0.1986629865935538,
      deg: 199.1,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 32,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-3.993,6.304],
      w: 0.4904547815182013,
      d: 0.4369881026956136,
      h: 0.25368643256952056,
      deg: 212.4,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 39,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-5.63,5.027],
      w: 0.4471150710247457,
      d: 0.4078820353330229,
      h: 0.17102846831083296,
      deg: 228.2,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 46,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-6.427,3.927],
      w: 0.5364603557223745,
      d: 0.39329379418995813,
      h: 0.2618353299214505,
      deg: 238.6,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 53,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-7.217,1.838],
      w: 0.4828851262456737,
      d: 0.3078304692840902,
      h: 0.22893985903414432,
      deg: 255.7,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 60,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-7.395,0.441],
      w: 0.7085709790728287,
      d: 0.48003241102378524,
      h: 0.27046985651701105,
      deg: 266.6,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 67,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-7.314,-1.368],
      w: 0.6763002257910558,
      d: 0.4877828522861819,
      h: 0.2132158017437905,
      deg: 280.6,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 74,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-6.917,-3.116],
      w: 0.5213451483374228,
      d: 0.42363393410196293,
      h: 0.26236856010102205,
      deg: 294.3,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 81,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-6.231,-4.416],
      w: 0.7322019888204523,
      d: 0.45558736808307004,
      h: 0.15310113694984465,
      deg: 305.3,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 88,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-4.888,-5.633],
      w: 0.5214869818650186,
      d: 0.4244082541190437,
      h: 0.15218887476832604,
      deg: 319.1,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 95,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-3.128,-6.764],
      w: 0.6661239852415747,
      d: 0.4545138055909774,
      h: 0.21933922191150484,
      deg: 335.2,
      color: '9d998c',
      shape: [[0,1],[1,0.76]],
      seed: 5,
      rough: 0.1
    },
    {
      t: 'rock',
      at: [-0.996,-7.362],
      w: 0.5281992281670682,
      d: 0.4639864343778754,
      h: 0.13162646933051292,
      deg: 352.3,
      color: '8d7565',
      shape: [[0,1],[1,0.76]],
      seed: 12,
      rough: 0.1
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
