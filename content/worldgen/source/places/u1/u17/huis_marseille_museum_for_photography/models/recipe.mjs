// Huis Marseille, Museum for Photography: Huis Marseille on the Keizersgracht in Amsterdam: a three-bay sandstone canal house of the seventeenth century with tall white sash windows and a high carved neck gable above its stoop.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'huis_marseille_museum_for_photography',
  title: 'Huis Marseille, Museum for Photography',
  anchor: [4.88500302,52.36756438],
  heading: 1.975,
  description: 'Huis Marseille on the Keizersgracht in Amsterdam: a three-bay sandstone canal house of the seventeenth century with tall white sash windows and a high carved neck gable above its stoop.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a89478', trim: 'e6ddca', roof: '5a5450', base: '7a7268', glass: '38444a', door: '2c3830', wall2: '7a5244' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', wall2: 'brick' },
  masses: [
    {
      of: { rect: [-14.2,-0.25,1.200000000000001,7.3,0] },
      h: 14.2,
      floors: [2,4.4,3.8,3],
      face: 'blank',
      faces: { "3": { style: 'georgian', bay: 2.3, w: 1.35, h: 0.72, edge: 0.3, rows: { "0": { h: 0.4 } } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.20000000000000018,-0.25,27.6,7.3,0] },
      h: 13.4,
      floors: 4,
      slot: 'wall2',
      face: 'blank',
      faces: { "1": { style: 'georgian', bay: 3 } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 3,
      w: 5.6,
      h: 5.6,
      thick: 0.5,
      shape: [[0,1],[0.22,0.96],[0.34,0.9],[0.38,0.84],[0.38,0.4],[0.52,0.34],[0.62,0.18],[1,0.12]],
      finial: 'ball'
    },
    { t: 'window', mass: 0, edge: 3, y: 14.8, w: 1.3, h: 2, head: 'flat' },
    { t: 'door', mass: 0, edge: 3, u: 0.5, w: 1.4, h: 2.8, y: 1.6, head: 'round', steps: 8 },
    { t: 'boxes', slot: 'trim', at: [[-14.95,16.9,-0.25,0.2,0.25,2.6]] }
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
