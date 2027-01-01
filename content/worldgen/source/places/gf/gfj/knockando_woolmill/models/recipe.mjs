// Knockando Woolmill: Knockando Woolmill: whitewashed mill ranges with red corrugated iron roofs and a water wheel, the little green boarded shop with its name board, and a rubble stone house.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'knockando_woolmill',
  title: 'Knockando Woolmill',
  anchor: [-3.35542,57.46612246],
  heading: -35,
  description: 'Knockando Woolmill: whitewashed mill ranges with red corrugated iron roofs and a water wheel, the little green boarded shop with its name board, and a rubble stone house.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e9e6dc', trim: '8c3630', roof: '9a3f36', base: '8f887a', glass: '333d42', door: '5a2e28' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-0.04999999999999982,0.7000000000000002,24.9,10,0] },
      h: 4.6,
      floors: 1,
      color: 'e9e6dc',
      face: { style: 'cottage', bay: 3.6, w: 0.9, h: 0.45 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, color: '9a3f36', gableColor: 'e9e6dc', verge: 'board' }
    },
    {
      of: { rect: [0.5,-7.4,8,6.2,0] },
      h: 3.4,
      floors: 1,
      color: 'e9e6dc',
      face: { style: 'cottage', bay: 3.6, w: 0.9, h: 0.45 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.3, color: '9a3f36', gableColor: 'e9e6dc', verge: 'board' }
    },
    {
      of: { ring: [[-18.4,26.7],[-24,15.9],[-19.7,13.6],[-14.1,24.4]] },
      h: 2.6,
      color: '8fb59a',
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.25, color: '565a5e', gableColor: '8fb59a' }
    },
    {
      of: { rect: [-13.5,-25.5,26,7,0] },
      h: 5,
      floors: 2,
      color: 'a89a8a',
      slot: 'base',
      face: { style: 'cottage', bay: 3.6, w: 1, h: 0.5 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, color: '6b6a6c', gableColor: 'a89a8a' }
    }
  ],
  parts: [
    {
      t: 'rods',
      lines: [
        [[-3.6,2.2,6.5],[-3.921539030917347,3.4,6.5],0.2],
        [[-6,2.2,6.5],[-3.6,2.2,6.5],0.08],
        [[-3.921539030917347,3.4,6.5],[-4.8,4.278460969082653,6.5],0.2],
        [[-6,2.2,6.5],[-3.921539030917347,3.4,6.5],0.08],
        [[-4.8,4.278460969082653,6.5],[-6,4.6,6.5],0.2],
        [[-6,2.2,6.5],[-4.8,4.278460969082653,6.5],0.08],
        [[-6,4.6,6.5],[-7.199999999999999,4.278460969082653,6.5],0.2],
        [[-6,2.2,6.5],[-6,4.6,6.5],0.08],
        [[-7.199999999999999,4.278460969082653,6.5],[-8.078460969082652,3.4,6.5],0.2],
        [[-6,2.2,6.5],[-7.199999999999999,4.278460969082653,6.5],0.08],
        [[-8.078460969082652,3.4,6.5],[-8.4,2.2000000000000006,6.5],0.2],
        [[-6,2.2,6.5],[-8.078460969082652,3.4,6.5],0.08],
        [[-8.4,2.2000000000000006,6.5],[-8.078460969082652,1,6.5],0.2],
        [[-6,2.2,6.5],[-8.4,2.2000000000000006,6.5],0.08],
        [[-8.078460969082652,1,6.5],[-7.200000000000001,0.12153903091734808,6.5],0.2],
        [[-6,2.2,6.5],[-8.078460969082652,1,6.5],0.08],
        [[-7.200000000000001,0.12153903091734808,6.5],[-6,-0.19999999999999973,6.5],0.2],
        [[-6,2.2,6.5],[-7.200000000000001,0.12153903091734808,6.5],0.08],
        [[-6,-0.19999999999999973,6.5],[-4.8,0.12153903091734763,6.5],0.2],
        [[-6,2.2,6.5],[-6,-0.19999999999999973,6.5],0.08],
        [[-4.8,0.12153903091734763,6.5],[-3.921539030917348,0.9999999999999991,6.5],0.2],
        [[-6,2.2,6.5],[-4.8,0.12153903091734763,6.5],0.08],
        [[-3.921539030917348,0.9999999999999991,6.5],[-3.6,2.1999999999999997,6.5],0.2],
        [[-6,2.2,6.5],[-3.921539030917348,0.9999999999999991,6.5],0.08]
      ],
      color: '35302c'
    },
    { t: 'door', mass: 0, edge: 0, x: 17, w: 1.4, h: 2.3, color: '3a3432' },
    {
      t: 'sheet',
      slot: 'wall',
      color: '8c3630',
      faces: [[[-15.14,0.5,22.01],[-16.89,0.5,18.64],[-16.89,1.85,18.64],[-15.14,1.85,22.01]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '333d42',
      faces: [[[-15.18,0.65,21.81],[-16.75,0.65,18.79],[-16.75,1.7,18.79],[-15.18,1.7,21.81]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '4a2420',
      faces: [[[-17.81,0,16.86],[-18.5,0,15.53],[-18.5,1.9,15.53],[-17.81,1.9,16.86]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '8c3630',
      faces: [[[-13.99,0,24.17],[-14.11,0,23.95],[-14.11,2.55,23.95],[-13.99,2.55,24.17]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '8c3630',
      faces: [[[-19.34,0,13.86],[-19.45,0,13.64],[-19.45,2.55,13.64],[-19.34,2.55,13.86]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '1d1d1c',
      faces: [[[-14.72,2.05,22.47],[-18.4,2.05,15.37],[-18.4,2.55,15.37],[-14.72,2.55,22.47]]]
    },
    { t: 'chimneys', at: [[11.4,0.7,9.4,1,1.2],[-25,-25.5,11,1,1.4],[-2,-25.5,11,1,1.4]] }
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
