// Istanbul Aviation Museum: Low white museum hall with blue piers, a dark entrance canopy lettered HAVACILIK MUZESI and a white column carrying a black eagle on a blue globe.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'istanbul_aviation_museum',
  title: 'Istanbul Aviation Museum',
  anchor: [28.82619213,40.96393296],
  heading: 4.97,
  description: 'Low white museum hall with blue piers, a dark entrance canopy lettered HAVACILIK MUZESI and a white column carrying a black eagle on a blue globe.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e4e6e4', trim: '5c7a9c', roof: '8e959c', base: 'a8a8a4', glass: '2e3c4a', door: '34404c' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-21.7,9.5],[22.3,9.7],[21.9,-12.2],[9.5,-11.8],[9.6,-15.5],[-15.9,-15.5],[-16,-13.4],[-21.8,-13.4]] },
      h: 6.2,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 1.6, h: 0.55 },
      pilasters: { bay: 4.4, w: 0.7, d: 0.2, color: '5c7a9c' },
      cornice: 'band',
      corniceColor: '5c7a9c',
      roof: { type: 'hip', pitch: 10, over: 0.3 }
    },
    {
      of: { rect: [4.25,12.65,8.7,6.300000000000001,0] },
      h: 4,
      floors: 1,
      face: { style: 'curtain', bay: 2, glass: '2e3c4a', frame: 'e4e6e4' },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'box', at: [3.2,4,14.2], size: [13,1.6,6.6], color: '4a4440', slot: 'trim', deg: 0 },
    { t: 'rods', color: 'e4e6e4', lines: [[[-2.8,0,17],[-2.8,4.1,17],0.18],[[9.2,0,17],[9.2,4.1,17],0.18]] },
    {
      t: 'turned',
      at: [14,19],
      slot: 'base',
      color: 'b8b6b0',
      n: 4,
      layers: [[0,1.6],[0.6,1.6],[0.6,0.9],[1.6,0.9]],
      deg: 45
    },
    {
      t: 'turned',
      at: [14,19],
      slot: 'trim',
      color: 'e8e6e0',
      n: 10,
      layers: [[1.6,0.45],[2.2,0.55],[2.8,0.4],[3.4,0.52],[4,0.36],[4.6,0.48],[5.2,0.3],[5.6,0.55]]
    },
    {
      t: 'turned',
      at: [14,19],
      slot: 'trim',
      color: '2c5aa8',
      n: 12,
      layers: [[5.6,0.25],[5.85,0.62],[6.2,0.72],[6.55,0.62],[6.8,0.25]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '1e1c1a',
      faces: [
        [[14,7,19],[12.7,8.5,18.9],[13.7,7.8,19.1]],
        [[14,7,19],[15.3,8.5,18.9],[14.3,7.8,19.1]],
        [[13.6,7,19],[14.4,7,19],[14,8,19.1]]
      ]
    },
    { t: 'rods', color: '1e1c1a', lines: [[[14,6.75,19],[14,7.9,19.1],0.22]] },
    {
      t: 'sign',
      at: [3.2,17.55],
      deg: 0,
      y: 4.4,
      h: 0.95,
      text: 'HAVACILIK MUZESI',
      color: 'f4f4f0',
      w: 11.6,
      weight: 0.17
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
