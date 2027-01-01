// Museo Carmen Funes: Museo Carmen Funes in Plaza Huincul: a dinosaur hall under a pitched metal roof with long translucent skylight strips and blue steelwork, with low pale wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_carmen_funes',
  title: 'Museo Carmen Funes',
  anchor: [-69.1937994,-38.93117947],
  heading: 2.862,
  description: 'Museo Carmen Funes in Plaza Huincul: a dinosaur hall under a pitched metal roof with long translucent skylight strips and blue steelwork, with low pale wings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -28.1,
    z: -26.2,
    step: 6,
    nx: 11,
    h: [-0.6,-0.4,-0.3,-0.3,-0.4,-0.4,-0.5,-0.6,-0.9,-1.4,-1.8,-0.5,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.6,-0.9,-1.4,-1.7,-0.1,-0.3,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.9,-1.3,-1.7,0.3,0,-0.4,-0.6,-0.6,-0.6,-0.6,-0.6,-0.9,-1.2,-1.6,0.5,0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.5,-0.7,-0.9,-1.1,0.5,0.4,0.3,0.2,0.3,0.3,-0.1,-0.4,-0.6,-0.7,-0.7,0.5,0.5,0.5,0.5,0.5,0.5,0.1,-0.2,-0.4,-0.5,-0.6,0.5,0.5,0.5,0.5,0.5,0.5,0.3,0.2,0,-0.3,-0.6,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.3,-0.1,-0.4,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.5,0.4,0.2,0]
  }
};

const design = {
  front: 5,
  tone: { wall: 'e4dccb', trim: '2c4f86', roof: 'a9b0b4', base: '9a7c66', glass: '33404c', door: '2c4f86' },
  mat: { wall: 'concrete_panel', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { rect: [2.4,-12.4,39.2,18.6,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.6, h: 0.22, sillAt: 0.66, frame: '2c4f86', surround: 'none' },
      base: { h: 0.6 },
      cornice: 'band',
      roof: { type: 'gable', dir: 0, pitch: 18, over: 0.5, gableColor: 'e4dccb' }
    },
    {
      of: { rect: [-15.7,4,16.6,25.6,0] },
      h: 4.8,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.6, h: 0.36, sillAt: 0.46, frame: '2c4f86', surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [4,9,15,23.4,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 3.6, w: 1.6, h: 0.36, sillAt: 0.46, frame: '2c4f86', surround: 'none' },
      cornice: 'band',
      roof: { type: 'gable', dir: 90, pitch: 17, over: 0.4, gableColor: 'e4dccb' }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: 'dfeaf0',
      lines: [
        [[-13,11.45,-12.9],[-13,8.75,-21.2],0.28],
        [[-13,11.45,-11.9],[-13,8.75,-3.6],0.28],
        [[-6.8,11.45,-12.9],[-6.8,8.75,-21.2],0.28],
        [[-6.8,11.45,-11.9],[-6.8,8.75,-3.6],0.28],
        [[-0.5999999999999996,11.45,-12.9],[-0.5999999999999996,8.75,-21.2],0.28],
        [[-0.5999999999999996,11.45,-11.9],[-0.5999999999999996,8.75,-3.6],0.28],
        [[5.600000000000001,11.45,-12.9],[5.600000000000001,8.75,-21.2],0.28],
        [[5.600000000000001,11.45,-11.9],[5.600000000000001,8.75,-3.6],0.28],
        [[11.8,11.45,-12.9],[11.8,8.75,-21.2],0.28],
        [[11.8,11.45,-11.9],[11.8,8.75,-3.6],0.28],
        [[18,11.45,-12.9],[18,8.75,-21.2],0.28],
        [[18,11.45,-11.9],[18,8.75,-3.6],0.28]
      ]
    },
    { t: 'door', mass: 2, edge: 0, w: 3.2, h: 3 },
    { t: 'canopy', mass: 2, edge: 0, w: 5.4, depth: 2.4, y: 3.3, color: '2c4f86' },
    { t: 'bands', mass: 0, ys: [4.9], h: 0.5, out: 0.1, color: '2c4f86' }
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
