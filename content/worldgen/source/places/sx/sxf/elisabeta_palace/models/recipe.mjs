// Elisabeta Palace: Elisabeta Palace in Bucharest: long low white wings in a Romanian and Moorish style under red tiled roofs, with a round tower crowned by little arches, a carved arched gateway and loggias toward the garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'elisabeta_palace',
  title: 'Elisabeta Palace',
  anchor: [26.07960548,44.47070244],
  heading: 0.7252243,
  description: 'Elisabeta Palace in Bucharest: long low white wings in a Romanian and Moorish style under red tiled roofs, with a round tower crowned by little arches, a carved arched gateway and loggias toward the garden.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-42.03,6.76],[-40.95,7.81],[-39.46,8.22],[-37.98,7.56],[-35.86,5.4],[-27.36,21.28],[-20.37,17.57],[-32.8,-4.87],[-35.99,-4.82],[-34.01,-16.36],[-23.36,-16.07],[-23.62,-2.64],[11.99,-2.02],[11.76,14.17],[19.22,14.3],[19.37,-7.45],[42.4,-6.67],[40.51,-20.49],[-38.97,-20.98],[-41.66,2.71],[-42.28,4],[-42.48,5.27]]
    }
  ],
  parts: [],
  ground: {
    x: -47.2,
    z: -29.3,
    step: 6,
    nx: 17,
    h: [0.9,0.6,0.4,0.2,0,-0.2,-0.4,-0.5,-0.7,-0.8,-1,-1.1,-1.3,-1.5,-1.6,-1.7,-1.8,1.7,1.5,1.2,1,0.7,0.5,0.3,0.2,0.1,-0.1,-0.3,-0.5,-0.7,-0.9,-0.9,-1,-1.1,1.8,1.5,1.3,1,0.7,0.5,0.3,0.2,0,-0.1,-0.3,-0.5,-0.7,-0.9,-1,-1.1,-1.3,1.7,1.5,1.2,0.9,0.7,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-1,-1.1,-1.3,-1.4,1.7,1.5,1.2,0.9,0.7,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-1,-1.1,-1.2,-1.4,1.7,1.5,1.3,1,0.8,0.6,0.3,0.2,0,-0.2,-0.3,-0.5,-0.7,-0.9,-1,-1.2,-1.3,1.9,1.7,1.4,1.2,0.9,0.7,0.5,0.3,0.1,0,-0.2,-0.3,-0.5,-0.7,-0.8,-0.9,-1,2.2,2,1.8,1.6,1.3,1.1,0.9,0.7,0.5,0.3,0.1,-0.1,-0.2,-0.4,-0.5,-0.6,-0.6,2.5,2.3,2.1,1.9,1.7,1.5,1.2,1,0.8,0.6,0.4,0.2,0.1,-0.1,-0.1,-0.2,-0.2,2.7,2.5,2.3,2.1,1.9,1.7,1.5,1.2,1,0.8,0.6,0.5,0.3,0.2,0.1,0.1,0,2.9,2.7,2.5,2.3,2.1,1.9,1.7,1.5,1.2,1,0.9,0.8,0.6,0.5,0.4,0.4,0.3]
  }
};

const design = {
  front: 4,
  tone: { wall: 'e7e3d8', trim: 'cfc3a8', base: 'b7ad98', roof: 'a2604a', glass: '2c343a', door: '33261e' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: {
        style: 'mill',
        bay: 3.8,
        w: 1.2,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'cfc3a8',
        frame: '4a3c30',
        rows: { "0": { head: 'round', surround: 'arch' } }
      },
      base: { h: 0.7 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { rect: [3,-20.6,17,8,0] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 3.2, w: 1.5, h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.7 }
    }
  ],
  parts: [
    { t: 'arcade', mass: 0, edge: 17, depth: 0, thick: 0.4, h: 3.8, bay: 4, w: 2.8, open: 3.2, head: 'round', near: 1 },
    {
      t: 'tower',
      at: [-38.6,3.4],
      w: 8.6,
      h: 12.4,
      n: 'round',
      stages: [1.4,1],
      shrink: 1,
      belfry: false,
      top: 'cone',
      topH: 2,
      topColor: 'a2604a'
    },
    { t: 'bands', mass: 0, ys: [3.6], h: 0.25, d: 0.12, color: 'cfc3a8' },
    {
      t: 'turned',
      at: [-38.6,3.4],
      color: 'cfc3a8',
      slot: 'trim',
      layers: [[11,4.32],[11.5,4.65],[12.4,4.65],[12.5,4.3]]
    },
    {
      t: 'portal',
      mass: 0,
      edge: 4,
      u: 0.24,
      w: 7,
      h: 6.2,
      d: 0.9,
      doorW: 3.6,
      doorH: 4.4,
      rise: 1.4,
      roofColor: 'cfc3a8'
    },
    { t: 'flag', at: [-31,9], y: 9.6, h: 6, color: '2a4a8a' }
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
