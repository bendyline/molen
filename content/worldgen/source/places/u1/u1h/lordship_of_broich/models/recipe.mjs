// Lordship of Broich: Schloss Broich above the Ruhr: a long range of tawny rubble stone with a dark slate roof and dormers, a stepped gable at one end, a taller old house and the ring wall of the castle round the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lordship_of_broich',
  title: 'Lordship of Broich',
  anchor: [6.8715893,51.4270281],
  heading: 2,
  description: 'Schloss Broich above the Ruhr: a long range of tawny rubble stone with a dark slate roof and dormers, a stepped gable at one end, a taller old house and the ring wall of the castle round the court.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-29.11,4.8],[-27.61,4.94],[-26.47,6.01],[-26.25,6.75],[-14.69,7.09],[-14.46,-2.23],[-23.58,-2.29],[-26.08,-9.84],[-33.25,-7.16]]
    },
    {
      ring: [[19.21,-19.8],[21.17,-17.07],[18.82,-14.95],[18.47,-14.37],[21.94,-10.95],[24.46,-13.46],[26.11,-14.27],[26.81,-15.4],[27.91,-15.82],[24.26,-24.45],[19.5,-22.23],[19.28,-22.97],[18.01,-22.18]]
    },
    {
      ring: [[18.01,-22.18],[19.28,-22.97],[19.5,-22.23],[24.26,-24.45],[22.02,-29.96],[18.07,-25.91],[18.27,-25.35],[17.18,-24.75]]
    },
    {
      ring: [[15.5,-30.1],[17.18,-24.75],[18.27,-25.35],[18.07,-25.91],[22.02,-29.96],[19.18,-36.75],[17.88,-36.34],[10.09,-35.5],[11.04,-29.57]]
    },
    {
      ring: [[-30.57,5.6],[-31.1,6.55],[-31.26,7.49],[-30.83,8.77],[-30.07,9.5],[-29.12,9.83],[-28.2,9.8],[-26.73,9],[-26.21,7.87],[-26.47,6.01],[-27.61,4.94],[-29.11,4.8]]
    }
  ],
  ground: {
    x: -37.7,
    z: -42,
    step: 6,
    nx: 15,
    h: [-1.3,-1.4,-1.6,-1.8,-1.9,-2.1,-2.2,-2.4,-2.6,-2.7,-2.9,-2.9,-2.9,-3,-3,-1.1,-1.3,-1.4,-1.6,-1.7,-1.8,-2,-2.1,-2.3,-2.4,-2.5,-2.6,-2.5,-2.6,-2.6,-0.9,-1,-1.2,-1.3,-1.4,-1.5,-1.7,-1.8,-2,-2.1,-2.2,-2.2,-2.2,-2.1,-2.1,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.4,-1.5,-1.6,-1.7,-1.8,-1.7,-1.7,-1.6,-1.6,-0.3,-0.5,-0.6,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-1.3,-1.3,-1.3,-1.2,-1.1,-1.1,0,-0.2,-0.3,-0.5,-0.6,-0.7,-0.8,-0.8,-0.9,-0.9,-0.9,-0.8,-0.7,-0.6,-0.6,0.2,0.1,0,-0.1,-0.2,-0.3,-0.4,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.2,-0.1,0.4,0.3,0.3,0.2,0.1,0.1,0,0,0,0,0.1,0.1,0.2,0.3,0.4,0.7,0.6,0.6,0.5,0.4,0.4,0.4,0.4,0.4,0.4,0.5,0.6,0.8,0.9,0.9,1.1,1,0.9,0.8,0.8,0.7,0.8,0.8,0.8,0.9,0.9,1.1,1.2,1.3,1.4,1.3,1.3,1.2,1.1,1.1,1.1,1.1,1.2,1.2,1.3,1.4,1.5,1.7,1.8,1.8]
  }
};

const design = {
  tone: { wall: 'a58a68', wall2: 'e3ddcf', roof: '4d525b', trim: 'c2b194', base: '8a7356', glass: '2e3740', door: '4a3222' },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [12,3.6,43,12.6,0.8] },
      h: 8,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: { h: 0.7, out: 0.2 },
      roof: { type: 'gable', pitch: 46, over: 0.3 }
    },
    {
      of: 'part:0',
      h: 9,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: { h: 0.7, out: 0.2 },
      roof: { type: 'hip', pitch: 46 }
    },
    {
      of: { rect: [-20,-4,10,3.4,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: { h: 0.7, out: 0.2 },
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { rect: [-16,2.4,9,11.4,0] },
      h: 11.6,
      floors: 3,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: { h: 0.7, out: 0.2 },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped' },
      y: 0.02
    },
    {
      of: 'part:1',
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: { h: 0.7, out: 0.2 },
      roof: { type: 'hip', pitch: 48, over: 0.3 }
    },
    {
      of: 'part:2',
      h: 8,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: false,
      roof: { type: 'hip', pitch: 50 },
      y: 4
    },
    {
      of: 'part:3',
      h: 7,
      floors: 2,
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      roof: { type: 'flat' }
    },
    {
      of: 'part:3',
      y: 7,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', bay: 3.4, w: 1.15, h: 0.5, surround: 'flat', frame: 'ece6da', trim: 'cdbfa4' },
      base: false,
      roof: { type: 'hip', pitch: 46 }
    },
    { of: 'part:4', h: 9, floors: 2, face: 'slits', roof: { type: 'cone', rise: 4.5 } }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 9, w: 1.1, h: 1.1, in: 0.9, roof: 'gable' },
    { t: 'dormers', mass: 0, edge: 2, n: 9, w: 1.1, h: 1.1, in: 0.9, roof: 'gable' },
    { t: 'door', mass: 0, edge: 2, w: 2.6, h: 3.4, head: 'round' },
    { t: 'chimneys', at: [[-2,3.6,17,0.9,0.9],[13,3.6,17,0.9,0.9],[26,3.6,17,0.9,0.9],[-16,-1,20.5,1.2,0.9]] },
    {
      t: 'wall',
      path: [[33.4,-2],[36,-13],[33,-24],[27,-32]],
      thick: 1.8,
      h: [7.6,8,8,7.6],
      ragged: 0.08,
      color: 'a58a68'
    },
    {
      t: 'wall',
      path: [[-30,-10],[-27,-22],[-18,-32],[-6,-37],[8,-36]],
      thick: 1.8,
      h: [8,7.6,7.8,8,7.4],
      ragged: 0.1,
      color: 'a58a68'
    },
    { t: 'gate', at: [-11,-35.6], deg: -10, w: 6, h: 7.4, thick: 2, arches: [{"w":2.8,"h":4.2}], color: 'a58a68' }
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
