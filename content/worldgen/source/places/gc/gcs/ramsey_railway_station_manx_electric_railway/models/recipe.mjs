// Ramsey railway station (Manx Electric Railway): The Ramsey terminus of the Manx Electric Railway: a low brick waiting room under a broad hipped slate roof whose eaves rest on red posts all round.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ramsey_railway_station_manx_electric_railway',
  title: 'Ramsey railway station (Manx Electric Railway)',
  anchor: [-4.3817623,54.3206569],
  heading: 40.236,
  description: 'The Ramsey terminus of the Manx Electric Railway: a low brick waiting room under a broad hipped slate roof whose eaves rest on red posts all round.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.53,-5.06],[-8.58,4.58],[8.45,4.76],[9,-4.83]]}], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a57466', trim: '8a2c2a', roof: '6d665e', base: '6f5a50', glass: '27302f', door: '5a201e' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [0.05,-0.15,14.4,6.4,0] },
      h: 2.9,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 2.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.3,
        lights: [3,2],
        surround: 'flat',
        trim: '8a2c2a',
        frame: '8a2c2a'
      },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: 0.15,
      y: 2.9,
      h: 0.22,
      face: 'blank',
      slot: 'trim',
      cornice: 'none',
      base: false,
      roof: { type: 'hip', pitch: 30, over: 0.55 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '8a2c2a',
      lines: [
        [[-8.25,0,4.45],[-8.25,2.85,4.45],0.09],
        [[-8.25,0,-4.75],[-8.25,2.85,-4.75],0.09],
        [[-5.89,0,4.45],[-5.89,2.85,4.45],0.09],
        [[-5.89,0,-4.75],[-5.89,2.85,-4.75],0.09],
        [[-3.54,0,4.45],[-3.54,2.85,4.45],0.09],
        [[-3.54,0,-4.75],[-3.54,2.85,-4.75],0.09],
        [[-1.18,0,4.45],[-1.18,2.85,4.45],0.09],
        [[-1.18,0,-4.75],[-1.18,2.85,-4.75],0.09],
        [[1.18,0,4.45],[1.18,2.85,4.45],0.09],
        [[1.18,0,-4.75],[1.18,2.85,-4.75],0.09],
        [[3.54,0,4.45],[3.54,2.85,4.45],0.09],
        [[3.54,0,-4.75],[3.54,2.85,-4.75],0.09],
        [[5.89,0,4.45],[5.89,2.85,4.45],0.09],
        [[5.89,0,-4.75],[5.89,2.85,-4.75],0.09],
        [[8.25,0,4.45],[8.25,2.85,4.45],0.09],
        [[8.25,0,-4.75],[8.25,2.85,-4.75],0.09],
        [[-8.25,0,-1.9],[-8.25,2.85,-1.9],0.09],
        [[8.35,0,-1.9],[8.35,2.85,-1.9],0.09],
        [[-8.25,0,1.4],[-8.25,2.85,1.4],0.09],
        [[8.35,0,1.4],[8.35,2.85,1.4],0.09],
        [[-8.35,2.8,4.45],[8.45,2.8,4.45],0.08],
        [[-8.35,2.8,-4.75],[8.45,2.8,-4.75],0.08],
        [[-8.25,2.8,-4.75],[-8.25,2.8,4.45],0.08],
        [[8.35,2.8,-4.75],[8.35,2.8,4.45],0.08]
      ]
    },
    { t: 'door', mass: 0, edge: 0, u: 0.32, w: 1.1, h: 2.3 },
    { t: 'door', mass: 0, edge: 0, u: 0.6, w: 1.1, h: 2.3 },
    { t: 'sign', text: 'RAMSEY STATION', at: [0,4.6], deg: 0, h: 0.22, y: 2.44, color: 'f0ead8', board: '5a201e' }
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
