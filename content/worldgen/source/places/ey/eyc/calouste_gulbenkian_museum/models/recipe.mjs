// Calouste Gulbenkian Museum: The Calouste Gulbenkian Museum in Lisbon: a low, long modernist block of beige board-marked concrete, built as deep horizontal slabs that project over dark recessed glazing, with planted courtyards.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'calouste_gulbenkian_museum',
  title: 'Calouste Gulbenkian Museum',
  anchor: [-9.1535049,38.7378102],
  heading: 0.522863,
  description: 'The Calouste Gulbenkian Museum in Lisbon: a low, long modernist block of beige board-marked concrete, built as deep horizontal slabs that project over dark recessed glazing, with planted courtyards.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-29.16,48.25],[29.16,48.27],[29.14,-48.24],[-29.18,-48.26]],
      holes: [
        [[-6.92,-27.64],[-7.02,-10.22],[7.28,-10.31],[7.37,-27.73]],
        [[-7.29,8.44],[-7.26,25.66],[7.03,25.57],[7.01,8.35]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'bfb6a2', trim: 'c9c1ae', base: '8a8478', roof: '8a8c7a', glass: '2e3a3a', door: '262a2a' },
  mat: { wall: 'concrete_panel', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      grow: -2.4,
      h: 3.6,
      face: { style: 'curtain', bay: 2.4, frame: '2a2c2c' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    { of: 'plan', y: 3.6, h: 1.7, color: 'c9c1ae', face: 'blank', base: false, cornice: 'none', roof: { type: 'flat' } },
    { of: 'plan', grow: -1.3, y: 5.3, h: 3.4, face: 'blank', base: false, cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'plan',
      grow: -2.6,
      y: 8.7,
      h: 0.8,
      color: '34383a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: 0.7,
      y: 9.5,
      h: 1.5,
      color: 'c9c1ae',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'glass', color: '2e3a3a', at: [[27.95,5.3,-36,0.14,3.4,2.6]] },
    { t: 'boxes', slot: 'glass', color: '2e3a3a', at: [[27.95,5.3,-22,0.14,3.4,2.6]] },
    { t: 'boxes', slot: 'glass', color: '2e3a3a', at: [[27.95,5.3,4,0.14,3.4,2.6]] },
    { t: 'boxes', slot: 'glass', color: '2e3a3a', at: [[27.95,5.3,31,0.14,3.4,2.6]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '4a463e',
      near: 1,
      at: [[27.92,6.8,-16,0.14,0.8,0.45],[27.92,6.8,-15.25,0.14,0.8,0.45],[27.92,6.8,-14.5,0.14,0.8,0.45],[27.92,6.8,-13.75,0.14,0.8,0.45],[27.92,6.8,-13,0.14,0.8,0.45],[27.92,6.8,-11.45,0.14,0.8,0.45],[27.92,6.8,-10.7,0.14,0.8,0.45],[27.92,6.8,-9.95,0.14,0.8,0.45],[27.92,6.8,-9.2,0.14,0.8,0.45],[27.92,6.8,-8.45,0.14,0.8,0.45],[27.92,6.8,-7.7,0.14,0.8,0.45],[27.92,6.8,-6.95,0.14,0.8,0.45],[27.92,6.8,-6.2,0.14,0.8,0.45],[27.92,6.8,-4.65,0.14,0.8,0.45],[27.92,6.8,-3.9000000000000004,0.14,0.8,0.45],[27.92,6.8,-3.1500000000000004,0.14,0.8,0.45],[27.92,6.8,-2.4000000000000004,0.14,0.8,0.45]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c9c1ae',
      at: [[29.3,0,-44,0.6,3.6,0.6],[29.3,0,-36,0.6,3.6,0.6],[29.3,0,-28,0.6,3.6,0.6],[29.3,0,-20,0.6,3.6,0.6],[29.3,0,-12,0.6,3.6,0.6],[29.3,0,-4,0.6,3.6,0.6],[29.3,0,4,0.6,3.6,0.6],[29.3,0,12,0.6,3.6,0.6],[29.3,0,20,0.6,3.6,0.6],[29.3,0,28,0.6,3.6,0.6],[29.3,0,36,0.6,3.6,0.6],[29.3,0,44,0.6,3.6,0.6]]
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
