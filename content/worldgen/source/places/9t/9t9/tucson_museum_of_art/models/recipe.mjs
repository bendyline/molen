// Tucson Museum of Art: The Tucson Museum of Art: low pale concrete galleries with a larger square pavilion under a dark roof band, and in the brick entry plaza a tall cobalt-blue tiled screen wall with a square gateway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tucson_museum_of_art',
  title: 'Tucson Museum of Art',
  anchor: [-110.97497101,32.22345659],
  heading: -18.435,
  description: 'The Tucson Museum of Art: low pale concrete galleries with a larger square pavilion under a dark roof band, and in the brick entry plaza a tall cobalt-blue tiled screen wall with a square gateway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-29.29,1.6],[-22.98,2.64],[-25.3,17.58],[-27.86,17.26],[-28.5,24.77],[5.37,17.41],[28.62,13.19],[29.42,2.8],[23.5,2.16],[26.7,-19.4],[2.09,-22.28],[2.02,-21.24],[-20.51,-23.95],[-21.47,-17.89],[-27.45,-18.29]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 10,
  tone: { wall: 'bfb4a0', trim: '575049', roof: '9a9893', base: '8f877a', glass: '34424c', door: '3a3a3a' },
  mat: { wall: 'concrete_plain', roof: 'membrane' },
  masses: [
    { of: 'plan', h: 5.6, floors: 1, face: 'blank', base: false, cornice: 'band', roof: { type: 'flat', parapet: 0.4 } },
    {
      of: { rect: [2,-4,27,24,-8] },
      h: 9.8,
      y: 0.02,
      face: { style: 'ribbon', h: 0.1 },
      base: false,
      cornice: 'band',
      corniceScale: 2.4,
      corniceColor: '4c4640',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 9, u: 0.5, y: 0.1, w: 6, h: 3.2, head: 'flat', lights: [6,1] },
    {
      t: 'boxes',
      color: '1f4fb0',
      at: [[28.6,0,-30,1.3,6.6,0.9,0],[23.1,4.9,-30,9.7,1.7,0.9,0],[14.6,0,-30,7.3,6.6,0.9,0]]
    },
    { t: 'box', at: [14.8,4.4,-30.5], size: [5,0.45,0.06], color: 'd8b24a' },
    { t: 'box', at: [31.6,0,-34], size: [6.5,2.7,0.7], color: 'b63a31' },
    { t: 'box', at: [33.5,0,-24], size: [6,8,7], color: 'b98d58' },
    {
      t: 'boxes',
      color: 'e8c32a',
      at: [[6,0.3,-34,0.8,1.8,0.5],[6.6,2.1,-34,1.6,0.7,0.5],[6.1,2.8,-34,0.7,1.6,0.5],[5.5,4.4,-34,1.4,0.6,0.5],[5.8,5,-34,0.5,1.4,0.4]]
    },
    { t: 'turned', at: [6,-34], layers: [[0,2],[0.3,2],[0.32,0]], color: 'b8b2a4' }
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
