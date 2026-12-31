// Belem Museum of Art: The Belém Museum of Art in the Antônio Lemos Palace: a long two-storey 19th-century front in pale blue with white round-arched windows, iron balconies, an arched entrance porch, pediments and a balustrade with urns round two inner courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'belem_museum_of_art',
  title: 'Belem Museum of Art',
  anchor: [-48.50228165,-1.45578469],
  heading: -30.964,
  description: 'The Belém Museum of Art in the Antônio Lemos Palace: a long two-storey 19th-century front in pale blue with white round-arched windows, iron balconies, an arched entrance porch, pediments and a balustrade with urns round two inner courts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[7.89,-24.61],[7.73,-29.56],[-5.53,-29.52],[-5.28,-25.88],[-33.53,-25.79],[-33.28,28.33],[-7.42,28.17],[-7.42,29.92],[8.66,29.81],[8.8,27.81],[33.17,27.81],[33.07,-24.81]],
      holes: [
        [[-23.34,-10.27],[-23.59,10.46],[-9.82,10.71],[-9.57,-10.02]],
        [[4.35,-10.02],[3.69,10.82],[17.31,11.33],[17.87,-9.91]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'b9cbd2', trim: 'eeece4', roof: '6d5a52', base: 'a9a59a', glass: '303a42', door: '4a3a30' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [6,6],
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.66, frame: 'f2f0ea', surround: 'arch' },
      courtFace: { style: 'arched', bay: 4.4, w: 1.5, h: 0.6 },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 8, w: 0.6, d: 0.16, color: 'eeece4' },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [3,4,5,7,9,10,11], y: 12.45, h: 1.1, color: 'eeece4' },
    { t: 'balcony', mass: 0, edges: [4,5,9,10], w: 20, depth: 0.7, y: 6.1, color: '33363a' },
    {
      t: 'arcade',
      mass: 0,
      edge: 7,
      depth: 3.2,
      h: 5.6,
      n: 3,
      w: 3.6,
      open: 4.6,
      thick: 0.8,
      head: 'round',
      color: 'd9e0e2'
    },
    { t: 'box', at: [0.65,5.85,31.5], size: [16.4,0.5,3.4], color: 'eeece4' },
    { t: 'balustrade', mass: 0, edge: 7, y: 6.1, h: 0.9, color: 'eeece4' },
    { t: 'front', mass: 0, edge: 7, w: 13, h: 3.2, thick: 0.6, shape: 'triangle', color: 'd9e0e2', finial: 'ball' },
    { t: 'front', mass: 0, edge: 1, w: 11, h: 2.6, thick: 0.5, shape: 'triangle', color: 'd9e0e2' },
    { t: 'door', mass: 0, edge: 7, w: 2.6, h: 4.2, head: 'round' }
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
