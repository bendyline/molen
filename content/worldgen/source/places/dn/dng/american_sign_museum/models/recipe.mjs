// American Sign Museum: A long red-brick factory in Camp Washington holding the American Sign Museum, with vintage signs on steel frames along Monmouth Avenue, the big white Cincinnati Gardens letters with their three relief panels, and a tall fiberglass figure holding a welcome sign.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'american_sign_museum',
  title: 'American Sign Museum',
  anchor: [-84.5394202,39.14370082],
  heading: 5.064,
  description: 'A long red-brick factory in Camp Washington holding the American Sign Museum, with vintage signs on steel frames along Monmouth Avenue, the big white Cincinnati Gardens letters with their three relief panels, and a tall fiberglass figure holding a welcome sign.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[66.57,39.58],[66.34,-39.21],[48.68,-39.04],[48.76,-9.29],[45.74,-9.25],[45.79,-0.9],[41.39,-0.74],[41.36,6.94],[49.27,6.94],[49.22,11.59],[35.98,11.83],[36.07,4.86],[-7.2,4.5],[-7.33,-7.34],[-18.24,-7.29],[-18.9,-6.79],[-18.86,-6.32],[-49.26,-5.72],[-49.04,4.72],[-55.53,4.83],[-55.52,15.52],[-66.46,15.34],[-66.46,38.81]]
    }
  ],
  parts: []
};

