// Lucy F. Simms School: The 1939 Lucy F. Simms School in Harrisonburg: a long two-storey red brick front with groups of large windows, plain brick ends, a pale stone entrance bay rising past the parapet and a low pale basement wing on the falling side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lucy_f_simms_school',
  title: 'Lucy F. Simms School',
  anchor: [-78.85762234,38.45447951],
  heading: 11.31,
  description: 'The 1939 Lucy F. Simms School in Harrisonburg: a long two-storey red brick front with groups of large windows, plain brick ends, a pale stone entrance bay rising past the parapet and a low pale basement wing on the falling side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-16.7,26.73],[-16.39,17.61],[-22.07,17.79],[-21.89,10.36],[-7.81,10.4],[-7.81,0.87],[-1.89,0.64],[16.63,19.35],[20.67,15.68],[23.1,18.3],[38.82,2.75],[36.12,-0.05],[40.06,-4.18],[23.64,-20.68],[19.66,-16.78],[16.68,-19.76],[15.89,-18.89],[9.89,-25.09],[-0.43,-14.67],[-4.01,-18.25],[-3.78,-20.68],[-7.58,-20.63],[-7.53,-21.6],[-15.14,-21.51],[-15.1,-18.9],[-19.36,-18.76],[-19.46,-26.37],[-39.77,-26.6],[-39.87,26.6]],
      holes: [[[-22.12,-11.06],[-14.73,-11.1],[-14.69,-15.63],[-22.07,-15.6]]]
    }
  ],
  parts: []
};

const design = {
  front: 27,
  ground: false,
  tone: { wall: '8f4e3c', trim: 'd8d0bd', roof: '5e5a55', base: 'c9c2b2', glass: '33404a', door: 'd8d0bd' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [4.6,4.4],
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 2.2,
        h: 0.55,
        lights: [3,3],
        surround: 'flat',
        trim: 'd8d0bd',
        frame: 'd8d0bd',
        edge: 1.5
      },
      faces: {
        "27": {
          style: 'georgian',
          bay: 4.6,
          w: 3.3,
          h: 0.6,
          lights: [4,3],
          surround: 'flat',
          trim: 'd8d0bd',
          frame: 'd8d0bd',
          edge: 7
        }
      },
      base: { h: 1.1, out: 0.1 },
      cornice: 'band',
      corniceColor: 'd8d0bd',
      roof: { type: 'flat', parapet: 0.9, coping: 'd8d0bd' }
    }
  ],
  parts: [
    { t: 'box', at: [-40.1,0,-0.6], size: [0.7,10.9,7], color: 'd8d0bd' },
    { t: 'box', at: [-40.15,10.9,-0.6], size: [0.8,0.7,4], color: 'd8d0bd' },
    { t: 'window', at: [-40.52,-0.6], deg: 90, y: 5.3, w: 4.2, h: 3, head: 'flat', lights: [5,3], frame: 'f0ece0' },
    { t: 'door', at: [-40.52,-0.6], deg: 90, y: 0.6, w: 3, h: 3.6, color: 'e8e3d4' },
    { t: 'steps', at: [-41.6,-0.6], deg: 90, w: 5, n: 4, h: 0.6, out: 0.4 },
    { t: 'box', at: [-40.05,0,21.5], size: [0.35,3.6,9.5], color: 'd5d0c2' },
    { t: 'window', at: [-40.3,18.5], deg: 90, y: 1.3, w: 1.6, h: 1.4, head: 'flat' },
    { t: 'window', at: [-40.3,21.5], deg: 90, y: 1.3, w: 1.6, h: 1.4, head: 'flat' },
    { t: 'window', at: [-40.3,24.5], deg: 90, y: 1.3, w: 1.6, h: 1.4, head: 'flat' },
    { t: 'rods', color: 'c8ccce', lines: [[[-46,0,8],[-46,11,8],0.09]] }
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
