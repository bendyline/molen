// Chrysler Museum of Art: The Chrysler Museum of Art on the Hague inlet in Norfolk: a pale stone Italian Renaissance front with a five-arch entrance loggia and a row of round-arched windows, two white pavilions with red tile roofs behind it, and an equestrian bronze beside the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chrysler_museum_of_art',
  title: 'Chrysler Museum of Art',
  anchor: [-76.29299905,36.85640627],
  heading: -34.695,
  description: 'The Chrysler Museum of Art on the Hague inlet in Norfolk: a pale stone Italian Renaissance front with a five-arch entrance loggia and a row of round-arched windows, two white pavilions with red tile roofs behind it, and an equestrian bronze beside the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-49.61,19.88],[-29.85,19.9],[-29.77,44.95],[-25.79,45.09],[-25.78,48],[-3.5,47.73],[-3.39,37.06],[26.83,37.06],[26.84,29.5],[43.67,29.54],[43.51,19.26],[49.88,19.3],[49.71,9.89],[48.72,10.07],[48.68,-10.87],[49.55,-10.86],[49.51,-20.47],[43.36,-20.37],[43.33,-30.85],[26.7,-30.74],[26.84,-38.49],[-4.05,-38.37],[-4.07,-47.98],[-26.02,-47.76],[-26.01,-44.85],[-29.59,-44.71],[-29.83,-19.6],[-49.58,-19.62]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 27,
  tone: { wall: 'c3bba8', wall2: 'e4e0d4', trim: 'd8d0bc', roof: 'a0563f', base: 'a89e8a', glass: '303c46', door: '2a2824' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [6,6.6],
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.6, rows: { "0": { h: 0.5, head: 'flat', surround: 'none' } } },
      faces: {
        "0": { style: 'arched', bay: 3.4, w: 1.4, h: 0.6, rows: { "0": 'blank' } },
        "26": { style: 'arched', bay: 3.4, w: 1.4, h: 0.6, rows: { "0": 'blank' } },
        "27": 'blank'
      },
      base: { h: 1.2, out: 0.16 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, color: '8d8a82' }
    },
    {
      of: { rect: [-33,-11.5,13,12.5,0] },
      y: 0.02,
      h: 16.6,
      floors: 4,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1, h: 0.4, rows: { "0": 'blank', "1": 'blank', "2": 'blank' } },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.7 }
    },
    {
      of: { rect: [-33,11.5,13,12.5,0] },
      y: 0.02,
      h: 16.6,
      floors: 4,
      slot: 'wall2',
      face: { style: 'classical', bay: 3, w: 1, h: 0.4, rows: { "0": 'blank', "1": 'blank', "2": 'blank' } },
      base: false,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.7 }
    },
    {
      of: { rect: [2,0,44,30,0] },
      y: 12.6,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'hip', pitch: 17, over: 0.4 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 27, x: 25.400000000000002, w: 2.2, h: 4.4, y: 0.9, head: 'round', surround: 'd8d0bc' },
    { t: 'door', mass: 0, edge: 27, x: 22.5, w: 2.2, h: 4.4, y: 0.9, head: 'round', surround: 'd8d0bc' },
    { t: 'door', mass: 0, edge: 27, x: 19.6, w: 2.2, h: 4.4, y: 0.9, head: 'round', surround: 'd8d0bc' },
    { t: 'door', mass: 0, edge: 27, x: 16.700000000000003, w: 2.2, h: 4.4, y: 0.9, head: 'round', surround: 'd8d0bc' },
    { t: 'door', mass: 0, edge: 27, x: 13.8, w: 2.2, h: 4.4, y: 0.9, head: 'round', surround: 'd8d0bc' },
    { t: 'steps', mass: 0, edge: 27, n: 5, w: 16, h: 0.9, out: 2.2 },
    { t: 'sign', mass: 0, edge: 27, text: 'CHRYSLER MUSEUM OF ART', h: 0.6, y: 5.9, w: 14, color: '6a5e48' },
    { t: 'window', mass: 0, edge: 27, x: 31.200000000000003, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 28.3, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 25.400000000000002, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 22.5, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 19.6, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 16.700000000000003, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 13.8, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 10.900000000000002, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'window', mass: 0, edge: 27, x: 8.000000000000002, y: 7.3, w: 1.5, h: 2.8, head: 'round', lights: [2,3] },
    { t: 'bands', mass: 0, edges: [27], ys: [6.9,11.2], h: 0.3, d: 0.14, color: 'd8d0bc' },
    {
      t: 'statue',
      at: [-55.5,14.5],
      deg: -90,
      kind: 'rider',
      h: 2.6,
      gait: 'walk',
      pedestal: [2.2,1.8],
      stone: 'b4ac9a',
      color: '4f5a4a'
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
