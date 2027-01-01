// Vytautas the Great War Museum: The Vytautas the Great War Museum in Kaunas: a symmetrical grey modernist front with a tall central block of upright piers under a flag, an arched stair entrance, and two heavy end pavilions with blank upper walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vytautas_the_great_war_museum',
  title: 'Vytautas the Great War Museum',
  anchor: [23.91164987,54.90011055],
  heading: 3.18,
  description: 'The Vytautas the Great War Museum in Kaunas: a symmetrical grey modernist front with a tall central block of upright piers under a flag, an arched stair entrance, and two heavy end pavilions with blank upper walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'aaa294', trim: 'c4bcac', roof: '6c6a66', base: '7c7468', glass: '38424a', door: '2a2622', wall2: '9d9688' },
  mat: { wall: 'concrete_plain', roof: 'membrane' },
  masses: [
    {
      of: { rect: [17.6,10.7,54.8,39.4,0] },
      h: 12,
      floors: [5,4,3],
      face: { style: 'georgian', bay: 3, w: 1.6, surround: 'none', rows: { "2": 'blank' } },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-31.7,-21.4,44.199999999999996,25.2,0] },
      h: 10,
      floors: 2,
      face: { style: 'georgian', bay: 4, w: 1.6, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [22,-14.8,63.599999999999994,12,0] },
      h: 11,
      floors: 2,
      face: { style: 'georgian', bay: 4, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-4.7,24,14.6,20,0] },
      h: 16,
      floors: [5,4,7],
      face: { style: 'georgian', bay: 3.4, w: 1.5, surround: 'none', rows: { "2": 'blank' } },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 },
      y: 0.04
    },
    {
      of: { rect: [48.4,15,11.200000000000003,38,0] },
      h: 16,
      floors: [5,4,7],
      face: { style: 'georgian', bay: 3.4, w: 1.5, surround: 'none', rows: { "2": 'blank' } },
      courses: [2],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1 },
      y: 0.06
    },
    {
      of: { rect: [21.5,22.7,19,17.4,0] },
      h: 20,
      floors: [5,15],
      face: 'blank',
      cornice: 'band',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.6 },
      y: 0.08
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', at: [[13.2,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'trim', at: [[15.95,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'trim', at: [[18.7,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'trim', at: [[21.45,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'trim', at: [[24.2,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'trim', at: [[26.95,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'trim', at: [[29.7,7,31.9,1,12.4,0.9]] },
    { t: 'boxes', slot: 'glass', at: [[14.6,7.4,31.5,1,11,0.12]] },
    { t: 'boxes', slot: 'glass', at: [[17.35,7.4,31.5,1,11,0.12]] },
    { t: 'boxes', slot: 'glass', at: [[20.1,7.4,31.5,1,11,0.12]] },
    { t: 'boxes', slot: 'glass', at: [[22.85,7.4,31.5,1,11,0.12]] },
    { t: 'boxes', slot: 'glass', at: [[25.6,7.4,31.5,1,11,0.12]] },
    { t: 'boxes', slot: 'glass', at: [[28.35,7.4,31.5,1,11,0.12]] },
    { t: 'boxes', slot: 'trim', at: [[21.5,20.6,26,13,1.8,6]] },
    { t: 'gate', at: [21.5,34.6], w: 13, h: 5, thick: 2.4, color: '8e7468', arches: [{"w":8,"h":3.8,"head":"segment"}] },
    { t: 'door', mass: 5, edge: 0, w: 3, h: 4, y: 0, steps: 0 },
    { t: 'flag', at: [21.5,27], y: 22.4, h: 9, color: 'a8282c' }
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
