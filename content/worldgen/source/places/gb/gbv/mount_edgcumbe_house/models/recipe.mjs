// Mount Edgcumbe House: Mount Edgcumbe House: a red sandstone Tudor mansion of two storeys between four octagonal corner towers, all with battlements, with stone mullioned windows and a central doorway up a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mount_edgcumbe_house',
  title: 'Mount Edgcumbe House',
  anchor: [-4.17590577,50.35429173],
  heading: 7.595,
  description: 'Mount Edgcumbe House: a red sandstone Tudor mansion of two storeys between four octagonal corner towers, all with battlements, with stone mullioned windows and a central doorway up a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'b98468', trim: 'cdb093', roof: '6a6660', base: '8f6a56', glass: '333c44', door: '5a3a28' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1.5,-0.5,35.8,21,0] },
      h: 9.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 2,
        h: 0.55,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        trim: 'cdb093',
        frame: 'e2d8c4'
      },
      base: { h: 0.8 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { rect: [1.4,7.8,6.3999999999999995,5.6,0] },
      h: 11.2,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2,
        w: 0.9,
        h: 0.55,
        head: 'round',
        surround: 'hood',
        lights: [1,2],
        trim: 'cdb093',
        frame: 'e2d8c4'
      },
      faces: { "2": 'blank' },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 0.6, gap: 0.5, h: 0.6 } },
      y: 0.02
    },
    {
      of: { circle: [-15.2,10,4.7,8,22.5] },
      h: 14,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        trim: 'cdb093',
        frame: 'e2d8c4',
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [15,10,4.7,8,22.5] },
      h: 14,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        trim: 'cdb093',
        frame: 'e2d8c4',
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [-14.4,-10,4.7,8,22.5] },
      h: 14,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        trim: 'cdb093',
        frame: 'e2d8c4',
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { circle: [15.6,-10.6,4.7,8,22.5] },
      h: 14,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        head: 'flat',
        surround: 'hood',
        lights: [2,2],
        trim: 'cdb093',
        frame: 'e2d8c4',
        n: 1
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.9 } },
      y: 0.02
    },
    {
      of: { rect: [1,-1,16,8,0] },
      y: 9.4,
      h: 2.2,
      floors: 1,
      face: {
        style: 'tudor',
        bay: 3,
        w: 2,
        h: 0.5,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        trim: 'cdb093',
        frame: 'e2d8c4'
      },
      roof: { type: 'hip', pitch: 24 }
    }
  ],
  parts: [
    { t: 'portal', mass: 1, edge: 0, w: 3.6, h: 5, d: 0.6, rise: 0.9, doorW: 1.7, doorH: 3 },
    { t: 'steps', mass: 1, edge: 0, n: 6, w: 4.4, h: 1, out: 2.4 },
    { t: 'chimneys', at: [[-8,-7,13,1.2,0.9],[9,-7,13,1.2,0.9]], color: 'a06c54' },
    { t: 'flag', at: [-15.2,10], y: 14, h: 5 }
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
