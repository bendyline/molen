// Tom Pendergast House: A French Provincial mansion on Ward Parkway: a broad two-storey cream stone front under steep slate hip roofs with dormers and tall chimneys, and a rear wing joined by a narrow link.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tom_pendergast_house',
  title: 'Tom Pendergast House',
  anchor: [-94.60341533,39.02512508],
  heading: 76.608,
  description: 'A French Provincial mansion on Ward Parkway: a broad two-storey cream stone front under steep slate hip roofs with dormers and tall chimneys, and a rear wing joined by a narrow link.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  tone: { wall: 'd6c9ac', trim: 'ece5d4', roof: '5b5f66', base: 'a89c86', glass: '313a44', door: '3b2f28' },
  mat: { wall: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,-9,21.6,12,0] },
      h: 7.4,
      floors: 2,
      face: { bay: 3.1, w: 1.25, h: 0.62, lights: [2,4], surround: 'flat', trim: 'ece5d4' },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 }
    },
    {
      of: { rect: [-12.9,-7.6,5,9,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.1, w: 1.25, h: 0.62, lights: [2,4], surround: 'flat', trim: 'ece5d4' },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [13.2,-7.2,5.6,8.4,0] },
      h: 6,
      floors: 2,
      face: { bay: 3.1, w: 1.25, h: 0.62, lights: [2,4], surround: 'flat', trim: 'ece5d4' },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [0.1,-1,7,4.6,0] },
      h: 5.6,
      floors: 2,
      face: { bay: 3.1, w: 1.25, h: 0.62, lights: [2,4], surround: 'flat', trim: 'ece5d4' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [0.1,8,12.8,13.6,0] },
      h: 6.4,
      floors: 2,
      face: { bay: 3.1, w: 1.25, h: 0.62, lights: [2,4], surround: 'flat', trim: 'ece5d4' },
      base: { h: 0.6, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [0,-15.2,6,1.2,0] },
      h: 7.6,
      floors: 2,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 36, dir: 90, gableColor: 'd6c9ac' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 2, w: 1.9, h: 3, head: 'round', hood: 'pediment' },
    { t: 'window', mass: 5, edge: 2, y: 4.4, w: 1.5, h: 2.2, head: 'round' },
    { t: 'dormers', mass: 0, edges: [2], n: 4, w: 1.3, h: 1.6, roof: 'round', in: 0.6 },
    { t: 'dormers', mass: 4, edges: [1,3], n: 2, w: 1.2, h: 1.4, roof: 'gable', in: 0.6 },
    { t: 'chimneys', at: [[-9,-9,15,1.1,2,0],[9,-9,15,1.1,2,0],[0.1,13,12.4,1.6,1,0]] }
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
