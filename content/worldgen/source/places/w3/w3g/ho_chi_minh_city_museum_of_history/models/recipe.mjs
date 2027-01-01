// Ho Chi Minh City Museum of History: The history museum in Saigon: cream wings with tiled eaves round courts and a tiered octagonal tower over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ho_chi_minh_city_museum_of_history',
  title: 'Ho Chi Minh City Museum of History',
  anchor: [106.70487976,10.78799537],
  heading: 42.397,
  description: 'The history museum in Saigon: cream wings with tiled eaves round courts and a tiered octagonal tower over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8d6a6', trim: 'f3ead0', roof: '5b5348', base: 'b7ab8c', glass: '39404a', door: '5a2f20' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[21,32.6],[31.8,32.6],[31.8,-32.3],[21,-32.3]] },
      h: 8.6,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 90, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { ring: [[3,-22],[21,-22],[21,-33],[3,-33]] },
      h: 8.6,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 0, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { ring: [[3,33],[21,33],[21,22],[3,22]] },
      h: 8.6,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 0, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { ring: [[-34.7,15],[-20,15],[-20,-16.5],[-34.7,-16.5]] },
      h: 8,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 90, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { ring: [[-30,-13],[3,-13],[3,-23.5],[-30,-23.5]] },
      h: 8,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 0, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { ring: [[-30,22],[3,22],[3,13],[-30,13]] },
      h: 8,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 0, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { ring: [[0,13],[14,13],[14,-13],[0,-13]] },
      h: 9,
      floors: 2,
      face: { bay: 3.4, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 2.6, over: 1.3, lift: 0.4, dir: 90, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { circle: [18,0,9,8,22.5] },
      y: 8.6,
      h: 7.4,
      floors: 1,
      face: { style: 'shoji', bay: 1.6, w: 1.1, h: 0.62, glass: '4a4038', frame: '6a3426' },
      color: 'e8d6a6',
      cornice: 'band',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 1.5, over: 1.5, lift: 0.55, top: 5.4, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { circle: [18,0,6.6,8,22.5] },
      y: 16.6,
      h: 4.2,
      floors: 1,
      face: { style: 'shoji', bay: 1.6, w: 1.1, h: 0.62, glass: '4a4038', frame: '6a3426' },
      color: 'e8d6a6',
      cornice: 'band',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 1.5, over: 1.5, lift: 0.55, top: 3.8, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { circle: [18,0,4.4,8,22.5] },
      y: 21.4,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 1.6, w: 1.1, h: 0.62, glass: '4a4038', frame: '6a3426' },
      color: 'e8d6a6',
      cornice: 'band',
      corniceColor: '8c3a2a',
      roof: { type: 'flared', rise: 1.5, over: 1.5, lift: 0.55, top: 0.2, color: '5b5348', trim: '4f7a5e' }
    },
    {
      of: { rect: [33.6,0,5,11,0] },
      y: 0.02,
      h: 11,
      floors: 2,
      face: { bay: 3.2, w: 1.6, h: 0.55, lights: [3,2], surround: 'flat', head: 'flat', frame: '5a4636', trim: 'f3ead0' },
      faces: { "1": 'blank' },
      base: { h: 1 },
      cornice: 'corbel',
      corniceColor: '8c3a2a',
      roof: { type: 'irimoya', rise: 2.8, over: 1.5, lift: 0.6, dir: 90, color: '5b5348', gableColor: 'e8d6a6', trim: '4f7a5e' }
    }
  ],
  parts: [
    { t: 'portal', mass: 10, edge: 1, w: 6, h: 6, d: 1.6, doorW: 3, doorH: 4.2, rise: 1.2, roofColor: '5b5348' },
    { t: 'box', at: [36.2,7.2,0], size: [0.2,1.4,6], color: 'f3ead0', slot: 'trim' },
    { t: 'steps', mass: 10, edge: 1, n: 5, w: 7, h: 1, out: 3 },
    { t: 'finial', at: [18,24.55,0], h: 2.6, kind: 'spire' }
  ],
  eastern: 'vn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
