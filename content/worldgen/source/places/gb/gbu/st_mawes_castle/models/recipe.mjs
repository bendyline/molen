// St Mawes Castle: St Mawes Castle on Carrick Roads: three low round bastions set like a clover leaf round a taller round tower of grey stone, with wide gun ports, carved string courses, crenellated parapets and a small domed lantern turret on top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mawes_castle',
  title: 'St Mawes Castle',
  anchor: [-5.0237718,50.155409],
  heading: 305,
  description: 'St Mawes Castle on Carrick Roads: three low round bastions set like a clover leaf round a taller round tower of grey stone, with wide gun ports, carved string courses, crenellated parapets and a small domed lantern turret on top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[10.58,-0.67],[11.61,-1.86],[12.62,-4.43],[12.67,-7.03],[11.86,-9.5],[10.55,-11.39],[8.34,-12.87],[5.72,-13.61],[2.92,-13.29],[0.66,-12.17],[-2.59,-7.79],[-4.72,-8.17],[-9.31,-7.06],[-11.01,-5.16],[-12.17,-2.48],[-12.06,0.01],[-11.21,2.22],[-8.55,5.03],[-6.21,5.71],[-3.13,5.44],[-2.54,8.28],[-1.53,10.39],[0.37,12.1],[2.67,13.05],[5.12,13.2],[7.44,12.52],[9.98,10.49],[11.06,8.35],[11.48,5.95]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 0,
  tone: { wall: '938c80', base: '80796e', trim: 'b7ae9d', glass: '1f2224' },
  mat: { wall: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: {
        style: 'arched',
        bay: 7,
        w: 1.2,
        h: 0.34,
        head: 'segment',
        surround: 'arch',
        trim: 'b7ae9d',
        frame: '6d665c',
        glass: '17130f'
      },
      base: { h: 1.6, out: 0.5, color: '80796e' },
      courses: [1],
      cornice: 'corbel',
      corniceColor: 'b7ae9d',
      roof: { type: 'flat', parapet: 1, crenel: { w: 2.3, gap: 1, h: 0.75 } }
    },
    {
      of: { circle: [1.6,-0.6,6.1,20] },
      h: 15.2,
      floors: [7.6,3.8,3.8],
      face: {
        style: 'arched',
        bay: 6.4,
        w: 0.9,
        h: 0.45,
        head: 'segment',
        surround: 'arch',
        trim: 'b7ae9d',
        frame: '6d665c',
        glass: '17130f',
        rows: { "0": 'blank' }
      },
      base: false,
      courses: [2],
      cornice: 'corbel',
      corniceColor: 'b7ae9d',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1, crenel: { w: 1.7, gap: 0.8, h: 0.75 } }
    },
    {
      of: { circle: [2,3.6,1.75,12] },
      y: 0.02,
      h: 18.4,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      corniceColor: 'b7ae9d',
      roof: { type: 'dome', rise: 1.7, over: 0.2, color: 'c9ccca', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'window', at: [3.63,4.3], deg: -66, y: 16.6, w: 0.6, h: 0.9, head: 'round' },
    { t: 'turned', at: [-2.6,1.2], layers: [[15,0.09],[21,0.05]], color: 'deded8' },
    { t: 'box', at: [-2.6,19.7,2.1], size: [0.05,1.1,1.7], color: 'e6e4dc', deg: 0 },
    { t: 'box', at: [-2.6,20.15,2.1], size: [0.09,0.22,1.72], color: 'a8353a', deg: 0 },
    { t: 'box', at: [-2.6,19.72,2.1], size: [0.12,1.06,0.22], color: 'a8353a', deg: 0 },
    {
      t: 'door',
      at: [11.55,1.6],
      deg: -90,
      w: 1.8,
      h: 3,
      head: 'round',
      surround: 'arch',
      color: '3a2a1c',
      trim: 'b7ae9d'
    }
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
