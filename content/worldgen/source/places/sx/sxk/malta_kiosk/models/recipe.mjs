// Malta Kiosk: The Malta Kiosk in Yildiz Park, Istanbul: a two storey cream stone pavilion with white paired pilasters, tall round headed windows on both floors, a balcony on columns over the entrance and a canted bay at one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'malta_kiosk',
  title: 'Malta Kiosk',
  anchor: [29.01596432,41.05120837],
  heading: -63.435,
  description: 'The Malta Kiosk in Yildiz Park, Istanbul: a two storey cream stone pavilion with white paired pilasters, tall round headed windows on both floors, a balcony on columns over the entrance and a canted bay at one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-10.06,-9.72],[-9.76,10.02],[3.44,9.72],[3.33,4.99],[7.27,4.79],[9.88,2.47],[9.78,-2.76],[7.06,-5.18],[3.13,-4.99],[3.23,-9.81]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'dcc99c', trim: 'f1ecdf', roof: '8a8781', base: 'cbbd9c', door: '5a3f2c', glass: '35424a' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [5.6,5],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.4,
        h: 0.72,
        sillAt: 0.12,
        lights: [2,3],
        head: 'round',
        surround: 'arch',
        frame: '5a4636'
      },
      base: { h: 0.9, out: 0.14 },
      courses: [1],
      cornice: 'classical',
      pilasters: { bay: 3, w: 0.5, d: 0.2, color: 'f1ecdf' },
      roof: { type: 'flat', parapet: 0.9, coping: 'f1ecdf' }
    },
    {
      of: { rect: [-7.5,0,4.6,8.4,0] },
      y: 10.6,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3, coping: 'f1ecdf' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 8.6,
      depth: 2.9,
      h: 4.9,
      n: 4,
      r: 0.2,
      order: 'corinthian',
      ped: 0,
      y: 0.9,
      color: 'f1ecdf'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3.6, y: 0.9, head: 'round' },
    { t: 'steps', mass: 0, edge: 0, n: 5, w: 5.4, h: 0.9, out: 4.4 },
    { t: 'door', mass: 0, edge: 5, w: 1.6, h: 3.4, y: 0.9, head: 'round' },
    { t: 'steps', mass: 0, edge: 5, n: 5, w: 2.6, h: 0.9, out: 1.6 }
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
