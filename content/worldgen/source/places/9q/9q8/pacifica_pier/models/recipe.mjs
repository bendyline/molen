// Pacifica Pier: A concrete fishing pier on the ocean front at Pacifica, California. A narrow deck on tall paired piles runs about 330 m out from the sea wall and turns at the end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pacifica_pier',
  title: 'Pacifica Pier',
  anchor: [-122.4960871,37.6333773],
  heading: 0,
  description: 'A concrete fishing pier on the ocean front at Pacifica, California. A narrow deck on tall paired piles runs about 330 m out from the sea wall and turns at the end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  bury: 3,
  tone: {
    wall: 'b9ae9b',
    wall2: 'c98457',
    trim: 'c9bfac',
    roof: 'a4492f',
    base: '8f6a4f',
    glass: '3a4143',
    door: '7a4a34',
    metal: '56636a'
  },
  mat: {
    wall: 'concrete_plain',
    wall2: 'wood_painted_lap',
    trim: 'concrete_plain',
    roof: 'tile_ceramic',
    base: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [155,0,14,17,0] },
      h: 7.7,
      floors: 1,
      slot: 'base',
      color: '8f6a4f',
      face: 'blank',
      base: false,
      pilasters: { bay: 1.2, w: 0.6, d: 0.3, slot: 'base', color: '7d5a44', caps: false },
      roof: { type: 'flat', color: 'b5ac9b' }
    },
    {
      of: { rect: [155,0,14.8,17.8,0] },
      y: 7.7,
      h: 1.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'flat', color: 'b9b1a0', parapet: 0.25 }
    },
    {
      of: { rect: [156.5,-4.8,7,5.4,0] },
      y: 8.9,
      h: 3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 2.4, w: 1.1, h: 0.42, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.7 }
    },
    {
      of: { rect: [-9,0,314,6.2,0] },
      y: 7.7,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'c0b8a8', parapet: 0.95, thick: 0.3 }
    },
    {
      of: { rect: [-166,-20.6,6.2,47.4,0] },
      y: 7.7,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'c0b8a8', parapet: 0.95, thick: 0.3 }
    },
    { of: { rect: [-9,0,312,5.6,0] }, y: 9.5, h: 0.1, floors: 1, hidden: true },
    { of: { rect: [155,0,14.4,17.4,0] }, y: 8.9, h: 0.1, floors: 1, hidden: true }
  ],
  parts: [
    {
      t: 'rods',
      slot: 'wall',
      color: 'a99e8c',
      lines: [
        [[-152,7.8,-2],[-152,-7,-2.35],0.42],
        [[-152,7.8,2],[-152,-7,2.35],0.42],
        [[-140,7.8,-2],[-141.4,-7,-2.35],0.42],
        [[-140,7.8,2],[-138.6,-7,2.35],0.42],
        [[-128,7.8,-2],[-128,-7,-2.35],0.42],
        [[-128,7.8,2],[-128,-7,2.35],0.42],
        [[-116,7.8,-2],[-116,-7,-2.35],0.42],
        [[-116,7.8,2],[-116,-7,2.35],0.42],
        [[-104,7.8,-2],[-104,-7,-2.35],0.42],
        [[-104,7.8,2],[-104,-7,2.35],0.42],
        [[-92,7.8,-2],[-93.4,-7,-2.35],0.42],
        [[-92,7.8,2],[-90.6,-7,2.35],0.42],
        [[-80,7.8,-2],[-80,-7,-2.35],0.42],
        [[-80,7.8,2],[-80,-7,2.35],0.42],
        [[-68,7.8,-2],[-68,-7,-2.35],0.42],
        [[-68,7.8,2],[-68,-7,2.35],0.42],
        [[-56,7.8,-2],[-56,-7,-2.35],0.42],
        [[-56,7.8,2],[-56,-7,2.35],0.42],
        [[-44,7.8,-2],[-45.4,-7,-2.35],0.42],
        [[-44,7.8,2],[-42.6,-7,2.35],0.42],
        [[-32,7.8,-2],[-32,-7,-2.35],0.42],
        [[-32,7.8,2],[-32,-7,2.35],0.42],
        [[-20,7.8,-2],[-20,-7,-2.35],0.42],
        [[-20,7.8,2],[-20,-7,2.35],0.42],
        [[-8,7.8,-2],[-8,-7,-2.35],0.42],
        [[-8,7.8,2],[-8,-7,2.35],0.42],
        [[4,7.8,-2],[2.6,-7,-2.35],0.42],
        [[4,7.8,2],[5.4,-7,2.35],0.42],
        [[16,7.8,-2],[16,-7,-2.35],0.42],
        [[16,7.8,2],[16,-7,2.35],0.42],
        [[28,7.8,-2],[28,-7,-2.35],0.42],
        [[28,7.8,2],[28,-7,2.35],0.42],
        [[40,7.8,-2],[40,-7,-2.35],0.42],
        [[40,7.8,2],[40,-7,2.35],0.42],
        [[52,7.8,-2],[50.6,-7,-2.35],0.42],
        [[52,7.8,2],[53.4,-7,2.35],0.42],
        [[64,7.8,-2],[64,-7,-2.35],0.42],
        [[64,7.8,2],[64,-7,2.35],0.42],
        [[76,7.8,-2],[76,-7,-2.35],0.42],
        [[76,7.8,2],[76,-7,2.35],0.42],
        [[88,7.8,-2],[88,-7,-2.35],0.42],
        [[88,7.8,2],[88,-7,2.35],0.42],
        [[100,7.8,-2],[98.6,-7,-2.35],0.42],
        [[100,7.8,2],[101.4,-7,2.35],0.42],
        [[112,7.8,-2],[112,-7,-2.35],0.42],
        [[112,7.8,2],[112,-7,2.35],0.42],
        [[124,7.8,-2],[124,-7,-2.35],0.42],
        [[124,7.8,2],[124,-7,2.35],0.42],
        [[136,7.8,-2],[136,-7,-2.35],0.42],
        [[136,7.8,2],[136,-7,2.35],0.42],
        [[148,7.8,-2],[146.6,-7,-2.35],0.42],
        [[148,7.8,2],[149.4,-7,2.35],0.42],
        [[-168,7.8,-14],[-168.35,-7,-14],0.42],
        [[-164,7.8,-14],[-163.65,-7,-14],0.42],
        [[-168,7.8,-26],[-168.35,-7,-26],0.42],
        [[-164,7.8,-26],[-163.65,-7,-26],0.42],
        [[-168,7.8,-38],[-168.35,-7,-38],0.42],
        [[-164,7.8,-38],[-163.65,-7,-38],0.42]
      ]
    },
    { t: 'fins', mass: 5, edges: [0], y: 0, h: 4.6, bay: 26, w: 0.14, d: 0.14, color: '56636a' },
    { t: 'fins', mass: 5, edges: [0], y: 4.4, h: 0.16, bay: 26, w: 1.3, d: 0.3, color: '56636a' },
    { t: 'fins', mass: 6, edges: 'all', y: 0, h: 2.1, bay: 1.8, w: 0.07, d: 0.07, color: '7c8587' },
    { t: 'door', mass: 2, edge: 0, w: 1.2, h: 2.2 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
