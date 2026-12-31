// Redstone Building: The 1914 Redstone Building, the old San Francisco Labor Temple at 16th and Capp Streets: a four-storey dark red brick corner block with a tall top storey of round-arched windows, pale bands, a cornice and a cream stone doorcase.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'redstone_building',
  title: 'Redstone Building',
  anchor: [-122.4182631,37.7653854],
  heading: 0.062422,
  description: 'The 1914 Redstone Building, the old San Francisco Labor Temple at 16th and Capp Streets: a four-storey dark red brick corner block with a tall top storey of round-arched windows, pale bands, a cornice and a cream stone doorcase.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.98,13.81],[22.9,13.85],[22.95,5.57],[20.82,5.44],[20.85,-13.96],[9.27,-13.97],[9.24,5.43],[7.34,5.54],[7.24,-11.73],[-23.03,-11.73]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7e4a3b', trim: 'cfc5b0', roof: '5c5a56', base: '9a8f80', glass: '2f373d', door: '26282a' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 16.4,
      floors: [4.4,3.8,3.8,4.4],
      face: {
        style: 'georgian',
        bay: 3.5,
        w: 1.3,
        h: 0.55,
        lights: [1,2],
        surround: 'lintel',
        trim: 'cfc5b0',
        frame: 'b9b2a2',
        rows: {
          "0": { style: 'georgian', bay: 3.5, w: 2, h: 0.6, surround: 'none' },
          "3": { style: 'arched', bay: 3.5, w: 1.5, h: 0.72, surround: 'arch', trim: 'cfc5b0', frame: 'd2ccbc', lights: [2,2] }
        }
      },
      faces: { "8": 'blank' },
      base: { h: 1, out: 0.15 },
      courses: [1,3],
      cornice: 'classical',
      corniceColor: 'c8bda6',
      dentils: true,
      roof: { type: 'flat', parapet: 1.2, coping: 'cfc5b0' }
    }
  ],
  parts: [
    { t: 'portal', mass: 0, edge: 0, u: 0.22, w: 3.4, h: 4.2, d: 0.35, doorW: 1.9, doorH: 3, rise: 0, color: 'd8cfb8' },
    { t: 'sign', mass: 0, edge: 0, u: 0.22, y: 3.3, h: 0.45, text: 'THE LAB', color: 'd8a838', board: '222426' },
    { t: 'box', at: [-23.6,5.4,1], size: [1.2,0.12,5], color: '3a3a38' },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [
        [[-24.15,6.4,-1.5],[-24.15,6.4,3.5],0.04],
        [[-24.15,5.4,-1.5],[-24.15,6.4,-1.5],0.025],
        [[-24.15,5.4,-0.875],[-24.15,6.4,-0.875],0.025],
        [[-24.15,5.4,-0.25],[-24.15,6.4,-0.25],0.025],
        [[-24.15,5.4,0.375],[-24.15,6.4,0.375],0.025],
        [[-24.15,5.4,1],[-24.15,6.4,1],0.025],
        [[-24.15,5.4,1.625],[-24.15,6.4,1.625],0.025],
        [[-24.15,5.4,2.25],[-24.15,6.4,2.25],0.025],
        [[-24.15,5.4,2.875],[-24.15,6.4,2.875],0.025],
        [[-24.15,5.4,3.5],[-24.15,6.4,3.5],0.025]
      ],
      near: 1
    },
    { t: 'box', at: [-23.6,9.2,1], size: [1.2,0.12,5], color: '3a3a38' },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [
        [[-24.15,10.2,-1.5],[-24.15,10.2,3.5],0.04],
        [[-24.15,9.2,-1.5],[-24.15,10.2,-1.5],0.025],
        [[-24.15,9.2,-0.875],[-24.15,10.2,-0.875],0.025],
        [[-24.15,9.2,-0.25],[-24.15,10.2,-0.25],0.025],
        [[-24.15,9.2,0.375],[-24.15,10.2,0.375],0.025],
        [[-24.15,9.2,1],[-24.15,10.2,1],0.025],
        [[-24.15,9.2,1.625],[-24.15,10.2,1.625],0.025],
        [[-24.15,9.2,2.25],[-24.15,10.2,2.25],0.025],
        [[-24.15,9.2,2.875],[-24.15,10.2,2.875],0.025],
        [[-24.15,9.2,3.5],[-24.15,10.2,3.5],0.025]
      ],
      near: 1
    },
    { t: 'box', at: [-23.6,13,1], size: [1.2,0.12,5], color: '3a3a38' },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [
        [[-24.15,14,-1.5],[-24.15,14,3.5],0.04],
        [[-24.15,13,-1.5],[-24.15,14,-1.5],0.025],
        [[-24.15,13,-0.875],[-24.15,14,-0.875],0.025],
        [[-24.15,13,-0.25],[-24.15,14,-0.25],0.025],
        [[-24.15,13,0.375],[-24.15,14,0.375],0.025],
        [[-24.15,13,1],[-24.15,14,1],0.025],
        [[-24.15,13,1.625],[-24.15,14,1.625],0.025],
        [[-24.15,13,2.25],[-24.15,14,2.25],0.025],
        [[-24.15,13,2.875],[-24.15,14,2.875],0.025],
        [[-24.15,13,3.5],[-24.15,14,3.5],0.025]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: '3a3a38',
      lines: [[[-23.6,5.4,3],[-23.6,9.2,-1],0.07],[[-23.6,9.2,-1],[-23.6,13,3],0.07]],
      near: 1
    },
    { t: 'rods', color: '8a8580', lines: [[[6,17,-2],[6,25,-2],0.08]], near: 2 }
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
