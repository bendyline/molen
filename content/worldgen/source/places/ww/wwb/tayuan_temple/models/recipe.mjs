// Tayuan Temple: The halls of Tayuan Temple on Mount Wutai, round the Great White Pagoda: the gate, bell and drum towers, the hall of the Heavenly Kings, the main hall and the two-storey sutra library on one axis, with long side ranges. The pagoda itself is a model of its own.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tayuan_temple',
  title: 'Tayuan Temple',
  anchor: [113.5894149,39.0079395],
  heading: 0,
  description: 'The halls of Tayuan Temple on Mount Wutai, round the Great White Pagoda: the gate, bell and drum towers, the hall of the Heavenly Kings, the main hall and the two-storey sutra library on one axis, with long side ranges. The pagoda itself is a model of its own.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-14.69,13.15],[14.31,13.39],[14.54,1.78],[-14.69,1.55]] },
    { ring: [[7.35,32.64],[7.35,24.29],[-6.8,24.29],[-6.8,32.64]] },
    { ring: [[-12.37,-43.46],[11.99,-43.69],[11.76,-64.11],[-12.6,-63.88]] },
    { ring: [[-12.6,-63.88],[-27.68,-63.18],[-27.68,-56.22],[-30.93,-56.22],[-30.93,-46.94],[-12.37,-46.71]] },
    { ring: [[30.09,-47.17],[30.09,-64.8],[11.76,-64.11],[11.99,-47.17]] },
    { ring: [[-23.27,12.92],[-23.27,-42.99],[-31.39,-42.99],[-31.39,12.92]] },
    { ring: [[24.29,13.62],[31.71,13.39],[31.71,-43.23],[24.06,-43.23]] },
    { ring: [[-30.47,26.38],[-21.65,26.15],[-21.88,12.92],[-31.39,12.92]] },
    { ring: [[23.13,13.62],[23.13,25.22],[31.71,25.22],[31.71,13.39]] },
    { ring: [[-29.77,33.11],[-23.51,32.87],[-23.74,26.15],[-30.47,26.38]] },
    { ring: [[25.91,25.22],[26.15,31.95],[31.95,31.71],[31.71,25.22]] },
    { ring: [[-6.57,57.24],[7.58,57.47],[7.58,50.51],[-6.34,50.51]] },
    { ring: [[-30,58.16],[-7.5,57.93],[-7.5,49.81],[-30,49.81]] }
  ],
  parts: [],
  ground: {
    x: -36.6,
    z: -69.8,
    step: 6,
    nx: 14,
    h: [5.1,4.4,3.6,2.8,2.4,2,1.4,0.8,0.3,0.1,-0.1,-0.3,-0.4,-0.7,5.1,4.4,3.6,2.8,2.4,2,1.3,0.5,-0.1,-0.1,-0.1,-0.1,-0.1,-0.4,4.7,4.1,3.5,2.8,2.4,2,1.4,0.8,0.3,0.3,0.3,0.3,0.3,0,4.3,3.8,3.3,2.8,2.4,2,1.5,1.1,0.7,0.7,0.7,0.7,0.7,0.4,3.7,3.3,3,2.6,2.3,2,1.7,1.5,1.3,1.2,1.1,1,0.8,0.3,2.9,2.6,2.4,2.2,2.1,1.9,1.9,2,2.1,1.8,1.6,1.1,0.6,-0.1,2.1,1.8,1.8,1.8,1.8,1.8,2.1,2.5,2.8,2.4,2,1.3,0.5,-0.5,1.3,1,1,1,1.4,1.7,2.1,2.5,2.8,2.4,2,1.2,0.2,-0.9,0.4,0.2,0.2,0.3,0.9,1.6,2.1,2.5,2.8,2.4,2,1.1,-0.1,-1.3,-0.5,-0.6,-0.5,-0.3,0.5,1.3,1.8,2.2,2.4,1.9,1.5,0.5,-0.6,-1.9,-1.4,-1.3,-1,-0.6,0.2,1,1.4,1.5,1.6,1.1,0.7,-0.3,-1.4,-2.6,-2.4,-2,-1.5,-1.1,-0.3,0.5,0.8,0.8,0.7,0.3,-0.1,-1.1,-2.2,-3.4,-3.7,-3.1,-2.5,-1.9,-1.3,-0.7,-0.4,-0.4,-0.5,-0.9,-1.3,-2.2,-3.2,-4.3,-4.9,-4.2,-3.4,-2.7,-2.3,-1.8,-1.7,-1.7,-1.7,-2.1,-2.5,-3.2,-4.1,-5.1,-6.4,-5.6,-4.8,-4.1,-3.7,-3.3,-3.1,-3.1,-3.2,-3.6,-4,-4.7,-5.5,-6.5,-8,-7.3,-6.5,-5.7,-5.3,-4.9,-4.8,-4.8,-4.8,-5.2,-5.6,-6.3,-7.1,-8.1,-9.5,-8.9,-8.2,-7.4,-7,-6.5,-6.3,-6.3,-6.3,-6.7,-7.2,-7.9,-8.7,-9.7,-11,-10.6,-10,-9.4,-8.8,-8.2,-7.7,-7.3,-7.1,-7.5,-8,-8.8,-9.8,-10.8,-12.5,-12.3,-11.8,-11.3,-10.6,-9.8,-9.1,-8.4,-7.9,-8.3,-8.8,-9.7,-10.8,-12,-13.2,-13.2,-12.9,-12.5,-11.7,-10.9,-10.2,-9.5,-9,-9.4,-9.8,-10.7,-11.8,-12.9,-13.6,-13.7,-13.5,-13.3,-12.5,-11.7,-11.1,-10.6,-10.2,-10.6,-11,-11.8,-12.7,-13.6,-13.8,-14,-14,-13.9,-13.2,-12.5,-12,-11.7,-11.4,-11.8,-12.1,-12.8,-13.5,-14.3,-13.6,-13.6,-13.6,-13.6,-13.3,-13.1,-12.9,-12.7,-12.6,-12.8,-13,-13.5,-14.1,-14.7,-13.3,-13.2,-13.2,-13.2,-13.5,-13.7,-13.8,-13.8,-13.7,-13.8,-13.8,-14.2,-14.6,-15.1]
  }
};

