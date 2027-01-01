// Keutsang Hermitage: Hillside hermitage above Lhasa: flat-roofed whitewashed Tibetan buildings in steps, with maroon parapet bands, black window frames and a taller hall crowned by a yellow upper storey.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'keutsang_hermitage',
  title: 'Keutsang Hermitage',
  anchor: [91.1489185,29.7025539],
  heading: -0.12217304763960307,
  description: 'Hillside hermitage above Lhasa: flat-roofed whitewashed Tibetan buildings in steps, with maroon parapet bands, black window frames and a taller hall crowned by a yellow upper storey.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36.9,
    z: -32.2,
    step: 6,
    nx: 10,
    h: [26.6,20.9,15.7,10.7,4.4,-1.6,-8.2,-16.6,-25.3,-34.6,21.3,16.8,13.4,10.4,5.2,0.5,-4.8,-12.9,-20.9,-29.7,19.9,16,12.9,9.7,6.1,2.7,-0.8,-8.2,-15.3,-23.8,19.6,15.6,12.3,9.1,6.5,4.5,2.9,-3.6,-10,-17.8,19.1,15.1,11.6,8,5.6,4,2.5,-3.1,-9.3,-15.8,18.4,14.3,10.3,6.1,3.4,2.1,0.8,-3.6,-9,-14.3,17.6,13.6,9.1,4.4,1.1,0,-1,-4.6,-10.3,-16,16.1,11.9,6.5,1,-3.7,-6,-8.5,-12.6,-18.4,-24.1,11.7,7.7,2.1,-3.8,-9.4,-12.7,-16.2,-20.7,-26.4,-32.2,7.3,3.4,-2.3,-8.5,-14.9,-19.2,-23.6,-28.4,-34.1,-39.8]
  }
};

