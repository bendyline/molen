// Fresno City Hall: Arthur Erickson city hall: a long curved glass front under two sweeping silver metal roof wings that rise to sharp peaks, with a concrete ramp bridging the forecourt fountain.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fresno_city_hall',
  title: 'Fresno City Hall',
  anchor: [-119.78453707,36.73964202],
  heading: 46.736,
  description: 'Arthur Erickson city hall: a long curved glass front under two sweeping silver metal roof wings that rise to sharp peaks, with a concrete ramp bridging the forecourt fountain.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-32.02,27.61],[-30.25,24.67],[-26.16,19.98],[-21.38,15.94],[-18.72,14.17],[-10.01,11.19],[-6.47,10.58],[-0.55,10.56],[6.76,11.54],[13.26,13.7],[17.22,16.12],[20.69,18.73],[24.34,22.17],[28.06,27.31],[29.16,29.98],[45.73,35.06],[68.22,-21.3],[49.43,-27.17],[34.76,-30.79],[20.29,-33.57],[20.56,-33.32],[6.02,-35.16],[-17.84,-34.94],[-34.87,-32.57],[-46.3,-30.19],[-55.73,-28.55],[-68.17,-25.81],[-48.96,32.69]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'b9bdbf', roof: 'aeb4ba', trim: 'c9c9c4', base: 'b4b0a6', glass: '3f6e74', door: '33393c' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 12.5,
      floors: 3,
      face: { style: 'curtain', bay: 3, glass: '3f6e74', frame: 'c3c8c8' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4bac0',
      faces: [[[-55,13,30],[-22,21,19],[-25,30,-31],[-66,13,-26]],[[-22,21,19],[-7,22,11],[-4,23,-33],[-25,30,-31]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2e545c',
      faces: [
        [[-7,12.6,11],[-4,12.6,-33],[-4,23,-33],[-7,22,11]],
        [[-7,12.6,11],[-7,22,11],[-22,21,19],[-22,12.6,19]],
        [[-22,12.6,19],[-22,21,19],[-55,13,30]],
        [[-4,12.6,-33],[-25,12.6,-31],[-25,30,-31],[-4,23,-33]],
        [[-25,12.6,-31],[-66,12.6,-26],[-25,30,-31]]
      ]
    },
    {
      t: 'rods',
      color: 'e2e4e4',
      lines: [
        [[-55,13,30],[-22,21,19],0.55],
        [[-22,21,19],[-7,22,11],0.55],
        [[-4,23,-33],[-7,22,11],0.6],
        [[-66,13,-26],[-25,30,-31],0.55],
        [[-25,30,-31],[-4,23,-33],0.55],
        [[-66,13,-26],[-55,13,30],0.45],
        [[-25,30,-31],[-22,21,19],0.25],
        [[-40,13.2,28],[-45,24,-28],0.2],
        [[-55,12.6,30],[-55,13,30],0.3]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b4bac0',
      faces: [[[55,13,30],[22,21,19],[25,30,-31],[66,13,-26]],[[22,21,19],[7,22,11],[4,23,-33],[25,30,-31]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2e545c',
      faces: [
        [[7,12.6,11],[4,12.6,-33],[4,23,-33],[7,22,11]],
        [[7,12.6,11],[7,22,11],[22,21,19],[22,12.6,19]],
        [[22,12.6,19],[22,21,19],[55,13,30]],
        [[4,12.6,-33],[25,12.6,-31],[25,30,-31],[4,23,-33]],
        [[25,12.6,-31],[66,12.6,-26],[25,30,-31]]
      ]
    },
    {
      t: 'rods',
      color: 'e2e4e4',
      lines: [
        [[55,13,30],[22,21,19],0.55],
        [[22,21,19],[7,22,11],0.55],
        [[4,23,-33],[7,22,11],0.6],
        [[66,13,-26],[25,30,-31],0.55],
        [[25,30,-31],[4,23,-33],0.55],
        [[66,13,-26],[55,13,30],0.45],
        [[25,30,-31],[22,21,19],0.25],
        [[40,13.2,28],[45,24,-28],0.2],
        [[55,12.6,30],[55,13,30],0.3]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c4bfb3',
      faces: [
        [[-30,1.2,31],[-18,5.6,25],[-18,5.6,29],[-30,1.2,35]],
        [[-30,-0.09999999999999998,35.04],[-18,4.3,29.04],[-18,5.6,29.04],[-30,1.2,35.04]],
        [[-30,-0.09999999999999998,31],[-18,4.3,25],[-18,4.3,29],[-30,-0.09999999999999998,35]],
        [[-18,5.6,25],[18,5.6,25],[18,5.6,29],[-18,5.6,29]],
        [[-18,4.3,29.04],[18,4.3,29.04],[18,5.6,29.04],[-18,5.6,29.04]],
        [[-18,4.3,25],[18,4.3,25],[18,4.3,29],[-18,4.3,29]],
        [[18,5.6,25],[30,1.2,31],[30,1.2,35],[18,5.6,29]],
        [[18,4.3,29.04],[30,-0.09999999999999998,35.04],[30,1.2,35.04],[18,5.6,29.04]],
        [[18,4.3,25],[30,-0.09999999999999998,31],[30,-0.09999999999999998,35],[18,4.3,29]]
      ]
    },
    { t: 'box', at: [0,8.2,15], size: [20,1.6,6], slot: 'trim', color: 'b9bdbf' },
    { t: 'box', at: [0,0,42], size: [6,0.6,18], slot: 'base', color: 'aaa59a' },
    { t: 'box', at: [0,0.62,42], size: [4.8,0.06,16.8], slot: 'trim', color: '4d8a8c' },
    { t: 'flag', at: [44,0,44], h: 14, color: 'b03a3a' },
    { t: 'flag', at: [48,0,44], h: 13, color: '2f4a86' }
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
