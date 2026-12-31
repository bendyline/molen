// Fries Museum: The Fries Museum on the Wilhelminaplein in Leeuwarden: a dark glazed block under a huge flat roof that reaches far out over the square on slim columns, with a warm timber underside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fries_museum',
  title: 'Fries Museum',
  anchor: [5.79453055,53.19953976],
  heading: 6.754,
  description: 'The Fries Museum on the Wilhelminaplein in Leeuwarden: a dark glazed block under a huge flat roof that reaches far out over the square on slim columns, with a warm timber underside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[32.15,22.97],[32.5,-16.7],[15.58,-16.67],[15.61,-22.44],[-19,-22.66],[-19.05,-17.08],[-23.91,-17.04],[-24.08,22.61]]
    },
    { ring: [[16.52,-22.37],[16.7,-37.51],[15.07,-39.12],[-28.92,-39.5],[-28.99,-24.9],[-26.94,-22.8]] }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: '3a3e42', trim: '2e3134', roof: '54575a', base: '3a3a3c', glass: '5a7480', door: '2a2e30' },
  mat: { wall: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 17.6,
      floors: [5,4.2,4.2,4.2],
      face: { style: 'modern', bay: 6, w: 1.6, h: 0.4 },
      faces: {
        "6": { style: 'curtain', bay: 2.2, glass: '9ab4c0', frame: 'c8ccd0' },
        "7": { style: 'curtain', bay: 3, glass: '8aa4b0' }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: 'plan:1',
      h: 11,
      floors: 3,
      face: { style: 'modern', bay: 4 },
      color: '8a5a4a',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-4,-0.2,73,54,0] },
      y: 18,
      h: 0.75,
      floors: 1,
      face: 'blank',
      color: 'a87440',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4,-0.2,70,51,0] },
      y: 18.82,
      h: 0.4,
      floors: 1,
      face: 'blank',
      color: '3a3e42',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'column', at: [-37.5,-23], h: 18.2, r: 0.24, color: '9a6a3a' },
    { t: 'column', at: [-37.5,-11], h: 18.2, r: 0.24, color: '9a6a3a' },
    { t: 'column', at: [-37.5,1], h: 18.2, r: 0.24, color: '9a6a3a' },
    { t: 'column', at: [-37.5,13], h: 18.2, r: 0.24, color: '9a6a3a' },
    { t: 'column', at: [-37.5,23], h: 18.2, r: 0.24, color: '9a6a3a' }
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
