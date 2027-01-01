// Museo de Arte de Ponce: The Museo de Arte de Ponce by Edward Durell Stone: a long white base with the museum’s name in dark letters round the corner, a set-back upper floor of galleries under a broad flat roof on slim supports, a railed terrace and hexagonal roof lights.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_de_arte_de_ponce',
  title: 'Museo de Arte de Ponce',
  anchor: [-66.61690666,18.00390686],
  heading: -1.169,
  description: 'The Museo de Arte de Ponce by Edward Durell Stone: a long white base with the museum’s name in dark letters round the corner, a set-back upper floor of galleries under a broad flat roof on slim supports, a railed terrace and hexagonal roof lights.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-49.12,12.05],[48.88,11.78],[48.8,-12.08],[-49.2,-11.81]]}], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e9e7df', trim: 'f4f2ea', roof: 'c8c4b8', base: 'b4b0a4', glass: '34464e', door: '2c3436' },
  mat: { wall: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 4.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'ribbon', h: 0.4 } },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [1,-0.2,84,16,0] },
      y: 4.4,
      h: 4.6,
      floors: 1,
      face: { style: 'curtain', bay: 2.8, frame: 'e9e7df' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [1,9,-0.2], size: [92,0.9,22], color: 'f1efe7' },
    { t: 'box', at: [1,9.9,-0.2], size: [86,0.5,17], color: 'e4e1d8' },
    {
      t: 'rods',
      color: 'f4f2ea',
      lines: [
        [[-44,4.4,10.3],[-44,9.05,10.3],0.14],
        [[-44,4.4,-10.7],[-44,9.05,-10.7],0.14],
        [[-38,4.4,10.3],[-38,9.05,10.3],0.14],
        [[-38,4.4,-10.7],[-38,9.05,-10.7],0.14],
        [[-32,4.4,10.3],[-32,9.05,10.3],0.14],
        [[-32,4.4,-10.7],[-32,9.05,-10.7],0.14],
        [[-26,4.4,10.3],[-26,9.05,10.3],0.14],
        [[-26,4.4,-10.7],[-26,9.05,-10.7],0.14],
        [[-20,4.4,10.3],[-20,9.05,10.3],0.14],
        [[-20,4.4,-10.7],[-20,9.05,-10.7],0.14],
        [[-14,4.4,10.3],[-14,9.05,10.3],0.14],
        [[-14,4.4,-10.7],[-14,9.05,-10.7],0.14],
        [[-8,4.4,10.3],[-8,9.05,10.3],0.14],
        [[-8,4.4,-10.7],[-8,9.05,-10.7],0.14],
        [[-2,4.4,10.3],[-2,9.05,10.3],0.14],
        [[-2,4.4,-10.7],[-2,9.05,-10.7],0.14],
        [[4,4.4,10.3],[4,9.05,10.3],0.14],
        [[4,4.4,-10.7],[4,9.05,-10.7],0.14],
        [[10,4.4,10.3],[10,9.05,10.3],0.14],
        [[10,4.4,-10.7],[10,9.05,-10.7],0.14],
        [[16,4.4,10.3],[16,9.05,10.3],0.14],
        [[16,4.4,-10.7],[16,9.05,-10.7],0.14],
        [[22,4.4,10.3],[22,9.05,10.3],0.14],
        [[22,4.4,-10.7],[22,9.05,-10.7],0.14],
        [[28,4.4,10.3],[28,9.05,10.3],0.14],
        [[28,4.4,-10.7],[28,9.05,-10.7],0.14],
        [[34,4.4,10.3],[34,9.05,10.3],0.14],
        [[34,4.4,-10.7],[34,9.05,-10.7],0.14],
        [[40,4.4,10.3],[40,9.05,10.3],0.14],
        [[40,4.4,-10.7],[40,9.05,-10.7],0.14],
        [[46,4.4,10.3],[46,9.05,10.3],0.14],
        [[46,4.4,-10.7],[46,9.05,-10.7],0.14]
      ]
    },
    { t: 'balustrade', mass: 0, edges: [0,1,3], kind: 'iron', y: 4.55, d: -0.25 },
    { t: 'turned', at: [-35,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'turned', at: [-23,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'turned', at: [-11,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'turned', at: [1,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'turned', at: [13,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'turned', at: [25,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'turned', at: [37,-0.2], n: 6, layers: [[10.4,4.2],[11.3,4.2],[12.1,2.2],[12.4,0.4]], color: 'dcd8cc' },
    { t: 'sign', text: 'MUSEO DE ARTE DE PONCE', mass: 0, edge: 3, x: 12, y: 2.1, h: 0.95, w: 19, color: '34322e' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 6, h: 3.2 },
    {
      t: 'sculpt',
      at: [38,17],
      h: 8,
      color: 'd9b53a',
      shapes: [{"limb":[[0,0,0,0.7],[1,2.5,0,0.55],[-0.9,4.8,0,0.5],[0.8,7.6,0,0.25]]}]
    }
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
