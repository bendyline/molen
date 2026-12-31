// Grundy Art Gallery: The Grundy Art Gallery in Blackpool: an Edwardian gallery of red brick striped with buff stone, tall round-arched windows under a heavy stone cornice and small upper windows, end bays with pediments and urn finials, and its banner on a pole.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grundy_art_gallery',
  title: 'Grundy Art Gallery',
  anchor: [-3.05273975,53.82077153],
  heading: 60.945,
  description: 'The Grundy Art Gallery in Blackpool: an Edwardian gallery of red brick striped with buff stone, tall round-arched windows under a heavy stone cornice and small upper windows, end bays with pediments and urn finials, and its banner on a pole.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[17.78,10.71],[17.88,-0.73],[7.56,-1.02],[7.53,1.59],[-1.38,1.28],[-1.51,-10.09],[-4.68,-9.83],[-17.62,-9.77],[-17.86,10.27],[-1.82,9.7]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '844a3e', roof: '555a62', base: '7c6c58', trim: 'a08c6c', glass: '34424c', door: '4a2a22' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 10.6,
      floors: [7.6,3],
      face: {
        style: 'arched',
        bay: 3.3,
        w: 1.6,
        h: 0.66,
        sillAt: 0.14,
        head: 'round',
        surround: 'arch',
        trim: 'a08c6c',
        frame: 'e0ddd4',
        lights: [3,5],
        edge: 1.4,
        rows: {
          "1": {
            style: 'georgian',
            bay: 3.3,
            w: 1.1,
            h: 0.5,
            sillAt: 0.22,
            surround: 'flat',
            trim: 'a08c6c',
            frame: 'e0ddd4',
            lights: [2,2],
            edge: 1.4
          }
        }
      },
      base: { h: 0.9, out: 0.08, color: '7c6c58' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'a08c6c',
      roof: { type: 'flat', parapet: 0.8, coping: 'a08c6c', color: '5c5e62' }
    },
    {
      of: { rect: [15.8,8.55,4.4,4.7,0] },
      h: 11.6,
      floors: [7.6,4],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'a08c6c',
        frame: 'e0ddd4',
        lights: [2,2],
        edge: 1.4,
        rows: {
          "0": {
            style: 'georgian',
            bay: 3.3,
            w: 1.5,
            h: 0.45,
            sillAt: 0.2,
            surround: 'pediment',
            trim: 'a08c6c',
            frame: 'e0ddd4',
            lights: [2,2],
            edge: 1.4
          }
        }
      },
      courses: true,
      cornice: 'classical',
      corniceColor: 'a08c6c',
      roof: { type: 'flat', parapet: 1, coping: 'a08c6c' },
      y: 0.02
    },
    {
      of: { rect: [15.8,1,4.4,3.8,0] },
      h: 11.6,
      floors: [7.6,4],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        surround: 'flat',
        trim: 'a08c6c',
        frame: 'e0ddd4',
        lights: [2,2],
        edge: 1.4,
        rows: {
          "0": {
            style: 'georgian',
            bay: 3.3,
            w: 1.5,
            h: 0.45,
            sillAt: 0.2,
            surround: 'pediment',
            trim: 'a08c6c',
            frame: 'e0ddd4',
            lights: [2,2],
            edge: 1.4
          }
        }
      },
      courses: true,
      cornice: 'classical',
      corniceColor: 'a08c6c',
      roof: { type: 'flat', parapet: 1, coping: 'a08c6c' },
      y: 0.02
    },
    {
      of: { rect: [-9,0,9,12,0] },
      y: 10.6,
      h: 0.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 28, over: 0.1, color: '8a98a0' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.6,2.5,3.4,4.3,5.2,6.1], h: 0.28, out: 0.05, edges: [0,1,7], color: 'a08c6c' },
    { t: 'bands', mass: 1, ys: [1.2,2.1,3,3.9,4.8,5.7,6.6,8.6,9.5,10.4], h: 0.28, out: 0.05, color: 'a08c6c' },
    { t: 'bands', mass: 2, ys: [1.2,2.1,3,3.9,4.8,5.7,6.6,8.6,9.5,10.4], h: 0.28, out: 0.05, color: 'a08c6c' },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      x: 3.6,
      w: 1.9,
      h: 3.2,
      hood: 'pediment',
      steps: 3,
      color: '4a2a22',
      surround: 'arch'
    },
    { t: 'finial', at: [17.6,10.5], y: 12.6, kind: 'ball', h: 1.2, color: 'a08c6c' },
    { t: 'finial', at: [17.6,6.6], y: 12.6, kind: 'ball', h: 1.2, color: 'a08c6c' },
    { t: 'finial', at: [17.6,2.5], y: 12.6, kind: 'ball', h: 1.2, color: 'a08c6c' },
    { t: 'finial', at: [17.6,-0.5], y: 12.6, kind: 'ball', h: 1.2, color: 'a08c6c' },
    { t: 'rods', lines: [[[21.4,0,9.4],[21.4,9.6,9.4],0.09]], color: '8a8e90' },
    { t: 'box', at: [21.4,4.2,8.55], size: [0.12,5,1.5], color: '2e3230' },
    { t: 'sign', at: [21.49,8.55], deg: -90, y: 6.3, h: 0.34, text: 'GRUNDY\nART\nGALLERY', color: 'd8cc50', w: 1.4 }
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
