// Gallerie dell'Accademia: Venice's main gallery of paintings, in a former charity school, church and convent: a white stone front with statues beside a tall brick church, and Palladio's arcaded wing on the courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gallerie_dell_accademia',
  title: 'Gallerie dell\'Accademia',
  anchor: [12.32812413,45.43102493],
  heading: -60.255,
  description: 'Venice\'s main gallery of paintings, in a former charity school, church and convent: a white stone front with statues beside a tall brick church, and Palladio\'s arcaded wing on the courtyard.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -45,
    z: -37.1,
    step: 6,
    nx: 19,
    h: [-0.7,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1,-1,-0.9,-0.8,-0.8,-2.2,-3.6,-0.5,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.5,-0.6,-0.8,-0.9,-0.9,-0.9,-0.8,-0.5,-0.9,-1.6,-2.7,-4.1,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.5,-0.8,-0.9,-1,-0.9,-0.8,-0.9,-1.3,-2.1,-3.2,-4.8,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.5,-0.8,-1.1,-1,-0.9,-0.8,-1,-1.5,-2.7,-4.2,-5.7,-0.2,-0.1,0,0,0,-0.1,-0.2,-0.3,-0.5,-0.7,-0.8,-0.7,-0.6,-0.7,-1.1,-2.1,-3.5,-5.1,-6.8,0,0.1,0.1,0.2,0.1,0.1,0,-0.1,-0.3,-0.4,-0.4,-0.3,-0.4,-0.7,-1.3,-2.5,-4,-5.5,-6.7,0.2,0.3,0.3,0.3,0.3,0.3,0.2,0,-0.1,-0.1,-0.1,-0.1,-0.2,-0.7,-1.3,-2.8,-4.5,-6,-7,0.3,0.4,0.5,0.5,0.5,0.4,0.3,0.1,0.1,0,0,0,0,-0.7,-2.1,-3.6,-5.2,-6.6,-7.3,0.5,0.6,0.6,0.6,0.6,0.5,0.4,0.2,0.1,0,0.1,0.1,-0.6,-1.6,-3.1,-4.6,-6,-7,-7.6,0.7,0.8,0.8,0.8,0.7,0.7,0.5,0.3,0.1,0,-0.1,-0.5,-1.3,-2.5,-3.9,-5.3,-6.8,-7.5,-7.9,0.8,0.9,0.9,0.9,0.9,0.8,0.6,0.4,0.2,0,-0.3,-0.8,-1.7,-2.9,-4.4,-5.9,-7.3,-8.1,-8,0.9,1,1,1,1,0.9,0.7,0.6,0.4,0.2,-0.2,-0.8,-1.5,-2.9,-4.6,-6.2,-7,-7.9,-7.9,1.1,1.1,1.1,1.1,1.1,1,0.8,0.7,0.6,0.4,0.3,-0.4,-1.2,-2.6,-4,-5.5,-6.4,-7.2,-7.7,1.1,1.1,1.2,1.2,1.1,1,0.9,0.8,0.8,0.7,0.6,0.3,-0.7,-1.7,-3.1,-4.5,-5.8,-6.7,-7.3]
  }
};

