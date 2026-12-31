// Visakha Museum: Visakha Museum in an old Dutch bungalow on Beach Road: a low salmon-coloured house with white parapets and pillared verandas, a projecting white portico, and naval guns in the front garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'visakha_museum',
  title: 'Visakha Museum',
  anchor: [83.33377819,17.72081749],
  heading: 26.565,
  description: 'Visakha Museum in an old Dutch bungalow on Beach Road: a low salmon-coloured house with white parapets and pillared verandas, a projecting white portico, and naval guns in the front garden.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.56,-8.81],[9.21,-8.68],[9.21,-14.4],[0.06,-14.28],[0.05,-11.1],[-21.69,-10.71],[-21.56,-0.29],[-8.21,-0.28],[-8.22,6.71],[-3.25,6.45],[-2.99,13.96],[11.76,13.59],[11.88,6.84],[21.68,6.71]]
    }
  ],
  parts: [],
  ground: {
    x: -26.3,
    z: -19,
    step: 6,
    nx: 10,
    h: [3.9,3.8,3.4,2.8,2.2,1.3,0.4,-0.5,-1.1,-0.5,3.1,2.9,2.5,1.8,1.1,0.4,-0.4,-0.7,-1,-0.8,2.5,2.2,1.6,1,0.3,-0.1,-0.5,-0.8,-1,-1.1,2.1,1.6,1.1,0.6,0.2,-0.2,-0.7,-1,-1.1,-1.1,1.9,1.5,1.1,0.5,0,-0.4,-0.9,-1.1,-1,-0.9,2,1.6,1.1,0.5,-0.1,-0.4,-0.8,-1.1,-1,-0.8,2.2,1.9,1.3,0.7,0.1,-0.3,-0.6,-0.9,-1.1,-0.7,2.4,2,1.6,1,0.4,-0.1,-0.4,-0.8,-1,-0.7,2.5,2.2,1.9,1.3,0.7,0.1,-0.2,-0.3,-0.5,-0.6,2.7,2.4,2,1.6,1,0.5,0.2,0.1,0,-0.2]
  }
};

const design = {
  front: 10,
  tone: { wall: 'd9a67c', trim: 'ece7da', roof: 'b4745a', base: 'b59072', glass: '37424a', door: '5a3c2a' },
  mat: { wall: 'stucco', roof: 'tile_flat', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 5.8,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.3, h: 0.6, surround: 'flat', trim: 'ece7da' },
      base: { h: 0.6 },
      cornice: 'classical',
      corniceColor: 'ece7da',
      roof: { type: 'flat', parapet: 0.9, coping: 'ece7da' }
    },
    {
      of: { rect: [0.2,-1,18,9,0] },
      y: 5.8,
      h: 1.8,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.1, h: 0.55 },
      cornice: 'simple',
      corniceColor: 'ece7da',
      roof: { type: 'flat', parapet: 0.5, coping: 'ece7da' }
    }
  ],
  parts: [
    { t: 'portico', edge: 10, w: 9, depth: 4, h: 5, n: 4, r: 0.32, order: 'doric', ped: 0, color: 'ece7da' },
    { t: 'door', edge: 10, w: 2, h: 3, head: 'round' },
    {
      t: 'veranda',
      mass: 0,
      edges: [6,8,12],
      depth: 2,
      h: 4.2,
      bay: 2.6,
      r: 0.18,
      order: 'square',
      color: 'ece7da',
      roofColor: 'b4745a'
    },
    {
      t: 'turned',
      at: [-13,24],
      n: 16,
      color: '8d949a',
      layers: [[0,2.6],[0.5,2.6],[0.5,2.2],[2.4,2.2],[3.3,1.3],[3.3,0.05]]
    },
    {
      t: 'rods',
      color: '5a5f64',
      lines: [[[-13.5,1.9,25.8],[-13.5,2.4,28.6],0.18],[[-12.5,1.9,25.8],[-12.5,2.4,28.6],0.18]]
    },
    {
      t: 'turned',
      at: [13,23],
      n: 16,
      color: '8d949a',
      layers: [[0,2.6],[0.5,2.6],[0.5,2.2],[2.4,2.2],[3.3,1.3],[3.3,0.05]]
    },
    {
      t: 'rods',
      color: '5a5f64',
      lines: [[[12.5,1.9,24.8],[12.5,2.4,27.6],0.18],[[13.5,1.9,24.8],[13.5,2.4,27.6],0.18]]
    },
    { t: 'box', at: [0,0,27], size: [3.4,1.2,1.8], color: '7a4a3a', deg: 0 },
    { t: 'turned', at: [0,27], n: 12, color: 'e4e4e0', layers: [[1.2,1],[1.6,1.1],[1.8,0.05]] }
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
