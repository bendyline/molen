// Waugoshance Light: Waugoshance Light in Lake Michigan, abandoned: a weathered conical tower with a bare lantern cage, standing in rusty iron cladding on a round pale stone crib, with a brick chimney beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waugoshance_light',
  title: 'Waugoshance Light',
  anchor: [-85.0917037,45.7869555],
  heading: 0,
  description: 'Waugoshance Light in Lake Michigan, abandoned: a weathered conical tower with a bare lantern cage, standing in rusty iron cladding on a round pale stone crib, with a brick chimney beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8f8268', trim: '2a2b2c', roof: '5f6468', base: 'b9b4a6', glass: '303c45', door: '3a3f45' },
  mat: { wall: 'stone_drywall', trim: 'metal_painted', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { circle: [0,0,9,16,0] },
      y: -3,
      h: 6.2,
      floors: 1,
      slot: 'base',
      color: 'b9b4a6',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'a7a296',
      roof: { type: 'flat', color: 'b4afa1' }
    },
    {
      of: { circle: [0,0,5.8,20,0] },
      y: 3.2,
      h: 6.8,
      floors: 2,
      slot: 'trim',
      color: '6a4538',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '54372d',
      roof: { type: 'flat', color: '6a6258' }
    },
    {
      of: { rect: [6,0,3.6,4.6,0] },
      y: 3.22,
      h: 3.4,
      floors: 1,
      slot: 'trim',
      color: '6a4538',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: '6a6258' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      y: 10,
      h: 12,
      r: 2.85,
      top: 2,
      color: '8f8268',
      door: false,
      windows: { n: 4, deg: 0, from: 1.5, to: 10, w: 0.55, h: 1, frame: false },
      gallery: { out: 0.5, style: 'corbel', color: '222324' },
      lantern: false
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '222324',
      lines: [
        [[1.5,22,0],[1.5,24,0],0.06],
        [[1.5,24,0],[1,24.9,0],0.06],
        [[1,24.9,0],[0,25.3,0],0.06],
        [[1.21,22,0.88],[1.21,24,0.88],0.06],
        [[1.21,24,0.88],[0.81,24.9,0.59],0.06],
        [[0.81,24.9,0.59],[0,25.3,0],0.06],
        [[0.46,22,1.43],[0.46,24,1.43],0.06],
        [[0.46,24,1.43],[0.31,24.9,0.95],0.06],
        [[0.31,24.9,0.95],[0,25.3,0],0.06],
        [[-0.46,22,1.43],[-0.46,24,1.43],0.06],
        [[-0.46,24,1.43],[-0.31,24.9,0.95],0.06],
        [[-0.31,24.9,0.95],[0,25.3,0],0.06],
        [[-1.21,22,0.88],[-1.21,24,0.88],0.06],
        [[-1.21,24,0.88],[-0.81,24.9,0.59],0.06],
        [[-0.81,24.9,0.59],[0,25.3,0],0.06],
        [[-1.5,22,0],[-1.5,24,0],0.06],
        [[-1.5,24,0],[-1,24.9,0],0.06],
        [[-1,24.9,0],[0,25.3,0],0.06],
        [[-1.21,22,-0.88],[-1.21,24,-0.88],0.06],
        [[-1.21,24,-0.88],[-0.81,24.9,-0.59],0.06],
        [[-0.81,24.9,-0.59],[0,25.3,0],0.06],
        [[-0.46,22,-1.43],[-0.46,24,-1.43],0.06],
        [[-0.46,24,-1.43],[-0.31,24.9,-0.95],0.06],
        [[-0.31,24.9,-0.95],[0,25.3,0],0.06],
        [[0.46,22,-1.43],[0.46,24,-1.43],0.06],
        [[0.46,24,-1.43],[0.31,24.9,-0.95],0.06],
        [[0.31,24.9,-0.95],[0,25.3,0],0.06],
        [[1.21,22,-0.88],[1.21,24,-0.88],0.06],
        [[1.21,24,-0.88],[0.81,24.9,-0.59],0.06],
        [[0.81,24.9,-0.59],[0,25.3,0],0.06]
      ]
    },
    { t: 'turned', at: [0,0], n: 10, slot: 'trim', color: '222324', layers: [[23.9,1.55],[24.05,1.55]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '54372d',
      near: 1,
      lines: [
        [[1.11,3.2,5.71],[1.11,10,5.71],0.08],
        [[3.21,3.2,4.85],[3.21,10,4.85],0.08],
        [[4.82,3.2,3.25],[4.82,10,3.25],0.08],
        [[5.7,3.2,1.16],[5.7,10,1.16],0.08],
        [[5.71,3.2,-1.11],[5.71,10,-1.11],0.08],
        [[4.85,3.2,-3.21],[4.85,10,-3.21],0.08],
        [[3.25,3.2,-4.82],[3.25,10,-4.82],0.08],
        [[1.16,3.2,-5.7],[1.16,10,-5.7],0.08],
        [[-1.11,3.2,-5.71],[-1.11,10,-5.71],0.08],
        [[-3.21,3.2,-4.85],[-3.21,10,-4.85],0.08],
        [[-4.82,3.2,-3.25],[-4.82,10,-3.25],0.08],
        [[-5.7,3.2,-1.16],[-5.7,10,-1.16],0.08],
        [[-5.71,3.2,1.11],[-5.71,10,1.11],0.08],
        [[-4.85,3.2,3.21],[-4.85,10,3.21],0.08],
        [[-3.25,3.2,4.82],[-3.25,10,4.82],0.08],
        [[-1.16,3.2,5.7],[-1.16,10,5.7],0.08]
      ]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '221c18',
      at: [[-3,4.6,4.9,0.8,1.2,0.2,0],[-3,7.4,4.9,0.8,1.2,0.2,0],[0,4.6,5.74,0.8,1.2,0.2,0],[0,7.4,5.74,0.8,1.2,0.2,0],[3,4.6,4.9,0.8,1.2,0.2,0],[3,7.4,4.9,0.8,1.2,0.2,0]]
    },
    { t: 'chimneys', at: [[-4.2,1.2,14.2,1.1,1.1,0]], color: '8a3f32' },
    {
      t: 'rock',
      at: [10.2,3],
      y: -1,
      w: 3.4,
      d: 2.8,
      h: 1.8,
      shape: 'boulder',
      seed: 8,
      rough: 0.1,
      slot: 'base',
      color: '9b968a'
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
