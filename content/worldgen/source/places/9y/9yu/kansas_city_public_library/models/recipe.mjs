// Kansas City Public Library: The Central Library of Kansas City in the former First National Bank: a white marble temple front of six giant columns under a heavy entablature, long sides with tall piers and a flag on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kansas_city_public_library',
  title: 'Kansas City Public Library',
  anchor: [-94.58387459,39.10268967],
  heading: -87.769,
  description: 'The Central Library of Kansas City in the former First National Bank: a white marble temple front of six giant columns under a heavy entablature, long sides with tall piers and a flag on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ddd5c4', trim: 'e9e3d4', roof: '9a968c', base: 'b8ad9a', glass: '2a333c', door: '6a4a28' },
  mat: { wall: 'stone_marble', roof: 'membrane', trim: 'stone_marble' },
  masses: [
    {
      of: { rect: [0.1999999999999993,-0.5,77.6,35,0] },
      h: 16,
      floors: 1,
      face: { style: 'curtain', bay: 1.4 },
      faces: {
        "0": { style: 'modern', bay: 4.6, w: 2, h: 0.7 },
        "1": { style: 'modern', bay: 5, w: 1.6, h: 0.6 },
        "2": { style: 'modern', bay: 4.6, w: 2, h: 0.7 },
        "3": 'blank'
      },
      pilasters: { bay: 4.6, w: 2.3, d: 0.45, color: 'ddd5c4', edges: [0,2] },
      base: { h: 2, out: 0.3 },
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      roof: { type: 'flat', parapet: 1.8, coping: 'e9e3d4' }
    },
    {
      of: { rect: [4,0,52,22,0] },
      y: 16,
      h: 4.4,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      color: 'a9bcc2',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 3, x: 6.5, y: 2.2, w: 3, h: 11, d: 0.08, slot: 'glass', color: '2a333c' },
    { t: 'relief', mass: 0, edge: 3, x: 12, y: 2.2, w: 3, h: 11, d: 0.08, slot: 'glass', color: '2a333c' },
    { t: 'relief', mass: 0, edge: 3, x: 17.5, y: 2.2, w: 3, h: 11, d: 0.08, slot: 'glass', color: '2a333c' },
    { t: 'relief', mass: 0, edge: 3, x: 23, y: 2.2, w: 3, h: 11, d: 0.08, slot: 'glass', color: '2a333c' },
    { t: 'relief', mass: 0, edge: 3, x: 28.5, y: 2.2, w: 3, h: 11, d: 0.08, slot: 'glass', color: '2a333c' },
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      w: 30,
      depth: 2.4,
      y: 2,
      h: 14.2,
      n: 6,
      r: 0.95,
      order: 'corinthian',
      ped: 0,
      rows: 1,
      steps: 6
    },
    { t: 'relief', mass: 0, edge: 3, x: 4, y: 3, w: 2, h: 9, d: 0.1, slot: 'glass', color: '2a333c' },
    { t: 'relief', mass: 0, edge: 3, x: 31, y: 3, w: 2, h: 9, d: 0.1, slot: 'glass', color: '2a333c' },
    { t: 'door', mass: 0, edge: 3, y: 2, w: 3, h: 3.8 },
    { t: 'turned', at: [-39.3,-0.5], color: 'b9ae96', n: 8, layers: [[18,0.4],[18.6,1.3],[19.6,0.9],[20,0.1]] },
    { t: 'flag', at: [-36,-0.5], y: 17.6, h: 9, color: 'b5372e' }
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
