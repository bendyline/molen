// Tumubao: What is left of the ship-shaped fort of Tumu, where a Ming emperor was taken in 1449: worn stretches of a rammed-earth wall, cut by gaps, with rounded bastions and banks of fallen earth at the foot. No photograph was at hand and nothing is mapped; this stretch and its place in the field beside the village are estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tumubao',
  title: 'Tumubao',
  anchor: [115.6117194,40.3787079],
  heading: 0.139626,
  description: 'What is left of the ship-shaped fort of Tumu, where a Ming emperor was taken in 1449: worn stretches of a rammed-earth wall, cut by gaps, with rounded bastions and banks of fallen earth at the foot. No photograph was at hand and nothing is mapped; this stretch and its place in the field beside the village are estimated.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'c0a176', wall2: 'b3956b', trim: 'c9ad83', roof: 'a89663', roof2: 'a6935f', base: 'b89b70', glass: '5a4c3a' },
  mat: {
    wall: 'earth_adobe',
    wall2: 'earth_adobe',
    trim: 'earth_adobe',
    roof: 'gravel',
    roof2: 'gravel',
    base: 'earth_adobe'
  },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-60,-9],[-48,-3.4],[-35,0.4],[-25,2.4]],
      h: [2.6,5.6,6.8,4.4],
      thick: 4.2,
      ragged: 0.34,
      step: 2.3,
      slot: 'wall',
      color: 'c0a176'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[-25,4.6],[-35,2.6],[-48,-1.1999999999999997],[-60,-6.8]],
      h: 2.1,
      batter: 3.6,
      walk: 3,
      slope: 4.4,
      parapet: { t: 0.8, h: 0.2 },
      slot: 'base',
      color: 'b89b70',
      top: 'aa9666'
    },
    {
      t: 'wall',
      path: [[-16,3.6],[-4,4.8],[10,5]],
      h: [4.8,7,5.2],
      thick: 4.2,
      ragged: 0.34,
      step: 2.3,
      slot: 'wall',
      color: 'c6a87e'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[10,7.2],[-4,7],[-16,5.800000000000001]],
      h: 2.1,
      batter: 3.6,
      walk: 3,
      slope: 4.4,
      parapet: { t: 0.8, h: 0.2 },
      slot: 'base',
      color: 'b89b70',
      top: 'aa9666'
    },
    {
      t: 'wall',
      path: [[21,4.4],[34,2.4],[47,-1.6],[60,-8]],
      h: [3.6,6.4,5.8,2.2],
      thick: 4.2,
      ragged: 0.34,
      step: 2.3,
      slot: 'wall',
      color: 'bb9c71'
    },
    {
      t: 'rampart',
      closed: false,
      path: [[60,-5.8],[47,0.6000000000000001],[34,4.6],[21,6.6000000000000005]],
      h: 2.1,
      batter: 3.6,
      walk: 3,
      slope: 4.4,
      parapet: { t: 0.8, h: 0.2 },
      slot: 'base',
      color: 'b89b70',
      top: 'aa9666'
    },
    {
      t: 'rock',
      at: [-36,5.2],
      w: 11,
      d: 8,
      h: 6.4,
      shape: [[0,1.15],[0.3,0.95],[0.6,0.8],[0.85,0.66],[1,0.4]],
      rough: 0.08,
      seed: 4,
      slot: 'wall',
      color: 'bd9e73'
    },
    {
      t: 'rock',
      at: [-3,9],
      w: 11.6,
      d: 8,
      h: 7,
      shape: [[0,1.15],[0.3,0.95],[0.6,0.8],[0.85,0.66],[1,0.42]],
      rough: 0.08,
      seed: 9,
      slot: 'wall',
      color: 'c3a57b'
    },
    {
      t: 'rock',
      at: [35,6.6],
      w: 10.6,
      d: 8,
      h: 6,
      shape: [[0,1.15],[0.3,0.95],[0.6,0.8],[0.85,0.64],[1,0.4]],
      rough: 0.08,
      seed: 15,
      slot: 'wall',
      color: 'b99a6f'
    },
    {
      near: 1,
      t: 'rock',
      at: [-20.4,4.4],
      w: 5,
      d: 4,
      h: 2,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 30,
      slot: 'base',
      color: 'b3966b'
    },
    {
      near: 1,
      t: 'rock',
      at: [15.6,6],
      w: 4.6,
      d: 3.6799999999999997,
      h: 1.7,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 31,
      slot: 'base',
      color: 'b3966b'
    },
    {
      near: 1,
      t: 'rock',
      at: [-66,-14],
      w: 6,
      d: 4.800000000000001,
      h: 2.2,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 32,
      slot: 'base',
      color: 'b3966b'
    },
    {
      near: 1,
      t: 'rock',
      at: [66,-13],
      w: 5.4,
      d: 4.32,
      h: 2,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 33,
      slot: 'base',
      color: 'b3966b'
    },
    {
      near: 1,
      t: 'rock',
      at: [-14,13.5],
      w: 3.2,
      d: 2.5600000000000005,
      h: 1.1,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 34,
      slot: 'base',
      color: 'b3966b'
    },
    {
      near: 1,
      t: 'rock',
      at: [24,11],
      w: 3.6,
      d: 2.8800000000000003,
      h: 1.2,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 35,
      slot: 'base',
      color: 'b3966b'
    },
    {
      near: 1,
      t: 'rock',
      at: [-47,5.6],
      w: 3.4,
      d: 2.72,
      h: 1.2,
      shape: [[0,1.12],[0.35,0.95],[0.7,0.68],[1,0.3]],
      rough: 0.08,
      seed: 36,
      slot: 'base',
      color: 'b3966b'
    },
    { near: 1, t: 'boxes', slot: 'trim', color: '9c9a92', at: [[6,0,17,2.2,0.5,1.1,0],[6,0.5,17,1.5,1.9,0.35,0]] }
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
