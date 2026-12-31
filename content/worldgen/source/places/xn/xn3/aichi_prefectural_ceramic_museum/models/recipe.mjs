// Aichi Prefectural Ceramic Museum: The Aichi Prefectural Ceramic Museum in Seto: spreading pale wings under broad dark hipped roofs with green edges, roof lanterns over the halls and a slim square white tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aichi_prefectural_ceramic_museum',
  title: 'Aichi Prefectural Ceramic Museum',
  anchor: [137.0977609,35.18563985],
  heading: -78.69,
  description: 'The Aichi Prefectural Ceramic Museum in Seto: spreading pale wings under broad dark hipped roofs with green edges, roof lanterns over the halls and a slim square white tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 18,
  ground: false,
  tone: { wall: 'dcdad0', trim: '6f8a7e', roof: '555c5e', base: 'a49f92', glass: '34464e', door: '3a3f3c' },
  mat: { wall: 'concrete_panel', roof: 'metal_standing_seam' },
  masses: [
    {
      of: {
        ring: [[-9.5,9.6],[1.42,16.9],[4.3,-11.05],[39,-10],[36.08,12.21],[36,37],[14,37.29],[1.62,35.28],[-2.21,37.29],[-4.36,30.25]]
      },
      h: 11,
      floors: 2,
      face: { style: 'ribbon', h: 0.46 },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.3 }
    },
    {
      of: {
        ring: [[-22.56,-19.62],[-1.3,-16.65],[4.3,-11.05],[13,-11],[13.77,-44.55],[-24.66,-48.81],[-26.62,-28.76],[-21.5,-28.04]]
      },
      h: 9,
      floors: 2,
      face: { style: 'ribbon', h: 0.46 },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 23, over: 1.3 },
      y: 0.02
    },
    {
      of: { ring: [[13,-10],[38.66,-8.47],[52.82,-7.32],[56.32,-37.14],[12.72,-41.1]] },
      h: 8.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.46 },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 23, over: 1.3 },
      y: 0.02
    },
    {
      of: { ring: [[-64.09,48.92],[-38.59,39.59],[-35.85,48.25],[-2.21,37.29],[-9.49,9.63],[-70.22,29.48]] },
      h: 8.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.46 },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, over: 1.6 },
      y: 0.02
    },
    {
      of: { ring: [[14.59,41.64],[67.62,46.72],[70.43,16.04],[36.08,12.21],[36,37],[14,37.29]] },
      h: 8.8,
      floors: 2,
      face: { style: 'ribbon', h: 0.46 },
      base: { h: 0.6, out: 0.12 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 23, over: 1.3 },
      y: 0.02
    },
    {
      of: { rect: [16,14,16,11,0] },
      y: 13.6,
      h: 2.6,
      floors: 1,
      face: { style: 'ribbon', h: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.4 }
    },
    {
      of: { rect: [-7,-31,11,9,0] },
      y: 10.4,
      h: 2.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.2 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [3.9], h: 0.3, out: 0.7, color: '6f8a7e' },
    { t: 'bands', mass: 1, ys: [3.9], h: 0.3, out: 0.7, color: '6f8a7e' },
    { t: 'bands', mass: 2, ys: [3.9], h: 0.3, out: 0.7, color: '6f8a7e' },
    { t: 'bands', mass: 3, ys: [3.9], h: 0.3, out: 0.7, color: '6f8a7e' },
    { t: 'bands', mass: 4, ys: [3.9], h: 0.3, out: 0.7, color: '6f8a7e' },
    { t: 'box', at: [-32,0,-10], size: [4.6,23,4.6], color: 'dcdad0' },
    { t: 'box', at: [-32,23,-10], size: [5.8,0.5,5.8], color: '6f8a7e' },
    { t: 'box', at: [-32,23.5,-10], size: [4.4,2.6,4.4], slot: 'glass' },
    { t: 'box', at: [-32,26.1,-10], size: [5.6,0.6,5.6], color: '555c5e' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 4, h: 3 }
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
