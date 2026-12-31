// Nishina Shinmei Shrine: Nishina Shinmei Shrine near Omachi: unpainted weathered timber shrine buildings in shinmei style with shingled gable roofs, crossed end beams and log weights on the ridges, behind a plain wooden torii.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nishina_shinmei_shrine',
  title: 'Nishina Shinmei Shrine',
  anchor: [137.8789719,36.4496929],
  heading: 0,
  description: 'Nishina Shinmei Shrine near Omachi: unpainted weathered timber shrine buildings in shinmei style with shingled gable roofs, crossed end beams and log weights on the ridges, behind a plain wooden torii.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7c6a54', trim: '4f4236', roof: '6e5e4a', base: '8d8878', glass: '26221e', door: '3f342a' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.5,-1.4,5.4,3.9,0] },
      y: 1.3,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', pitch: 45, dir: 0, over: 0.9, gableColor: '7c6a54', verge: 'board' }
    },
    {
      of: { rect: [-0.4,8.6,6.2,3.6,0] },
      h: 2.9,
      floors: 1,
      color: '5c4c3c',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 1.3, gableColor: '7c6a54', verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-2.7,0,-3.1,0.3,1.4,0.3],[-2.7,0,0.3,0.3,1.4,0.3],[-0.5,0,-3.1,0.3,1.4,0.3],[-0.5,0,0.3,0.3,1.4,0.3],[1.7,0,-3.1,0.3,1.4,0.3],[1.7,0,0.3,0.3,1.4,0.3]],
      color: '7c6a54'
    },
    { t: 'box', at: [-0.5,1.15,-1.4], size: [6.4,0.16,5.1], color: '7c6a54' },
    { t: 'balustrade', mass: 0, y: 0, h: 0.7, color: '7c6a54', near: 1 },
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 2.1, color: '4a3a2c' },
    {
      t: 'rods',
      lines: [
        [[-3.4499999999999997,6.2,-2.0999999999999996],[-3.4499999999999997,7.7,-0.6499999999999999],0.09],
        [[-3.4499999999999997,6.2,-0.7],[-3.4499999999999997,7.7,-2.15],0.09],
        [[-3.35,6.2,-2.0799999999999996],[-3.35,7.7,-0.6499999999999999],0.09],
        [[-3.35,6.2,-0.7],[-3.35,7.7,-2.15],0.09]
      ],
      color: '7c6a54'
    },
    {
      t: 'rods',
      lines: [
        [[2.35,6.2,-2.0999999999999996],[2.35,7.7,-0.6499999999999999],0.09],
        [[2.35,6.2,-0.7],[2.35,7.7,-2.15],0.09],
        [[2.4499999999999997,6.2,-2.0799999999999996],[2.4499999999999997,7.7,-0.6499999999999999],0.09],
        [[2.4499999999999997,6.2,-0.7],[2.4499999999999997,7.7,-2.15],0.09]
      ],
      color: '7c6a54'
    },
    {
      t: 'rods',
      lines: [
        [[-2.1,6.35,-2],[-2.1,6.35,-0.7999999999999999],0.16],
        [[-1.26,6.35,-2],[-1.26,6.35,-0.7999999999999999],0.16],
        [[-0.41999999999999993,6.35,-2],[-0.41999999999999993,6.35,-0.7999999999999999],0.16],
        [[0.4200000000000004,6.35,-2],[0.4200000000000004,6.35,-0.7999999999999999],0.16],
        [[1.2600000000000002,6.35,-2],[1.2600000000000002,6.35,-0.7999999999999999],0.16],
        [[2.1,6.35,-2],[2.1,6.35,-0.7999999999999999],0.16]
      ],
      color: '4f4236'
    },
    {
      t: 'rods',
      lines: [
        [[-1.8,4.85,8],[-1.8,4.85,9.2],0.16],
        [[-0.6000000000000001,4.85,8],[-0.6000000000000001,4.85,9.2],0.16],
        [[0.5999999999999999,4.85,8],[0.5999999999999999,4.85,9.2],0.16],
        [[1.8,4.85,8],[1.8,4.85,9.2],0.16]
      ],
      color: '4f4236'
    },
    { t: 'door', mass: 1, edge: 0, w: 2.2, h: 2.4, color: '2d241c' },
    {
      t: 'boxes',
      at: [[-2.9,0,11.3,0.26,3,0.26],[-1.3,0,11.3,0.26,3,0.26],[0.5,0,11.3,0.26,3,0.26],[2.1,0,11.3,0.26,3,0.26]],
      color: '7c6a54'
    },
    { t: 'wall', path: [[-3.6,9],[-8,9],[-8,-6],[7,-6],[7,9],[2.8,9]], thick: 0.15, h: 1.7, color: '6d5c48' },
    { t: 'torii', at: [-0.4,20], w: 4.6, h: 5, r: 0.24, color: '8a7a62', style: 'shinmei' }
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
