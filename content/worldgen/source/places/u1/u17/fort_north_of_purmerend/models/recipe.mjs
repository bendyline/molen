// Fort North of Purmerend: A fort of the Defence Line of Amsterdam: a very long low brick and concrete building with a row of doors and windows, covered in turf, with a rounded bulge at the middle of the far side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_north_of_purmerend',
  title: 'Fort North of Purmerend',
  anchor: [4.95762778,52.53578412],
  heading: -8.8520041,
  description: 'A fort of the Defence Line of Amsterdam: a very long low brick and concrete building with a row of doors and windows, covered in turf, with a rounded bulge at the middle of the far side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-91.97,24.52],[-85.06,26.14],[-85.53,29.2],[-82.26,30.63],[-73.14,32.23],[-72.74,33.21],[-72.08,33.68],[-66.73,33.59],[-63.12,28.09],[60.58,28.06],[64.34,33.42],[68.96,32.12],[70.42,26.28],[83.13,22.56],[86.55,21.81],[87.63,18.48],[87.72,9.67],[90.83,5.02],[91.74,1.49],[91.77,-2.19],[89.89,-6.71],[88.33,-8.43],[84.96,-10.42],[81.6,-11.31],[78.53,-11.6],[71.02,-7.07],[69.69,-3.24],[44.31,-3.15],[33.38,-2.64],[31.37,-1.49],[31.22,0.69],[29,-1.68],[15.96,-1.68],[13.59,0.52],[-1.46,0.38],[-1.37,-2.54],[12.46,-2.78],[12,-15.16],[11.56,-19.46],[9.28,-26.06],[9.08,-27.2],[-1.03,-33],[-13.13,-33.24],[-21.76,-25.02],[-26.29,-12.49],[-27.15,-9.32],[-26.94,-3.59],[-26.15,-2.73],[-12.59,-2.46],[-12.68,0.47],[-22.96,0.34],[-23.84,-1.08],[-27.4,-1.82],[-34.33,-2.16],[-69.06,-2.24],[-86.2,-3.07],[-88.44,0.62],[-89.13,2.72]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 8,
  tone: { wall: '7d6356', trim: 'b8b2a4', roof: '6f7844', base: '5e514a', glass: '272a2c', door: '2e2c28' },
  mat: { wall: 'brick', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 4.2,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.2, h: 0.62, sillAt: 0.1, surround: 'arch', trim: 'b8b2a4' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'band',
      corniceColor: 'b8b2a4',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    {
      t: 'prism',
      of: { ring: [[-84,6],[-30,3],[30,3],[80,4],[84,14],[66,22],[-62,22],[-84,18]] },
      y: 4.2,
      h: 1.8,
      inset: 3.5,
      slot: 'roof',
      color: '6f7844',
      top: '77804a'
    },
    {
      t: 'prism',
      of: { ring: [[-23,-9],[-19,-23],[-11,-30],[-1,-30],[7,-25],[9,-15],[9,-2],[-23,-2]] },
      y: 4.2,
      h: 2.2,
      inset: 3.6,
      slot: 'roof',
      color: '6f7844',
      top: '77804a'
    },
    { t: 'turned', at: [-6,-15], layers: [[6.2,4.2],[6.9,4],[7.4,2.6],[7.6,0.2]], n: 14, color: '9a978c' },
    {
      t: 'boxes',
      color: 'a7a397',
      at: [[-60,4.2,23.6,1,2.2,1,0],[-40,4.2,23.6,1,2.2,1,0],[-20,4.2,23.6,1,2.2,1,0],[0,4.2,23.6,1,2.2,1,0],[20,4.2,23.6,1,2.2,1,0],[40,4.2,23.6,1,2.2,1,0],[60,4.2,23.6,1,2.2,1,0]]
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
