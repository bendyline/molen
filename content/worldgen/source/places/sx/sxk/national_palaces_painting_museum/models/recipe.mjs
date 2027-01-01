// National Palaces Painting Museum: The Crown Prince Residence of Dolmabahçe Palace in Istanbul, now the National Palaces Painting Museum: a long cream stone palace on the Bosphorus with two tall storeys of arched windows, pilasters, a balustraded roof line and a central pediment.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_palaces_painting_museum',
  title: 'National Palaces Painting Museum',
  anchor: [29.00271951,41.03966298],
  heading: -20.556,
  description: 'The Crown Prince Residence of Dolmabahçe Palace in Istanbul, now the National Palaces Painting Museum: a long cream stone palace on the Bosphorus with two tall storeys of arched windows, pilasters, a balustraded roof line and a central pediment.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-38.39,-8.31],[-40.81,-8.25],[-40.65,8.64],[-38.73,8.64],[-38.78,19.68],[-29.16,19.69],[-29.26,16.75],[-19.65,16.76],[-19.72,18.89],[-13.03,18.99],[-13.08,16.57],[-6.8,16.52],[-7.02,18.37],[8.08,18.49],[8.21,16.86],[14.99,16.75],[15.12,18.97],[21.61,19],[21.48,16.78],[31.8,16.81],[31.73,18.95],[38.93,19],[38.82,8.37],[41.45,8.4],[41.35,-7.99],[38.5,-8.1],[38.5,-19.64],[30.81,-19.64],[30.78,-17],[21.37,-16.94],[21.39,-19.56],[-19.93,-19.67],[-20.12,-16.61],[-30.03,-16.49],[-30.09,-18.91],[-38.28,-18.85]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 12,
  tone: { wall: 'd5cfbd', trim: 'e8e4d6', roof: '7b7d7c', base: 'b9b2a0', glass: '384249', door: '574b3c' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [6.2,5.8],
      face: {
        style: 'classical',
        bay: 3.5,
        w: 1.5,
        h: 0.62,
        sillAt: 0.18,
        head: 'round',
        surround: 'arch',
        frame: 'f0ede2',
        rows: { "0": { style: 'classical', head: 'segment', surround: 'hood' } }
      },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 7, w: 0.5, d: 0.2 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [0.5,16.4,15.4,4.6,0] },
      y: 0.02,
      h: 13,
      floors: [6.2,5.8],
      face: { style: 'classical', bay: 2.9, w: 1.7, h: 0.7, sillAt: 0.14, head: 'round', surround: 'arch', frame: 'f0ede2' },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'gable', pitch: 17, dir: 90, over: 0.4, gableColor: 'd5cfbd' }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 12.9, h: 1.1 },
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 13,
      depth: 1,
      h: 5.6,
      y: 6.3,
      n: 6,
      r: 0.28,
      order: 'corinthian',
      ped: 0,
      color: 'e8e4d6'
    },
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 4, head: 'round', surround: 'arch', steps: 4 },
    { t: 'wall', path: [[-41,26],[41,26]], thick: 0.5, h: 1.3, color: 'cfc8b6' },
    { t: 'box', at: [-39.2,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-33.6,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-28.000000000000004,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-22.400000000000006,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-16.800000000000004,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-11.200000000000003,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-5.6000000000000085,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [-7.105427357601002e-15,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [5.599999999999994,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [11.199999999999996,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [16.799999999999997,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [22.39999999999999,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [27.999999999999986,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [33.599999999999994,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' },
    { t: 'box', at: [39.19999999999999,1.4,26], size: [0.7,2.8,0.8], color: 'e4dfd0' }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
