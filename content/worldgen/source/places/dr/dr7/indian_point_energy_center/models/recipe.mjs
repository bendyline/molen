// Indian Point Energy Center: The Indian Point nuclear power station on the Hudson: two tan containment domes on tall round drums, the smaller dome of the first unit between them, a red and white striped stack, and red brick turbine halls with ribbed tan upper walls toward the river.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'indian_point_energy_center',
  title: 'Indian Point Energy Center',
  anchor: [-73.9519473,41.270086],
  heading: 45,
  description: 'The Indian Point nuclear power station on the Hudson: two tan containment domes on tall round drums, the smaller dome of the first unit between them, a red and white striped stack, and red brick turbine halls with ribbed tan upper walls toward the river.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-45.48,66.14],[-46.27,59.64],[17.05,52.18],[16.26,45.04],[23.55,44.09],[28.95,51.7],[37.83,57.42],[56.09,58.21],[58.46,77.41],[51.64,78.2],[53.55,95.98],[103.53,90.11],[102.11,78.21],[110.83,77.09],[106.55,39.48],[97.66,40.44],[92.9,-0.18],[40.21,5.85],[23.55,19.65],[13.39,20.92],[9.43,-12.88],[44.19,-16.85],[43.08,-25.89],[44.82,-26.05],[44.97,-35.1],[58.15,-36.52],[57.35,-44.94],[45.13,-43.51],[46.09,-36.84],[43.55,-36.21],[41.64,-53.03],[46.08,-53.66],[41.49,-92.23],[2.29,-87.62],[0.23,-81.76],[-9.14,-92.07],[-21.99,-95.4],[-35.64,-90.33],[-42.46,-81.9],[-44.05,-66.04],[-35.96,-53.51],[-37.07,-50.81],[-23.42,-41.92],[-10.56,-41.76],[-8.66,-14.79],[1.18,-15.42],[1.81,-2.73],[-15.65,-1.14],[-14.69,6.8],[-48.97,10.92],[-50.08,2.83],[-52.93,3.14],[-61.34,-69.37],[-49.92,-70.64],[-49.6,-53.51],[-44.21,-54.14],[-47.22,-80],[-62.45,-78.42],[-62.61,-80.8],[-97.05,-76.83],[-95.94,-67.78],[-107.84,-66.36],[-98.8,9.97],[-87.37,8.7],[-84.83,31.87],[-95.94,33.14],[-92.93,59.64],[-110.53,61.7],[-109.27,73.76]],
      holes: [[[-12.15,-48.11],[3.87,-58.42],[2.28,-74.3],[-4.22,-55.09]]]
    }
  ],
  parts: []
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: '96503e', trim: '8a7a68', roof: '7d7a74', base: '8a8478', glass: '2e3a42' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: 2,
      face: { style: 'modern', bay: 8, w: 2.4, h: 0.35 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-73.5,-29,43,66,0] },
      h: 30,
      color: '96503e',
      y: 0.02,
      face: { style: 'modern', bay: 7, w: 2.6, h: 0.35 },
      floors: 4,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-73.5,-29,40,63,0] },
      y: 30,
      h: 14,
      color: 'bfae92',
      face: 'blank',
      base: false,
      pilasters: { bay: 4, w: 1, d: 0.5, color: 'd2c4a8' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-18,38,56,28,0] },
      h: 30,
      color: '96503e',
      y: 0.02,
      face: { style: 'modern', bay: 7, w: 2.6, h: 0.35 },
      floors: 4,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-18,38,53,25,0] },
      y: 30,
      h: 14,
      color: 'bfae92',
      face: 'blank',
      base: false,
      pilasters: { bay: 4, w: 1, d: 0.5, color: 'd2c4a8' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [80,68,42,44,-7] },
      y: 0.02,
      h: 24,
      color: '96503e',
      face: { style: 'modern', bay: 7, w: 2.6, h: 0.4 },
      floors: 3,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [25,-34,34,26,-7] },
      y: 0.02,
      h: 28,
      color: '9a9890',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      near: 1,
      of: { rect: [-78,45,34,22,-7] },
      y: 0.02,
      h: 9,
      color: 'd8d6cf',
      face: { style: 'modern', bay: 6, w: 2, h: 0.4 },
      floors: 2,
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-22,-75],
      layers: [[0,22.5],[58,22.5],[58.1,23.1],[60,23.1],[60.1,22.3],[67,20.6],[73,16.6],[77.5,10.5],[79.6,4.5],[80,0.4]],
      color: 'b4a382'
    },
    { t: 'turned', at: [-22,-75], layers: [[79.8,1.6],[82.5,1.4]], color: '8d846e', near: 1 },
    {
      t: 'turned',
      at: [45,32],
      layers: [[0,22.5],[58,22.5],[58.1,23.1],[60,23.1],[60.1,22.3],[67,20.6],[73,16.6],[77.5,10.5],[79.6,4.5],[80,0.4]],
      color: 'b4a382'
    },
    { t: 'turned', at: [45,32], layers: [[79.8,1.6],[82.5,1.4]], color: '8d846e', near: 1 },
    { t: 'turned', at: [22,-5], layers: [[0,12],[36,12],[40,10],[43,6],[44,0.4]], color: 'cdbfa0' },
    { t: 'turned', at: [2,-46], layers: [[0,3.8],[58,3]], color: 'd8d6cf' },
    { t: 'turned', at: [2,-46], layers: [[58,3],[70,2.84]], color: 'a8362e' },
    { t: 'turned', at: [2,-46], layers: [[70,2.84],[82,2.68]], color: 'd8d6cf' },
    { t: 'turned', at: [2,-46], layers: [[82,2.68],[94,2.52]], color: 'a8362e' },
    { t: 'turned', at: [2,-46], layers: [[94,2.52],[106,2.36]], color: 'd8d6cf' },
    { t: 'turned', at: [2,-46], layers: [[106,2.36],[118,2.2]], color: 'a8362e' }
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
