// A Bridge Between Ten Nations: The secretariat of ASEAN: the older stepped building with white bands and dark ribbon windows in the west, and two taller towers joined by a glazed bridge above a common base in the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'asean_headquarters_jakarta',
  title: 'A Bridge Between Ten Nations',
  anchor: [106.7995077,-6.23903192],
  heading: 0,
  description: 'The secretariat of ASEAN: the older stepped building with white bands and dark ribbon windows in the west, and two taller towers joined by a glazed bridge above a common base in the east.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e4e1d8', trim: 'd5d2c9', roof: 'b9b6ae', base: 'a5a29a', glass: '2f3940', wall2: 'c9c6bd' },
  mat: { wall: 'concrete_panel', wall2: 'concrete_panel', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: {
        ring: [[-77,-36],[-39.6,-36.3],[-39.6,-31.5],[-28.6,-31.5],[-28.9,-52.3],[-10.8,-52.6],[-10.2,-10.8],[-4.9,-10.8],[-4.6,23.1],[-20,23.1],[-20,31.1],[-45.5,31.4],[-45.8,11.8],[-50,11.8],[-50.3,-10.2]]
      },
      h: 12,
      floors: 3,
      face: { style: 'ribbon', h: 0.36, sillAt: 0.5, glass: '2f3940' },
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: {
        ring: [[-66,-33],[-12,-33],[-12,-9],[-6.6,-9],[-6.6,21],[-22,21],[-22,28],[-43,28],[-43,9],[-47.5,9],[-47.5,-13.6]]
      },
      y: 12,
      h: 8,
      floors: 2,
      face: { style: 'ribbon', h: 0.36, sillAt: 0.5, glass: '2f3940' },
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-55,-30],[-14,-30],[-14,18],[-40,18],[-40,6],[-44.5,6],[-44.5,-18]] },
      y: 20,
      h: 8,
      floors: 2,
      face: { style: 'ribbon', h: 0.36, sillAt: 0.5, glass: '2f3940' },
      roof: { type: 'flat', parapet: 0.9 }
    },
    { of: { rect: [-24,-6,12,16,0] }, y: 28, h: 5, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.6 } },
    {
      of: { ring: [[15.9,-6],[22.4,-6],[22.4,-8.4],[75,-8.1],[75.3,20.1],[70.2,20.6],[22.7,20.2],[22.7,16.6],[15.9,16.9]] },
      h: 13,
      floors: 3,
      face: { style: 'curtain', bay: 2.4, glass: '3c4b54' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-4.9,0.5],[15.9,0.5],[15.9,10.3],[-4.6,10.6]] },
      y: 0.03,
      h: 6,
      floors: 1,
      face: { style: 'curtain', bay: 2.4, glass: '3c4b54' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: {
        ring: [[24.5,-38],[64,-38.1],[64,-33],[77.9,-33],[69.9,-24.1],[69.9,-8.1],[50.6,-8.1],[50.6,-7.9],[42.4,-7.9],[42.4,-8.1],[22.3,-8.1],[22.1,-22],[12.6,-32.7],[24.5,-33]]
      },
      h: 61,
      floors: 16,
      face: { style: 'ribbon', h: 0.52, sillAt: 0.34, glass: '2f3940' },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: {
        ring: [[22.9,17.6],[42.4,19.2],[42.4,19],[50.6,19],[50.6,19.4],[70.2,20.4],[70.2,35.5],[77.6,43.9],[64.6,43.9],[64.6,47.7],[25.1,48],[25.1,43.6],[12.3,43.6],[23,32]]
      },
      h: 61,
      floors: 16,
      face: { style: 'ribbon', h: 0.52, sillAt: 0.34, glass: '2f3940' },
      roof: { type: 'flat', parapet: 1.4 }
    },
    {
      of: { rect: [46.5,-20,26,15,0] },
      y: 61,
      h: 4.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [46.5,34,26,15,0] },
      y: 61,
      h: 4.6,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [46.5,5.8,7,29,0] },
      y: 42,
      h: 7.6,
      floors: 2,
      face: { style: 'curtain', bay: 2.2, glass: '4a5d68' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 4, edge: 6, w: 14, depth: 5, y: 4.6, thick: 0.6 },
    { t: 'flag', at: [-60,0,25], h: 9, color: 'c0392b', near: 2 },
    { t: 'flag', at: [-60,0,22], h: 9, color: '2c5aa0', near: 2 },
    { t: 'flag', at: [-60,0,19], h: 9, color: 'd9b43a', near: 2 },
    { t: 'flag', at: [-60,0,16], h: 9, color: '2f7d4f', near: 2 },
    { t: 'flag', at: [-60,0,13], h: 9, color: 'c0392b', near: 2 },
    { t: 'flag', at: [-60,0,10], h: 9, color: '2c5aa0', near: 2 },
    { t: 'flag', at: [-60,0,7], h: 9, color: 'd8d8d8', near: 2 },
    { t: 'flag', at: [-60,0,4], h: 9, color: 'c0392b', near: 2 },
    { t: 'flag', at: [-60,0,1], h: 9, color: 'd9b43a', near: 2 },
    { t: 'flag', at: [-60,0,-2], h: 9, color: 'c0392b', near: 2 }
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
