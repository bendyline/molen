// Sands Atlantic City: The Sands casino hotel in Atlantic City, imploded in 2007: two offset white slabs with narrow upright window strips and an orange Sands sign near the top, standing on a dark glazed casino podium.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sands_atlantic',
  title: 'Sands Atlantic City',
  anchor: [-74.431,39.358],
  heading: 24,
  description: 'The Sands casino hotel in Atlantic City, imploded in 2007: two offset white slabs with narrow upright window strips and an orange Sands sign near the top, standing on a dark glazed casino podium.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  deg: -38.6,
  tone: { wall: '24282e', trim: 'dedcd4', roof: '8c8a84', base: '2a2c30', glass: '2c3a46', door: '22262a' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: { rect: [5.31,3.44,70,38,-38.6] },
      h: 15,
      floors: 3,
      face: { style: 'curtain', bay: 2.6, glass: '2c4a60', frame: '22272c' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'band',
      corniceColor: '3a3e44',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [41.54,-2.46,24,9,-38.6] },
      h: 12,
      floors: 3,
      color: 'b59a7a',
      face: { style: 'modern', bay: 4 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [12.03,-5.77,27,17,-38.6] },
      y: 15,
      h: 63,
      floors: 19,
      color: 'dedcd4',
      face: { style: 'classical', bay: 3.1, w: 1.25, h: 0.93, surround: 'none', frame: '3a4046', glass: '2a343c', lights: [1,1] },
      base: false,
      cornice: 'band',
      corniceColor: 'dedcd4',
      roof: { type: 'flat', parapet: 1, color: '8c8a84' }
    },
    {
      of: { rect: [-13.28,4.2,25,17,-38.6] },
      y: 15,
      h: 59,
      floors: 18,
      color: 'dedcd4',
      face: { style: 'classical', bay: 3.1, w: 1.25, h: 0.93, surround: 'none', frame: '3a4046', glass: '2a343c', lights: [1,1] },
      base: false,
      cornice: 'band',
      corniceColor: 'dedcd4',
      roof: { type: 'flat', parapet: 1, color: '8c8a84' }
    }
  ],
  parts: [
    { t: 'box', at: [17.37,74.2,0.92], size: [27.1,3.2,0.12], deg: -38.6, color: 'dedcd4' },
    { t: 'sign', at: [20.6,-1.45], deg: -38.6, y: 71.8, h: 3.6, text: 'SANDS', color: 'd0642c', w: 17 },
    {
      t: 'boxes',
      near: 1,
      color: 'dedcd4',
      at: [[6.92,15,9.32,0.7,55.5,0.35,-38.6],[10.83,15,6.2,0.7,55.5,0.35,-38.6],[14.58,15,3.2,0.7,55.5,0.35,-38.6],[18.33,15,0.21,0.7,55.5,0.35,-38.6],[22.09,15,-2.79,0.7,55.5,0.35,-38.6],[25.84,15,-5.78,0.7,55.5,0.35,-38.6],[27.87,15,-7.4,0.7,55.5,0.35,-38.6]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'dedcd4',
      at: [[-17.6,15,18.66,0.7,55,0.35,-38.6],[-13.78,15,15.6,0.7,55,0.35,-38.6],[-9.95,15,12.55,0.7,55,0.35,-38.6],[-6.12,15,9.49,0.7,55,0.35,-38.6],[-2.29,15,6.43,0.7,55,0.35,-38.6],[1.78,15,3.19,0.7,55,0.35,-38.6]]
    },
    { t: 'sign', at: [7.84,25.85], deg: -38.6, y: 9.6, h: 2.4, text: 'SANDS', color: 'e0772e', w: 18 },
    { t: 'sign', at: [7.84,25.85], deg: -38.6, y: 7.2, h: 1.3, text: 'HOTEL & CASINO', color: 'e8e4da', w: 18 },
    { t: 'canopy', mass: 0, edge: 0, u: 0.36, y: 4.6, w: 16, depth: 3.5, color: '8a2c28' }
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
