// Palm Springs Art Museum: E. Stewart Williams museum at the foot of the San Jacinto mountains: rough brown volcanic-stone blocks under a deep pale concrete roof, with a shaded recessed entrance up broad stairs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'palm_springs_art_museum',
  title: 'Palm Springs Art Museum',
  anchor: [-116.54993512,33.82419102],
  heading: -90,
  description: 'E. Stewart Williams museum at the foot of the San Jacinto mountains: rough brown volcanic-stone blocks under a deep pale concrete roof, with a shaded recessed entrance up broad stairs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.6,23.38],[-36.6,26.6],[-33.63,26.6],[-24.45,36.53],[-14.77,27.1],[14.99,26.85],[24.91,36.03],[33.59,26.85],[37.07,26.85],[37.07,23.87],[46.25,14.45],[37.56,5.77],[37.56,1.8],[34.09,1.8],[28.14,-3.91],[28.14,-25.98],[19.7,-25.73],[19.46,-34.66],[17.47,-36.65],[14.99,-34.42],[9.53,-34.17],[9.29,-37.14],[-9.07,-37.14],[-8.82,-34.42],[-15.02,-34.42],[-16.76,-36.15],[-18.74,-34.17],[-19.49,-27.47],[-27.67,-27.22],[-27.92,-3.91],[-33.38,1.55],[-37.59,1.55],[-37.59,5.52],[-46.03,14.2]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: '86614b', wall2: 'c6b08c', roof: 'c6b08c', trim: 'cbb794', base: 'b9a684', glass: '27313a', door: '26292c' },
  mat: { wall: 'stone_drywall', wall2: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: 2,
      face: { style: 'slits', bay: 16, w: 1.4, h: 0.8 },
      faces: { "4": { style: 'curtain', bay: 2.6, glass: '27313a', frame: '4a4038' } },
      base: { h: 1.6, out: 0.8, color: 'b9a684' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: {
        ring: [[-31,-6],[-28,-28],[28,-27],[32,0],[41,9],[41,29],[25,38],[15,30],[-15,30],[-25,38],[-41,28],[-41,9],[-31,0]]
      },
      y: 10.45,
      h: 2.6,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-8,-11.5,28,27,0] },
      y: 13.05,
      h: 3.4,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [0,0,31], size: [29,1.2,7], slot: 'base' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b4a48a',
      at: [[-8.5,0,42.5,7,0.25,0.9,0],[-8.5,0,41.6,7,0.47,0.9,0],[-8.5,0,40.7,7,0.69,0.9,0],[-8.5,0,39.8,7,0.91,0.9,0],[-8.5,0,38.9,7,1.13,0.9,0],[-8.5,0,38,7,1.35,0.9,0],[8.5,0,42.5,7,0.25,0.9,0],[8.5,0,41.6,7,0.47,0.9,0],[8.5,0,40.7,7,0.69,0.9,0],[8.5,0,39.8,7,0.91,0.9,0],[8.5,0,38.9,7,1.13,0.9,0],[8.5,0,38,7,1.35,0.9,0]]
    },
    { t: 'box', at: [0,0,37.5], size: [9,2.2,6], slot: 'base' },
    { t: 'box', at: [0,3.6,28.4], size: [9,3,0.5], slot: 'trim' },
    { t: 'box', at: [0,3.7,28.7], size: [7,2.2,0.12], slot: 'trim', color: '2a2f33' },
    {
      t: 'turned',
      at: [0,38],
      n: 7,
      slot: 'trim',
      color: 'c8cacc',
      layers: [[2.2,0.4],[2.8,1.1],[3.6,0.6],[4.3,1.2],[5.1,0.3]]
    },
    { t: 'boxes', slot: 'trim', color: '2d2723', at: [[-24.4,5.8,36.62,3,4.4,0.1,0],[24.9,5,36.15,2.6,5,0.1,0]], deg: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9b23c',
      near: 2,
      at: [[-16,0,47,0.35,1.1,0.35,0],[-12,0,47,0.35,1.1,0.35,0],[-8,0,47,0.35,1.1,0.35,0],[-4,0,47,0.35,1.1,0.35,0],[0,0,47,0.35,1.1,0.35,0],[4,0,47,0.35,1.1,0.35,0],[8,0,47,0.35,1.1,0.35,0],[12,0,47,0.35,1.1,0.35,0],[16,0,47,0.35,1.1,0.35,0]]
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
