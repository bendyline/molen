// Ribat of Monastir: The Ribat of Monastir: a square sandy-stone fortress round a court, with rounded merlons, polygonal corner bastions, the tall round watchtower at one corner and the gate with its octagonal tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ribat_of_monastir',
  title: 'Ribat of Monastir',
  anchor: [10.8329432,35.77616],
  heading: 143,
  description: 'The Ribat of Monastir: a square sandy-stone fortress round a court, with rounded merlons, polygonal corner bastions, the tall round watchtower at one corner and the gate with its octagonal tower.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[37.18,33.55],[39.27,32.4],[40.2,27.94],[33.28,25.46],[32.49,13.64],[36.11,13.64],[36.16,10.35],[32.69,10.14],[33.24,0.56],[37.07,0.71],[38.39,-5.88],[33.06,-8.07],[32.62,-27.21],[34.17,-27.25],[31.33,-35.15],[33.08,-36.27],[31.15,-40.15],[28.62,-37.2],[16.94,-36.59],[16.95,-40.23],[10.07,-39.95],[10.23,-42.57],[-0.43,-42.11],[-0.3,-39.88],[-7.17,-39.6],[-7.18,-37.18],[-20.12,-36.92],[-21.56,-39.83],[-26.22,-38.49],[-24.8,-23.46],[-27.36,-23.27],[-27.72,-15.95],[-24.76,-15.86],[-24.16,-6.6],[-28.22,-6.03],[-28.29,0.91],[-26.69,1.2],[-28.91,17.42],[-40.78,16.66],[-41.06,33.13],[-31.56,34.23],[-27.02,39.46],[-17.09,37.55],[-17.05,39.11],[-11.67,39.21],[-11.56,36.26],[0.16,37.21],[1.5,41.85],[8.04,40.42],[7.82,36.3],[18.24,36.57],[19.68,39.47],[21,36.52],[30.83,36.35],[30.72,41.73],[35.91,41.7]],
      holes: [
        [[19.42,26.54],[19.92,19.03],[24.38,18.75],[24.1,-7.85],[12.91,-7.49],[12.77,-10.93],[-10.39,-10.79],[-10.37,-19.26],[-15.02,-19.13],[-14.42,17.12],[-18.93,17.05],[-18.8,26.55]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -45.5,
    z: -47,
    step: 6,
    nx: 17,
    h: [-7.5,-5.8,-4.1,-2.8,-1.8,-1.1,-1.2,-1.4,-1.6,-1.8,-1.9,-1.9,-1.9,-1.9,-1.9,-1.9,-1.6,-7.9,-6,-4.4,-2.9,-1.8,-1.2,-1,-1.1,-1.3,-1.5,-1.7,-1.9,-1.9,-1.9,-1.9,-1.7,-1.4,-8,-6.1,-4.3,-2.8,-1.7,-1.1,-0.8,-0.8,-1,-1.2,-1.5,-1.7,-1.9,-1.9,-1.8,-1.6,-1.2,-7.8,-5.8,-4,-2.4,-1.4,-0.7,-0.3,-0.5,-0.7,-1,-1.3,-1.6,-1.8,-1.9,-1.8,-1.6,-1.3,-6.9,-5.1,-3.3,-2,-1.1,-0.3,0.1,-0.1,-0.4,-0.7,-1.2,-1.7,-1.9,-1.9,-1.9,-1.8,-1.5,-6,-4.2,-2.7,-1.6,-0.6,0.1,0.1,0.1,-0.1,-0.6,-1.2,-1.7,-1.9,-1.9,-1.9,-1.7,-1.5,-5.1,-3.4,-2.1,-0.9,0.1,0.1,0.1,0.1,-0.1,-0.5,-1.1,-1.5,-1.7,-1.9,-1.8,-1.5,-1.2,-3.9,-2.7,-1.4,-0.2,0.2,0.2,0.1,0,-0.2,-0.5,-1,-1.2,-1.4,-1.6,-1.5,-1.3,-1,-3.1,-2,-0.7,0.2,0.4,0.4,0.3,0.1,-0.1,-0.4,-0.6,-0.9,-1.1,-1.1,-1,-0.9,-0.8,-2.5,-1.4,-0.3,0.3,0.7,0.8,0.6,0.4,0.2,0,-0.3,-0.5,-0.6,-0.5,-0.4,-0.4,-0.3,-2.1,-1,-0.2,0.4,0.9,1,0.9,0.7,0.5,0.3,0,-0.2,-0.2,-0.1,0.1,0.2,0.2,-1.7,-0.8,0,0.7,1,1,1,1,0.8,0.5,0.3,0.1,0,0.1,0.4,0.7,0.8,-1.5,-0.6,0.2,0.8,1,1,1,1,1,0.8,0.6,0.4,0.2,0.4,0.9,1.2,1.3,-1.3,-0.5,0.3,0.7,0.9,1,1,1,1,1,0.9,0.7,0.6,1,1.5,1.8,1.9,-1.2,-0.3,0.3,0.7,0.9,1,1,1,1,1,1,1,1.2,1.5,2,2.3,2.4,-1.1,-0.5,0,0.6,1,1,1,1,1,1,1,1.3,1.6,1.9,2.2,2.5,2.8,-1.2,-0.8,-0.4,0.2,0.7,1,1,1,1,1,1.2,1.5,1.9,2.2,2.5,2.7,3]
  }
};

const design = {
  tone: { wall: 'cba777', trim: 'd8ba8a', roof: 'b9a07c', base: 'b39465', glass: '2e261e', door: '5a4028' },
  mat: { wall: 'stone_sandstone', roof: 'gravel', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 2,
      face: { style: 'slits', bay: 6, w: 0.5, h: 0.25, surround: 'none' },
      base: { h: 2, out: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } }
    },
    {
      of: { circle: [35,-33,4,8,22.5] },
      h: 13.5,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [32,-37,2.2,8,22.5] },
      h: 13,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [-23,-36,4.6,8,22.5] },
      h: 15,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [33,0.7,2.6,8,22.5] },
      h: 13,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [-36,31,3,8,22.5] },
      h: 13,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [14,37,2.8,8,22.5] },
      h: 13,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [-23,-36,2.7,16,22.5] },
      h: 29,
      floors: 5,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { circle: [35,29.5,4.4,8,22.5] },
      h: 19.5,
      floors: 2,
      face: { style: 'slits', bay: 4, w: 0.4, h: 0.3, surround: 'none' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 1.1, style: 'pointed' } },
      y: 0.02
    },
    {
      of: { rect: [31,19,12,12,0] },
      h: 19,
      floors: 3,
      face: { style: 'slits', bay: 4, w: 0.6, h: 0.3, surround: 'none' },
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-23,-36], n: 8, slot: 'trim', layers: [[29.6,1.3],[32,1.3],[32.2,1.6],[33.6,0.1]] },
    { t: 'window', mass: 9, edge: 1, y: 0.2, w: 4.6, h: 9, head: 'pointed', color: '3a2c1e' },
    { t: 'door', mass: 9, edge: 1, w: 2.6, h: 4.4, head: 'pointed', surround: 'arch' },
    { t: 'steps', mass: 9, edge: 1, n: 4, w: 5, h: 0.8, out: 1.8 }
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
