// Hongyanhe Nuclear Power Plant: Hongyanhe Nuclear Power Plant on the Bohai coast: six pressurized water reactors in three pairs, each a round concrete containment with a shallow dome beside its long turbine hall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hongyanhe_nuclear_power_plant',
  title: 'Hongyanhe Nuclear Power Plant',
  anchor: [121.4783908,39.7965995],
  heading: 0,
  description: 'Hongyanhe Nuclear Power Plant on the Bohai coast: six pressurized water reactors in three pairs, each a round concrete containment with a shallow dome beside its long turbine hall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -444.3,
    z: -178.8,
    step: 39,
    nx: 25,
    h: [7.9,7.6,8.5,9.9,8.6,8.6,7.6,7,8.3,6.7,4.4,3.5,5.3,6.2,5.7,5.7,5.7,5.4,5.8,6.7,7.6,7.6,7.7,8.4,8.6,6.6,6.9,8.6,8,8.3,8.5,8,7.4,5.8,4,3.3,2.6,3.1,4.8,6.4,6.6,6.4,4.8,5.1,7.6,7.6,7,7.6,8.6,9,4.8,6.9,7.6,7.6,7.7,8.6,8.6,8.3,6.7,4,2.6,1.6,3.1,4.8,6.5,6.3,6.6,5.8,6.1,7.6,6.8,6.6,7.7,8.6,8,4.9,6.8,7.3,7.3,6.3,7.3,7.5,7.3,6.6,4.5,0.1,0.2,2.8,6.6,7.6,5.7,4.4,5.3,4.3,5,6.4,6.8,7.3,8.2,8.6,6.6,6,5.7,5.7,4.6,5.7,6.6,6.6,7.5,3.5,0.4,-0.4,3.1,5.9,6.6,5.7,3.4,1.8,0.7,2.7,7,7.2,5.7,4.7,7.1,5.4,5.9,5.7,5,4.6,4.6,5.7,5.7,6,3.2,0.4,-1.3,0.2,1.5,1.4,2.3,3.4,1.7,1.5,2.7,5.7,5.6,2.9,3.3,6,0.1,2.5,3,3.2,3.5,4.3,5.2,5.2,4.6,2.7,0,-2,-2.7,-1.5,-1.3,-1.6,-0.5,1.3,1.3,2.3,3,2.7,2.7,5.9,8.3,-3.3,-1,-0.4,0.7,2.9,2.7,5.2,3.6,2.8,0.1,-0.4,0.5,-2,-2.2,-1.4,-2.8,-3.1,-0.8,0.6,-0.5,-1.2,-0.4,1.8,7.4,10,-5.3,-2.9,-2,-1.2,0.3,1.5,3.3,2.5,0.7,0.6,0.8,0.7,-0.9,-2.5,-3.8,-4.9,-4.9,-1.7,1.5,-0.6,-2.7,0,4.2,5.7,8.2,-4.4,-4.7,-5.3,-5,-1.9,1.5,1.7,-0.9,0.3,-0.2,-0.7,-1.5,-4.1,-4.6,-6.3,-6.4,-5.2,-0.8,0.4,-0.5,-0.4,1.2,3.6,6.5,9.3]
  }
};

