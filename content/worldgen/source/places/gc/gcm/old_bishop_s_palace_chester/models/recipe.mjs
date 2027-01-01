// Old Bishop's Palace, Chester: The Old Palace in Chester: a three storey Georgian house of red brick with stone quoins, bands and window heads, a parapet hiding the low roof, canted bays towards the River Dee and a plain dark attic block behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_bishop_s_palace_chester',
  title: 'Old Bishop\'s Palace, Chester',
  anchor: [-2.88661754,53.18840449],
  heading: -26.56505118,
  description: 'The Old Palace in Chester: a three storey Georgian house of red brick with stone quoins, bands and window heads, a parapet hiding the low roof, canted bays towards the River Dee and a plain dark attic block behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-27.29,-11.81],[-27.13,-9.33],[-29.13,-9.33],[-29.06,0.11],[-23.77,-0.06],[-23.62,10.43],[-14.17,10.34],[-14.01,12.03],[-4.81,12.03],[-4.73,10.27],[4.95,10.11],[4.87,-0.53],[7.12,-0.61],[7.27,3.47],[11.43,3.55],[11.35,-4.3],[18.16,-4.29],[18.31,-2.62],[20.88,-2.53],[20.79,-4.37],[27.99,-4.37],[29.36,-5.49],[29.44,-8.45],[27.91,-11.01],[9.99,-10.77],[9.75,-11.9]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: '96604a', base: 'c9bda4', trim: 'c9bda4', roof: '54585c', glass: '2b343a', door: '2f3b33' },
  mat: { wall: 'brick', base: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [4,4,3],
      face: { style: 'georgian', bay: 3, w: 1.15, h: 0.58, head: 'flat', surround: 'lintel', trim: 'c9bda4', frame: 'eeece4' },
      base: { h: 1.2, out: 0.15, color: 'c9bda4' },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'c9bda4',
      quoins: 'c9bda4',
      roof: { type: 'flat', parapet: 1, coping: 'c9bda4', color: '5a5c5e' }
    },
    {
      of: { rect: [-9,-1,30,14,0] },
      y: 11.4,
      h: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 0.1 }
    },
    {
      of: { rect: [-9,-4,13,9,0] },
      y: 11.4,
      h: 4.4,
      face: 'blank',
      base: false,
      cornice: 'simple',
      corniceColor: '3f3a36',
      roof: { type: 'flat', color: '45484a' }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 7, w: 6.4, depth: 1.8, h: 11.4, shape: 'cant', floors: 3, roof: 'flat' },
    { t: 'chimneys', at: [[-25,-5,15.6,1.8,0.8],[3,2,15.6,1.8,0.8],[16,-8,14.6,1.6,0.8],[25,-8,14.6,1.6,0.8]] },
    { t: 'door', mass: 0, edge: 15, w: 1.6, h: 2.8, hood: 'pediment', steps: 3 }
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
