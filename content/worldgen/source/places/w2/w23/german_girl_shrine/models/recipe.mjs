// German Girl Shrine: The small yellow hut shrine on Pulau Ubin with a corrugated roof, an open porch on timber posts and a tiered yellow paper burner shaped like a pagoda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'german_girl_shrine',
  title: 'German Girl Shrine',
  anchor: [103.94930228,1.40923858],
  heading: 50.19442891,
  description: 'The small yellow hut shrine on Pulau Ubin with a corrugated roof, an open porch on timber posts and a tiered yellow paper burner shaped like a pagoda.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e6cf1c', wall2: 'e6cf1c', trim: 'f0e36a', roof: 'c7c48a', base: 'a8a39a', door: '4a3018', glass: '39362c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-0.8,6.8,5.4,0] },
      h: 2.8,
      floors: 1,
      face: { style: 'modern', bay: 2.2, w: 1.5, h: 0.42, sillAt: 0.42, frame: 'f2efe0', lights: [3,1] },
      base: { h: 0.2, out: 0.15 },
      roof: { type: 'gable', pitch: 17, over: 0.5, dir: 0, gableColor: 'e6cf1c' }
    }
  ],
  parts: [
    { t: 'door', u: 0.45, w: 1.6, h: 2.3, color: '2a1c10' },
    {
      t: 'sheet',
      color: 'c9c690',
      faces: [
        [[-4.4,2.6,4.4],[3.9,2.6,4.4],[3.9,3,1.95],[-4.4,3,1.95]],
        [[-4.4,2.54,4.4],[-4.4,2.94,1.95],[3.9,2.94,1.95],[3.9,2.54,4.4]]
      ]
    },
    { t: 'box', at: [-3.6,0,4.1], size: [0.16,2.6,0.16], color: '6a4a30', deg: 0 },
    { t: 'box', at: [-0.4,0,4.1], size: [0.16,2.6,0.16], color: '6a4a30', deg: 0 },
    { t: 'box', at: [3.2,0,4.1], size: [0.16,2.6,0.16], color: '6a4a30', deg: 0 },
    { t: 'box', at: [-0.2,0,3.1], size: [7.6,0.12,2.4], color: 'b0aba2', deg: 0 },
    { t: 'box', at: [-0.55,1.2,2], size: [0.3,1.4,0.06], color: 'b03020', deg: 0 },
    {
      t: 'turned',
      at: [4.4,4.6],
      n: 6,
      color: 'e2c818',
      layers: [[0,1.15],[0.35,1.1],[1.5,0.75],[1.65,1.05],[1.8,0.65],[2.55,0.5],[2.7,0.82],[2.85,0.4],[3.35,0.32],[3.5,0.55],[3.65,0.2],[3.9,0.3],[4.1,0.12],[4.3,0.22],[4.55,0.05]]
    },
    { t: 'box', at: [4.180000000000001,2.95,4.97], size: [0.16,0.2,0.06], color: '2a2410', deg: 0 },
    { t: 'box', at: [4.62,2.95,4.97], size: [0.16,0.2,0.06], color: '2a2410', deg: 0 }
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
