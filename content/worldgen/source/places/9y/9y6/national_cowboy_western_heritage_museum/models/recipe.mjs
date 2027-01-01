// National Cowboy & Western Heritage Museum: Sandstone museum with a long entrance roof of white peaked fabric, a flagpole and a bronze rider on a stone ring.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_cowboy_western_heritage_museum',
  title: 'National Cowboy & Western Heritage Museum',
  anchor: [-97.48320434,35.53543645],
  heading: -1.023,
  description: 'Sandstone museum with a long entrance roof of white peaked fabric, a flagpole and a bronze rider on a stone ring.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-104.16,60.05],[-48.27,60.08],[-48.49,18.27],[-35.85,18.01],[-35.55,28.47],[-11.24,28.17],[-10.63,-19.93],[36.49,-18.61],[37.28,32.2],[96.29,34.95],[103.21,14.91],[104.56,-6.21],[90.84,-41.45],[88.46,-57.53],[51.04,-57.72],[50.83,-45.81],[-52.43,-47.17],[-52.47,-58.11],[-90.84,-59.52],[-91.77,-35.23],[-94.69,-35.05],[-94.65,-9.77],[-97.81,-9.59],[-98.25,14.95],[-101.41,14.89],[-100.6,38],[-104.5,38.41]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9b08a', wall2: 'b5906a', trim: 'e8dcc4', base: 'a07c5a', roof: 'a89c88', glass: '2a3844', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 8, w: 2.2, h: 0.4, rows: { "1": 'blank' } },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-52,-52],[-99,-52],[-99,30],[-52,30]] },
      h: 13,
      y: 0.02,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'hip', pitch: 12 }
    },
    {
      of: { ring: [[92,-48],[50,-48],[50,24],[92,24]] },
      h: 14,
      y: 0.02,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'hip', pitch: 12 }
    },
    {
      of: { ring: [[40,-44],[-40,-44],[-40,-24],[40,-24]] },
      h: 13,
      y: 0.02,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'hip', pitch: 14 }
    },
    {
      of: { ring: [[47,-49],[-44,-49],[-44,-45.6],[47,-45.6]] },
      h: 9.4,
      floors: 1,
      y: 0.02,
      face: { style: 'curtain', bay: 3.2 },
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f4f2ea',
      faces: [
        [[-44,9.6,-46],[-37.5,16,-46],[-37.5,19,-63],[-44,11,-61]],
        [[-37.5,16,-46],[-31,9.6,-46],[-31,11,-61],[-37.5,19,-63]],
        [[-31,9.6,-46],[-24.5,16,-46],[-24.5,19,-63],[-31,11,-61]],
        [[-24.5,16,-46],[-18,9.6,-46],[-18,11,-61],[-24.5,19,-63]],
        [[-18,9.6,-46],[-11.5,16,-46],[-11.5,19,-63],[-18,11,-61]],
        [[-11.5,16,-46],[-5,9.6,-46],[-5,11,-61],[-11.5,19,-63]],
        [[-5,9.6,-46],[1.5,16,-46],[1.5,19,-63],[-5,11,-61]],
        [[1.5,16,-46],[8,9.6,-46],[8,11,-61],[1.5,19,-63]],
        [[8,9.6,-46],[14.5,16,-46],[14.5,19,-63],[8,11,-61]],
        [[14.5,16,-46],[21,9.6,-46],[21,11,-61],[14.5,19,-63]],
        [[21,9.6,-46],[27.5,16,-46],[27.5,19,-63],[21,11,-61]],
        [[27.5,16,-46],[34,9.6,-46],[34,11,-61],[27.5,19,-63]],
        [[34,9.6,-46],[40.5,16,-46],[40.5,19,-63],[34,11,-61]],
        [[40.5,16,-46],[47,9.6,-46],[47,11,-61],[40.5,19,-63]]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: 'e8e8e4',
      lines: [
        [[-44,0,-60.6],[-44,11,-60.6],0.22],
        [[-37.5,9,-55],[-37.5,20.5,-57],0.12],
        [[-31,0,-60.6],[-31,11,-60.6],0.22],
        [[-24.5,9,-55],[-24.5,20.5,-57],0.12],
        [[-18,0,-60.6],[-18,11,-60.6],0.22],
        [[-11.5,9,-55],[-11.5,20.5,-57],0.12],
        [[-5,0,-60.6],[-5,11,-60.6],0.22],
        [[1.5,9,-55],[1.5,20.5,-57],0.12],
        [[8,0,-60.6],[8,11,-60.6],0.22],
        [[14.5,9,-55],[14.5,20.5,-57],0.12],
        [[21,0,-60.6],[21,11,-60.6],0.22],
        [[27.5,9,-55],[27.5,20.5,-57],0.12],
        [[34,0,-60.6],[34,11,-60.6],0.22],
        [[40.5,9,-55],[40.5,20.5,-57],0.12],
        [[47,0,-60.6],[47,11,-60.6],0.22]
      ]
    },
    {
      t: 'turned',
      at: [18,-74],
      slot: 'base',
      color: '96704e',
      n: 20,
      layers: [[0,5],[1.1,5],[1.15,4.2],[1.6,1.6],[2.8,1.3]]
    },
    { t: 'statue', at: [18,-74], y: 2.8, h: 4.6, pedestal: [1,0], color: '5a4634' },
    { t: 'flag', at: [-20,-72], y: 0, h: 17, color: 'b22234' }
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
