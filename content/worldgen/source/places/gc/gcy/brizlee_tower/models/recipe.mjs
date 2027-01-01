// Brizlee Tower: An octagonal Gothic prospect tower on a hill near Alnwick: a wider arcaded ground stage with a pierced balcony, a tall shaft of pointed windows, a top gallery and a small turret crowned by an iron fire basket.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brizlee_tower',
  title: 'Brizlee Tower',
  anchor: [-1.7518722,55.4263789],
  heading: -33.69,
  description: 'An octagonal Gothic prospect tower on a hill near Alnwick: a wider arcaded ground stage with a pierced balcony, a tall shaft of pointed windows, a top gallery and a small turret crowned by an iron fire basket.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '8d8569', trim: 'a49c80', roof: '6a675c', base: '6f6a57', glass: '2e3338', door: 'd8d6cc', metal: '2e2c2a' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: { circle: [0,0,4.55,8,22.5] },
      h: 7.4,
      floors: 1,
      face: { style: 'lancet', n: 1, w: 1.5, h: 0.7, sillAt: 0.05, surround: 'hood', glass: '26241f' },
      base: { h: 0.8, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,2.6,8,22.5] },
      y: 7.4,
      h: 4.7,
      floors: 1,
      face: { style: 'lancet', n: 1, w: 0.8, h: 0.62, surround: 'hood', glass: '2e3338' },
      base: false,
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,2.45,8,22.5] },
      y: 12.1,
      h: 4.7,
      floors: 1,
      face: { style: 'lancet', n: 1, w: 0.8, h: 0.62, surround: 'hood', glass: '2e3338' },
      base: false,
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,0,2.32,8,22.5] },
      y: 16.8,
      h: 4.4,
      floors: 1,
      face: { style: 'lancet', n: 1, w: 0.8, h: 0.62, surround: 'hood', glass: '2e3338' },
      base: false,
      cornice: 'corbel',
      roof: { type: 'none' }
    },
    { of: { circle: [0,0,2.95,8,22.5] }, y: 21.2, h: 0.5, face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { circle: [0,0,1.75,8,22.5] },
      y: 21.7,
      h: 3.1,
      floors: 1,
      face: { style: 'lancet', n: 1, w: 0.55, h: 0.6 },
      base: false,
      cornice: 'corbel',
      roof: { type: 'saucer', rise: 0.9 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 7.4, h: 1.2, kind: 'stone' },
    { t: 'balustrade', mass: 4, edges: 'all', y: 0.5, h: 1.1, kind: 'stone' },
    { t: 'door', mass: 0, edge: 1, w: 1.1, h: 2.6, head: 'pointed' },
    { t: 'box', at: [4.549997725000189,0,0.004549999241666705], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [3.214116910412822,0,3.220551581049174], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [-0.004549999241665925,0,4.549997725000189], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [-3.2205515810491736,0,3.2141169104128227], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [-4.549997725000189,0,-0.004549999241665646], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [-3.2141169104128227,0,-3.220551581049173], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [0.004549999241667388,0,-4.549997725000189], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'box', at: [3.2205515810491745,0,-3.2141169104128218], size: [0.55,8.8,0.55], color: 'a49c80' },
    { t: 'turned', at: [0,0], layers: [[25.5,0.25],[26,0.3],[26.1,0.9],[27.1,1.15]], color: '2e2c2a' },
    {
      t: 'rods',
      color: '2e2c2a',
      lines: [
        [[1.1,27,0],[1.25,27.9,0],0.08],
        [[0.7778174593052024,27,0.7778174593052023],[0.8838834764831844,27.9,0.8838834764831843],0.08],
        [[6.735557395310444e-17,27,1.1],[7.654042494670958e-17,27.9,1.25],0.08],
        [[-0.7778174593052023,27,0.7778174593052024],[-0.8838834764831843,27.9,0.8838834764831844],0.08],
        [[-1.1,27,1.3471114790620887e-16],[-1.25,27.9,1.5308084989341916e-16],0.08],
        [[-0.7778174593052025,27,-0.7778174593052023],[-0.8838834764831847,27.9,-0.8838834764831843],0.08],
        [[-2.0206672185931328e-16,27,-1.1],[-2.296212748401287e-16,27.9,-1.25],0.08],
        [[0.7778174593052022,27,-0.7778174593052025],[0.8838834764831842,27.9,-0.8838834764831847],0.08]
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
