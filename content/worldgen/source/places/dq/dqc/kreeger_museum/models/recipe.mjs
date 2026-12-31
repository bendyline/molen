// Kreeger Museum: The Kreeger Museum in Washington, Philip Johnson’s 1960s house museum: cream travertine walls under a regular row of shallow vaults, and beside the pool an open two-storey loggia of square piers and vaults over a base of blind arches.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kreeger_museum',
  title: 'Kreeger Museum',
  anchor: [-77.08875048,38.92184417],
  heading: 80.311,
  description: 'The Kreeger Museum in Washington, Philip Johnson’s 1960s house museum: cream travertine walls under a regular row of shallow vaults, and beside the pool an open two-storey loggia of square piers and vaults over a base of blind arches.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'd2c6ad', trim: 'ded4be', roof: 'd6cdbb', base: 'c3b79e', glass: '2e383f', door: '3a342c' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-26.97,3.6,6.87,20.8,0] },
      y: 0.01,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [-20.099999999999998,3.6,6.87,20.8,0] },
      y: 0.012,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [-13.229999999999999,3.6,6.87,20.8,0] },
      y: 0.014,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [-6.359999999999999,3.6,6.87,20.8,0] },
      y: 0.016,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [0.5100000000000016,3.6,6.87,20.8,0] },
      y: 0.018000000000000002,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [7.380000000000003,3.6,6.87,20.8,0] },
      y: 0.02,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [-6.6,-10.2,6.9,6.8,0] },
      y: 0.03,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [0.3000000000000007,-10.2,6.9,6.8,0] },
      y: 0.03,
      h: 7.4,
      floors: 1,
      face: { style: 'slits', bay: 1.7, w: 0.45, h: 0.62 },
      base: false,
      cornice: 'simple',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [24.6,2.8,12.4,6.8,0] },
      y: 0.04,
      h: 5.4,
      floors: 1,
      face: { style: 'slits', bay: 1.9, w: 0.45, h: 0.6 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [11.2,2.9,13.6,7,0] },
      y: 0.05,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.8,2.9,6.8,7,0] },
      y: 9.7,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    },
    {
      of: { rect: [14.6,2.9,6.8,7,0] },
      y: 9.7,
      h: 0.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', dir: 90, rise: 1.7, over: 0.15, color: 'd6cdbb', gableColor: 'd2c6ad' }
    }
  ],
  parts: [
    { t: 'box', at: [4.7,6.7,-0.3], size: [0.75,6.2,0.75], color: 'd8cdb5' },
    { t: 'box', at: [4.7,6.7,6], size: [0.75,6.2,0.75], color: 'd8cdb5' },
    { t: 'box', at: [11.2,6.7,-0.3], size: [0.75,6.2,0.75], color: 'd8cdb5' },
    { t: 'box', at: [11.2,6.7,6], size: [0.75,6.2,0.75], color: 'd8cdb5' },
    { t: 'box', at: [17.7,6.7,-0.3], size: [0.75,6.2,0.75], color: 'd8cdb5' },
    { t: 'box', at: [17.7,6.7,6], size: [0.75,6.2,0.75], color: 'd8cdb5' },
    { t: 'box', at: [11.2,7,-0.3], size: [13.6,0.5,0.6], color: 'ded4be' },
    { t: 'box', at: [11.2,7,6], size: [13.6,0.5,0.6], color: 'ded4be' },
    { t: 'box', at: [11.2,9.55,-0.3], size: [13.9,0.45,0.8], color: 'ded4be' },
    { t: 'box', at: [11.2,9.55,6], size: [13.9,0.45,0.8], color: 'ded4be' },
    {
      t: 'rods',
      color: 'ded4be',
      lines: [
        [[4.6,4.5,-0.75],[17.8,4.5,-0.75],0.12],
        [[4.7,3.6,-0.75],[4.7,4.5,-0.75],0.09],
        [[5.7,3.6,-0.75],[5.7,4.5,-0.75],0.09],
        [[6.7,3.6,-0.75],[6.7,4.5,-0.75],0.09],
        [[7.7,3.6,-0.75],[7.7,4.5,-0.75],0.09],
        [[8.7,3.6,-0.75],[8.7,4.5,-0.75],0.09],
        [[9.7,3.6,-0.75],[9.7,4.5,-0.75],0.09],
        [[10.7,3.6,-0.75],[10.7,4.5,-0.75],0.09],
        [[11.7,3.6,-0.75],[11.7,4.5,-0.75],0.09],
        [[12.7,3.6,-0.75],[12.7,4.5,-0.75],0.09],
        [[13.7,3.6,-0.75],[13.7,4.5,-0.75],0.09],
        [[14.7,3.6,-0.75],[14.7,4.5,-0.75],0.09],
        [[15.7,3.6,-0.75],[15.7,4.5,-0.75],0.09],
        [[16.7,3.6,-0.75],[16.7,4.5,-0.75],0.09],
        [[17.7,3.6,-0.75],[17.7,4.5,-0.75],0.09]
      ]
    },
    {
      t: 'arcade',
      mass: 9,
      edge: 2,
      depth: 0.35,
      h: 3.3,
      bay: 3.3,
      w: 2.5,
      open: 2.7,
      thick: 0.3,
      head: 'segment',
      roof: 0,
      color: 'ded4be'
    },
    { t: 'door', mass: 3, edge: 0, w: 3, h: 4, head: 'flat' },
    { t: 'portico', mass: 3, edge: 0, w: 8, depth: 2.2, h: 4.6, n: 4, r: 0.28, order: 'square', ped: 0 },
    { t: 'box', at: [12,1.6,-11], size: [1.7,3.2,0.4], color: 'f0ede4' }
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
