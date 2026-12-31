// Museum of Making Music: The Museum of Making Music at the NAMM headquarters in Carlsbad: a white two-storey office block with stepped bays of large dark gridded windows, teal roof edges, a round corner drum under a low pale conical roof and a curved monument sign with the museum name on the front lawn.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_making_music',
  title: 'Museum of Making Music',
  anchor: [-117.31705662,33.12724101],
  heading: 66.371,
  description: 'The Museum of Making Music at the NAMM headquarters in Carlsbad: a white two-storey office block with stepped bays of large dark gridded windows, teal roof edges, a round corner drum under a low pale conical roof and a curved monument sign with the museum name on the front lawn.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-26.34,5.15],[-26.39,6.5],[-17.65,6.5],[-17.79,8.08],[-6.59,8.06],[-6.42,11.41],[-4.7,14.35],[-1.7,16.21],[0.43,16.32],[2.44,16.11],[4.18,15.23],[6,13.57],[6.9,11.51],[7.22,8.92],[19.56,9.41],[19.67,7.28],[26.4,7.49],[26.32,5.82],[34.27,5.75],[34.59,-11.85],[27.3,-12.04],[27.32,-13.94],[19.47,-14.1],[19.62,-15.67],[6.52,-15.67],[5.82,-14.07],[1.46,-15.97],[-1.33,-15.83],[-4.62,-14.54],[-6.19,-14.68],[-6.15,-16.03],[-18.8,-15.83],[-18.61,-14.39],[-26.46,-14.54],[-26.37,-12.87],[-33.99,-12.93],[-33.73,5.2]]
    },
    {
      ring: [[1.85,2.48],[-0.28,2.37],[-2.49,3.04],[-4.33,4.14],[-5.92,5.9],[-6.59,8.06],[-6.42,11.41],[-4.7,14.35],[-3.3,15.51],[-1.7,16.21],[0.43,16.32],[2.44,16.11],[4.18,15.23],[6,13.57],[6.9,11.51],[7.22,8.92],[6.78,6.82],[5.67,4.97],[3.91,3.38]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'd9d6d2', trim: '5f8490', roof: '9a9a96', base: 'b8b4ae', glass: '2e3c48', door: '3a3e44' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { style: 'modern', bay: 4.3, w: 3, h: 0.6, sillAt: 0.2, lights: [4,3], frame: '3a3e44', surround: 'none' },
      base: false,
      cornice: 'band',
      corniceColor: '5f8490',
      roof: { type: 'flat', parapet: 0.5 },
      courses: false
    },
    {
      of: 'plan:1',
      grow: 0.25,
      h: 10.4,
      floors: 3,
      y: 0,
      face: { style: 'modern', bay: 3.1, w: 2, h: 0.48, lights: [3,2], frame: '3a3e44', rows: { "0": { w: 2.5, h: 0.7 } } },
      base: false,
      cornice: 'band',
      corniceColor: '5f8490',
      roof: { type: 'cone', rise: 2.7, over: 0.45, color: 'b4ccc8' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, x: 5.6, w: 2.4, h: 2.8, color: '3a3e44', surround: '5f8490' },
    { t: 'canopy', mass: 0, edge: 3, x: 5.6, y: 3.2, w: 4.6, depth: 1.6, color: 'd9d6d2' },
    { t: 'box', at: [-17,0,25], size: [9.4,1.9,0.7], color: 'dcd8d2' },
    { t: 'box', at: [-17,1.9,25], size: [9.8,0.16,0.85], color: '8a8a90' },
    { t: 'sign', at: [-17.3,25.38], deg: 0, y: 1.2, h: 0.46, text: 'MUSEUM OF MAKING MUSIC', color: '26282e', w: 8.6 },
    { t: 'box', at: [-13.3,0,25.36], size: [0.75,0.95,0.06], color: '2a2c30' }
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
