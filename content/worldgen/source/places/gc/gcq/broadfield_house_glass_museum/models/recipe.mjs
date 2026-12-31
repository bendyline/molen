// Broadfield House Glass Museum: Broadfield House in Kingswinford, long the glass museum: a three-storey Georgian red brick house with a white cornice, five bays of sash windows, a white porch on paired columns, a three-part window and a half-round window above it, and a lower brick wing at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'broadfield_house_glass_museum',
  title: 'Broadfield House Glass Museum',
  anchor: [-2.16932085,52.49189003],
  heading: 51.843,
  description: 'Broadfield House in Kingswinford, long the glass museum: a three-storey Georgian red brick house with a white cornice, five bays of sash windows, a white porch on paired columns, a three-part window and a half-round window above it, and a lower brick wing at one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '98503e', roof: '5c6066', base: '8a5a4c', trim: 'e2ded2', glass: '2a353c', door: '33363a' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-2.7,0.7000000000000002,15.200000000000001,18.4,0] },
      h: 10.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'georgian', bay: 3, w: 1.2, h: 0.14 } },
      base: { h: 0.5, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'e2ded2',
      roof: { type: 'hip', pitch: 17, over: 0.15 }
    },
    {
      of: { rect: [7.35,-1.75,5.1000000000000005,13.3,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, frame: 'e2ded2' },
      cornice: 'simple',
      corniceColor: 'e2ded2',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'window',
      at: [-8.4,-8.610000000000001],
      deg: 180,
      y: 1.1,
      w: 1.3,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-8.4,-8.610000000000001],
      deg: 180,
      y: 4.6,
      w: 1.3,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-8.4,-8.610000000000001],
      deg: 180,
      y: 8.1,
      w: 1.2,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-5.6,-8.610000000000001],
      deg: 180,
      y: 1.1,
      w: 1.3,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-5.6,-8.610000000000001],
      deg: 180,
      y: 4.6,
      w: 1.3,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-5.6,-8.610000000000001],
      deg: 180,
      y: 8.1,
      w: 1.2,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [0.19999999999999973,-8.610000000000001],
      deg: 180,
      y: 1.1,
      w: 1.3,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [0.19999999999999973,-8.610000000000001],
      deg: 180,
      y: 4.6,
      w: 1.3,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [0.19999999999999973,-8.610000000000001],
      deg: 180,
      y: 8.1,
      w: 1.2,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [3,-8.610000000000001],
      deg: 180,
      y: 1.1,
      w: 1.3,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [3,-8.610000000000001],
      deg: 180,
      y: 4.6,
      w: 1.3,
      h: 2.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [3,-8.610000000000001],
      deg: 180,
      y: 8.1,
      w: 1.2,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-2.7,-8.610000000000001],
      deg: 180,
      y: 4.5,
      w: 1.4,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-3.85,-8.610000000000001],
      deg: 180,
      y: 4.5,
      w: 0.55,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [1,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-1.5500000000000003,-8.610000000000001],
      deg: 180,
      y: 4.5,
      w: 0.55,
      h: 2.6,
      head: 'flat',
      surround: 'flat',
      lights: [1,4],
      frame: 'e2ded2',
      trim: 'c9a08a'
    },
    {
      t: 'window',
      at: [-2.7,-8.610000000000001],
      deg: 180,
      y: 7.95,
      w: 2.2,
      h: 1.45,
      head: 'round',
      surround: 'arch',
      lights: [4,2],
      frame: 'e2ded2',
      trim: 'e2ded2'
    },
    { t: 'door', at: [-2.7,-8.600000000000001], deg: 180, w: 1.5, h: 2.9, head: 'round', color: '33363a' },
    {
      t: 'turned',
      at: [-4.5,-9.950000000000001],
      color: 'e2ded2',
      layers: [[0.3,0.24],[0.5,0.19],[3.2,0.16],[3.4,0.25]]
    },
    {
      t: 'turned',
      at: [-3.85,-9.950000000000001],
      color: 'e2ded2',
      layers: [[0.3,0.24],[0.5,0.19],[3.2,0.16],[3.4,0.25]]
    },
    {
      t: 'turned',
      at: [-1.5500000000000003,-9.950000000000001],
      color: 'e2ded2',
      layers: [[0.3,0.24],[0.5,0.19],[3.2,0.16],[3.4,0.25]]
    },
    {
      t: 'turned',
      at: [-0.9000000000000001,-9.950000000000001],
      color: 'e2ded2',
      layers: [[0.3,0.24],[0.5,0.19],[3.2,0.16],[3.4,0.25]]
    },
    { t: 'box', at: [-2.7,3.4,-9.4], size: [4.4,0.6,1.7], color: 'e2ded2' },
    { t: 'box', at: [-2.7,4,-9.450000000000001], size: [4.7,0.14,1.9], color: 'cfcabc' },
    {
      t: 'sign',
      at: [-2.7,-10.290000000000001],
      deg: 180,
      y: 3.47,
      h: 0.18,
      text: 'BROADFIELD HOUSE\nGLASS MUSEUM',
      color: '2c2c30',
      w: 3.6
    },
    { t: 'box', at: [-2.7,0,-9.850000000000001], size: [4.6,0.3,2.6], color: 'b8b2a4' },
    { t: 'chimneys', at: [[-9.4,0.5,13.6,0.8,2.2],[3.9,0.5,13.6,0.8,2.2]], pots: 3 }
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
