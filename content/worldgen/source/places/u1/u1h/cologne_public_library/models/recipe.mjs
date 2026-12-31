// Cologne Public Library: Cologne central library at Neumarkt: stepped blocks of different heights in grey-beige concrete, each floor a deep projecting band over continuous dark strip windows with red frames, red at street level.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cologne_public_library',
  title: 'Cologne Public Library',
  anchor: [6.94918648,50.93424467],
  heading: 87.614,
  description: 'Cologne central library at Neumarkt: stepped blocks of different heights in grey-beige concrete, each floor a deep projecting band over continuous dark strip windows with red frames, red at street level.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'b9ae98', wall2: 'a8473c', trim: 'c8bea8', roof: '7a766c', base: 'a8473c', glass: '33404a', door: '2a2e30' },
  mat: { wall: 'concrete_plain', roof: 'gravel', trim: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-18.3,-24.6],[0.1,-24.2],[-0.1,-14.2],[3.7,-14.1],[3.8,-2],[-14,-2],[-14,-5.8],[-18.9,-5.8]], holes: [] },
      h: 25.6,
      floors: [4,3.6,3.6,3.6,3.6,3.6,3.6],
      face: {
        style: 'ribbon',
        h: 0.52,
        sillAt: 0.3,
        frame: 'a8473c',
        glass: '33404a',
        rows: { "0": { style: 'curtain', bay: 3, frame: 'a8473c', trim: 'a8473c' } }
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[3.8,-16.5],[22.4,-16.1],[22,6.3],[8.2,8],[4.5,8],[4.5,12.2],[-13,11.8],[-14,-2],[3.8,-2]], holes: [] },
      h: 29.2,
      floors: [4,3.6,3.6,3.6,3.6,3.6,3.6,3.6],
      face: {
        style: 'ribbon',
        h: 0.52,
        sillAt: 0.3,
        frame: 'a8473c',
        glass: '33404a',
        rows: { "0": { style: 'curtain', bay: 3, frame: 'a8473c', trim: 'a8473c' } }
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[-31.5,-2.3],[-14,-2],[-13,11.8],[-13.2,16.7],[-31.9,16.3]], holes: [] },
      h: 22,
      floors: [4,3.6,3.6,3.6,3.6,3.6],
      face: {
        style: 'ribbon',
        h: 0.52,
        sillAt: 0.3,
        frame: 'a8473c',
        glass: '33404a',
        rows: { "0": { style: 'curtain', bay: 3, frame: 'a8473c', trim: 'a8473c' } }
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { ring: [[8.2,8],[22,6.3],[32,6.5],[31.6,25.1],[7.9,24.5]], holes: [] },
      h: 18.4,
      floors: [4,3.6,3.6,3.6,3.6],
      face: {
        style: 'ribbon',
        h: 0.52,
        sillAt: 0.3,
        frame: 'a8473c',
        glass: '33404a',
        rows: { "0": { style: 'curtain', bay: 3, frame: 'a8473c', trim: 'a8473c' } }
      },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'bands',
      mass: 0,
      ys: [3.55,7.1499999999999995,10.75,14.350000000000001,17.95,21.55,25.150000000000002],
      h: 1.15,
      d: 0.85,
      color: 'b9ae98'
    },
    {
      t: 'bands',
      mass: 1,
      ys: [3.55,7.1499999999999995,10.75,14.350000000000001,17.95,21.55,25.150000000000002,28.75],
      h: 1.15,
      d: 0.85,
      color: 'b9ae98'
    },
    {
      t: 'bands',
      mass: 2,
      ys: [3.55,7.1499999999999995,10.75,14.350000000000001,17.95,21.55],
      h: 1.15,
      d: 0.85,
      color: 'b9ae98'
    },
    {
      t: 'bands',
      mass: 3,
      ys: [3.55,7.1499999999999995,10.75,14.350000000000001,17.95],
      h: 1.15,
      d: 0.85,
      color: 'b9ae98'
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
