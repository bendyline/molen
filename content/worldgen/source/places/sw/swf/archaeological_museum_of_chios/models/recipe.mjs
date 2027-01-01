// Archaeological Museum of Chios: The Archaeological Museum of Chios by Suzana and Dimitris Antonakakis and Eleni Gousi-Desylla, built from 1966 to 1971: low halls on several levels, laid out on squares of seven meters around open courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_chios',
  title: 'Archaeological Museum of Chios',
  anchor: [26.13902345,38.36505225],
  heading: -86.269,
  description: 'The Archaeological Museum of Chios by Suzana and Dimitris Antonakakis and Eleni Gousi-Desylla, built from 1966 to 1971: low halls on several levels, laid out on squares of seven meters around open courts.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44,
    z: -36.1,
    step: 6,
    nx: 16,
    h: [7.8,7.4,7,6.5,6,5.6,5.1,4.6,4.2,3.7,3.2,2.7,2.3,1.8,1.4,0.9,7.2,6.8,6.3,5.9,5.4,4.9,4.5,4,3.5,3,2.6,2.1,1.5,1,0.6,0.2,6.6,6.2,5.7,5.2,4.7,4.2,3.7,3.2,2.8,2.3,1.8,1.3,0.8,0.4,0.1,-0.3,5.9,5.4,4.9,4.4,3.9,3.5,3,2.4,1.9,1.4,1,0.5,0.1,-0.2,-0.5,-0.8,5.2,4.7,4.2,3.7,3.2,2.7,2.2,1.6,1.1,0.7,0.2,-0.2,-0.5,-0.8,-1.1,-1.3,4.5,4,3.4,2.9,2.4,1.9,1.4,0.9,0.4,0,-0.4,-0.7,-1,-1.3,-1.6,-1.8,3.7,3.2,2.7,2.1,1.6,1.1,0.6,0.2,-0.3,-0.6,-1,-1.3,-1.6,-1.9,-2.1,-2.3,3,2.4,1.9,1.4,0.8,0.3,-0.1,-0.5,-0.9,-1.2,-1.5,-1.8,-2,-2.3,-2.5,-2.7,2.2,1.7,1.1,0.6,0.1,-0.3,-0.8,-1.1,-1.5,-1.7,-2,-2.2,-2.5,-2.7,-2.9,-3.1,1.5,0.9,0.4,-0.2,-0.6,-1,-1.4,-1.7,-2.1,-2.3,-2.5,-2.7,-2.9,-3.1,-3.3,-3.5,0.9,0.3,-0.2,-0.7,-1.1,-1.5,-1.9,-2.3,-2.6,-2.8,-3,-3.2,-3.4,-3.5,-3.7,-3.9,0.3,-0.2,-0.7,-1.2,-1.7,-2.1,-2.4,-2.8,-3.1,-3.3,-3.5,-3.6,-3.8,-3.9,-4.1,-4.2,-0.2,-0.7,-1.2,-1.7,-2.1,-2.5,-2.8,-3.2,-3.5,-3.7,-3.9,-4,-4.1,-4.3,-4.4,-4.4,-0.7,-1.1,-1.6,-2.1,-2.4,-2.8,-3.1,-3.5,-3.8,-4,-4.2,-4.4,-4.5,-4.6,-4.6,-4.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e6e2d8', roof: 'c9c4b8', trim: 'b5b0a6', base: 'a89f8e', glass: '3d444a', door: '7a6a58' },
  mat: { wall: 'plaster_lime', roof: 'gravel', trim: 'concrete_plain', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-34.8,-7.9],[18.2,-7.9],[18.2,-15.1],[-34.8,-15.1]] },
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[9.8,-12],[30.1,-12],[30.1,-31.9],[9.8,-31.9]] },
      h: 7.6,
      floors: 2,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[18.2,-7.9],[39.7,-7.9],[39.7,-27.6],[18.2,-27.6]] },
      h: 7.6,
      floors: 2,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[12.7,18.5],[39.7,18.5],[39.7,-7.9],[12.7,-7.9]] },
      h: 6,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[12.7,28.4],[30.95,28.4],[30.95,18.5],[12.7,18.5]] },
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-34.9,13.3],[-13.3,13.3],[-13.3,-7.9],[-34.9,-7.9]] },
      h: 6,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-39.4,25.3],[-13.3,25.3],[-13.3,13.3],[-39.4,13.3]] },
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-13.3,25.4],[4.5,25.4],[4.5,16.8],[-13.3,16.8]] },
      h: 4.4,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    },
    {
      of: { ring: [[-9.4,31.8],[4.4,31.8],[4.4,25.4],[-9.4,25.4]] },
      h: 3.6,
      floors: 1,
      face: { style: 'ribbon', bay: 7, w: 5.6, h: 0.16, sillAt: 0.74 },
      base: { h: 0.5, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    { t: 'fins', mass: 2, edges: [1,2], bay: 7, w: 0.45, depth: 0.45, color: 'b5b0a6', near: 1 },
    { t: 'fins', mass: 3, edges: [1,3], bay: 7, w: 0.45, depth: 0.45, color: 'b5b0a6', near: 1 },
    { t: 'fins', mass: 5, edges: [1,3], bay: 7, w: 0.45, depth: 0.45, color: 'b5b0a6', near: 1 },
    { t: 'fins', mass: 6, edges: [0,3], bay: 7, w: 0.45, depth: 0.45, color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 0, ys: [3.9], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 1, ys: [7.1], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 2, ys: [7.1], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 3, ys: [5.5], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 4, ys: [3.9], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 5, ys: [5.5], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 6, ys: [3.9], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    { t: 'bands', mass: 7, ys: [3.9], h: 0.5, d: 0.12, slot: 'trim', color: 'b5b0a6', near: 1 },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'e6e2d8',
      near: 1,
      at: [[21.78,7.6,-17.7,3.4,1.35,3.4,0],[28.95,7.6,-17.7,3.4,1.35,3.4,0],[36.12,7.6,-17.7,3.4,1.35,3.4,0],[16.08,6,-1.2,3.4,1.35,3.4,0],[22.83,6,-1.2,3.4,1.35,3.4,0],[29.58,6,-1.2,3.4,1.35,3.4,0],[36.33,6,-1.2,3.4,1.35,3.4,0],[16.08,6,8.6,3.4,1.35,3.4,0],[22.83,6,8.6,3.4,1.35,3.4,0],[29.58,6,8.6,3.4,1.35,3.4,0],[36.33,6,8.6,3.4,1.35,3.4,0],[-31.3,6,-0.6,3.4,1.35,3.4,0],[-24.1,6,-0.6,3.4,1.35,3.4,0],[-16.9,6,-0.6,3.4,1.35,3.4,0],[-31.3,6,7,3.4,1.35,3.4,0],[-24.1,6,7,3.4,1.35,3.4,0],[-16.9,6,7,3.4,1.35,3.4,0],[-36.14,4.4,19.3,3.4,1.35,3.4,0],[-29.61,4.4,19.3,3.4,1.35,3.4,0],[-23.09,4.4,19.3,3.4,1.35,3.4,0],[-16.56,4.4,19.3,3.4,1.35,3.4,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      near: 2,
      at: [[21.78,7.95,-17.64,2.8,0.75,3.4,0],[28.95,7.95,-17.64,2.8,0.75,3.4,0],[36.12,7.95,-17.64,2.8,0.75,3.4,0],[16.08,6.35,-1.14,2.8,0.75,3.4,0],[22.83,6.35,-1.14,2.8,0.75,3.4,0],[29.58,6.35,-1.14,2.8,0.75,3.4,0],[36.33,6.35,-1.14,2.8,0.75,3.4,0],[16.08,6.35,8.66,2.8,0.75,3.4,0],[22.83,6.35,8.66,2.8,0.75,3.4,0],[29.58,6.35,8.66,2.8,0.75,3.4,0],[36.33,6.35,8.66,2.8,0.75,3.4,0],[-31.3,6.35,-0.54,2.8,0.75,3.4,0],[-24.1,6.35,-0.54,2.8,0.75,3.4,0],[-16.9,6.35,-0.54,2.8,0.75,3.4,0],[-31.3,6.35,7.06,2.8,0.75,3.4,0],[-24.1,6.35,7.06,2.8,0.75,3.4,0],[-16.9,6.35,7.06,2.8,0.75,3.4,0],[-36.14,4.75,19.36,2.8,0.75,3.4,0],[-29.61,4.75,19.36,2.8,0.75,3.4,0],[-23.09,4.75,19.36,2.8,0.75,3.4,0],[-16.56,4.75,19.36,2.8,0.75,3.4,0]]
    },
    { t: 'steps', at: [8.6,28.9], deg: 0, w: 7.4, h: 1.2, n: 8, out: 3, color: 'b5b0a6' },
    { t: 'boxes', slot: 'base', color: 'b9b2a4', at: [[-0.3,-0.4,4.4,26,0.75,24.8,0],[8.6,-0.4,22.9,8.2,1.6,11.6,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b5b0a6',
      near: 1,
      at: [[8.6,3.4,18.4,8.2,0.4,0.35,0],[8.6,3.4,21.4,8.2,0.4,0.35,0],[8.6,3.4,24.4,8.2,0.4,0.35,0],[8.6,3.4,27.4,8.2,0.4,0.35,0],[4.9,3.8,22.9,0.35,0.35,11.2,0],[12.3,3.8,22.9,0.35,0.35,11.2,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      at: [[8.6,1.2,17,7.4,2.5,0.14,0],[12.62,0.6,4.6,0.14,2.6,5.6,0],[-13.22,0.6,1,0.14,2.6,5.6,0],[-1,0.6,-7.8,5.6,2.6,0.14,0],[7,0.6,-7.8,5.6,2.6,0.14,0]]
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
