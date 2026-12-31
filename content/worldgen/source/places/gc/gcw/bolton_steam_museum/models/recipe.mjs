// Bolton Steam Museum: Bolton Steam Museum: a tall red brick mill store with twin low gables, each with a round window, long walls of arched mill windows between brick piers, and a small brick annexe before the end wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bolton_steam_museum',
  title: 'Bolton Steam Museum',
  anchor: [-2.45481758,53.58481903],
  heading: -56.889,
  description: 'Bolton Steam Museum: a tall red brick mill store with twin low gables, each with a round window, long walls of arched mill windows between brick piers, and a small brick annexe before the end wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8c5242', roof: '50555c', base: '5c463c', trim: 'b0a48c', glass: '303a40', door: '4a3830' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-30.1,11.1],[-28.6,0.3],[25.1,0.3],[25.1,10.2]] },
      h: 11.4,
      floors: [4,7],
      face: {
        style: 'mill',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        trim: '6e3e34',
        frame: 'd8d4c8',
        lights: [2,4],
        rows: {
          "1": {
            style: 'mill',
            bay: 4.2,
            w: 1.5,
            h: 0.62,
            sillAt: 0.22,
            head: 'round',
            surround: 'arch',
            trim: '6e3e34',
            frame: 'd8d4c8',
            lights: [2,4]
          }
        }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, over: 0.15, gableColor: '8c5242', dir: 0, maxGable: 14 },
      faces: {
        "0": {
          style: 'mill',
          bay: 4.2,
          w: 1.5,
          h: 0.6,
          sillAt: 0.22,
          head: 'segment',
          surround: 'arch',
          trim: '6e3e34',
          frame: 'd8d4c8',
          lights: [2,4],
          rows: {
            "1": {
              style: 'mill',
              bay: 4.2,
              w: 1.5,
              h: 0.62,
              sillAt: 0.22,
              head: 'round',
              surround: 'arch',
              trim: '6e3e34',
              frame: 'd8d4c8',
              lights: [2,4]
            }
          }
        },
        "1": { style: 'mill', bay: 3.2, w: 1.3, h: 0.4, head: 'segment', surround: 'lintel', trim: '6e3e34', frame: 'c8c4b8' },
        "3": { style: 'mill', bay: 3.2, w: 1.3, h: 0.4, head: 'segment', surround: 'lintel', trim: '6e3e34', frame: 'c8c4b8' }
      }
    },
    {
      of: { ring: [[-28.6,0.3],[-27.1,-9.3],[24.8,-10.4],[25.1,0.3]] },
      h: 11.4,
      floors: [4,7],
      face: {
        style: 'mill',
        bay: 4.2,
        w: 1.5,
        h: 0.6,
        sillAt: 0.22,
        head: 'segment',
        surround: 'arch',
        trim: '6e3e34',
        frame: 'd8d4c8',
        lights: [2,4],
        rows: {
          "1": {
            style: 'mill',
            bay: 4.2,
            w: 1.5,
            h: 0.62,
            sillAt: 0.22,
            head: 'round',
            surround: 'arch',
            trim: '6e3e34',
            frame: 'd8d4c8',
            lights: [2,4]
          }
        }
      },
      base: { h: 0.5, out: 0.06 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 24, over: 0.15, gableColor: '8c5242', dir: 0, maxGable: 14 },
      faces: {
        "0": { style: 'mill', bay: 3.2, w: 1.3, h: 0.4, head: 'segment', surround: 'lintel', trim: '6e3e34', frame: 'c8c4b8' },
        "3": { style: 'mill', bay: 3.2, w: 1.3, h: 0.4, head: 'segment', surround: 'lintel', trim: '6e3e34', frame: 'c8c4b8' }
      },
      y: 0.01
    },
    {
      of: { rect: [27.6,1.3,5.199999999999999,9.8,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 20, over: 0.12, dir: 0, gableColor: '8c5242' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'rose', at: [25.16,5.2], deg: -90, y: 10.9, r: 1.25, petals: 8 },
    { t: 'rose', at: [25.16,-5.1], deg: -90, y: 10.9, r: 1.25, petals: 8 },
    { t: 'door', mass: 2, edge: 0, w: 1.6, h: 2.5, color: '4a3830' },
    { t: 'fins', mass: 0, edges: [3], bay: 4.2, w: 0.55, d: 0.22, h: 10.8, color: '8c5242' },
    { t: 'rods', lines: [[[26,5,-2],[26,8.2,-2],0.18],[[26,5,-0.8],[26,7.6,-0.8],0.14]], color: '6a6c6a' }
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
