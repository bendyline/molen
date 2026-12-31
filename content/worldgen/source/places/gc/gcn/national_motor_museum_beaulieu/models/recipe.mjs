// National Motor Museum, Beaulieu: The National Motor Museum at Beaulieu: low tan block walls under a great glazed roof on red steel trusses, whose pointed prow reaches out over the entrance forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_motor_museum_beaulieu',
  title: 'National Motor Museum, Beaulieu',
  anchor: [-1.45359211,50.82307431],
  heading: -17.65,
  description: 'The National Motor Museum at Beaulieu: low tan block walls under a great glazed roof on red steel trusses, whose pointed prow reaches out over the entrance forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[18.37,-29.47],[-28.96,-26.91],[-30.19,-25.53],[-33.76,-28.63],[-40.95,-27.17],[-34.07,-20.82],[-35.77,-18.59],[-35.66,28.35],[-39.95,33.13],[-33.3,39.6],[-27.58,34.09],[19.96,34.57],[21.56,33.3],[27.88,38.29],[33.06,36.96],[32.69,31.89],[27.44,27.25],[28.96,25.56],[28.52,-20.3],[26.64,-21.89],[40.84,-34.78],[40.36,-39.49],[35.42,-38.89],[21.63,-26.65]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 10,
  tone: { wall: 'b5a282', trim: 'a8382c', roof: '8f8d86', base: '968669', glass: '6f8a90', door: '45555c' },
  mat: { wall: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'modern', bay: 5, w: 2, h: 0.4 },
        "6": { style: 'modern', bay: 5, w: 2, h: 0.4 },
        "17": { style: 'modern', bay: 5, w: 2, h: 0.4 }
      },
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      corniceColor: '8d3a30',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-3.4,4.3,40,56,0] },
      y: 6.2,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'a8382c',
      slot: 'trim',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.8, color: '8ea4a8', gableColor: '6f8a90', cap: 'a8382c' }
    }
  ],
  parts: [
    {
      t: 'rods',
      near: 1,
      color: 'a8382c',
      lines: [
        [[-24.2,6.75,-23.6],[-3.4,15.05,-23.6],0.13],
        [[-3.4,15.05,-23.6],[17.4,6.75,-23.6],0.13],
        [[-24.2,6.75,-19.6],[-3.4,15.05,-19.6],0.13],
        [[-3.4,15.05,-19.6],[17.4,6.75,-19.6],0.13],
        [[-24.2,6.75,-15.600000000000001],[-3.4,15.05,-15.600000000000001],0.13],
        [[-3.4,15.05,-15.600000000000001],[17.4,6.75,-15.600000000000001],0.13],
        [[-24.2,6.75,-11.600000000000001],[-3.4,15.05,-11.600000000000001],0.13],
        [[-3.4,15.05,-11.600000000000001],[17.4,6.75,-11.600000000000001],0.13],
        [[-24.2,6.75,-7.600000000000001],[-3.4,15.05,-7.600000000000001],0.13],
        [[-3.4,15.05,-7.600000000000001],[17.4,6.75,-7.600000000000001],0.13],
        [[-24.2,6.75,-3.6000000000000014],[-3.4,15.05,-3.6000000000000014],0.13],
        [[-3.4,15.05,-3.6000000000000014],[17.4,6.75,-3.6000000000000014],0.13],
        [[-24.2,6.75,0.3999999999999986],[-3.4,15.05,0.3999999999999986],0.13],
        [[-3.4,15.05,0.3999999999999986],[17.4,6.75,0.3999999999999986],0.13],
        [[-24.2,6.75,4.399999999999999],[-3.4,15.05,4.399999999999999],0.13],
        [[-3.4,15.05,4.399999999999999],[17.4,6.75,4.399999999999999],0.13],
        [[-24.2,6.75,8.399999999999999],[-3.4,15.05,8.399999999999999],0.13],
        [[-3.4,15.05,8.399999999999999],[17.4,6.75,8.399999999999999],0.13],
        [[-24.2,6.75,12.399999999999999],[-3.4,15.05,12.399999999999999],0.13],
        [[-3.4,15.05,12.399999999999999],[17.4,6.75,12.399999999999999],0.13],
        [[-24.2,6.75,16.4],[-3.4,15.05,16.4],0.13],
        [[-3.4,15.05,16.4],[17.4,6.75,16.4],0.13],
        [[-24.2,6.75,20.4],[-3.4,15.05,20.4],0.13],
        [[-3.4,15.05,20.4],[17.4,6.75,20.4],0.13],
        [[-24.2,6.75,24.4],[-3.4,15.05,24.4],0.13],
        [[-3.4,15.05,24.4],[17.4,6.75,24.4],0.13],
        [[-24.2,6.75,28.4],[-3.4,15.05,28.4],0.13],
        [[-3.4,15.05,28.4],[17.4,6.75,28.4],0.13],
        [[-24.2,6.75,32.4],[-3.4,15.05,32.4],0.13],
        [[-3.4,15.05,32.4],[17.4,6.75,32.4],0.13]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      faces: [
        [[-23.4,6.9,33],[-3.4,15,32.6],[-3.4,10.4,47]],
        [[-3.4,15,32.6],[16.6,6.9,33],[-3.4,10.4,47]],
        [[-3.4,15,32.6],[-23.4,6.9,33],[-3.4,10.4,47]],
        [[16.6,6.9,33],[-3.4,15,32.6],[-3.4,10.4,47]]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: 'b03a2c',
      lines: [
        [[-23.4,7,33],[-3.4,10.5,47.2],0.3],
        [[16.6,7,33],[-3.4,10.5,47.2],0.3],
        [[-3.4,15.2,32.6],[-3.4,10.5,47.2],0.3],
        [[-23.4,7,33],[-3.4,15.2,32.6],0.3],
        [[16.6,7,33],[-3.4,15.2,32.6],0.3],
        [[-3.4,7,39],[-3.4,12.8,39.8],0.22],
        [[-13.4,8.8,40],[-3.4,7,39],0.2],
        [[6.6,8.8,40],[-3.4,7,39],0.2],
        [[-13.4,11.1,32.8],[-3.4,7,39],0.2],
        [[6.6,11.1,32.8],[-3.4,7,39],0.2],
        [[-3.4,7,39],[-13.4,0,36],0.22],
        [[-3.4,7,39],[6.6,0,36],0.22]
      ]
    },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 0,
      u: 0.3066891039124947,
      y: 0.1,
      w: 4.2,
      h: 3.8,
      head: 'flat',
      frame: '4a5458',
      lights: [3,3]
    },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 0,
      u: 0.4076567101388304,
      y: 0.1,
      w: 4.2,
      h: 3.8,
      head: 'flat',
      frame: '4a5458',
      lights: [3,3]
    },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 0,
      u: 0.5086243163651661,
      y: 0.1,
      w: 4.2,
      h: 3.8,
      head: 'flat',
      frame: '4a5458',
      lights: [3,3]
    },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 0,
      u: 0.6095919225915019,
      y: 0.1,
      w: 4.2,
      h: 3.8,
      head: 'flat',
      frame: '4a5458',
      lights: [3,3]
    },
    {
      t: 'window',
      mass: 0,
      edge: 10,
      x: 0,
      u: 0.7105595288178377,
      y: 0.1,
      w: 4.2,
      h: 3.8,
      head: 'flat',
      frame: '4a5458',
      lights: [3,3]
    },
    {
      t: 'sign',
      mass: 0,
      edge: 10,
      u: 0.5086243163651661,
      text: 'THE NATIONAL MOTOR MUSEUM',
      h: 0.9,
      y: 4.6,
      w: 20,
      color: 'f4f0e4',
      board: '7a2a24'
    },
    { t: 'wall', path: [[-16,35],[-17,41],[-20,46]], thick: 0.6, h: 2.6, color: 'b5a282' },
    { t: 'wall', path: [[9.2,35],[10.2,41],[13.2,46]], thick: 0.6, h: 2.6, color: 'b5a282' },
    { t: 'statue', at: [-3.4,45], h: 2.2, pedestal: [1.2,1.4], deg: 0, color: '4a463a', wear: 'coat' }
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
