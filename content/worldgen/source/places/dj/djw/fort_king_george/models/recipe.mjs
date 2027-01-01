// Fort King George: Fort King George at Darien: the rebuilt 1721 cypress blockhouse of weathered grey timber, a square boarded ground storey with a wider upper stage jettied out over it, rows of small gun slits and a tall shingled gable roof, inside palisades.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_king_george',
  title: 'Fort King George',
  anchor: [-81.41493,31.36384],
  heading: 110,
  description: 'Fort King George at Darien: the rebuilt 1721 cypress blockhouse of weathered grey timber, a square boarded ground storey with a wider upper stage jettied out over it, rows of small gun slits and a tall shingled gable roof, inside palisades.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: {
    wall: '8a7f6e',
    wall2: '968d7f',
    trim: '6a6257',
    roof: '8f887b',
    roof2: '8f887b',
    base: '6a6055',
    glass: '17110c',
    door: '4c4034'
  },
  mat: { wall: 'wood_vertical', wall2: 'wood_painted_lap', roof: 'shingle_cedar', trim: 'wood_vertical' },
  masses: [
    {
      of: { rect: [-0.05,0.05,8.6,8.8,-4] },
      h: 4.2,
      floors: 1,
      face: {
        style: 'mill',
        bay: 3.2,
        w: 0.65,
        h: 0.2,
        sillAt: 0.55,
        surround: 'none',
        lights: [1,1],
        frame: '3a332a',
        glass: '14100c'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-5.7,-5],[4.9,-5.8],[5.6,5.1],[-5,5.9]] },
      y: 4.2,
      h: 1.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: '5f584d',
      roof: { type: 'gable', pitch: 50, over: 0.3, verge: 'board', gables: [1,3] }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 0, u: 0.14, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 0, u: 0.27, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 0, u: 0.4, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 0, u: 0.6, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 0, u: 0.73, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 0, u: 0.86, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.14, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.27, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.4, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.6, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.73, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.86, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 2, u: 0.14, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 2, u: 0.27, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 2, u: 0.4, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 2, u: 0.6, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 2, u: 0.73, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 2, u: 0.86, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 3, u: 0.14, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 3, u: 0.27, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 3, u: 0.4, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 3, u: 0.6, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 3, u: 0.73, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 3, u: 0.86, y: 0.9, w: 0.3, h: 0.22, color: '1a140e', surround: false },
    { t: 'window', mass: 1, edge: 1, u: 0.5, y: 4.3, w: 0.9, h: 1, head: 'flat', color: '2a2118' },
    { t: 'window', mass: 1, edge: 3, u: 0.5, y: 4.3, w: 0.9, h: 1, head: 'flat', color: '2a2118' },
    { t: 'door', mass: 0, edge: 1, u: 0.34, w: 1.2, h: 2.1, color: '2c241c' },
    {
      t: 'rods',
      color: '7a6648',
      near: 1,
      lines: [
        [[5.3,0,1],[4.55,3.4,1.05],0.07],
        [[5.3,0,1.7],[4.55,3.4,1.75],0.07],
        [[5.216666666666667,0.37777777777777777,1.0055555555555555],[5.216666666666667,0.37777777777777777,1.7055555555555555],0.045],
        [[5.133333333333333,0.7555555555555555,1.011111111111111],[5.133333333333333,0.7555555555555555,1.711111111111111],0.045],
        [[5.05,1.1333333333333333,1.0166666666666666],[5.05,1.1333333333333333,1.7166666666666666],0.045],
        [[4.966666666666667,1.511111111111111,1.0222222222222221],[4.966666666666667,1.511111111111111,1.722222222222222],0.045],
        [[4.883333333333333,1.8888888888888888,1.0277777777777777],[4.883333333333333,1.8888888888888888,1.7277777777777776],0.045],
        [[4.8,2.2666666666666666,1.0333333333333334],[4.8,2.2666666666666666,1.7333333333333334],0.045],
        [[4.716666666666667,2.6444444444444444,1.038888888888889],[4.716666666666667,2.6444444444444444,1.738888888888889],0.045],
        [[4.633333333333333,3.022222222222222,1.0444444444444445],[4.633333333333333,3.022222222222222,1.7444444444444445],0.045]
      ]
    },
    { t: 'wall', path: [[-10,-9],[10,-10]], h: 1.9, thick: 0.3, color: '6f675c' },
    { t: 'wall', path: [[10,-10],[10.6,-2]], h: 1.9, thick: 0.3, color: '6f675c' },
    { t: 'wall', path: [[10.9,3],[11.2,9]], h: 1.9, thick: 0.3, color: '6f675c' },
    { t: 'wall', path: [[11.2,9],[-9,10.4]], h: 1.9, thick: 0.3, color: '6f675c' },
    { t: 'wall', path: [[-9,10.4],[-10,-9]], h: 1.9, thick: 0.3, color: '6f675c' }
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
