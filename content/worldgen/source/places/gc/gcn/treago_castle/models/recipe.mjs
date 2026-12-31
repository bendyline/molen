// Treago Castle: Treago Castle: a square fortified manor house of dark red-brown sandstone near St Weonards, rows of white framed windows under a battlemented parapet, with round towers capped by low cones at the ends of the entrance front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'treago_castle',
  title: 'Treago Castle',
  anchor: [-2.7425437,51.911391],
  heading: 162,
  description: 'Treago Castle: a square fortified manor house of dark red-brown sandstone near St Weonards, rows of white framed windows under a battlemented parapet, with round towers capped by low cones at the ends of the entrance front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-6.35,12.74],[1.92,12.92],[2.07,8.9],[11.91,8.99],[11.48,-9.93],[12.11,-11.28],[11.87,-11.75],[10.76,-12.49],[8.08,-11.42],[-6.71,-11.19],[-7.24,-12.53],[-9.17,-13.74],[-11.26,-12.67],[-12.47,-11.33],[-13.15,-9.23],[-11.21,-6.26],[-11.38,10.34],[-6.19,10.47]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  ground: false,
  tone: { wall: '7f6658', base: '735c50', trim: 'b3a393', roof: '5a554f', glass: '2b3338', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [4,4,2.6],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.2,
        h: 0.55,
        head: 'flat',
        surround: 'lintel',
        trim: 'b3a393',
        frame: 'eeece4',
        edge: 1
      },
      base: false,
      cornice: 'band',
      corniceColor: 'b3a393',
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.9, gap: 0.7, h: 0.7 }, color: '57534e' }
    },
    {
      of: { rect: [0,-0.5,16,14,0] },
      y: 8.8,
      h: 0.5,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.1 }
    },
    {
      of: { circle: [-10,-10.8,2.8,12,15] },
      h: 10.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 4,
        w: 0.5,
        h: 0.4,
        head: 'flat',
        surround: 'lintel',
        trim: 'b3a393',
        frame: 'eeece4',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'cone', rise: 2.6, color: '5c5651', over: 0.25 }
    },
    {
      of: { circle: [9.8,-10.2,2.8,12,15] },
      h: 10.4,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 4,
        w: 0.5,
        h: 0.4,
        head: 'flat',
        surround: 'lintel',
        trim: 'b3a393',
        frame: 'eeece4',
        edge: 0.1
      },
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'cone', rise: 2.6, color: '5c5651', over: 0.25 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 8, u: 0.55, w: 1.6, h: 2.8, head: 'pointed', surround: true },
    { t: 'chimneys', at: [[-7,1,12.6,1.8,0.8],[7,1,12.6,1.8,0.8],[0,7,11.8,1.4,0.8]] },
    { t: 'flag', at: [9.8,-10.2], y: 13, h: 3.5, color: 'b23b30' }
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
