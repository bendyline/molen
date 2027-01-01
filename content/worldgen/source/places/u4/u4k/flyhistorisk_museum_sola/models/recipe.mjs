// Flyhistorisk Museum, Sola: The Sola aviation museum: a tall, very long wartime hangar with olive sheet cladding, a nearly flat roof, buttress ribs on the end wall and two low rows of small windows along the side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flyhistorisk_museum_sola',
  title: 'Flyhistorisk Museum, Sola',
  anchor: [5.63142319,58.89772886],
  heading: 77.112,
  description: 'The Sola aviation museum: a tall, very long wartime hangar with olive sheet cladding, a nearly flat roof, buttress ribs on the end wall and two low rows of small windows along the side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[60.19,22.75],[59.99,-22.7],[-60.7,-22.16],[-60.5,23.3]]}], parts: [] };

const design = {
  tone: { wall: '7b7450', wall2: '6e6a48', trim: 'e4e4dc', base: '6a675c', roof: '5c5d58', glass: '3a464e', door: '4c4a3a' },
  mat: { wall: 'metal_painted', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 13.5,
      floors: [4.5,9],
      base: { h: 0.3 },
      courses: false,
      cornice: 'simple',
      corniceColor: '55543c',
      face: 'blank',
      faces: {
        "3": { style: 'modern', bay: 3, w: 1.6, h: 0.34, sillAt: 0.5, n: 22, edge: 8, rows: { "1": { h: 0.14, sillAt: 0.04 } } }
      },
      roof: { type: 'gable', pitch: 7, over: 0.4, dir: 0 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      color: '6a6640',
      at: [[-61.1,0,-21,0.9,13.4,0.8],[-61.1,0,-14,0.9,13.4,0.8],[-61.1,0,-7,0.9,13.4,0.8],[-61.1,0,0,0.9,13.4,0.8],[-61.1,0,7,0.9,13.4,0.8],[-61.1,0,14,0.9,13.4,0.8],[-61.1,0,21,0.9,13.4,0.8]]
    },
    { t: 'bands', mass: 0, ys: [8.6], h: 0.5, out: 0.35, edges: [1,3], color: '5d5a40' },
    { t: 'sign', edge: 3, u: 0.34, y: 10, h: 1.5, text: 'FLYMUSEUM', color: '26282a', board: 'e8e8e2' },
    { t: 'door', edge: 3, u: 0.3, w: 2.4, h: 3, color: 'dcdcd4' },
    { t: 'rods', color: '55585a', lines: [[[-61.4,0,12],[-61.4,17,12],0.12],[[-40,14,23.5],[-40,18,23.5],0.08]] }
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
