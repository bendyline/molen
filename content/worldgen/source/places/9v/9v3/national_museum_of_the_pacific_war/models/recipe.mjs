// National Museum of the Pacific War: The George Bush Gallery of the National Museum of the Pacific War: Hill Country limestone and pink panel walls with glass halls under curved metal roofs, a dark tower with the museum name and a submarine conning tower out front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_the_pacific_war',
  title: 'National Museum of the Pacific War',
  anchor: [-98.86764042,30.27304466],
  heading: 38.027,
  description: 'The George Bush Gallery of the National Museum of the Pacific War: Hill Country limestone and pink panel walls with glass halls under curved metal roofs, a dark tower with the museum name and a submarine conning tower out front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c3b39a', trim: 'e4ded2', roof: '9aa0a2', base: '9d8f78', glass: '2f4a5c', door: '2a3034', wall2: 'd9c0b4' },
  mat: { wall: 'stone_drywall', wall2: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,9.5,99.2,27,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.6 },
      base: { h: 0.6 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [38.3,-13.5,22.6,19,0] },
      h: 9.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      roof: { type: 'flat', parapet: 0.5 },
      slot: 'wall2',
      color: 'd9c0b4',
      y: 0.02
    },
    {
      of: { rect: [20.5,-12.5,13,17,0] },
      h: 8,
      floors: 2,
      face: { style: 'arched', bay: 4, w: 1.2 },
      base: { h: 0.6 },
      roof: { type: 'gable', pitch: 30, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [4,-10.5,20,13,0] },
      h: 6,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      base: { h: 0.6 },
      roof: { type: 'barrel', rise: 2.6, dir: 0, over: 1, color: '8c959b' }
    },
    {
      of: { rect: [-12.5,-12.5,13,17,0] },
      h: 13.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      roof: { type: 'flat', parapet: 0.5 },
      color: '4d5258',
      y: 0.02
    },
    {
      of: { circle: [-3.5,-10,6,12,0] },
      near: 1,
      h: 12,
      floors: 1,
      face: 'blank',
      color: '4d5258',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-28.5,-11.5,19,15,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      base: { h: 0.6 },
      roof: { type: 'barrel', rise: 2.6, dir: 0, over: 1, color: '8c959b' }
    },
    {
      of: { rect: [-43.8,-13.5,11.600000000000001,19,0] },
      h: 7,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.6 },
      base: { h: 0.6 },
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [0,11.5,60,17,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      base: { h: 0.6 },
      roof: { type: 'barrel', rise: 2.6, dir: 0, over: 1, color: '8c959b' }
    }
  ],
  parts: [
    { t: 'window', near: 1, mass: 2, edge: 2, y: 2.4, w: 6, h: 6, head: 'round' },
    { t: 'box', near: 2, at: [30.375,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [31.125,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [31.875,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [32.625,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [33.375,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [34.125,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [34.875,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [35.625,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [36.375,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [37.125,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [37.875,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [38.625,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [39.375,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [40.125,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [40.875,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [41.625,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [42.375,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [43.125,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [43.875,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [44.625,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [45.375,7.6,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [31.875,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [32.625,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [33.375,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [34.125,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [34.875,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [35.625,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [36.375,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [37.125,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [37.875,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [38.625,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [39.375,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [40.125,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [40.875,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [41.625,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [42.375,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [43.125,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [43.875,6.449999999999999,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [29.875,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [30.625,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [31.375,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [32.125,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [32.875,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [33.625,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [34.375,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [35.125,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [35.875,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [36.625,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [37.375,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [38.125,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [38.875,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [39.625,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [40.375,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [41.125,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [41.875,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [42.625,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [43.375,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [44.125,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [44.875,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [45.625,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [46.375,5.3,-23.1], size: [0.5,0.75,0.12], slot: 'trim', color: '3a3a3e' },
    { t: 'box', near: 2, at: [-16.625,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-15.875,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-15.125,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-14.375,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-13.625,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.875,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.125,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-11.375,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-10.625,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-9.875,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-9.125,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-8.375,11.6,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-15.125,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-14.375,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-13.625,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.875,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.125,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-11.375,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-10.625,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-9.875,10.45,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-13.625,9.3,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.875,9.3,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.125,9.3,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-11.375,9.3,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-15.625,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-14.875,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-14.125,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-13.375,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.625,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-11.875,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-11.125,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-10.375,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-9.625,8.15,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-13.625,7,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.875,7,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-12.125,7,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', near: 2, at: [-11.375,7,-21.1], size: [0.5,0.75,0.12], slot: 'trim', color: 'e8e8e4' },
    { t: 'box', at: [1,0,-30], size: [15,2.6,3.4], slot: 'trim', color: '6c747a' },
    { t: 'box', near: 1, at: [0,2.6,-30], size: [7,2.2,2.8], slot: 'trim', color: '6c747a' },
    { t: 'box', near: 1, at: [-1,4.8,-30], size: [3,1.6,2], slot: 'trim', color: '5c646a' },
    {
      t: 'rods',
      near: 1,
      slot: 'trim',
      color: '6c747a',
      lines: [
        [[0,6,-30],[0,15,-30],0.25],
        [[-2,6,-30],[-2,12.5,-30],0.14],
        [[-2.5,11,-30],[2.5,11,-30],0.1],
        [[22,0,-28],[22,17,-28],0.25],
        [[18,12,-28],[26,12,-28],0.12],
        [[19,15,-28],[25,15,-28],0.08],
        [[22,13,-28],[17,0,-28],0.04],
        [[22,13,-28],[27,0,-28],0.04]
      ]
    },
    { t: 'wall', path: [[-24,-33],[12,-33]], thick: 0.8, h: 1.3, color: 'a8987c' }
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
