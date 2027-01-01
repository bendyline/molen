// Bristol Museum & Art Gallery: Bristol Museum and Art Gallery on Queens Road: an Edwardian Baroque front of pale limestone with a rusticated base and great arched entrance, paired columns round a curved oriel, a pediment crowned by sculpture, and long galleries with arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bristol_museum_art_gallery',
  title: 'Bristol Museum & Art Gallery',
  anchor: [-2.6052135,51.45652221],
  heading: -71.565,
  description: 'Bristol Museum and Art Gallery on Queens Road: an Edwardian Baroque front of pale limestone with a rusticated base and great arched entrance, paired columns round a curved oriel, a pediment crowned by sculpture, and long galleries with arched windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[2.72,-16.01],[4.42,-15.6],[3.01,-5.71],[1.83,-5.71],[1.89,-3.77],[-2.05,-3.83],[-1.93,-5.83],[-15.47,-5.83],[-15.41,-6.83],[-17.17,-6.83],[-17.06,-5.89],[-36.7,-6],[-36.76,3.23],[-43.06,3.17],[-43,6.88],[-43.94,6.99],[-44.06,15.47],[-43.06,15.52],[-43.17,19.29],[-36.88,19.36],[-36.82,28.35],[-33.7,28.29],[-33.82,30.88],[-16.4,30.77],[-16.23,28.36],[-8.23,28.23],[-8.35,30.82],[35.36,30.77],[35.25,31],[44.48,31.06],[44.54,0.06],[43.72,-0.06],[43.72,-1.24],[30.49,-2.71],[30.54,-3.12],[30.19,-3],[30.25,-4],[29.9,-3.88],[30.42,-6.42],[30.01,-6.47],[33.96,-24.65],[6.6,-31.42]]
    }
  ],
  parts: []
};

const design = {
  front: 15,
  ground: false,
  tone: { wall: 'cbb690', trim: 'ddcca8', roof: '6b6f72', base: 'a9987a', glass: '313d45', door: '33261e' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: [6.4,7.6],
      face: {
        style: 'arched',
        bay: 4.3,
        w: 2.2,
        h: 0.66,
        lights: [3,5],
        surround: 'arch',
        trim: 'ddcca8',
        rows: { "0": { head: 'flat', h: 0.42, w: 1.4, surround: 'lintel' } }
      },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      pilasters: { bay: 4.3, w: 0.7, d: 0.28, y: 6.6 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-40.2,11.2,7.8,16.4,0] },
      y: 0.02,
      h: 16.4,
      floors: [6.4,8,2],
      face: 'blank',
      base: { h: 1.2, out: 0.2 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [6,12,62,20,0] },
      y: 14,
      h: 0.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 0, color: '8a9ca4' }
    }
  ],
  parts: [
    { t: 'balustrade', near: 1, mass: 0, edges: [22,26,28,10,11], y: 14.6, kind: 'stone' },
    { t: 'bands', mass: 1, ys: [2,2.9,3.8,4.7,5.6], h: 0.42, out: 0.14, color: 'bda882' },
    { t: 'portal', mass: 1, edge: 3, w: 7.4, h: 6.2, d: 0.7, doorW: 4.2, doorH: 5.2, rise: 0.4, color: 'ddcca8' },
    { t: 'bay', mass: 1, edge: 3, w: 4.2, depth: 1.3, y: 7, h: 5.6, shape: 'bow', floors: 1, roof: 'dome' },
    { t: 'column', at: [-44.95,4.3999999999999995], y: 6.6, h: 8.6, r: 0.48, order: 'corinthian' },
    { t: 'column', at: [-44.95,6.1], y: 6.6, h: 8.6, r: 0.48, order: 'corinthian' },
    { t: 'column', at: [-44.95,7.699999999999999], y: 6.6, h: 8.6, r: 0.48, order: 'corinthian' },
    { t: 'column', at: [-44.95,14.7], y: 6.6, h: 8.6, r: 0.48, order: 'corinthian' },
    { t: 'column', at: [-44.95,16.299999999999997], y: 6.6, h: 8.6, r: 0.48, order: 'corinthian' },
    { t: 'column', at: [-44.95,18], y: 6.6, h: 8.6, r: 0.48, order: 'corinthian' },
    { t: 'box', at: [-44.7,15.2,11.2], size: [1.6,1.1,14.8], color: 'ddcca8' },
    { t: 'front', mass: 1, edge: 3, shape: 'triangle', w: 9.4, h: 2.8, thick: 1.2 },
    { t: 'box', at: [-43.4,17.2,11.2], size: [1.8,1.8,6], color: 'cbb690' },
    {
      t: 'statue',
      at: [-43.6,11.2],
      y: 19,
      deg: 90,
      h: 2.6,
      pose: 'sit',
      wear: 'robe',
      pedestal: [0,0],
      color: 'd2c2a0'
    },
    { t: 'statue', at: [-43.6,9], y: 19, deg: 90, h: 1.8, pose: 'sit', wear: 'robe', pedestal: [0,0], color: 'd2c2a0' },
    {
      t: 'statue',
      at: [-43.6,13.399999999999999],
      y: 19,
      deg: 90,
      h: 1.8,
      pose: 'sit',
      wear: 'robe',
      pedestal: [0,0],
      color: 'd2c2a0'
    },
    { t: 'rods', color: 'e8e6e0', lines: [[[-42,19,11.2],[-42,27,11.2],0.09]] },
    {
      t: 'sign',
      at: [-45.6,11.2],
      deg: 90,
      text: 'BRISTOL MUSEUM AND ART GALLERY',
      h: 0.52,
      y: 15.45,
      color: '4a3f30',
      w: 13.6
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
