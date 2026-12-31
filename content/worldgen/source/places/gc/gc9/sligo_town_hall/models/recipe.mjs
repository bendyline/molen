// Sligo Town Hall: Sligo Town Hall: an Italianate palazzo of grey rough stone with two storeys of round-arched windows ringed in honey sandstone, and a tall clock tower with an arched belfry and a steep slate cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sligo_town_hall',
  title: 'Sligo Town Hall',
  anchor: [-8.47591452,54.27291853],
  heading: -14.036,
  description: 'Sligo Town Hall: an Italianate palazzo of grey rough stone with two storeys of round-arched windows ringed in honey sandstone, and a tall clock tower with an arched belfry and a steep slate cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-5.48,-13.35],[-2.43,-13.31],[-2.31,-10.94],[-15.79,-10.89],[-15.79,15.7],[16.22,15.62],[16.18,-9.38],[14.19,-9.34],[14.23,-15.98],[-5.56,-15.88]]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: '8d877a', trim: 'c4a878', base: '7a756b', roof: '555a62', glass: '272d32', door: '5a3424', wall2: 'ab946c' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', wall2: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [5.4,6],
      face: {
        style: 'arched',
        bay: 2.9,
        w: 1.45,
        h: 0.7,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'arch',
        trim: 'd0b078',
        frame: 'd8d2c4',
        rows: { "1": { h: 0.6, sillAt: 0.12 } }
      },
      base: { h: 1.1, out: 0.18 },
      courses: [1],
      quoins: 'c4a878',
      cornice: 'classical',
      corniceScale: 1.6,
      corniceColor: 'c4a878',
      dentils: true,
      roof: { type: 'hip', pitch: 24, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-12.3,-2.6],
      w: 5.6,
      d: 5.6,
      h: 22,
      stages: [3,1.1,1.1],
      slot: 'wall2',
      belfry: { n: 2, w: 1.3, h: 2.8 },
      clock: { r: 1.1 },
      quoins: 'c4a878',
      top: 'pyramid',
      topH: 6.2,
      topColor: '555a62'
    },
    { t: 'boxes', slot: 'trim', color: 'c4a878', near: 1, at: [[-12.3,23.2,-0.75,1.1,1.7,0.6,0]] },
    { t: 'boxes', slot: 'trim', color: 'c4a878', near: 1, at: [[-10.450000000000001,23.2,-2.6,1.1,1.7,0.6,90]] },
    { t: 'boxes', slot: 'trim', color: 'c4a878', near: 1, at: [[-12.3,23.2,-4.45,1.1,1.7,0.6,180]] },
    { t: 'boxes', slot: 'trim', color: 'c4a878', near: 1, at: [[-14.15,23.2,-2.6000000000000005,1.1,1.7,0.6,270]] },
    {
      t: 'rods',
      color: '2a2c2e',
      near: 2,
      lines: [[[-12.9,28.2,-2.6],[-11.7,28.2,-2.6],0.07],[[-12.3,27.6,-2.6],[-12.3,29.4,-2.6],0.08]]
    },
    { t: 'door', mass: 0, edge: 3, u: 0.42, w: 2.2, h: 4, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[-9,13.4,15.2,1.6,0.9],[10,13,15.2,1.6,0.9]], color: 'ab946c' }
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
