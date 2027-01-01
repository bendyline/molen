// La Muralla Roja: Apartment block of 1973 by Ricardo Bofill on the cliff at Calpe: a maze of interlocking red towers on a cross-shaped grid, with pink and lavender courts, blue stairs and small orange balconies.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'la_muralla_roja',
  title: 'La Muralla Roja',
  anchor: [0.04070487,38.63921419],
  heading: -90,
  description: 'Apartment block of 1973 by Ricardo Bofill on the cliff at Calpe: a maze of interlocking red towers on a cross-shaped grid, with pink and lavender courts, blue stairs and small orange balconies.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.6,
    z: -41.2,
    step: 6,
    nx: 15,
    h: [-3.6,-2.5,-1.4,-0.2,0.9,2.1,3.4,4.5,5.7,6.8,8,9.2,10.5,11.6,12.8,-4.1,-2.9,-1.8,-0.6,0.6,1.8,3,4.3,5.4,6.6,7.9,9.2,10.4,11.6,12.8,-4.5,-3.3,-2.2,-1,0.2,1.4,2.7,3.9,5.2,6.4,7.7,9,10.3,11.5,12.8,-4.9,-3.6,-2.4,-1.3,-0.2,1,2.2,3.5,4.8,6,7.4,8.8,10.1,11.4,12.7,-5.3,-3.9,-2.7,-1.7,-0.7,0.5,1.8,3.1,4.4,5.6,7.1,8.5,10,11.2,12.5,-5.3,-4.1,-3,-2.1,-1.2,0,1.3,2.6,3.9,5.3,6.7,8.2,9.7,10.9,12.2,-5.4,-4.3,-3.2,-2.5,-1.8,-0.6,0.8,2.1,3.5,4.9,6.4,7.9,9.3,10.6,11.9,-5.6,-4.6,-3.7,-3,-2.3,-1.1,0.3,1.6,3.1,4.5,6,7.5,9,10.3,11.6,-6.2,-5.2,-4.3,-3.6,-2.9,-1.7,-0.3,1.2,2.7,4.1,5.6,7.1,8.6,9.8,11.1,-6.8,-5.8,-4.9,-4.2,-3.6,-2.3,-0.8,0.7,2.2,3.8,5.2,6.7,8.1,9.4,10.7,-9,-7.5,-6.2,-5,-3.9,-2.4,-0.9,0.6,2,3.4,4.8,6.2,7.6,8.9,10.2,-11.2,-9.3,-7.4,-5.8,-4.2,-2.6,-1,0.5,1.7,3,4.3,5.7,7,8.3,9.6,-13.4,-11,-8.6,-6.5,-4.5,-2.7,-1.1,0.3,1.4,2.5,3.8,5.1,6.5,7.8,9.1,-15.5,-12.6,-9.8,-7.2,-4.7,-2.9,-1.3,0.1,1,2,3.2,4.6,5.9,7.3,8.6]
  }
};

