// French Cathedral, Berlin: The French Cathedral on Gendarmenmarkt in Berlin: a sandstone tower block with pedimented Corinthian porticoes, a round colonnade, a ribbed gray-green dome with a gilded figure, and the low French church behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'french_cathedral_berlin',
  title: 'French Cathedral, Berlin',
  anchor: [13.3921039,52.5143901],
  heading: 270,
  description: 'The French Cathedral on Gendarmenmarkt in Berlin: a sandstone tower block with pedimented Corinthian porticoes, a round colonnade, a ribbed gray-green dome with a gilded figure, and the low French church behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'd8c9a8',
    trim: 'e6dbc0',
    roof: '6c706c',
    base: 'a89a7e',
    glass: '353d46',
    door: '4a3626',
    gold: 'd8ad45',
    wall2: 'e0d3b6'
  },
  mat: { wall: 'stone_sandstone', wall2: 'plaster_lime', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1,19.3,25,25,0] },
      h: 19,
      floors: [9,9],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 1.7,
        h: 0.6,
        lights: [2,3],
        surround: 'pediment',
        rows: { "0": { style: 'arched', surround: 'arch', h: 0.66, w: 2 } }
      },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      base: { h: 1.8, out: 0.2 },
      pilasters: { bay: 4.2, w: 0.8, d: 0.25, y: 9 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [1,19.3,18,18,0] },
      y: 19,
      h: 5,
      floors: 1,
      face: { style: 'classical', bay: 4.4, w: 1.4, h: 0.45 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [1,19.3,6,24] },
      y: 24,
      h: 15,
      floors: [8,6],
      face: { style: 'arched', bay: 3.1, w: 1.3, h: 0.62 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [1,19.3,8.6,24] },
      y: 36.6,
      h: 2.2,
      floors: 1,
      face: 'blank',
      color: 'e6dbc0',
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [1,19.3,6.6,24] },
      y: 38.8,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 3.3, w: 1.5, h: 0.6 },
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2,-14.3,37,22,0] },
      h: 10,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 5, w: 2.2, h: 0.68, lights: [3,5] },
      base: { h: 1.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30 }
    },
    {
      of: { apse: [-13,-20,9.5,-90,7] },
      h: 10,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.5, w: 1.8, h: 0.66 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { apse: [5,-22,8,-90,7] },
      h: 10,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4.5, w: 1.8, h: 0.66 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28 }
    }
  ],
  parts: [
    { t: 'box', far: 0, at: [1,0,32.5], size: [18,18,5], color: 'd8c9a8' },
    { t: 'box', far: 0, at: [1,24,19.3], size: [13,13,13], color: 'd8c9a8' },
    {
      t: 'portico',
      near: 1,
      mass: 0,
      edge: 0,
      w: 18,
      depth: 5,
      h: 16.4,
      n: 6,
      r: 0.72,
      order: 'corinthian',
      ped: 4.6,
      y: 2.2,
      back: 2
    },
    { t: 'steps', near: 1, mass: 0, edge: 0, n: 9, w: 18.6, h: 2.2, out: 7 },
    { t: 'door', near: 1, mass: 0, edge: 0, w: 2.6, h: 4.8, y: 2.2, head: 'flat', hood: 'pediment' },
    {
      t: 'portico',
      near: 1,
      mass: 0,
      edge: 1,
      w: 18,
      depth: 5,
      h: 16.4,
      n: 6,
      r: 0.72,
      order: 'corinthian',
      ped: 4.6,
      y: 2.2,
      back: 2
    },
    { t: 'steps', near: 1, mass: 0, edge: 1, n: 9, w: 18.6, h: 2.2, out: 7 },
    { t: 'door', near: 1, mass: 0, edge: 1, w: 2.6, h: 4.8, y: 2.2, head: 'flat', hood: 'pediment' },
    {
      t: 'portico',
      near: 1,
      mass: 0,
      edge: 3,
      w: 18,
      depth: 5,
      h: 16.4,
      n: 6,
      r: 0.72,
      order: 'corinthian',
      ped: 4.6,
      y: 2.2,
      back: 2
    },
    { t: 'steps', near: 1, mass: 0, edge: 3, n: 9, w: 18.6, h: 2.2, out: 7 },
    { t: 'door', near: 1, mass: 0, edge: 3, w: 2.6, h: 4.8, y: 2.2, head: 'flat', hood: 'pediment' },
    { t: 'column', near: 1, at: [8.73,21.37], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [6.66,24.96], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [3.07,27.03], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [-1.07,27.03], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [-4.66,24.96], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [-6.73,21.37], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [-6.73,17.23], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [-4.66,13.64], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [-1.07,11.57], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [3.07,11.57], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [6.66,13.64], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'column', near: 1, at: [8.73,17.23], y: 24, h: 12.6, r: 0.55, order: 'corinthian', color: 'e6dbc0' },
    { t: 'balustrade', mass: 3, edges: 'all', y: 2.2, near: 2 },
    { t: 'statue', near: 1, at: [8.92,21.42], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [6.8,25.1], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [3.12,27.22], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [-1.12,27.22], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [-4.8,25.1], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [-6.92,21.42], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [-6.92,17.18], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [-4.8,13.5], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [-1.12,11.38], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [3.12,11.38], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [6.8,13.5], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [8.92,17.18], y: 39.3, h: 2.4, pedestal: [0.7,0.7], color: 'd8ccae', detail: 0.5 },
    { t: 'statue', near: 1, at: [9.49,27.79], y: 20, h: 2.8, pedestal: [1,1], color: 'd8ccae', detail: 0.6 },
    { t: 'statue', near: 1, at: [-7.49,27.79], y: 20, h: 2.8, pedestal: [1,1], color: 'd8ccae', detail: 0.6 },
    { t: 'statue', near: 1, at: [-7.49,10.81], y: 20, h: 2.8, pedestal: [1,1], color: 'd8ccae', detail: 0.6 },
    { t: 'statue', near: 1, at: [9.49,10.81], y: 20, h: 2.8, pedestal: [1,1], color: 'd8ccae', detail: 0.6 },
    {
      t: 'dome',
      at: [1,19.3],
      y: 46.8,
      r: 6.5,
      drum: 0.8,
      rise: 9.4,
      shape: 'dome',
      n: 'round',
      ribs: 16,
      ribColor: 'c9a64a',
      dome: '5f7a66',
      roofSlot: 'metal',
      wins: 8,
      lantern: 5.4,
      lanternR: 1.9,
      finial: 'ball',
      finialH: 1.6
    },
    { t: 'statue', near: 1, at: [1,19.3], y: 65, h: 4.4, pedestal: [0.8,1], hold: ["palm",null], color: 'd8ad45' },
    { t: 'door', near: 1, mass: 5, edge: 3, w: 2.4, h: 4, head: 'round', surround: 'arch' }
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
