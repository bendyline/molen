// Cana Island Light: Cana Island Light in Door County, Wisconsin: a white tower of riveted steel plates with a black lantern, joined to the cream brick keepers’ house with steep gables, a red porch roof and a red brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cana_island_light',
  title: 'Cana Island Light',
  anchor: [-87.047923,45.0881924],
  heading: 0,
  description: 'Cana Island Light in Door County, Wisconsin: a white tower of riveted steel plates with a black lantern, joined to the cream brick keepers’ house with steep gables, a red porch roof and a red brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'bda877', trim: 'eeede8', roof: '6a5d55', base: '9a9080', glass: '333e46', door: '3f5a44' },
  mat: { wall: 'brick', trim: 'metal_painted', roof: 'shingle_asphalt', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-9.3,-2.8,12,8.6,15] },
      h: 5.4,
      color: 'bda877',
      floors: 2,
      face: {
        style: 'cottage',
        bay: 2.8,
        w: 0.9,
        h: 0.48,
        lights: [2,2],
        surround: 'flat',
        trim: '3f5a44',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'eeede8',
      roof: { type: 'gable', pitch: 40, over: 0.3, color: '6a5d55' }
    },
    {
      of: { rect: [-16.6,-5,4.5,6,15] },
      h: 2.8,
      color: 'bda877',
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.8,
        w: 0.9,
        h: 0.48,
        lights: [2,2],
        surround: 'flat',
        trim: 'eeede8',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'eeede8',
      roof: { type: 'gable', pitch: 28, over: 0.3, color: '6a5d55' }
    },
    {
      of: { rect: [-9.6,2.6,7.5,2.8,15] },
      h: 2.6,
      color: 'bda877',
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.8,
        w: 0.9,
        h: 0.48,
        lights: [2,2],
        surround: 'flat',
        trim: 'eeede8',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'eeede8',
      roof: { type: 'shed', pitch: 18, over: 0.3, color: '8d3a30', down: 105 }
    },
    {
      of: { rect: [-20,12,5,6,15] },
      h: 3,
      color: 'b9a57c',
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.8,
        w: 0.9,
        h: 0.48,
        lights: [2,2],
        surround: 'flat',
        trim: 'd8d4c8',
        shutters: { color: '2f5240', kind: 'louvre' }
      },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.3, color: '7c3a30' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 22.5,
      r: 2.95,
      top: 2.1,
      color: 'f1f1ec',
      door: false,
      windows: { n: 4, deg: [0,180], from: 8, to: 19.5, w: 0.45, h: 0.75, frame: false },
      gallery: { out: 0.8, style: 'brackets', color: 'e6e6e0' },
      lantern: { r: 1.35, h: 1.8, sill: 0.9, n: 10, color: '1f2226', roof: '1f2226', top: 'dome', rise: 1, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[2.8,2.764222222222222],[2.82,2.914222222222222],[2.94,2.914222222222222],[2.96,2.764222222222222]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[5.6,2.6584444444444446],[5.619999999999999,2.8084444444444445],[5.739999999999999,2.8084444444444445],[5.759999999999999,2.6584444444444446]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[8.4,2.5526666666666666],[8.42,2.7026666666666666],[8.540000000000001,2.7026666666666666],[8.56,2.5526666666666666]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[11.2,2.446888888888889],[11.219999999999999,2.596888888888889],[11.34,2.596888888888889],[11.36,2.446888888888889]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[14,2.341111111111111],[14.02,2.491111111111111],[14.14,2.491111111111111],[14.16,2.341111111111111]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[16.8,2.235333333333333],[16.82,2.385333333333333],[16.94,2.385333333333333],[16.96,2.235333333333333]]
    },
    {
      near: 1,
      t: 'turned',
      at: [0,0],
      n: 16,
      slot: 'trim',
      color: 'd9d9d3',
      layers: [[19.6,2.1295555555555556],[19.62,2.2795555555555556],[19.740000000000002,2.2795555555555556],[19.76,2.1295555555555556]]
    },
    { t: 'chimneys', at: [[-11.5,-3.4,11.2,0.9,0.9,15]], color: '9a4c3a' }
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
