// Huddersfield Town Hall: Huddersfield Town Hall in warm brown sandstone: an Italianate concert hall block with rusticated ground floor, round-arched windows between Corinthian columns, a pedimented end front to Princess Street and a lower office range behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'huddersfield_town_hall',
  title: 'Huddersfield Town Hall',
  anchor: [-1.78261597,53.64390677],
  heading: -76.43,
  description: 'Huddersfield Town Hall in warm brown sandstone: an Italianate concert hall block with rusticated ground floor, round-arched windows between Corinthian columns, a pedimented end front to Princess Street and a lower office range behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[8.13,-10.63],[-37.2,-10.61],[-37.19,10.51],[8.14,10.49]] },
    { ring: [[8.14,10.49],[37.8,10.43],[37.63,-10.65],[8.13,-10.63]] }
  ],
  ground: {
    x: -42.3,
    z: -15.4,
    step: 6,
    nx: 16,
    h: [1.5,1.4,1.3,1.3,1.1,1,0.9,0.8,0.7,0.7,0.6,0.6,0.5,0.5,0.4,0.3,1.2,1.1,1,0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.3,0.2,0.2,0.1,0,-0.1,0.9,0.7,0.6,0.5,0.4,0.3,0.3,0.2,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,0.5,0.4,0.2,0.2,0.1,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.8,0.2,0,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-1,-1.1,-1.1,-1.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1,-1,-1.2,-1.3,-1.4,-1.5,-1.6,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.2,-1.3,-1.3,-1.4,-1.5,-1.6,-1.7,-1.8,-1.9]
  }
};

const design = {
  front: 3,
  tone: { wall: 'a98f6e', wall2: 'a98f6e', trim: 'c2aa86', roof: '555b62', base: '8a755c', glass: '39424a', door: '33261f' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'part:0',
      h: 14.6,
      floors: [6,8.6],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 2.1,
        h: 0.56,
        sillAt: 0.22,
        lights: [2,2],
        surround: 'arch',
        rows: { "1": { style: 'arched', bay: 4.2, w: 2, h: 0.68, sillAt: 0.14, lights: [2,3], surround: 'arch' } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      pilasters: { bay: 4.2, w: 0.6, d: 0.35, y: 6.3 },
      roof: { type: 'mansard', lower: 3, lowerRise: 2.8, deck: true, over: 0 }
    },
    {
      of: 'part:1',
      h: 10.4,
      floors: [5,5.4],
      face: { style: 'arched', bay: 4.2, w: 2.1, h: 0.56, sillAt: 0.22, lights: [2,2], surround: 'arch' },
      base: { h: 1.2, out: 0.15 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 4.2, w: 0.55, d: 0.2, y: 5.2 },
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 14.6, d: -0.3 },
    {
      t: 'front',
      mass: 0,
      edge: 1,
      shape: 'arch',
      w: 10.5,
      h: 4.4,
      thick: 0.9,
      finial: 'ball',
      holes: [{"x":0,"y":1.3,"w":1.6,"h":1.6,"head":"round"}]
    },
    { t: 'column', at: [-37.9,9.4], y: 6.3, h: 7.4, r: 0.32, order: 'corinthian', deg: 0 },
    { t: 'column', at: [-37.9,5.6], y: 6.3, h: 7.4, r: 0.32, order: 'corinthian', deg: 0 },
    { t: 'column', at: [-37.9,-5.6], y: 6.3, h: 7.4, r: 0.32, order: 'corinthian', deg: 0 },
    { t: 'column', at: [-37.9,-9.4], y: 6.3, h: 7.4, r: 0.32, order: 'corinthian', deg: 0 },
    { t: 'balcony', mass: 0, edge: 1, w: 9, depth: 0.9, y: 6.1 },
    { t: 'portal', mass: 0, edge: 1, w: 4.4, h: 5, d: 0.6, doorW: 2.4, doorH: 3.9, rise: 0.2 },
    { t: 'finial', at: [-15,17.4,0], h: 4, kind: 'spire' },
    {
      t: 'cupola',
      at: [-28,0],
      y: 17.3,
      r: 1.8,
      n: 4,
      drum: 1.2,
      wins: 4,
      rise: 2.4,
      shape: 'pyramid',
      color: '6a6f74',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 1.6
    }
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
