// Negro Leagues Baseball Museum: The 18th and Vine museum building in Kansas City shared by the Negro Leagues Baseball Museum and the American Jazz Museum: red brick blocks, a green-framed glass wing, and a tall brick entrance frame with a white canopy carrying painted figures of musicians before a sunburst.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'negro_leagues_baseball_museum',
  title: 'Negro Leagues Baseball Museum',
  anchor: [-94.562735,39.09158341],
  heading: 2.386,
  description: 'The 18th and Vine museum building in Kansas City shared by the Negro Leagues Baseball Museum and the American Jazz Museum: red brick blocks, a green-framed glass wing, and a tall brick entrance frame with a white canopy carrying painted figures of musicians before a sunburst.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-41.63,14.54],[-43.96,14.4],[-43.66,32.71],[-3.29,32.89],[-3.15,30.79],[16.88,26.94],[17.02,30.42],[18.64,30.35],[18.73,32.43],[44.48,32.75],[44.35,-15.03],[36.23,-14.92],[36.04,-25.35],[33.49,-25.25],[25.99,-32.58],[12.63,-19.27],[12.81,-14.88],[10.97,-14.33],[11.27,-1.59],[7.11,-1.42],[7,-3.96],[-3.2,-3.77],[-2.94,2.48],[-8.73,2.5],[-10.1,-2.32],[-43.67,4.41]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 4,
  tone: { wall: '8e4c40', trim: '3f6b5c', roof: '64615d', base: '6e5a52', glass: '3d5a5e', door: '33423e' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.4,
      floors: 2,
      face: { style: 'georgian', bay: 4.4, w: 1.9, h: 0.5, lights: [2,2], frame: '2f3d3a', surround: 'lintel' },
      faces: {
        "2": { style: 'curtain', frame: '3f6b5c', trim: '3f6b5c', glass: '45686a' },
        "3": { style: 'curtain', frame: '3f6b5c', glass: '45686a' },
        "4": 'blank'
      },
      base: { h: 0.5, out: 0.08 },
      cornice: 'band',
      corniceColor: '6f3b33',
      roof: { type: 'flat', parapet: 0.8, coping: true }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [7,32.4],
      w: 18.6,
      h: 13.6,
      thick: 1.4,
      color: '8e4c40',
      arches: [{"w":10,"h":11.6,"head":"flat"}],
      trim: '6f3b33'
    },
    { t: 'box', at: [-2,0,30.2], size: [0.5,13.5,3.4], color: '8e4c40' },
    { t: 'box', at: [16,0,30.2], size: [0.5,13.5,3.4], color: '8e4c40' },
    { t: 'box', at: [1.8499999999999996,0,33.15], size: [0.45,11.8,0.25], color: '3f6b5c' },
    { t: 'box', at: [12.15,0,33.15], size: [0.45,11.8,0.25], color: '3f6b5c' },
    { t: 'box', at: [7,11.6,33.15], size: [10.75,0.45,0.25], color: '3f6b5c' },
    { t: 'box', near: 1, at: [4,0.1,30.9], size: [1.75,3.2,0.14], slot: 'glass' },
    { t: 'box', near: 1, at: [6,0.1,30.9], size: [1.75,3.2,0.14], slot: 'glass' },
    { t: 'box', near: 1, at: [8,0.1,30.9], size: [1.75,3.2,0.14], slot: 'glass' },
    { t: 'box', near: 1, at: [10,0.1,30.9], size: [1.75,3.2,0.14], slot: 'glass' },
    { t: 'box', at: [7,0,30.5], size: [10.4,4.6,0.5], color: '4a5c57' },
    { t: 'box', at: [7,3.5,31.2], size: [8.6,0.7,0.2], color: 'b59a55' },
    { t: 'box', at: [7,4.5,32.7], size: [10.2,1.1,3.4], color: 'e6e4de' },
    { t: 'box', at: [7,5.6,31], size: [7.989993742175272,0.6,0.2], color: 'ddd3b8' },
    { t: 'box', at: [7,6.199999999999999,31], size: [7.83836717690617,0.6,0.2], color: 'e9e2cc' },
    { t: 'box', at: [7,6.8,31], size: [7.493997598078078,0.6,0.2], color: 'ddd3b8' },
    { t: 'box', at: [7,7.3999999999999995,31], size: [6.928203230275509,0.6,0.2], color: 'e9e2cc' },
    { t: 'box', at: [7,8,31], size: [6.079473661428265,0.6,0.2], color: 'ddd3b8' },
    { t: 'box', at: [7,8.6,31], size: [4.799999999999999,0.6,0.2], color: 'e9e2cc' },
    { t: 'box', at: [7,9.2,31], size: [2.4979991993593598,0.6,0.2], color: 'ddd3b8' },
    {
      t: 'rods',
      near: 1,
      color: '2e3432',
      lines: [
        [[7,5.7,31.25],[2.4729902906946943,7.957832250954031,31.25],0.08],
        [[7,5.7,31.25],[3.535176772185917,9.87193000900063,31.25],0.08],
        [[7,5.7,31.25],[5.12485118141106,11.150889241816593,31.25],0.08],
        [[7,5.7,31.25],[7,11.5,31.25],0.08],
        [[7,5.7,31.25],[8.87514881858894,11.150889241816593,31.25],0.08],
        [[7,5.7,31.25],[10.464823227814083,9.871930009000632,31.25],0.08],
        [[7,5.7,31.25],[11.527009709305306,7.957832250954031,31.25],0.08]
      ]
    },
    {
      t: 'statue',
      near: 1,
      at: [3,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: 'b4453a',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: 'b4453a',
      arms: 'out',
      wear: 'suit',
      woman: false,
      detail: 0.8
    },
    {
      t: 'statue',
      near: 1,
      at: [4.33,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: 'd9c8a0',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: 'd9c8a0',
      arms: 'raise',
      wear: 'dress',
      woman: true,
      detail: 0.8
    },
    {
      t: 'statue',
      near: 1,
      at: [5.66,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: 'e0b32e',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: 'e0b32e',
      arms: 'out',
      wear: 'suit',
      woman: false,
      detail: 0.8
    },
    {
      t: 'statue',
      near: 1,
      at: [6.99,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: '3d4f7a',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: '3d4f7a',
      arms: 'bent',
      wear: 'suit',
      woman: false,
      hat: 'brim',
      detail: 0.8
    },
    {
      t: 'statue',
      near: 1,
      at: [8.32,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: 'a8423c',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: 'a8423c',
      arms: 'out',
      wear: 'dress',
      woman: true,
      detail: 0.8
    },
    {
      t: 'statue',
      near: 1,
      at: [9.65,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: '5c4636',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: '5c4636',
      arms: 'raise',
      wear: 'suit',
      woman: false,
      detail: 0.8
    },
    {
      t: 'statue',
      near: 1,
      at: [10.98,33.2],
      y: 5.6,
      h: 3,
      pedestal: [0,0],
      deg: 0,
      cloth: 'c9a878',
      skin: '8a5a3c',
      hairColor: '231a14',
      shoes: '26211d',
      color: 'c9a878',
      arms: 'bent',
      wear: 'suit',
      woman: false,
      detail: 0.8
    },
    { t: 'box', near: 1, at: [-0.20000000000000018,3.4,33.18], size: [3,0.5,0.12], color: 'b59a55' },
    { t: 'box', near: 1, at: [-0.20000000000000018,2.6,33.18], size: [3,0.5,0.12], color: 'b59a55' },
    { t: 'box', near: 1, at: [14.2,3.4,33.18], size: [3,0.5,0.12], color: 'b59a55' },
    { t: 'box', near: 1, at: [14.2,2.6,33.18], size: [3,0.5,0.12], color: 'b59a55' },
    { t: 'box', at: [-13,6.2,33.2], size: [2.8,2.8,0.2], color: 'a2352f' },
    { t: 'box', at: [-13,6.8,33.36], size: [1.6,1.6,0.14], color: 'd9d4c6' }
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
