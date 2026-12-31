// Cathedral of the Holy Spirit (Bismarck, North Dakota): Cathedral of the Holy Spirit in Bismarck: a white Art Deco concrete church of flat-roofed blocks with tall narrow windows, and a slender stepped tower with vertical ribs and a cross that rises far above the nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_the_holy_spirit_bismarck_north_dakota',
  title: 'Cathedral of the Holy Spirit (Bismarck, North Dakota)',
  anchor: [-100.7964344,46.8104731],
  heading: 90,
  description: 'Cathedral of the Holy Spirit in Bismarck: a white Art Deco concrete church of flat-roofed blocks with tall narrow windows, and a slender stepped tower with vertical ribs and a cross that rises far above the nave.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e2ded2', trim: 'ece9df', roof: 'a8a59c', base: 'b4ab9a', glass: '39465a', door: '5a3c28' },
  mat: { wall: 'concrete_plain', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2,-4,22,38,0] },
      h: 15,
      floors: 1,
      face: { style: 'modern', bay: 4.2, w: 1.1, h: 0.66, sillAt: 0.16, frame: 'ece9df', glass: '39465a', lights: [1,4] },
      pilasters: { bay: 4.2, w: 0.8, d: 0.35, color: 'ece9df' },
      cornice: 'band',
      corniceColor: 'ece9df',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [15.2,-2.6,8.6,31,0] },
      y: 0.02,
      h: 7.4,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1.1, h: 0.55, sillAt: 0.16, frame: 'ece9df', glass: '39465a', lights: [1,4] },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-14.2,12.3,9.2,18,0] },
      y: 0.02,
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 4.2, w: 1, h: 0.6, sillAt: 0.16, frame: 'ece9df', glass: '39465a', lights: [1,2] },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-3,17.6,9.6,9,0] },
      y: 0.02,
      h: 11.4,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [5.6,18.4,7.4,7.4,0] },
      y: 0.02,
      h: 34,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.6,18.4,6.4,6.4,0] },
      y: 34,
      h: 6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [5.6,18.4,4.8,4.8,0] },
      y: 40,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'pyramid', rise: 0.9, over: 0 }
    }
  ],
  parts: [
    { t: 'box', at: [2.6999999999999997,0,22.22], size: [0.6,34.6,0.3], color: 'ece9df' },
    { t: 'box', at: [4.5,0,22.22], size: [0.6,36,0.3], color: 'ece9df' },
    { t: 'box', at: [6.699999999999999,0,22.22], size: [0.6,36,0.3], color: 'ece9df' },
    { t: 'box', at: [8.5,0,22.22], size: [0.6,34.6,0.3], color: 'ece9df' },
    { t: 'box', at: [9.42,0,21.299999999999997], size: [0.3,34.6,0.6], color: 'ece9df' },
    { t: 'box', at: [9.42,0,19.5], size: [0.3,36,0.6], color: 'ece9df' },
    { t: 'box', at: [9.42,0,17.299999999999997], size: [0.3,36,0.6], color: 'ece9df' },
    { t: 'box', at: [9.42,0,15.499999999999998], size: [0.3,34.6,0.6], color: 'ece9df' },
    { t: 'box', at: [8.5,0,14.579999999999998], size: [0.6,34.6,0.3], color: 'ece9df' },
    { t: 'box', at: [6.700000000000001,0,14.579999999999998], size: [0.6,36,0.3], color: 'ece9df' },
    { t: 'box', at: [4.5,0,14.579999999999998], size: [0.6,36,0.3], color: 'ece9df' },
    { t: 'box', at: [2.7000000000000006,0,14.579999999999998], size: [0.6,34.6,0.3], color: 'ece9df' },
    { t: 'box', at: [1.7800000000000002,0,15.499999999999998], size: [0.3,34.6,0.6], color: 'ece9df' },
    { t: 'box', at: [1.78,0,17.299999999999997], size: [0.3,36,0.6], color: 'ece9df' },
    { t: 'box', at: [1.7799999999999996,0,19.5], size: [0.3,36,0.6], color: 'ece9df' },
    { t: 'box', at: [1.7799999999999994,0,21.299999999999997], size: [0.3,34.6,0.6], color: 'ece9df' },
    { t: 'window', mass: 4, edge: 0, y: 14, w: 0.5, h: 3, head: 'flat' },
    { t: 'window', mass: 4, edge: 0, y: 21, w: 0.5, h: 3, head: 'flat' },
    { t: 'window', mass: 5, edge: 0, y: 1, w: 1.1, h: 4, head: 'round' },
    { t: 'window', mass: 4, edge: 1, y: 14, w: 0.5, h: 3, head: 'flat' },
    { t: 'window', mass: 4, edge: 1, y: 21, w: 0.5, h: 3, head: 'flat' },
    { t: 'window', mass: 5, edge: 1, y: 1, w: 1.1, h: 4, head: 'round' },
    { t: 'window', mass: 4, edge: 3, y: 14, w: 0.5, h: 3, head: 'flat' },
    { t: 'window', mass: 4, edge: 3, y: 21, w: 0.5, h: 3, head: 'flat' },
    { t: 'window', mass: 5, edge: 3, y: 1, w: 1.1, h: 4, head: 'round' },
    { t: 'window', mass: 3, edge: 0, u: 0.25, y: 4.6, w: 0.9, h: 5.6, head: 'flat' },
    { t: 'window', mass: 3, edge: 0, u: 0.5, y: 4.6, w: 0.9, h: 5.6, head: 'flat' },
    { t: 'window', mass: 3, edge: 0, u: 0.75, y: 4.6, w: 0.9, h: 5.6, head: 'flat' },
    { t: 'door', mass: 4, edge: 0, w: 2.6, h: 4.2, head: 'round', surround: 'arch', steps: 3 },
    { t: 'door', mass: 3, edge: 0, w: 2.4, h: 3.4, steps: 3 },
    {
      t: 'rods',
      lines: [[[5.6,43.2,18.4],[5.6,47.4,18.4],0.16],[[4.5,46,18.4],[6.699999999999999,46,18.4],0.16]],
      color: '3a4450'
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
