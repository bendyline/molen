// Musical Instrument Museum (Phoenix): The Musical Instrument Museum in north Phoenix: broad, mostly windowless blocks faced in bands of tan sandstone, a taller theatre block, a dark entrance wall with glass doors and the letters MIM, and a low sandstone sign wall with the museum’s name.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'musical_instrument_museum_phoenix',
  title: 'Musical Instrument Museum (Phoenix)',
  anchor: [-111.97837242,33.66761011],
  heading: -88.091,
  description: 'The Musical Instrument Museum in north Phoenix: broad, mostly windowless blocks faced in bands of tan sandstone, a taller theatre block, a dark entrance wall with glass doors and the letters MIM, and a low sandstone sign wall with the museum’s name.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-87.63,-50.01],[-88.73,-38.04],[-65.13,-38.82],[-63.73,3.15],[-57.81,1.72],[-48.9,0.42],[-48.73,5.64],[-45.25,5.52],[-43.38,54.2],[3.31,52.39],[3.24,50.4],[26.83,49.61],[26.79,48.37],[30.76,48.24],[30.81,49.48],[53.65,48.72],[53.52,44.74],[88.03,43.35],[87.08,14.79],[80.62,15],[79.98,-4.37],[82.62,-7.2],[77.72,-12.5],[81.36,-15.11],[81.27,-17.84],[85.25,-17.97],[84.87,-29.39],[88.35,-29.51],[87.52,-46.89],[77.58,-46.56],[77.89,-37.37],[71.67,-37.16],[71.57,-40.15],[49.22,-39.4],[50.86,2.07],[47.38,2.18],[47.25,-1.78],[41.04,-1.58],[41.53,5.61],[33.38,7.62],[21.03,9.77],[9.82,9.16],[2.32,7.92],[2.13,2.45],[3.62,2.4],[3.29,-7.53],[3.63,-12.52],[4.7,-17.53],[6.54,-22.06],[8.41,-25.6],[11.03,-28.92],[4.58,-28.71],[4.13,-42.12],[0.64,-42.25],[0.52,-45.98],[-25.8,-44.86],[-26.1,-53.79],[-55.93,-53.8]],
      holes: [[[68.29,2.98],[63.94,6.6],[59.31,9.5],[51.71,12.73],[52.11,24.66],[69.23,23.84]]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 39,
  tone: { wall: 'c79f78', wall2: '77746c', trim: 'd8bc98', roof: 'a49a8c', base: 'a88a6c', glass: '2c3a42', door: '303438' },
  mat: { wall: 'stone_sandstone', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 10.5,
      floors: 2,
      face: 'blank',
      faces: {
        "8": { style: 'modern', bay: 5, w: 1.1, h: 0.7 },
        "17": { style: 'modern', bay: 4, w: 1.2, h: 0.6 },
        "57": { style: 'modern', bay: 6, w: 1, h: 0.7 }
      },
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-66,-18,34,36,0] },
      y: 0.02,
      h: 15.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-22,25,36,40,0] },
      y: 0.02,
      h: 13.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [65,-8,22,40,0] },
      y: 0.02,
      h: 13,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'bd946e',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [20,15.5,36,10,0] },
      y: 0.02,
      h: 12,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [2.6,6.4,11], h: 0.7, out: 0.05, color: 'd8b892' },
    { t: 'bands', mass: 1, ys: [4.6,8.8], h: 0.4, out: 0.04, color: 'b48c68' },
    { t: 'bands', mass: 2, ys: [2.6,6.4,11], h: 0.7, out: 0.05, color: 'd8b892' },
    { t: 'bands', mass: 2, ys: [4.6,8.8], h: 0.4, out: 0.04, color: 'b48c68' },
    { t: 'bands', mass: 3, ys: [2.6,6.4,11], h: 0.7, out: 0.05, color: 'd8b892' },
    { t: 'bands', mass: 3, ys: [4.6,8.8], h: 0.4, out: 0.04, color: 'b48c68' },
    { t: 'bands', mass: 0, ys: [2.6,6.4], h: 0.7, out: 0.05, color: 'd8b892' },
    { t: 'bands', mass: 0, ys: [4.6,8.8], h: 0.4, out: 0.04, color: 'b48c68' },
    { t: 'box', at: [18,3.4,8.4], size: [12,6.8,1.2], slot: 'glass' },
    { t: 'box', at: [18,7,7.6], size: [14,0.5,3.4], color: '4c4c4a' },
    { t: 'sign', at: [18,7.6], deg: 180, text: 'MIM', h: 2.4, y: 8, color: 'e6e2d8' },
    { t: 'sign', at: [-70,-36.3], deg: 180, text: 'MIM', h: 3.6, y: 10, color: '3b3835' },
    { t: 'box', at: [30,1.1,-52], size: [22,2.2,0.9], color: 'c4a37e' },
    {
      t: 'sign',
      at: [30,-52.6],
      deg: 180,
      text: 'MUSICAL INSTRUMENT MUSEUM 4725',
      h: 0.9,
      y: 0.8,
      w: 21,
      color: '3b3228'
    },
    { t: 'sign', at: [34,-51.3], deg: 180, text: 'MIM', h: 4.4, y: 1.4, color: '6a625a' }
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