const design = {
  deg: 0,
  front: 0,
  tone: { wall: 'e8e3d6', trim: '2a2320', roof: 'b4aa98', base: 'a89e8c', glass: '2c2a2c', door: '5a2a1c' },
  mat: { wall: 'plaster_lime', trim: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-14.294,-9.277,13,8,-35] },
      h: 11.6,
      floors: 4,
      color: 'e8e3d6',
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.25,
        h: 0.56,
        sillAt: 0.22,
        surround: 'lintel',
        head: 'flat',
        lights: [2,2],
        frame: '6e2a1c',
        trim: '231d1a',
        glass: '2c2a2c'
      },
      base: { h: 0.5, color: 'a89e8c' },
      cornice: 'corbel',
      corniceColor: '8a3a26',
      roof: { type: 'flat', parapet: 0.9, coping: 'e8c06a', color: 'b4aa98' }
    },
    {
      of: { rect: [-23.427,3.832,17,7,-35] },
      h: 6.6,
      floors: 2,
      color: 'e8e3d6',
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.25,
        h: 0.56,
        sillAt: 0.22,
        surround: 'lintel',
        head: 'flat',
        lights: [2,2],
        frame: '6e2a1c',
        trim: '231d1a',
        glass: '2c2a2c'
      },
      base: { h: 0.5, color: 'a89e8c' },
      cornice: 'corbel',
      corniceColor: '8a3a26',
      roof: { type: 'flat', parapet: 0.9, coping: 'e8c06a', color: 'b4aa98' }
    },
    {
      of: { rect: [-9.173,-3.707,9,6,-35] },
      h: 7.4,
      floors: 2,
      color: 'e8e3d6',
      face: {
        style: 'classical',
        bay: 2.2,
        w: 1.25,
        h: 0.56,
        sillAt: 0.22,
        surround: 'lintel',
        head: 'flat',
        lights: [2,2],
        frame: '6e2a1c',
        trim: '231d1a',
        glass: '2c2a2c'
      },
      base: { h: 0.5, color: 'a89e8c' },
      cornice: 'corbel',
      corniceColor: '8a3a26',
      roof: { type: 'flat', parapet: 0.9, coping: 'e8c06a', color: 'b4aa98' }
    },
    {
      of: { rect: [-0.081,-12.515,14,7,-35] },
      h: 6.4,
      floors: 2,
      color: 'e8e3d6',
      face: {
        style: 'classical',
        bay: 2.6,
        w: 1.25,
        h: 0.56,
        sillAt: 0.22,
        surround: 'lintel',
        head: 'flat',
        lights: [2,2],
        frame: '6e2a1c',
        trim: '231d1a',
        glass: '2c2a2c'
      },
      base: { h: 0.5, color: 'a89e8c' },
      cornice: 'corbel',
      corniceColor: '8a3a26',
      roof: { type: 'flat', parapet: 0.9, coping: 'e8c06a', color: 'b4aa98' }
    },
    {
      of: { rect: [3.973,-23.288,7,5,-35] },
      h: 5,
      floors: 1,
      color: 'e8e3d6',
      face: {
        style: 'classical',
        bay: 3,
        w: 1.25,
        h: 0.56,
        sillAt: 0.22,
        surround: 'lintel',
        head: 'flat',
        lights: [2,2],
        frame: '6e2a1c',
        trim: '231d1a',
        glass: '2c2a2c'
      },
      base: { h: 0.5, color: 'a89e8c' },
      cornice: 'corbel',
      corniceColor: '8a3a26',
      roof: { type: 'flat', parapet: 0.9, coping: 'e8c06a', color: 'b4aa98' }
    },
    {
      of: { rect: [-14.294,-9.277,7,5,-35] },
      y: 11.6,
      h: 3,
      floors: 1,
      color: 'c99a3c',
      face: {
        style: 'classical',
        bay: 2.2,
        w: 1.25,
        h: 0.56,
        sillAt: 0.22,
        surround: 'lintel',
        head: 'flat',
        lights: [2,2],
        frame: '6e2a1c',
        trim: '231d1a',
        glass: '2c2a2c'
      },
      cornice: 'corbel',
      corniceColor: '8a3a26',
      roof: { type: 'flat', parapet: 0.6, coping: 'e8c06a' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [11.55], h: 0.75, out: 0.07, color: '74301f' },
    { t: 'bands', near: 1, mass: 0, ys: [11.35], h: 0.14, out: 0.16, color: 'e8c06a' },
    { t: 'bands', mass: 1, ys: [6.55], h: 0.75, out: 0.07, color: '74301f' },
    { t: 'bands', near: 1, mass: 1, ys: [6.35], h: 0.14, out: 0.16, color: 'e8c06a' },
    { t: 'bands', mass: 2, ys: [7.35], h: 0.75, out: 0.07, color: '74301f' },
    { t: 'bands', near: 1, mass: 2, ys: [7.15], h: 0.14, out: 0.16, color: 'e8c06a' },
    { t: 'bands', mass: 3, ys: [6.35], h: 0.75, out: 0.07, color: '74301f' },
    { t: 'bands', near: 1, mass: 3, ys: [6.15], h: 0.14, out: 0.16, color: 'e8c06a' },
    { t: 'bands', mass: 4, ys: [4.95], h: 0.75, out: 0.07, color: '74301f' },
    { t: 'bands', near: 1, mass: 4, ys: [4.75], h: 0.14, out: 0.16, color: 'e8c06a' },
    { t: 'box', at: [-7.395,7.4,-1.167], size: [4.6,1.3,0.12], deg: -35, color: 'c99a3c' },
    {
      t: 'turned',
      at: [-14.294,-9.277],
      layers: [[14.6,0.28],[15.5,0.42],[16.2,0.14],[16.7,0.05]],
      n: 8,
      deg: 22.5,
      color: 'c8a038'
    },
    {
      t: 'turned',
      at: [-15.523,-5.975],
      layers: [[14.6,0.28],[15.5,0.42],[16.2,0.14],[16.7,0.05]],
      n: 8,
      deg: 22.5,
      color: 'c8a038'
    },
    {
      t: 'turned',
      at: [-10.772,-9.302],
      layers: [[14.6,0.28],[15.5,0.42],[16.2,0.14],[16.7,0.05]],
      n: 8,
      deg: 22.5,
      color: 'c8a038'
    },
    {
      t: 'wall',
      path: [[-28.464,14.073],[-11.753,4.814],[0.78,-5.183],[8.07,-13.949]],
      thick: 0.8,
      h: 2.6,
      color: 'a39884'
    },
    { t: 'wall', path: [[3.564,-16.898],[8.396,-23.944],[5.528,-28.04]], thick: 0.6, h: 2.4, color: 'd8d3c6' }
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
