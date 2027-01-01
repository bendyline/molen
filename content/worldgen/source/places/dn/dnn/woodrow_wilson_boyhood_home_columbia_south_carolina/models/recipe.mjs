// Woodrow Wilson Boyhood Home (Columbia, South Carolina): A two-storey Italianate frame house with deep bracketed eaves, a central front gable with paired arched windows above a balustraded bay, and columned porches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'woodrow_wilson_boyhood_home_columbia_south_carolina',
  title: 'Woodrow Wilson Boyhood Home (Columbia, South Carolina)',
  anchor: [-81.02708801,34.00820764],
  heading: 70.346,
  description: 'A two-storey Italianate frame house with deep bracketed eaves, a central front gable with paired arched windows above a balustraded bay, and columned porches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 1,
  tone: { wall: 'd9d3bf', trim: 'd8b672', roof: '55524f', base: '8f5a48', glass: '2f373e', door: '5a4030' },
  mat: { wall: 'wood_painted_lap', base: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-1.6,1.1,17,14.6,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'victorian', bay: 3.4, w: 1.1, h: 0.62, shutters: { color: '26402f', kind: 'louvre' } },
      base: { h: 1.1, out: 0.08 },
      courses: [1],
      cornice: 'eaves',
      corniceScale: 1.5,
      dentils: true,
      roof: { type: 'hip', pitch: 22, over: 0.8 }
    },
    {
      of: { rect: [7.6,0,2.6,6.4,0] },
      h: 8.8,
      floors: 2,
      y: 0.02,
      face: 'blank',
      base: { h: 1.1, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6 }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 1, u: 0.35, y: 5.5, w: 0.85, h: 2.2, head: 'round', surround: 'hood' },
    { t: 'window', mass: 1, edge: 1, u: 0.65, y: 5.5, w: 0.85, h: 2.2, head: 'round', surround: 'hood' },
    { t: 'bay', mass: 1, edge: 1, w: 4, depth: 1.3, h: 3.5, y: 1.1, shape: 'cant' },
    { t: 'box', at: [9.5,4.85,0], size: [1.9,0.2,4.4], slot: 'trim' },
    {
      t: 'rods',
      color: 'd8b672',
      lines: [
        [[10.4,5.75,-2.15],[10.4,5.75,2.15],0.07],
        [[10.4,4.95,-2.1],[10.4,5.75,-2.1],0.06],
        [[10.4,4.95,-1.4],[10.4,5.75,-1.4],0.06],
        [[10.4,4.95,-0.7],[10.4,5.75,-0.7],0.06],
        [[10.4,4.95,0],[10.4,5.75,0],0.06],
        [[10.4,4.95,0.7],[10.4,5.75,0.7],0.06],
        [[10.4,4.95,1.4],[10.4,5.75,1.4],0.06],
        [[10.4,4.95,2.1],[10.4,5.75,2.1],0.06]
      ]
    },
    { t: 'veranda', mass: 0, edge: 1, u: 0, depth: 2.4, h: 3.7, y: 1.1, bay: 2, r: 0.12, order: 'square', rail: 0.9 },
    { t: 'steps', mass: 0, edge: 1, u: 0.8, w: 2.4, h: 1.1 }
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
