// Capa House: The Capa House on Jahnallee in Leipzig: a five-storey ochre corner apartment house of about 1910 with a steep red tile roof, an eight-sided corner turret with a belled red cap, bowed bays and balconies, and shops in the ground floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'capa_house',
  title: 'Capa House',
  anchor: [12.34211752,51.33817161],
  heading: 0,
  description: 'The Capa House on Jahnallee in Leipzig: a five-storey ochre corner apartment house of about 1910 with a steep red tile roof, an eight-sided corner turret with a belled red cap, bowed bays and balconies, and shops in the ground floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.92,6.03],[8.41,8.08],[8.22,8.64],[14.38,10.13],[17.36,-2.55],[11.39,-4.04],[12.14,-7.21],[-1.48,-10.76],[-4.46,-10.57],[-13.23,-4.04],[-16.77,-1.06],[-6.7,10.88]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd3b26a', wall2: 'ada48f', trim: 'e8dfc4', roof: '9a4a3a', base: '8e8674', glass: '36424c', door: '4a3626' },
  mat: { wall: 'stucco', wall2: 'stone_limestone', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [4.4,3.2,3.2,3.2,3],
      face: {
        style: 'georgian',
        bay: 2.7,
        w: 1.25,
        h: 0.62,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'shop', bay: 3.6, w: 2.6 }, "3": { style: 'georgian', surround: 'hood' } }
      },
      faces: { "10": 'blank' },
      base: { h: 0.6 },
      courses: [1,4],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 47, over: 0.55 }
    },
    {
      of: { circle: [11.6,-5.2,2.9,8,22.5] },
      h: 20.4,
      floors: [4.4,3.2,3.2,3.2,3,3.4],
      face: { style: 'georgian', bay: 2.2, w: 1, h: 0.6, edge: 0.3, lights: [2,3], surround: 'flat' },
      courses: [1,5],
      cornice: 'classical',
      y: 0.02,
      roof: { type: 'bell', rise: 4.8, over: 0.4, color: '9a4a3a', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 3, u: 0.5, w: 5, depth: 1.1, y: 4.4, h: 12.4, floors: 4, shape: 'bow', roof: 'flat' },
    { t: 'bay', mass: 0, edge: 8, u: 0.45, w: 4.2, depth: 1, y: 4.4, h: 12.4, floors: 4, shape: 'cant', roof: 'flat' },
    { t: 'gable', mass: 0, edge: 6, u: 0.55, w: 5.6, h: 2.4, rise: 2.6, out: 0.1, window: true },
    { t: 'balcony', mass: 0, edge: 6, u: 0.78, w: 4, depth: 1.1, y: 7.6 },
    { t: 'balcony', mass: 0, edge: 6, u: 0.78, w: 4, depth: 1.1, y: 10.8 },
    { t: 'balcony', mass: 0, edge: 6, u: 0.78, w: 4, depth: 1.1, y: 14 },
    { t: 'dormers', mass: 0, edges: [3,6,8], bay: 3.4, w: 1.2, h: 1.4, roof: 'round' },
    { t: 'door', mass: 0, edge: 6, u: 0.3, w: 2, h: 3.2, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[-9,0,22,1.2,0.8],[2,1,23,1.2,0.8]] }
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
