// NTNU University Museum: The 1860s museum building of the Royal Norwegian Society of Sciences and Letters in Trondheim, part of the NTNU University Museum: cream-yellow render, round-arched windows, a corbelled cornice and a middle bay with a three-arched entrance under the society's name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ntnu_university_museum',
  title: 'NTNU University Museum',
  anchor: [10.3865499,63.4290306],
  heading: -0.067192,
  description: 'The 1860s museum building of the Royal Norwegian Society of Sciences and Letters in Trondheim, part of the NTNU University Museum: cream-yellow render, round-arched windows, a corbelled cornice and a middle bay with a three-arched entrance under the society\'s name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-8.78,-6.23],[-8.88,-3.69],[-6.2,-3.73],[-6.15,7.11],[-16.45,7.13],[-16.54,19.72],[14.78,19.62],[14.74,7.17],[4.56,7.05],[4.63,4.1],[5.56,4.04],[5.66,3.5],[9.82,3.62],[9.84,0.01],[5.56,0.03],[5.67,-0.38],[4.59,-0.45],[4.6,-6.2],[25.22,-6.25],[25.2,-18.43],[4.59,-18.38],[4.61,-20.12],[-6.24,-20.2],[-6.24,-18.19],[-26.85,-18.14],[-26.85,-6.23]]
    }
  ],
  parts: []
};

const design = {
  front: 21,
  tone: { wall: 'd6c795', trim: 'e2d8b4', base: '6e645e', roof: '6a6f74', glass: '3a4652', door: '3a2a22' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: [5,5.4],
      base: { h: 1.1, out: 0.14 },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'e2d8b4',
      face: {
        style: 'arched',
        bay: 3.5,
        w: 1.35,
        h: 0.62,
        sillAt: 0.2,
        lights: [2,4],
        surround: 'arch',
        trim: 'e2d8b4',
        frame: '8a4a40',
        rows: { "1": { h: 0.68, sillAt: 0.1 } }
      },
      faces: {
        "21": { style: 'arched', n: 5, w: 1.25, h: 0.6, sillAt: 0.2, surround: 'arch', frame: '8a4a40', rows: { "0": 'blank' } }
      },
      roof: { type: 'gable', pitch: 20, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edge: 21,
      depth: 1.1,
      h: 4.9,
      bay: 3,
      w: 2.2,
      open: 3.9,
      thick: 0.45,
      head: 'round',
      color: 'd6c795',
      roof: 'e2d8b4'
    },
    { t: 'door', mass: 0, edge: 21, y: 1, w: 2, h: 3.3, head: 'round', color: '3a2a22' },
    { t: 'window', mass: 0, edge: 21, x: 2.2, y: 1.6, w: 1.2, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 21, x: 8.7, y: 1.6, w: 1.2, h: 2.4, head: 'round' },
    {
      t: 'sign',
      at: [-0.8,-21.52],
      deg: 180,
      y: 5.3,
      h: 0.34,
      text: 'DET KONGELIGE NORSKE VIDENSKABERS SELSKAB',
      color: '4a463c',
      board: 'e2d8b4',
      w: 10
    },
    { t: 'sign', at: [-0.8,-21.56], deg: 180, y: 4.45, h: 0.38, text: 'MUSEUM', color: '4a463c' },
    { t: 'clock', mass: 0, edge: 21, y: 6.2, r: 0.5 },
    { t: 'steps', at: [-0.8,-22.4], deg: 180, n: 5, w: 9, h: 1, out: 0.5 },
    { t: 'chimneys', at: [[-20,-12,15,0.8,0.8],[18,-12,15,0.8,0.8],[0,13,15,0.8,0.8]] }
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
