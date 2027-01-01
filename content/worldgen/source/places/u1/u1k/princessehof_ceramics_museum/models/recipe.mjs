// Princessehof Ceramics Museum: The Princessehof in Leeuwarden: a red brick city palace with tall sash windows between pilasters with pale capitals, a white attic storey, a dark slate hip roof with two chimneys and a turret with an onion cap beside the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'princessehof_ceramics_museum',
  title: 'Princessehof Ceramics Museum',
  anchor: [5.79207651,53.20301595],
  heading: 0,
  description: 'The Princessehof in Leeuwarden: a red brick city palace with tall sash windows between pilasters with pale capitals, a white attic storey, a dark slate hip roof with two chimneys and a turret with an onion cap beside the front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.03,11.14],[-15.67,11.5],[8.11,7.39],[10.62,14.72],[18.66,11.86],[12.05,-7.46],[-1.72,-3.52],[-2.62,-7.46],[-10.67,-6.21],[-11.56,-14.61],[-18.54,-14.08]]
    }
  ],
  parts: []
};

const design = {
  tone: { wall: '9b5a47', trim: 'e6dfce', base: '8d867a', roof: '45494f', glass: '2e373f', door: '2a2a2a' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [5,4.8,2.6],
      base: { h: 0.9, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'e9e4d6',
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.65,
        h: 0.7,
        sillAt: 0.14,
        lights: [4,6],
        surround: 'flat',
        frame: 'eceae2',
        rows: { "1": { surround: 'pediment', h: 0.7 }, "2": { h: 0.6, sillAt: 0.2, lights: [4,2], surround: 'flat' } }
      },
      pilasters: { bay: 3.3, w: 0.42, d: 0.12, edges: [1], color: 'b56c55' },
      roof: { type: 'hip', pitch: 40, over: 0.35 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [4.8,9.6], h: 0.45, out: 0.22, edges: [1], color: 'e6dfce' },
    { t: 'door', edge: 1, y: 0.9, w: 1.9, h: 3.8, head: 'flat', surround: 'hood' },
    { t: 'steps', edge: 1, n: 5, w: 3.4, h: 0.9, out: 1.1 },
    {
      t: 'tower',
      at: [10.6,10],
      r: 2.1,
      n: 8,
      h: 15.5,
      stages: [3,1],
      shrink: 0.92,
      belfry: { n: 1, w: 0.7, h: 0.55 },
      top: 'onion',
      topH: 4,
      topColor: '3c4650',
      finial: 'spire'
    },
    { t: 'chimneys', at: [[-12,3,19.6,1.1,1.5],[3,2,19.4,1.1,1.5]] },
    { t: 'rods', color: 'e8e8e4', lines: [[[-8,0,15.5],[-8,11,15.5],0.07],[[-1,0,15.5],[-1,11,15.5],0.07]] },
    { t: 'sheet', color: 'b03a34', faces: [[[-8,11,15.5],[-7.5,10.8,15.5],[-7.5,7.6,15.5],[-8,7.8,15.5]]] },
    { t: 'sheet', color: '2f55a0', faces: [[[-1,11,15.5],[-0.5,10.8,15.5],[-0.5,7.6,15.5],[-1,7.8,15.5]]] },
    {
      t: 'rods',
      color: '1f2326',
      near: 2,
      lines: [
        [[-14,1.5,17],[-2,1.5,17],0.05],
        [[2,1.5,17],[8,1.5,17],0.05],
        [[-14,0,17],[-14,1.8,17],0.04],
        [[-12.5,0,17],[-12.5,1.8,17],0.04],
        [[-11,0,17],[-11,1.8,17],0.04],
        [[-9.5,0,17],[-9.5,1.8,17],0.04],
        [[-8,0,17],[-8,1.8,17],0.04],
        [[-6.5,0,17],[-6.5,1.8,17],0.04],
        [[-5,0,17],[-5,1.8,17],0.04],
        [[-3.5,0,17],[-3.5,1.8,17],0.04],
        [[-2,0,17],[-2,1.8,17],0.04],
        [[2,0,17],[2,1.8,17],0.04],
        [[3.5,0,17],[3.5,1.8,17],0.04],
        [[5,0,17],[5,1.8,17],0.04],
        [[6.5,0,17],[6.5,1.8,17],0.04],
        [[8,0,17],[8,1.8,17],0.04]
      ]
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
