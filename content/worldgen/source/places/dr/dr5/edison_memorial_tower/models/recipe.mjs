// Edison Memorial Tower at Menlo Park: Thomas Edison Memorial Tower at Menlo Park: a tall pale eight-sided concrete shaft with narrow dark slits on a round stepped terrace, crowned by a giant golden light bulb.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'edison_memorial_tower',
  title: 'Edison Memorial Tower at Menlo Park',
  anchor: [-74.33900832,40.56318695],
  heading: 31,
  description: 'Thomas Edison Memorial Tower at Menlo Park: a tall pale eight-sided concrete shaft with narrow dark slits on a round stepped terrace, crowned by a giant golden light bulb.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cdc8ba', trim: 'e0dccf', base: 'a8a498', glass: '262c30', roof: 'cdc8ba' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', base: 'concrete_plain' },
  masses: [],
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,8.2],[0.9,8.2]], color: 'a8a498', slot: 'base', n: 24 },
    { t: 'turned', at: [0,0], layers: [[0.9,5.6],[1.7,5.6]], color: 'bab6aa', slot: 'base', n: 24 },
    { t: 'steps', at: [0,9.3], deg: 0, w: 3.2, n: 5, h: 0.9, out: 0.4 },
    { t: 'steps', at: [9.3,0], deg: 90, w: 3.2, n: 5, h: 0.9, out: 0.4 },
    { t: 'steps', at: [0,-9.3], deg: 180, w: 3.2, n: 5, h: 0.9, out: 0.4 },
    { t: 'steps', at: [-9.3,0], deg: 270, w: 3.2, n: 5, h: 0.9, out: 0.4 },
    { t: 'turned', at: [0,0], layers: [[1.7,4.4],[3.2,4.4],[3.7,3.7]], color: 'e0dccf', slot: 'trim', n: 8, deg: 22.5 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[1.7,3.4857558139534883],[34.4,2.25]],
      color: 'cdc8ba',
      slot: 'wall',
      n: 8,
      deg: 22.5
    },
    {
      t: 'rods',
      color: 'e4e0d4',
      lines: [
        [[1.334,1.7,3.22],[0.861,34.699999999999996,2.079],0.26],
        [[3.22,1.7,1.334],[2.079,34.699999999999996,0.861],0.26],
        [[3.22,1.7,-1.334],[2.079,34.699999999999996,-0.861],0.26],
        [[1.334,1.7,-3.22],[0.861,34.699999999999996,-2.079],0.26],
        [[-1.334,1.7,-3.22],[-0.861,34.699999999999996,-2.079],0.26],
        [[-3.22,1.7,-1.334],[-2.079,34.699999999999996,-0.861],0.26],
        [[-3.22,1.7,1.334],[-2.079,34.699999999999996,0.861],0.26],
        [[-1.334,1.7,3.22],[-0.861,34.699999999999996,2.079],0.26]
      ]
    },
    {
      t: 'sheet',
      slot: 'glass',
      faces: [
        [[-0.3,4.4,3.216],[0.3,4.4,3.216],[0.3,11.5,2.968],[-0.3,11.5,2.968]],
        [[2.062,4.4,2.486],[2.486,4.4,2.062],[2.311,11.5,1.887],[1.887,11.5,2.311]],
        [[3.216,4.4,0.3],[3.216,4.4,-0.3],[2.968,11.5,-0.3],[2.968,11.5,0.3]],
        [[2.486,4.4,-2.062],[2.062,4.4,-2.486],[1.887,11.5,-2.311],[2.311,11.5,-1.887]],
        [[0.3,4.4,-3.216],[-0.3,4.4,-3.216],[-0.3,11.5,-2.968],[0.3,11.5,-2.968]],
        [[-2.062,4.4,-2.486],[-2.486,4.4,-2.062],[-2.311,11.5,-1.887],[-1.887,11.5,-2.311]],
        [[-3.216,4.4,-0.3],[-3.216,4.4,0.3],[-2.968,11.5,0.3],[-2.968,11.5,-0.3]],
        [[-2.486,4.4,2.062],[-2.062,4.4,2.486],[-1.887,11.5,2.311],[-2.311,11.5,1.887]],
        [[-0.3,26.5,2.445],[0.3,26.5,2.445],[0.3,32.2,2.246],[-0.3,32.2,2.246]],
        [[1.516,26.5,1.941],[1.941,26.5,1.516],[1.8,32.2,1.376],[1.376,32.2,1.8]],
        [[2.445,26.5,0.3],[2.445,26.5,-0.3],[2.246,32.2,-0.3],[2.246,32.2,0.3]],
        [[1.941,26.5,-1.516],[1.516,26.5,-1.941],[1.376,32.2,-1.8],[1.8,32.2,-1.376]],
        [[0.3,26.5,-2.445],[-0.3,26.5,-2.445],[-0.3,32.2,-2.246],[0.3,32.2,-2.246]],
        [[-1.516,26.5,-1.941],[-1.941,26.5,-1.516],[-1.8,32.2,-1.376],[-1.376,32.2,-1.8]],
        [[-2.445,26.5,-0.3],[-2.445,26.5,0.3],[-2.246,32.2,0.3],[-2.246,32.2,-0.3]],
        [[-1.941,26.5,1.516],[-1.516,26.5,1.941],[-1.376,32.2,1.8],[-1.8,32.2,1.376]]
      ]
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[34.4,2.75],[34.9,2.75],[35.699999999999996,1.9]],
      color: 'e0dccf',
      slot: 'trim',
      n: 8,
      deg: 22.5
    },
    { t: 'turned', at: [0,0], layers: [[35.6,1.15],[36.8,1.05]], color: '8a7a52', slot: 'trim', n: 16 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[36.7,1.1],[37.6,1.5],[38.6,2.25],[39.7,2.6],[40.7,2.4],[41.5,1.7],[42,0.8],[42.15,0.1]],
      color: 'd8b255',
      slot: 'trim',
      n: 20
    },
    {
      t: 'rods',
      color: 'f0dc98',
      lines: [
        [[0,37.6,1.52],[0,39.7,2.63],0.05],
        [[1.075,37.6,1.075],[1.86,39.7,1.86],0.05],
        [[1.52,37.6,0],[2.63,39.7,0],0.05],
        [[1.075,37.6,-1.075],[1.86,39.7,-1.86],0.05],
        [[0,37.6,-1.52],[0,39.7,-2.63],0.05],
        [[-1.075,37.6,-1.075],[-1.86,39.7,-1.86],0.05],
        [[-1.52,37.6,0],[-2.63,39.7,0],0.05],
        [[-1.075,37.6,1.075],[-1.86,39.7,1.86],0.05]
      ],
      near: 2
    },
    { t: 'door', at: [0,3.5744186046511626], deg: 0, y: 1.7, w: 1.4, h: 2.8, color: '3c3428' }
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
