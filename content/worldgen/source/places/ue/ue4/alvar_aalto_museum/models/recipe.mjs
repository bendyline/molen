// Alvar Aalto Museum: The Alvar Aalto Museum in Jyvaskyla: a white block clad in slender vertical ceramic ribs, a few groups of red-brown framed windows over a plain white base, and a taller windowless part with a glass clerestory.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'alvar_aalto_museum',
  title: 'Alvar Aalto Museum',
  anchor: [25.7310069,62.23346403],
  heading: 26.565,
  description: 'The Alvar Aalto Museum in Jyvaskyla: a white block clad in slender vertical ceramic ribs, a few groups of red-brown framed windows over a plain white base, and a taller windowless part with a glass clerestory.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-17.21,14.93],[18.37,14.87],[23.22,12.44],[18.43,1.93],[17.75,-5.04],[18.81,-5.1],[19.31,-12.5],[4.06,-14.37],[3.81,-12.7],[-3.9,-12.26],[-8.19,-9.02],[-7.76,-6.6],[-23.5,4.54],[-22.87,8.27]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'e6e4da', trim: 'f4f2ea', roof: '8a8a84', base: 'e0ded4', glass: '2c3438', door: '3a2c24' },
  mat: { wall: 'plaster_lime', roof: 'membrane', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      face: 'blank',
      faces: {
        "0": {
          style: 'modern',
          bay: 5.2,
          w: 3,
          h: 0.45,
          sillAt: 0.3,
          lights: [4,1],
          frame: '6a3a2a',
          trim: '6a3a2a',
          rows: { "0": 'blank' }
        },
        "6": {
          style: 'modern',
          bay: 5.2,
          w: 3,
          h: 0.45,
          sillAt: 0.3,
          lights: [4,1],
          frame: '6a3a2a',
          trim: '6a3a2a',
          rows: { "0": {  } }
        }
      },
      pilasters: { bay: 1.15, w: 0.3, d: 0.14, color: 'f8f7f0', y: 3, caps: false, under: -0.2 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [8,1,19,22,0] },
      y: 9,
      h: 4,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 1.15, w: 0.3, d: 0.14, color: 'f8f7f0', caps: false, under: -0.1 },
      roof: { type: 'shed', down: 270, pitch: 8 }
    },
    {
      of: { rect: [-8,3,11,13,0] },
      y: 9,
      h: 2,
      floors: 1,
      face: { style: 'ribbon', h: 0.7, sillAt: 0.15 },
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [{"t":"door","mass":0,"edge":0,"u":0.6,"w":4.5,"h":3.2}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
