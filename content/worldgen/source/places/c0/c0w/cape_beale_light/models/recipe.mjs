// Cape Beale Light: Cape Beale light on the west coast of Vancouver Island: a short red steel pyramid tower clad with white daymark boards under a red lantern, among white keepers’ houses and sheds with red roofs above the rocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_beale_light',
  title: 'Cape Beale Light',
  anchor: [-125.216,48.7864],
  heading: -16,
  description: 'Cape Beale light on the west coast of Vancouver Island: a short red steel pyramid tower clad with white daymark boards under a red lantern, among white keepers’ houses and sheds with red roofs above the rocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38.1,
    z: -65.6,
    step: 6,
    nx: 20,
    h: [-19.8,-18.4,-16.5,-14.7,-12.4,-10.1,-7.9,-6,-4.5,-3.4,-1.9,0,1.7,2.5,3.4,2.5,1.6,0.7,-0.2,-1.2,-18,-16.4,-14.5,-12.6,-10.5,-8.4,-6.6,-4.6,-3.2,-2,-0.6,1.1,2.3,2.9,3.1,2.2,1.3,0.4,-0.5,-1.4,-16.1,-14.4,-12.5,-10.7,-8.9,-7,-5.3,-3.7,-2.4,-1.2,0.3,1.9,2.7,3.2,2.9,2,0.9,-0.2,-1.1,-1.8,-14.4,-12.4,-10.4,-9.1,-7.7,-6,-4.3,-2.8,-1.6,-0.3,1,2.3,2.8,3.3,2.5,1.5,0.4,-0.9,-1.7,-2.2,-12.9,-11.1,-9.2,-8.1,-6.8,-5.1,-3.3,-2.1,-1.1,0.1,1.4,2.5,3,3.2,1.9,0.8,-0.3,-1.4,-2.1,-2.5,-11.6,-9.9,-8.5,-7.6,-6.4,-4.5,-2.6,-1.7,-0.8,0.5,1.8,2.8,3.5,3.1,1.5,0.1,-0.8,-1.7,-2.5,-3.1,-11,-9.6,-8.3,-7.2,-5.8,-3.9,-2.3,-1.4,-0.4,1.1,2.4,3.3,4.1,3,1.1,-0.2,-1.1,-2,-2.9,-3.9,-10.6,-9.5,-8.2,-7,-5.5,-3.7,-2.2,-1.1,0.1,1.8,3.2,3.8,4.4,2.7,0.8,-0.4,-1.3,-2.2,-3.1,-4.3,-10.9,-9.6,-8.2,-6.7,-5.2,-3.6,-2,-0.6,1,2.7,3.8,4.1,4,2.5,0.9,-0.4,-1.6,-2.5,-3.4,-4.7,-11.2,-9.7,-8.2,-6.7,-5.2,-3.6,-1.6,0.2,2,3.7,4.4,4.7,3.9,2.3,0.8,-0.6,-1.8,-2.8,-3.7,-5.1,-11.7,-10,-8.3,-6.7,-5.2,-3.4,-1.2,0.7,2.5,4.3,4.8,5.2,3.7,1.9,0.4,-1,-2.1,-3,-4.1,-5.5,-12.2,-10.2,-8.4,-6.8,-5.3,-3.2,-0.8,1.1,2.6,3.9,4.5,4.7,3,1.3,0,-1.4,-2.4,-3.3,-4.5,-5.9,-12.5,-10.4,-8.4,-6.9,-5.4,-3.3,-1,0.7,2.4,3.5,4.2,3.8,2,0.4,-0.8,-2,-2.9,-3.6,-4.9,-6.3,-12.7,-10.4,-8.6,-7.2,-5.6,-3.6,-1.4,0.2,1.9,2.5,3.1,2.3,0.8,-0.5,-1.6,-2.8,-3.9,-4.9,-5.8,-6.9,-13,-10.4,-8.8,-7.7,-6.3,-4.6,-2.8,-1,0.6,1.3,1.7,0.6,-0.6,-1.6,-2.5,-3.8,-5,-6,-6.7,-7.7,-13.5,-11.2,-10,-8.8,-7.4,-5.9,-4.5,-2.9,-1.7,-1,-0.7,-1.4,-2.1,-2.6,-3.4,-4.9,-6.3,-7.1,-7.8,-8.7]
  }
};

