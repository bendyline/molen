// Tolstoy Park: Henry Stuart's hand-built round hut: a low drum of weathered concrete block under a dark dome, with two small windows beside the door and a name board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tolstoy_park',
  title: 'Tolstoy Park',
  anchor: [-87.89388889,30.55638889],
  heading: 0,
  description: 'Henry Stuart\'s hand-built round hut: a low drum of weathered concrete block under a dark dome, with two small windows beside the door and a name board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9b9484', trim: '827c6e', base: '8d8678', roof: '6c6758', glass: '2a2c2a', door: '4a3a2c' },
  mat: { wall: 'concrete_plain', roof: 'concrete_plain', trim: 'concrete_plain' },
  masses: [
    {
      of: { circle: [0,0,2.55,20,9] },
      h: 2.15,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, out: 0.06 },
      cornice: 'band',
      roof: { type: 'dome', rise: 2.15, over: 0.22, finial: false }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: 'd5d0c0', at: [[-1.576093376833685,0.72,2.0173075292332086,0.66,1.08,0.1,-38]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2c2a',
      near: 1,
      at: [[-1.6007198358467114,0.8,2.048827959377477,0.5,0.92,0.1,-38]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd5d0c0',
      near: 2,
      at: [[-1.6253462948597377,0.8,2.0803483895217463,0.05,0.92,0.06,-38],[-1.6253462948597377,1.24,2.0803483895217463,0.5,0.05,0.06,-38]]
    },
    { t: 'boxes', slot: 'trim', color: 'd5d0c0', at: [[1.576093376833685,0.72,2.0173075292332086,0.66,1.08,0.1,38]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2c2a',
      near: 1,
      at: [[1.6007198358467114,0.8,2.048827959377477,0.5,0.92,0.1,38]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd5d0c0',
      near: 2,
      at: [[1.6253462948597377,0.8,2.0803483895217463,0.05,0.92,0.06,38],[1.6253462948597377,1.24,2.0803483895217463,0.5,0.05,0.06,38]]
    },
    { t: 'boxes', slot: 'trim', color: '4a3a2c', at: [[0,0,2.55,0.95,1.75,0.14,0]] },
    { t: 'boxes', slot: 'trim', color: 'd8d3c4', at: [[0,1.82,2.57,1.8,0.26,0.1,0]] }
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
