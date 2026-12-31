// Jever Brewery: Friesian brewery known for its clusters of tall glazed octagonal storage towers above red brick halls and a glass-fronted brewhouse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jever_brewery',
  title: 'Jever Brewery',
  anchor: [7.9021158,53.5763892],
  heading: -32.347,
  description: 'Friesian brewery known for its clusters of tall glazed octagonal storage towers above red brick halls and a glass-fronted brewhouse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-14.01,-46.9],[-13.96,-42.67],[-29.65,-42.75],[-29.74,-33.99],[-37.31,-33.96],[-37.39,-18.27],[-71.96,-18.34],[-72.02,52.97],[-34.64,52.93],[-34.55,8.08],[-16.7,8.05],[-16.66,3.68],[-1.36,3.71],[-1.35,-8.24],[12.27,-8.22],[12.15,55.28],[-29.51,55.12],[-29.47,63.34],[12.68,63.38],[12.69,57.73],[47.12,57.7],[47.09,-8.84],[66.21,-8.89],[66.25,-11.6],[68.65,-11.75],[68.58,-14.95],[71.04,-14.85],[71.01,-32.71],[71.64,-33.37],[72.23,-62.79],[43.35,-63.25],[43.16,-60.64],[33.71,-60.95],[1.71,-51.84],[1.92,-46.89]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: '9a4f3c', wall2: 'c9ced2', roof: '6b6d70', trim: 'dfe2e4', base: '6e4438', glass: '4a6c8c', door: '2f3436' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: 2,
      face: { style: 'mill', bay: 5, w: 2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-24,-7,32,22,0] },
      y: 10,
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'curtain', bay: 3, glass: '4a6c8c' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { circle: [-34,29,4.8,8,22.5] },
      h: 50,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-25,29,4.8,8,22.5] },
      h: 50,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-29.5,36.8,4.8,8,22.5] },
      h: 50,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-38.5,36.8,4.8,8,22.5] },
      h: 50,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-20.5,36.8,4.8,8,22.5] },
      h: 50,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-62,35,4.8,8,22.5] },
      h: 32,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-53,35,4.8,8,22.5] },
      h: 32,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { circle: [-57.5,42.8,4.8,8,22.5] },
      h: 32,
      y: 0.02,
      floors: 1,
      slot: 'wall2',
      color: '8fa9c2',
      face: { style: 'curtain', bay: 1.9, glass: '4f7398', frame: 'c2cdd6' },
      base: false,
      cornice: 'band',
      corniceColor: 'dfe2e4',
      roof: { type: 'saucer', rise: 1.2, color: 'c3c9ce' }
    },
    {
      of: { rect: [30,31,24,34,0] },
      y: 10,
      h: 2.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 90, color: 'a4503a' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [3.6], h: 0.35, d: 0.15, color: 'dfe2e4' },
    { t: 'door', edge: 7, u: 0.5, w: 4, h: 3.4 },
    { t: 'box', at: [30,10,6], size: [1,0.3,1], slot: 'wall' }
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
