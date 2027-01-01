// Ham House: Ham House on the Thames: a 17th-century house of dark red brick with pale stone quoins and bands, white sash windows, wings with canted bays round a forecourt, round niches with busts, a hipped slate roof and tall chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ham_house',
  title: 'Ham House',
  anchor: [-0.31408752,51.4442462],
  heading: -23.199,
  description: 'Ham House on the Thames: a 17th-century house of dark red brick with pale stone quoins and bands, white sash windows, wings with canted bays round a forecourt, round niches with busts, a hipped slate roof and tall chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[22.65,13.92],[22.62,3.58],[20.2,3.56],[20.13,-3.36],[17.37,-3.53],[17.25,-11.28],[16.32,-11.48],[14.64,-13.21],[11.87,-13.39],[10.31,-11.62],[9.14,-11.72],[9.07,-8.71],[5.3,-8.91],[5.28,-3.66],[-5.33,-3.95],[-5.14,-9.13],[-9.04,-8.98],[-9.29,-11.72],[-10.36,-11.57],[-11.8,-13.4],[-14.88,-13.31],[-16.69,-11.45],[-17.52,-11.41],[-17.82,-0.79],[-22.82,-0.92],[-23.3,13.86]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 13,
  tone: { wall: '8a4a40', trim: 'd5ccb8', roof: '5e6368', base: 'a89e8c', glass: '2c353d', door: '3c2a22' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_limestone', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.2,
      floors: [4.3,4.8,4.1],
      face: { style: 'georgian', bay: 3, w: 1.25, h: 0.64, lights: [3,4], surround: 'lintel', frame: 'ebe7da', edge: 0.45 },
      base: { h: 0.9, out: 0.12 },
      quoins: 'bda395',
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd5ccb8',
      dentils: true,
      roof: { type: 'hip', pitch: 32, over: 0.45 }
    },
    {
      of: { rect: [-13.4,-7.6,8,8.6,0] },
      y: 13.2,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      corniceColor: 'd5ccb8',
      roof: { type: 'hip', pitch: 46, over: 0.4 }
    },
    {
      of: { rect: [13.6,-7.6,8,8.6,0] },
      y: 13.2,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'eaves',
      corniceColor: 'd5ccb8',
      roof: { type: 'hip', pitch: 46, over: 0.4 }
    }
  ],
  parts: [
    { t: 'rose', edge: 13, u: 0.08333333333333333, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 13, u: 0.25, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 13, u: 0.4166666666666667, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 13, u: 0.5833333333333334, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 13, u: 0.75, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 13, u: 0.9166666666666666, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 14, u: 0.5, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'rose', edge: 12, u: 0.5, y: 4.45, r: 0.34, petals: 4, trim: 'e6e0d0' },
    { t: 'door', edge: 13, u: 0.5, w: 1.8, h: 3, hood: 'pediment', surround: 'arch', head: 'round' },
    { t: 'colonnade', edge: 13, depth: 1.1, h: 3.9, bay: 3.4, r: 0.16, order: 'ionic', roof: 0, color: 'd5ccb8' },
    {
      t: 'bay',
      edge: 25,
      u: 0.09,
      w: 4.4,
      depth: 1.3,
      h: 8.6,
      y: 0.9,
      shape: 'cant',
      floors: 2,
      color: 'e3ded0',
      roof: 'flat'
    },
    {
      t: 'bay',
      edge: 25,
      u: 0.91,
      w: 4.4,
      depth: 1.3,
      h: 8.6,
      y: 0.9,
      shape: 'cant',
      floors: 2,
      color: 'e3ded0',
      roof: 'flat'
    },
    {
      t: 'bay',
      edge: 25,
      u: 0.5,
      w: 3.8,
      depth: 1.1,
      h: 3.8,
      y: 5.2,
      shape: 'cant',
      floors: 1,
      color: 'e3ded0',
      roof: 'flat'
    },
    { t: 'door', edge: 25, u: 0.5, y: 0.9, w: 2, h: 3, hood: 'pediment', steps: 5 },
    {
      t: 'chimneys',
      at: [[-19,3,21,1.3,1.8],[-19,10,20.5,1.3,1.8],[-8,5,20.2,1.1,1.8],[0,5,20.2,1.1,1.8],[8,5,20.2,1.1,1.8],[19,3,21,1.3,1.8],[19,10,20.5,1.3,1.8]],
      color: '955347'
    },
    { t: 'box', at: [0,0,-24], size: [5,1.1,2.4], color: 'bdb6a6' },
    {
      t: 'sculpt',
      at: [0,-24],
      y: 1.1,
      h: 2.1,
      color: 'd8d2c2',
      shapes: [
        { limb: [[-1.8,0.2,0,0.22],[-0.7,0.55,0,0.3],[0.2,0.35,0,0.42],[0.7,1.2,0,0.36],[0.75,1.55,0,0.2]] },
        { ball: [0.8,1.9,0], r: 0.26 },
        { limb: [[0.6,1.3,0.25,0.14],[1.2,0.65,0.35,0.12],[1.7,0.25,0.3,0.25]] }
      ]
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
