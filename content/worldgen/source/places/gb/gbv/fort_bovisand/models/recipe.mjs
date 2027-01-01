// Fort Bovisand: Fort Bovisand: a low curved range of granite casemates facing Plymouth Sound, with a row of broad arched gun ports, brick-arched bays towards the yard, a flat roof and a square tower at the eastern end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_bovisand',
  title: 'Fort Bovisand',
  anchor: [-4.12662198,50.33663171],
  heading: 35.53767779,
  description: 'Fort Bovisand: a low curved range of granite casemates facing Plymouth Sound, with a row of broad arched gun ports, brick-arched bays towards the yard, a flat roof and a square tower at the eastern end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b4a48a', trim: 'cfc3aa', roof: '6e6e68', base: '857a68' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', base: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-68.3,-24.2],[-69.1,-17.8],[-68.1,-11.4],[-64.7,-0.8],[-56.5,11],[-47.8,16.7],[-39.2,21.1],[-30.8,23.1],[-22,23.8],[-3.2,24.9],[11.4,23.1],[26.3,20],[49.5,10.2],[58.3,3.9],[63.3,-2.9],[68.2,-13.4],[69.5,-21.2],[56.2,-24.3],[52,-11.5],[45.6,-4.4],[23.3,4.3],[8.1,8],[4.3,9.9],[-24.9,8.8],[-34.1,7.6],[-47.6,0.4],[-52.2,-7.3],[-55.2,-19.7],[-59.1,-23.5]]
      },
      h: 7,
      floors: 1,
      face: {
        style: 'arched',
        bay: 7,
        w: 4.2,
        h: 0.55,
        sillAt: 0.2,
        head: 'segment',
        surround: 'arch',
        trim: 'd0c4ac',
        frame: '4a463e',
        glass: '26241f',
        lights: [1,1],
        edge: 0.3
      },
      faces: {
        "16": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "17": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "18": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "19": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "20": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "21": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "22": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "23": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "24": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "25": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "26": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "27": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        },
        "28": {
          style: 'arched',
          bay: 6.2,
          w: 4.4,
          h: 0.78,
          sillAt: 0,
          head: 'segment',
          surround: 'arch',
          trim: '95644e',
          frame: '8c8a82',
          glass: '32302c',
          lights: [3,2],
          edge: 0.3
        }
      },
      base: { h: 1.6, out: 0.35 },
      cornice: 'band',
      corniceColor: 'cfc3aa',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { rect: [53,-19,11,8,-20] },
      y: 0.02,
      h: 10.5,
      floors: [5,5],
      color: '95644e',
      face: { style: 'georgian', bay: 3, w: 1, h: 0.45 },
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [57,8,-18], size: [4.2,10,4.2], deg: -20, color: '95644e' },
    { t: 'box', at: [57,18,-18], size: [4.8,0.7,4.8], deg: -20, color: 'cfc3aa', slot: 'trim' },
    { t: 'box', at: [-40,7,14.5], size: [9,1.1,5.5], color: '7d7c74', deg: 0 },
    { t: 'box', at: [-10,7,17.5], size: [9,1.1,5.5], color: '7d7c74', deg: 0 },
    { t: 'box', at: [22,7,14.5], size: [9,1.1,5.5], color: '7d7c74', deg: 0 },
    { t: 'chimneys', at: [[-55,1,9.6,1,1],[-25,15,9.6,1,1],[5,17,9.6,1,1],[38,10,9.6,1,1]], color: 'a89a80' }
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
