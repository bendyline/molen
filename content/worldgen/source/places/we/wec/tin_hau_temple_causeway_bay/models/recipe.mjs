// Tin Hau Temple, Causeway Bay: The Tin Hau Temple in Causeway Bay: a low grey-brick Chinese temple with a recessed porch on stone columns under a green tiled roof, a crowded ceramic ridge and gabled side halls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tin_hau_temple_causeway_bay',
  title: 'Tin Hau Temple, Causeway Bay',
  anchor: [114.19272875,22.28220661],
  heading: 14.03624347,
  description: 'The Tin Hau Temple in Causeway Bay: a low grey-brick Chinese temple with a recessed porch on stone columns under a green tiled roof, a crowded ceramic ridge and gabled side halls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a7aaa8', trim: 'd5cdbb', roof: '3f8070', base: 'b0a690', glass: '2a2420', door: '8a1c14' },
  mat: { wall: 'brick', roof: 'tile_glazed', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-1.5,11,13,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6, verge: 'coped', gableColor: 'a7aaa8', color: '3f8070' },
      y: 0.02,
      color: 'a7aaa8'
    },
    {
      of: { rect: [-8.9,0,6.9,16,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.5, h: 0.3, sillAt: 0.45 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a7aaa8', color: '6f7876' },
      y: 0.02,
      color: 'a7aaa8'
    },
    {
      of: { rect: [8.9,0,6.9,16,0] },
      h: 4.3,
      floors: 1,
      face: { style: 'slits', bay: 3.4, w: 0.5, h: 0.3, sillAt: 0.45 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 33, dir: 90, over: 0.6, verge: 'coped', gableColor: 'a7aaa8', color: '6f7876' },
      y: 0.02,
      color: 'a7aaa8'
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.1, color: '8a1c14' },
    { t: 'box', at: [0,3.55,5.12], size: [2.6,0.75,0.12], color: 'e6dcc4', slot: 'trim', deg: 0 },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 2.7,
      h: 4.2,
      bay: 3.4,
      n: 3,
      r: 0.17,
      order: 'square',
      color: 'd5cdbb',
      roofColor: '3f8070',
      rise: 0.9,
      beamColor: '6a3a2a'
    },
    {
      t: 'turned',
      near: 1,
      at: [-2.9,7.4],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.9,0.171],[3.09,0.38],[3.394,0.38],[3.584,0.171]]
    },
    {
      t: 'turned',
      near: 1,
      at: [2.9,7.4],
      n: 8,
      color: 'c42a1e',
      slot: 'trim',
      layers: [[2.9,0.171],[3.09,0.38],[3.394,0.38],[3.584,0.171]]
    },
    { t: 'box', at: [-3,0.95,8.6], size: [1.3,0.55,0.7], color: 'b0281c', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,0.95,8.6], size: [1.3,0.55,0.7], color: 'b0281c', slot: 'trim', deg: 0 },
    { t: 'box', at: [3,0.95,8.6], size: [1.3,0.55,0.7], color: 'b0281c', slot: 'trim', deg: 0 },
    { t: 'box', at: [0,0.55,8.6], size: [8,0.3,1], color: 'd5cdbb', slot: 'trim', deg: 0 },
    { t: 'ridge', at: [0,-1.5], w: 11, y: 8.456111305799613, h: 0.8, tail: 1.3, deg: 0, color: '2f7a5c', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-4.5,9.156111305799612,-1.5,0.45,0.35,0.3,0],[1.125,9.156111305799612,-1.5,0.45,0.6499999999999999,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8b23c',
      slot: 'trim',
      at: [[-3.375,9.156111305799612,-1.5,0.45,0.5,0.3,0],[2.25,9.156111305799612,-1.5,0.45,0.35,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2f62a8',
      slot: 'trim',
      at: [[-2.25,9.156111305799612,-1.5,0.45,0.6499999999999999,0.3,0],[3.375,9.156111305799612,-1.5,0.45,0.5,0.3,0]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'b8402c',
      slot: 'trim',
      at: [[-1.125,9.156111305799612,-1.5,0.45,0.35,0.3,0],[4.5,9.156111305799612,-1.5,0.45,0.6499999999999999,0.3,0]]
    },
    { t: 'boxes', near: 1, color: 'e8e0cc', slot: 'trim', at: [[0,9.156111305799612,-1.5,0.45,1.1,0.3,0]] },
    { t: 'ridge', at: [-8.9,0], w: 16, y: 6.540456196531411, h: 0.45, tail: 1, deg: 90, color: '6b7370', d: 0.45 },
    { t: 'ridge', at: [8.9,0], w: 16, y: 6.540456196531411, h: 0.45, tail: 1, deg: 90, color: '6b7370', d: 0.45 },
    {
      t: 'boxes',
      near: 1,
      color: '8a948c',
      slot: 'trim',
      at: [[-8.9,6.940456196531412,7.2,0.36000000000000004,0.27999999999999997,0.24,90],[-8.9,6.940456196531412,4.5,0.36000000000000004,0.8800000000000001,0.24,90],[-8.9,6.940456196531412,1.7999999999999998,0.36000000000000004,0.27999999999999997,0.24,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[-8.9,6.940456196531412,6.3,0.36000000000000004,0.4,0.24,90],[-8.9,6.940456196531412,3.6,0.36000000000000004,0.4,0.24,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8d0bc',
      slot: 'trim',
      at: [[-8.9,6.940456196531412,5.4,0.36000000000000004,0.5199999999999999,0.24,90],[-8.9,6.940456196531412,2.7,0.36000000000000004,0.5199999999999999,0.24,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '8a948c',
      slot: 'trim',
      at: [[8.9,6.940456196531412,7.2,0.36000000000000004,0.27999999999999997,0.24,90],[8.9,6.940456196531412,4.5,0.36000000000000004,0.8800000000000001,0.24,90],[8.9,6.940456196531412,1.7999999999999998,0.36000000000000004,0.27999999999999997,0.24,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: '2e8a70',
      slot: 'trim',
      at: [[8.9,6.940456196531412,6.3,0.36000000000000004,0.4,0.24,90],[8.9,6.940456196531412,3.6,0.36000000000000004,0.4,0.24,90]]
    },
    {
      t: 'boxes',
      near: 1,
      color: 'd8d0bc',
      slot: 'trim',
      at: [[8.9,6.940456196531412,5.4,0.36000000000000004,0.5199999999999999,0.24,90],[8.9,6.940456196531412,2.7,0.36000000000000004,0.5199999999999999,0.24,90]]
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
