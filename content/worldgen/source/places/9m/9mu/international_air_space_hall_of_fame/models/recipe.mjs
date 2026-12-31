// International Air & Space Hall of Fame: The 1935 Ford Building in Balboa Park, home of the San Diego Air and Space Museum: a round cream streamline pavilion ringed with blue vertical strips beside a high drum at the entrance, and a white latticed glass dome over the inner court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'international_air_space_hall_of_fame',
  title: 'International Air & Space Hall of Fame',
  anchor: [-117.15437105,32.72622213],
  heading: -16.699,
  description: 'The 1935 Ford Building in Balboa Park, home of the San Diego Air and Space Museum: a round cream streamline pavilion ringed with blue vertical strips beside a high drum at the entrance, and a white latticed glass dome over the inner court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.43,-43.52],[11.29,-47.01],[2.04,-48.48],[-6.6,-47.66],[-17.58,-45.18],[-24,-42.12],[-30.08,-38.45],[-35.11,-33.92],[-39.56,-28.7],[-44.21,-19.34],[-47.27,-7.4],[-50.7,-5.55],[-53.23,-2.38],[-54.1,0.51],[-54.14,4.17],[-53.28,11.77],[-49,27.22],[-43.43,34.91],[-35.52,41.74],[-29.19,46],[-27.92,43.5],[-19.21,47.69],[-16.69,47.13],[-14.69,44.85],[-14.18,43.17],[-6.43,44.45],[3.5,44.53],[13.84,42.4],[20.51,39.42],[25.97,36.06],[31.15,31.06],[35.74,25.36],[39.74,18.16],[43.63,5.18],[44.25,-0.41],[41.49,-13.04],[46.3,-14.22],[50.49,-17.68],[52.67,-21.48],[53.83,-25.33],[54.56,-30.36],[53.95,-34.47],[52.46,-39.11],[49.57,-42.6],[41.11,-46.72],[35.86,-46.72],[28.96,-43.81],[24.7,-40.11]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcd3bf', trim: 'e8e2d2', roof: '98948a', base: 'b0a894', glass: '3a4c60', door: '2c3a48' },
  mat: { wall: 'stucco', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: 1,
      face: { bay: 8, w: 0.7, h: 0.66, surround: 'none', sill: false, glass: '2c4470' },
      pilasters: { bay: 8, w: 1.5, d: 0.3, color: '2f5590', caps: false, under: -0.4 },
      cornice: 'band',
      corniceColor: '2f5590',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { circle: [37,-28,15.5,20,0] },
      h: 19,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: '2f5590',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [37,-28,11.5,20,0] },
      y: 19,
      h: 4.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'saucer', rise: 1.5, color: 'b8b4a8' }
    },
    {
      of: { circle: [-7,2,24,20,0] },
      y: 12.5,
      h: 1.6,
      face: 'blank',
      base: false,
      roof: { type: 'dome', rise: 6.5, color: 'dde3e6' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      color: '2f5590',
      at: [[43.7,0,-42.36,1.1,16.6,0.8,155],[47.71,0,-39.69,1.1,16.6,0.8,137.5],[50.73,0,-35.93,1.1,16.6,0.8,120],[52.47,0,-31.43,1.1,16.6,0.8,102.5],[52.79,0,-26.62,1.1,16.6,0.8,85],[51.64,0,-21.93,1.1,16.6,0.8,67.5],[49.14,0,-17.81,1.1,16.6,0.8,50],[45.52,0,-14.63,1.1,16.6,0.8,32.5],[41.1,0,-12.69,1.1,16.6,0.8,15],[36.31,0,-12.17,1.1,16.6,0.8,-2.5],[31.58,0,-13.11,1.1,16.6,0.8,-20]]
    },
    { t: 'door', at: [48.17887566438268,-39.99969744953066], deg: 137, w: 6, h: 5.5, lights: [4,3] }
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
