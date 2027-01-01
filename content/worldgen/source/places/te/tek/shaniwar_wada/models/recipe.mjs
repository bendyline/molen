// Shaniwar Wada: The fortified enclosure of the Peshwas' palace in Pune: long dark stone ramparts with round bastions, and the Delhi Gate, a tall pointed wooden door between two great round bastions under a timber gallery. The palace inside is gone.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shaniwar_wada',
  title: 'Shaniwar Wada',
  anchor: [73.85534883,18.51938676],
  heading: 180,
  description: 'The fortified enclosure of the Peshwas\' palace in Pune: long dark stone ramparts with round bastions, and the Delhi Gate, a tall pointed wooden door between two great round bastions under a timber gallery. The palace inside is gone.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-7.99,87.97],[-2.61,88.25],[-0.35,83.44],[9.28,83.44],[9.85,85.99],[14.09,88.53],[18.34,86.27],[19.19,79.76],[66.75,78.34],[67.04,83.16],[74.68,86.84],[80.63,80.61],[76.66,73.25],[70.72,73.25],[69.3,-0.93],[75.81,1.05],[80.91,-6.31],[74.68,-12.54],[68.45,-9.71],[67.32,-78.22],[74.96,-80.77],[73.55,-87.57],[66.47,-87.85],[64.21,-82.47],[-67.16,-80.77],[-70.84,-87.57],[-79.9,-84.73],[-79.05,-77.37],[-71.69,-75.11],[-70.84,6.71],[-73.67,5.01],[-79.05,8.13],[-77.64,14.07],[-71.41,14.07],[-68.86,76.93],[-72.54,76.36],[-77.92,81.17],[-75.37,87.97],[-68.29,87.97],[-65.46,81.17],[-9.69,80.04]],
      holes: [
        [[67.89,73.25],[64.49,-80.49],[-69.43,-77.37],[-66.03,76.93],[-9.97,75.51],[-10.25,69.57],[18.34,69],[18.62,74.38]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: '75695a', wall2: '8a6a54', trim: '9c8f7c', base: '665c4f', glass: '232020', door: '52321f', roof: '5c4638' },
  mat: { wall: 'stone_ashlar', wall2: 'brick', base: 'stone_ashlar', trim: 'stone_ashlar', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 1,
      face: 'blank',
      courtFace: 'blank',
      base: { h: 1.2, out: 0.25 },
      courses: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.5, crenel: { w: 1.1, gap: 0.6, h: 0.7, style: 'pointed' } }
    },
    {
      of: { circle: [-5,84.6,5.3,14,0] },
      h: 12.6,
      floors: 2,
      face: { style: 'slits', bay: 3.2, w: 0.35, h: 1, rows: { "0": 'blank' } },
      base: { h: 1.4, out: 0.3 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.6 },
      y: 0.02
    },
    {
      of: { circle: [14.4,84.6,5.3,14,0] },
      h: 12.6,
      floors: 2,
      face: { style: 'slits', bay: 3.2, w: 0.35, h: 1, rows: { "0": 'blank' } },
      base: { h: 1.4, out: 0.3 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 1.6 },
      y: 0.02
    },
    {
      of: { rect: [4.6,79.5,10.4,8.4,0] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat' },
      y: 0.04
    },
    {
      of: { rect: [4.6,79.8,9.4,6.6,0] },
      y: 12.4,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      color: '4d372a',
      face: { style: 'arched', bay: 1.5, w: 0.9, h: 0.75, sillAt: 0.14, surround: 'none', glass: '1d1612' },
      cornice: 'none',
      roof: { type: 'hip', rise: 1.1, over: 1.1 }
    }
  ],
  parts: [
    { t: 'door', at: [4.6,83.85], deg: 0, w: 4.6, h: 7.2, head: 'pointed', surround: 'arch', color: '52321f' },
    { t: 'relief', mass: 3, edge: 0, w: 7.4, y: 0.1, h: 9.4, d: 0.12, slot: 'trim' },
    { t: 'balcony', mass: 3, edge: 0, w: 9.4, depth: 1.2, y: 11.2, color: '4d372a' },
    {
      t: 'boxes',
      color: '6b4a35',
      at: [[0.9999999999999996,9.7,84.1,0.3,0.6,0.8,0],[2.1999999999999997,9.7,84.1,0.3,0.6,0.8,0],[3.3999999999999995,9.7,84.1,0.3,0.6,0.8,0],[4.6,9.7,84.1,0.3,0.6,0.8,0],[5.8,9.7,84.1,0.3,0.6,0.8,0],[7,9.7,84.1,0.3,0.6,0.8,0],[8.2,9.7,84.1,0.3,0.6,0.8,0]]
    },
    { t: 'door', at: [-71.66,-68.98], deg: 89.4, w: 3, h: 4.6, head: 'pointed', surround: 'arch', color: '52321f' },
    { t: 'door', at: [-70.51,37.05], deg: 87.7, w: 2.4, h: 3.8, head: 'pointed', surround: 'arch', color: '52321f' },
    { t: 'flag', at: [4.6,79.8], y: 16.7, h: 7, color: 'd6772a' }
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
