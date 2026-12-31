// El Museo del Barrio: El Museo del Barrio in the Heckscher Building on Fifth Avenue: a tall red brick block with two wings around an entrance court, a pale limestone base with arched openings and a top storey of round-headed windows under a cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'el_museo_del_barrio',
  title: 'El Museo del Barrio',
  anchor: [-73.95137289,40.79309566],
  heading: -61.144,
  description: 'El Museo del Barrio in the Heckscher Building on Fifth Avenue: a tall red brick block with two wings around an entrance court, a pale limestone base with arched openings and a top storey of round-headed windows under a cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.29,30.77],[10.54,6.88],[15.7,6.88],[15.55,25.8],[30.83,25.9],[31.21,-30.07],[12.29,-30.22],[12.38,-10.4],[-11.59,-10.35],[-11.48,-30.29],[-30.61,-30.32],[-30.89,25.83],[-15.41,25.82],[-15.25,6.9],[-10.1,6.89],[-10.36,30.78]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: '8a5b47', wall2: 'd6cebd', trim: 'ddd5c4', roof: '807d76', base: 'b4aa98', glass: '2c363f', door: '2e2a28' },
  mat: { wall: 'brick', wall2: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 35.4,
      floors: [5,4.6,3.6,3.6,3.6,3.6,3.6,3.4,4.4],
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 1.5,
        h: 0.62,
        lights: [2,2],
        surround: 'flat',
        trim: 'ddd5c4',
        frame: 'e8e4da',
        rows: { "0": 'blank', "1": 'blank', "8": { style: 'arched', bay: 3.8, w: 1.6, h: 0.7, surround: 'arch' } }
      },
      courses: [2,8],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.2, coping: 'ddd5c4' }
    },
    {
      of: 'plan',
      grow: 0.14,
      h: 9.6,
      floors: [5,4.6],
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 3.8,
        w: 2,
        h: 0.7,
        surround: 'arch',
        rows: { "1": { head: 'flat', h: 0.6, surround: 'flat' } }
      },
      base: { h: 1, out: 0.12 },
      cornice: 'band',
      roof: { type: 'none' }
    }
  ],
  parts: [
    { t: 'box', at: [0,0,-14.4], size: [23,4.4,7.6], deg: 0, color: 'b9b2a4' },
    { t: 'box', at: [0,0.3,-18.22], size: [20,3.2,0.14], deg: 0, color: '3a5660' },
    { t: 'box', at: [0,4.4,-17.9], size: [18,0.3,0.3], deg: 0, color: '6a7a80' },
    { t: 'box', at: [-7,4.7,-17.9], size: [2.1,2,0.22], deg: 0, color: '5f8a82' },
    { t: 'box', at: [-4.2,4.7,-17.9], size: [2.1,2.4,0.22], deg: 0, color: '5f8a82' },
    { t: 'box', at: [-1.4,4.7,-17.9], size: [2.1,2,0.22], deg: 0, color: '5f8a82' },
    { t: 'box', at: [1.4,4.7,-17.9], size: [2.1,2.4,0.22], deg: 0, color: '5f8a82' },
    { t: 'box', at: [4.2,4.7,-17.9], size: [2.1,2,0.22], deg: 0, color: '5f8a82' },
    { t: 'box', at: [7,4.7,-17.9], size: [2.1,2.4,0.22], deg: 0, color: '5f8a82' },
    { t: 'balustrade', mass: 0, edges: [5,9], kind: 'iron', y: 35.4 }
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
