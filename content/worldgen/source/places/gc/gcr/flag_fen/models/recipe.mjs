// Flag Fen: A reconstructed prehistoric roundhouse at Flag Fen: a broad conical roof of thatch and turf that comes down almost to the ground over a low daub wall, with one dark doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flag_fen',
  title: 'Flag Fen',
  anchor: [-0.18967472,52.57393375],
  heading: -87.138,
  description: 'A reconstructed prehistoric roundhouse at Flag Fen: a broad conical roof of thatch and turf that comes down almost to the ground over a low daub wall, with one dark doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8d7b64', roof: '9a8566', trim: '7d6a50', base: '7d6e59', door: '1d1814', glass: '1d1814' },
  mat: { wall: 'earth_adobe', roof: 'thatch', trim: 'wood_plain', base: 'earth_adobe', door: 'wood_plain' },
  masses: [{"of":{"circle":[0,0,5.5,24,0]},"h":1.15,"floors":1,"face":"blank","base":false,"roof":{"type":"none"}}],
  parts: [
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof',
      color: '9a8566',
      capBottom: true,
      layers: [[0.86,6.5],[1.16,6.62],[1.9,5.3],[2.75,3.75],[3.6,2.3],[4.35,1.15],[4.95,0.4],[5.35,0.04]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'roof',
      color: 'b09b7c',
      capBottom: false,
      layers: [[4.28,1.36],[4.75,0.78],[5.15,0.34],[5.6,0.05]]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '8a7658',
      faces: [
        [[-1.55,-0.4,-6.72],[-1.5,1.35,-6.72],[-1.5,1.7000000000000002,-3.4],[-1.55,-0.050000000000000044,-3.4]],
        [[-1.5,1.35,-6.72],[-1.05,2.25,-6.72],[-1.05,2.6,-3.4],[-1.5,1.7000000000000002,-3.4]],
        [[-1.05,2.25,-6.72],[0,2.62,-6.72],[0,2.97,-3.4],[-1.05,2.6,-3.4]],
        [[0,2.62,-6.72],[1.05,2.25,-6.72],[1.05,2.6,-3.4],[0,2.97,-3.4]],
        [[1.05,2.25,-6.72],[1.5,1.35,-6.72],[1.5,1.7000000000000002,-3.4],[1.05,2.6,-3.4]],
        [[1.5,1.35,-6.72],[1.55,-0.4,-6.72],[1.55,-0.050000000000000044,-3.4],[1.5,1.7000000000000002,-3.4]],
        [[-0.95,-0.4,-6.72],[-0.92,1.5,-6.72],[-1.5,1.35,-6.72],[-1.55,-0.4,-6.72]],
        [[-0.92,1.5,-6.72],[-0.6,2,-6.72],[-1.05,2.25,-6.72],[-1.5,1.35,-6.72]],
        [[-0.6,2,-6.72],[0,2.15,-6.72],[0,2.62,-6.72],[-1.05,2.25,-6.72]],
        [[0,2.15,-6.72],[0.6,2,-6.72],[1.05,2.25,-6.72],[0,2.62,-6.72]],
        [[0.6,2,-6.72],[0.92,1.5,-6.72],[1.5,1.35,-6.72],[1.05,2.25,-6.72]],
        [[0.92,1.5,-6.72],[0.95,-0.4,-6.72],[1.55,-0.4,-6.72],[1.5,1.35,-6.72]]
      ]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '1d1814',
      faces: [
        [[-0.95,-0.4,-6.45],[-0.92,1.5,-6.45],[0.92,1.5,-6.45],[0.95,-0.4,-6.45]],
        [[-0.92,1.5,-6.45],[-0.6,2,-6.45],[0.6,2,-6.45],[0.92,1.5,-6.45]],
        [[-0.6,2,-6.45],[0,2.15,-6.45],[0.6,2,-6.45]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '6b5a45',
      faces: [
        [[-0.95,-0.4,-6.72],[-0.95,-0.4,-6.4],[-0.92,1.5,-6.4],[-0.92,1.5,-6.72]],
        [[-0.92,1.5,-6.72],[-0.92,1.5,-6.4],[-0.6,2,-6.4],[-0.6,2,-6.72]],
        [[-0.6,2,-6.72],[-0.6,2,-6.4],[0,2.15,-6.4],[0,2.15,-6.72]],
        [[0,2.15,-6.72],[0,2.15,-6.4],[0.6,2,-6.4],[0.6,2,-6.72]],
        [[0.6,2,-6.72],[0.6,2,-6.4],[0.92,1.5,-6.4],[0.92,1.5,-6.72]],
        [[0.92,1.5,-6.72],[0.92,1.5,-6.4],[0.95,-0.4,-6.4],[0.95,-0.4,-6.72]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8b7760',
      faces: [[[-1.25,0,-6.75],[-2.35,0,-7.45],[-2.55,1.3,-7.2],[-1.45,1.45,-6.5]]]
    },
    {
      t: 'rods',
      color: '86745c',
      lines: [[[1.15,-0.3,-6.9],[1.15,1.75,-6.9],0.09],[[-2.75,-0.2,-7.3],[-2.95,2.5,-6.4],0.05]]
    },
    {
      t: 'rods',
      color: '7b664c',
      lines: [
        [[-3,0.14,-6.3],[-5.4,0.14,-5.3],0.12],
        [[-3.03,0.14,-6],[-5.6000000000000005,0.14,-5],0.12],
        [[-3.06,0.14,-5.7],[-5.800000000000001,0.14,-4.7],0.12],
        [[-3.09,0.38,-6.3],[-5.4,0.38,-5.3],0.12],
        [[-3,0.38,-6],[-5.6000000000000005,0.38,-5],0.12],
        [[-3.03,0.38,-5.7],[-5.800000000000001,0.38,-4.7],0.12],
        [[-3.06,0.62,-6.3],[-5.4,0.62,-5.3],0.12],
        [[-3.09,0.62,-6],[-5.6000000000000005,0.62,-5],0.12]
      ]
    },
    { t: 'wall', path: [[5.6,-6.4],[9.6,-7.6]], thick: 0.14, h: 1.25, slot: 'trim', color: '7d6b54' }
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
