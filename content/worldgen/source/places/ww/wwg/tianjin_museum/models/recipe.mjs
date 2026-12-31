// Tianjin Museum: The Tianjin Museum: a huge pale gold stone block with sharp slanting cuts, held above a recessed glass ground floor, with a deep bronze-red portal at the entrance and a long glazed band.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tianjin_museum',
  title: 'Tianjin Museum',
  anchor: [117.20547456,39.08411277],
  heading: -90,
  description: 'The Tianjin Museum: a huge pale gold stone block with sharp slanting cuts, held above a recessed glass ground floor, with a deep bronze-red portal at the entrance and a long glazed band.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-58.12,-57.26],[-57.66,57.46],[57.76,57],[57.3,-57.49]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd3bd93', trim: 'e0cda6', roof: 'b7ac92', base: 'b09e7c', glass: '3e5f78', wall2: '8a4a33', door: '2e3438' },
  mat: { wall: 'stone_limestone', wall2: 'metal_painted', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      grow: -9,
      h: 12,
      floors: 2,
      face: { style: 'curtain', bay: 3.6 },
      base: { h: 1.2, out: 0.1 },
      roof: { type: 'none' }
    },
    { of: 'plan', y: 12, h: 15, floors: 1, face: 'blank', base: false, cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: -3,
      y: 27,
      h: 4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    { of: { rect: [50,-41,15,26,0] }, y: 0.02, h: 12, floors: 1, face: 'blank', roof: { type: 'none' } },
    { of: { rect: [50,43,15,24,0] }, y: 0.02, h: 12, floors: 1, face: 'blank', roof: { type: 'none' } }
  ],
  parts: [
    {
      t: 'sheet',
      color: 'c9b286',
      faces: [
        [[57.6,11.9,57.3],[57.6,11.9,-57.3],[48.5,11.9,-48.5],[48.5,11.9,48.5]],
        [[-57.9,11.9,-57.3],[-57.9,11.9,57.3],[-48.8,11.9,48.3],[-48.8,11.9,-48.3]],
        [[57.6,11.9,-57.3],[-57.9,11.9,-57.3],[-48.8,11.9,-48.3],[48.5,11.9,-48.3]],
        [[-57.9,11.9,57.3],[57.6,11.9,57.3],[48.5,11.9,48.5],[-48.8,11.9,48.5]]
      ]
    },
    { t: 'boxes', color: '8a4a33', at: [[58,0,-21,11,16,3.4],[58,0,21,11,16,3.4],[58,16,0,11,3.6,45.4]] },
    { t: 'relief', mass: 1, edge: 2, u: 0.5, y: 8.4, w: 84, h: 3.4, d: 0.15, slot: 'glass' },
    { t: 'relief', mass: 1, edge: 1, u: 0.5, y: 3, w: 96, h: 7, d: 0.15, slot: 'glass' },
    {
      t: 'rods',
      color: 'b49c74',
      lines: [
        [[-48,15,57.75],[-48,22,57.75],0.14],
        [[-44,15,57.75],[-44,22,57.75],0.14],
        [[-40,15,57.75],[-40,22,57.75],0.14],
        [[-36,15,57.75],[-36,22,57.75],0.14],
        [[-32,15,57.75],[-32,22,57.75],0.14],
        [[-28,15,57.75],[-28,22,57.75],0.14],
        [[-24,15,57.75],[-24,22,57.75],0.14],
        [[-20,15,57.75],[-20,22,57.75],0.14],
        [[-16,15,57.75],[-16,22,57.75],0.14],
        [[-12,15,57.75],[-12,22,57.75],0.14],
        [[-8,15,57.75],[-8,22,57.75],0.14],
        [[-4,15,57.75],[-4,22,57.75],0.14],
        [[0,15,57.75],[0,22,57.75],0.14],
        [[4,15,57.75],[4,22,57.75],0.14],
        [[8,15,57.75],[8,22,57.75],0.14],
        [[12,15,57.75],[12,22,57.75],0.14],
        [[16,15,57.75],[16,22,57.75],0.14],
        [[20,15,57.75],[20,22,57.75],0.14],
        [[24,15,57.75],[24,22,57.75],0.14],
        [[28,15,57.75],[28,22,57.75],0.14],
        [[32,15,57.75],[32,22,57.75],0.14],
        [[36,15,57.75],[36,22,57.75],0.14],
        [[40,15,57.75],[40,22,57.75],0.14],
        [[44,15,57.75],[44,22,57.75],0.14],
        [[48,15,57.75],[48,22,57.75],0.14]
      ]
    },
    { t: 'steps', mass: 0, edge: 2, u: 0.5, n: 7, w: 38, h: 1.2, out: 9 }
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
