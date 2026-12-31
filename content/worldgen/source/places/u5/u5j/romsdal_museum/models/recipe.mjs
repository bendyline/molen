// Romsdal Museum: Krona, the museum's timber building of tall slanting pine volumes with sharp asymmetric gables.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'romsdal_museum',
  title: 'Romsdal Museum',
  anchor: [7.15079439,62.73966305],
  heading: 76.43,
  description: 'Krona, the museum\'s timber building of tall slanting pine volumes with sharp asymmetric gables.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'c6a476', trim: 'a8885e', base: '6a645a', roof: 'b09068', glass: '2e3c48', door: '3a3028' },
  mat: { wall: 'wood_vertical', roof: 'wood_vertical' },
  masses: [
    {
      of: { ring: [[-18.2,-13.8],[-28.6,-13.8],[-28.6,14.8],[-18.2,14.8]] },
      h: 7,
      floors: 3,
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '4a4438', skip: [1], rows: { "2": 'blank' } },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 30, down: 180, over: 0.08, color: 'b09068' },
      gableColor: 'c6a476'
    },
    {
      of: { ring: [[-8.4,-14.5],[-18.2,-14.5],[-18.2,13.8],[-8.4,13.8]] },
      h: 9.5,
      floors: 3,
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '4a4438', skip: [1], rows: { "2": 'blank' } },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 30, down: 0, over: 0.08, color: 'b09068' },
      gableColor: 'c6a476',
      y: 0.02
    },
    {
      of: { ring: [[1.5,-14.4],[-8.4,-14.4],[-8.4,14.6],[1.5,14.6]] },
      h: 9,
      floors: 3,
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '4a4438', skip: [1], rows: { "2": 'blank' } },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 54, down: 180, over: 0.08, color: 'b09068' },
      gableColor: 'c6a476',
      y: 0.03
    },
    {
      of: { ring: [[11.4,-14.4],[1.5,-14.4],[1.5,13.6],[11.4,13.6]] },
      h: 6.5,
      floors: 3,
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '4a4438', skip: [1], rows: { "2": 'blank' } },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 22, down: 0, over: 0.08, color: 'b09068' },
      gableColor: 'c6a476',
      y: 0.04
    },
    {
      of: { ring: [[23.6,-16.4],[11.4,-16.4],[11.4,13.8],[23.6,13.8]] },
      h: 8,
      floors: 3,
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '4a4438', skip: [1], rows: { "2": 'blank' } },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 43, down: 0, over: 0.08, color: 'b09068' },
      gableColor: 'c6a476',
      y: 0.05
    },
    {
      of: { ring: [[28.1,-6],[20.4,-6],[20.4,7.4],[28.1,7.4]] },
      h: 6,
      floors: 2,
      face: { style: 'modern', bay: 4.6, w: 1.3, h: 0.55, frame: '4a4438', skip: [1], rows: { "2": 'blank' } },
      base: { h: 0.3, out: 0.05 },
      cornice: 'none',
      roof: { type: 'shed', pitch: 26, down: 180, over: 0.08, color: 'b09068' },
      gableColor: 'c6a476',
      y: 0.06
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 2, u: 0.45, y: 5.2, w: 2.8, h: 2.6, head: 'flat', surround: 'flat', lights: [1,1] },
    { t: 'window', mass: 4, edge: 2, u: 0.6, y: 6, w: 1.8, h: 1.8, head: 'flat', surround: 'flat', lights: [1,1] },
    { t: 'door', mass: 2, edge: 2, u: 0.6, w: 2.6, h: 3.2, steps: 0 },
    { t: 'chimneys', at: [[-1,16,6,0.5,0.5]], pots: 0, color: '3a3a38' }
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
