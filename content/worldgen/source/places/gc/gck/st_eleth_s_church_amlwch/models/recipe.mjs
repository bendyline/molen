// St Eleth's Church, Amlwch: St Eleth's Church at Amlwch: a church of about 1800 in grey-green rubble with pale stone dressings, a square west tower standing forward of the low gable, with a red pointed door, a round window, a clock, arched louvres and a balustraded top, between two tall traceried windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_eleth_s_church_amlwch',
  title: 'St Eleth\'s Church, Amlwch',
  anchor: [-4.34499672,53.41033154],
  heading: 72.89727103,
  description: 'St Eleth\'s Church at Amlwch: a church of about 1800 in grey-green rubble with pale stone dressings, a square west tower standing forward of the low gable, with a red pointed door, a round window, a clock, arched louvres and a balustraded top, between two tall traceried windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '82847c', trim: 'b4b2a6', roof: '50545c', base: '6f716a', glass: '333b46', door: '7a2c2c' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.1,-0.9,17,25.6,0] },
      h: 9,
      floors: 1,
      face: {
        style: 'gothic',
        w: 2,
        h: 0.68,
        sillAt: 0.18,
        head: 'pointed',
        surround: 'arch',
        trim: 'b4b2a6',
        frame: 'e0ded4',
        lights: [3,4],
        bay: 5.6
      },
      faces: {
        "0": {
          style: 'gothic',
          w: 2,
          h: 0.68,
          sillAt: 0.18,
          head: 'pointed',
          surround: 'arch',
          trim: 'b4b2a6',
          frame: 'e0ded4',
          lights: [3,4],
          bay: 5.6,
          skip: [1],
          n: 3
        },
        "2": 'blank'
      },
      base: { h: 0.7, out: 0.2 },
      quoins: 'b4b2a6',
      cornice: 'simple',
      corniceColor: 'b4b2a6',
      roof: { type: 'gable', pitch: 23, dir: 90, over: 0.3, gableColor: '82847c', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.1,11.4],
      w: 5.6,
      d: 5,
      h: 19.5,
      y: 0.02,
      stages: [1.5,0.8,1],
      belfry: { n: 1, w: 1.8, h: 3, head: 'round' },
      clock: false,
      quoins: 'b4b2a6',
      top: 'flat',
      color: '82847c'
    },
    { t: 'box', at: [-0.1,14.6,11.4], size: [6.2,0.4,5.6], color: 'b4b2a6' },
    { t: 'box', at: [-0.1,19.4,11.4], size: [6.2,0.4,5.6], color: 'b4b2a6' },
    {
      t: 'turned',
      at: [-2.7,9.100000000000001],
      layers: [[19.7,0.3],[20.7,0.22],[20.9,0.34],[21.5,0.05]],
      color: 'b4b2a6',
      n: 8
    },
    { t: 'turned', at: [-2.7,13.7], layers: [[19.7,0.3],[20.7,0.22],[20.9,0.34],[21.5,0.05]], color: 'b4b2a6', n: 8 },
    {
      t: 'turned',
      at: [2.5,9.100000000000001],
      layers: [[19.7,0.3],[20.7,0.22],[20.9,0.34],[21.5,0.05]],
      color: 'b4b2a6',
      n: 8
    },
    { t: 'turned', at: [2.5,13.7], layers: [[19.7,0.3],[20.7,0.22],[20.9,0.34],[21.5,0.05]], color: 'b4b2a6', n: 8 },
    { t: 'wall', path: [[-2.7,9.1],[2.5,9.1]], y: 19.8, h: 0.7, thick: 0.2, color: 'b4b2a6', near: 1 },
    { t: 'wall', path: [[-2.7,13.7],[2.5,13.7]], y: 19.8, h: 0.7, thick: 0.2, color: 'b4b2a6', near: 1 },
    { t: 'wall', path: [[-2.7,9.1],[-2.7,13.7]], y: 19.8, h: 0.7, thick: 0.2, color: 'b4b2a6', near: 1 },
    { t: 'wall', path: [[2.5,9.1],[2.5,13.7]], y: 19.8, h: 0.7, thick: 0.2, color: 'b4b2a6', near: 1 },
    { t: 'rods', lines: [[[-0.1,19.6,11.4],[-0.1,23,11.4],0.07]], color: '3c3c38' },
    { t: 'door', at: [-0.1,13.95], w: 2, h: 3.4, head: 'pointed', surround: 'arch', trim: 'b4b2a6' },
    { t: 'rose', at: [-0.1,13.96], y: 7, r: 1.1, petals: 8 },
    { t: 'clock', at: [-0.1,13.97], y: 12.6, r: 0.8 }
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
