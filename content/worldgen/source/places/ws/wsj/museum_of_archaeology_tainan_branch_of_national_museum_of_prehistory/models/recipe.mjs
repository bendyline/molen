// Museum of Archaeology, Tainan Branch of National Museum of Prehistory: The Museum of Archaeology in Tainan Science Park: blocks of near-black rough stone divided by thin pale joints and irregular vertical strips, split by a deep wedge-shaped cut with the tall entrance opening beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_archaeology_tainan_branch_of_national_museum_of_prehistory',
  title: 'Museum of Archaeology, Tainan Branch of National Museum of Prehistory',
  anchor: [120.28371582,23.10093629],
  heading: 0,
  description: 'The Museum of Archaeology in Tainan Science Park: blocks of near-black rough stone divided by thin pale joints and irregular vertical strips, split by a deep wedge-shaped cut with the tall entrance opening beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.96,36.28],[36.09,36.28],[35.82,3.33],[-8.13,17.06],[-13.07,3.33],[35.27,-15.9],[36.09,-35.67],[-36.96,-35.67]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: '43454a', trim: 'aeb3b4', roof: '5c5e60', base: '35373a', glass: '1d262c', door: '26292c' },
  mat: { wall: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 18,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '8e9395',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [5.6,11.4], h: 0.22, out: 0.07, color: '8e9395' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 0.9000000000000001, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 5.8, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 8.6, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 11.4, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 16.3, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 19.1, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 21.900000000000002, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 26.8, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 29.6, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 32.4, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 37.300000000000004, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 40.1, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 42.9, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 47.800000000000004, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 50.6, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 53.4, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 58.300000000000004, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 61.1, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 63.89999999999999, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 68.8, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 0, x: 71.6, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 0.9000000000000001, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 5.633333333333334, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 8.266666666666667, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 10.9, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 15.633333333333333, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 18.26666666666667, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 20.900000000000002, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 25.633333333333333, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 28.26666666666667, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 30.900000000000002, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 5, x: 0.9000000000000001, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 5, x: 5.660000000000001, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 5, x: 8.32, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 5, x: 10.980000000000002, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 5, x: 15.74, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 5, x: 18.400000000000002, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 0.9000000000000001, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 5.8, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 8.6, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 11.4, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 16.3, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 19.1, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 21.900000000000002, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 26.8, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 29.6, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 32.4, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 37.300000000000004, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 40.1, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 42.9, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 47.800000000000004, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 50.6, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 53.4, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 58.300000000000004, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 61.1, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 63.89999999999999, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 68.8, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 6, x: 71.6, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 0.9000000000000001, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 5.750000000000001, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 8.5, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 11.25, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 16.1, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 18.85, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 21.6, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 26.45, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 29.200000000000003, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 31.95, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 36.800000000000004, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 39.550000000000004, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 42.3, w: 0.5, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 47.150000000000006, w: 0.22, y: 5.8, h: 11.6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 49.9, w: 0.22, y: 11.6, h: 6, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 52.65, w: 0.5, y: 0.3, h: 11.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 57.50000000000001, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 60.25, w: 0.22, y: 0.3, h: 17.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 63, w: 0.5, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 67.85, w: 0.22, y: 5.8, h: 5.4, d: 0.09, color: '9ba0a2' },
    { t: 'relief', near: 1, mass: 0, edge: 7, x: 70.6, w: 0.22, y: 0.3, h: 5.2, d: 0.09, color: '9ba0a2' },
    { t: 'window', mass: 0, edge: 1, u: 0.52, y: 0.1, w: 13, h: 6.8, head: 'flat', frame: '6c7072', lights: [8,2] },
    { t: 'canopy', mass: 0, edge: 1, u: 0.52, w: 14.5, depth: 1.4, y: 7, thick: 0.5, color: '7d8284' },
    { t: 'box', at: [42,0,12], size: [0.5,2.6,15], color: '2f3134' },
    { t: 'sign', at: [42.33,12], deg: -90, text: 'MUSEUM OF ARCHAEOLOGY', h: 0.6, y: 1.4, w: 12, color: 'd8dcdc' }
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
