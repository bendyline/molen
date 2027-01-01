// Fort Benjamin Hawkins: Fort Benjamin Hawkins in Macon: the rebuilt corner blockhouse of the 1806 fort, a ground storey of rounded fieldstone, a storey of squared timbers, a wider top storey jettied over them with small ports, and a shingled pyramid roof carrying a little open lookout.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_benjamin_hawkins',
  title: 'Fort Benjamin Hawkins',
  anchor: [-83.6111723,32.848918],
  heading: 5,
  description: 'Fort Benjamin Hawkins in Macon: the rebuilt corner blockhouse of the 1806 fort, a ground storey of rounded fieldstone, a storey of squared timbers, a wider top storey jettied over them with small ports, and a shingled pyramid roof carrying a little open lookout.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6e6153', wall2: '746656', base: '8c8375', trim: '574b3e', roof: '6a5c4c', glass: '17110c', door: '38291c' },
  mat: { wall: 'wood_log', wall2: 'wood_painted_lap', base: 'stone_drywall', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.15,-0.45,9,9,-5] },
      h: 3.4,
      floors: 1,
      slot: 'base',
      face: { style: 'mill', bay: 3, w: 0.7, h: 0.22, sillAt: 0.5, surround: 'none', lights: [1,1], frame: '2e261e' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.15,-0.45,8.9,8.9,-5] },
      y: 3.4,
      h: 3,
      floors: 1,
      face: { style: 'mill', bay: 3, w: 0.7, h: 0.22, sillAt: 0.5, surround: 'none', lights: [1,1], frame: '2e261e' },
      base: false,
      cornice: 'band',
      corniceColor: '574b3e',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[5.5,4.6],[-5.2,5.5],[-5.9,-5.5],[4.6,-6.4]] },
      y: 6.4,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'mill', bay: 3.4, w: 0.7, h: 0.22, sillAt: 0.5, surround: 'none', lights: [1,1], frame: '2e261e' },
      base: false,
      cornice: 'band',
      corniceColor: '574b3e',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    },
    {
      of: { rect: [-0.15,-0.45,2.1,2.1,-5] },
      y: 12.2,
      h: 2.6,
      floors: 1,
      face: { style: 'arched', bay: 1.6, w: 1.1, h: 0.7, edge: 0.2, surround: 'none', glass: '1a140e' },
      base: false,
      cornice: 'simple',
      roof: { type: 'pyramid', finial: 'vane', rise: 1.1, over: 0.3 }
    }
  ],
  parts: [{"t":"door","mass":0,"edge":0,"u":0.5,"w":1.3,"h":2.3}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
