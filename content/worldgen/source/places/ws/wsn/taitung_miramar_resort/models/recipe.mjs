// Taitung Miramar Resort: A long cream resort block along the Shanyuan shore, with red tiled mansard roofs and arched dormers, rows of balconies, an arcade at the foot, square pyramid-roofed towers and a round entrance pavilion on the road side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taitung_miramar_resort',
  title: 'Taitung Miramar Resort',
  anchor: [121.18551172,22.83122585],
  heading: 84.92,
  description: 'A long cream resort block along the Shanyuan shore, with red tiled mansard roofs and arched dormers, rows of balconies, an arcade at the foot, square pyramid-roofed towers and a round entrance pavilion on the road side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-61.54,8.75],[-34.82,6.43],[-33.28,10.99],[-11.28,12.11],[-1.77,20.14],[10.48,15.98],[14.14,5.8],[22.49,5.17],[22.28,1.28],[29.78,0.84],[35.35,-5.84],[77.27,1.2],[97.45,10.45],[106.98,-3.62],[58.12,-19.57],[-4.3,-19.87],[-19.75,-10.74],[-46.44,-5.65],[-100.89,-17.95],[-107.39,-3.89]]
    }
  ],
  parts: []
};

const design = {
  front: 14,
  tone: { wall: 'e8dab6', roof: 'b4533c', trim: 'f1ead6', base: 'c9bda0', glass: '37434b', door: '4a3a30' },
  mat: { wall: 'stucco', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 14.2,
      floors: [4,3.4,3.4,3.4],
      face: { style: 'modern', bay: 3.8, w: 2.3, h: 0.66, rows: { "0": { style: 'arched', bay: 3.8, w: 2.8, h: 0.8 } } },
      cornice: 'band',
      roof: { type: 'hip', pitch: 34, over: 0.6 }
    },
    {
      of: { rect: [-84,-3,8,10,0] },
      h: 20.5,
      floors: 5,
      y: 0.02,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.55 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { rect: [-47,1.5,7,9,0] },
      h: 19.5,
      floors: 5,
      y: 0.02,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.55 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { rect: [-16,-11,7.5,9.5,0] },
      h: 22,
      floors: 5,
      y: 0.02,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.55 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { rect: [18,-8,7.5,9.5,0] },
      h: 22,
      floors: 5,
      y: 0.02,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.55 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { rect: [60,-10,8,10,0] },
      h: 20.5,
      floors: 5,
      y: 0.02,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.55 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { rect: [94,-1,8,10,0] },
      h: 19.5,
      floors: 5,
      y: 0.02,
      face: { style: 'modern', bay: 3, w: 1.5, h: 0.55 },
      cornice: 'band',
      roof: { type: 'pyramid', rise: 3.6, over: 0.6 }
    },
    {
      of: { circle: [1,15,9,10,0] },
      h: 9,
      floors: [5,4],
      y: 0.03,
      face: { style: 'curtain', bay: 2.8 },
      courses: [1],
      cornice: 'modern',
      corniceScale: 1.6,
      roof: { type: 'pyramid', rise: 3.4 }
    }
  ],
  parts: [
    { t: 'bands', near: 1, mass: 0, ys: [4,7.4,10.8], h: 0.28, out: 0.9, color: 'f1ead6' },
    { t: 'dormers', near: 2, mass: 0, edge: 0, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 10, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 11, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 13, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 14, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 16, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 17, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 2, mass: 0, edge: 19, bay: 5.5, w: 1.6, h: 1.2, in: 0.5, roof: 'round' },
    { t: 'canopy', near: 1, mass: 7, edge: 4, w: 7, depth: 3, y: 4.2, color: 'f1ead6' }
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
