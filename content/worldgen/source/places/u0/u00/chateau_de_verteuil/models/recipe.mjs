// Château de Verteuil: The château of the La Rochefoucauld family above the Charente at Verteuil: a tall pale stone block and long wings, tied together by round towers with corbelled galleries and pointed slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chateau_de_verteuil',
  title: 'Château de Verteuil',
  anchor: [0.2305095,45.9824946],
  heading: -8,
  description: 'The château of the La Rochefoucauld family above the Charente at Verteuil: a tall pale stone block and long wings, tied together by round towers with corbelled galleries and pointed slate roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.59,-0.34],[25.14,-1.73],[26.57,-2.99],[28.5,-6.27],[28.62,-10.04],[27.23,-13.58],[24.05,-16.33],[14.02,-17.95],[11.47,-1.34]]
    }
  ],
  parts: [],
  ground: {
    x: -42.5,
    z: -48.7,
    step: 6,
    nx: 14,
    h: [2.1,2.3,2.5,2.4,2.4,2.3,2.2,2,1.9,1.6,1.4,1,0.5,0,1.9,2,2.2,2.2,2.1,2,2,1.8,1.6,1.4,1.2,0.8,0.4,-0.1,1.6,1.8,1.9,1.9,1.8,1.8,1.7,1.6,1.4,1.2,1,0.6,0.2,-0.3,1.4,1.5,1.6,1.6,1.6,1.5,1.5,1.3,1.2,1,0.8,0.4,0,-0.6,1.1,1.3,1.4,1.4,1.4,1.3,1.3,1.1,1,0.8,0.6,0.2,-0.2,-0.8,0.9,1,1.1,1.1,1.1,1.1,1.1,0.9,0.8,0.6,0.4,0,-0.4,-1,0.6,0.8,0.8,0.9,0.9,0.8,0.8,0.7,0.6,0.4,0.2,-0.2,-0.6,-1.2,0.3,0.5,0.5,0.6,0.6,0.5,0.5,0.4,0.3,0.1,-0.1,-0.5,-0.9,-1.5,0,0.1,0.2,0.2,0.2,0.2,0.1,0,-0.1,-0.2,-0.4,-0.8,-1.2,-1.8,-0.3,-0.2,-0.1,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.6,-0.8,-1.2,-1.5,-2.2,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.8,-1,-1.2,-1.5,-1.9,-2.6,-1,-0.9,-0.8,-0.8,-0.8,-0.9,-0.9,-1,-1.2,-1.3,-1.6,-1.9,-2.4,-3,-1.3,-1.3,-1.3,-1.2,-1.2,-1.3,-1.3,-1.4,-1.6,-1.7,-2,-2.4,-2.8,-3.4,-1.8,-1.7,-1.7,-1.7,-1.7,-1.8,-1.8,-1.9,-2.1,-2.2,-2.5,-2.9,-3.3,-3.8,-2.2,-2.2,-2.2,-2.2,-2.2,-2.3,-2.3,-2.4,-2.6,-2.7,-3.1,-3.4,-3.9,-4.3,-2.6,-2.6,-2.6,-2.7,-2.7,-2.8,-2.9,-3,-3.1,-3.3,-3.6,-3.9,-4.4,-4.9,-3,-3,-3.1,-3.1,-3.2,-3.3,-3.4,-3.6,-3.7,-3.9,-4.2,-4.5,-5,-5.5,-3.4,-3.5,-3.6,-3.7,-3.8,-3.9,-4,-4.1,-4.3,-4.5,-4.7,-5.1,-5.5,-6]
  }
};

