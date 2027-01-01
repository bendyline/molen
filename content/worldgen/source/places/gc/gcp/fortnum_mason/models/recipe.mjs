// Fortnum & Mason: Department store of 1925 on Piccadilly: red brick with white sash windows, a pale stone corner, pistachio green arched shop windows under a canopy, the clock with its two small cases over the door, and a slate mansard with dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fortnum_mason',
  title: 'Fortnum & Mason',
  anchor: [-0.13818351,51.50823263],
  heading: 63.435,
  description: 'Department store of 1925 on Piccadilly: red brick with white sash windows, a pale stone corner, pistachio green arched shop windows under a canopy, the clock with its two small cases over the door, and a slate mansard with dormers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[23.16,19.57],[25.5,16.58],[24.17,-19.4],[-25.45,-18.66],[-25.62,15.33],[-22.96,17.92]]}],
  parts: []
};

const design = {
  front: 3,
  ground: false,
  tone: { wall: '9f5744', trim: 'e0dacc', roof: '6f7b86', base: '93b3a2', glass: '3a4347', door: '3b5147' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 5.7,
      floors: 1,
      color: 'c3cbb9',
      slot: 'base',
      face: {
        style: 'arched',
        head: 'round',
        bay: 3.75,
        w: 2.8,
        h: 0.8,
        sillAt: 0.06,
        lights: [3,2],
        surround: 'arch',
        trim: '93b3a2',
        frame: '93b3a2',
        glass: '39423f'
      },
      faces: { "2": 'blank', "4": 'blank' },
      base: { h: 0.5, color: 'e0dacc' },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 5.6,
      h: 15.4,
      floors: [3.7,4.1,3.6,4],
      face: {
        style: 'georgian',
        bay: 3.75,
        w: 1.55,
        h: 0.6,
        lights: [2,2],
        surround: 'flat',
        trim: 'f1eee6',
        frame: 'f1eee6',
        glass: '3a4347',
        edge: 1.6,
        rows: {
          "3": {
            style: 'georgian',
            bay: 3.75,
            w: 1.55,
            h: 0.46,
            lights: [2,2],
            surround: 'flat',
            trim: 'f1eee6',
            frame: 'f1eee6',
            glass: '3a4347',
            edge: 1.6,
            sillAt: 0.16
          }
        }
      },
      faces: { "2": 'blank', "4": 'blank' },
      base: false,
      courses: [0],
      cornice: 'classical',
      corniceScale: 1.5,
      dentils: true,
      corniceColor: 'e0dacc',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-25.75,11.9],[-25.75,15.4],[-23.1,18.05],[-19.6,17.9],[-19.6,11.9]] },
      h: 20.7,
      floors: [5.6,3.7,4.2,3.9,3.3],
      color: 'e0dacc',
      face: 'blank',
      faces: {
        "1": {
          style: 'classical',
          bay: 99,
          w: 1.5,
          h: 0.6,
          lights: [2,2],
          surround: 'flat',
          trim: 'f1eee6',
          glass: '3a4347',
          rows: {
            "0": {
              style: 'arched',
              head: 'round',
              bay: 99,
              w: 2.4,
              h: 0.8,
              sillAt: 0.06,
              lights: [3,2],
              surround: 'arch',
              trim: '93b3a2',
              frame: '93b3a2',
              glass: '39423f'
            }
          }
        }
      },
      base: false,
      courses: [0,1],
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      grow: -0.5,
      y: 20.9,
      h: 2.5,
      floors: 1,
      face: { style: 'georgian', bay: 3.75, w: 1.3, h: 0.42, lights: [2,1], surround: 'none', trim: 'f1eee6', glass: '3a4347' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'simple',
      corniceColor: 'e0dacc',
      roof: { type: 'mansard', lower: 1.5, lowerRise: 3.1, deck: true, over: 0 }
    },
    {
      of: { rect: [4,0,22,14,0] },
      y: 26.3,
      h: 2.2,
      near: 1,
      floors: 1,
      face: 'blank',
      base: false,
      color: 'b5b1a6',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 3, edges: [1,3,5], bay: 3.75, w: 1.35, h: 1.7, in: 0.35, roof: 'flat', color: 'f1eee6' },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [[[-25.64,5.05,-18.6],[-25.64,5.05,11.7],[-25.64,5.75,11.7],[-25.64,5.75,-18.6]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [[[-22.491,5.05,18.101],[22.681,5.05,19.679],[22.681,5.75,19.679],[-22.491,5.75,18.101]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '93b3a2',
      at: [[-26.8,5,-11.6,13.6,0.35,2.8,90],[-26.8,5,6.7,10.6,0.35,2.8,90],[-27.2,5.5,-1.7,6.8,0.4,3.6,90]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'base',
      color: '93b3a2',
      at: [[-25.62,0,-18.4,0.75,5,0.3,90],[-25.62,0,-14.8,0.75,5,0.3,90],[-25.62,0,-11.1,0.75,5,0.3,90],[-25.62,0,-7.3,0.75,5,0.3,90],[-25.62,0,-3.6,0.75,5,0.3,90],[-25.62,0,0.2,0.75,5,0.3,90],[-25.62,0,3.9,0.75,5,0.3,90],[-25.62,0,7.7,0.75,5,0.3,90],[-25.62,0,11.3,0.75,5,0.3,90]]
    },
    {
      t: 'sheet',
      slot: 'door',
      color: '2f3a35',
      faces: [[[-25.62,0.1,-3.2],[-25.62,0.1,-0.2],[-25.62,3.9,-0.2],[-25.62,3.9,-3.2]]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f1eee6',
      at: [[-26.2,9.6,-1.7,2.1,3.1,1.5,90],[-26.05,9.3,-3.7,1.4,2.4,1.2,90],[-26.05,9.3,0.3,1.4,2.4,1.2,90]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '93b3a2',
      at: [[-26.2,12.7,-1.7,2.5,0.3,1.8,90],[-26.05,11.7,-3.7,1.7,0.25,1.4,90],[-26.05,11.7,0.3,1.7,0.25,1.4,90],[-26.1,8.9,-1.7,1.5,0.7,1.2,90],[-25.95,8.8,-3.7,1,0.5,0.9,90],[-25.95,8.8,0.3,1,0.5,0.9,90]]
    },
    {
      near: 1,
      t: 'turned',
      slot: 'trim',
      color: '93b3a2',
      at: [-26.2,-1.7],
      n: 6,
      capBottom: false,
      layers: [[13,0.7],[13.7,0.45],[14.6,0.05]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '30485a',
      faces: [
        [[-27,11.2,-0.85],[-27,11.625,-0.964],[-27,11.936,-1.275],[-27,12.05,-1.7],[-27,11.936,-2.125],[-27,11.625,-2.436],[-27,11.2,-2.55],[-27,10.775,-2.436],[-27,10.464,-2.125],[-27,10.35,-1.7],[-27,10.464,-1.275],[-27,10.775,-0.964]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'd8b45a',
      faces: [
        [[-27.05,11.2,-1.08],[-27.05,11.51,-1.163],[-27.05,11.737,-1.39],[-27.05,11.82,-1.7],[-27.05,11.737,-2.01],[-27.05,11.51,-2.237],[-27.05,11.2,-2.32],[-27.05,10.89,-2.237],[-27.05,10.663,-2.01],[-27.05,10.58,-1.7],[-27.05,10.663,-1.39],[-27.05,10.89,-1.163]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '7aa08f',
      faces: [
        [[-26.7,9.7,-4.1],[-26.7,9.7,-3.3],[-26.7,11.2,-3.3],[-26.7,11.2,-4.1]],
        [[-26.7,9.7,-0.1],[-26.7,9.7,0.7],[-26.7,11.2,0.7],[-26.7,11.2,-0.1]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [
        [[-25.8,9.6,-12.6],[-25.8,9.6,-12.05],[-25.8,14,-12.05],[-25.8,14,-12.6]],
        [[-25.8,9.6,-10.15],[-25.8,9.6,-9.6],[-25.8,14,-9.6],[-25.8,14,-10.15]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [[[-25.9,14,-12.9],[-25.9,14,-9.3],[-25.9,15.1,-11.1]]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'e0dacc', at: [[-25.9,9.3,-11.1,3.6,0.35,1.1,90]] },
    { near: 2, t: 'boxes', slot: 'trim', color: '2d3130', at: [[-26.35,9.65,-11.1,3.3,0.95,0.06,90]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [
        [[-25.8,9.6,6.2],[-25.8,9.6,6.75],[-25.8,14,6.75],[-25.8,14,6.2]],
        [[-25.8,9.6,8.65],[-25.8,9.6,9.2],[-25.8,14,9.2],[-25.8,14,8.65]]
      ]
    },
    { near: 1, t: 'sheet', slot: 'trim', color: 'e0dacc', faces: [[[-25.9,14,5.9],[-25.9,14,9.5],[-25.9,15.1,7.7]]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'e0dacc', at: [[-25.9,9.3,7.7,3.6,0.35,1.1,90]] },
    { near: 2, t: 'boxes', slot: 'trim', color: '2d3130', at: [[-26.35,9.65,7.7,3.3,0.95,0.06,90]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [
        [[-25.573,9.6,15.751],[-25.184,9.6,16.14],[-25.184,14,16.14],[-25.573,14,15.751]],
        [[-23.84,9.6,17.484],[-23.451,9.6,17.873],[-23.451,14,17.873],[-23.84,14,17.484]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'e0dacc',
      faces: [[[-25.856,14,15.61],[-23.31,14,18.156],[-24.583,15.1,16.883]]]
    },
    { near: 1, t: 'boxes', slot: 'trim', color: 'e0dacc', at: [[-24.583,9.3,16.883,3.6,0.35,1.1,45]] },
    { near: 2, t: 'boxes', slot: 'trim', color: '2d3130', at: [[-24.901,9.65,17.201,3.3,0.95,0.06,45]] },
    { t: 'rods', color: 'd9d6cc', lines: [[[-24.3,7.6,16.883],[-26.563,13,19.146],0.06]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '7fc0b8',
      faces: [[[-24.724,8.6,17.307],[-26.527,12.9,19.11],[-26.633,9.4,19.216],[-25.29,6.6,17.873]]]
    }
  ],
  bury: 1.18
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
