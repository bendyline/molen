// Holy Trinity Church, Saibai Island: Holy Trinity Church on Saibai Island: a broad pale rendered church with a wide iron gable roof, a low front porch, round-headed side openings and a small square tower at the far end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_trinity_church_saibai_island',
  title: 'Holy Trinity Church, Saibai Island',
  anchor: [142.61936337,-9.380201],
  heading: 132.51044708,
  description: 'Holy Trinity Church on Saibai Island: a broad pale rendered church with a wide iron gable roof, a low front porch, round-headed side openings and a small square tower at the far end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e4e0d2', trim: 'efece2', roof: 'bcc0bd', base: 'b0a898', glass: '38444c', door: '4a3a30' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,0,14,16,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.15, h: 0.72, sillAt: 0.08 },
      faces: { "0": 'blank', "2": { style: 'arched', bay: 5, w: 0.7, h: 0.45, sillAt: 0.3 } },
      base: { h: 0.35, out: 0.1 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, maxGable: 16, over: 0.6 }
    },
    {
      of: { rect: [-0.2,10,9.4,4,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'arched', bay: 2.3, w: 1.2, h: 0.8, head: 'flat', sillAt: 0.02, surround: 'flat' },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.5 },
      base: false,
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [0.45,-10],
      w: 6.7,
      d: 3.9,
      h: 9.6,
      stages: [1.6,1],
      shrink: 1,
      belfry: { n: 1, w: 0.8, h: 0.6 },
      buttress: false,
      top: 'gable',
      topH: 1.3,
      topDir: 90,
      deg: 0
    },
    { t: 'window', at: [-0.35,8.03], deg: 0, y: 5.1, w: 0.5, h: 0.85, head: 'round' },
    { t: 'window', at: [0.35,8.03], deg: 0, y: 5.1, w: 0.5, h: 0.85, head: 'round' },
    { t: 'finial', at: [0,8], y: 8, h: 1.2, kind: 'cross' }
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