const design = {
  bury: 4,
  tone: { wall: 'd8cdb4', trim: 'e0d6c0', roof: '4b5362', base: 'c3b799', glass: '39424a', door: '5b4a38' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[4.6,23.7],[23.3,24.2],[21.5,38.4],[7.5,38.4],[7.08,31.36],[3.17,30.81]] },
      h: 21.5,
      floors: [5,4.4,4.4,4.2,3.5],
      face: { style: 'tudor', bay: 3.9, w: 1.5, h: 0.52, lights: [2,3], surround: 'none', edge: 1.4 },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 42, over: 0.35 }
    },
    {
      of: { ring: [[6.54,14.31],[16.85,15.55],[16.03,18.37],[23.75,20.08],[23.3,24.2],[4.6,23.7]] },
      h: 23,
      floors: [6,5.6,5.6,5.8],
      face: { style: 'tudor', bay: 7, w: 1.5, h: 0.44, lights: [2,3], surround: 'none', edge: 1.6 },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'vault', rise: 6.6, over: 0.35 }
    },
    {
      of: { circle: [14.3,41.5,6.9,16,0] },
      h: 24,
      floors: [5,4.4,4.4,4.4,5.8],
      face: { bay: 8.5, w: 1.2, h: 1.9, n: 1, edge: 0.2, surround: 'flat', skip: [] },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "2": { bay: 99, w: 1.2, h: 1.9, lights: [2,2], surround: 'none', edge: 0.2 },
        "3": 'blank',
        "4": 'blank',
        "5": 'blank',
        "6": { bay: 99, w: 1.2, h: 1.9, lights: [2,2], surround: 'none', edge: 0.2 },
        "7": 'blank',
        "8": 'blank',
        "9": 'blank',
        "10": { bay: 99, w: 1.2, h: 1.9, lights: [2,2], surround: 'none', edge: 0.2 },
        "11": 'blank',
        "12": 'blank',
        "13": 'blank',
        "14": { bay: 99, w: 1.2, h: 1.9, lights: [2,2], surround: 'none', edge: 0.2 },
        "15": 'blank'
      },
      base: { h: 1.6, out: 0.3 },
      cornice: 'corbel',
      corniceScale: 2.1,
      dentils: 0.9,
      roof: { type: 'cone', rise: 8.6, over: 0.8, finial: 'spire', finialH: 2 }
    },
    {
      of: { circle: [21.4,40.9,2.1,8,0] },
      h: 23,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      corniceScale: 0.9,
      roof: { type: 'cone', rise: 4, over: 0.25, finial: 'spire', finialH: 0.9 }
    },
    {
      of: 'plan',
      h: 9.4,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.5, gap: 0.5, h: 0.55 }, thick: 0.5, color: 'b9ad93' }
    },
    {
      of: { circle: [19.7,-9.2,6.4,16,0] },
      y: 9.3,
      h: 9.6,
      floors: [4.1,5.5],
      face: 'blank',
      faces: {
        "0": 'blank',
        "1": { style: 'tudor', bay: 99, w: 1.35, h: 2, lights: [2,3], surround: 'none', edge: 0.12, rows: { "1": null } },
        "2": 'blank',
        "3": 'blank',
        "4": 'blank',
        "5": { style: 'tudor', bay: 99, w: 1.35, h: 2, lights: [2,3], surround: 'none', edge: 0.12, rows: { "1": null } },
        "6": 'blank',
        "7": 'blank',
        "8": 'blank',
        "9": { style: 'tudor', bay: 99, w: 1.35, h: 2, lights: [2,3], surround: 'none', edge: 0.12, rows: { "1": null } },
        "10": 'blank',
        "11": 'blank',
        "12": 'blank',
        "13": { style: 'tudor', bay: 99, w: 1.35, h: 2, lights: [2,3], surround: 'none', edge: 0.12, rows: { "1": null } },
        "14": 'blank',
        "15": 'blank'
      },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 2.1,
      dentils: 0.9,
      roof: { type: 'cone', rise: 10.6, over: 0.8, finial: 'spire', finialH: 2 }
    },
    {
      of: {
        ring: [[-34.2,-26.6],[-30.2,-15.2],[-6.6,-29.24],[0,-30.19],[23.75,-30.6],[24.6,-41],[-4.35,-39.39],[-12,-38.4],[-17,-35.6]]
      },
      h: 12.4,
      floors: 3,
      face: { style: 'tudor', bay: 4, w: 1.4, h: 0.52, lights: [2,3], surround: 'none', edge: 1.4 },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 46, over: 0.35 }
    },
    {
      of: { circle: [24.8,-39.6,4.4,10,0] },
      h: 18.4,
      floors: 3,
      face: 'blank',
      faces: {
        "0": 'blank',
        "1": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "2": 'blank',
        "3": 'blank',
        "4": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "5": 'blank',
        "6": 'blank',
        "7": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "8": 'blank',
        "9": 'blank'
      },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 1.5,
      dentils: 0.8,
      roof: { type: 'cone', rise: 7.4, over: 0.6, finial: 'spire', finialH: 1.4 }
    },
    {
      of: { circle: [-7.1,-38.5,3,10,0] },
      h: 15.6,
      floors: 3,
      face: 'blank',
      faces: {
        "0": 'blank',
        "1": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "2": 'blank',
        "3": 'blank',
        "4": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "5": 'blank',
        "6": 'blank',
        "7": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "8": 'blank',
        "9": 'blank'
      },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 1.5,
      dentils: 0.8,
      roof: { type: 'cone', rise: 6.4, over: 0.6, finial: 'spire', finialH: 1.4 }
    },
    {
      of: { circle: [-14.4,-36.4,2.8,10,0] },
      h: 15.6,
      floors: 3,
      face: 'blank',
      faces: {
        "0": 'blank',
        "1": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "2": 'blank',
        "3": 'blank',
        "4": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "5": 'blank',
        "6": 'blank',
        "7": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "8": 'blank',
        "9": 'blank'
      },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 1.5,
      dentils: 0.8,
      roof: { type: 'cone', rise: 6.2, over: 0.6, finial: 'spire', finialH: 1.4 }
    },
    {
      of: { circle: [-34.6,-24,2.85,10,0] },
      h: 14.8,
      floors: 3,
      face: 'blank',
      faces: {
        "0": 'blank',
        "1": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "2": 'blank',
        "3": 'blank',
        "4": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "5": 'blank',
        "6": 'blank',
        "7": { bay: 99, w: 0.7, h: 1.5, lights: [1,2], surround: 'none', edge: 0.1 },
        "8": 'blank',
        "9": 'blank'
      },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 1.5,
      dentils: 0.8,
      roof: { type: 'cone', rise: 6.2, over: 0.6, finial: 'spire', finialH: 1.4 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[16.6,33,32.5,2.6,1.3],[9.8,34,30.5,2.2,1.1],[12,27,31.5,2.4,1.1],[-20,-28,21.5,2,1],[4,-35,21.5,2.2,1.1]],
      color: 'cfc4aa',
      pots: 0
    },
    { t: 'dormers', mass: 6, edge: 3, n: 4, w: 1.6, h: 2.2, in: 0.6, roof: 'gable' },
    { t: 'door', mass: 6, edge: 1, w: 2.4, h: 3.4, head: 'round' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
