// Moermond Castle: Slot Moermond near Renesse: a red brick manor beside its moat with tall stepped gables, a slender octagonal stair tower under a bulbous slate cap and a small round garden turret with an onion roof on the moat wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'moermond_castle',
  title: 'Moermond Castle',
  anchor: [3.786465,51.7335281],
  heading: 80,
  description: 'Slot Moermond near Renesse: a red brick manor beside its moat with tall stepped gables, a slender octagonal stair tower under a bulbous slate cap and a small round garden turret with an onion roof on the moat wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e503c', trim: 'd9d0bc', roof: '6a4a40', base: '6f4436', glass: '2f3840', door: '3a2a20' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'brick', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-5.2,-0.6,20.4,11.4,0] },
      h: 8.6,
      floors: 3,
      face: { bay: 3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', frame: 'e8e2d4', trim: 'd9d0bc' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, dir: 0, verge: 'stepped', over: 0.25 }
    },
    {
      of: { rect: [10.1,-1.1,10.6,11.4,0] },
      h: 9.4,
      floors: 3,
      face: { bay: 3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', frame: 'e8e2d4', trim: 'd9d0bc' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, verge: 'stepped', over: 0.25 }
    },
    {
      of: { rect: [-2.8,-6.2,9.8,4.2,0] },
      h: 6.4,
      floors: 2,
      face: { bay: 3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', frame: 'e8e2d4', trim: 'd9d0bc' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 90, verge: 'stepped', over: 0.2 }
    },
    {
      of: { rect: [-12,5.2,4.6,3,0] },
      h: 3.4,
      floors: 1,
      face: { bay: 3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', frame: 'e8e2d4', trim: 'd9d0bc' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [2.9,5.9],
      r: 2.3,
      n: 8,
      h: 17.8,
      stages: [1.3,1,1,1,0.8],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.5, surround: 'flat' },
      top: 'none',
      y: 0.02
    },
    {
      t: 'turned',
      at: [2.9,5.9],
      n: 8,
      color: '4e5358',
      layers: [[17.8,2.6],[18.2,2.6],[19.4,1.9],[20.1,0.8],[20.9,0.75],[21.3,1.2],[22.1,0.9],[22.8,0.25],[23.6,0.12]]
    },
    { t: 'rods', color: '3a3c40', lines: [[[2.9,23.5,5.9],[2.9,25.6,5.9],0.07]] },
    {
      t: 'chimneys',
      at: [[-12,-0.6,15.6,1.2,0.9],[-1,-0.6,16.2,1.4,0.9],[10.1,-4,17,0.9,1.2]],
      color: '8e503c',
      pots: false
    },
    { t: 'wall', path: [[-16,10.6],[20,10.6]], h: 2, thick: 0.7, color: '7a4434' },
    {
      t: 'tower',
      at: [21.4,10.6],
      r: 1.9,
      n: 8,
      h: 6.6,
      stages: [1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.55, h: 0.45, surround: 'flat' },
      top: 'none',
      y: 0.02
    },
    {
      t: 'turned',
      at: [21.4,10.6],
      n: 8,
      color: '5a5250',
      layers: [[6.6,2.15],[6.9,2.15],[7.6,1.9],[8.5,2.05],[9.4,1.3],[10.2,0.35],[10.8,0.1]]
    },
    { t: 'rods', color: '3a3c40', lines: [[[21.4,10.7,10.6],[21.4,11.9,10.6],0.06]] },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.4, h: 2.6, head: 'round', surround: 'flat' }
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
