// Flatiron Building (Bellingham, Washington): Bellingham’s wedge-shaped Flatiron Building of 1908: six storeys with narrow chamfered ends, continuous brown piers with paler edges rising past the cornice, dark window groups and a shopfront ground floor.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'flatiron_building_bellingham_washington',
  title: 'Flatiron Building (Bellingham, Washington)',
  anchor: [-122.48078926,48.75170644],
  heading: -46.081,
  description: 'Bellingham’s wedge-shaped Flatiron Building of 1908: six storeys with narrow chamfered ends, continuous brown piers with paler edges rising past the cornice, dark window groups and a shopfront ground floor.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-19.23,6.21],[-18.93,11.64],[18.68,11.24],[18.34,6.92],[-0.09,-12.22]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '7d6a58', trim: 'a9977f', roof: '57534c', base: '5d5044', glass: '343c42', door: '2e2a24' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 22,
      floors: [4.5,3.5,3.5,3.5,3.5,3.5],
      face: {
        style: 'classical',
        bay: 4.2,
        w: 2.5,
        h: 0.68,
        lights: [3,2],
        surround: 'none',
        trim: 'a9977f',
        frame: '2f302e',
        head: 'flat',
        sill: true,
        edge: 0.7,
        rows: { "0": { style: 'shop', bay: 4.2, w: 3.4, h: 0.76, frame: '2f2b26' } }
      },
      pilasters: { bay: 4.2, w: 0.75, d: 0.3, y: 4.5, caps: false, under: -1.9, color: '8c7862' },
      base: { h: 0.6, out: 0.08 },
      courses: [1,5],
      cornice: 'classical',
      corniceColor: 'a9977f',
      roof: { type: 'flat', parapet: 1.2, coping: 'a9977f' }
    }
  ],
  parts: [
    { t: 'bands', ys: [3.9], h: 0.5, out: 0.5, color: '45403a' },
    { t: 'rods', color: 'b9bcbe', lines: [[[-14,22,8],[-14,31,8],0.09]] },
    { t: 'box', at: [-13.2,29.4,8], size: [1.5,1,0.06], color: '9c3a3c' }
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