const design = {
  front: 0,
  deg: 0,
  tone: {
    wall: '9a4030',
    wall2: '8f3a2c',
    roof: '5d6062',
    trim: '8a4a34',
    base: 'b3aca0',
    glass: '3f2f29',
    door: '6b2a20',
    gold: 'c9a13c'
  },
  mat: { wall: 'plaster_lime', wall2: 'brick', roof: 'tile_ceramic', trim: 'wood_painted_lap', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      grow: 1.1,
      h: 1.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'b3aca0' }
    },
    {
      of: 'plan',
      y: 1.2,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 4.1, w: 3.198, h: 0.7, frame: '8f3a2c', glass: '4a332b' },
      pilasters: { bay: 4.1, w: 0.42, d: 0.24, color: '7f2f24' },
      cornice: 'corbel',
      corniceColor: '5f7a68',
      roof: { type: 'irimoya', rise: 6.4, over: 1.9, lift: 1, gablet: 0.5, trim: '5f7a68', gableColor: '8f3a2c' }
    },
    {
      of: 'plan:1',
      grow: 1.1,
      h: 0.9,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base', color: 'b3aca0' }
    },
    {
      of: 'plan:1',
      y: 0.9,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.652, h: 0.7, frame: '8f3a2c', glass: '4a332b' },
      pilasters: { bay: 3.4, w: 0.42, d: 0.24, color: '7f2f24' },
      cornice: 'corbel',
      corniceColor: '5f7a68',
      roof: { type: 'irimoya', rise: 4.4, over: 1.3, lift: 1, gablet: 0.5, trim: '5f7a68', gableColor: '8f3a2c' }
    },
    {
      of: 'plan:2',
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 4, w: 3.1, h: 0.7, frame: '8f3a2c', glass: '4a332b' },
      pilasters: { bay: 4, w: 0.4, d: 0.22, color: '7f2f24' },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'flared', rise: 5.4, top: 2.2, over: 1.5, lift: 0.5, trim: '5f7a68' }
    },
    {
      of: { rect: [-0.3,-53.8,18.6,14.4,0] },
      y: 7,
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.7, w: 2.8, h: 0.62, frame: '8f3a2c', glass: '4a332b' },
      pilasters: { bay: 3.7, w: 0.36, d: 0.2, color: '7f2f24' },
      cornice: 'corbel',
      corniceColor: '5f7a68',
      roof: { type: 'irimoya', rise: 6.2, over: 1.7, lift: 0.9, gablet: 0.5, trim: '5f7a68', gableColor: '8f3a2c' }
    },
    {
      of: 'plan:3',
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    },
    {
      of: 'plan:4',
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    },
    {
      of: 'plan:5',
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    },
    {
      of: 'plan:6',
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    },
    {
      of: 'plan:7',
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    },
    {
      of: 'plan:8',
      h: 4,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    },
    {
      of: 'plan:9',
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 1.6, h: 0.56 },
      cornice: 'simple',
      roof: { type: 'flared', rise: 2.6, top: 1, over: 1, lift: 0.3 }
    },
    {
      of: { rect: [-26.6,29.6,4.6,4.6,0] },
      y: 5,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.5, w: 1.2, h: 0.7, frame: '8f3a2c' },
      cornice: 'corbel',
      corniceColor: '5f7a68',
      roof: { type: 'irimoya', rise: 3.2, over: 1.3, lift: 0.8, gablet: 0.5, trim: '5f7a68', gableColor: '8f3a2c' }
    },
    {
      of: 'plan:10',
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 9, n: 1, w: 1.6, h: 0.56 },
      cornice: 'simple',
      roof: { type: 'flared', rise: 2.6, top: 1, over: 1, lift: 0.3 }
    },
    {
      of: { rect: [28.9,28.6,4.6,4.6,0] },
      y: 5,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.5, w: 1.2, h: 0.7, frame: '8f3a2c' },
      cornice: 'corbel',
      corniceColor: '5f7a68',
      roof: { type: 'irimoya', rise: 3.2, over: 1.3, lift: 0.8, gablet: 0.5, trim: '5f7a68', gableColor: '8f3a2c' }
    },
    {
      of: 'plan:11',
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceColor: '5f7a68',
      roof: { type: 'irimoya', rise: 3.9, over: 1.4, lift: 0.8, gablet: 0.5, trim: '5f7a68', gableColor: '8f3a2c' }
    },
    {
      of: 'plan:12',
      h: 3.8,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.6, frame: '8f3a2c', glass: '4a332b' },
      base: { h: 0.5 },
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 33, over: 0.7, maxGable: 30, trim: '7a6a5a' }
    }
  ],
  parts: [
    { t: 'ridge', at: [-0.1,7.5], w: 17.4, y: 13.1, h: 0.55, d: 0.4, tail: 0.8, color: '6f7a72', near: 1 },
    { t: 'ridge', at: [0.3,28.5], w: 8.4, y: 9.8, h: 0.45, d: 0.35, tail: 0.6, color: '6f7a72', near: 1 },
    { t: 'ridge', at: [-0.3,-53.8], w: 11.4, y: 17, h: 0.55, d: 0.4, tail: 0.8, color: '6f7a72', near: 1 },
    { t: 'steps', mass: 0, edge: 3, n: 7, w: 5, h: 1.2, out: 0.2 },
    { t: 'steps', mass: 2, edge: 3, n: 5, w: 3.6, h: 0.9, out: 0.2 },
    { t: 'door', mass: 16, edge: 0, x: 2.8999999999999995, w: 1.7, h: 2.7, head: 'round', y: 0.1 },
    { t: 'door', mass: 16, edge: 0, x: 7.1, w: 2.6, h: 3.3, head: 'round', y: 0.1 },
    { t: 'door', mass: 16, edge: 0, x: 11.3, w: 1.7, h: 2.7, head: 'round', y: 0.1 },
    { t: 'wall', path: [[8.2,54],[31,54],[31.6,33]], h: 3, thick: 0.7, color: '9a4030' },
    { t: 'wall', path: [[-30.6,34],[-30.4,49.6]], h: 3, thick: 0.7, color: '9a4030' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
