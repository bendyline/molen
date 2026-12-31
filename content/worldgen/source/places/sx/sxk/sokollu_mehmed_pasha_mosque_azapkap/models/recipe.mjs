// Sokollu Mehmed Pasha Mosque, Azapkapı: Grey stone mosque raised on an arched ground storey by the Golden Horn: rows of arched windows with green grilles, a central lead dome on a windowed drum ringed by small turrets and half domes, one minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sokollu_mehmed_pasha_mosque_azapkap',
  title: 'Sokollu Mehmed Pasha Mosque, Azapkapı',
  anchor: [28.96780755,41.02504941],
  heading: 135,
  description: 'Grey stone mosque raised on an arched ground storey by the Golden Horn: rows of arched windows with green grilles, a central lead dome on a windowed drum ringed by small turrets and half domes, one minaret.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[11.79,-14.21],[-12.42,-13.89],[-12.09,14.14],[11.96,13.98]]}],
  parts: [],
  ground: {
    x: -16.7,
    z: -18.5,
    step: 6,
    nx: 7,
    h: [1.4,1.3,1.1,0.7,0.2,-0.5,-1.7,1.4,1.3,1.1,0.8,0.2,-0.8,-1.7,1.3,1.1,1,0.7,-0.2,-1.2,-2.1,1.2,1,0.7,-0.1,-0.9,-1.8,-2.5,0.9,0.7,-0.1,-1,-1.8,-2.4,-3,0.6,-0.1,-0.9,-1.8,-2.5,-3.1,-3.7,0,-0.8,-1.6,-2.4,-3.2,-3.8,-4.2,-0.3,-1.2,-2.1,-2.9,-3.7,-4.3,-4.2]
  }
};

const design = {
  front: 3,
  tone: { wall: 'b9b4a8', trim: 'd3cfc4', roof: '70787f', base: '8f8a80', glass: '2f4a3c', door: '2e2a26', wall2: 'a8a398' },
  mat: { wall: 'stone_marble', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [5.4,7.6],
      face: {
        style: 'arched',
        bay: 2.7,
        w: 1.5,
        h: 0.62,
        head: 'pointed',
        glass: '2f4a3c',
        rows: { "0": { bay: 5, w: 2.2, h: 0.6, sillAt: 0, glass: '2e2a26' } }
      },
      courses: [1],
      base: { h: 0.6, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0,-2.2,17,17,0] },
      y: 13,
      h: 2.4,
      face: { style: 'arched', bay: 3, w: 1, h: 0.55 },
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 12, over: 0.2, top: 15.9 }
    },
    {
      of: { circle: [0,-2.2,7.1,8,22.5] },
      y: 15.4,
      h: 2.6,
      face: { style: 'arched', bay: 1.9, w: 0.8, h: 0.7 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'dome', rise: 5, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'turned', near: 1, at: [7.7,-2.2], layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]], n: 8, color: 'd3cfc4' },
    { t: 'dome', near: 1, at: [7.7,-2.2], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'turned', near: 1, at: [5.44,3.24], layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]], n: 8, color: 'd3cfc4' },
    { t: 'dome', near: 1, at: [5.44,3.24], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'turned', near: 1, at: [0,5.5], layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]], n: 8, color: 'd3cfc4' },
    { t: 'dome', near: 1, at: [0,5.5], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    {
      t: 'turned',
      near: 1,
      at: [-5.44,3.24],
      layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]],
      n: 8,
      color: 'd3cfc4'
    },
    { t: 'dome', near: 1, at: [-5.44,3.24], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'turned', near: 1, at: [-7.7,-2.2], layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]], n: 8, color: 'd3cfc4' },
    { t: 'dome', near: 1, at: [-7.7,-2.2], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    {
      t: 'turned',
      near: 1,
      at: [-5.44,-7.64],
      layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]],
      n: 8,
      color: 'd3cfc4'
    },
    {
      t: 'dome',
      near: 1,
      at: [-5.44,-7.64],
      y: 19.3,
      r: 0.95,
      rise: 1.2,
      drum: 0,
      n: 8,
      dome: '70787f',
      finial: 'spire'
    },
    { t: 'turned', near: 1, at: [0,-9.9], layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]], n: 8, color: 'd3cfc4' },
    { t: 'dome', near: 1, at: [0,-9.9], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    {
      t: 'turned',
      near: 1,
      at: [5.44,-7.64],
      layers: [[14,0.85],[19,0.85],[19,1.05],[19.3,1.05]],
      n: 8,
      color: 'd3cfc4'
    },
    { t: 'dome', near: 1, at: [5.44,-7.64], y: 19.3, r: 0.95, rise: 1.2, drum: 0, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'dome', near: 0, at: [-7.2,-9.4], y: 14.6, r: 3, rise: 2.5, drum: 0.9, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'dome', near: 0, at: [7.2,-9.4], y: 14.6, r: 3, rise: 2.5, drum: 0.9, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'dome', near: 0, at: [-7.2,5], y: 14.6, r: 3, rise: 2.5, drum: 0.9, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'dome', near: 0, at: [7.2,5], y: 14.6, r: 3, rise: 2.5, drum: 0.9, n: 8, dome: '70787f', finial: 'spire' },
    { t: 'dome', near: 1, at: [-8,10.8], y: 13, r: 2.6, rise: 1.9, drum: 0.8, n: 8, dome: '70787f' },
    { t: 'dome', near: 1, at: [0,10.8], y: 13, r: 2.6, rise: 1.9, drum: 0.8, n: 8, dome: '70787f' },
    { t: 'dome', near: 1, at: [8,10.8], y: 13, r: 2.6, rise: 1.9, drum: 0.8, n: 8, dome: '70787f' },
    { t: 'minaret', at: [12.6,14.6], r: 1.5, h: 35, balconies: 1, top: 'cone', topColor: '59616a', color: 'cfcabd' }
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
