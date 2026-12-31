// National Waterfront Museum, Swansea: The National Waterfront Museum in Swansea: a row of glass halls with pale horizontal louvres and thin dark oversailing roofs, a flat entrance canopy, a dark pier with a red sign, and the older warehouse block behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_waterfront_museum_swansea',
  title: 'National Waterfront Museum, Swansea',
  anchor: [-3.938805,51.61655965],
  heading: -26.565,
  description: 'The National Waterfront Museum in Swansea: a row of glass halls with pale horizontal louvres and thin dark oversailing roofs, a flat entrance canopy, a dark pier with a red sign, and the older warehouse block behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 13,
  tone: { wall: '8f979a', wall2: '9a6c5a', trim: 'd5d9da', roof: '43464a', base: '55585c', glass: '54707e', door: '22282c' },
  mat: { wall: 'metal_painted', wall2: 'brick', roof: 'metal_standing_seam' },
  masses: [
    {
      of: {
        ring: [[-21.8,-0.3],[-20.8,8.3],[-49.4,12.4],[-49.4,26.7],[-19.9,30.3],[-19.3,35.2],[9.7,38.3],[8.7,33.2],[50.4,38.1],[52.5,16.5],[-3.3,9.8],[-5.8,-2.2],[-2.2,-5.6],[-21,-5]]
      },
      h: 6.4,
      floors: 1,
      face: { style: 'curtain', frame: 'c9ced0', glass: '54707e' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-34.6,20.4,28.6,14.4,-5] },
      y: 0.02,
      h: 10.4,
      floors: 1,
      face: { style: 'curtain', frame: 'c9ced0', glass: '54707e' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-5,22.6,28.6,21.6,6] },
      y: 0.04,
      h: 11.4,
      floors: 1,
      face: { style: 'curtain', frame: 'c9ced0', glass: '54707e' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [29.6,24.6,39,20.4,7] },
      y: 0.06,
      h: 12.4,
      floors: 1,
      face: { style: 'curtain', frame: 'c9ced0', glass: '54707e' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-39.3,-21.9],[-26.8,-20.6],[-12.7,-24.4],[5.4,-26.9],[4.1,-29.4],[34.3,-38.8],[50.1,-29.8],[43.4,-20.1],[18.2,-12],[-2.2,-5.6],[-21,-5],[-38.2,-1.6]]
      },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'mill', bay: 5, w: 1.8, h: 0.55 },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-34.6,10.5,20.8], size: [31,0.45,17], deg: -5, color: '3d4044' },
    { t: 'box', at: [-5,11.5,23], size: [31,0.45,24.4], deg: 6, color: '3d4044' },
    { t: 'box', at: [29.6,12.5,25], size: [42,0.45,23.4], deg: 7, color: '3d4044' },
    { t: 'bands', mass: 1, ys: [2,3.6,5.2,6.8,8.4], h: 0.14, out: 0.28, color: 'dde2e3' },
    { t: 'bands', mass: 2, ys: [2,3.6,5.2,6.8,8.4,10], h: 0.14, out: 0.28, color: 'dde2e3' },
    { t: 'bands', mass: 3, ys: [2,3.6,5.2,6.8,8.4,10], h: 0.14, out: 0.28, color: 'dde2e3' },
    { t: 'box', at: [45,4.6,40.6], size: [20,0.55,9], deg: 7, color: '3d4044' },
    { t: 'rods', color: 'c6cacc', lines: [[[37,0,43],[37,4.6,43],0.16]] },
    { t: 'box', at: [51,0,41], size: [4.6,4.6,1], deg: 7, color: '4a4e52' },
    { t: 'box', at: [50.3,1,41.6], size: [0.55,2.4,0.2], deg: 7, color: 'c0352e' },
    { t: 'box', at: [51.3,1,41.7], size: [0.55,3,0.2], deg: 7, color: 'c0352e' },
    { t: 'box', at: [52.3,1,41.8], size: [0.55,1.8,0.2], deg: 7, color: 'c0352e' },
    { t: 'door', edge: 0, mass: 3, u: 0.75, w: 6, h: 3.6 }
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
