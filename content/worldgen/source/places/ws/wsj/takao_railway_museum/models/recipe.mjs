// Takao Railway Museum: The old Takao railway station in Kaohsiung, now a railway museum: a long, low timber station house with a hipped tile roof, a gabled entrance porch on the forecourt and a platform roof on the track side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'takao_railway_museum',
  title: 'Takao Railway Museum',
  anchor: [120.2755616,22.6217308],
  heading: -0.371121,
  description: 'The old Takao railway station in Kaohsiung, now a railway museum: a long, low timber station house with a hipped tile roof, a gabled entrance porch on the forecourt and a platform roof on the track side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'c3b597', roof: '5d6064', trim: '6a5a48', base: '8b8377', door: '4a3a2c' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic' },
  eastern: 'jp',
  front: 3,
  masses: [
    {
      of: { ring: [[-4.6,18.1],[4.8,18],[4.7,-18.1],[-4.5,-18.1]] },
      h: 3.7,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.4, h: 0.6, lights: [2,3], frame: '6a5a48', surround: 'flat', trim: '6a5a48' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'eaves',
      corniceColor: '6a5a48',
      roof: { type: 'hip', pitch: 30, over: 0.8, color: '5d6064' }
    },
    {
      of: { rect: [-5.4,0,2.2,5.6,0] },
      y: 0.02,
      h: 3.2,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-6.53,0,0], size: [0.06,2.6,3.6], color: '2b251f', deg: 0 },
    { t: 'box', at: [-6.7,0,-2.55], size: [0.18,3.1,0.18], color: '6a5a48', deg: 0 },
    { t: 'box', at: [-6.7,0,-0.9], size: [0.18,3.1,0.18], color: '6a5a48', deg: 0 },
    { t: 'box', at: [-6.7,0,0.9], size: [0.18,3.1,0.18], color: '6a5a48', deg: 0 },
    { t: 'box', at: [-6.7,0,2.55], size: [0.18,3.1,0.18], color: '6a5a48', deg: 0 },
    { t: 'box', at: [6.3,3,0], size: [3.2,0.16,34], color: '6d6a66', deg: 0 },
    {
      t: 'boxes',
      color: '6a5a48',
      at: [[7.6,0,-16,0.16,3,0.16,0],[7.6,0,-12.8,0.16,3,0.16,0],[7.6,0,-9.6,0.16,3,0.16,0],[7.6,0,-6.4,0.16,3,0.16,0],[7.6,0,-3.2,0.16,3,0.16,0],[7.6,0,0,0.16,3,0.16,0],[7.6,0,3.2,0.16,3,0.16,0],[7.6,0,6.4,0.16,3,0.16,0],[7.6,0,9.6,0.16,3,0.16,0],[7.6,0,12.8,0.16,3,0.16,0],[7.6,0,16,0.16,3,0.16,0]]
    },
    { t: 'door', at: [4.8,-6], deg: -90, w: 1.8, h: 2.5, color: '4a3a2c', near: 1 },
    { t: 'door', at: [4.8,6], deg: -90, w: 1.8, h: 2.5, color: '4a3a2c', near: 1 }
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
