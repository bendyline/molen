// Glasgow Film Theatre: The Glasgow Film Theatre on Rose Street, the former Cosmo cinema of 1939: a dark brown brick box with a gently curved parapet, a stepped tower over the entrance with a vertical GFT sign, and a canopy above the doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glasgow_film_theatre',
  title: 'Glasgow Film Theatre',
  anchor: [-4.261271,55.8657217],
  heading: -0.210915,
  description: 'The Glasgow Film Theatre on Rose Street, the former Cosmo cinema of 1939: a dark brown brick box with a gently curved parapet, a stepped tower over the entrance with a vertical GFT sign, and a canopy above the doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[11.4,14.01],[11.44,-13.75],[-11.73,-13.93],[-11.49,13.61]]}], parts: [] };

const design = {
  ground: false,
  front: 2,
  tone: { wall: '71483a', trim: 'b9a68a', base: 'b9a68a', roof: '55524e', glass: '2a3034', door: '23201e' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [4,3.8,3.8],
      face: 'blank',
      faces: { "1": { style: 'georgian', bay: 4.5, w: 1.3, h: 0.42, frame: 'c8c2b0', rows: { "0": 'blank' } } },
      base: { h: 1, out: 0.08, color: 'b9a68a' },
      cornice: 'band',
      corniceColor: '8a6a52',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [1.6500000000000004,-9.9,19.3,7.800000000000001,0] },
      y: 11.6,
      h: 2.4,
      floors: 1,
      face: { style: 'slits', bay: 2.4, w: 0.8, h: 0.5 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 2, x: 11.8, shape: 'arch', w: 16.5, h: 2.8, thick: 0.5 },
    { t: 'box', at: [-11.68,3.6,-10.5], size: [0.16,7.2,0.3], color: 'b9a68a' },
    { t: 'box', at: [-11.7,10.8,-10.5], size: [0.2,0.3,0.9], color: 'b9a68a' },
    { t: 'box', at: [-11.68,3.6,-6], size: [0.16,7.2,0.3], color: 'b9a68a' },
    { t: 'box', at: [-11.7,10.8,-6], size: [0.2,0.3,0.9], color: 'b9a68a' },
    { t: 'box', at: [-11.68,3.6,0], size: [0.16,7.2,0.3], color: 'b9a68a' },
    { t: 'box', at: [-11.7,10.8,0], size: [0.2,0.3,0.9], color: 'b9a68a' },
    { t: 'box', at: [-11.68,3.6,4.5], size: [0.16,7.2,0.3], color: 'b9a68a' },
    { t: 'box', at: [-11.7,10.8,4.5], size: [0.2,0.3,0.9], color: 'b9a68a' },
    { t: 'box', at: [-9.3,0,9.4], size: [4.8,16.4,8.2], color: '71483a' },
    { t: 'box', at: [-9.5,16.4,9.4], size: [4.2,1.8,6], color: '71483a' },
    { t: 'box', at: [-9.7,18.2,9.4], size: [3.6,1.6,3.8], color: '71483a' },
    { t: 'box', at: [-9.62,16.4,9.4], size: [5.04,0.18,8.3], color: '8a6a52' },
    { t: 'box', at: [-9.52,18.2,9.4], size: [4.84,0.18,6.1], color: '8a6a52' },
    { t: 'box', at: [-9.4,19.8,9.4], size: [4.6,0.18,3.9], color: '8a6a52' },
    { t: 'box', at: [-12.15,6.4,9.4], size: [0.8,7.4,1.5], color: '4a342a' },
    { t: 'sign', at: [-12.58,9.4], deg: 90, y: 7.4, h: 1.25, text: 'G\nF\nT', color: 'f0e6c8' },
    { t: 'box', at: [-11.7,0,9.4], size: [0.25,3.3,8.6], color: 'b99a6a' },
    { t: 'box', at: [-12.6,3.5,9.4], size: [2.2,1.25,8.8], color: '4a342a' },
    { t: 'box', at: [-12.6,3.4,9.4], size: [2.1,0.1,8.4], color: 'f0d28a' },
    { t: 'sign', at: [-13.75,9.4], deg: 90, y: 3.85, h: 0.55, text: 'GLASGOW FILM THEATRE', color: 'f2e4b8', w: 8.2 },
    { t: 'door', at: [-11.9,7], deg: 90, w: 1.8, h: 3, lights: [2,2], color: '23201e' },
    { t: 'door', at: [-11.9,9.4], deg: 90, w: 1.8, h: 3, lights: [2,2], color: '23201e' },
    { t: 'door', at: [-11.9,11.8], deg: 90, w: 1.8, h: 3, lights: [2,2], color: '23201e' }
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
