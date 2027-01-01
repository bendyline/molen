// Norwegian Olympic Museum: The Norwegian Olympic Museum at Maihaugen in Lillehammer: a long low complex of stepped red brick blocks with flat dark roofs, window bands, a glazed entrance wing and a tall plain hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'norwegian_olympic_museum',
  title: 'Norwegian Olympic Museum',
  anchor: [10.4777825,61.11195893],
  heading: 75.964,
  description: 'The Norwegian Olympic Museum at Maihaugen in Lillehammer: a long low complex of stepped red brick blocks with flat dark roofs, window bands, a glazed entrance wing and a tall plain hall behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 15 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[4.76,23.11],[4.65,21.75],[37.75,19.02],[37.89,20.24],[53.35,19.06],[52.34,6.46],[-56.32,15.87],[-55.28,27.73]]
    },
    {
      ring: [[30.09,7.44],[29.98,6.07],[56.58,3.81],[56.22,-1.34],[62.31,-1.9],[62.1,-4.63],[63.33,-4.77],[64.37,-17.89],[61.19,-17.65],[60.94,-20.83],[41.84,-19.36],[42.09,-16.17],[31,-15.23],[30.72,-18.28],[25.4,-17.82],[25.16,-21.01],[22.74,-20.87],[23.1,-16.32],[21.55,-16.1],[23.26,7.96]]
    },
    { ring: [[48.28,35.78],[47.51,26.37],[38.41,27.06],[38.2,24.93],[-6.54,28.46],[-5.69,39.97]] },
    {
      ring: [[-58.11,8.14],[-4.55,3.83],[-5.95,-14.35],[-11.08,-14.01],[-10.49,-3.89],[-47.05,-0.99],[-47.68,-9.78],[-59.51,-8.87]]
    },
    {
      ring: [[22.82,1.46],[1.72,3.17],[0.35,-14.57],[-0.56,-14.5],[-1.6,-28.14],[-6.79,-27.65],[-7.38,-33.59],[-8.75,-33.49],[-8.08,-27.82],[-12.17,-27.51],[-12.56,-33.1],[-18.93,-32.61],[-18.58,-26.88],[-15.11,-27.05],[-14.13,-13.73],[-5.95,-14.35],[-4.12,8.7],[-1.54,8.46],[-1.43,9.82],[23.26,7.96]]
    },
    {
      ring: [[51.4,-23.06],[50.49,-36.08],[35.8,-34.99],[35.48,-38.5],[24.7,-37.62],[25.19,-30.07],[22.01,-29.82],[22.74,-20.87]]
    },
    { ring: [[23.1,-16.32],[21.91,-32.37],[-1.74,-30.55],[-0.56,-14.5]] },
    { ring: [[22.82,1.46],[21.55,-16.1],[0.35,-14.57],[1.72,3.17]] },
    { ring: [[-47.79,-11.13],[-47.05,-0.99],[-10.49,-3.89],[-11.08,-14.01]] },
    {
      ring: [[24.56,-38.25],[-7.63,-35.59],[-6.79,-27.65],[-1.6,-28.14],[-1.74,-30.55],[21.91,-32.37],[22.01,-29.82],[25.19,-30.07]]
    },
    { ring: [[5.15,27.52],[38.2,24.93],[37.75,19.02],[4.65,21.75]] },
    { ring: [[-56.32,15.87],[-62.37,16.29],[-62.48,15.52],[-64.05,14.68],[-63.14,30.07],[-55.1,29.41]] },
    {
      ring: [[30.72,-18.28],[31,-15.23],[42.09,-16.17],[41.84,-19.36],[48.18,-19.7],[47.9,-22.75],[25.16,-21.01],[25.4,-17.82]]
    },
    { ring: [[-7.83,-33.56],[-8.32,-39.33],[-15.46,-38.74],[-14.97,-32.97]] },
    { ring: [[-12.17,-27.51],[-8.08,-27.82],[-8.75,-33.49],[-12.56,-33.1]] }
  ],
  ground: {
    x: -68.7,
    z: -44.1,
    step: 6,
    nx: 24,
    h: [4.3,4.5,4.7,4.9,5.1,5.3,5.4,5.6,5.8,5.9,6.1,6.3,6.3,6.3,6.4,6.4,6.4,6.5,6.6,6.9,7.2,7.7,8.5,9.3,3.8,4,4.2,4.4,4.6,4.8,4.9,5,5.1,5.2,5.4,5.5,5.5,5.5,5.5,5.5,5.5,5.5,5.8,6.1,6.4,7,7.9,8.7,3.3,3.5,3.7,3.9,4.1,4.2,4.3,4.4,4.5,4.5,4.6,4.7,4.6,4.6,4.6,4.6,4.6,4.6,4.9,5.2,5.6,6.4,7.3,8.2,2.8,3,3.2,3.3,3.5,3.6,3.6,3.7,3.8,3.8,3.8,3.8,3.8,3.8,3.7,3.7,3.7,3.7,4.1,4.4,4.8,5.8,6.7,7.7,2.3,2.5,2.6,2.8,2.9,2.9,3,3,3,3,3,3,2.9,2.9,2.8,2.7,2.7,2.9,3.2,3.6,4.2,5.2,6.1,7.2,1.8,1.9,2,2.2,2.3,2.3,2.3,2.3,2.3,2.2,2.2,2.1,2,2,1.9,1.8,1.8,2,2.4,2.8,3.6,4.6,5.6,6.7,1.2,1.3,1.4,1.5,1.6,1.6,1.6,1.6,1.5,1.4,1.4,1.2,1.1,1,1,0.9,0.9,1.2,1.6,2,2.9,4,5,6.2,0.6,0.7,0.7,0.8,0.8,0.9,0.9,0.8,0.7,0.7,0.5,0.4,0.2,0.1,0.1,0,0.1,0.4,0.8,1.2,2.3,3.4,4.4,5.8,-0.1,0,0,0.1,0.1,0.2,0.2,0.1,0,-0.1,-0.3,-0.5,-0.6,-0.7,-0.8,-0.8,-0.7,-0.4,0,0.6,1.7,2.8,3.9,5.4,-0.8,-0.8,-0.7,-0.7,-0.7,-0.6,-0.6,-0.7,-0.8,-0.9,-1.1,-1.3,-1.5,-1.6,-1.7,-1.7,-1.5,-1.1,-0.8,0,1.1,2.2,3.5,5,-1.5,-1.5,-1.5,-1.4,-1.4,-1.4,-1.5,-1.6,-1.7,-1.8,-2,-2.2,-2.3,-2.4,-2.5,-2.6,-2.2,-1.9,-1.5,-0.5,0.6,1.7,3.1,4.6,-2.4,-2.3,-2.3,-2.2,-2.2,-2.2,-2.3,-2.4,-2.5,-2.6,-2.8,-3,-3.1,-3.2,-3.3,-3.3,-3,-2.6,-2.2,-1.1,0,1.1,2.6,4.2,-3.2,-3.2,-3.1,-3.1,-3.1,-3.1,-3.2,-3.3,-3.3,-3.5,-3.6,-3.8,-3.9,-4,-4.1,-4,-3.6,-3.3,-2.7,-1.6,-0.5,0.7,2.2,3.7,-4,-4,-4,-4,-4,-4,-4.1,-4.1,-4.2,-4.3,-4.5,-4.6,-4.7,-4.7,-4.8,-4.6,-4.3,-3.9,-3.2,-2.1,-1,0.2,1.7,3.3,-4.9,-4.9,-4.9,-4.8,-4.8,-4.9,-5,-5,-5.1,-5.2,-5.3,-5.4,-5.5,-5.5,-5.6,-5.3,-4.9,-4.6,-3.7,-2.6,-1.6,-0.2,1.3,2.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.8,-5.9,-5.9,-6,-6,-6.1,-6.2,-6.2,-6.3,-6.3,-6,-5.6,-5.3,-4.2,-3.2,-2.1,-0.7,0.8,2.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '9a5c48', trim: 'd8d6d0', base: '6c665e', roof: '55595e', glass: '2c3a44', door: '2a3036', wall2: 'b9bcba' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'part:0',
      h: 4,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:1',
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.5 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:2',
      h: 4,
      floors: 1,
      face: { style: 'curtain', bay: 2.4 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:3',
      h: 7.5,
      floors: 2,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.5 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-62.4,16.3],[52.3,6.5],[52.3,4.1],[-4.5,3.8],[-58.1,8.1]] },
      h: 5,
      face: { style: 'ribbon', h: 0.34, sillAt: 0.42 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:4',
      h: 8,
      floors: 2,
      face: { style: 'ribbon', h: 0.34, sillAt: 0.42 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:5',
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.5 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:6',
      h: 14,
      floors: 3,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' },
      courses: [2]
    },
    {
      of: 'part:7',
      h: 8.5,
      floors: 2,
      face: { style: 'ribbon', h: 0.34, sillAt: 0.42 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:8',
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.5 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:9',
      h: 12,
      floors: 3,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' },
      slot: 'wall2'
    },
    {
      of: 'part:10',
      h: 5,
      floors: 1,
      face: { style: 'curtain', bay: 2 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:11',
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.5 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:12',
      h: 4,
      floors: 1,
      face: { style: 'modern', bay: 3.2, w: 1.5, h: 0.5 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:13',
      h: 11,
      floors: 3,
      face: { style: 'slits', bay: 2 },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: 'part:14',
      h: 8.5,
      floors: 2,
      face: 'blank',
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [{"t":"canopy","mass":2,"edge":0,"u":0.5,"depth":2.5,"y":3.2,"w":10,"color":"d8d6d0"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
