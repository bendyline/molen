// Dinh III: Dinh III in Da Lat, Bao Dai’s summer palace: an ochre yellow Art Deco villa with flat roofs edged by white slabs, a rounded stair bay with a flag, horizontal windows, a curved entrance canopy and a garden pergola.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dinh_iii',
  title: 'Dinh III',
  anchor: [108.42970701,11.93009137],
  heading: 0,
  description: 'Dinh III in Da Lat, Bao Dai’s summer palace: an ochre yellow Art Deco villa with flat roofs edged by white slabs, a rounded stair bay with a flag, horizontal windows, a curved entrance canopy and a garden pergola.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -35.1,
    z: -27,
    step: 6,
    nx: 13,
    h: [3,2.8,2.5,2.2,2.3,2.6,2.9,3.4,4,4.6,5,5,5,2.1,1.9,1.7,1.5,1.7,2,2.3,2.7,3.2,3.8,4,4,4,1.2,1,1,0.9,1,1.3,1.6,2,2.4,2.9,3.1,3.1,3.1,0.3,0.2,0.2,0.2,0.4,0.7,1,1.3,1.7,2,2.2,2.2,2.2,-0.3,-0.4,-0.4,-0.4,-0.2,0.1,0.4,0.7,1,1.4,1.6,1.7,1.8,-1,-1.1,-1.1,-1.1,-0.9,-0.6,-0.3,0,0.4,0.7,1,1.2,1.4,-1.6,-1.7,-1.7,-1.7,-1.5,-1.2,-0.9,-0.6,-0.2,0.1,0.4,0.7,1,-2,-2.1,-2.1,-2.1,-1.9,-1.6,-1.2,-0.9,-0.4,0,0.3,0.6,0.9,-2.3,-2.4,-2.4,-2.4,-2.2,-1.9,-1.5,-1.1,-0.6,-0.1,0.3,0.6,0.9,-2.7,-2.8,-2.8,-2.8,-2.5,-2.2,-1.8,-1.3,-0.7,-0.1,0.3,0.6,0.9]
  }
};

const design = {
  tone: { wall: 'dfc27c', trim: 'f1ece0', roof: 'a9a49a', base: '8d857a', glass: '34464e', door: '3c3030' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'stone_drywall', trim: 'stucco' },
  masses: [
    {
      of: { rect: [2.5,4.5,31,17,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: { h: 1, color: '8d857a' },
      courses: [1],
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' }
    },
    {
      of: { rect: [-22,-4,18,10,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: { h: 1, color: '8d857a' },
      courses: [1],
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' },
      y: 0.02
    },
    {
      of: { rect: [20.5,2.5,5,13,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: { h: 1, color: '8d857a' },
      courses: [1],
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' },
      y: 0.02
    },
    {
      of: { rect: [27,3,8,6,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: { h: 1, color: '8d857a' },
      courses: false,
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' },
      y: 0.02
    },
    {
      of: { rect: [-3,-6,12,4,0] },
      h: 8.2,
      floors: 2,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: { h: 1, color: '8d857a' },
      courses: [1],
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' },
      y: 0.02
    },
    {
      of: { apse: [-14.5,-8.8,5.4,270,10,3] },
      h: 10.6,
      floors: 3,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: { h: 1, color: '8d857a' },
      courses: [1,2],
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' },
      y: 0.02
    },
    {
      of: { rect: [7,5,14,10,0] },
      h: 11,
      floors: 1,
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.48, lights: [3,1], frame: 'f1ece0' },
      base: false,
      courses: [1],
      cornice: 'modern',
      corniceColor: 'f1ece0',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: 'f1ece0' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-14.5,-18], n: 16, slot: 'trim', layers: [[3.7,5],[4.3,5]] },
    { t: 'column', at: [-18,-20], h: 3.7, r: 0.18, order: 'doric' },
    { t: 'column', at: [-11,-20], h: 3.7, r: 0.18, order: 'doric' },
    { t: 'column', at: [-14.5,-22.2], h: 3.7, r: 0.18, order: 'doric' },
    { t: 'door', mass: 5, edge: 5, w: 2.4, h: 3.2 },
    { t: 'flag', at: [-14.5,-11], y: 11.4, h: 4, color: 'c8201c' },
    { t: 'box', at: [-24,0,18], size: [0.4,4.4,0.4], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-24,4.4,13], size: [0.25,0.25,10.6], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-18,0,18], size: [0.4,4.4,0.4], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-18,4.4,13], size: [0.25,0.25,10.6], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-12,0,18], size: [0.4,4.4,0.4], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-12,4.4,13], size: [0.25,0.25,10.6], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-6,0,18], size: [0.4,4.4,0.4], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-6,4.4,13], size: [0.25,0.25,10.6], color: 'dfc27c', slot: 'wall' },
    { t: 'box', at: [-15,4.66,17.8], size: [20,0.25,0.3], color: '5a7a3a', slot: 'trim' },
    { t: 'chimneys', at: [[-24,-4,11,1,1,0],[8,5,14,1,1,0]] }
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