const design = {
  tone: { wall: 'b3937e', wall2: 'e6dfcf', trim: 'e6dfcf', roof: 'a0705c', base: 'a5897a', glass: '39434a', door: '4b392d' },
  mat: { wall: 'brick', wall2: 'stone_marble', trim: 'stone_marble', roof: 'tile_ceramic', base: 'brick' },
  masses: [
    {
      of: { rect: [-4.1,27.6,72.6,10.6,-0.5] },
      h: 16.8,
      floors: [6.2,5.8,4.6],
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      faces: {
        "2": {
          style: 'arched',
          bay: 4.25,
          w: 2.7,
          h: 0.76,
          sillAt: 0.04,
          lights: [3,3],
          surround: 'arch',
          trim: 'e6dfcf',
          glass: '39434a',
          rows: { "2": { style: 'classical', bay: 4.25, w: 1.2, h: 0.5, surround: 'flat', trim: 'e6dfcf' } }
        }
      },
      color: 'c9ac84',
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'gable', dir: -0.5, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [-32.8,-0.6,14.6,45.8,0.3] },
      h: 16.6,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      faces: {
        "1": {
          style: 'cottage',
          bay: 5.2,
          w: 1.3,
          h: 0.46,
          lights: [2,2],
          surround: 'flat',
          trim: 'e6dfcf',
          rows: {
            "0": { style: 'arched', bay: 5.4, w: 2.2, h: 0.56, sillAt: 0.1, surround: 'arch', trim: 'e6dfcf' },
            "1": null,
            "2": null
          }
        }
      },
      courses: false,
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [-15.8,-20.2,19.6,17.4,-0.3] },
      h: 12.6,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [14.8,-24.6,43,13.2,-0.5] },
      h: 13.6,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: -0.5, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [1.2,-7.8,10,20.4,0] },
      h: 12.2,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [17.4,0,31.4,11.4,0] },
      h: 12.8,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [16.8,12.4,8.2,20,0] },
      h: 14,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 90, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { rect: [31,-10.6,4.4,14.8,3] },
      h: 11.6,
      floors: 3,
      face: {
        style: 'cottage',
        bay: 5.2,
        w: 1.3,
        h: 0.46,
        lights: [2,2],
        surround: 'flat',
        trim: 'e6dfcf',
        rows: { "0": { style: 'cottage', bay: 5.2, w: 1.2, h: 0.42, surround: 'flat', trim: 'e6dfcf' } }
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 93, pitch: 24, over: 0.4, maxGable: 40, color: 'a0705c' }
    },
    {
      of: { ring: [[32.2,32.3],[42.2,32.1],[48.8,31.2],[50.7,28.6],[53.1,-10.8],[33.9,-11.6],[31.6,22]] },
      h: 17.2,
      floors: [8.4,8.8],
      face: {
        style: 'arched',
        bay: 7,
        w: 2.6,
        h: 0.52,
        sillAt: 0.24,
        lights: [3,3],
        surround: 'arch',
        trim: 'e6dfcf',
        rows: { "0": null }
      },
      faces: { "4": 'blank' },
      base: { h: 1.2 },
      cornice: 'corbel',
      corniceColor: 'a5846f',
      roof: { type: 'gable', dir: 93.5, pitch: 27, over: 0.4, maxGable: 40, color: 'a0705c', gables: [4] }
    },
    {
      of: { rect: [38.2,-24.2,3.6,15.4,3] },
      h: 14.2,
      floors: [8.2,6],
      slot: 'wall2',
      face: 'blank',
      base: { h: 1.2 },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'relief', mass: 9, edge: 1, x: 1.1000000000000005, y: 1.2, w: 0.75, h: 6.8, d: 0.45, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 2.7, y: 1.2, w: 0.75, h: 6.8, d: 0.45, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 5.300000000000001, y: 1.2, w: 0.75, h: 6.8, d: 0.45, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 10.1, y: 1.2, w: 0.75, h: 6.8, d: 0.45, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 12.7, y: 1.2, w: 0.75, h: 6.8, d: 0.45, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 14.3, y: 1.2, w: 0.75, h: 6.8, d: 0.45, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 1.1000000000000005, y: 8.8, w: 0.65, h: 4.8, d: 0.4, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 2.7, y: 8.8, w: 0.65, h: 4.8, d: 0.4, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 5.300000000000001, y: 8.8, w: 0.65, h: 4.8, d: 0.4, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 10.1, y: 8.8, w: 0.65, h: 4.8, d: 0.4, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 12.7, y: 8.8, w: 0.65, h: 4.8, d: 0.4, near: 1 },
    { t: 'relief', mass: 9, edge: 1, x: 14.3, y: 8.8, w: 0.65, h: 4.8, d: 0.4, near: 1 },
    { t: 'relief', mass: 9, edge: 1, y: 8, w: 15.2, h: 0.7, d: 0.7 },
    { t: 'gable', mass: 9, edge: 1, w: 9, h: 0.4, rise: 2.4, out: 0.5 },
    { t: 'door', mass: 9, edge: 1, w: 2.4, h: 5.4, head: 'round', steps: 3, surround: 'arch' },
    { t: 'window', mass: 9, edge: 1, x: 4, y: 2.4, w: 1.3, h: 3.4, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 9, edge: 1, x: 11.4, y: 2.4, w: 1.3, h: 3.4, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 9, edge: 1, x: 4, y: 9.4, w: 1.4, h: 3.4, head: 'flat', lights: [2,3] },
    { t: 'window', mass: 9, edge: 1, x: 7.7, y: 9.4, w: 1.4, h: 3.4, head: 'round', lights: [2,3] },
    { t: 'window', mass: 9, edge: 1, x: 11.4, y: 9.4, w: 1.4, h: 3.4, head: 'flat', lights: [2,3] },
    { t: 'statue', at: [39.8,-24.1], y: 17, h: 2.6, pedestal: [1.4,0.6], color: 'e6dfcf' },
    { t: 'statue', at: [40.03,-30.700000000000003], y: 14.6, h: 1.9, pedestal: [0.8,0.5], color: 'e6dfcf', near: 1 },
    { t: 'statue', at: [39.370000000000005,-17.5], y: 14.6, h: 1.9, pedestal: [0.8,0.5], color: 'e6dfcf', near: 1 },
    { t: 'door', mass: 8, edge: 4, w: 3, h: 5.6, head: 'round', surround: 'arch' },
    { t: 'rose', mass: 8, edge: 4, y: 15.4, r: 1.7, petals: 8, color: 'e6dfcf' },
    { t: 'window', mass: 8, edge: 4, x: 3.5999999999999996, y: 7.4, w: 1.5, h: 5, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 8, edge: 4, x: 15.6, y: 7.4, w: 1.5, h: 5, head: 'pointed', lights: [2,3] },
    {
      t: 'relief',
      mass: 8,
      edge: 4,
      x: 0.40000000000000036,
      y: 0,
      w: 0.8,
      h: 17,
      d: 0.3,
      slot: 'wall',
      color: 'b3937e',
      near: 1
    },
    {
      t: 'relief',
      mass: 8,
      edge: 4,
      x: 6.3999999999999995,
      y: 0,
      w: 0.8,
      h: 17,
      d: 0.3,
      slot: 'wall',
      color: 'b3937e',
      near: 1
    },
    { t: 'relief', mass: 8, edge: 4, x: 12.8, y: 0, w: 0.8, h: 17, d: 0.3, slot: 'wall', color: 'b3937e', near: 1 },
    {
      t: 'relief',
      mass: 8,
      edge: 4,
      x: 18.799999999999997,
      y: 0,
      w: 0.8,
      h: 17,
      d: 0.3,
      slot: 'wall',
      color: 'b3937e',
      near: 1
    },
    { t: 'finial', at: [34.32,17.8,-11], h: 2, kind: 'spire', color: 'e6dfcf', near: 2 },
    { t: 'finial', at: [43.5,22.4,-11], h: 2, kind: 'spire', color: 'e6dfcf', near: 2 },
    { t: 'finial', at: [52.68,17.8,-11], h: 2, kind: 'spire', color: 'e6dfcf', near: 2 },
    { t: 'buttresses', mass: 8, edges: [3], bay: 7, w: 0.8, d: 0.35, h: 16, near: 1 },
    { t: 'window', mass: 8, edge: 0, y: 9, w: 2, h: 5.4, head: 'pointed', lights: [2,3] },
    { t: 'column', at: [-25.2,22.2768], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [-25.2,22.2768], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    { t: 'column', at: [-20.95,22.23855], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [-20.95,22.23855], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    { t: 'column', at: [-16.7,22.200300000000002], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [-16.7,22.200300000000002], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    { t: 'column', at: [-12.45,22.16205], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [-12.45,22.16205], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    { t: 'column', at: [-8.2,22.1238], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [-8.2,22.1238], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    {
      t: 'column',
      at: [-3.9499999999999993,22.08555],
      y: 0.1,
      h: 5.6,
      r: 0.42,
      order: 'doric',
      color: 'b98f76',
      near: 2
    },
    {
      t: 'column',
      at: [-3.9499999999999993,22.08555],
      y: 6.5,
      h: 5.1,
      r: 0.38,
      order: 'ionic',
      color: 'c3a57f',
      near: 2
    },
    { t: 'column', at: [0.3000000000000007,22.0473], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [0.3000000000000007,22.0473], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    {
      t: 'column',
      at: [4.550000000000001,22.009050000000002],
      y: 0.1,
      h: 5.6,
      r: 0.42,
      order: 'doric',
      color: 'b98f76',
      near: 2
    },
    {
      t: 'column',
      at: [4.550000000000001,22.009050000000002],
      y: 6.5,
      h: 5.1,
      r: 0.38,
      order: 'ionic',
      color: 'c3a57f',
      near: 2
    },
    { t: 'column', at: [8.8,21.9708], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [8.8,21.9708], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    { t: 'column', at: [13.05,21.93255], y: 0.1, h: 5.6, r: 0.42, order: 'doric', color: 'b98f76', near: 2 },
    { t: 'column', at: [13.05,21.93255], y: 6.5, h: 5.1, r: 0.38, order: 'ionic', color: 'c3a57f', near: 2 },
    { t: 'bands', mass: 0, ys: [5.7,11.6], h: 0.55, out: 0.5, slot: 'wall', color: 'b08672' },
    { t: 'chimneys', color: 'b3937e', at: [[-32,-12,22.4,1.3,1.3],[-8,-20,17.6,1.2,1.2],[20,-24.6,18.6,1.2,1.2]] }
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
