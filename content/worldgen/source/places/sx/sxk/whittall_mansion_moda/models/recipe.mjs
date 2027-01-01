// Whittall Mansion, Moda: Whittall Mansion in Moda, now the Barış Manço house: a red two-storey wooden villa with white corner blocks and window trim, arched ground floor windows, small iron balconies and a gabled dormer under a low tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'whittall_mansion_moda',
  title: 'Whittall Mansion, Moda',
  anchor: [29.02493441,40.98174271],
  heading: -77.905,
  description: 'Whittall Mansion in Moda, now the Barış Manço house: a red two-storey wooden villa with white corner blocks and window trim, arched ground floor windows, small iron balconies and a gabled dormer under a low tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.78,4.94],[7.28,4.92],[7.14,-5.42],[-6.87,-5.19]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'ad5549', trim: 'ebe9e3', roof: '9a6450', base: 'bdb8ae', glass: '34404a', door: 'ebe9e3' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 8.2,
      floors: [4.2,4],
      quoins: 'ebe9e3',
      base: { h: 0.7, color: 'bdb8ae' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ebe9e3',
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 0.66,
        frame: 'ebe9e3',
        trim: 'ebe9e3',
        surround: 'hood',
        lights: [2,3],
        rows: {
          "0": { style: 'arched', head: 'round', bay: 3.4, w: 1.55, h: 0.68, frame: 'ebe9e3', trim: 'ebe9e3', surround: 'arch' }
        }
      },
      faces: {
        "1": {
          style: 'georgian',
          n: 2,
          bay: 4.8,
          w: 1.35,
          h: 0.66,
          edge: 1.3,
          frame: 'ebe9e3',
          trim: 'ebe9e3',
          surround: 'lintel',
          lights: [2,3],
          rows: { "0": { style: 'arched', head: 'round', n: 2, w: 1.8, h: 0.68, frame: 'ebe9e3', trim: 'ebe9e3', surround: 'arch' } }
        }
      },
      roof: { type: 'hip', pitch: 21, over: 0.8, trim: 'ebe9e3' }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 1, u: 0.105, w: 0.28, y: 0.7, h: 7.4, d: 0.1, color: 'ebe9e3' },
    { t: 'relief', mass: 0, edge: 1, u: 0.5, w: 0.3, y: 0.7, h: 7.4, d: 0.1, color: 'ebe9e3' },
    { t: 'relief', mass: 0, edge: 1, u: 0.895, w: 0.28, y: 0.7, h: 7.4, d: 0.1, color: 'ebe9e3' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.225, w: 2, depth: 0.75, y: 4.15, color: 'ebe9e3', rail: '2e2e30' },
    { t: 'balcony', mass: 0, edge: 1, u: 0.775, w: 2, depth: 0.75, y: 4.15, color: 'ebe9e3', rail: '2e2e30' },
    { t: 'dormers', mass: 0, edges: [1], n: 1, w: 1.7, h: 1.45, in: 0.5, roof: 'gable', color: 'ebe9e3' },
    { t: 'chimneys', at: [[1.2,-3.6,12.4,0.8,0.8]], color: '9a4f40' }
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
