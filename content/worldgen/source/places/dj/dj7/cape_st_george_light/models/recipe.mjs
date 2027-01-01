// Cape St. George Light: Cape St. George Light on St. George Island: a rebuilt white conical tower with shuttered windows and a small black gallery and lantern, beside the red brick keeper’s house museum.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_st_george_light',
  title: 'Cape St. George Light',
  anchor: [-84.862702,29.66302407],
  heading: 0,
  description: 'Cape St. George Light on St. George Island: a rebuilt white conical tower with shuttered windows and a small black gallery and lantern, beside the red brick keeper’s house museum.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'efede6', trim: 'e8e5dc', roof: '57514c', base: 'b9b3a6', glass: '303c45', door: '6d6458' },
  mat: { wall: 'stucco', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: { ring: [[-19.3,6],[-7.9,0.5],[-4.5,8],[-16,13.2]] },
      h: 3.6,
      floors: 1,
      color: '9c5443',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.9, color: '8a4a3c' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 0.9, color: '57514c' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 18.4,
      r: 3.25,
      top: 1.85,
      curve: 0,
      color: 'f0eee7',
      door: { deg: 0, w: 1.1, h: 2.3, y: 0.55, color: '57514a' },
      windows: { n: 3, deg: [0,270], from: 6, to: 16, w: 0.7, h: 0.95, frame: '8a8478' },
      gallery: { out: 0.6, style: 'plain', color: '1f2226' },
      lantern: { r: 1.4, h: 1.7, sill: 0.6, n: 8, color: '1f2226', roof: '1f2226', top: 'dome', rise: 0.8, vane: true }
    },
    { t: 'boxes', slot: 'base', color: '8a4a3c', at: [[0,0,3.45,1.9,0.55,0.9,0],[0,0,4,1.9,0.28,0.5,0]] }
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
