// Broch of Mousa: The Broch of Mousa in Shetland: an Iron Age drystone tower, broad at the foot, curving in to a narrower waist and open at the top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'broch_of_mousa',
  title: 'Broch of Mousa',
  anchor: [-1.18202507,59.99526653],
  heading: 72,
  description: 'The Broch of Mousa in Shetland: an Iron Age drystone tower, broad at the foot, curving in to a narrower waist and open at the top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: true,
  bury: 1.5,
  tone: { wall: '75726a', base: '75726a', roof: '75726a', glass: '0d0b09' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall' },
  masses: [],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      n: 32,
      color: '7a776d',
      capBottom: false,
      layers: [[-1.5,8.2],[0,7.95],[2.2,7.15],[4.6,6.45],[7.2,5.95],[9.8,5.72],[12,5.72],[13,5.85],[13,4.1],[8,3.9],[3,3.9]]
    },
    {
      t: 'boxes',
      color: '76736a',
      at: [[4.98,12.95,0.44,1,0.2,1.25,95],[4.66,12.95,1.82,1.12,0.48,1.25,111.36],[2.93,12.95,4.05,1.36,0.34,1.25,144.09],[1.67,12.95,4.71,1,0.62,1.25,160.45],[-1.14,12.95,4.87,1.24,0.48,1.25,193.18],[-2.47,12.95,4.35,1.36,0.76,1.25,209.55],[-4.43,12.95,2.33,1.12,0.62,1.25,242.27],[-4.9,12.95,0.99,1.24,0.2,1.25,258.64],[-4.66,12.95,-1.82,1,0.76,1.25,291.36],[-3.95,12.95,-3.06,1.12,0.34,1.25,307.73],[-1.67,12.95,-4.71,1.36,0.2,1.25,340.45],[-0.28,12.95,-4.99,1,0.48,1.25,356.82],[2.47,12.95,-4.35,1.24,0.34,1.25,389.55],[3.59,12.95,-3.48,1.36,0.62,1.25,405.91],[4.9,12.95,-0.99,1.12,0.48,1.25,438.64]]
    },
    { t: 'box', at: [-4.75,0,6.3], size: [1.1,1.55,0.5], slot: 'glass', bars: false, color: '0d0b09', deg: 37 },
    { t: 'box', at: [-4.7,1.55,6.2], size: [1.9,0.45,0.8], color: '8a867b', deg: 37 },
    { t: 'boxes', color: '87837a', at: [[-5.45,0,5.82,0.42,1.55,0.7,37],[-4.1,0,6.85,0.42,1.55,0.7,37]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
