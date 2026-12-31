// Ethnographic Museum Artis: The long former museum range in Artis: a brick ground floor under two cream plastered storeys with tall arched and square windows, a heavy cornice and raised end and middle pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ethnographic_museum_artis',
  title: 'Ethnographic Museum Artis',
  anchor: [4.91849514,52.36574937],
  heading: -61.113,
  description: 'The long former museum range in Artis: a brick ground floor under two cream plastered storeys with tall arched and square windows, a heavy cornice and raised end and middle pavilions.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8d9b4', trim: 'f0ead8', roof: '5c6066', base: '6e4c40', door: '2e2a26', glass: '34404a' },
  mat: { wall: 'plaster_lime', roof: 'slate', base: 'brick' },
  ground: false,
  masses: [
    {
      of: { rect: [0.3,-0.1,78.6,10.9,0] },
      h: 4.6,
      floors: 1,
      color: '8a5e4a',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.62, surround: 'arch', trim: 'd8d0bc' },
      roof: { type: 'none' },
      cornice: 'band',
      corniceColor: 'ece8dc'
    },
    {
      of: { rect: [0.3,-0.1,78.4,10.7,0] },
      y: 4.6,
      h: 9.4,
      floors: [5.2,3.6],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.45,
        h: 0.68,
        sillAt: 0.16,
        surround: 'hood',
        lights: [2,3],
        trim: 'ece8dc',
        frame: 'eeeae0',
        rows: { "1": { head: 'flat', h: 0.56, surround: 'flat' } }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [-33.5,-0.3,11.6,11.9,0] },
      h: 4.6,
      floors: 1,
      color: '8a5e4a',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.62, surround: 'arch', trim: 'd8d0bc' },
      roof: { type: 'none' },
      cornice: 'band',
      corniceColor: 'ece8dc'
    },
    {
      of: { rect: [-33.5,-0.3,11.4,11.7,0] },
      y: 4.6,
      h: 11.4,
      floors: [5.2,3.6],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.45,
        h: 0.68,
        sillAt: 0.16,
        surround: 'hood',
        lights: [2,3],
        trim: 'ece8dc',
        frame: 'eeeae0',
        rows: { "1": { head: 'flat', h: 0.56, surround: 'flat' } }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [33.8,0.5,11.6,11.9,0] },
      h: 4.6,
      floors: 1,
      color: '8a5e4a',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.62, surround: 'arch', trim: 'd8d0bc' },
      roof: { type: 'none' },
      cornice: 'band',
      corniceColor: 'ece8dc'
    },
    {
      of: { rect: [33.8,0.5,11.4,11.7,0] },
      y: 4.6,
      h: 11.4,
      floors: [5.2,3.6],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.45,
        h: 0.68,
        sillAt: 0.16,
        surround: 'hood',
        lights: [2,3],
        trim: 'ece8dc',
        frame: 'eeeae0',
        rows: { "1": { head: 'flat', h: 0.56, surround: 'flat' } }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { rect: [0.3,0,12.6,12.8,0] },
      h: 4.6,
      floors: 1,
      color: '8a5e4a',
      face: { style: 'arched', bay: 3.3, w: 1.3, h: 0.62, surround: 'arch', trim: 'd8d0bc' },
      roof: { type: 'none' },
      cornice: 'band',
      corniceColor: 'ece8dc'
    },
    {
      of: { rect: [0.3,0,12.4,12.6,0] },
      y: 4.6,
      h: 10.6,
      floors: [5.2,3.6],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.45,
        h: 0.68,
        sillAt: 0.16,
        surround: 'hood',
        lights: [2,3],
        trim: 'ece8dc',
        frame: 'eeeae0',
        rows: { "1": { head: 'flat', h: 0.56, surround: 'flat' } }
      },
      base: false,
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.35, maxGable: 16 }
    }
  ],
  parts: [
    { t: 'door', mass: 6, edge: 0, w: 2.4, h: 3.8, head: 'round' },
    { t: 'front', mass: 3, edge: 0, shape: 'triangle', w: 9, h: 2.4, thick: 0.5 },
    { t: 'front', mass: 5, edge: 0, shape: 'triangle', w: 9, h: 2.4, thick: 0.5 },
    { t: 'front', mass: 7, edge: 0, shape: 'triangle', w: 9, h: 2.4, thick: 0.5 }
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
