// Folly Theater: The Folly Theater in Kansas City, a red brick house of 1900: a pale stone ground floor with arched doors, a stone frontispiece of arched windows rising into a great round-headed arch over the middle of the front, a plain brick side and a low later wing to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'folly_theater',
  title: 'Folly Theater',
  anchor: [-94.5872895,39.1003707],
  heading: -0.040321,
  description: 'The Folly Theater in Kansas City, a red brick house of 1900: a pale stone ground floor with arched doors, a stone frontispiece of arched windows rising into a great round-headed arch over the middle of the front, a plain brick side and a low later wing to the west.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '96503e', trim: 'c3ab88', base: 'c3ab88', roof: '5d5852', glass: '2d353c', door: '4a2a1c', wall2: 'c3ab88' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: { rect: [3.2,10,24.4,24,0] },
      h: 16.6,
      floors: [5.4,4.4,4,2.8],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.3,
        h: 0.55,
        frame: 'd8cbb0',
        surround: 'arch',
        trim: 'c3ab88',
        rows: { "0": { h: 0.7, w: 2.2 }, "1": { h: 0.66 }, "3": { h: 0.42, head: 'flat', surround: 'flat' } }
      },
      faces: {
        "1": {
          style: 'arched',
          bay: 8,
          w: 1.3,
          h: 0.55,
          frame: 'd8cbb0',
          surround: 'arch',
          trim: 'c3ab88',
          rows: { "0": { w: 1.4 }, "3": 'blank' }
        },
        "2": 'blank',
        "3": 'blank'
      },
      courses: [1,3],
      cornice: 'classical',
      corniceScale: 1.4,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [3.2,-8.7,24.4,13.4,0] },
      y: 0.02,
      h: 19.2,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [3.2,10.06,24.6,24.12,0] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.2, w: 2.2, h: 0.76, sillAt: 0.05, frame: '4a2a1c' },
      faces: { "2": 'blank' },
      cornice: 'band',
      base: { h: 0.6, out: 0.1, color: '9c8a70' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.2000000000000006,20.85,13.2,3.6999999999999993,0] },
      y: 5.4,
      h: 11.2,
      floors: [5.6,5.6],
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 2, h: 0.7, n: 3, frame: 'e4dac4' },
      faces: { "2": 'blank' },
      courses: [1],
      cornice: 'classical',
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { ring: [[-15.2,-22],[-1.7,-22],[-1.7,-15.45],[-9.05,-15.45],[-9.05,21.8],[-15.2,21.8]] },
      y: 0.04,
      h: 6.4,
      floors: 1,
      face: 'blank',
      faces: { "4": { style: 'modern', bay: 2.2 } },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 3,
      edge: 0,
      shape: 'arch',
      w: 10,
      h: 4,
      thick: 0.8,
      holes: [{"x":0,"y":0.9,"w":2.2,"h":2.2,"head":"round"}]
    },
    { t: 'window', mass: 3, edge: 0, y: 11.9, w: 2.2, h: 2.2, head: 'round', surround: 'arch' },
    { t: 'balcony', mass: 3, edge: 0, w: 13.2, depth: 0.8, y: 5.5 },
    { t: 'door', mass: 2, edge: 0, x: 22.5, w: 2.2, h: 3.8, head: 'round', steps: 2 },
    { t: 'sign', at: [3.2,22.22], deg: 0, y: 4.45, h: 0.62, text: 'FOLLY THEATER', color: '3a241a' },
    { t: 'box', at: [-8.5,5.8,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,6.6499999999999995,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,7.5,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,8.35,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,9.2,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,10.05,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,10.899999999999999,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,11.75,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,12.6,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,13.45,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,14.3,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [-8.5,15.149999999999999,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,5.8,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,6.6499999999999995,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,7.5,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,8.35,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,9.2,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,10.05,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,10.899999999999999,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,11.75,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,12.6,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,13.45,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,14.3,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,15.149999999999999,22.06], size: [1,0.55,0.14], color: 'c3ab88', near: 1 },
    { t: 'box', at: [14.9,6.2,23.05], size: [0.35,10.2,1.8], color: '33302c' },
    { t: 'sign', at: [14.700000000000001,23.05], deg: 90, y: 7, h: 1.15, text: 'F\nO\nL\nL\nY', color: 'f2e8c8' },
    { t: 'sign', at: [15.1,23.05], deg: -90, y: 7, h: 1.15, text: 'F\nO\nL\nL\nY', color: 'f2e8c8' },
    { t: 'box', at: [16,5.5,3], size: [1.1,0.12,4], color: '2e2a28' },
    { t: 'box', at: [16,9.5,3], size: [1.1,0.12,4], color: '2e2a28' },
    { t: 'box', at: [16,13.5,3], size: [1.1,0.12,4], color: '2e2a28' },
    {
      t: 'rods',
      color: '2e2a28',
      lines: [
        [[16.45,0,9],[16.45,5.5,4.6],0.09],
        [[16.45,5.5,1.4],[16.45,9.5,4.6],0.09],
        [[16.45,9.5,4.6],[16.45,13.5,1.4],0.09],
        [[16.5,6.5,1],[16.5,6.5,5],0.05],
        [[16.5,10.5,1],[16.5,10.5,5],0.05],
        [[16.5,14.5,1],[16.5,14.5,5],0.05]
      ]
    },
    {
      t: 'rods',
      color: '2e2a28',
      lines: [
        [[16.5,5.6,1.05],[16.5,6.5,1.05],0.05],
        [[16.5,5.6,4.95],[16.5,6.5,4.95],0.05],
        [[16.5,9.6,1.05],[16.5,10.5,1.05],0.05],
        [[16.5,9.6,4.95],[16.5,10.5,4.95],0.05],
        [[16.5,13.6,1.05],[16.5,14.5,1.05],0.05],
        [[16.5,13.6,4.95],[16.5,14.5,4.95],0.05]
      ]
    },
    { t: 'flag', at: [13.9,20], y: 16.6, h: 8 }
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
