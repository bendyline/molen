// Bronx Museum of the Arts: The Bronx Museum of the Arts on the Grand Concourse: a folded, pleated pale metal facade cut by narrow glass slits beside a dark grey block with red banners and a faceted glass corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bronx_museum_of_the_arts',
  title: 'Bronx Museum of the Arts',
  anchor: [-73.91972277,40.83103092],
  heading: 24.444,
  description: 'The Bronx Museum of the Arts on the Grand Concourse: a folded, pleated pale metal facade cut by narrow glass slits beside a dark grey block with red banners and a faceted glass corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-1.01,-19.21],[-19.52,-19],[-19.46,-9.59],[-17.03,-9.7],[-16.92,-7.27],[-20.66,-7.3],[-20.62,-5.59],[-24.07,-5.51],[-23.68,19.37],[23.76,18.9],[23.56,5.35],[15.88,5.37],[15.83,-4.54],[12.1,-4.58],[12.08,-9.53],[-0.77,-9.4]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '6f7072', trim: '9a9ea2', roof: '5d5f61', base: '55565a', glass: '3a5058', door: '33383c' },
  mat: { wall: 'metal_painted', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 1.4, h: 0.25 },
      faces: { "8": { style: 'ribbon', h: 0.45 }, "9": { style: 'ribbon', h: 0.45 } },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: {
        ring: [[-0.3,-19.3],[-0.7,-42.5],[-24.6,-42.2],[-21.2,-38.6],[-24.6,-37.550000000000004],[-21.2,-33.95],[-24.6,-32.900000000000006],[-21.2,-29.300000000000004],[-24.6,-28.25],[-21.2,-24.65],[-24.6,-23.6],[-21.2,-20],[-24.6,-18.95]]
      },
      h: 17.5,
      floors: 1,
      face: 'blank',
      color: 'd9dcdf',
      faces: {
        "3": { style: 'curtain', bay: 1.4 },
        "5": { style: 'curtain', bay: 1.4 },
        "7": { style: 'curtain', bay: 1.4 },
        "9": { style: 'curtain', bay: 1.4 },
        "11": { style: 'curtain', bay: 1.4 }
      },
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-18.65,13.3,11.3,12.600000000000001,0] },
      h: 6.4,
      floors: 2,
      face: { style: 'curtain', bay: 1.8 },
      color: '5f7a80',
      roof: { type: 'shed', pitch: 26, down: 180, color: '7d989e', gableColor: '5f7a80' },
      y: 0.02
    },
    {
      of: { rect: [-12.5,0.5,17,15,0] },
      y: 9,
      h: 2.4,
      floors: 1,
      face: 'blank',
      color: '606164',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 2, u: 0.55, w: 0.8, y: 0.8, h: 15.6, d: 0.06, slot: 'glass', color: '3d5560' },
    { t: 'relief', mass: 1, edge: 4, u: 0.55, w: 0.8, y: 0.8, h: 15.6, d: 0.06, slot: 'glass', color: '3d5560' },
    { t: 'relief', mass: 1, edge: 6, u: 0.55, w: 0.8, y: 0.8, h: 15.6, d: 0.06, slot: 'glass', color: '3d5560' },
    { t: 'relief', mass: 1, edge: 8, u: 0.55, w: 0.8, y: 0.8, h: 15.6, d: 0.06, slot: 'glass', color: '3d5560' },
    { t: 'relief', mass: 1, edge: 10, u: 0.55, w: 0.8, y: 0.8, h: 15.6, d: 0.06, slot: 'glass', color: '3d5560' },
    { t: 'relief', mass: 0, edge: 7, x: 13, y: 3.6, w: 1.3, h: 7.6, d: 0.5, color: 'd4542c' },
    { t: 'relief', mass: 0, edge: 7, x: 16.2, y: 3.6, w: 1.3, h: 7.6, d: 0.5, color: 'd4542c' },
    { t: 'door', mass: 2, edge: 3, w: 3, h: 2.8 },
    { t: 'canopy', mass: 2, edge: 3, w: 6, depth: 1.6, y: 3.2, color: 'b9bcc0' },
    { t: 'relief', mass: 0, edge: 7, x: 6, y: 5, w: 8, h: 0.7, d: 0.08, slot: 'glass', color: '22282c' }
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
