// Firefighters Museum of Alcoy: muBoma, the firefighters museum of the Alicante provincial consortium in Alcoy: a long three-storey block of tan stonework with rows of pale-framed windows, a shallow grey metal hip roof and a tall brick chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'firefighters_museum_of_alcoy',
  title: 'Firefighters Museum of Alcoy',
  anchor: [-0.47145429,38.70328978],
  heading: -10.305,
  description: 'muBoma, the firefighters museum of the Alicante provincial consortium in Alcoy: a long three-storey block of tan stonework with rows of pale-framed windows, a shallow grey metal hip roof and a tall brick chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-21.38,8.01],[18.9,7.98],[18.76,3.46],[21.87,3.32],[22.04,-8.03],[-21.1,-7.81]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'bfa585', trim: 'ddd0ba', roof: '7d868e', base: '93836e', glass: '333c44', door: '3c2c22' },
  mat: { wall: 'stone_ashlar', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 11.5,
      floors: [4,3.8,3.2],
      face: {
        style: 'georgian',
        bay: 3.3,
        w: 1.2,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        trim: 'ddd0ba',
        rows: { "2": { h: 0.5 } }
      },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ddd0ba',
      quoins: 'ddd0ba',
      roof: { type: 'hip', pitch: 23, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', edge: 5, u: 0.5, w: 2, h: 3.2, head: 'segment' },
    { t: 'balcony', edge: 5, u: 0.5, w: 2.4, depth: 0.7, y: 4.1 },
    {
      t: 'sheet',
      color: '2b3650',
      faces: [
        [[-12,13,5.4],[-6,13,5.4],[-6,14.55,1.8],[-12,14.55,1.8]],
        [[-5,13,5.4],[1,13,5.4],[1,14.55,1.8],[-5,14.55,1.8]],
        [[2,13,5.4],[8,13,5.4],[8,14.55,1.8],[2,14.55,1.8]],
        [[9,13,5.4],[15,13,5.4],[15,14.55,1.8],[9,14.55,1.8]]
      ]
    },
    {
      t: 'turned',
      at: [25,-4],
      color: 'a8765a',
      layers: [[0,1.3],[2,1.3],[2.2,1.05],[19.5,0.7],[19.7,0.95],[20.4,0.95],[20.5,0.6]]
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
