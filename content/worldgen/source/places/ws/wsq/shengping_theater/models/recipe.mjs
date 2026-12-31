// Shengping Theater: Old hill-town cinema of weathered gray brick: a flat concrete entrance porch on square columns with the name board, small windows with pale lattice screens above and a painted film poster.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shengping_theater',
  title: 'Shengping Theater',
  anchor: [121.8432519,25.108515],
  heading: 57.381,
  description: 'Old hill-town cinema of weathered gray brick: a flat concrete entrance porch on square columns with the name board, small windows with pale lattice screens above and a painted film poster.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[6.71,14.82],[6.91,-14.58],[-7.42,-14.77],[-7.76,14.86]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: '9a9584', trim: 'b4ad9a', roof: '45433f', base: '6e6a60', glass: '39444a', door: '2c2622' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_granite', trim: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [4.6,4.8],
      face: { bay: 4, w: 1, h: 0.35, sillAt: 0.45, surround: 'flat', frame: '5a5448' },
      faces: { "3": 'blank' },
      base: { h: 0.6 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'portico', edge: 3, w: 7, depth: 1.8, h: 4.3, n: 4, r: 0.22, order: 'square', ped: 0, color: 'b4ad9a' },
    { t: 'door', edge: 3, w: 3, h: 3.1 },
    { t: 'relief', edge: 3, w: 7.4, y: 3.9, h: 1.15, d: 2.05, color: '8c877a' },
    { t: 'relief', edge: 3, w: 4.6, y: 4.1, h: 0.75, d: 2.1, color: 'd6d0bd' },
    { t: 'relief', edge: 3, x: 5.75, w: 0.55, y: 4.2, h: 0.55, d: 2.14, color: '33302a' },
    { t: 'relief', edge: 3, x: 6.75, w: 0.55, y: 4.2, h: 0.55, d: 2.14, color: '33302a' },
    { t: 'relief', edge: 3, x: 7.75, w: 0.55, y: 4.2, h: 0.55, d: 2.14, color: '33302a' },
    { t: 'relief', edge: 3, x: 8.75, w: 0.55, y: 4.2, h: 0.55, d: 2.14, color: '33302a' },
    { t: 'relief', edge: 3, x: 3.45, w: 2.3, y: 6.7, h: 1.9, d: 0.08, color: 'aeb4b4' },
    { t: 'relief', edge: 3, x: 3.45, w: 2.3, y: 6.7, h: 0.07, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 3.45, w: 2.3, y: 7.62, h: 0.07, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 3.45, w: 2.3, y: 8.540000000000001, h: 0.07, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 2.75, w: 0.07, y: 6.7, h: 1.9, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 3.45, w: 0.07, y: 6.7, h: 1.9, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 4.15, w: 0.07, y: 6.7, h: 1.9, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 11.05, w: 2.3, y: 6.7, h: 1.9, d: 0.08, color: 'aeb4b4' },
    { t: 'relief', edge: 3, x: 11.05, w: 2.3, y: 6.7, h: 0.07, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 11.05, w: 2.3, y: 7.62, h: 0.07, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 11.05, w: 2.3, y: 8.540000000000001, h: 0.07, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 10.350000000000001, w: 0.07, y: 6.7, h: 1.9, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 11.05, w: 0.07, y: 6.7, h: 1.9, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, x: 11.75, w: 0.07, y: 6.7, h: 1.9, d: 0.12, color: '5a5e5e', near: 2 },
    { t: 'relief', edge: 3, w: 1.4, y: 5.3, h: 1.9, d: 0.08, color: '6a3a3a' },
    { t: 'canopy', edge: 3, w: 2.4, depth: 0.7, y: 7.5, thick: 0.15, color: '3a3c3c' },
    { t: 'relief', edge: 3, x: 11.1, w: 0.55, y: 0, h: 3.6, d: 2.2, color: 'e4e0d2' }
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
