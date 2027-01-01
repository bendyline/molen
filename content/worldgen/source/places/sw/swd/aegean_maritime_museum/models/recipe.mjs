// Aegean Maritime Museum: A whitewashed Cycladic house with a dark red double door in a carved marble frame, and in its garden the glazed lantern of an old lighthouse with a grey dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aegean_maritime_museum',
  title: 'Aegean Maritime Museum',
  anchor: [25.32836759,37.44529328],
  heading: 79.695,
  description: 'A whitewashed Cycladic house with a dark red double door in a carved marble frame, and in its garden the glazed lantern of an old lighthouse with a grey dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[5.28,3.82],[4.16,-4.58],[-5.3,-2.93],[-5.56,3.78]] },
    { ring: [[6.49,17.05],[7.08,5.83],[0.11,5.77],[-0.4,16.52]] }
  ],
  parts: []
};

const design = {
  front: 3,
  tone: { wall: 'f4f3ee', trim: 'e2ded2', roof: 'dedbd2', base: 'd8d5cc', door: '8a2a24', glass: '34444e' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 0.95, h: 0.45, frame: '8a2a24', surround: 'flat', rows: { "0": 'blank' } },
      cornice: 'none',
      base: { h: 0.3 },
      roof: { type: 'flat', parapet: 0.45, coping: 'f4f3ee' }
    },
    { of: 'plan:1', h: 3.6, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat', parapet: 0.35 } }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 3, w: 1.5, h: 2.7, color: '8a2a24', surround: 'flat', hood: true, steps: 1 },
    { t: 'box', at: [-0.1,3.4,3.95], size: [1.5,0.8,0.1], color: 'e2ded2', deg: 0 },
    { t: 'window', mass: 1, edge: 3, y: 1.1, w: 3.6, h: 1.6, head: 'flat' },
    {
      t: 'beacon',
      at: [-9.2,1.2],
      h: 2.9,
      r: 1.9,
      top: 1.7,
      n: 'round',
      color: 'f4f3ee',
      door: { deg: 0, w: 0.8, h: 1.9, color: '8a2a24' },
      windows: false,
      gallery: { out: 0.45, style: 'plain', rail: 'iron', color: 'f4f3ee' },
      lantern: {
        r: 1.55,
        h: 2.5,
        sill: 0.3,
        n: 12,
        bars: 'square',
        top: 'dome',
        rise: 1.3,
        color: 'e8e8e4',
        roof: '5a5e60',
        vane: true
      }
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
