// Meløyvær Fortress: One of the 120 mm Bofors turret guns of the Meloyvaer coastal fort: a low faceted gun house in weathered camouflage paint on a concrete ring, with a long thin barrel and concrete covers in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mel_yv_r_fortress',
  title: 'Meløyvær Fortress',
  anchor: [16.5441,69.0608],
  heading: 308,
  description: 'One of the 120 mm Bofors turret guns of the Meloyvaer coastal fort: a low faceted gun house in weathered camouflage paint on a concrete ring, with a long thin barrel and concrete covers in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '85764f', wall2: '6c6a47', trim: '77765a', base: 'a29c90', metal: '4f4e3c', glass: '26262a' },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', base: 'concrete_plain', trim: 'concrete_plain' },
  masses: [
    {
      of: { circle: [0,0,5.2,20,0] },
      h: 0.7,
      face: 'blank',
      slot: 'base',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      faces: [
        [[-3.4,2.1,-1.7],[-1.8,2.1,-2.9],[-2,0.7,-3.7],[-4.1,0.7,-2]],
        [[-1.8,2.1,-2.9],[1.4,2.1,-2.8],[1.8,0.7,-3.5],[-2,0.7,-3.7]],
        [[1.4,2.1,-2.8],[2.9,2.1,-1.3],[3.5,0.7,-1.6],[1.8,0.7,-3.5]],
        [[0.3,4,-1.4],[1.1,4,-0.7],[2.9,2.1,-1.3],[1.4,2.1,-2.8]],
        [[1.1,4,-0.7],[1.1,4,0.7],[2.9,2.1,1.3],[2.9,2.1,-1.3]],
        [[2.9,2.1,1.3],[1.4,2.1,2.8],[1.8,0.7,3.5],[3.5,0.7,1.6]],
        [[1.1,4,0.7],[0.3,4,1.4],[1.4,2.1,2.8],[2.9,2.1,1.3]],
        [[-1.8,2.1,2.9],[-3.4,2.1,1.7],[-4.1,0.7,2],[-2,0.7,3.7]],
        [[-1.1,4,1.4],[-1.9,4,0.8],[-3.4,2.1,1.7],[-1.8,2.1,2.9]],
        [[-3.4,2.1,1.7],[-3.4,2.1,-1.7],[-4.1,0.7,-2],[-4.1,0.7,2]],
        [[-1.9,4,0.8],[-1.9,4,-0.8],[-3.4,2.1,-1.7],[-3.4,2.1,1.7]]
      ],
      slot: 'wall',
      color: '85764f'
    },
    {
      t: 'sheet',
      faces: [
        [[-1.9,4,-0.8],[-1.1,4,-1.4],[-1.8,2.1,-2.9],[-3.4,2.1,-1.7]],
        [[-1.1,4,-1.4],[0.3,4,-1.4],[1.4,2.1,-2.8],[-1.8,2.1,-2.9]],
        [[2.9,2.1,-1.3],[2.9,2.1,1.3],[3.5,0.7,1.6],[3.5,0.7,-1.6]],
        [[1.4,2.1,2.8],[-1.8,2.1,2.9],[-2,0.7,3.7],[1.8,0.7,3.5]],
        [[0.3,4,1.4],[-1.1,4,1.4],[-1.8,2.1,2.9],[1.4,2.1,2.8]],
        [[-1.9,4,0.8],[-1.1,4,1.4],[0.3,4,1.4],[1.1,4,0.7],[1.1,4,-0.7],[0.3,4,-1.4],[-1.1,4,-1.4],[-1.9,4,-0.8]]
      ],
      slot: 'wall',
      color: '66643f'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '6c6a47',
      at: [[-0.6,3.95,0,1.1,0.45,1.1,0],[-2.6,2.7,0,0.7,0.55,0.9,0],[3.2,1.6,0,1,1.3,1.7,0],[1.1,2.2,2.55,1.6,0.8,0.14,-22]]
    },
    { t: 'rods', color: '6d6c48', lines: [[[3.4,2.35,0],[7.2,2.42,0],0.34],[[7.2,2.42,0],[12.4,2.52,0],0.2]] },
    {
      t: 'rods',
      color: '4a4632',
      lines: [[[7,2.41,0],[7.35,2.42,0],0.4],[[12.4,2.52,0],[13.2,2.54,0],0.3],[[9.8,2.47,0],[10,2.47,0],0.26]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'a29c90',
      at: [[1.2,0,6.2,2.8,0.55,1.5,0],[4.4,0,6.4,2.2,0.4,1.6,0],[1.2,0.55,6.2,2,0.14,0.3,0],[1.2,0.55,5.8,2,0.14,0.2,0],[-3.2,0,5.8,1.4,0.8,1,18],[7,0,4.6,1.6,0.3,1.2,-12]]
    },
    { t: 'rods', color: '4f4e3c', lines: [[[3.9,0,4.4],[3.9,1.3,4.4],0.09],[[3.9,1.3,4.4],[4.5,1.3,4.4],0.07]] }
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
