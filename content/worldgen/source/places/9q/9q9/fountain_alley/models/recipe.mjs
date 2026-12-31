// Fountain Alley: A brick pedestrian passage in downtown San Jose with black twin-globe lamp posts and planters.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fountain_alley',
  title: 'Fountain Alley',
  anchor: [-121.88970961,37.33597517],
  heading: -30.66,
  description: 'A brick pedestrian passage in downtown San Jose with black twin-globe lamp posts and planters.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '96604e', trim: 'c9c2b4', base: '7a7670' },
  mat: { wall: 'brick', base: 'concrete_plain' },
  masses: [],
  parts: [
    { t: 'boxes', slot: 'wall', color: '9a5f4c', at: [[0,0,0,96,0.08,8.8]] },
    { t: 'boxes', slot: 'trim', color: '4e4844', at: [[0,0.02,0,96,0.09,0.5]] },
    { t: 'boxes', slot: 'trim', color: 'b9b3a8', at: [[0,0.02,-4.05,96,0.09,0.7],[0,0.02,4.05,96,0.09,0.7]] },
    {
      t: 'turned',
      at: [-42,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[-42.55,3.95,2.9],[-41.45,3.95,2.9],0.05],
        [[-42,3.6,2.9],[-42.55,3.95,2.9],0.035],
        [[-42,3.6,2.9],[-41.45,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-42.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-41.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-30,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[-30.55,3.95,2.9],[-29.45,3.95,2.9],0.05],
        [[-30,3.6,2.9],[-30.55,3.95,2.9],0.035],
        [[-30,3.6,2.9],[-29.45,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-30.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-29.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-18,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[-18.55,3.95,2.9],[-17.45,3.95,2.9],0.05],
        [[-18,3.6,2.9],[-18.55,3.95,2.9],0.035],
        [[-18,3.6,2.9],[-17.45,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-18.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-17.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-6,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[-6.55,3.95,2.9],[-5.45,3.95,2.9],0.05],
        [[-6,3.6,2.9],[-6.55,3.95,2.9],0.035],
        [[-6,3.6,2.9],[-5.45,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-6.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-5.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [6,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[5.45,3.95,2.9],[6.55,3.95,2.9],0.05],
        [[6,3.6,2.9],[5.45,3.95,2.9],0.035],
        [[6,3.6,2.9],[6.55,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [5.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [6.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [18,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[17.45,3.95,2.9],[18.55,3.95,2.9],0.05],
        [[18,3.6,2.9],[17.45,3.95,2.9],0.035],
        [[18,3.6,2.9],[18.55,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [17.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [18.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [30,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[29.45,3.95,2.9],[30.55,3.95,2.9],0.05],
        [[30,3.6,2.9],[29.45,3.95,2.9],0.035],
        [[30,3.6,2.9],[30.55,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [29.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [30.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [42,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[41.45,3.95,2.9],[42.55,3.95,2.9],0.05],
        [[42,3.6,2.9],[41.45,3.95,2.9],0.035],
        [[42,3.6,2.9],[42.55,3.95,2.9],0.035]
      ]
    },
    {
      t: 'turned',
      at: [41.45,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [42.55,2.9],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-36,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[-36.55,3.95,-3.1],[-35.45,3.95,-3.1],0.05],
        [[-36,3.6,-3.1],[-36.55,3.95,-3.1],0.035],
        [[-36,3.6,-3.1],[-35.45,3.95,-3.1],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-36.55,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-35.45,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-12,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[-12.55,3.95,-3.1],[-11.45,3.95,-3.1],0.05],
        [[-12,3.6,-3.1],[-12.55,3.95,-3.1],0.035],
        [[-12,3.6,-3.1],[-11.45,3.95,-3.1],0.035]
      ]
    },
    {
      t: 'turned',
      at: [-12.55,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-11.45,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [12,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[11.45,3.95,-3.1],[12.55,3.95,-3.1],0.05],
        [[12,3.6,-3.1],[11.45,3.95,-3.1],0.035],
        [[12,3.6,-3.1],[12.55,3.95,-3.1],0.035]
      ]
    },
    {
      t: 'turned',
      at: [11.45,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [12.55,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [36,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: '1f2422',
      layers: [[0,0.34],[0.35,0.26],[0.8,0.14],[4.1,0.09],[4.3,0.14],[4.45,0.04]]
    },
    {
      t: 'rods',
      near: 1,
      color: '1f2422',
      lines: [
        [[35.45,3.95,-3.1],[36.55,3.95,-3.1],0.05],
        [[36,3.6,-3.1],[35.45,3.95,-3.1],0.035],
        [[36,3.6,-3.1],[36.55,3.95,-3.1],0.035]
      ]
    },
    {
      t: 'turned',
      at: [35.45,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [36.55,-3.1],
      n: 6,
      near: 1,
      slot: 'trim',
      color: 'f4f2e6',
      layers: [[3.98,0.09],[4.1,0.24],[4.34,0.27],[4.56,0.17],[4.64,0.04]]
    },
    {
      t: 'turned',
      at: [-37,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [-37,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 3,
      near: 2
    },
    {
      t: 'turned',
      at: [-25,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [-25,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 15,
      near: 2
    },
    {
      t: 'turned',
      at: [-13,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [-13,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 27,
      near: 2
    },
    {
      t: 'turned',
      at: [-1,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [-1,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 39,
      near: 2
    },
    {
      t: 'turned',
      at: [11,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [11,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 51,
      near: 2
    },
    {
      t: 'turned',
      at: [23,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [23,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 63,
      near: 2
    },
    {
      t: 'turned',
      at: [35,2.9],
      n: 8,
      slot: 'trim',
      color: 'cfc8b8',
      near: 2,
      layers: [[0,0.42],[0.75,0.62],[0.85,0.62]]
    },
    {
      t: 'rock',
      at: [35,2.9],
      w: 1.1,
      d: 1.1,
      y: 0.8,
      h: 0.8,
      shape: 'boulder',
      color: '4f6e36',
      rough: 0.12,
      seed: 75,
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2c3a34',
      at: [[-30,0.45,-3.1,2,0.08,0.55],[-30,0.55,-3.38,2,0.45,0.08],[-30.8,0.05,-3.1,0.1,0.4,0.5],[-29.2,0.05,-3.1,0.1,0.4,0.5],[-10,0.45,-3.1,2,0.08,0.55],[-10,0.55,-3.38,2,0.45,0.08],[-10.8,0.05,-3.1,0.1,0.4,0.5],[-9.2,0.05,-3.1,0.1,0.4,0.5],[10,0.45,-3.1,2,0.08,0.55],[10,0.55,-3.38,2,0.45,0.08],[9.2,0.05,-3.1,0.1,0.4,0.5],[10.8,0.05,-3.1,0.1,0.4,0.5],[30,0.45,-3.1,2,0.08,0.55],[30,0.55,-3.38,2,0.45,0.08],[29.2,0.05,-3.1,0.1,0.4,0.5],[30.8,0.05,-3.1,0.1,0.4,0.5]],
      near: 2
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
