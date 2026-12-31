// United States Naval Undersea Museum: Pale grey concrete museum: a tall entrance block with a dark glass front, a recessed window band and roof rail, and low wings with a round window and the museum name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'united_states_naval_undersea_museum',
  title: 'United States Naval Undersea Museum',
  anchor: [-122.62482659,47.70038203],
  heading: -90,
  description: 'Pale grey concrete museum: a tall entrance block with a dark glass front, a recessed window band and roof rail, and low wings with a round window and the museum name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 13,
  ground: false,
  tone: { wall: 'b9bdc0', trim: 'cfd2d4', roof: '7c8084', base: '8c9092', glass: '1f282e', door: '1f282e' },
  mat: { wall: 'concrete_panel', roof: 'membrane', trim: 'concrete_plain', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [-55.25,-8,27.5,34,0] },
      h: 8.4,
      floors: 2,
      face: { style: 'ribbon', h: 0.34, rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [13.649999999999999,-7.9,111.3,32.2,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'ribbon', h: 0.4 },
      faces: { "0": 'blank' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-51.150000000000006,11,18.9,4.399999999999999,0] },
      h: 8.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5 }
    },
    { of: { rect: [-2.95,17.5,34.1,18.200000000000003,0] }, h: 9.4, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-2.950000000000001,15.899999999999999,31.3,14.999999999999998,0] },
      y: 9.4,
      h: 4,
      floors: 1,
      face: { style: 'ribbon', h: 0.62, glass: '1f282e' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.95,17.7,35.7,19,0] },
      y: 13.4,
      h: 2.3,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-29,11.65,18,6.699999999999999,0] },
      h: 5,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [16.85,10.600000000000001,5.699999999999999,4.4,0] },
      h: 6.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 3,
      edge: 0,
      u: 0.55,
      y: 0.1,
      w: 23,
      h: 7.8,
      head: 'flat',
      surround: 'none',
      lights: [12,3],
      sill: false,
      frame: '4a5258'
    },
    { t: 'canopy', mass: 3, edge: 0, u: 0.55, w: 25, depth: 1.6, y: 8.1, thick: 0.8 },
    { t: 'balustrade', mass: 5, edges: [0,1,3], h: 1.1, color: '8a9094' },
    { t: 'rose', mass: 2, edge: 0, u: 0.22, y: 5.6, r: 1.1, petals: 0 },
    { t: 'rose', mass: 2, edge: 0, u: 0.1, y: 1.8, r: 0.6, petals: 0 },
    { t: 'door', mass: 2, edge: 0, u: 0.75, w: 1.4, h: 2.3 },
    { t: 'sign', at: [-48,13.34], deg: 0, y: 6.1, h: 0.9, text: 'NAVAL', color: '2c3236', w: 3.6 },
    { t: 'sign', at: [-48,13.34], deg: 0, y: 4.8, h: 0.9, text: 'UNDERSEA', color: '2c3236', w: 5.8 },
    { t: 'sign', at: [-48,13.34], deg: 0, y: 3.5, h: 0.9, text: 'MUSEUM', color: '2c3236', w: 4.6 }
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