const design = {
  front: 45,
  tone: { wall: 'c4565c', trim: 'cf6a6c', roof: 'd98a84', base: 'b54e55', glass: '3f3438', door: '5b2a30', gold: 'e08a3a' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'concrete_plain', base: 'stucco' },
  masses: [
    {
      of: {
        ring: [[41.7,-7.9],[37.9,-9.5],[39.3,-13.3],[35.1,-15.1],[38.2,-22.8],[30.5,-26.1],[28.6,-21.9],[24.6,-23.5],[23.3,-20],[27,-18.6],[25.6,-14.4],[28.8,-13],[27.4,-9.1],[31.9,-7.4],[30.2,-3.9],[25.8,-5.6],[24.2,-1.6],[21.6,-2.8],[22.8,-5.1],[18.8,-8.8],[20,-11.6],[16,-13.3],[19.1,-19.8],[15.1,-21.7],[11.8,-14.4],[8.6,-15.8],[7.4,-13.3],[2.5,-15.4],[0.9,-11.4],[-2.4,-12.8],[-3.8,-9.8],[-7.5,-11.2],[-9.4,-6.7],[-12,-7.9],[-14.3,-2.5],[-17.1,-3.7],[-18.7,0.3],[-22.7,-1.4],[-24.3,2.6],[-28.5,0.7],[-30.2,4.7],[-26.2,6.3],[-27.6,9.6],[-24.1,11.2],[-25.5,14.7],[-21.3,16.6],[-22.9,20.3],[-19,21.9],[-17.6,18.4],[-14.1,19.9],[-12.2,15.4],[-8.5,16.8],[-6.8,13.3],[-3.1,15],[-0.5,8.4],[-8,4.9],[-6.6,1.4],[-9.4,0.3],[-6.6,-5.6],[-5.7,-5.1],[-4,-8.6],[0.9,-6.5],[-0.5,-3],[3.7,-1.4],[1.6,4],[4.8,5.4],[3.2,8.9],[7.4,10.5],[9.3,6.3],[12.8,7.7],[14.6,3.5],[18.6,5.2],[20,1.9],[24.2,3.8],[26.1,-0.7],[28.6,0],[30.2,-3.5],[34.7,-1.8],[36.1,-5.3],[40,-3.7]],
        holes: [[[-11,6.1],[-16.6,3.5],[-18.7,8.7],[-13.1,11]],[[13.9,-4.6],[8.3,-7],[6.9,-3.9],[12.8,-1.4]]]
      },
      h: 12.6,
      floors: 5,
      face: { bay: 4.2, n: 1, w: 0.75, h: 0.52, lights: [1,1], surround: 'flat', trim: 'd87a78' },
      courtFace: { none: true },
      base: false,
      roof: { type: 'flat', parapet: 1.3, coping: 'cf6a6c' }
    },
    {
      of: {
        ring: [[12.1,-28.9],[9.3,-30.1],[11.1,-34.3],[7.2,-36.1],[4.8,-31],[1.3,-32.6],[-1.2,-27],[-4.7,-28.4],[-4.3,-30.3],[-8,-31.9],[-11.7,-23.8],[-6.1,-21.4],[-7.3,-18.6],[-2.6,-16.5],[-0.8,-21.2],[0.9,-20.5],[3,-25.2],[6.5,-23.5],[7.9,-26.8],[10.7,-25.6]]
      },
      h: 11.4,
      floors: 4,
      face: { bay: 4.2, n: 1, w: 0.75, h: 0.52, lights: [1,1], surround: 'flat', trim: 'd87a78' },
      base: false,
      roof: { type: 'flat', parapet: 1.3, coping: 'cf6a6c' }
    },
    {
      of: {
        ring: [[23.9,12.2],[20,10.8],[18.6,14.3],[15.3,13.1],[13.7,16.8],[9.7,15.9],[8.1,19.6],[12.3,21.5],[10.7,25],[14.6,26.9],[16.3,23.4],[20,24.8],[22.1,20.3],[29.5,23.8],[33,15.7],[28.8,13.8],[30.2,10.1],[25.4,8.2]]
      },
      h: 12.2,
      floors: 4,
      face: { bay: 4.2, n: 1, w: 0.75, h: 0.52, lights: [1,1], surround: 'flat', trim: 'd87a78' },
      base: false,
      roof: { type: 'flat', parapet: 1.3, coping: 'cf6a6c' }
    },
    {
      of: { rect: [33.324,-22.056,8.377,5.21,-156.801] },
      h: 17.5,
      floors: 6,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "0": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [26.085,-20.957,3.734,4.556,110.376] },
      h: 15.2,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "1": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [15.426,-17.227,4.428,7.801,-154.592] },
      h: 18.6,
      floors: 6,
      color: 'cd6468',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "2": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-27.091,3.66,4.346,4.908,113.025] },
      h: 14.4,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "0": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-20.121,19.079,4.215,4.37,22.306] },
      h: 16.6,
      floors: 6,
      color: 'b94c54',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "1": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-3.973,10.844,7.094,4.672,-68.499] },
      h: 19.4,
      floors: 6,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "2": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6.092,7.622,4.494,4.448,20.854] },
      h: 15.8,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "0": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [38.661,-6.686,4.531,4.723,-67.964] },
      h: 17.5,
      floors: 6,
      color: 'cd6468',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "1": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [8.067,-32.853,4.295,5.169,-155.225] },
      h: 13,
      floors: 4,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "2": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-6.654,-29.934,4.031,2.542,-156.615] },
      h: 15.6,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "0": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-7.744,-26.888,8.905,4.631,114.55] },
      h: 14.2,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "1": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4.206,-19.215,5.148,3.646,24.075] },
      h: 16.4,
      floors: 5,
      color: 'b94c54',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "2": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [9.722,-27.962,3.585,3.646,-67.011] },
      h: 13,
      floors: 4,
      color: 'cd6468',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "0": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [11.057,18.683,4.031,4.7,113.385] },
      h: 16.4,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "1": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [13.624,23.95,4.338,4.448,25.974] },
      h: 14.6,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "2": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [28.859,18.717,8.824,5.21,-66.631] },
      h: 18.2,
      floors: 6,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "0": null } },
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [26.962,11.268,5.162,4.556,-158.405] },
      h: 15.4,
      floors: 5,
      color: 'c4565c',
      face: { bay: 9, n: 1, w: 0.7, h: 0.5, lights: [1,1], surround: 'flat', trim: 'd87a78', rows: { "1": null } },
      base: false,
      roof: { type: 'flat' }
    },
    { of: { rect: [9.8,-10.6,4.6,4.6,22.8] }, y: 12.6, h: 12, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-1.6,11,4.6,4.6,22.8] },
      y: 12.6,
      h: 6.6,
      floors: 1,
      face: 'blank',
      color: 'cdbbd8',
      roof: { type: 'flat', color: 'cdbbd8' }
    },
    {
      of: { rect: [-20.4,6,3.6,5.4,22.8] },
      y: 12.6,
      h: 4.6,
      floors: 1,
      face: 'blank',
      color: 'e79c9a',
      roof: { type: 'flat', color: 'e79c9a' }
    },
    {
      of: { rect: [17.6,0.2,4.4,4.2,22.8] },
      y: 12.6,
      h: 5.4,
      floors: 1,
      face: 'blank',
      color: 'e79c9a',
      roof: { type: 'flat', color: 'e79c9a' }
    },
    {
      of: { rect: [4.4,-10.4,3.4,4.6,22.8] },
      y: 12.6,
      h: 5,
      floors: 1,
      face: 'blank',
      color: '4d73c2',
      roof: { type: 'flat', color: '4d73c2' }
    },
    { of: { rect: [30.6,-14,4.2,4.2,22.8] }, y: 12.6, h: 8.4, floors: 1, face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [-12.6,1.2,4.4,3,22.8] },
      y: 12.6,
      h: 4.2,
      floors: 1,
      face: 'blank',
      color: '4d73c2',
      roof: { type: 'flat', color: '4d73c2' }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: 'c4565c',
      at: [[24.969,0,-22.915,0.85,16.1,2.1,110.376],[18.484,0,-19.484,0.85,21,2.1,-154.592],[-22.303,0,19.951,0.85,20.5,2.1,22.306],[-3.457,0,14.408,0.85,21.05,2.1,-68.499],[39.648,0,-4.296,0.85,20.65,2.1,-67.964],[10.488,0,-33.976,0.85,13.9,2.1,-155.225],[-7.674,0,-31.29,0.85,16.6,2.1,114.55],[-6.692,0,-18.931,0.85,20.3,2.1,24.075],[10.038,0,16.504,0.85,18.05,2.1,113.385],[11.319,0,24.689,0.85,17.75,2.1,25.974],[29.607,0,10.457,0.85,16.3,2.1,-158.405]]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: 'cd6468',
      at: [[30.67,0,-25.429,0.85,20.65,2.1,-156.801],[15.243,0,-21.023,0.85,19.5,2.1,-154.592],[-29.529,0,4.529,0.85,16.8,2.1,113.025],[-1.165,0,8.589,0.85,23.3,2.1,-68.499],[7.203,0,9.837,0.85,17.45,2.1,20.854],[7.351,0,-35.424,0.85,16.15,2.1,-155.225],[-7.832,0,-31.229,0.85,16.5,2.1,-156.615],[-2.759,0,-17.174,0.85,18.8,2.1,24.075],[11.43,0,-28.728,0.85,16.9,2.1,-67.011],[14.463,0,26.221,0.85,16.25,2.1,25.974],[32.329,0,15.868,0.85,21.35,2.1,-66.631]]
    },
    { near: 1, t: 'relief', mass: 3, edge: 0, u: 0.72, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 3, edge: 0, u: 0.72, y: 6.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 3, edge: 0, u: 0.72, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 5, edge: 0, u: 0.28, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 5, edge: 0, u: 0.28, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 7, edge: 0, u: 0.72, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 7, edge: 0, u: 0.72, y: 6.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 7, edge: 0, u: 0.72, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 9, edge: 0, u: 0.28, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 9, edge: 0, u: 0.28, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 11, edge: 0, u: 0.72, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 11, edge: 0, u: 0.72, y: 6.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 11, edge: 0, u: 0.72, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 13, edge: 0, u: 0.28, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 13, edge: 0, u: 0.28, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 15, edge: 0, u: 0.72, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 15, edge: 0, u: 0.72, y: 6.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 15, edge: 0, u: 0.72, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 17, edge: 0, u: 0.28, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 17, edge: 0, u: 0.28, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 19, edge: 0, u: 0.72, y: 3.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 19, edge: 0, u: 0.72, y: 6.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    { near: 1, t: 'relief', mass: 19, edge: 0, u: 0.72, y: 9.7, w: 1.15, h: 1.1, d: 0.9, slot: 'trim', color: 'e08c3c' },
    {
      near: 2,
      t: 'boxes',
      slot: 'wall',
      color: '4d73c2',
      at: [[8.372,8,-5.053,0.7,1,2,22.8],[9.063,8,-4.762,0.7,1.7,2,22.8],[9.755,8,-4.471,0.7,2.4,2,22.8],[10.446,8,-4.181,0.7,3.0999999999999996,2,22.8],[11.137,8,-3.89,0.7,3.8,2,22.8],[11.829,8,-3.599,0.7,4.5,2,22.8]]
    }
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
