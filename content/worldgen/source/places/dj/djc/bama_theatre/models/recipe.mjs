// Bama Theatre: Gray limestone city hall and theatre of the New Deal years, three storeys with fluted stripped-classical piers, a rounded stage-house top at the corner, and a blue marquee with BAMA in red letters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bama_theatre',
  title: 'Bama Theatre',
  anchor: [-87.56820386,33.20845427],
  heading: 71.565,
  description: 'Gray limestone city hall and theatre of the New Deal years, three storeys with fluted stripped-classical piers, a rounded stage-house top at the corner, and a blue marquee with BAMA in red letters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'a39a86', trim: 'bfb6a0', roof: '77746c', base: '5e5a52', glass: '39444c', door: '4a2a24' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[12.2,15.4],[12.1,18.9],[20.4,19],[20.5,-19.1],[-11.7,-18.8],[-16.9,-17.4],[-20.5,-13.9],[-20.6,15.6]] },
      h: 12.6,
      floors: [4.6,4,4],
      face: { bay: 3.4, w: 1.5, h: 0.6, lights: [2,3], surround: 'flat', trim: 'cfc6b0', frame: 'd8d4c6' },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'modern',
      pilasters: { bay: 3.4, w: 0.55, d: 0.18, y: 4.6 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-7,-18.7],[-11.7,-18.75],[-15,-18],[-17.6,-16.7],[-19.4,-14.9],[-20.45,-12.4],[-20.5,-5],[-7,-5]] },
      y: 12.6,
      h: 4.4,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 1.9, w: 0.7, d: 0.22 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'canopy', edge: 5, w: 7.6, depth: 3.4, y: 3.5, thick: 1.9, color: '23407a' },
    { t: 'canopy', edge: 5, w: 7.8, depth: 3.5, y: 3.3, thick: 0.22, color: 'a8302e' },
    { t: 'canopy', edge: 5, w: 7.8, depth: 3.5, y: 5.4, thick: 0.22, color: 'a8302e' },
    { t: 'canopy', edge: 4, w: 6.2, depth: 2.6, y: 3.5, thick: 1.9, color: '23407a' },
    { t: 'canopy', edge: 4, w: 6.4, depth: 2.7, y: 3.3, thick: 0.22, color: 'a8302e' },
    { t: 'canopy', edge: 4, w: 6.4, depth: 2.7, y: 5.4, thick: 0.22, color: 'a8302e' },
    { t: 'relief', edge: 4, w: 5, y: 3.7, h: 1.5, d: 2.68, color: 'eeece2' },
    { t: 'relief', edge: 4, x: 1, w: 0.45, y: 3.85, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 1.6800000000000002, w: 0.45, y: 3.85, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 2.3600000000000003, w: 0.45, y: 3.85, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 3.04, w: 0.45, y: 3.85, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 3.72, w: 0.45, y: 3.85, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 4.4, w: 0.45, y: 3.85, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 1, w: 0.45, y: 4.3, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 1.6800000000000002, w: 0.45, y: 4.3, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 2.3600000000000003, w: 0.45, y: 4.3, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 3.04, w: 0.45, y: 4.3, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 3.72, w: 0.45, y: 4.3, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 4.4, w: 0.45, y: 4.3, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 1, w: 0.45, y: 4.75, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 1.6800000000000002, w: 0.45, y: 4.75, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 2.3600000000000003, w: 0.45, y: 4.75, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 3.04, w: 0.45, y: 4.75, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 3.72, w: 0.45, y: 4.75, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 4, x: 4.4, w: 0.45, y: 4.75, h: 0.24, d: 2.72, color: '2a2c2e', near: 2 },
    { t: 'relief', edge: 5, x: 0.81625, w: 0.33249999999999996, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 1.3624999999999998, w: 0.76, y: 4.994, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 1.3624999999999998, w: 0.76, y: 4.297, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 1.3624999999999998, w: 0.76, y: 3.6, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 1.695, w: 0.285, y: 3.7640000000000002, h: 0.574, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 1.695, w: 0.285, y: 4.502, h: 0.533, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 2.3162499999999997, w: 0.33249999999999996, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 3.1712499999999997, w: 0.33249999999999996, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 2.74375, w: 0.5225, y: 4.994, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 2.74375, w: 0.5225, y: 4.215, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 3.802, w: 0.304, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 4.923, w: 0.304, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 4.0965, w: 0.285, y: 4.789, h: 0.369, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 4.3625, w: 0.247, y: 4.42, h: 0.49199999999999994, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 4.6285, w: 0.285, y: 4.789, h: 0.369, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 5.56625, w: 0.33249999999999996, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 6.421250000000001, w: 0.33249999999999996, y: 3.6, h: 1.64, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 5.99375, w: 0.5225, y: 4.994, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'relief', edge: 5, x: 5.99375, w: 0.5225, y: 4.215, h: 0.24599999999999997, d: 3.5, color: 'd8403a' },
    { t: 'door', edge: 5, w: 4, h: 3, lights: [4,1], color: 'e4e0d4' },
    { t: 'door', edge: 6, u: 0.3, w: 2.4, h: 3, color: 'e4e0d4' },
    { t: 'door', edge: 3, u: 0.3, w: 2.4, h: 3, color: 'e4e0d4' }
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
