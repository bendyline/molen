// Museum of Radio and Technology: The Museum of Radio and Technology in Huntington, in a former school: low red brick wings under grey shingled gable and hip roofs, white sash windows, tall white bays on the west block and a green entrance awning, with a lattice radio mast behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_radio_and_technology',
  title: 'Museum of Radio and Technology',
  anchor: [-82.47312813,38.40112736],
  heading: 22.068,
  description: 'The Museum of Radio and Technology in Huntington, in a former school: low red brick wings under grey shingled gable and hip roofs, white sash windows, tall white bays on the west block and a green entrance awning, with a lattice radio mast behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  tone: { wall: '96533f', trim: 'dedbd2', roof: '6e6e6a', base: '8a5a48', door: 'dcd8cc', glass: '39444c' },
  mat: { wall: 'brick', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { rect: [-0.2,6.1,40.2,19.8,0] },
      h: 4.9,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.2,
        h: 0.46,
        sillAt: 0.44,
        lights: [2,2],
        surround: 'flat',
        frame: 'dedbd2',
        trim: 'dedbd2',
        edge: 0.8
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.4, verge: 'board', gableColor: '96533f' }
    },
    {
      of: { rect: [13,-6.4,12.8,7.2,0] },
      y: 0.02,
      h: 4.6,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.2,
        h: 0.46,
        sillAt: 0.44,
        lights: [2,2],
        surround: 'flat',
        frame: 'dedbd2',
        trim: 'dedbd2',
        edge: 0.8
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.4, gableColor: '96533f' }
    },
    {
      of: { rect: [0.05,-9.3,13.1,11.8,0] },
      y: 0.02,
      h: 5.3,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.2,
        h: 0.46,
        sillAt: 0.44,
        lights: [2,2],
        surround: 'flat',
        frame: 'dedbd2',
        trim: 'dedbd2',
        edge: 0.8
      },
      faces: {
        "2": 'blank',
        "3": { style: 'modern', bay: 2.3, w: 1.9, h: 0.82, sillAt: 0.08, lights: [1,3], frame: 'dedbd2', glass: 'b9bcbc' }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    }
  ],
  parts: [
    { t: 'box', at: [8.3,2.75,-11.1], size: [3,0.16,2.6], color: '2f6a52', near: 1 },
    { t: 'box', at: [8.3,3.0300000000000002,-11.049999999999999], size: [3,0.16,2.5], color: '2f6a52', near: 1 },
    { t: 'box', at: [8.3,3.15,-11], size: [3,0.16,2.4], color: '2f6a52', near: 1 },
    { t: 'box', at: [8.3,3.0300000000000002,-10.95], size: [3,0.16,2.3000000000000003], color: '2f6a52', near: 1 },
    { t: 'box', at: [8.3,2.75,-10.9], size: [3,0.16,2.2], color: '2f6a52', near: 1 },
    { t: 'canopy', mass: 1, edge: 2, x: 0, w: 1, depth: 0.2, y: 3, color: '2f6a52' },
    { t: 'box', at: [8.3,2.3,-12.2], size: [3.1,0.9,0.08], color: '2f6a52', near: 1 },
    { t: 'door', at: [8.3,-10.08], deg: 180, w: 1.6, h: 2.5, color: '3a3a36' },
    { t: 'box', at: [17.2,3,-10.1], size: [3.4,1.3,0.12], color: 'eeeae0' },
    {
      t: 'sign',
      text: 'MUSEUM OF RADIO\n& TECHNOLOGY',
      at: [17.2,-10.2],
      deg: 180,
      y: 3.25,
      h: 0.3,
      w: 3.1,
      color: '6a2f26'
    },
    {
      t: 'rods',
      lines: [
        [[-15.5,0,-6.3],[-15.12,22,-6.07],0.06],
        [[-14.5,0,-6.3],[-14.88,22,-6.07],0.06],
        [[-15,0,-5.45],[-15,22,-5.86],0.06]
      ],
      color: '8e5248'
    },
    {
      t: 'rods',
      lines: [
        [[-14.5,0,-6.3],[-15.475,1.5,-6.285],0.035],
        [[-15.475,1.5,-6.285],[-14.55,3,-6.27],0.035],
        [[-14.55,3,-6.27],[-15.425,4.5,-6.255],0.035],
        [[-15.425,4.5,-6.255],[-14.6,6,-6.24],0.035],
        [[-14.6,6,-6.24],[-15.375,7.5,-6.225],0.035],
        [[-15.375,7.5,-6.225],[-14.65,9,-6.21],0.035],
        [[-14.65,9,-6.21],[-15.325,10.5,-6.194999999999999],0.035],
        [[-15.325,10.5,-6.194999999999999],[-14.7,12,-6.18],0.035],
        [[-14.7,12,-6.18],[-15.275,13.5,-6.165],0.035],
        [[-15.275,13.5,-6.165],[-14.75,15,-6.1499999999999995],0.035],
        [[-14.75,15,-6.1499999999999995],[-15.225,16.5,-6.135],0.035],
        [[-15.225,16.5,-6.135],[-14.8,18,-6.12],0.035],
        [[-14.8,18,-6.12],[-15.175,19.5,-6.1049999999999995],0.035],
        [[-15.175,19.5,-6.1049999999999995],[-14.85,21,-6.09],0.035]
      ],
      color: '8e5248',
      near: 2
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