const design = {
  tone: { wall: 'dfe1df', wall2: 'b9b8b2', trim: '5f86a8', roof: '9aa3a8', base: '9a9c9a', glass: '4a6070' },
  mat: { wall: 'metal_painted', wall2: 'concrete_plain', roof: 'metal_painted', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-440.02,-172],[-377.08,-172],[-377.08,-57.32],[-440.02,-57.32]] },
      h: 36,
      floors: 4,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 90 }
    },
    {
      of: { ring: [[-350.45,-172.56],[-287.8,-172.81],[-287.34,-57.99],[-350,-57.74]] },
      h: 36,
      floors: 4,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 90 }
    },
    {
      of: { ring: [[-32.97,-174.5],[-32.28,-58.89],[-96.02,-58.51],[-96.71,-174.13]] },
      h: 36,
      floors: 4,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 90 }
    },
    {
      of: { ring: [[57.74,-173.78],[58.43,-58.16],[-5.3,-57.77],[-6,-173.4]] },
      h: 36,
      floors: 4,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 90 }
    },
    {
      of: { ring: [[322.48,-48.56],[385.73,-49],[386.54,66.16],[323.28,66.6]] },
      h: 36,
      floors: 4,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 90 }
    },
    {
      of: { ring: [[412.14,-47.66],[475.4,-48.1],[476.21,67.06],[412.95,67.5]] },
      h: 36,
      floors: 4,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.55 },
      base: { h: 4, out: 0.12, color: '9a9c9a' },
      cornice: 'band',
      roof: { type: 'gable', pitch: 4, dir: 90, over: 0.3, maxGable: 90 }
    },
    {
      of: { rect: [-401.54,-42.235,46,30.17,0] },
      h: 24,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-401.54,13.85,22,22,0] },
      h: 30,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-315.77,-41.21,46,33.06,0] },
      h: 24,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-315.77,16.32,22,22,0] },
      h: 30,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-61.74,-42.64,46,31.74,0] },
      h: 24,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-61.74,14.23,22,22,0] },
      h: 30,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [26,-42.28,46,30.980000000000004,0] },
      h: 24,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [26,14.21,22,22,0] },
      h: 30,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [362.28,82.07499999999999,46,30.950000000000003,0] },
      h: 24,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [362.28,138.55,22,22,0] },
      h: 30,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [445.32,83.44,46,31.879999999999995,0] },
      h: 24,
      floors: 4,
      slot: 'wall2',
      face: { style: 'modern', bay: 8, w: 1.4, h: 0.22 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [445.32,140.38,22,22,0] },
      h: 30,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-358.655,-2.914999999999999,44,46,0] },
      h: 19,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 7, w: 1.4, h: 0.25 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-17.87,-3.7799999999999994,44,46,0] },
      h: 19,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 7, w: 1.4, h: 0.25 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [403.79999999999995,121.465,44,46,0] },
      h: 19,
      floors: 3,
      near: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 7, w: 1.4, h: 0.25 },
      base: false,
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-401.54,-10.15],
      layers: [[0,19.5],[44,19.5],[52.06,14.235],[57,0.4]],
      color: 'b9b8b2',
      n: 9,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [-401.54,-10.15],
      layers: [[0,19.5],[41,19.5],[41,20.4],[44,20.4],[44,19.1],[47.9,18.135],[52.06,14.235],[55.44,8.19],[57,0.4]],
      color: 'b9b8b2',
      n: 18,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-381.92,1,-10.15],[-381.92,41,-10.15],0.32],
        [[-391.73,1,6.841418422250685],[-391.73,41,6.841418422250685],0.32],
        [[-411.35,1,6.841418422250689],[-411.35,41,6.841418422250689],0.32],
        [[-421.16,1,-10.149999999999999],[-421.16,41,-10.149999999999999],0.32],
        [[-411.35,1,-27.141418422250688],[-411.35,41,-27.141418422250688],0.32],
        [[-391.73,1,-27.141418422250688],[-391.73,41,-27.141418422250688],0.32]
      ],
      color: 'a5a49e',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-401.54,-10.15],
      layers: [[22,19.66],[22.7,19.66]],
      color: 'a5a49e',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-315.77,-7.68],
      layers: [[0,19.5],[44,19.5],[52.06,14.235],[57,0.4]],
      color: 'b9b8b2',
      n: 9,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [-315.77,-7.68],
      layers: [[0,19.5],[41,19.5],[41,20.4],[44,20.4],[44,19.1],[47.9,18.135],[52.06,14.235],[55.44,8.19],[57,0.4]],
      color: 'b9b8b2',
      n: 18,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-296.15,1,-7.68],[-296.15,41,-7.68],0.32],
        [[-305.96,1,9.311418422250686],[-305.96,41,9.311418422250686],0.32],
        [[-325.58,1,9.31141842225069],[-325.58,41,9.31141842225069],0.32],
        [[-335.39,1,-7.679999999999997],[-335.39,41,-7.679999999999997],0.32],
        [[-325.58,1,-24.671418422250685],[-325.58,41,-24.671418422250685],0.32],
        [[-305.96,1,-24.671418422250685],[-305.96,41,-24.671418422250685],0.32]
      ],
      color: 'a5a49e',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-315.77,-7.68],
      layers: [[22,19.66],[22.7,19.66]],
      color: 'a5a49e',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-61.74,-9.77],
      layers: [[0,19.5],[44,19.5],[52.06,14.235],[57,0.4]],
      color: 'b9b8b2',
      n: 9,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [-61.74,-9.77],
      layers: [[0,19.5],[41,19.5],[41,20.4],[44,20.4],[44,19.1],[47.9,18.135],[52.06,14.235],[55.44,8.19],[57,0.4]],
      color: 'b9b8b2',
      n: 18,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-42.120000000000005,1,-9.77],[-42.120000000000005,41,-9.77],0.32],
        [[-51.93,1,7.221418422250686],[-51.93,41,7.221418422250686],0.32],
        [[-71.55,1,7.221418422250689],[-71.55,41,7.221418422250689],0.32],
        [[-81.36,1,-9.769999999999998],[-81.36,41,-9.769999999999998],0.32],
        [[-71.55000000000001,1,-26.761418422250685],[-71.55000000000001,41,-26.761418422250685],0.32],
        [[-51.93,1,-26.761418422250685],[-51.93,41,-26.761418422250685],0.32]
      ],
      color: 'a5a49e',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-61.74,-9.77],
      layers: [[22,19.66],[22.7,19.66]],
      color: 'a5a49e',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [26,-9.79],
      layers: [[0,19.5],[44,19.5],[52.06,14.235],[57,0.4]],
      color: 'b9b8b2',
      n: 9,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [26,-9.79],
      layers: [[0,19.5],[41,19.5],[41,20.4],[44,20.4],[44,19.1],[47.9,18.135],[52.06,14.235],[55.44,8.19],[57,0.4]],
      color: 'b9b8b2',
      n: 18,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[45.620000000000005,1,-9.79],[45.620000000000005,41,-9.79],0.32],
        [[35.81,1,7.201418422250686],[35.81,41,7.201418422250686],0.32],
        [[16.190000000000005,1,7.20141842225069],[16.190000000000005,41,7.20141842225069],0.32],
        [[6.379999999999999,1,-9.789999999999997],[6.379999999999999,41,-9.789999999999997],0.32],
        [[16.18999999999999,1,-26.781418422250685],[16.18999999999999,41,-26.781418422250685],0.32],
        [[35.81,1,-26.781418422250685],[35.81,41,-26.781418422250685],0.32]
      ],
      color: 'a5a49e',
      slot: 'wall2',
      near: 2
    },
    { t: 'turned', at: [26,-9.79], layers: [[22,19.66],[22.7,19.66]], color: 'a5a49e', n: 40, slot: 'wall2', near: 2 },
    {
      t: 'turned',
      at: [362.28,114.55],
      layers: [[0,19.5],[44,19.5],[52.06,14.235],[57,0.4]],
      color: 'b9b8b2',
      n: 9,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [362.28,114.55],
      layers: [[0,19.5],[41,19.5],[41,20.4],[44,20.4],[44,19.1],[47.9,18.135],[52.06,14.235],[55.44,8.19],[57,0.4]],
      color: 'b9b8b2',
      n: 18,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[381.9,1,114.55],[381.9,41,114.55],0.32],
        [[372.09,1,131.54141842225067],[372.09,41,131.54141842225067],0.32],
        [[352.46999999999997,1,131.54141842225067],[352.46999999999997,41,131.54141842225067],0.32],
        [[342.65999999999997,1,114.55],[342.65999999999997,41,114.55],0.32],
        [[352.46999999999997,1,97.55858157774931],[352.46999999999997,41,97.55858157774931],0.32],
        [[372.09,1,97.55858157774931],[372.09,41,97.55858157774931],0.32]
      ],
      color: 'a5a49e',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [362.28,114.55],
      layers: [[22,19.66],[22.7,19.66]],
      color: 'a5a49e',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [445.32,116.38],
      layers: [[0,19.5],[44,19.5],[52.06,14.235],[57,0.4]],
      color: 'b9b8b2',
      n: 9,
      slot: 'wall2',
      far: 0
    },
    {
      t: 'turned',
      at: [445.32,116.38],
      layers: [[0,19.5],[41,19.5],[41,20.4],[44,20.4],[44,19.1],[47.9,18.135],[52.06,14.235],[55.44,8.19],[57,0.4]],
      color: 'b9b8b2',
      n: 18,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[464.94,1,116.38],[464.94,41,116.38],0.32],
        [[455.13,1,133.37141842225068],[455.13,41,133.37141842225068],0.32],
        [[435.51,1,133.37141842225068],[435.51,41,133.37141842225068],0.32],
        [[425.7,1,116.38],[425.7,41,116.38],0.32],
        [[435.51,1,99.3885815777493],[435.51,41,99.3885815777493],0.32],
        [[455.13,1,99.3885815777493],[455.13,41,99.3885815777493],0.32]
      ],
      color: 'a5a49e',
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [445.32,116.38],
      layers: [[22,19.66],[22.7,19.66]],
      color: 'a5a49e',
      n: 40,
      slot: 'wall2',
      near: 2
    },
    {
      t: 'turned',
      at: [-346.655,-14.915],
      layers: [[0,2.125],[27.200000000000003,1.7],[68,1.53]],
      color: 'd8d8d4',
      n: 12,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [-346.655,-14.915],
      layers: [[65.6,1.65],[67.4,1.65]],
      color: 'b8463a',
      n: 16,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [-5.870000000000001,-15.78],
      layers: [[0,2.125],[27.200000000000003,1.7],[68,1.53]],
      color: 'd8d8d4',
      n: 12,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [-5.870000000000001,-15.78],
      layers: [[65.6,1.65],[67.4,1.65]],
      color: 'b8463a',
      n: 16,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [415.79999999999995,109.465],
      layers: [[0,2.125],[27.200000000000003,1.7],[68,1.53]],
      color: 'd8d8d4',
      n: 12,
      slot: 'wall2',
      near: 1
    },
    {
      t: 'turned',
      at: [415.79999999999995,109.465],
      layers: [[65.6,1.65],[67.4,1.65]],
      color: 'b8463a',
      n: 16,
      slot: 'wall2',
      near: 1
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