const design = {
  tone: { wall: 'efeee8', trim: 'f0eee8', roof: 'bb2430', base: 'b9b4a8', glass: '39444b', door: '5a2a24' },
  mat: { wall: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [18.52,-0.72,11,8,36] },
      h: 4.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b02a30' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b02a30',
      roof: { type: 'gable', pitch: 34, dir: 36, over: 0.3, color: 'bb2430', maxGable: 20 }
    },
    {
      of: { rect: [-28.01,-2.83,9.5,7.2,-24] },
      h: 4.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b02a30' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b02a30',
      roof: { type: 'gable', pitch: 34, dir: -24, over: 0.3, color: 'bb2430', maxGable: 20 }
    },
    {
      of: { rect: [45.86,14.19,7.5,6,10] },
      h: 3,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b02a30' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b02a30',
      roof: { type: 'gable', pitch: 34, dir: 10, over: 0.3, color: 'bb2430', maxGable: 20 }
    },
    {
      of: { rect: [60.74,-23.16,11,8.5,-30] },
      h: 4.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b02a30' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b02a30',
      roof: { type: 'gable', pitch: 34, dir: -30, over: 0.3, color: 'bb2430', maxGable: 20 }
    },
    {
      of: { rect: [51.84,-53.8,12,10,-30] },
      h: 4.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b02a30' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b02a30',
      roof: { type: 'gable', pitch: 34, dir: -30, over: 0.3, color: 'bb2430', maxGable: 20 }
    },
    {
      of: { rect: [9.34,-3.56,5.5,4,36] },
      h: 2.6,
      color: 'efeee8',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'b02a30' },
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'b02a30',
      roof: { type: 'gable', pitch: 34, dir: 36, over: 0.3, color: 'bb2430', maxGable: 20 },
      near: 1
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [34.47,6.76],
      n: 4,
      deg: 0,
      h: 8,
      r: 2.6,
      top: 1.5,
      legs: 4,
      stages: 3,
      color: 'b02a30',
      tube: false,
      gallery: { out: 0.7, style: 'plain', color: 'b02a30' },
      iron: 'b02a30',
      lantern: { r: 1.25, h: 1.7, color: 'b02a30', sillColor: 'f0eee8', roof: 'b02a30', top: 'cone', vane: true }
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f4f2ec',
      faces: [
        [[32.08,1.5,9.22],[36.86,1.5,9.22],[36.75,2.32,9.11],[32.19,2.32,9.11]],
        [[36.93,1.5,9.15],[36.93,1.5,4.37],[36.82,2.32,4.48],[36.82,2.32,9.04]],
        [[32.01,1.5,4.37],[32.01,1.5,9.15],[32.12,2.32,9.04],[32.12,2.32,4.48]],
        [[32.21,2.45,9.09],[36.73,2.45,9.09],[36.62,3.27,8.98],[32.32,3.27,8.98]],
        [[36.8,2.45,9.02],[36.8,2.45,4.5],[36.69,3.27,4.61],[36.69,3.27,8.91]],
        [[32.14,2.45,4.5],[32.14,2.45,9.02],[32.25,3.27,8.91],[32.25,3.27,4.61]],
        [[32.33,3.4,8.96],[36.61,3.4,8.96],[36.5,4.22,8.85],[32.44,4.22,8.85]],
        [[36.67,3.4,8.9],[36.67,3.4,4.62],[36.56,4.22,4.73],[36.56,4.22,8.79]],
        [[32.27,3.4,4.62],[32.27,3.4,8.9],[32.38,4.22,8.79],[32.38,4.22,4.73]],
        [[32.46,4.35,8.83],[36.48,4.35,8.83],[36.37,5.17,8.72],[32.57,5.17,8.72]],
        [[36.54,4.35,8.77],[36.54,4.35,4.75],[36.43,5.17,4.86],[36.43,5.17,8.66]],
        [[32.4,4.35,4.75],[32.4,4.35,8.77],[32.51,5.17,8.66],[32.51,5.17,4.86]],
        [[32.59,5.3,8.7],[36.35,5.3,8.7],[36.24,6.12,8.59],[32.7,6.12,8.59]],
        [[36.41,5.3,8.64],[36.41,5.3,4.88],[36.3,6.12,4.99],[36.3,6.12,8.53]],
        [[32.53,5.3,4.88],[32.53,5.3,8.64],[32.64,6.12,8.53],[32.64,6.12,4.99]],
        [[32.71,6.25,8.57],[36.23,6.25,8.57],[36.12,7.07,8.46],[32.82,7.07,8.46]],
        [[36.28,6.25,8.52],[36.28,6.25,5],[36.17,7.07,5.11],[36.17,7.07,8.41]],
        [[32.66,6.25,5],[32.66,6.25,8.52],[32.77,7.07,8.41],[32.77,7.07,5.11]]
      ]
    },
    {
      t: 'boxes',
      slot: 'base',
      at: [[31.97,-1.2,4.26,1,1.7,1,0],[36.97,-1.2,4.26,1,1.7,1,0],[31.97,-1.2,9.26,1,1.7,1,0],[36.97,-1.2,9.26,1,1.7,1,0]]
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