const design = {
  front: 22,
  ground: false,
  tone: { wall: '93533f', trim: 'c8b8a0', roof: '8e8a84', base: '6a4a40', glass: '2c343a', door: '33302c' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { style: 'mill', bay: 5.2, w: 2.2, h: 0.42, sillAt: 0.36, head: 'segment', frame: '3a3430', glass: '2c343a' },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'box', at: [-58,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-50.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-43,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-35.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-28,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-20.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-13,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-5.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [2,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [9.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [17,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [24.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [32,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [39.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [47,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [54.5,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [62,0,40.9], size: [0.3,7.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [2,7.1,40.9], size: [120.4,0.3,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [2,4.4,40.9], size: [120.4,0.22,0.22], color: '6a3028', deg: 0, near: 1 },
    { t: 'box', at: [-27.5,7.4,40.9], size: [45,0.2,0.3], color: '6a3028', deg: 0 },
    { t: 'box', at: [-48.07,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-48.69,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-48.69,8.94,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-48.69,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-48.07,7.7,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-45.59,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-45.59,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-45.59,8.94,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-45.59,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-45.59,7.7,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-43.73,10.18,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-42.49,10.18,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-43.11,9.56,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-43.11,8.94,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-43.73,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-42.49,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-43.73,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-42.49,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-40.63,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-41.25,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-41.25,8.94,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-41.25,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-40.63,7.7,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-38.15,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-38.15,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-38.15,8.94,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-38.15,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-38.15,7.7,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-36.29,10.18,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-35.050000000000004,10.18,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-35.67,9.56,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-35.67,8.94,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-36.29,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-35.050000000000004,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-36.29,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-35.050000000000004,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-33.81,10.18,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-32.57000000000001,10.18,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-33.190000000000005,9.56,40.9],
      size: [1.8599999999999999,0.6324,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-33.190000000000005,8.94,40.9],
      size: [1.8599999999999999,0.6324,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-33.81,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-32.57000000000001,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-33.81,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-32.57000000000001,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-30.71,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-31.330000000000002,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-30.09,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-30.71,8.94,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-31.330000000000002,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-30.09,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-31.330000000000002,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-30.09,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-28.23,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-28.23,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-28.23,8.94,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-28.23,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-28.23,7.7,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-25.75,10.18,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-25.75,9.56,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-25.75,8.94,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-25.75,8.32,40.9], size: [0.62,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-25.75,7.7,40.9], size: [1.8599999999999999,0.6324,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-21.66,9.940000000000001,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-22.22,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-22.22,8.82,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-21.1,8.82,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-22.22,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-21.1,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-21.66,7.7,40.9], size: [1.6800000000000002,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-19.419999999999998,9.940000000000001,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-19.979999999999997,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-18.86,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-19.419999999999998,8.82,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-19.979999999999997,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-18.86,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-19.979999999999997,7.7,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-18.86,7.7,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-17.46,9.940000000000001,40.9], size: [1.12,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-17.74,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-16.62,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-17.46,8.82,40.9], size: [1.12,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-17.74,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-16.62,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-17.74,7.7,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-16.62,7.7,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-15.219999999999999,9.940000000000001,40.9],
      size: [1.12,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-15.5,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-14.379999999999999,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-15.5,8.82,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-14.379999999999999,8.82,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-15.5,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-14.379999999999999,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-15.219999999999999,7.7,40.9], size: [1.12,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-12.7,9.940000000000001,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-13.26,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-12.979999999999999,8.82,40.9], size: [1.12,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-13.26,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-12.7,7.7,40.9], size: [1.6800000000000002,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-11.02,9.940000000000001,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-9.899999999999999,9.940000000000001,40.9],
      size: [0.56,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.459999999999999,9.38,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-10.459999999999999,8.82,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.02,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-9.899999999999999,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-11.02,7.7,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    { t: 'box', at: [-9.899999999999999,7.7,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-8.219999999999999,9.940000000000001,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-8.78,9.38,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-8.219999999999999,8.82,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-7.659999999999998,8.26,40.9], size: [0.56,0.5712,0.2], color: 'f2f0ea', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-8.219999999999999,7.7,40.9],
      size: [1.6800000000000002,0.5712,0.2],
      color: 'f2f0ea',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-27.5,8.2,40.7], size: [44,1.5,0.06], color: 'b8b4ac', deg: 0 },
    { t: 'box', at: [-46,3.4,41.05], size: [4.2,3.4,0.2], color: '7a5a50', deg: 0 },
    { t: 'box', at: [-46,3.8,41.18], size: [3.4,2.6,0.08], color: 'c2b4a2', deg: 0 },
    { t: 'box', at: [-46,4.2,41.25], size: [1,1.9,0.04], color: '8a7a6a', deg: 0, near: 1 },
    { t: 'box', at: [-40.5,3.4,41.05], size: [4.2,3.4,0.2], color: '7a5a50', deg: 0 },
    { t: 'box', at: [-40.5,3.8,41.18], size: [3.4,2.6,0.08], color: 'c2b4a2', deg: 0 },
    { t: 'box', at: [-40.5,4.2,41.25], size: [1,1.9,0.04], color: '8a7a6a', deg: 0, near: 1 },
    { t: 'box', at: [-35,3.4,41.05], size: [4.2,3.4,0.2], color: '7a5a50', deg: 0 },
    { t: 'box', at: [-35,3.8,41.18], size: [3.4,2.6,0.08], color: 'c2b4a2', deg: 0 },
    { t: 'box', at: [-35,4.2,41.25], size: [1,1.9,0.04], color: '8a7a6a', deg: 0, near: 1 },
    { t: 'box', at: [-20,2.4,40.3], size: [3.4,2.2,0.25], color: 'f0ece0', deg: 0 },
    { t: 'box', at: [-20,3.016,40.46], size: [2.448,0.924,0.04], color: 'b83028', deg: 0, near: 1 },
    { t: 'box', at: [-11,3,40.3], size: [2.4,3,0.25], color: 'b83028', deg: 0 },
    { t: 'box', at: [-11,3.84,40.46], size: [1.728,1.26,0.04], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'box', at: [-3,2.2,40.3], size: [4.6,1.6,0.25], color: '2e6a8a', deg: 0 },
    { t: 'box', at: [-3,2.648,40.46], size: [3.312,0.672,0.04], color: 'e8e4d8', deg: 0, near: 1 },
    { t: 'box', at: [6,3.4,40.3], size: [3,2.4,0.25], color: 'e0b030', deg: 0 },
    { t: 'box', at: [6,4.072,40.46], size: [2.16,1.008,0.04], color: '2a2a30', deg: 0, near: 1 },
    { t: 'box', at: [15,2.6,40.3], size: [3.8,2,0.25], color: '2a6a4a', deg: 0 },
    { t: 'box', at: [15,3.16,40.46], size: [2.7359999999999998,0.84,0.04], color: 'f0ece0', deg: 0, near: 1 },
    { t: 'box', at: [25,3,40.3], size: [2.6,2.6,0.25], color: 'd8d4cc', deg: 0 },
    { t: 'box', at: [25,3.728,40.46], size: [1.8719999999999999,1.092,0.04], color: 'b83028', deg: 0, near: 1 },
    { t: 'box', at: [33,2.4,40.3], size: [5,1.8,0.25], color: '28303a', deg: 0 },
    { t: 'box', at: [33,2.904,40.46], size: [3.5999999999999996,0.756,0.04], color: 'e86a30', deg: 0, near: 1 },
    { t: 'box', at: [43,3.2,40.3], size: [3,2.2,0.25], color: 'b83028', deg: 0 },
    { t: 'box', at: [43,3.8160000000000003,40.46], size: [2.16,0.924,0.04], color: 'f4f0e0', deg: 0, near: 1 },
    { t: 'box', at: [53,2.4,40.3], size: [4,2.8,0.25], color: 'f0ece0', deg: 0 },
    { t: 'box', at: [53,3.184,40.46], size: [2.88,1.176,0.04], color: '2e6a8a', deg: 0, near: 1 },
    { t: 'door', edge: 22, x: 100, w: 4, h: 3.4, color: '33302c' },
    { t: 'chimneys', at: [[-20,8,13.5,2.2,2.2],[20,26,12.5,1.8,1.8],[56,-20,13,2,2]], color: '8a4c3a' },
    { t: 'box', at: [-34.45,0,-22], size: [0.55,4.4,0.6], color: '34588a', deg: 0 },
    { t: 'box', at: [-33.55,0,-22], size: [0.55,4.4,0.6], color: '34588a', deg: 0 },
    { t: 'box', at: [-34,4.4,-22], size: [1.8,2.6,0.9], color: 'a83830', deg: 0 },
    { t: 'box', at: [-34,7,-22], size: [0.85,1,0.8], color: 'c89878', deg: 0 },
    { t: 'box', at: [-34,8,-22], size: [0.95,0.3,0.9], color: '2a2a30', deg: 0 },
    { t: 'rods', color: 'c89878', lines: [[[-35,6.8,-22],[-35.9,9.3,-22],0.25],[[-33,6.8,-22],[-32.1,9.3,-22],0.25]] },
    { t: 'box', at: [-34,9.3,-22], size: [5,1,0.25], color: 'f0ece0', deg: 0 },
    {
      t: 'box',
      at: [-36.214999999999996,10.129999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-35.875,10.129999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-36.214999999999996,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-35.875,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-36.044999999999995,9.79,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-36.044999999999995,9.62,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-36.214999999999996,9.45,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-35.875,9.45,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-35.364999999999995,10.129999999999999,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-35.535,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-35.449999999999996,9.79,-22.18],
      size: [0.34,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-35.535,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-35.364999999999995,9.45,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-34.855,10.129999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-34.855,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-34.855,9.79,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-34.855,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-34.684999999999995,9.45,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-34.004999999999995,10.129999999999999,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-34.175,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-34.175,9.79,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-34.175,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-34.004999999999995,9.45,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-33.324999999999996,10.129999999999999,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-33.495,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-33.155,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-33.495,9.79,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-33.155,9.79,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-33.495,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-33.155,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-33.324999999999996,9.45,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-32.815,10.129999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-32.475,10.129999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-32.644999999999996,9.959999999999999,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-32.644999999999996,9.79,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-32.815,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-32.475,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-32.815,9.45,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-32.475,9.45,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-31.965,10.129999999999999,-22.18],
      size: [0.51,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-32.135,9.959999999999999,-22.18],
      size: [0.17,0.17340000000000003,0.2],
      color: '8a2a26',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-32.05,9.79,-22.18], size: [0.34,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-32.135,9.62,-22.18], size: [0.17,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 },
    { t: 'box', at: [-31.965,9.45,-22.18], size: [0.51,0.17340000000000003,0.2], color: '8a2a26', deg: 0, near: 1 }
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
