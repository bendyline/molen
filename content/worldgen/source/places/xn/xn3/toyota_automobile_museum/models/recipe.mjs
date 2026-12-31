// Toyota Automobile Museum: The Toyota Automobile Museum in Nagakute: a long white main building with rounded ends and bands of windows, a square annex joined to it by a raised glazed corridor, and the large red T sign with the museum name at the approach.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'toyota_automobile_museum',
  title: 'Toyota Automobile Museum',
  anchor: [137.05778482,35.17313746],
  heading: 63.435,
  description: 'The Toyota Automobile Museum in Nagakute: a long white main building with rounded ends and bands of windows, a square annex joined to it by a raised glazed corridor, and the large red T sign with the museum name at the approach.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 16,
  tone: { wall: 'd3d5d4', trim: 'b4b9bb', roof: '9a9fa0', base: '8a8e90', glass: '425866', door: '40474c' },
  mat: { wall: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[19.1,7.6],[13.8,20.5],[12.7,24.3],[13.1,28.9],[5.4,31.3],[7.2,35.8],[12.3,35.5],[18.1,42.3],[25.3,47.8],[30.3,50.3],[39.1,51.7],[50.9,47.2],[57.7,41.3],[61.4,36.1],[71.6,41.2],[78.4,27.7],[67.9,22.4],[88,-18.3],[89.1,-28.1],[84.1,-39.9],[73.5,-48.7],[59.7,-50.1],[46.6,-44.1],[41.7,-38.7]]
      },
      h: 17,
      floors: [5,6,6],
      face: { style: 'ribbon', h: 0.3, frame: '8d9496', rows: { "0": { style: 'curtain', bay: 3, h: 0.8 }, "2": 'blank' } },
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'modern',
      roof: { type: 'flat', parapet: 1, coping: true }
    },
    {
      of: { ring: [[-46.1,-51.8],[-88.4,-25.7],[-64.3,15.6],[-22.2,-11.2],[-28.9,-22.4]] },
      h: 12.5,
      floors: 3,
      face: { style: 'ribbon', h: 0.38, frame: '8d9496' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-8.6,1,60,4.6,59.5] },
      y: 4.6,
      h: 4,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', near: 1, at: [-17.75,0,-14.51], size: [0.8,4.6,0.8], color: 'b4b9bb' },
    { t: 'box', near: 1, at: [-8.6,0,1], size: [0.8,4.6,0.8], color: 'b4b9bb' },
    { t: 'box', near: 1, at: [0.5500000000000007,0,16.509999999999998], size: [0.8,4.6,0.8], color: 'b4b9bb' },
    { t: 'canopy', mass: 0, edge: 7, w: 9, depth: 3, y: 4, thick: 0.5, color: 'e4e6e4' },
    { t: 'box', at: [84,0,50], size: [3,8.4,1.6], deg: 0, color: 'b23028' },
    { t: 'box', at: [80,8.4,50], size: [17,3.2,1.6], color: 'b23028' },
    { t: 'sign', at: [78.6,50.86], text: 'TOYOTA\nAUTOMOBILE MUSEUM', h: 0.9, y: 8.9, w: 12, color: 'f4f2ec' }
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
