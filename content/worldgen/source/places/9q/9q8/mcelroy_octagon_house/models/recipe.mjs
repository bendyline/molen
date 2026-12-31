// McElroy Octagon House: McElroy Octagon House in San Francisco, United States. Octagonal grey-blue house with narrow white entrance and central lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mcelroy_octagon_house',
  title: 'McElroy Octagon House',
  anchor: [-122.42743854,37.79780261],
  heading: -53.13,
  description: 'McElroy Octagon House in San Francisco, United States. Octagonal grey-blue house with narrow white entrance and central lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-6.73,-2.51],[-6.83,2.86],[-2.82,6.64],[2.42,6.55],[6.34,2.72],[6.25,-2.52],[2.09,-6.48],[-3.15,-6.39]] }
  ],
  parts: []
};

const design = {
  front: 3,
  tone: { wall: '8fb0c8', trim: 'f0f0ea', roof: '6b665f', base: 'a9a59b', glass: '3a4650', door: 'e6e4dc' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', trim: 'plaster_lime' },
  masses: [
    {
      of: 'plan',
      h: 7.6,
      floors: 2,
      face: { bay: 99, n: 1, w: 1.3, h: 0.6, lights: [2,2], surround: 'flat' },
      quoins: true,
      base: { h: 0.9 },
      cornice: 'classical',
      corniceScale: 0.8,
      dentils: 0.6,
      roof: { type: 'hip', pitch: 17, over: 0.25 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [-0.2,0.1],
      y: 8.6,
      r: 1.75,
      n: 8,
      drum: 1.9,
      wins: 8,
      head: 'flat',
      color: 'f0f0ea',
      slot: 'trim',
      rise: 0.9,
      shape: 'cone',
      finial: 'ball',
      finialH: 0.7
    },
    { t: 'chimneys', at: [[2.9,-2.6,10.6,0.9,0.7],[-3.4,2.6,10.6,0.9,0.7]], color: 'b08a78' },
    { t: 'portico', edge: 3, w: 3.1, depth: 2, y: 0.9, h: 3.1, n: 2, r: 0.16, order: 'square', ped: 0, rail: 1 },
    { t: 'door', edge: 3, w: 1.2, h: 2.3, y: 0.9, lights: [1,2] },
    { t: 'steps', edge: 3, n: 5, w: 1.8, h: 0.9, out: 2 }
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
